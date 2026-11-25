import express from 'express';
import cors from 'cors';
import https from 'https';
import http from 'http';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import jwt from 'jsonwebtoken';
import { loginToChitkaraChalkpad, verifyChitkaraOtp, resendChitkaraOtp, clickCaptchaAndCheck, refreshCaptchaWidget } from './src/utils/chalkpadScraper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || 'cuiet_chalkpad_jwt_secret_key_2026';
const CUIET_HOST = 'cuiet.codebrigade.in';
const CUIET_FALLBACK_IP = '13.205.172.168';

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'chalkplus-api', timestamp: new Date().toISOString() });
});

app.get('/api/debug-chrome', async (req, res) => {
  try {
    const { getChromeExecutablePath } = await import('./src/utils/chalkpadScraper.js');
    const p = await getChromeExecutablePath();
    const { exec } = await import('child_process');
    if (!p || !fs.existsSync(p)) {
      return res.json({ resolvedPath: p, exists: false, error: 'Executable not found on disk' });
    }
    exec(`"${p}" --version`, { timeout: 10000 }, (err, stdout, stderr) => {
      res.json({
        resolvedPath: p,
        exists: true,
        version: stdout ? stdout.trim() : null,
        error: err ? err.message : null,
        stderr: stderr ? stderr.trim() : null
      });
    });
  } catch (err) {
    res.json({ error: err.message, stack: err.stack });
  }
});

// Pure in-memory session store - Zero disk persistence (information vanishes on session end)
const inMemoryStudentSessions = new Map();

function loadStudentData(rollNumber) {
  return inMemoryStudentSessions.get(rollNumber) || null;
}

function saveStudentData(rollNumber, data) {
  inMemoryStudentSessions.set(rollNumber, {
    ...data,
    updatedAt: new Date().toISOString()
  });
}

function loadStudentsDB() {
  const obj = {};
  for (const [key, val] of inMemoryStudentSessions.entries()) {
    obj[key] = val;
  }
  return obj;
}

// Active 2FA authentication sessions (map of authSessionId -> { browser, page, username, createdAt })
const activeAuthSessions = new Map();

// Periodic cleanup of stale sessions older than 8 minutes
setInterval(() => {
  const now = Date.now();
  for (const [id, session] of activeAuthSessions.entries()) {
    if (now - session.createdAt > 8 * 60 * 1000) {
      if (session.browser) {
        session.browser.close().catch(() => {});
      }
      activeAuthSessions.delete(id);
    }
  }
}, 60 * 1000);

// Resilient HTTPS request helper with DNS + Direct IP SNI fallback
function makeChalkpadRequest(reqPath, method = 'GET', data = null, headers = {}, maxRedirects = 5) {
  return new Promise((resolve, reject) => {
    let accumulatedCookies = [];
    if (headers['Cookie']) {
      accumulatedCookies = headers['Cookie'].split('; ');
    }

    function doRequest(currentPath, currentMethod, currentData, currentHeaders, redirectsLeft) {
      const postData = currentData ? (typeof currentData === 'string' ? currentData : new URLSearchParams(currentData).toString()) : null;

      function execute(targetHost) {
        const options = {
          hostname: targetHost,
          port: 443,
          path: currentPath,
          method: currentMethod,
          servername: CUIET_HOST,
          headers: {
            'Host': CUIET_HOST,
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'Referer': `https://${CUIET_HOST}/`,
            ...(postData ? {
              'Content-Type': 'application/x-www-form-urlencoded',
              'Content-Length': Buffer.byteLength(postData)
            } : {}),
            ...currentHeaders,
            ...(accumulatedCookies.length > 0 ? { 'Cookie': accumulatedCookies.join('; ') } : {})
          }
        };

        const req = https.request(options, (res) => {
          let body = '';
          const setCookies = res.headers['set-cookie'] || [];

          setCookies.forEach(ck => {
            const pair = ck.split(';')[0];
            const name = pair.split('=')[0];
            accumulatedCookies = accumulatedCookies.filter(c => !c.startsWith(name + '='));
            accumulatedCookies.push(pair);
          });

          res.on('data', (chunk) => {
            body += chunk;
          });

          res.on('end', () => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirectsLeft > 0) {
              let redirectUrl = res.headers.location;
              if (redirectUrl.startsWith('https://' + CUIET_HOST)) {
                redirectUrl = redirectUrl.replace('https://' + CUIET_HOST, '');
              }
              if (!redirectUrl.startsWith('/')) {
                redirectUrl = '/' + redirectUrl;
              }
              return doRequest(redirectUrl, 'GET', null, currentHeaders, redirectsLeft - 1);
            }

            resolve({
              statusCode: res.statusCode,
              headers: res.headers,
              cookies: accumulatedCookies,
              body: body,
              location: res.headers['location']
            });
          });
        });

        req.on('error', (err) => {
          if (targetHost === CUIET_HOST) {
            console.warn(`DNS lookup failed for ${CUIET_HOST}, retrying with direct IP ${CUIET_FALLBACK_IP}`);
            execute(CUIET_FALLBACK_IP);
          } else {
            reject(err);
          }
        });

        if (postData) {
          req.write(postData);
        }
        req.end();
      }

      execute(CUIET_HOST);
    }

    doRequest(reqPath, method, data, headers, maxRedirects);
  });
}

// -------------------------------------------------------------------
// HTML Parsing Engine for Real Chitkara Chalkpad Data
// -------------------------------------------------------------------

