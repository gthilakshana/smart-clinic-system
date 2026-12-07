import { createContext, useContext, useState, type ReactNode } from 'react';
import { mockAppointments } from '../data/mockAppointments';
import { mockDoctors } from '../data/mockDoctors';
import { mockLogs } from '../data/mockLogs';
import { mockBillings, mockPrescriptions } from '../data/mockPrescriptions';
import type {
  Appointment,
  AppointmentStatus,
  AuditLog,
  BillingRecord,
  ClinicConfig,
  ConsultationFeeTier,
  Doctor,
  MedicationItem,
  PaymentMethod,
  Prescription,
  Role,
} from '../types/clinic';
import { calculateConsultationFee, getEstimatedFeeByTier } from '../utils/feeCalculator';
import { formatCurrency } from '../utils/formatters';

export interface BookAppointmentInput {
  patientId: string;
  patientName: string;
  patientPhone: string;
  doctorId: string;
  date: string;
  timeSlot: string;
  reason: string;
  notes?: string;
}

export interface AddDoctorInput {
  name: string;
  email: string;
  specialization: string;
  feeTier: ConsultationFeeTier;
  scheduleDays: string[];
  qualification?: string;
  roomNumber?: string;
  experienceYears?: number;
}

export interface CompleteConsultationInput {
  appointmentId: string;
  diagnosis: string;
  symptoms: string;
  medications: MedicationItem[];
  clinicalNotes: string;
  followUpDate?: string;
  feeTier: ConsultationFeeTier;
  labFee: number;
  actorName: string;
}

interface ClinicContextValue {
  doctors: Doctor[];
  appointments: Appointment[];
  billings: BillingRecord[];
  prescriptions: Prescription[];
  auditLogs: AuditLog[];
  clinicConfig: ClinicConfig;
  bookAppointment: (input: BookAppointmentInput) => Appointment;
  updateAppointmentStatus: (
    appointmentId: string,
    status: AppointmentStatus,
    actorName: string,
    actorRole: Role,
  ) => void;
  addDoctor: (input: AddDoctorInput, actorName: string) => Doctor;
  toggleDoctorAvailability: (doctorId: string, actorName: string) => void;
  updateDoctorSchedule: (
    doctorId: string,
    scheduleDays: string[],
    availableSlots: string[],
    isAvailableToday: boolean,
    actorName: string,
  ) => void;
  updateDoctorProfile: (
    doctorId: string,
    updates: Partial<Pick<Doctor, 'name' | 'qualification' | 'roomNumber' | 'experienceYears' | 'bio'>>,
    actorName: string,
  ) => void;
  updateClinicConfig: (config: ClinicConfig, actorName: string) => void;
  completeConsultation: (input: CompleteConsultationInput) => void;
  payInvoice: (billingId: string, method: PaymentMethod, actorName: string, actorRole: Role) => void;
  logEvent: (entry: Omit<AuditLog, 'id' | 'timestamp'>) => void;
}

const DEFAULT_CLINIC_CONFIG: ClinicConfig = {
  clinicName: 'LankaCare Smart Clinic',
  triagePhone: '+94 11 269 9110',
  supportEmail: 'care@lankacare.lk',
  address: '420 Galle Road, Kollupitiya, Colombo 03',
  weekdayHours: '08:00 AM – 07:00 PM',
  weekendHours: 'Sat 08:30 AM – 05:00 PM • Sun 09:00 AM – 03:00 PM',
};

const ClinicContext = createContext<ClinicContextValue | null>(null);

