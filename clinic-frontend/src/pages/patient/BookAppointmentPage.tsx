import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BookingForm } from '../../components/appointments/BookingForm';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { PatientLayout } from '../../components/layout/PatientLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import { getHomePathForRole } from '../../hooks/useRoleAccess';
import type { Appointment } from '../../types/clinic';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function BookAppointmentPage() {
  const { currentUser } = useAuth();
  const { doctors, bookAppointment } = useClinic();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialDoctorId = searchParams.get('doctorId') ?? undefined;
  const initialSlot = searchParams.get('slot') ?? undefined;
  const [bookedAppointment, setBookedAppointment] = useState<Appointment | null>(null);

  const handleCreateBooking = (payload: {
    doctorId: string;
    date: string;
    timeSlot: string;
    reason: string;
    notes: string;
  }) => {
    if (!currentUser) return;
    const created = bookAppointment({
      patientId: currentUser.id,
      patientName: currentUser.name,
      patientPhone: currentUser.phone ?? '+1 (555) 000-1200',
      ...payload,
    });
    setBookedAppointment(created);
  };

  const content = (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to={getHomePathForRole(currentUser?.role)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F4C81] hover:underline mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {currentUser?.role === 'ADMIN' ? 'Back to Dashboard' : 'Back to My Health Portal'}
          </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
              Book a Clinic Appointment
            </h1>
            <p className="text-sm text-[#475569] mt-0.5">
              Choose your specialist, select an open time slot, and review your fee estimate.
            </p>
          </div>
        </div>

        {bookedAppointment ? (
          <Card padding="lg" className="max-w-xl mx-auto text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#059669]">
                Booking Submitted • #{bookedAppointment.id}
              </p>
              <h2 className="text-xl font-extrabold text-[#0F172A] mt-1">
                Appointment Scheduled with {bookedAppointment.doctorName}
              </h2>
              <p className="text-sm text-[#475569] mt-1">
                {formatDate(bookedAppointment.date)} at {bookedAppointment.timeSlot} •{' '}
                {bookedAppointment.specialization}
              </p>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm space-y-1.5 text-left">
              <div className="flex justify-between">
                <span className="text-[#475569]">Status</span>
                <span className="font-bold text-[#D97706]">{bookedAppointment.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#475569]">Consultation Tier</span>
                <span className="font-semibold text-[#0F172A]">{bookedAppointment.feeTier}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#475569]">Invoice Generated</span>
                <span className="font-bold text-[#0F4C81]">
                  {formatCurrency(bookedAppointment.estimatedFee)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button variant="outline" onClick={() => navigate('/billing')}>
                View Invoice &amp; Pay
              </Button>
              <Button
                variant="primary"
                onClick={() => navigate(getHomePathForRole(currentUser?.role))}
              >
                Return to Dashboard
              </Button>
            </div>
          </Card>
        ) : (
          <BookingForm
            doctors={doctors}
            initialDoctorId={initialDoctorId}
            initialSlot={initialSlot}
            patientName={currentUser?.name ?? 'Guest Patient'}
            patientPhone={currentUser?.phone ?? '+1 (555) 892-1134'}
            onSubmitBooking={handleCreateBooking}
          />
        )}
      </div>
  );

  if (currentUser?.role === 'ADMIN') {
    return <AdminLayout pageTitle="Book Appointment">{content}</AdminLayout>;
  }

  return <PatientLayout>{content}</PatientLayout>;
}

