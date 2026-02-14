export interface Grade {
  subject: string;
  score: number;
}

export interface Student {
  id: string;
  name: string;
  gradeLevel: string;
  major?: string;
  status: 'Active' | 'At Risk' | 'Graduated' | 'On Leave';
  attendanceRate: number; // 0-100
  recentGrades: Grade[];
  email?: string;
  notes?: string;
}

export interface ParsedStudentResponse {
  students: Student[];
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  STUDENTS = 'STUDENTS',
  GRADES = 'GRADES',
  REPORTS = 'REPORTS',
  ASSISTANT = 'ASSISTANT'
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}
