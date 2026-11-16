import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import fs from 'fs';
import path from 'path';

puppeteer.use(StealthPlugin());

export async function getChromeExecutablePath() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH) {
    if (fs.existsSync(process.env.PUPPETEER_EXECUTABLE_PATH)) {
      return process.env.PUPPETEER_EXECUTABLE_PATH;
    }
  }

  const platform = process.platform;

  // 1. On macOS, prefer official Google Chrome app (avoids automation flags)
  if (platform === 'darwin') {
    const macCandidates = [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary',
      '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
    ];
    for (const p of macCandidates) {
      if (fs.existsSync(p)) return p;
    }
  }

  // 2. On Windows, check standard installation directories
  if (platform === 'win32') {
    const programFiles = process.env.PROGRAMFILES || 'C:\\Program Files';
    const programFilesX86 = process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)';
    const localAppData = process.env.LOCALAPPDATA || '';
    const winCandidates = [
      path.join(programFiles, 'Google\\Chrome\\Application\\chrome.exe'),
      path.join(programFilesX86, 'Google\\Chrome\\Application\\chrome.exe'),
      path.join(localAppData, 'Google\\Chrome\\Application\\chrome.exe'),
      path.join(programFiles, 'Microsoft\\Edge\\Application\\msedge.exe'),
      path.join(programFilesX86, 'Microsoft\\Edge\\Application\\msedge.exe')
    ];
    for (const p of winCandidates) {
      if (fs.existsSync(p)) return p;
    }
  }

  // 3. On Linux, check standard system binaries
  const linuxCandidates = [
    '/usr/bin/google-chrome-stable',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
    '/snap/bin/chromium'
  ];
  for (const p of linuxCandidates) {
    if (fs.existsSync(p)) return p;
  }

  // 4. Try Puppeteer's bundled/downloaded browser binary (installed via postinstall)
  try {
    const defaultPath = await puppeteer.executablePath();
    if (defaultPath && fs.existsSync(defaultPath)) {
      return defaultPath;
    }
  } catch (e) {}

  // 5. Scan cloud container cache directories on Linux (Render, Railway, local project cache, etc.)
  const cacheDirs = [
    path.join(process.cwd(), '.cache', 'puppeteer'),
    path.resolve('.cache/puppeteer'),
    '/opt/render/.cache/puppeteer',
    path.join(process.env.HOME || '', '.cache', 'puppeteer')
  ];

  for (const dir of cacheDirs) {
    if (fs.existsSync(dir)) {
      try {
        const findBinary = (d, depth = 0) => {
          if (depth > 6) return null;
          const files = fs.readdirSync(d);
          for (const f of files) {
            const full = path.join(d, f);
            const stat = fs.statSync(full);
            if (stat.isDirectory()) {
              const res = findBinary(full, depth + 1);
              if (res) return res;
            } else if ((f === 'chrome' || f === 'chromium') && (stat.mode & 0o111)) {
              return full;
            }
          }
          return null;
        };
        const found = findBinary(dir);
        if (found) return found;
      } catch (e) {}
    }
  }

  // Fallback defaults if physically present on disk
  if (platform === 'darwin' && fs.existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')) {
    return '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  } else if (platform === 'win32' && fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')) {
    return 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  }
  return null;
}

function parseChalkpadErrorMessage(raw) {
  if (!raw) return 'Invalid credentials. Please check your Roll Number and Password.';
  const trimmed = raw.trim();
  const match = trimmed.match(/0\|[^-\|]+-([^\|]+)\|/);
  if (match && match[1]) {
    return match[1].trim();
  }
  const altMatch = trimmed.match(/0\|([^\|]+)\|/);
  if (altMatch && altMatch[1]) {
    return altMatch[1].replace(/^[a-zA-Z0-9_]+-/, '').trim();
  }
  return trimmed.replace(/\[x\]/g, '').trim() || 'Authentication failed. Please verify your credentials.';
}

async function safeClick(page, x, y, timeoutMs = 2000) {
  try {
    await Promise.race([
      page.mouse.click(x, y),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Click timed out')), timeoutMs))
    ]);
  } catch (err) {}
}

