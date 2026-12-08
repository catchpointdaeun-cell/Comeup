export type GradeType = '1' | '2' | '3';

export type ByteCalcMode = 'char' | 'byte';

export type ActiveTabType = 'record' | 'grades' | 'feedback' | 'proofreader' | 'group' | 'mypage';

export interface FixedActivityConfig {
  label: string;
  limit: number;
  placeholder: string;
  tip: string;
}

export interface FixedActivities {
  autonomous: string;
  club: string;
  career: string;
  service: string;
  comprehensive: string;
}

export interface SubjectItem {
  id: string;
  name: string;
  content: string;
  limit: number;
  isSplit?: boolean;
}

export interface SubjectGrade {
  units: number | '';
  rank: number | '';
  total: number | '';
  joint: number | '';
  grade9?: number | null;
  grade5?: number | null;
}

export interface GradeRecord {
  fixed: FixedActivities;
  subjects: SubjectItem[];
  grades: Record<string, SubjectGrade>;
  targetDept: string;
  targetUniversity?: string;
}

export interface AllGradesData {
  '1': GradeRecord;
  '2': GradeRecord;
  '3': GradeRecord;
}

export interface GroupRoom {
  id: string;
  category: string;
  name: string;
  hasPassword?: boolean;
  password?: string;
  creatorId: string;
  creatorName: string;
  createdAt: string;
  memberCount?: number;
  isDeleted?: boolean;
  deletedReason?: string;
  deletedBy?: string;
  deletedAt?: string;
}

export interface GroupReport {
  id: string;
  schoolName: string;
  roomName: string;
  roomId?: string;
  reason: string;
  imageUrl?: string;
  reporterId: string;
  reporterName: string;
  createdAt: string;
  status?: 'pending' | 'resolved' | 'dismissed';
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  text: string;
  emoticonUrl?: string;
  createdAt: string;
  readBy?: string[];
}

export interface MemberGradeInfo {
  userId: string;
  customId: string;
  avatarUrl?: string;
  shareGrades: boolean;
  joinedRoomId: string;
  gpa1?: number | null;
  gpa2?: number | null;
  gpa3?: number | null;
  gpa1_5?: number | null;
  gpa2_5?: number | null;
  gpa3_5?: number | null;
  lastUpdated?: string;
}

export type TeacherVerificationStatus = 'pending' | 'approved' | 'rejected' | 'revoked';
export type UserRole = 'student' | 'teacher' | 'admin';

export interface UserProfile {
  uid: string;
  userId?: string;
  email: string;
  customId: string;
  avatarUrl?: string;
  shareGrades: boolean;
  joinedRoomId: string;
  pinCode?: string;
  password?: string;
  isAdmin?: boolean;
  role?: UserRole;
  isTeacher?: boolean;
  teacherVerificationStatus?: TeacherVerificationStatus;
  teacherRevokeReason?: string;
  teacherProofUrl?: string;
  teacherProofFileName?: string;
  teacherRequestedAt?: string;
  teacherReviewedAt?: string;
  termsAccepted?: boolean;
  termsAcceptedAt?: string;
  targetUniversity?: string;
  authProvider?: 'email' | 'google';
  emailLower?: string;
}

export interface TeacherVerificationRequest {
  id: string;
  userId: string;
  email: string;
  customId: string;
  proofUrl: string;
  fileName?: string;
  createdAt: string;
  status: TeacherVerificationStatus;
  revokeReason?: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface TeacherFolderStudent {
  userId: string;
  customId: string;
  email?: string;
  avatarUrl?: string;
  joinedAt: string;
  targetDept?: string;
  targetUniversity?: string;
}

export interface TeacherClassFolder {
  id: string;
  teacherId: string;
  teacherName: string;
  name: string;
  joinCode: string;
  createdAt: string;
  updatedAt?: string;
  studentIds: string[];
  students: TeacherFolderStudent[];
}

export type RoomReport = GroupReport;
