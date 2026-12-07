import { CalendarClock, CheckCircle2, Clock, Plus, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FeeTierBadge } from '../../components/appointments/StatusBadge';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function DoctorAvailabilityPage() {
  const { currentUser } = useAuth();
  const { doctors, updateDoctorSchedule } = useClinic();

  const activeDoctor = useMemo(
    () =>
      doctors.find((d) => d.id === currentUser?.doctorId) ??
      doctors.find((d) => d.email.toLowerCase() === currentUser?.email.toLowerCase()) ??
      doctors[0],
    [doctors, currentUser],
  );

  const [scheduleDays, setScheduleDays] = useState<string[]>(activeDoctor?.scheduleDays ?? []);
  const [availableSlots, setAvailableSlots] = useState<string[]>(
    activeDoctor?.availableSlots ?? [],
  );
  const [isAvailableToday, setIsAvailableToday] = useState<boolean>(
    activeDoctor?.isAvailableToday ?? true,
  );
  const [newSlotInput, setNewSlotInput] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  const toggleDay = (day: string) => {
    setSavedBanner(false);
    setScheduleDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const addSlot = () => {
    const trimmed = newSlotInput.trim();
    if (!trimmed) return;
    if (!availableSlots.includes(trimmed)) {
      setAvailableSlots((prev) => [...prev, trimmed]);
      setSavedBanner(false);
    }
    setNewSlotInput('');
  };

  const removeSlot = (slot: string) => {
    if (availableSlots.length <= 1) return;
    setSavedBanner(false);
    setAvailableSlots((prev) => prev.filter((s) => s !== slot));
  };

  const handleSave = () => {
    if (!activeDoctor) return;
    updateDoctorSchedule(
      activeDoctor.id,
      scheduleDays,
      availableSlots,
      isAvailableToday,
      activeDoctor.name,
    );
    setSavedBanner(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
              Schedule Management
            </p>
            <h1 className="text-2xl font-extrabold text-[#0F172A]">
              Availability &amp; Consultation Slots
            </h1>
            <p className="text-sm text-[#475569] mt-0.5">
              Changes immediately update open booking slots visible to patients across the clinic.
            </p>
          </div>

          {activeDoctor && <FeeTierBadge tier={activeDoctor.feeTier} />}
        </div>

        {savedBanner && (
          <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 flex items-center gap-2.5 text-sm font-semibold text-[#059669]">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>Your clinic schedule and booking slots have been updated live.</span>
          </div>
        )}

        {/* Today's Duty Status */}
        <Card className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">Today&apos;s Duty Status</h2>
            <p className="text-xs text-[#475569] mt-0.5">
              Toggle whether patients see you as &ldquo;Available Today&rdquo; in the clinic
              directory.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge tone={isAvailableToday ? 'confirmed' : 'neutral'} dot>
              {isAvailableToday ? 'On Duty Today' : 'Off Duty'}
            </Badge>
            <Button
              size="sm"
              variant={isAvailableToday ? 'outline' : 'success'}
              onClick={() => {
                setIsAvailableToday((prev) => !prev);
                setSavedBanner(false);
              }}
            >
              Switch to {isAvailableToday ? 'Off Duty' : 'On Duty'}
            </Button>
          </div>
        </Card>

        {/* Weekly Clinic Days */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-[#0F4C81]" />
            <h2 className="text-base font-bold text-[#0F172A]">Weekly Clinic Days</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {ALL_DAYS.map((day) => {
              const selected = scheduleDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={[
                    'rounded-xl border px-4 py-2 text-xs font-bold transition-colors',
                    selected
                      ? 'border-[#0F4C81] bg-[#0F4C81] text-white shadow-sm'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#0F4C81]',
                  ].join(' ')}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Open Appointment Slots */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#0F4C81]" />
            <h2 className="text-base font-bold text-[#0F172A]">
              Bookable Time Slots ({availableSlots.length})
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {availableSlots.map((slot) => (
              <span
                key={slot}
                className="inline-flex items-center gap-2 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1.5 text-xs font-bold text-[#0F4C81]"
              >
                <Clock className="h-3.5 w-3.5" />
                <span>{slot}</span>
                {availableSlots.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSlot(slot)}
                    className="rounded-full p-0.5 hover:bg-[#0F4C81]/15 text-[#0F4C81]"
                    aria-label={`Remove ${slot}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2E8F0]">
            <input
              type="text"
              value={newSlotInput}
              onChange={(e) => setNewSlotInput(e.target.value)}
              placeholder="e.g., 05:00 PM"
              className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
            />
            <Button
              type="button"
              variant="outline"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={addSlot}
            >
              Add Time Slot
            </Button>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button
            variant="primary"
            size="lg"
            leftIcon={<CheckCircle2 className="h-4 w-4" />}
            onClick={handleSave}
          >
            Save Schedule &amp; Publish Slots
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}

