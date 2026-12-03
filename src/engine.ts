
import {
  StudentProfile,
  Scholarship,
  EligibilityResult
} from './types';

function calculateAge(dateOfBirth: string): number {
  if (!dateOfBirth) return -1;

  const birth = new Date(dateOfBirth);

  if (Number.isNaN(birth.getTime())) return -1;

  const today = new Date();

  let age = today.getFullYear() - birth.getFullYear();

  const birthdayNotReached =
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() &&
      today.getDate() < birth.getDate());

  if (birthdayNotReached) age--;

  return age;
}

function checkList(
  value: string,
  allowed?: string[]
): boolean {
  if (!allowed || allowed.length === 0) return true;
  return allowed.includes(value);
}

export function checkEligibility(
  student: StudentProfile,
  scholarship: Scholarship
): EligibilityResult {
  const criteria = scholarship.criteria;

  const reasons: string[] = [];
  const matchedConditions: string[] = [];

  function check(
    condition: boolean,
    success: string,
    failure: string
  ) {
    if (condition) {
      matchedConditions.push(success);
    } else {
      reasons.push(failure);
    }
  }

  // Education level
  check(
    scholarship.educationLevels.includes(
      student.educationLevel
    ),
    'Education level matches',
    `Education level must be: ${scholarship.educationLevels.join(', ')}`
  );

  // Gender
  if (criteria.genders?.length) {
    check(
      checkList(student.gender, criteria.genders),
      'Gender condition matches',
      'Gender does not meet this scheme’s specified condition'
    );
  }

  // Domicile
  if (criteria.domiciles?.length) {
    check(
      checkList(student.domicile, criteria.domiciles),
      'Domicile condition matches',
      `Required domicile: ${criteria.domiciles.join(', ')}`
    );
  }

  // Community
  if (criteria.communities?.length) {
    check(
      checkList(student.community, criteria.communities),
      'Community condition matches',
      `Eligible communities: ${criteria.communities.join(', ')}`
    );
  }

  // Institution
  if (criteria.institutionTypes?.length) {
    check(
      checkList(student.institutionType, criteria.institutionTypes),
      'Institution type matches',
      `Required institution: ${criteria.institutionTypes.join(', ')}`
    );
  }

  // Institution location
  if (criteria.institutionLocations?.length) {
    check(
      checkList(
        student.institutionLocation,
        criteria.institutionLocations
      ),
      'Institution location matches',
      `Required institution location: ${criteria.institutionLocations.join(', ')}`
    );
  }

  // Course
  if (criteria.courses?.length) {
    check(
      checkList(student.course, criteria.courses),
      'Course condition matches',
      `Eligible courses: ${criteria.courses.join(', ')}`
    );
  }

  // Family income
  if (criteria.maxIncome !== undefined) {
    check(
      student.annualIncome <= criteria.maxIncome,
      'Family income is within the limit',
      `Annual family income must not exceed ₹${criteria.maxIncome.toLocaleString('en-IN')}`
    );
  }

  // Academic marks
  if (criteria.minMarks !== undefined) {
    check(
      student.marksPercentage >= criteria.minMarks,
      'Academic marks requirement satisfied',
      `Minimum required marks: ${criteria.minMarks}%`
    );
  }

  // Age
  const age = calculateAge(student.dateOfBirth);

  if (
    criteria.minAge !== undefined ||
    criteria.maxAge !== undefined
  ) {
    const validAge =
      age >= 0 &&
      (criteria.minAge === undefined || age >= criteria.minAge) &&
      (criteria.maxAge === undefined || age <= criteria.maxAge);

    check(
      validAge,
      'Age requirement satisfied',
      age < 0
        ? 'Valid date of birth is required to check age'
        : `Required age: ${criteria.minAge ?? 0}–${criteria.maxAge ?? 'No upper limit'} years`
    );
  }

  // School history
  if (criteria.schoolHistoryAny?.length) {
    const matched = student.schoolHistory.some(
      history => criteria.schoolHistoryAny!.includes(history)
    );

    check(
      matched,
      'School history condition matches',
      `Required school background: ${criteria.schoolHistoryAny.join(' or ')}`
    );
  }

  // Parent occupation
  if (criteria.parentOccupations?.length) {
    check(
      checkList(
        student.parentOccupation,
        criteria.parentOccupations
      ),
      'Parent occupation condition matches',
      `Required parent occupation: ${criteria.parentOccupations.join(', ')}`
    );
  }

  // Disability
  if (criteria.minDisabilityPercentage !== undefined) {
    check(
      student.disability &&
      (student.disabilityPercentage ?? 0) >=
        criteria.minDisabilityPercentage,
      'Disability requirement satisfied',
      `Requires disability certification of at least ${criteria.minDisabilityPercentage}%`
    );
  }

  // Special circumstances
  if (criteria.specialCircumstances?.length) {
    const matched = student.specialCircumstances.some(
      circumstance =>
        criteria.specialCircumstances!.includes(circumstance)
    );

    check(
      matched,
      'Special circumstance condition matches',
      `Required circumstance: ${criteria.specialCircumstances.join(' or ')}`
    );
  }

  // Religion, only when explicitly required
  if (criteria.religions?.length) {
    check(
      checkList(student.religion ?? '', criteria.religions),
      'Religion condition matches',
      'Religion does not meet the specified scheme condition'
    );
  }

  // Hostel status
  if (criteria.hostelStatuses?.length) {
    check(
      checkList(student.hostelStatus, criteria.hostelStatuses),
      'Hostel status matches',
      `Required status: ${criteria.hostelStatuses.join(', ')}`
    );
  }

  // Fresh or renewal
  if (criteria.applicationTypes?.length) {
    check(
      checkList(student.applicationType, criteria.applicationTypes),
      'Application type matches',
      `Application type must be: ${criteria.applicationTypes.join(', ')}`
    );
  }

  return {
    scholarship,
    eligible: reasons.length === 0,
    reasons,
    matchedConditions
  };
}

export function findEligibleScholarships(
  student: StudentProfile,
  scholarships: Scholarship[]
): EligibilityResult[] {
  return scholarships.map(scholarship =>
    checkEligibility(student, scholarship)
  );
}

export function getEligibilitySummary(
  results: EligibilityResult[]
) {
  const eligible = results.filter(result => result.eligible);

  const ineligible = results.filter(result => !result.eligible);

  return {
    total: results.length,
    eligibleCount: eligible.length,
    ineligibleCount: ineligible.length,
    eligible,
    ineligible
  };
}
