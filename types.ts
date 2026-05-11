
export enum Screen {
  Splash = 'SPLASH',
  Login = 'LOGIN',
  Register = 'REGISTER',
  ForgotPassword = 'FORGOT_PASSWORD',
  Verification = 'VERIFICATION',
  ResetPassword = 'RESET_PASSWORD',
  Home = 'HOME',
  DoctorList = 'DOCTOR_LIST',
  DoctorDetails = 'DOCTOR_DETAILS',
  Booking = 'BOOKING',
  Confirmation = 'CONFIRMATION',
  ChatList = 'CHAT_LIST',
  ChatRoom = 'CHAT_ROOM',
  Notifications = 'NOTIFICATIONS',
  ReportsList = 'REPORTS_LIST',
  Profile = 'PROFILE',
  EditProfile = 'EDIT_PROFILE',
  ReportDetail = 'REPORT_DETAIL',
  Pharmacy = 'PHARMACY',
  Labs = 'LABS',
  Billing = 'BILLING',
  Medications = 'MEDICATIONS',
  Appointments = 'APPOINTMENTS'
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  rating: number;
  reviews: number;
  experience: number;
  patients: string;
  image: string;
  online: boolean;
  price: number;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  isMe: boolean;
}

export interface Conversation {
  id: string;
  doctor: Doctor;
  lastMessage: string;
  time: string;
  unreadCount: number;
  status: 'active' | 'past';
}

export interface Notification {
  id: string;
  type: 'prescription' | 'lab' | 'insurance' | 'appointment' | 'checkup';
  title: string;
  description: string;
  time: string;
  isRead: boolean;
}

export interface MedicalReport {
  id: string;
  title: string;
  doctorName: string;
  date: string;
  type: string;
  notes: string;
}
