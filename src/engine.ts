import type {
  StudentProfile,
  Scholarship,
  EligibilityResult,
} from "./types";

function calculateAge(dateOfBirth: string): number | null {
  if (!dateOfBirth) return null;

  const birth = new Date(dateOfBirth);
  if (Number.isNaN(birth.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();

  const monthDifference = today.getMonth() - birth.getMonth();
  if (
    monthDifference < 0 ||
    (monthDifference === 0 && today.getDate() < birth.getDate())
  ) {
    age--;
  }

  return age;
}

export function checkEligibility(
  scholarship: Scholarship,
  student: StudentProfile,
): EligibilityResult {
  const criteria = scholarship.criteria;
  const reasons: string[] = [];
  const matchedConditions: string[] = [];

  const checkList = (
    allowed: string[] | undefined,
    actual: string,
    label: string,
  ) => {
    if (!allowed?.length) return;

    if (allowed.includes(actual)) {
      matchedConditions.push(`${label}: ${actual}`);
    } else {
      reasons.push(`${label} does not match this scheme's recorded criteria.`);
    }
  };

  checkList(criteria.genders, student.gender, "Gender");
  checkList(criteria.domiciles, student.domicile, "Domicile");
  checkList(scholarship.educationLevels, student.educationLevel, "Education level");
  checkList(criteria.communities, student.community, "Community");
  checkList(criteria.institutionTypes, student.institutionType, "Institution type");
  checkList(criteria.institutionLocations, student.institutionLocation, "Institution location");
  checkList(criteria.courses, student.course, "Course");
  checkList(criteria.parentOccupations, student.parentOccupation, "Parent occupation");
  checkList(criteria.religions, student.religion || "", "Religion");
  checkList(criteria.hostelStatuses, student.hostelStatus, "Hostel status");
  checkList(criteria.applicationTypes, student.applicationType, "Application type");

  if (criteria.schoolHistoryAny?.length) {
    const matched = criteria.schoolHistoryAny.some((item) =>
      student.schoolHistory.includes(item),
    );

    if (matched) {
      matchedConditions.push("School history matches");
    } else {
      reasons.push("Your school history does not match the recorded requirement.");
    }
  }

  if (criteria.specialCircumstances?.length) {
    const matched = criteria.specialCircumstances.some((item) =>
      student.specialCircumstances.includes(item),
    );

    if (matched) {
      matchedConditions.push("Special circumstances match");
    } else {
      reasons.push("The required special circumstance was not selected.");
    }
  }

  const age = calculateAge(student.dateOfBirth);

  if (criteria.minAge !== undefined || criteria.maxAge !== undefined) {
    if (age === null) {
      reasons.push("Enter a valid date of birth to check the age requirement.");
    } else {
      if (criteria.minAge !== undefined && age < criteria.minAge) {
        reasons.push(`Minimum age for this scheme is ${criteria.minAge}.`);
      }
      if (criteria.maxAge !== undefined && age > criteria.maxAge) {
        reasons.push(`Maximum age for this scheme is ${criteria.maxAge}.`);
      }
      if (
        (criteria.minAge === undefined || age >= criteria.minAge) &&
        (criteria.maxAge === undefined || age <= criteria.maxAge)
      ) {
        matchedConditions.push("Age requirement matches");
      }
    }
  }

 
  if (criteria.maxIncome !== undefined) {
    if (
      !Number.isFinite(student.annualIncome) ||
      student.annualIncome < 0
    ) {
      reasons.push("Enter your annual family income to check this scheme's income requirement.");
    } else if (student.annualIncome > criteria.maxIncome) {
      reasons.push(
        `Recorded family income limit is ₹${criteria.maxIncome.toLocaleString("en-IN")}.`,
      );
    } else {
      matchedConditions.push("Family income is within the recorded limit");
    }
  }


  
  if (criteria.minMarks !== undefined) {
    if (
      !Number.isFinite(student.marksPercentage) ||
      student.marksPercentage < 0
    ) {
      reasons.push("Enter your previous examination marks to check this scheme's marks requirement.");
    } else if (student.marksPercentage < criteria.minMarks) {
      reasons.push(`Minimum marks required: ${criteria.minMarks}%.`);
    } else {
      matchedConditions.push("Marks requirement matches");
    }
  }


  if (criteria.minDisabilityPercentage !== undefined) {
    if (
      !student.disability ||
      (student.disabilityPercentage ?? 0) < criteria.minDisabilityPercentage
    ) {
      reasons.push(
        `A disability percentage of at least ${criteria.minDisabilityPercentage}% is recorded as required.`,
      );
    } else {
      matchedConditions.push("Disability percentage requirement matches");
    }
  }

  const verificationPending =
    scholarship.verificationStatus !== "Verified";

  if (verificationPending && reasons.length === 0) {
    reasons.push(
      "Preliminary match only: this scheme's official eligibility rules still need verification.",
    );
  }

  return {
    scholarship,
    eligible: reasons.length === 0 && !verificationPending,
    reasons,
    matchedConditions,
  };
}

export function findEligibleScholarships(
  scholarships: Scholarship[],
  student: StudentProfile,
): EligibilityResult[] {
  return scholarships.map((scholarship) =>
    checkEligibility(scholarship, student),
  );
}

export function getEligibilitySummary(results: EligibilityResult[]) {
  return {
    total: results.length,
    eligible: results.filter((result) => result.eligible).length,
    notEligible: results.filter(
      (result) =>
        !result.eligible &&
        result.scholarship.verificationStatus === "Verified",
    ).length,
    needsVerification: results.filter(
      (result) =>
        result.scholarship.verificationStatus !== "Verified",
    ).length,
  };
}
