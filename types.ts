
export enum UserRole {
  STUDENT = 'STUDENT',
  TEACHER = 'TEACHER',
  ADMIN = 'ADMIN'
}

export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  LATE = 'LATE',
  ABSENT = 'ABSENT',
  EXCUSED = 'EXCUSED',
  SICK = 'SICK'
}

export enum AttendanceType {
  CLOCK_IN = 'CLOCK_IN',
  CLOCK_OUT = 'CLOCK_OUT'
}

export interface NotificationSettings {
  attendanceReminders: boolean;
  schoolAnnouncements: boolean;
  reminderTime: string; // e.g., "07:00"
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  faceDescriptor?: string; // Analysis result from Gemini to identify user
  profileImage?: string;
  schoolId: string;
  className?: string; // For students
  notificationSettings?: NotificationSettings;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  timestamp: number;
  status: AttendanceStatus;
  type: AttendanceType;
  location: {
    lat: number;
    lng: number;
  };
  photo: string;
}

export interface SchoolConfig {
  id: string;
  name: string;
  logo?: string;
  centerLat: number;
  centerLng: number;
  radiusInMeters: number;
  startTime: string; // e.g., "07:00"
  lateThreshold: string; // e.g., "07:30"
  endTime: string; // e.g., "15:00"
  classes?: string[]; // List of classes in the school
}
