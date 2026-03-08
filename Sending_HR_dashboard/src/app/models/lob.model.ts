export type LOB = 'IGTB' | 'IGCB' | 'IAI' | 'ISA' | 'CORP' | 'CTOO' | 'GSO';

export const LOB_OPTIONS: LOB[] = ['IGTB', 'IGCB', 'IAI', 'ISA', 'CORP', 'CTOO', 'GSO'];

export interface Course {
  courseId: string;
  courseName: string;
  courseCategory?: string;
  duration?: string;
}

export interface Calendar {
  id: number;
  courseId: string;
  courseName: string;
  year: number;
  month: string;
  startDate: string;
  endDate: string;
  lastDate?: string;
  enrolled: number;
  maxCapacity: number;
}

export interface Enrollment {
  enrollmentId: number;            // Unique enrollment record ID
  timeStamp: string;               // e.g. "29-03-2025 00:55:16"
  associateId: string;             // Employee ID
  associateName: string;           // Employee name
  associateMailId: string;         // Employee email
  reportingMailId?: string | null; // Reporting manager email (nullable)
  associateGrade: string;          // Grade level (T1XX, T2XX, etc.)
  associateLob: string;            // Line of business (LOB)
  associateLocation?: string;      // Location (nullable)
  programId: string;               // Program identifier
  courseName: string;              // Course name
  month: string;                   // Month of enrollment
  year: string;                    // Year of enrollment
  date?: string | null;            // Optional date field
  startTime?: string | null;       // Optional start time
  endTime?: string | null;         // Optional end time
  modeOrLocation?: string | null;
}

export interface MISData {
  associateId: string;
  associateName: string;
  associateLob: string;
  associateGrade: string;
  courseName: string;
  programId: number;
  attendanceStatus: string;
  enrollmentStatus:string;
  year: number;
  month: string;
  quarter?: string;
  fy?: string;
}

export interface KPIData {
  totalNominations: number;
  actualAttendance: number;
  noShowRate: number;
  programsNext90Days: number;
  totalSeats: number;
  monthGrowth?: number;
}

export interface MISDump {
  learningMisDumpId: number;       // Unique record ID
  typeOfTraining: string;          // Calendar / Non Calendar
  schools: string;                 // School name (e.g., FTE)
  courseName: string;              // Training name
  courseCode?: string;             // Optional course code
  activityCode?: string;           // Optional activity code
  enrolled:number;
  quarter: string;                 // Quarter (Q1, Q2, etc.)
  month: string;                   // Month name
  startDate: string;               // Start date (e.g., "16-Jun")
  endDate: string;                 // End date (e.g., "20-Jun")
  associateId: string;             // Employee ID
  associateName: string;           // Employee name
  associateGrade: string;          // Grade level (T1XX, etc.)
  associateLob: string;            // Line of business
  productLine: string;             // Product line
  product: string;                 // Product name
  epCategory: string;              // EP category
  region: string;                  // Region (IMEA-INDIA, etc.)
  gender: string;                  // Gender
  konark?: string;                 // Konark flag
  trainingHours: string;           // Training hours
  totalTrainingHours?: string;     // Total training hours
  trainingDays: string;            // Training days
  modeOrLocation: string;          // Virtual / In-Person
  trainingLocation?: string;       // Location if in-person
  enrollmentStatus: string;        // Yes / No
  attendanceStatus?: string;       // Present / No
  feedbackStatus?: string;         // Feedback status
  owner?: string;                  // Owner (e.g., L&D)
  trainingSpocEmailId?: string;    // Training SPOC email
  facultyNames?: string | string[];// Faculty names
  platforms?: string;              // Platforms used
  startMonth?: string;             // Start month
  quarterDetail?: string;          // Quarter detail (Q1 25-26)
  fyDetail?: string;               // Financial year detail (FY 25-26)
  gradeLevel?: string;             // Grade level (Executive, etc.)
}