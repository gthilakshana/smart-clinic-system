export type Role = 'ADMIN' | 'DOCTOR' | 'PATIENT';

export type ConsultationFeeTier = 'Standard' | 'Specialist' | 'Emergency';

export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export type PaymentStatus = 'PAID' | 'UNPAID' | 'PENDING_VERIFICATION';

export type PaymentMethod = 'CARD' | 'CASH' | 'BANK_TRANSFER';

export type AuditLogCategory =
  | 'APPOINTMENT_BOOKED'
  | 'STATUS_CHANGED'
  | 'DOCTOR_ADDED'
  | 'PAYMENT_RECEIVED'
  | 'PRESCRIPTION_ISSUED'
  | 'PATIENT_REGISTERED';

export interface NotificationPreferences {
  appointmentRemindersEmail: boolean;
  appointmentRemindersSms: boolean;
  clinicalOrAuditAlerts: boolean;
}

export interface ClinicConfig {
  clinicName: string;
  triagePhone: string;
  supportEmail: string;
  address: string;
  weekdayHours: string;
  weekendHours: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  bloodGroup?: string;
  allergies?: string;
  emergencyContact?: string;
  twoFactorEnabled?: boolean;
  notificationPrefs?: NotificationPreferences;
  avatarInitials: string;
  doctorId?: string;
  createdAt: string;
}

export interface Doctor {
  id: string;
  name: string;
  email: string;
  specialization: string;
  feeTier: ConsultationFeeTier;
  baseFee: number;
  scheduleDays: string[];
  availableSlots: string[];
  experienceYears: number;
  qualification: string;
  roomNumber: string;
  bio: string;
  isAvailableToday: boolean;
  rating: number;
  avatarUrl?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  doctorId: string;
  doctorName: string;
  specialization: string;
  date: string;
  timeSlot: string;
  feeTier: ConsultationFeeTier;
  estimatedFee: number;
  status: AppointmentStatus;
  reason: string;
  notes?: string;
  createdAt: string;
}

export interface MedicationItem {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface Prescription {
  id: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  specialization: string;
  visitDate: string;
  diagnosis: string;
  symptoms: string;
  medications: MedicationItem[];
  clinicalNotes: string;
  followUpDate?: string;
}

export interface BillingRecord {
  id: string;
  invoiceNumber: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  specialization: string;
  feeTier: ConsultationFeeTier;
  consultationFee: number;
  serviceCharge: number;
  labFee: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  issuedAt: string;
  paidAt?: string;
}

export interface AuditLog {
  id: string;
  category: AuditLogCategory;
  title: string;
  description: string;
  actorName: string;
  actorRole: Role | 'SYSTEM';
  timestamp: string;
  severity: 'info' | 'success' | 'warning' | 'danger';
}

export interface FeeBreakdown {
  tier: ConsultationFeeTier;
  consultationFee: number;
  serviceCharge: number;
  labFee: number;
  totalAmount: number;
}