export async function loginToChitkaraChalkpad(username, password, sessionId = '20') {
  const executablePath = await getChromeExecutablePath();
  const isHeadless = process.env.HEADLESS === 'true';
  const launchOptions = {
    headless: isHeadless ? 'new' : false,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--window-position=-2400,-2400',
      '--window-size=1280,800',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-notifications',
      '--mute-audio'
    ]
  };

  if (executablePath && fs.existsSync(executablePath)) {
    console.log(`Using resolved Chrome binary at: ${executablePath}`);
    launchOptions.executablePath = executablePath;
  }

  const browser = await puppeteer.launch(launchOptions);

  try {
    const page = (await browser.pages())[0] || (await browser.newPage());
    await page.setViewport({ width: 1280, height: 800 });

    let checkLoginResponseBody = null;
    page.on('response', async (res) => {
      if (res.url().includes('checkLogin')) {
        try {
          checkLoginResponseBody = await res.text();
        } catch (e) {}
      }
    });

    console.log(`Navigating to Chalkpad login page...`);
    await page.goto('https://cuiet.codebrigade.in/loginManager/load', {
      waitUntil: 'domcontentloaded',
      timeout: 25000
    });

    // Resolve Turnstile FIRST before typing into inputs (prevents reRenderLoginCaptcha from resetting captcha)
    console.log(`Resolving Cloudflare Turnstile verification for ${username}...`);
    let turnstileToken = null;

    // Wait up to 15 seconds for Turnstile to verify and populate cf-turnstile-response
    for (let attempt = 0; attempt < 30; attempt++) {
      try {
        turnstileToken = await page.evaluate(() => {
          const el = document.querySelector('[name="cf-turnstile-response"]');
          return el && el.value && el.value.length > 20 ? el.value : null;
        });
      } catch (e) {}

      if (turnstileToken) {
        console.log(`✅ Turnstile token acquired (${turnstileToken.length} chars) on attempt ${attempt + 1}!`);
        break;
      }

      // If token not yet present after 3 seconds, click the container once
      if (attempt === 6) {
        try {
          const captchaEl = await page.$('#loginCaptcha');
          if (captchaEl) {
            const box = await captchaEl.boundingBox();
            if (box) {
              console.log(`Clicking Turnstile container once at (${box.x + 25}, ${box.y + 25})...`);
              await page.mouse.click(box.x + 25, box.y + 25);
            }
          }
        } catch (e) {}
      }

      await new Promise((r) => setTimeout(r, 500));
    }

    if (!turnstileToken) {
      console.warn(`Turnstile token could not be acquired within timeout for ${username}.`);
      await browser.close();
      return {
        success: false,
        error: 'University security check (Turnstile Captcha) timed out. Please try logging in again.'
      };
    }

    // Now enter credentials safely
    await page.waitForSelector('#txtUsername', { timeout: 10000 });
    await page.type('#txtUsername', username, { delay: 20 });
    await page.type('#txtPassword', password, { delay: 20 });

    // Select session if option exists
    try {
      if (sessionId) {
        await page.select('#txtSession', String(sessionId));
      }
    } catch (e) {}

    // Brief stabilization pause before form submission
    await new Promise((r) => setTimeout(r, 500));

    // Click submit button
    const submitBtn = await page.$('input[type="image"]');
    if (submitBtn) {
      await submitBtn.click();
    } else {
      await page.keyboard.press('Enter');
    }

    // Wait for response or navigation
    let isOtpStep = false;
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 400));
      const currentUrl = page.url();

      if (currentUrl.includes('multiAuthentication') || (checkLoginResponseBody && checkLoginResponseBody.includes('otpBit'))) {
        isOtpStep = true;
        break;
      }

      if (currentUrl.includes('/main') || currentUrl.includes('/dashboardFeed')) {
        break;
      }

      if (checkLoginResponseBody && checkLoginResponseBody.trim().startsWith('0|')) {
        break;
      }
    }

    // If checkLogin returned an error string
    if (checkLoginResponseBody) {
      const trimmed = checkLoginResponseBody.trim();
      if (trimmed.startsWith('0|')) {
        await browser.close();
        const parsedError = parseChalkpadErrorMessage(trimmed);
        return {
          success: false,
          error: parsedError
        };
      }
    }

    // CASE 1: University requires 2FA OTP verification!
    if (isOtpStep || page.url().includes('multiAuthentication')) {
      console.log(`Chitkara 2FA OTP step triggered for user: ${username}`);
      
      try {
        if (!page.url().includes('multiAuthentication')) {
          await page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 6000 });
        }
      } catch (e) {}

      try {
        await page.waitForSelector('#OTPText', { timeout: 10000 });
      } catch (e) {}

      // Keep browser and page open for OTP step
      return {
        success: true,
        requiresOtp: true,
        browser,
        page,
        message: 'A one-time verification password (OTP) has been sent to your registered university mobile/email.'
      };
    }

    // CASE 2: Still on login page without OTP and without main -> Error notice check
    if (page.url().includes('loginManager')) {
      let errorNotice = null;
      try {
        errorNotice = await page.evaluate(() => {
          const noticeCell = document.getElementById('loginNoticeCell');
          if (noticeCell && noticeCell.innerText) {
            const t = noticeCell.innerText.trim();
            if (t && t !== '[x]') return t;
          }
          return null;
        });
      } catch (e) {}

      await browser.close();
      return {
        success: false,
        error: errorNotice ? errorNotice.replace(/\[x\]/g, '').trim() : 'Invalid University Roll Number or Password. Please check your credentials.'
      };
    }

    // CASE 3: Direct login without OTP (already on /main or /dashboardFeed)
    const scrapedData = await scrapeChitkaraPages(page);
    await browser.close();
    return {
      success: true,
      requiresOtp: false,
      ...scrapedData
    };
  } catch (err) {
    await browser.close().catch(() => {});
    throw err;
  }
}

