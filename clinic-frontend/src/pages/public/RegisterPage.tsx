import { CheckCircle2, ShieldCheck, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import bannerUrgentDigital from '../../assets/banner-urgent-digital.jpg';
import { Button } from '../../components/common/Button';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';

export function RegisterPage() {
  const { registerPatient } = useAuth();
  const { logEvent } = useClinic();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('28');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Female');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (!name.trim() || !email.trim() || !phone.trim() || !password.trim()) {
      setError('Please complete all required patient registration fields.');
      return;
    }

    const parsedAge = Number.parseInt(age, 10);
    if (Number.isNaN(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      setError('Please enter a valid age between 1 and 120.');
      return;
    }

    const result = registerPatient({
      name,
      email,
      phone,
      age: parsedAge,
      gender,
      password,
    });

    if (!result.success || !result.user) {
      setError(result.error ?? 'Could not register patient.');
      return;
    }

    logEvent({
      category: 'PATIENT_REGISTERED',
      title: 'New Patient Account Created',
      description: `${result.user.name} (${result.user.email}) registered via the Patient Portal.`,
      actorName: result.user.name,
      actorRole: 'PATIENT',
      severity: 'info',
    });

    navigate('/patient/dashboard');
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#E2E8F0] bg-white shadow-lg">
          {/* Left 5 cols: Editorial Side Image Panel */}
          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-[640px] bg-[#0B2545] text-white flex flex-col justify-between p-7 sm:p-9">
            <img
              src={bannerUrgentDigital}
              alt="Patient checking in digitally at LankaCare Clinic reception"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#071A33]/95 via-[#0B2545]/80 to-[#0B2545]/60" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 px-3 py-1 text-xs font-semibold text-white">
                <ShieldCheck className="h-3.5 w-3.5 text-[#34D399]" />
                Free Patient Onboarding
              </span>
            </div>

            <div className="relative z-10 space-y-4 mt-8">
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight text-white">
                Seamless Check-In &amp; Personal Health Records.
              </h2>
              <p className="text-sm text-[#E2E8F0] leading-relaxed">
                Create your patient profile once and unlock same-day slot booking across all
                LankaCare departments.
              </p>

              <ul className="space-y-2.5 pt-2 text-xs text-[#E2E8F0]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#34D399] shrink-0" />
                  <span>Browse Standard, Specialist &amp; Urgent Care doctors</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#34D399] shrink-0" />
                  <span>Upfront consultation fee estimates before booking</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#34D399] shrink-0" />
                  <span>24/7 digital access to prescriptions &amp; itemized receipts</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right 7 cols: Patient Registration Form */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
                New Patient Onboarding
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
                Create Your Patient Account
              </h1>
              <p className="text-sm text-[#475569] mt-1">
                Register in under a minute to book appointments and manage your care online.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Maya Jayawardena"
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="maya@example.com"
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 340-8891"
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="reg-age"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                  >
                    Age *
                  </label>
                  <input
                    id="reg-age"
                    type="number"
                    min={1}
                    max={120}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-gender"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                  >
                    Gender *
                  </label>
                  <select
                    id="reg-gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'Male' | 'Female' | 'Other')}
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                >
                  Password *
                </label>
                <input
                  id="reg-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a secure password"
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#DC2626]">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                leftIcon={<UserPlus className="h-4 w-4" />}
              >
                Register &amp; Enter Patient Portal
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-[#475569]">
              Already registered?{' '}
              <Link to="/login" className="font-bold text-[#0F4C81] hover:underline">
                Sign In Here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