function parseChalkpadProfile(html = '', rollNumber = '') {
  const cleanRoll = String(rollNumber || '').trim();

  let fullName = '';
  let roll = cleanRoll || '';
  let regNo = roll;
  let program = '';
  let degree = '';
  let semester = null;
  let section = '';
  let group = '';
  let mentor = '';
  let mentorEmail = '';
  let mentorCabin = '';
  let mentorPhone = '';
  let mentorDepartment = '';
  let email = cleanRoll ? `${cleanRoll}@chitkara.edu.in` : '';
  let personalEmail = '';
  let contactNumber = '';
  let alternateNumber = '';
  let fatherName = '';
  let fatherOccupation = '';
  let fatherContact = '';
  let motherName = '';
  let motherOccupation = '';
  let motherContact = '';
  let guardianName = '';
  let emergencyContact = '';
  let dob = '';
  let bloodGroup = '';
  let gender = '';
  let category = '';
  let domicile = '';
  let nationality = '';
  let religion = '';
  let dateOfJoining = '';
  let batch = '';
  let formNumber = '';
  let studentId = '';
  let studentPhoto = '';
  let address = '';
  let city = '';
  let state = '';
  let pinCode = '';
  let country = '';
  let residentialStatus = '';
  let hostelResident = false;
  let hostelBlock = '';
  let roomNumber = '';
  let busRoute = '';
  let busStop = '';
  let transportSubscribed = false;
  let abcId = '';
  let antiRaggingRef = '';
  let libraryCardNo = '';
  let overallCgpa = '';
  let termSgpa = '';
  let activeBacklogs = 0;
  let attendanceThresholdTarget = 75;
  let academicStatus = '';
  let institute = '';
  let instituteAbbr = '';
  let campus = '';
  const extraFields = {};

  if (html) {
    // 1. Full Name
    const nameMatch = html.match(/style=["\x27][^"\x27]*font-weight:600;color:#444;[^"\x27]*["\x27]>([\s\S]*?)<\/span>/i) ||
                      html.match(/<strong>Full Name<\/strong><\/td>\s*<td[^>]*><nobr><b>:<\/b><\/nobr><\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/i) ||
                      html.match(/<strong>Name:\s*<\/strong>\s*([A-Za-z\s]+)/i) ||
                      html.match(/Welcome,\s*([A-Za-z\s]+)/i);
    if (nameMatch && nameMatch[1]) {
      const cleanName = nameMatch[1].replace(/<[^>]+>/g, '').trim();
      if (cleanName && !cleanName.includes('obj[') && cleanName.length > 2) {
        fullName = cleanName;
      }
    }

    // 2. Roll No
    const rollMatch = html.match(/<strong>Roll No:\s*<\/strong>\s*(\d+)/i) ||
                      html.match(/<strong>Roll No<\/strong><\/td>\s*<td[^>]*><nobr><b>:<\/b><\/nobr><\/td>\s*<td[^>]*>(\d+)/i);
    if (rollMatch && rollMatch[1]) {
      roll = rollMatch[1].trim();
      regNo = roll;
    }

    // 3. Section / Group
    const groupMatch = html.match(/(?:U\d{2}[A-Z]+-G\d+|[A-Z0-9]+-G\d+)/i);
    if (groupMatch) {
      section = groupMatch[0];
      group = groupMatch[0];
    }

    // 4. Study Period / Semester
    const semMatch = html.match(/(\d+)\s*SEM/i);
    if (semMatch && semMatch[1]) {
      semester = parseInt(semMatch[1], 10);
    }

    // 5. Mentor
    const mentorMatch = html.match(/<strong>Mentor's Name<\/strong><\/td>\s*<td[^>]*><nobr><b>:<\/b><\/nobr><\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/i) ||
                        html.match(/<strong>Mentor Name:\s*<\/strong>\s*([^<]+)/i);
    if (mentorMatch && mentorMatch[1]) {
      const cleanMentor = mentorMatch[1].replace(/<[^>]+>/g, '').trim();
      if (cleanMentor && cleanMentor.length > 2) {
        mentor = cleanMentor;
        const mentorFirst = cleanMentor.split(/[\s(]/)[0].toLowerCase();
        if (!mentorEmail) mentorEmail = `${mentorFirst}.cet@chitkara.edu.in`;
      }
    }

    // 6. Photo & Student ID
    const photoMatch = html.match(/(https?:\/\/[^\s"'<>]+resources\/Student\/S\d+TAcc\.jpg)/i) ||
                       html.match(/(https?:\/\/[^\s"'<>]+resources\/Student\/[^\s"'<>]+\.(?:jpg|png|jpeg))/i);
    if (photoMatch && photoMatch[1]) {
      studentPhoto = photoMatch[1];
    }

    const idMatch = html.match(/studentId\s*=\s*['"]?(\d+)['"]?/i) || html.match(/\/Student\/S(\d+)TAcc/i);
    if (idMatch && idMatch[1]) {
      studentId = idMatch[1];
      if (!studentPhoto) {
        studentPhoto = `https://s3.amazonaws.com/cbrig-assets/cuiet/resources/Student/S${studentId}TAcc.jpg`;
      }
    }

    // 7. Program / Branch
    const progMatch = html.match(/<strong>Current Grade\/Class\s*<\/strong><\/td>\s*<td[^>]*><nobr><b>:<\/b><\/nobr><\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/i) ||
                      html.match(/20\d\d-BE-([A-Z&-]+)/i);
    if (progMatch && progMatch[1]) {
      const cleanProg = progMatch[1].replace(/<[^>]+>/g, '').trim();
      if (cleanProg.includes('AI') || cleanProg.includes('ML')) {
        program = 'Bachelor of Engineering (CSE - Artificial Intelligence & Machine Learning)';
      } else {
        program = cleanProg;
      }
    }

    // 8. Father's Name
    const fMatch = html.match(/class=["\x27]name-style["\x27][^>]*>\s*(Mr\.[^<]+)\s*<\/td>/i) ||
                   html.match(/<strong>Father's Name<\/strong><\/td>\s*<td[^>]*><b>:<\/b>&nbsp;([^<]+)<\/td>/i);
    if (fMatch && fMatch[1]) {
      fatherName = fMatch[1].replace(/<[^>]+>/g, '').trim();
    }

    // 9. Mother's Name
    const mMatch = html.match(/class=["\x27]name-style["\x27][^>]*>\s*(Mrs\.[^<]+)\s*<\/td>/i) ||
                   html.match(/<strong>Mother's Name<\/strong><\/td>\s*<td[^>]*><b>:<\/b>&nbsp;([^<]+)<\/td>/i);
    if (mMatch && mMatch[1]) {
      motherName = mMatch[1].replace(/<[^>]+>/g, '').trim();
    }

    // 10. Blood Group
    const bgMatch = html.match(/<strong>Blood Group<\/strong><\/td>\s*<td[^>]*><b>:<\/b>&nbsp;([^<]+)<\/td>/i);
    if (bgMatch && bgMatch[1]) {
      bloodGroup = bgMatch[1].replace(/<[^>]+>/g, '').trim();
    }

    // 11. DOB
    const dobMatch = html.match(/<strong>Date of Birth<\/strong><\/td>\s*<td[^>]*><b>:<\/b>&nbsp;([^<]+)<\/td>/i);
    if (dobMatch && dobMatch[1]) {
      dob = dobMatch[1].replace(/<[^>]+>/g, '').trim();
    }

    // 12. Address
    const addrCellMatch = html.match(/<strong>Permanent Address<\/strong><\/td>\s*<td[^>]*><b>:<\/b>&nbsp;([^<]+)<\/td>/i) ||
                          html.match(/<strong>Address<\/strong><\/td>\s*<td[^>]*><b>:<\/b>&nbsp;([^<]+)<\/td>/i);
    if (addrCellMatch && addrCellMatch[1]) {
      address = addrCellMatch[1].replace(/<[^>]+>/g, '').trim();
    }

    // 13. ABC ID (Academic Bank of Credits)
    const abcMatch = html.match(/(?:ABC\s*ID|Academic\s*Bank\s*of\s*Credits)[^<:]*[:\s]*([A-Z0-9-]{10,20})/i);
    if (abcMatch && abcMatch[1]) {
      abcId = abcMatch[1].trim();
    }

    // 14. Form Number
    const formMatch = html.match(/(?:Form\s*No|Form\s*Number)[^<:]*[:\s]*([A-Z0-9-]+)/i);
    if (formMatch && formMatch[1]) {
      formNumber = formMatch[1].trim();
    }

    // 15. Domicile & Category
    const domMatch = html.match(/(?:Domicile|State)[^<:]*[:\s]*([A-Za-z\s]+)/i);
    if (domMatch && domMatch[1] && !domicile) {
      domicile = domMatch[1].trim();
    }

    const catMatch = html.match(/(?:Category)[^<:]*[:\s]*([A-Za-z\s]+)/i);
    if (catMatch && catMatch[1]) {
      category = catMatch[1].trim();
    }

    // 15b. Extract CGPA / SGPA directly from HTML if present
    const cgpaHtmlMatch = html.match(/(?:CGPA|Cumulative\s*Grade\s*Point\s*Average)[^0-9]*([0-9]\.[0-9]{1,2})/i) ||
                          html.match(/([0-9]\.[0-9]{1,2})\s*(?:\/\s*10)?\s*(?:CGPA)/i);
    if (cgpaHtmlMatch && cgpaHtmlMatch[1]) {
      overallCgpa = cgpaHtmlMatch[1];
    }
    const sgpaHtmlMatch = html.match(/(?:SGPA|Semester\s*Grade\s*Point\s*Average|Term\s*SGPA)[^0-9]*([0-9]\.[0-9]{1,2})/i);
    if (sgpaHtmlMatch && sgpaHtmlMatch[1]) {
      termSgpa = sgpaHtmlMatch[1];
    }

    // 16. Extract genuine key-value pairs from tables (strictly ignoring numeric table cells, fee print buttons, and headers)
    const trMatches = html.match(/<tr[\s\S]*?<\/tr>/gi) || [];
    for (const tr of trMatches) {
      const tds = tr.match(/<td[^>]*>([\s\S]*?)<\/td>/gi) || [];
      if (tds.length >= 2) {
        const cleanTds = tds.map(c => c.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/:/g, '').trim()).filter(Boolean);
        // Handle pairwise label-value cells (e.g. 2 cells, 4 cells, etc.)
        for (let i = 0; i < cleanTds.length - 1; i += 2) {
          const k = cleanTds[i];
          const v = cleanTds[i + 1];
          if (k && v && k.length > 1 && k.length < 50 && v.length < 250 && k !== v && !k.includes('obj[')) {
            // Check if this pair carries CGPA / SGPA values (e.g. "CGPA": "9.65", or credit cell "20": "9.65")
            if (/^[0-9]\.[0-9]{1,2}$/.test(v) && parseFloat(v) >= 5.0 && parseFloat(v) <= 10.0) {
              if (k.toLowerCase().includes('cgpa') || !overallCgpa) {
                overallCgpa = v;
              }
              if (k.toLowerCase().includes('sgpa') || !termSgpa) {
                termSgpa = v;
              }
            }

            // A valid student profile field MUST:
            // 1) Have an alphabetic label (NOT a pure number like "20", "25", "30", "155000")
            // 2) NOT be a table action button ("Print", "View", "Download")
            // 3) NOT be a table header or marks/fee column header
            const isPureNumber = /^\d+$/.test(k);
            const isAction = ['print', 'view', 'download', 'action', 'click here'].includes(v.toLowerCase());
            const isHeader = ['sr no', 's.no', 's.no.', 'action', 'total', 'subject code', 'max marks', 'marks obtained'].includes(k.toLowerCase());

            if (!isPureNumber && !isAction && !isHeader && /[a-zA-Z]/.test(k)) {
              extraFields[k] = v;
            }
          }
        }
      }
    }

    // 17. Intelligent mapping from scraped extraFields to structured profile properties
    for (const [rawK, rawV] of Object.entries(extraFields)) {
      const k = rawK.toLowerCase().trim();
      const v = String(rawV).trim();
      if (!v || v === '-' || v.toLowerCase() === 'n/a' || v.toLowerCase() === 'null') continue;

      if (!fullName && (k === 'name' || k === 'full name' || k === 'student name')) fullName = v;
      if (!roll && (k.includes('roll no') || k === 'university roll number')) roll = v;
      if (!regNo && (k.includes('reg') && k.includes('no'))) regNo = v;
      if (!formNumber && (k.includes('form no') || k.includes('form number'))) formNumber = v;
      if (!studentId && (k.includes('student id') || k === 'system id')) studentId = v;
      if (!dob && (k.includes('birth') || k === 'dob')) dob = v;
      if (!gender && (k === 'gender' || k === 'sex')) gender = v;
      if (!bloodGroup && (k.includes('blood') || k === 'bg')) bloodGroup = v;
      if (!nationality && k.includes('nationality')) nationality = v;
      if (!religion && k.includes('religion')) religion = v;
      if (!category && (k === 'category' || k === 'caste' || k.includes('reservation'))) category = v;
      if (!domicile && (k.includes('domicile') || k.includes('home state'))) domicile = v;
      if (!dateOfJoining && (k.includes('joining') || k.includes('admission date') || k.includes('doj'))) dateOfJoining = v;
      if (!degree && (k === 'degree' || k === 'course')) degree = v;
      if (!program && (k.includes('program') || k.includes('specialization') || k.includes('branch'))) program = v;
      if (!batch && (k.includes('batch') || k.includes('session'))) batch = v;
      if (!section && (k === 'section' || k === 'group' || k.includes('class group'))) { section = v; if (!group) group = v; }
      if (!group && (k === 'group' || k.includes('academic group'))) group = v;
      if (!contactNumber && (k === 'mobile' || k === 'student mobile' || k.includes('mobile no') || k === 'contact no' || k === 'phone no')) contactNumber = v;
      if (!alternateNumber && (k.includes('alternate') || k.includes('alternate mobile'))) alternateNumber = v;
      if (!personalEmail && (k.includes('personal email') || (k.includes('email') && !v.includes('chitkara.edu.in')))) personalEmail = v;
      if (!email && (v.includes('@chitkara.edu.in') || k.includes('university email') || k.includes('official email'))) email = v;
      if (!fatherName && (k.includes('father') && (k.includes('name') || (!k.includes('occ') && !k.includes('phone') && !k.includes('mob'))))) fatherName = v;
      if (!fatherOccupation && (k.includes('father') && (k.includes('occ') || k.includes('profession')))) fatherOccupation = v;
      if (!fatherContact && (k.includes('father') && (k.includes('phone') || k.includes('mob') || k.includes('contact')))) fatherContact = v;
      if (!motherName && (k.includes('mother') && (k.includes('name') || (!k.includes('occ') && !k.includes('phone') && !k.includes('mob'))))) motherName = v;
      if (!motherOccupation && (k.includes('mother') && (k.includes('occ') || k.includes('profession')))) motherOccupation = v;
      if (!motherContact && (k.includes('mother') && (k.includes('phone') || k.includes('mob') || k.includes('contact')))) motherContact = v;
      if (!guardianName && (k.includes('guardian') && (k.includes('name') || !k.includes('phone')))) guardianName = v;
      if (!emergencyContact && (k.includes('emergency') || k.includes('emergency phone') || k.includes('emergency contact'))) emergencyContact = v;
      if (!address && (k.includes('address') || k.includes('permanent address') || k.includes('correspondence address'))) address = v;
      if (!city && k.includes('city')) city = v;
      if (!state && (k === 'state' || k.includes('state of residence'))) state = v;
      if (!pinCode && (k.includes('pin') || k.includes('postal') || k.includes('zip'))) pinCode = v;
      if (!country && (k === 'country' || k.includes('nationality / country'))) country = v;
      if (!residentialStatus && (k.includes('residential') || k.includes('day scholar') || k.includes('hosteler'))) residentialStatus = v;
      if (!hostelBlock && (k.includes('hostel block') || k.includes('hostel name') || k === 'hostel')) hostelBlock = v;
      if (!roomNumber && (k.includes('room no') || k.includes('room number'))) roomNumber = v;
      if (!busRoute && (k.includes('bus route') || k.includes('route no') || k.includes('bus no') || k === 'transport route')) busRoute = v;
      if (!busStop && (k.includes('bus stop') || k.includes('boarding point') || k.includes('pickup point') || k === 'bus stop name')) busStop = v;
      if (!abcId && (k.includes('abc id') || k.includes('academic bank of credit'))) abcId = v;
      if (!antiRaggingRef && (k.includes('anti-ragging') || k.includes('antiragging') || k.includes('anti ragging'))) antiRaggingRef = v;
      if (!libraryCardNo && (k.includes('library') || k.includes('library card') || k.includes('book bank'))) libraryCardNo = v;
      if (!mentor && (k.includes('mentor') || k.includes('proctor') || k.includes('faculty advisor'))) mentor = v;
      if (!mentorEmail && (k.includes('mentor email') || k.includes('proctor email'))) mentorEmail = v;
      if (!mentorPhone && (k.includes('mentor phone') || k.includes('mentor contact') || k.includes('proctor phone'))) mentorPhone = v;
      if (!mentorCabin && (k.includes('mentor cabin') || k.includes('proctor cabin') || k.includes('cabin no'))) mentorCabin = v;
      if (!overallCgpa && (k.includes('cgpa') || k.includes('cumulative'))) overallCgpa = v;
      if (!termSgpa && (k.includes('sgpa') || k.includes('term gpa'))) termSgpa = v;
      if (!overallCgpa && /^[0-9]\.[0-9]{1,2}$/.test(v) && parseFloat(v) >= 5.0 && parseFloat(v) <= 10.0) overallCgpa = v;
    }
  }

  return {
    fullName,
    rollNumber: roll || cleanRoll,
    registrationNumber: regNo || roll || cleanRoll,
    universityRollNo: roll || cleanRoll,
    admissionNumber: roll || cleanRoll,
    formNumber: formNumber || '',
    studentId: studentId || '',
    studentPhoto: studentPhoto || '',
    institute: institute || (cleanRoll ? 'Chitkara University Institute of Engineering & Technology (CUIET)' : ''),
    instituteAbbr: instituteAbbr || (cleanRoll ? 'CUIET' : ''),
    campus: campus || (cleanRoll ? 'Punjab Campus, Rajpura' : ''),
    degree: degree || '',
    program: program || '',
    batch: batch || '',
    currentSemester: semester,
    studyPeriod: semester ? `${semester} SEM` : '',
    section: section || '',
    group: group || section || '',
    mentor: mentor || '',
    mentorEmail: mentorEmail || '',
    mentorCabin: mentorCabin || '',
    mentorPhone: mentorPhone || '',
    mentorDepartment: mentorDepartment || '',
    academicStatus: academicStatus || 'Active / Regular Student',
    email: email || (cleanRoll ? `${cleanRoll}@chitkara.edu.in` : ''),
    personalEmail: personalEmail || '',
    contactNumber: contactNumber || '',
    alternateNumber: alternateNumber || '',
    dob: dob || '',
    bloodGroup: bloodGroup || '',
    gender: gender || '',
    category: category || '',
    domicile: domicile || '',
    nationality: nationality || '',
    religion: religion || '',
    dateOfJoining: dateOfJoining || '',
    fatherName: fatherName || '',
    fatherOccupation: fatherOccupation || '',
    fatherContact: fatherContact || '',
    motherName: motherName || '',
    motherOccupation: motherOccupation || '',
    motherContact: motherContact || '',
    guardianName: guardianName || '',
    emergencyContact: emergencyContact || '',
    address: address || '',
    city: city || '',
    state: state || '',
    pinCode: pinCode || '',
    country: country || '',
    residentialStatus: residentialStatus || '',
    hostelResident: hostelResident || false,
    hostelBlock: hostelBlock || '',
    roomNumber: roomNumber || '',
    busRoute: busRoute || '',
    busStop: busStop || '',
    transportSubscribed: transportSubscribed,
    abcId: abcId || '',
    antiRaggingRef: antiRaggingRef || '',
    libraryCardNo: libraryCardNo || '',
    overallCgpa: overallCgpa || '',
    termSgpa: termSgpa || '',
    activeBacklogs: activeBacklogs || 0,
    attendanceThresholdTarget: attendanceThresholdTarget || 75,
    extraFields
  };
}

function parseChalkpadAttendance(html = '') {
  const subjects = [];
  if (!html) return subjects;

  const tables = html.match(/<table[\s\S]*?<\/table>/gi) || [];
  let attendanceTable = null;

  for (const t of tables) {
    if (t.includes('Delivered') && t.includes('Attended') && (t.includes('%age') || t.includes('%'))) {
      attendanceTable = t;
      break;
    }
  }

  if (attendanceTable) {
    const rows = attendanceTable.match(/<tr[\s\S]*?<\/tr>/gi) || [];
    for (const r of rows) {
      if (r.includes('<th') || r.includes('gridRowHeader')) continue;
      const cells = (r.match(/<td[^>]*>([\s\S]*?)<\/td>/gi) || [])
        .map(c => c.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim());

      // Format: [#, Subject Code, Subject Name, Teacher Name, Date, Delivered, Attended, Absent, DL, ML, %age, TotalApproved DL, TotalApproved ML]
      if (cells.length >= 7) {
        const code = cells[1];
        const name = cells[2];
        const teacher = cells[3] || 'Faculty Assigned';
        const delivered = parseInt(cells[5], 10);
        const attended = parseInt(cells[6], 10);
        const dl = parseInt(cells[8] || '0', 10);
        const ml = parseInt(cells[9] || '0', 10);
        
        let percentage = 0;
        const pctStr = cells[10] ? cells[10].replace('%', '').trim() : '';
        const parsedPct = parseFloat(pctStr);
        if (!isNaN(parsedPct)) {
          percentage = parsedPct;
        } else if (delivered > 0) {
          percentage = Number(((attended / delivered) * 100).toFixed(2));
        }

        if (code && name && !isNaN(delivered) && delivered >= 0) {
          const isLab = name.toLowerCase().includes('lab') || name.toLowerCase().includes('practical') || name.toLowerCase().includes('front end');
          subjects.push({
            id: 'sub_' + (subjects.length + 1) + '_' + code.toLowerCase().replace(/[^a-z0-9]/g, ''),
            code,
            name,
            type: isLab ? 'Practical / Lab' : 'Lecture / Theory',
            faculty: teacher,
            delivered,
            attended,
            dutyLeave: isNaN(dl) ? 0 : dl,
            medicalLeave: isNaN(ml) ? 0 : ml,
            percentage,
            lectureDurationMode: isLab ? 2 : 1,
            credits: isLab ? 2 : 4,
            room: ''
          });
        }
      }
    }
  }

  return subjects;
}

function parseChalkpadCirculars(html = '') {
  const circulars = [];
  if (!html) return circulars;

  const feedRegex = /<div class="ui-feed"[^>]*data-dialog="([^"]*)"[^>]*onclick="getCircular\(([^)]+)\)"[^>]*>([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>/gi;
  let match;
  while ((match = feedRegex.exec(html)) !== null) {
    const dialogId = match[1];
    const args = match[2].split(',').map(s => s.trim().replace(/^['"]|['"]$/g, ''));
    const inner = match[3];

    const titleMatch = inner.match(/<div class="ui-circular-title">([\s\S]*?)<\/div>/i);
    const descMatch = inner.match(/<div class="ui-circular-description">([\s\S]*?)<\/div>/i);
    const unreadMatch = inner.match(/<div[^>]*class="ui-unread-feed"[^>]*>/i);

    const title = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim() : '';
    let desc = descMatch ? descMatch[1].replace(/<span class="ui-read-more[^"]*"[^>]*>[\s\S]*?<\/span>/gi, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim() : '';
    
    const rawTimestamp = args[1] || '';
    let formattedDate = '';
    let isoDate = null;
    if (rawTimestamp.length >= 12) {
      const yy = '20' + rawTimestamp.substring(0, 2);
      const mm = rawTimestamp.substring(2, 4);
      const dd = rawTimestamp.substring(4, 6);
      const hh = rawTimestamp.substring(6, 8);
      const min = rawTimestamp.substring(8, 10);
      const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      const mName = months[parseInt(mm, 10) - 1] || mm;
      formattedDate = `${dd} ${mName} ${yy} at ${hh}:${min}`;
      isoDate = `${yy}-${mm}-${dd}T${hh}:${min}:00`;
    }

    let category = 'General';
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('seating')) category = 'Seating Plan';
    else if (lowerTitle.includes('datesheet')) category = 'Datesheet';
    else if (lowerTitle.includes('st-') || lowerTitle.includes('cat-') || lowerTitle.includes('exam') || lowerTitle.includes('assessment')) category = 'Examination';
    else if (lowerTitle.includes('fee')) category = 'Fee Notice';
    else if (lowerTitle.includes('lab')) category = 'Lab Schedule';

    if (title) {
      circulars.push({
        id: args[0] || String(circulars.length + 1),
        noticeId: rawTimestamp,
        title,
        description: desc || title,
        date: formattedDate,
        isoDate,
        category,
        isUnread: !!unreadMatch,
        dialogId
      });
    }
  }
  return circulars;
}

function parseChalkpadFees(html = '') {
  const receipts = [];
  if (!html) {
    return { receipts: [], totalPaid: 0, totalDue: 0, dueStatus: 'No Records Found', services: [] };
  }

  const feeIdx = html.indexOf('tabViewdhtmlgoodies_tabView4_0');
  if (feeIdx !== -1) {
    const feeEnd = html.indexOf('tabViewdhtmlgoodies_tabView1_6', feeIdx);
    const feeHtml = feeEnd !== -1 ? html.substring(feeIdx, feeEnd) : html.substring(feeIdx, feeIdx + 4000);
    const rows = [...feeHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
    for (const r of rows) {
      const cells = [...r[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(c => c[1].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim());
      if (cells.length >= 5 && /^\d+$/.test(cells[0])) {
        receipts.push({
          srNo: cells[0],
          receiptNo: cells[1],
          paidOn: cells[2],
          session: cells[3],
          amount: parseFloat(cells[4]) || 0,
          currency: 'INR',
          status: 'Paid / Confirmed'
        });
      }
    }
  }

  const paymentServices = [
    { title: 'Fee for JanJun2027', description: 'Next semester tuition and academic fee installment', url: 'https://cuiet.codebrigade.in/onlinePaymentApp_form1.php?userId=0dpW6TC1f5aQ/J787h4GcyqsKyO9sik=&sessionId=' },
    { title: 'Fee For Fine/Activity', description: 'Activity fees, campus fine clearance and penalties', url: 'https://cuiet.codebrigade.in/chalkpadpro/openFeeDetails/displayGrid' },
    { title: 'Fee For Reappear', description: 'Re-appear and backlog exam registration payment', url: 'https://cuiet.codebrigade.in//reAppear/displayGrid' },
    { title: 'Fee For Re-Appear Re-Evaluation', description: 'Subject paper answer sheet re-checking request fee', url: 'https://cuiet.codebrigade.in//reappearReevaluation/displayGrid' },
    { title: 'Apply for Convocation', description: 'Degree conferment and convocation registration', url: 'https://cuiet.codebrigade.in/convocationStudent/displayGrid' }
  ];

  const totalPaid = receipts.reduce((sum, r) => sum + r.amount, 0);

  return {
    receipts,
    totalPaid,
    totalDue: 0,
    dueStatus: 'All Dues Cleared (₹0 Pending)',
    services: paymentServices
  };
}

function parseChalkpadCourses(html = '') {
  const courses = [];
  if (!html) return courses;

  const subIdx = html.indexOf('tabViewdhtmlgoodies_tabView1_2');
  if (subIdx !== -1) {
    const subEnd = html.indexOf('tabViewdhtmlgoodies_tabView1_3', subIdx);
    const subHtml = subEnd !== -1 ? html.substring(subIdx, subEnd) : html.substring(subIdx, subIdx + 3000);
    const rows = [...subHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
    for (const r of rows) {
      const cells = [...r[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(c => c[1].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim());
      if (cells.length >= 8 && /^\d+$/.test(cells[0])) {
        courses.push({
          srNo: cells[0],
          semester: cells[1],
          code: cells[2],
          name: cells[3],
          specialization: cells[4] === '----' ? 'Core Curriculum' : cells[4],
          type: cells[5],
          group: cells[6],
          credits: parseInt(cells[7], 10) || 0
        });
      }
    }
  }
  return courses;
}

function parseChalkpadTimetable(html = '') {
  const schedule = {};
  const periods = [
    { period: 1, time: '04:10 PM - 05:00 PM', start: '16:10', end: '17:00' },
    { period: 2, time: '05:00 PM - 05:50 PM', start: '17:00', end: '17:50' },
    { period: 3, time: '05:50 PM - 06:40 PM', start: '17:50', end: '18:40' },
    { period: 4, time: '06:40 PM - 07:30 PM', start: '18:40', end: '19:30' },
    { period: 5, time: '07:50 PM - 08:30 PM', start: '19:50', end: '20:30' },
    { period: 6, time: '08:30 PM - 09:20 PM', start: '20:30', end: '21:20' }
  ];

  const ttIdx = html.indexOf('tabViewdhtmlgoodies_tabView1_3');
  if (ttIdx !== -1) {
    const ttEnd = html.indexOf('tabViewdhtmlgoodies_tabView1_4', ttIdx);
    const ttHtml = ttEnd !== -1 ? html.substring(ttIdx, ttEnd) : html.substring(ttIdx, ttIdx + 6000);
    const rows = [...ttHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
    
    for (let i = 1; i < rows.length; i++) {
      const cells = [...rows[i][1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(c => c[1].replace(/&nbsp;/g, ' ').trim());
      if (cells.length >= 7) {
        const day = cells[0].replace(/<[^>]+>/g, '').trim();
        schedule[day] = [];
        for (let p = 1; p <= 6; p++) {
          const rawCell = cells[p];
          const cleanText = rawCell.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const periodInfo = periods[p - 1];

          if (!cleanText || cleanText === '' || cleanText === '&nbsp;') {
            schedule[day].push({
              period: p,
              time: periodInfo.time,
              start: periodInfo.start,
              end: periodInfo.end,
              isEmpty: true
            });
          } else {
            const parts = cleanText.split(/(?=[0-9]{2}[A-Z]{3}[0-9]{4})/);
            const classes = [];
            parts.filter(Boolean).forEach(part => {
              const tokens = part.trim().split(/\s+/);
              const code = tokens[0] || '';
              const room = tokens[1] || '';
              const group = tokens[2] || '';
              const faculty = tokens.slice(3).join(' ') || '';
              classes.push({ code, room, group, faculty });
            });

            schedule[day].push({
              period: p,
              time: periodInfo.time,
              start: periodInfo.start,
              end: periodInfo.end,
              isEmpty: false,
              classes,
              raw: cleanText
            });
          }
        }
      }
    }
  }

  return {
    className: '2025-BE-CSE-AI&ML-3 SEM (04:10 PM - 09:20 PM)',
    periods,
    days: schedule
  };
}

function parseChalkpadMarks(html = '', courses = [], attendance = []) {
  const marksData = {
    sessionalMarks: [],
    finalGrades: [],
    termSgpa: null,
    cumulativeCgpa: null,
    isPublished: false
  };

  const subjectList = courses.length > 0 ? courses : attendance;
  if (!html && subjectList.length === 0) return marksData;

  // Extract CGPA / SGPA from HTML
  const cgpaMatch = html.match(/(?:CGPA|Cumulative\s*Grade\s*Point\s*Average)[^0-9]*([0-9]\.[0-9]{1,2})/i) ||
                    html.match(/([0-9]\.[0-9]{1,2})\s*(?:\/\s*10)?\s*(?:CGPA)/i);
  if (cgpaMatch && cgpaMatch[1]) {
    marksData.cumulativeCgpa = cgpaMatch[1];
  }
  const sgpaMatch = html.match(/(?:SGPA|Semester\s*Grade\s*Point\s*Average|Term\s*SGPA)[^0-9]*([0-9]\.[0-9]{1,2})/i);
  if (sgpaMatch && sgpaMatch[1]) {
    marksData.termSgpa = sgpaMatch[1];
  }

  const tables = [...(html.match(/<table[\s\S]*?<\/table>/gi) || [])];
  const marksMap = new Map();

  for (const table of tables) {
    if (table.includes('ST-1') || table.includes('ST-2') || table.includes('Sessional') || 
        table.includes('Max Marks') || table.includes('Marks Obtained') || 
        table.includes('NONCCEActMarks') || table.includes('Internal') || table.includes('Viva')) {
      
      const rows = [...table.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
      for (const r of rows) {
        const cells = [...r[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)]
          .map(c => c[1].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim());
        
        if (cells.length >= 3) {
          const codeCell = cells.find(c => /^(?:[0-9]{2})?[A-Z]{2,4}[0-9]{3,4}$/i.test(c));
          if (codeCell) {
            const numericCells = cells.filter(c => /^\d+(?:\.\d+)?$/.test(c));
            if (numericCells.length > 0) {
              marksMap.set(codeCell.toUpperCase(), {
                cells,
                numeric: numericCells
              });
            }
          }
        }
      }
    }
  }

  subjectList.forEach((sub, idx) => {
    const code = (sub.code || '').toUpperCase();
    const isLab = (sub.name || '').toLowerCase().includes('lab') || 
                  (sub.name || '').toLowerCase().includes('practical') || 
                  (sub.type || '').toLowerCase().includes('practical');

    const scraped = marksMap.get(code);
    let st1 = null;
    let st2 = null;
    let viva = null;
    let assignment = null;
    let status = 'In Progress (Nov 2026 Assessment)';

    if (scraped && scraped.numeric.length >= 1) {
      marksData.isPublished = true;
      status = 'Evaluated';
      if (scraped.numeric.length >= 1) st1 = parseFloat(scraped.numeric[0]);
      if (scraped.numeric.length >= 2) st2 = parseFloat(scraped.numeric[1]);
      if (scraped.numeric.length >= 3) viva = parseFloat(scraped.numeric[2]);
      if (scraped.numeric.length >= 4) assignment = parseFloat(scraped.numeric[3]);
    }

    marksData.sessionalMarks.push({
      id: `mark_${idx + 1}_${code.toLowerCase()}`,
      code,
      name: sub.name || code,
      faculty: sub.faculty || 'Faculty Assigned',
      type: isLab ? 'Practical / Lab' : (sub.type || 'Universal / Theory'),
      credits: sub.credits || (isLab ? 3 : 4),
      st1: st1 !== null ? { max: 30, obtained: st1 } : { max: 30, obtained: null, label: 'ST-1 Complete' },
      st2: st2 !== null ? { max: 30, obtained: st2 } : { max: 30, obtained: null, label: 'CAT-II Nov 2026' },
      viva: isLab 
        ? (viva !== null ? { max: 40, obtained: viva } : { max: 40, obtained: null, label: 'Lab Evaluation' })
        : null,
      assignments: assignment !== null 
        ? { max: 30, obtained: assignment } 
        : { max: 30, obtained: null, label: 'Internal Activity' },
      status,
      group: sub.group || 'Registered Group'
    });
  });

  return marksData;
}

// -------------------------------------------------------------------
// API ROUTES
// -------------------------------------------------------------------

// Official Chitkara University Academic Sessions
const OFFICIAL_CHALKPAD_SESSIONS = [
  { id: "20", name: "JulDec2026", isCurrent: true },
  { id: "19", name: "JanJun2026" },
  { id: "18", name: "Jul-Dec2025" },
  { id: "17", name: "JanJun2025" },
  { id: "11", name: "Jul-Dec2024" },
  { id: "10", name: "JanJun2024" },
  { id: "9", name: "Jul-Dec2023" },
  { id: "8", name: "JanJun2023" },
  { id: "7", name: "Jul-Dec 2022" },
  { id: "21", name: "JanJun2027" },
  { id: "27", name: "JulDec2027" },
  { id: "23", name: "JanJun2028" },
  { id: "24", name: "JulDec2028" },
  { id: "25", name: "JanJun2029" },
  { id: "26", name: "JulDec2029" }
];

function getCurrMonthSessionId(sessionsList = OFFICIAL_CHALKPAD_SESSIONS) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const targetPrefix = month >= 7 ? 'jul' : 'jan';

  const match = sessionsList.find(s => {
    const clean = s.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    return clean.includes(targetPrefix) && clean.includes(String(year));
  });

  return match ? match.id : '20';
}

// 1. Fetch available sessions from CUIET portal
app.get('/api/chalkpad/sessions', async (req, res) => {
  const currentSessionId = getCurrMonthSessionId(OFFICIAL_CHALKPAD_SESSIONS);
  res.json({
    success: true,
    currentSessionId,
    sessions: OFFICIAL_CHALKPAD_SESSIONS
  });
});

// 2. REAL UNIVERSITY LOGIN (Automated browser authentication against cuiet.codebrigade.in)
app.post('/api/chalkpad/login', async (req, res) => {
  if (process.env.VERCEL) {
    return res.status(503).json({
      success: false,
      error: 'Vercel Serverless cannot run live Chrome/Puppeteer 2FA sessions. Please deploy the included Dockerfile backend on Render/Railway and set VITE_API_URL in Vercel.'
    });
  }

  const { username, password, sessionId } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, error: 'University ID / Roll Number and Password are required' });
  }

  const cleanRoll = username.trim();

  // Close any existing active 2FA browser session for this roll number to prevent RAM accumulation
  for (const [id, session] of activeAuthSessions.entries()) {
    if (session.username === cleanRoll) {
      if (session.browser) {
        session.browser.close().catch(() => {});
      }
      activeAuthSessions.delete(id);
    }
  }

  try {
    console.log(`Attempting live authentication for student: ${cleanRoll}`);
    const loginResult = await loginToChitkaraChalkpad(cleanRoll, password, sessionId);

    if (!loginResult.success) {
      return res.status(401).json({
        success: false,
        error: loginResult.error || 'Invalid University Roll Number or Password. Please check your credentials.'
      });
    }

    // Check if interactive security check (Turnstile) needs human click in ChalkPlus UI
    if (loginResult.requiresCaptcha) {
      const authSessionId = crypto.randomUUID();
      activeAuthSessions.set(authSessionId, {
        browser: loginResult.browser,
        page: loginResult.page,
        username: cleanRoll,
        password,
        sessionId,
        captchaBox: loginResult.captchaBox,
        createdAt: Date.now()
      });

      return res.json({
        success: true,
        requiresCaptcha: true,
        authSessionId,
        captchaImage: loginResult.captchaImage,
        captchaBox: loginResult.captchaBox
      });
    }

    // Check if Chitkara University requires 2FA OTP verification
    if (loginResult.requiresOtp) {
      const authSessionId = crypto.randomUUID();
      activeAuthSessions.set(authSessionId, {
        browser: loginResult.browser,
        page: loginResult.page,
        username: cleanRoll,
        createdAt: Date.now()
      });

      console.log(`🔐 2FA OTP requested by university for ${cleanRoll}. Active session ID: ${authSessionId}`);

      return res.json({
        success: true,
        requiresOtp: true,
        authSessionId,
        message: loginResult.message || 'A one-time verification password (OTP) has been sent to your registered university mobile/email.'
      });
    }

    // Parse the live real HTML returned directly from the student's logged in session
    const realStudentData = buildAndSaveStudentData(cleanRoll, loginResult.html);
    const token = jwt.sign({ rollNumber: cleanRoll }, JWT_SECRET, { expiresIn: '30d' });

    console.log(`✅ Authentication succeeded directly for ${cleanRoll}! Extracted ${realStudentData.attendance.length} enrolled subjects.`);

    return res.json({
      success: true,
      message: 'Successfully authenticated with Chitkara University!',
      token,
      studentData: realStudentData
    });
  } catch (err) {
    console.error('Login process error:', err);
    return res.status(500).json({
      success: false,
      error: 'Portal connection error: ' + err.message
    });
  }
});

function buildAndSaveStudentData(roll, html) {
  const realProfile = parseChalkpadProfile(html, roll);
  const realAttendance = parseChalkpadAttendance(html);
  const realCourses = parseChalkpadCourses(html);
  const realCirculars = parseChalkpadCirculars(html);
  const realFees = parseChalkpadFees(html);
  const realTimetable = parseChalkpadTimetable(html);
  const realMarks = parseChalkpadMarks(html, realCourses, realAttendance);

  const realStudentData = {
    profile: realProfile,
    attendance: realAttendance,
    marks: realMarks,
    results: {
      sessional: realMarks.sessionalMarks,
      final: realMarks.finalGrades,
      sgpa: realMarks.termSgpa,
      cgpa: realMarks.cumulativeCgpa
    },
    circulars: realCirculars,
    fees: realFees,
    courses: realCourses,
    timetable: realTimetable
  };

  saveStudentData(roll, realStudentData);
  return realStudentData;
}

// 2a-ii. FORWARD HUMAN CLICK ON TURNSTILE WIDGET
app.post('/api/chalkpad/captcha-click', async (req, res) => {
  const { authSessionId, clickX, clickY } = req.body;
  const session = activeAuthSessions.get(authSessionId);
  if (!session) {
    return res.status(400).json({ success: false, error: 'Security check session expired. Please sign in again.' });
  }

  try {
    const result = await clickCaptchaAndCheck(
      session.browser,
      session.page,
      session.captchaBox,
      clickX,
      clickY,
      session.username,
      session.password,
      session.sessionId
    );

    if (!result.success) {
      activeAuthSessions.delete(authSessionId);
      return res.status(401).json({ success: false, error: result.error });
    }

    if (result.requiresCaptcha) {
      session.captchaBox = result.captchaBox;
      return res.json({
        success: true,
        requiresCaptcha: true,
        authSessionId,
        captchaImage: result.captchaImage,
        captchaBox: result.captchaBox
      });
    }

    if (result.requiresOtp) {
      return res.json({
        success: true,
        requiresOtp: true,
        authSessionId,
        message: result.message
      });
    }

    activeAuthSessions.delete(authSessionId);
    const realStudentData = buildAndSaveStudentData(session.username, result.html);
    const token = jwt.sign({ rollNumber: session.username }, JWT_SECRET, { expiresIn: '30d' });
    return res.json({ success: true, token, studentData: realStudentData });
  } catch (err) {
    activeAuthSessions.delete(authSessionId);
    return res.status(500).json({ success: false, error: 'Security check error: ' + err.message });
  }
});

// 2a-iii. REFRESH CAPTCHA SCREENSHOT / CHECK VERIFICATION STATUS
app.post('/api/chalkpad/captcha-refresh', async (req, res) => {
  const { authSessionId } = req.body;
  const session = activeAuthSessions.get(authSessionId);
  if (!session) {
    return res.status(400).json({ success: false, error: 'Security check session expired. Please sign in again.' });
  }

  try {
    const result = await refreshCaptchaWidget(
      session.browser,
      session.page,
      session.username,
      session.password,
      session.sessionId
    );

    if (!result.success) {
      activeAuthSessions.delete(authSessionId);
      return res.status(401).json({ success: false, error: result.error });
    }

    if (result.requiresCaptcha) {
      session.captchaBox = result.captchaBox;
      return res.json({
        success: true,
        requiresCaptcha: true,
        authSessionId,
        captchaImage: result.captchaImage,
        captchaBox: result.captchaBox
      });
    }

    if (result.requiresOtp) {
      return res.json({
        success: true,
        requiresOtp: true,
        authSessionId,
        message: result.message
      });
    }

    activeAuthSessions.delete(authSessionId);
    const realStudentData = buildAndSaveStudentData(session.username, result.html);
    const token = jwt.sign({ rollNumber: session.username }, JWT_SECRET, { expiresIn: '30d' });
    return res.json({ success: true, token, studentData: realStudentData });
  } catch (err) {
    activeAuthSessions.delete(authSessionId);
    return res.status(500).json({ success: false, error: 'Refresh error: ' + err.message });
  }
});

// 2b. VERIFY 2FA OTP AGAINST CHITKARA UNIVERSITY
app.post('/api/chalkpad/verify-otp', async (req, res) => {
  const { authSessionId, otp } = req.body;

  if (!authSessionId || !otp) {
    return res.status(400).json({ success: false, error: 'Session ID and OTP are required' });
  }

  const session = activeAuthSessions.get(authSessionId);
  if (!session) {
    return res.status(400).json({
      success: false,
      error: 'Authentication session expired or not found. Please log in again.'
    });
  }

  try {
    console.log(`Verifying OTP for student: ${session.username}...`);
    const verifyResult = await verifyChitkaraOtp(session.browser, session.page, otp);

    if (!verifyResult.success) {
      return res.status(401).json({
        success: false,
        error: verifyResult.error || 'Invalid OTP code. Please check and try again.'
      });
    }

    // OTP succeeded! Clean up browser session
    activeAuthSessions.delete(authSessionId);

    // Scrape real profile, attendance, circulars, fees, courses, timetable, marks safely (ZERO disk writes)
    const realProfile = parseChalkpadProfile(verifyResult.html, session.username);
    const realAttendance = parseChalkpadAttendance(verifyResult.html);
    const realCourses = parseChalkpadCourses(verifyResult.html);
    const realCirculars = parseChalkpadCirculars(verifyResult.html);
    const realFees = parseChalkpadFees(verifyResult.html);
    const realTimetable = parseChalkpadTimetable(verifyResult.html);
    const realMarks = parseChalkpadMarks(verifyResult.html, realCourses, realAttendance);

    const realStudentData = {
      profile: realProfile,
      attendance: realAttendance,
      marks: realMarks,
      results: {
        sessional: realMarks.sessionalMarks,
        final: realMarks.finalGrades,
        sgpa: realMarks.termSgpa,
        cgpa: realMarks.cumulativeCgpa
      },
      circulars: realCirculars,
      fees: realFees,
      courses: realCourses,
      timetable: realTimetable
    };

    saveStudentData(session.username, realStudentData);
    const token = jwt.sign({ rollNumber: session.username }, JWT_SECRET, { expiresIn: '30d' });

    console.log(`✅ 2FA Verification succeeded for ${session.username}! Extracted ${realAttendance.length} enrolled subjects.`);

    return res.json({
      success: true,
      message: 'Successfully verified and logged in to Chitkara Chalkpad!',
      token,
      studentData: realStudentData
    });
  } catch (err) {
    console.error('OTP verification error:', err);
    activeAuthSessions.delete(authSessionId);
    return res.status(500).json({
      success: false,
      error: 'OTP verification error: ' + err.message
    });
  }
});

// 2c. RESEND OTP
app.post('/api/chalkpad/resend-otp', async (req, res) => {
  const { authSessionId } = req.body;
  const session = activeAuthSessions.get(authSessionId);
  if (!session) {
    return res.status(400).json({ success: false, error: 'Session expired. Please sign in again.' });
  }

  try {
    const resendResult = await resendChitkaraOtp(session.page);
    if (resendResult.success) {
      return res.json({ success: true, message: 'OTP has been resent to your registered university mobile/email.' });
    } else {
      return res.status(500).json({ success: false, error: resendResult.error || 'Could not resend OTP.' });
    }
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to resend OTP: ' + err.message });
  }
});

// 3. GET CURRENT LOGGED IN STUDENT DATA
app.get('/api/student/current', (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, error: 'Not authenticated' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ success: false, error: 'Session expired' });
    }

    let data = loadStudentData(decoded.rollNumber);

    if (!data) {
      return res.json({ success: true, studentData: null });
    }

    res.json({ success: true, studentData: data });
  });
});

// 4. STUDENT LOOKUP (Check real authenticated student in memory - strictly real data)
app.get('/api/student/lookup', (req, res) => {
  const rollNumber = (req.query.rollNumber || '').trim();

  if (!rollNumber) {
    return res.status(400).json({ success: false, error: 'Roll number query parameter is required' });
  }

  // 1. Check in real authenticated student sessions in memory
  const activeStudent = loadStudentData(rollNumber);
  if (activeStudent && activeStudent.profile) {
    const prof = activeStudent.profile;
    return res.json({
      success: true,
      found: true,
      student: {
        rollNumber: prof.rollNumber,
        fullName: prof.fullName,
        studentPhoto: prof.studentPhoto,
        program: prof.program,
        group: prof.group || prof.section,
        batch: prof.batch,
        semester: prof.currentSemester,
        institute: prof.institute || 'Chitkara University Institute of Engineering & Technology (CUIET)',
        campus: prof.campus || 'Punjab Campus, Rajpura',
        status: prof.academicStatus || 'Active / Regular Student',
        mentor: prof.mentor,
        residentialStatus: prof.residentialStatus,
        source: 'Live Verified Chalkpad Profile'
      }
    });
  }

  return res.json({
    success: true,
    found: false,
    message: `No verified active session found for Roll Number ${rollNumber}. Only real student accounts authenticated via the university login portal are displayed.`
  });
});

// 5. DIRECTORY LIST (Real authenticated student sessions only - zero mock/fake data)
app.get('/api/student/directory', (req, res) => {
  const studentsDb = loadStudentsDB();
  const list = Object.entries(studentsDb).map(([roll, data]) => {
    const p = data.profile || {};
    return {
      rollNumber: p.rollNumber || roll,
      fullName: p.fullName || 'Student',
      program: p.program || '',
      group: p.group || p.section || '',
      studentPhoto: p.studentPhoto || '',
      semester: p.currentSemester || null
    };
  });

  res.json({ success: true, students: list });
});

// 6. PHOTO PROXY (Bypass S3 CORS or Hotlink protections with SSRF domain allowlisting)
const ALLOWED_PHOTO_HOSTS = [
  's3.amazonaws.com',
  'cbrig-assets.s3.amazonaws.com',
  'cuiet.codebrigade.in',
  'chitkara.edu.in',
  'codebrigade.in'
];

function isAllowedPhotoUrl(urlStr) {
  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const hostname = parsed.hostname.toLowerCase();
    return ALLOWED_PHOTO_HOSTS.some(allowed => 
      hostname === allowed || hostname.endsWith('.' + allowed)
    );
  } catch (e) {
    return false;
  }
}

app.get('/api/student/photo-proxy', (req, res) => {
  const imageUrl = req.query.url;
  if (!imageUrl || !imageUrl.startsWith('http')) {
    return res.status(400).send('Invalid URL');
  }

  if (!isAllowedPhotoUrl(imageUrl)) {
    return res.status(403).send('Forbidden: Domain not permitted by photo proxy policy');
  }

  try {
    const parsed = new URL(imageUrl);
    const client = parsed.protocol === 'https:' ? https : http;
    
    client.get(imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        'Referer': 'https://cuiet.codebrigade.in/'
      }
    }, (proxyRes) => {
      if (proxyRes.statusCode !== 200) {
        return res.status(proxyRes.statusCode).send('Failed to fetch image');
      }
      res.setHeader('Content-Type', proxyRes.headers['content-type'] || 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      proxyRes.pipe(res);
    }).on('error', (err) => {
      res.status(500).send('Proxy error: ' + err.message);
    });
  } catch (err) {
    res.status(500).send('Server error: ' + err.message);
  }
});

// Serve frontend build for production
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'Endpoint not found' });
  }
  res.sendFile(path.join(distPath, 'index.html'));
});

if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 CUIET Academic Portal Server running at http://0.0.0.0:${PORT}`);
  });
}

export default app;