export async function verifyChitkaraOtp(browser, page, otp) {
  try {
    const cleanOtp = String(otp || '').trim();
    console.log(`🔑 Verifying OTP against Chitkara: ${cleanOtp}`);

    // 1. Ensure page has loaded multiAuthentication
    if (!page.url().includes('multiAuthentication')) {
      try {
        await page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 5000 });
      } catch (e) {}
    }

    try {
      await page.waitForSelector('#OTPText', { timeout: 10000 });
    } catch (e) {}

    // 2. Remove readonly, disabled, and maxlength restrictions, and inject the clean OTP
    await page.evaluate((val) => {
      const el = document.getElementById('OTPText');
      if (el) {
        el.removeAttribute('readonly');
        el.removeAttribute('disabled');
        el.removeAttribute('maxlength');
        el.value = val;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
      // Ensure the submit row and button are visible and enabled
      const submitRow = document.getElementById('submitButton');
      if (submitRow) submitRow.style.display = '';
      const closeBtn = document.getElementById('close');
      if (closeBtn) {
        closeBtn.removeAttribute('disabled');
        closeBtn.style.display = '';
      }
    }, cleanOtp);

    // Double check exact value matches cleanOtp
    const verifiedVal = await page.$eval('#OTPText', el => el.value).catch(() => cleanOtp);
    console.log(`Verified OTP field value: "${verifiedVal}" (expected: "${cleanOtp}")`);

    // 3. Listen for the AJAX response from multiAuthentication/add
    let addResponseText = null;
    const responseHandler = async (res) => {
      if (res.url().includes('multiAuthentication/add')) {
        try {
          addResponseText = await res.text();
        } catch (e) {}
      }
    };
    page.on('response', responseHandler);

    // 4. Click Submit button or trigger form submit
    let submitted = false;
    try {
      submitted = await page.evaluate(() => {
        const btn = document.getElementById('close');
        if (btn) {
          btn.click();
          return true;
        }
        return false;
      });
    } catch (e) {}

    if (!submitted) {
      try {
        await page.click('#close');
        submitted = true;
      } catch (e) {
        await page.evaluate(() => {
          if (typeof $ !== 'undefined' && $('#form1').length) {
            $('#form1').submit();
          } else {
            const form = document.getElementById('form1') || document.querySelector('form');
            if (form) form.submit();
          }
        });
      }
    }

    // 5. Wait up to 10 seconds for addResponseText or navigation to /main
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 500));
      const currentUrl = page.url();
      if (currentUrl.includes('/main') || currentUrl.includes('/dashboardFeed')) {
        break;
      }
      if (addResponseText) {
        break;
      }
    }

    page.off('response', responseHandler);

    // 6. Check if Chitkara returned a specific error
    if (addResponseText) {
      const text = addResponseText.trim();
      console.log(`Chitkara OTP response: ${text}`);

      if (text.includes('expiredOtp')) {
        return { success: false, error: 'Your OTP has expired. Please sign in again.' };
      }
      if (text.includes('attempt')) {
        return { success: false, error: 'Incorrect OTP entered multiple times. Please wait and try again.' };
      }
      if (text.includes('deactivated')) {
        return { success: false, error: 'Too many incorrect attempts today. Please contact university admin.' };
      }
      if (text.startsWith('10|')) {
        const parts = text.split('|');
        let errorMsg = 'Invalid OTP. Please check the code and try again.';
        if (parts[1]) {
          const sub = parts[1].split('-');
          if (sub[1]) errorMsg = sub[1].trim();
        }
        return { success: false, error: errorMsg };
      }
      console.log('✅ OTP accepted by Chitkara University!');
    }

    // 7. Navigate directly to /main
    console.log('Navigating to Chitkara main portal (/main)...');
    if (!page.url().includes('/main') && !page.url().includes('/dashboardFeed')) {
      try {
        await page.goto('https://cuiet.codebrigade.in/main', {
          waitUntil: 'domcontentloaded',
          timeout: 15000
        });
      } catch (e) {
        console.warn('Navigation note:', e.message);
      }
    }

    // 8. Scrape all real student data
    console.log(`Scraping authenticated student portal... Current URL: ${page.url()}`);
    const scrapedData = await scrapeChitkaraPages(page);
    await browser.close().catch(() => {});
    return {
      success: true,
      ...scrapedData
    };
  } catch (err) {
    console.error('Error during verifyChitkaraOtp:', err);
    throw err;
  }
}