export function ClinicProvider({ children }: { children: ReactNode }) {
  const [doctors, setDoctors] = useState<Doctor[]>(mockDoctors);
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);
  const [billings, setBillings] = useState<BillingRecord[]>(mockBillings);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(mockPrescriptions);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(mockLogs);
  const [clinicConfig, setClinicConfig] = useState<ClinicConfig>(DEFAULT_CLINIC_CONFIG);

  const logEvent = (entry: Omit<AuditLog, 'id' | 'timestamp'>) => {
    const nextLog: AuditLog = {
      ...entry,
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
    };
    setAuditLogs((prev) => [nextLog, ...prev]);
  };

  const bookAppointment = (input: BookAppointmentInput): Appointment => {
    const doctor = doctors.find((d) => d.id === input.doctorId) ?? doctors[0];
    const estimatedFee = getEstimatedFeeByTier(doctor.feeTier, doctor.baseFee);
    const id = `apt-${Math.floor(1000 + Math.random() * 9000)}`;

    const newAppointment: Appointment = {
      id,
      patientId: input.patientId,
      patientName: input.patientName,
      patientPhone: input.patientPhone,
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialization: doctor.specialization,
      date: input.date,
      timeSlot: input.timeSlot,
      feeTier: doctor.feeTier,
      estimatedFee,
      status: 'PENDING',
      reason: input.reason.trim(),
      notes: input.notes?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    const breakdown = calculateConsultationFee(doctor.feeTier, 0, doctor.baseFee);
    const newInvoice: BillingRecord = {
      id: `bill-${Date.now()}`,
      invoiceNumber: `INV-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      appointmentId: id,
      patientId: input.patientId,
      patientName: input.patientName,
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialization: doctor.specialization,
      feeTier: doctor.feeTier,
      consultationFee: breakdown.consultationFee,
      serviceCharge: breakdown.serviceCharge,
      labFee: 0,
      totalAmount: breakdown.totalAmount,
      paymentStatus: 'UNPAID',
      issuedAt: new Date().toISOString(),
    };

    setAppointments((prev) => [newAppointment, ...prev]);
    setBillings((prev) => [newInvoice, ...prev]);

    logEvent({
      category: 'APPOINTMENT_BOOKED',
      title: `New ${doctor.feeTier} Appointment Booked`,
      description: `${input.patientName} booked ${doctor.name} (${doctor.specialization}) on ${input.date} at ${input.timeSlot}.`,
      actorName: input.patientName,
      actorRole: 'PATIENT',
      severity: doctor.feeTier === 'Emergency' ? 'warning' : 'info',
    });

    return newAppointment;
  };

  const updateAppointmentStatus = (
    appointmentId: string,
    status: AppointmentStatus,
    actorName: string,
    actorRole: Role,
  ) => {
    const target = appointments.find((a) => a.id === appointmentId);
    if (!target) return;

    setAppointments((prev) =>
      prev.map((apt) => (apt.id === appointmentId ? { ...apt, status } : apt)),
    );

    logEvent({
      category: 'STATUS_CHANGED',
      title: `Appointment Marked ${status}`,
      description: `Appointment #${appointmentId} (${target.patientName} with ${target.doctorName}) changed from ${target.status} to ${status}.`,
      actorName,
      actorRole,
      severity:
        status === 'CANCELLED' ? 'danger' : status === 'CONFIRMED' || status === 'COMPLETED' ? 'success' : 'info',
    });
  };

  const addDoctor = (input: AddDoctorInput, actorName: string): Doctor => {
    const normalizedName = input.name.trim().startsWith('Dr.')
      ? input.name.trim()
      : `Dr. ${input.name.trim()}`;

    const breakdown = calculateConsultationFee(input.feeTier);

    const newDoctor: Doctor = {
      id: `doc-${Date.now()}`,
      name: normalizedName,
      email: input.email.trim().toLowerCase(),
      specialization: input.specialization.trim(),
      feeTier: input.feeTier,
      baseFee: breakdown.consultationFee,
      scheduleDays: input.scheduleDays.length > 0 ? input.scheduleDays : ['Mon', 'Wed', 'Fri'],
      availableSlots: ['09:00 AM', '10:30 AM', '01:30 PM', '03:00 PM', '04:30 PM'],
      experienceYears: input.experienceYears ?? 6,
      qualification: input.qualification?.trim() || `MD — ${input.specialization.trim()}`,
      roomNumber: input.roomNumber?.trim() || `Suite ${Math.floor(200 + Math.random() * 150)}`,
      bio: `Board-certified specialist in ${input.specialization.trim()} providing patient-centered clinical care.`,
      isAvailableToday: true,
      rating: 4.9,
    };

    setDoctors((prev) => [newDoctor, ...prev]);

    logEvent({
      category: 'DOCTOR_ADDED',
      title: 'New Doctor Added to Roster',
      description: `${newDoctor.name} (${newDoctor.specialization}, ${newDoctor.feeTier} Tier) joined the clinic schedule (${newDoctor.scheduleDays.join(', ')}).`,
      actorName,
      actorRole: 'ADMIN',
      severity: 'info',
    });

    return newDoctor;
  };

  const toggleDoctorAvailability = (doctorId: string, actorName: string) => {
    const target = doctors.find((d) => d.id === doctorId);
    if (!target) return;
    const nextState = !target.isAvailableToday;

    setDoctors((prev) =>
      prev.map((d) => (d.id === doctorId ? { ...d, isAvailableToday: nextState } : d)),
    );

    logEvent({
      category: 'STATUS_CHANGED',
      title: `Doctor Duty Status Updated`,
      description: `${target.name} marked as ${nextState ? 'On Duty Today' : 'Off Duty Today'}.`,
      actorName,
      actorRole: 'ADMIN',
      severity: nextState ? 'success' : 'info',
    });
  };

  const updateDoctorSchedule = (
    doctorId: string,
    scheduleDays: string[],
    availableSlots: string[],
    isAvailableToday: boolean,
    actorName: string,
  ) => {
    const target = doctors.find((d) => d.id === doctorId);
    if (!target) return;

    setDoctors((prev) =>
      prev.map((d) =>
        d.id === doctorId
          ? {
              ...d,
              scheduleDays: scheduleDays.length > 0 ? scheduleDays : d.scheduleDays,
              availableSlots: availableSlots.length > 0 ? availableSlots : d.availableSlots,
              isAvailableToday,
            }
          : d,
      ),
    );

    logEvent({
      category: 'STATUS_CHANGED',
      title: 'Physician Schedule Updated',
      description: `${target.name} updated clinic availability (${scheduleDays.join(', ')}, ${availableSlots.length} slot(s), ${isAvailableToday ? 'On Duty' : 'Off Duty'}).`,
      actorName,
      actorRole: 'DOCTOR',
      severity: 'info',
    });
  };

  const completeConsultation = (input: CompleteConsultationInput) => {
    const apt = appointments.find((a) => a.id === input.appointmentId);
    if (!apt) return;

    const doctor = doctors.find((d) => d.id === apt.doctorId);
    const feeBreakdown = calculateConsultationFee(
      input.feeTier,
      input.labFee,
      input.feeTier === doctor?.feeTier ? doctor.baseFee : undefined,
    );

    setAppointments((prev) =>
      prev.map((item) =>
        item.id === input.appointmentId
          ? {
              ...item,
              status: 'COMPLETED',
              feeTier: input.feeTier,
              estimatedFee: feeBreakdown.totalAmount,
            }
          : item,
      ),
    );

    const prescription: Prescription = {
      id: `rx-${Date.now()}`,
      appointmentId: apt.id,
      patientId: apt.patientId,
      patientName: apt.patientName,
      doctorId: apt.doctorId,
      doctorName: apt.doctorName,
      specialization: apt.specialization,
      visitDate: apt.date,
      diagnosis: input.diagnosis.trim(),
      symptoms: input.symptoms.trim(),
      medications: input.medications.filter((m) => m.name.trim() !== ''),
      clinicalNotes: input.clinicalNotes.trim(),
      followUpDate: input.followUpDate || undefined,
    };

    setPrescriptions((prev) => {
      const exists = prev.some((rx) => rx.appointmentId === apt.id);
      if (exists) {
        return prev.map((rx) => (rx.appointmentId === apt.id ? prescription : rx));
      }
      return [prescription, ...prev];
    });

    setBillings((prev) => {
      const existing = prev.find((b) => b.appointmentId === apt.id);
      if (existing) {
        return prev.map((b) =>
          b.appointmentId === apt.id
            ? {
                ...b,
                feeTier: input.feeTier,
                consultationFee: feeBreakdown.consultationFee,
                serviceCharge: feeBreakdown.serviceCharge,
                labFee: feeBreakdown.labFee,
                totalAmount: feeBreakdown.totalAmount,
              }
            : b,
        );
      }

      const newBill: BillingRecord = {
        id: `bill-${Date.now()}`,
        invoiceNumber: `INV-2026-${Math.floor(1000 + Math.random() * 8999)}`,
        appointmentId: apt.id,
        patientId: apt.patientId,
        patientName: apt.patientName,
        doctorId: apt.doctorId,
        doctorName: apt.doctorName,
        specialization: apt.specialization,
        feeTier: input.feeTier,
        consultationFee: feeBreakdown.consultationFee,
        serviceCharge: feeBreakdown.serviceCharge,
        labFee: feeBreakdown.labFee,
        totalAmount: feeBreakdown.totalAmount,
        paymentStatus: 'UNPAID',
        issuedAt: new Date().toISOString(),
      };
      return [newBill, ...prev];
    });

    logEvent({
      category: 'PRESCRIPTION_ISSUED',
      title: 'Consultation Completed & Prescription Issued',
      description: `${input.actorName} completed visit #${apt.id} for ${apt.patientName} (${input.feeTier} tier, ${formatCurrency(feeBreakdown.totalAmount)}).`,
      actorName: input.actorName,
      actorRole: 'DOCTOR',
      severity: 'success',
    });
  };

  const payInvoice = (
    billingId: string,
    method: PaymentMethod,
    actorName: string,
    actorRole: Role,
  ) => {
    const invoice = billings.find((b) => b.id === billingId);
    if (!invoice) return;

    setBillings((prev) =>
      prev.map((bill) =>
        bill.id === billingId
          ? {
              ...bill,
              paymentStatus: 'PAID',
              paymentMethod: method,
              paidAt: new Date().toISOString(),
            }
          : bill,
      ),
    );

    logEvent({
      category: 'PAYMENT_RECEIVED',
      title: `Payment Settled (${invoice.invoiceNumber})`,
      description: `${invoice.patientName} paid ${formatCurrency(invoice.totalAmount)} via ${method.replace('_', ' ')}.`,
      actorName,
      actorRole,
      severity: 'success',
    });
  };

  const updateDoctorProfile = (
    doctorId: string,
    updates: Partial<Pick<Doctor, 'name' | 'qualification' | 'roomNumber' | 'experienceYears' | 'bio'>>,
    actorName: string,
  ) => {
    setDoctors((prev) =>
      prev.map((d) => (d.id === doctorId ? { ...d, ...updates } : d)),
    );
    logEvent({
      category: 'STATUS_CHANGED',
      title: 'Physician Profile Updated',
      description: `${updates.name ?? actorName} updated clinical profile settings.`,
      actorName,
      actorRole: 'DOCTOR',
      severity: 'info',
    });
  };

  const updateClinicConfig = (config: ClinicConfig, actorName: string) => {
    setClinicConfig(config);
    logEvent({
      category: 'STATUS_CHANGED',
      title: 'Clinic Configuration Updated',
      description: `${actorName} updated clinic contact & operating hours settings.`,
      actorName,
      actorRole: 'ADMIN',
      severity: 'info',
    });
  };

  return (
    <ClinicContext.Provider
      value={{
        doctors,
        appointments,
        billings,
        prescriptions,
        auditLogs,
        clinicConfig,
        bookAppointment,
        updateAppointmentStatus,
        addDoctor,
        toggleDoctorAvailability,
        updateDoctorSchedule,
        updateDoctorProfile,
        updateClinicConfig,
        completeConsultation,
        payInvoice,
        logEvent,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
}

export function useClinic(): ClinicContextValue {
  const ctx = useContext(ClinicContext);
  if (!ctx) {
    throw new Error('useClinic must be used inside a ClinicProvider');
  }
  return ctx;
}

