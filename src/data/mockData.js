// Clean empty student data template - NO mock data
export const emptyStudentData = {
  profile: null,
  attendance: [],
  results: {
    semesters: []
  }
};

// Deprecated alias for backwards compatibility during migration
export const initialStudentData = emptyStudentData;
