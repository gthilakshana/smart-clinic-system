import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  PhoneCall,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import clinicLounge from '../../assets/clinic-lounge.jpg';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useClinic } from '../../context/ClinicContext';

export function ContactPage() {
  const { clinicConfig, logEvent } = useClinic();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('General Appointment Inquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!fullName.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email, and message.');
      return;
    }
    setError('');
    setSubmitted(true);

    logEvent({
      category: 'PATIENT_REGISTERED',
      title: 'Patient Inquiry Submitted',
      description: `${fullName.trim()} sent a contact inquiry (${department}) from the public portal.`,
      actorName: fullName.trim(),
      actorRole: 'PATIENT',
      severity: 'info',
    });

    setFullName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B2545] text-white border-b border-[#163863]">
        <img
          src={clinicLounge}
          alt="LankaCare outpatient clinic reception and waiting lounge"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071A33]/95 via-[#0B2545]/85 to-[#0B2545]/60" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C81] border border-white/20 px-3.5 py-1 text-xs font-bold text-white">
            <PhoneCall className="h-3.5 w-3.5 text-[#34D399]" />
            24/7 Patient Care &amp; Triage Support
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Contact {clinicConfig.clinicName}
          </h1>
          <p className="text-sm sm:text-base text-[#E2E8F0] max-w-2xl">
            Reach our patient reception desk for scheduling support, billing inquiries, or urgent
            triage guidance.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 5 cols: Clinic Details & Facility Card */}
        <div className="lg:col-span-5 space-y-5">
          <Card padding="none" className="overflow-hidden">
            <img
              src={clinicLounge}
              alt="LankaCare medical plaza reception lounge"
              className="h-52 w-full object-cover"
            />
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#0F172A]">Visit Our Medical Plaza</h2>
                <Badge tone="confirmed" dot>
                  Open Today
                </Badge>
              </div>

              <div className="space-y-3 text-sm text-[#475569]">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#0F4C81] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-[#0F172A]">Clinic Address</p>
                    <p className="text-xs">{clinicConfig.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-[#0F4C81] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-[#0F172A]">Operating Hours</p>
                    <p className="text-xs">Mon – Fri: {clinicConfig.weekdayHours}</p>
                    <p className="text-xs">{clinicConfig.weekendHours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <PhoneCall className="h-4 w-4 text-[#DC2626] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-[#0F172A]">24/7 Urgent Triage Desk</p>
                    <p className="text-xs font-bold text-[#DC2626]">{clinicConfig.triagePhone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[#0F4C81] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-[#0F172A]">Patient Support Email</p>
                    <p className="text-xs">{clinicConfig.supportEmail}</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="bg-[#FEF2F2] border-[#FECACA] space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#DC2626]">
              Emergency Medical Notice
            </p>
            <p className="text-xs text-[#7F1D1D] leading-relaxed">
              If you are experiencing chest pain, severe shortness of breath, or a life-threatening
              emergency, dial <strong>1990 (Suwa Seriya)</strong> or go to the nearest hospital
              emergency unit immediately.
            </p>
          </Card>
        </div>

        {/* Right 7 cols: Patient Inquiry Form */}
        <div className="lg:col-span-7">
          <Card padding="lg">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
                Direct Care Desk Message
              </p>
              <h2 className="text-xl font-extrabold text-[#0F172A] mt-1">
                Send a Message or Request a Callback
              </h2>
              <p className="text-sm text-[#475569] mt-1">
                Our reception coordinators respond to non-urgent inquiries within 2 business hours.
              </p>
            </div>

            {submitted && (
              <div className="mb-5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 flex items-start gap-3 text-sm text-[#059669]">
                <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Inquiry Received by LankaCare Care Desk</p>
                  <p className="text-xs text-[#0F172A] mt-0.5">
                    Thank you! Your message has been logged with our front-desk coordinators.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                  >
                    Phone Number (Optional)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-1200"
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-dept"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                  >
                    Inquiry Topic
                  </label>
                  <select
                    id="contact-dept"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                  >
                    <option>General Appointment Inquiry</option>
                    <option>Billing &amp; Invoice Support</option>
                    <option>Digital Prescription / Lab Records</option>
                    <option>Corporate &amp; Family Care Plans</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-msg"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                >
                  Message *
                </label>
                <textarea
                  id="contact-msg"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can our clinic care team assist you?"
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#DC2626]">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#475569]">
                  <ShieldCheck className="h-4 w-4 text-[#059669]" />
                  <span>Protected by HIPAA-aligned intake standards</span>
                </span>
                <Button type="submit" variant="primary" size="lg" leftIcon={<Send className="h-4 w-4" />}>
                  Send Inquiry
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
}