export async function resendChitkaraOtp(page) {
  return await page.evaluate(() => {
    if (typeof reSendOtpFoo === 'function') {
      reSendOtpFoo();
      return { success: true };
    }
    const resendBtn = document.getElementById('resendOtpSpan') || document.getElementById('sendOtp');
    if (resendBtn) {
      resendBtn.click();
      return { success: true };
    }
    return { success: false, error: 'Resend button not found on page.' };
  });
}

async function scrapeChitkaraPages(page) {
  let combinedHtml = '';

  // 1. Wait 3.5s for dashboardFeed to finish rendering DOM and AJAX feeds
  await new Promise((r) => setTimeout(r, 3500));

  try {
    const feedHtml = await page.content();
    if (feedHtml && !feedHtml.includes('404 Page Not Found')) {
      combinedHtml += ' ' + feedHtml;
    }
  } catch (e) {}

  // 2. Discover links on dashboard
  let links = [];
  try {
    links = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('a[href]'))
        .map(a => ({ text: (a.innerText || '').trim(), href: a.href }))
        .filter(l => l.href && l.href.startsWith('http') && !l.href.includes('logout'));
    });
  } catch (e) {}

  const findLink = (keyword) => {
    const k = keyword.toLowerCase();
    const found = links.find(l => l.href.toLowerCase().includes(k) || l.text.toLowerCase().includes(k));
    return found ? found.href : null;
  };

  const attendanceCandidates = [
    findLink('attendance'),
    'https://cuiet.codebrigade.in/studentAttendance/displayGrid',
    'https://cuiet.codebrigade.in/subjectAttendance/displayGrid',
    'https://cuiet.codebrigade.in/studentAttendance'
  ].filter(Boolean);

  const detailsCandidates = [
    findLink('studentdetails') || findLink('profile'),
    'https://cuiet.codebrigade.in/studentDetails/displayGrid',
    'https://cuiet.codebrigade.in/studentDetails'
  ].filter(Boolean);

  const mainPortalCandidates = [
    'https://cuiet.codebrigade.in/main',
    'https://cuiet.codebrigade.in/main/load'
  ];

  // 3. Fetch attendance page
  for (const url of attendanceCandidates) {
    try {
      console.log(`Checking attendance URL: ${url}`);
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 });
      const html = await page.content();
      if (html && !html.includes('404 Page Not Found') && html.length > 500) {
        console.log(`✅ Attendance found at: ${url} (length: ${html.length})`);
        combinedHtml += ' ' + html;
        break;
      }
    } catch (e) {}
  }

  // 4. Fetch student details page & trigger NonCCE marks report
  for (const url of detailsCandidates) {
    try {
      console.log(`Checking profile URL: ${url}`);
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 });
      
      // Trigger studentDetails marks AJAX if present
      try {
        await page.evaluate(() => {
          if (typeof createNonCce === 'function') createNonCce();
          if (typeof createNonCceReport === 'function') createNonCceReport();
        });
        await new Promise((r) => setTimeout(r, 1500));
      } catch (e) {}

      const html = await page.content();
      if (html && !html.includes('404 Page Not Found') && html.length > 500) {
        console.log(`✅ Profile details & marks found at: ${url} (length: ${html.length})`);
        combinedHtml += ' ' + html;
        break;
      }
    } catch (e) {}
  }

  // 5. Fetch performance & marks module
  const performanceCandidates = [
    findLink('performance'),
    findLink('mark'),
    'https://cuiet.codebrigade.in/studentPerformanceParent/graphDisplay',
    'https://cuiet.codebrigade.in/studentPerformanceParent/display',
    'https://cuiet.codebrigade.in/studentMarks/displayGrid',
    'https://cuiet.codebrigade.in/studentPerformanceParent'
  ].filter(Boolean);

  for (const url of performanceCandidates) {
    try {
      console.log(`Checking marks/performance URL: ${url}`);
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 });
      await new Promise((r) => setTimeout(r, 2000));
      const html = await page.content();
      if (html && !html.includes('404 Page Not Found') && html.length > 500) {
        console.log(`✅ Performance & marks found at: ${url} (length: ${html.length})`);
        combinedHtml += ' ' + html;
        break;
      }
    } catch (e) {}
  }

  // 6. Fetch main portal layout
  for (const url of mainPortalCandidates) {
    try {
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 });
      const html = await page.content();
      if (html && !html.includes('404 Page Not Found') && html.length > 500) {
        combinedHtml += ' ' + html;
        break;
      }
    } catch (e) {}
  }

  const cookies = await page.cookies();
  const cookieHeader = cookies.map((c) => `${c.name}=${c.value}`).join('; ');

  return {
    html: combinedHtml,
    cookieHeader
  };
}
