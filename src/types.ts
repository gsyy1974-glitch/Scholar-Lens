
export type Gender =
  | 'Girl/Woman'
  | 'Boy/Man'
  | 'Transgender';

export type EducationLevel =
  | 'Primary'
  | 'Middle School'
  | 'Secondary'
  | 'Higher Secondary'
  | 'ITI'
  | 'Diploma'
  | 'Undergraduate'
  | 'Postgraduate'
  | 'PhD'
  | 'Research';

export type Community =
  | 'General'
  | 'BC'
  | 'MBC'
  | 'DNC'
  | 'SC'
  | 'ST'
  | 'OBC'
  | 'EBC'
  | 'DNT'
  | 'Other';

export type InstitutionType =
  | 'Government'
  | 'Government Aided'
  | 'Private'
  | 'Central Government Institution'
  | 'Other';

export interface StudentProfile {
  gender: Gender;
  dateOfBirth: string;
  nationality: string;
  domicile: string;
  district: string;
  educationLevel: EducationLevel;
  classYear: string;
  course: string;
  institutionType: InstitutionType;
  institutionLocation: string;
  schoolHistory: string[];
  community: Community;
  annualIncome: number;
  marksPercentage: number;
  disability: boolean;
  disabilityPercentage?: number;
  disabilityCategory?: string;
  hostelStatus: 'Hosteller' | 'Day Scholar';
  applicationType: 'Fresh' | 'Renewal';
  parentOccupation: string;
  specialCircumstances: string[];
  religion?: string;
}

export type ScholarshipStatus =
  | 'Open'
  | 'Upcoming'
  | 'Closed'
  | 'Expected'
  | 'Unverified';

export interface ScholarshipCriteria {
  genders?: Gender[];
  domiciles?: string[];
  educationLevels?: EducationLevel[];
  communities?: Community[];
  institutionTypes?: InstitutionType[];
  institutionLocations?: string[];
  courses?: string[];
  schoolHistoryAny?: string[];
  parentOccupations?: string[];
  specialCircumstances?: string[];
  religions?: string[];
  hostelStatuses?: string[];
  applicationTypes?: string[];

  minAge?: number;
  maxAge?: number;
  maxIncome?: number;
  minMarks?: number;
  minDisabilityPercentage?: number;
}

export interface Scholarship {
  id: string;
  name: string;
  provider: string;
  category: 'Central Government' | 'Tamil Nadu Government';
  description: string;
  educationLevels: EducationLevel[];
  criteria: ScholarshipCriteria;
  benefits: string | string[];
  documents: string[];
  officialUrl: string;
  applicationUrl: string;
  status: ScholarshipStatus;
  deadline?: string;
  expectedPeriod?: string;
  lastVerified?: string;
  verificationStatus: 'Verified' | 'Needs verification';
}

export interface EligibilityResult {
  scholarship: Scholarship;
  eligible: boolean;
  reasons: string[];
  matchedConditions: string[];
}
