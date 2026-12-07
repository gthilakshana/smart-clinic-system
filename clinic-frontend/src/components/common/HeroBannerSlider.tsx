import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import bannerPrimaryCare from '../../assets/banner-primary-care.jpg';
import bannerSpecialistCare from '../../assets/banner-specialist-care.jpg';
import bannerUrgentDigital from '../../assets/banner-urgent-digital.jpg';
import { Button } from './Button';

export interface BannerSlide {
  id: string;
  image: string;
  imageAlt: string;
  eyebrow: string;
  highlightBadge: string;
  subtitle: string;
}

const SLIDES: BannerSlide[] = [
  {
    id: 'primary-care',
    image: bannerPrimaryCare,
    imageAlt:
      'Physician consulting warmly with a patient using a digital tablet in a bright medical suite',
    eyebrow: 'Same-Day Outpatient Care',
    highlightBadge: 'Standard Tier • $45 Base',
    subtitle:
      'Book board-certified primary care physicians online with transparent tiers and instant digital prescriptions.',
  },
  {
    id: 'specialist-care',
    image: bannerSpecialistCare,
    imageAlt:
      'Cardiology specialist reviewing a digital ECG and heart health chart on a clinic monitor',
    eyebrow: 'Specialist Diagnostics & Cardiology',
    highlightBadge: 'Specialist Tier • $95 Base',
    subtitle:
      'Connect directly with Cardiology and Dermatology specialists—complete with digital ECG reviews and lab tracking.',
  },
  {
    id: 'urgent-digital',
    image: bannerUrgentDigital,
    imageAlt:
      'Bright clinic reception desk with medical staff welcoming a patient using digital check-in',
    eyebrow: '24/7 Urgent Triage & Digital Check-In',
    highlightBadge: 'Emergency Tier • < 15 Min Triage',
    subtitle:
      'Skip paper clipboards. Check in digitally, view itemized billing upfront, and settle by Card, Cash, or Bank Transfer.',
  },
];

interface HeroBannerSliderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  doctorsCount: number;
  isAuthenticated: boolean;
  onOpenPortal: () => void;
}

export function HeroBannerSlider({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  doctorsCount,
  isAuthenticated,
  onOpenPortal,
}: HeroBannerSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const currentSlide = SLIDES[activeIndex];

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSearchSubmit();
  };

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % SLIDES.length);
  };

  return (
    <section
      aria-label="Featured Clinical Services & Care Search"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden bg-[#0B2545] border-b border-[#163863]"
    >
      {/* Background Banner Slides */}
      <div className="relative min-h-[540px] sm:min-h-[560px] lg:min-h-[580px] flex flex-col justify-between">
        {SLIDES.map((slide, index) => {
          const isActive = index === activeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={[
                'absolute inset-0 transition-opacity duration-700 ease-in-out',
                isActive ? 'opacity-100 z-0' : 'opacity-0 z-0 pointer-events-none',
              ].join(' ')}
            >
              <img
                src={slide.image}
                alt={slide.imageAlt}
                className="h-full w-full object-cover object-center"
              />
              {/* Left-to-right high-contrast scrim keeping right-side photography visible */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#071A33]/95 via-[#0B2545]/80 to-[#0B2545]/25" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071A33]/85 via-transparent to-[#071A33]/30" />
            </div>
          );
        })}

        {/* Foreground Unified Hero Content */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-12 pb-8 sm:pt-14 sm:pb-10 flex-1 flex items-center">
          <div className="max-w-2xl space-y-5">
            {/* Active Slide Context Pill */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C81] border border-white/25 px-3.5 py-1 text-xs font-semibold text-white shadow-sm">
                <ShieldCheck className="h-3.5 w-3.5 text-[#34D399]" />
                {currentSlide.eyebrow}
              </span>
              <span className="inline-flex items-center rounded-full bg-white/15 backdrop-blur-sm border border-white/20 px-3 py-1 text-xs font-medium text-[#E2E8F0]">
                {currentSlide.highlightBadge}
              </span>
            </div>

            <div className="space-y-2.5">
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.12] text-white">
                Find the Right Physician &amp; Book in Under Two Minutes
              </h1>
              <p className="text-sm sm:text-base text-[#E2E8F0] leading-relaxed max-w-xl">
                {currentSlide.subtitle}
              </p>
            </div>

            {/* Integrated Search Bar on Hero Banner */}
            <form
              onSubmit={handleFormSubmit}
              className="rounded-2xl bg-white p-2 shadow-2xl border border-white/25"
            >
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search doctor, cardiology, pediatrics, urgent care..."
                    aria-label="Search doctors or specialties"
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:border-[#0F4C81] focus:outline-none"
                  />
                </div>
                <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto shrink-0">
                  Find Available Doctors
                </Button>
              </div>
            </form>

            {/* Primary Patient CTAs */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 pt-0.5">
              {isAuthenticated ? (
                <Button
                  size="lg"
                  variant="success"
                  className="w-full sm:w-auto"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={onOpenPortal}
                >
                  Open My Health Portal
                </Button>
              ) : (
                <>
                  <Link to="/register" className="w-full sm:w-auto">
                    <Button
                      size="lg"
                      variant="success"
                      className="w-full sm:w-auto"
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      Register as New Patient
                    </Button>
                  </Link>
                  <Link to="/login" className="w-full sm:w-auto">
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full sm:w-auto border-white/35 bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm"
                    >
                      Patient &amp; Physician Sign In
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Glass Trust Metrics + Slider Controls Bar */}
        <div className="relative z-10 border-t border-white/15 bg-[#071A33]/80 backdrop-blur-md">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Trust Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8">
              <div>
                <p className="text-base sm:text-lg font-extrabold text-white">4.9 / 5.0</p>
                <p className="text-[11px] text-[#CBD5E1]">Verified Patient Rating</p>
              </div>
              <div>
                <p className="text-base sm:text-lg font-extrabold text-white">&lt; 15 min</p>
                <p className="text-[11px] text-[#CBD5E1]">Urgent Triage Wait</p>
              </div>
              <div>
                <p className="text-base sm:text-lg font-extrabold text-white">{doctorsCount}+</p>
                <p className="text-[11px] text-[#CBD5E1]">Board-Certified Doctors</p>
              </div>
              <div>
                <p className="text-base sm:text-lg font-extrabold text-[#34D399]">100%</p>
                <p className="text-[11px] text-[#CBD5E1]">Upfront Fee Clarity</p>
              </div>
            </div>

            {/* Slide Controls */}
            <div className="flex items-center justify-between lg:justify-end gap-4 pt-2 lg:pt-0 border-t border-white/10 lg:border-t-0">
              <div className="flex items-center gap-2" role="tablist" aria-label="Slide selector">
                {SLIDES.map((slide, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Show slide ${idx + 1}: ${slide.eyebrow}`}
                      onClick={() => setActiveIndex(idx)}
                      className={[
                        'h-2 rounded-full transition-all duration-300',
                        active ? 'w-8 bg-[#34D399]' : 'w-2 bg-white/40 hover:bg-white/75',
                      ].join(' ')}
                    />
                  );
                })}
                <span className="ml-1.5 text-[11px] font-mono text-[#CBD5E1]">
                  0{activeIndex + 1}/0{SLIDES.length}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsPaused((prev) => !prev)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#0F4C81] transition-colors"
                  aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                  title={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                >
                  {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={goPrev}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#0F4C81] transition-colors"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#0F4C81] transition-colors"
                  aria-label="Next slide"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
