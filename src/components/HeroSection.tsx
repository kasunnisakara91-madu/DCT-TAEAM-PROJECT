import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { HERO_IMAGE } from '../data/clanData';

interface HeroSectionProps {
  totalRegistered: number | null;
  groupAdminCount: number;
  projectCount: number;
}

export function HeroSection({
  totalRegistered,
  groupAdminCount,
  projectCount,
}: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="home"
      className="relative flex min-h-[92vh] w-full flex-col justify-between overflow-hidden bg-[#050505] pt-24"
    >
      {/* Background media layer with measured scrim */}
      <div className="absolute inset-0">
        {!imageError ? (
          <img
            src={HERO_IMAGE}
            alt="Futuristic dark esports arena illuminated by subtle neon green architectural lighting"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover object-center opacity-70"
          />
        ) : (
          <div className="dct-grid-overlay h-full w-full bg-[#050505]" />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-[#050505]/82"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(166,255,143,0.1)_0%,transparent_62%)]"
        />
      </div>

      {/* Main focal hero proposition */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col items-start justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="dct-fade-up max-w-3xl">
          <p className="mb-4 text-sm font-medium tracking-[0.14em] text-[#A6FF8F]">
            Competitive Esports Organization
          </p>

          <h1 className="font-display text-balance text-[clamp(3rem,7.2vw,5.75rem)] font-bold leading-[0.95] tracking-[0.04em] text-[#F4F7F4]">
            DEMON CLAN TITANS
          </h1>

          <p className="mt-4 font-display text-2xl font-semibold tracking-[0.12em] text-[#A6FF8F] sm:text-3xl">
            RISE TOGETHER. RULE THE GAME.
          </p>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#C6D0C6] sm:text-lg">
            A disciplined competitive gaming clan built on structured teamwork, tactical
            preparation, and fair play. Apply for the 2026 active roster and step onto the
            stage with players who compete as one.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#registration"
              className="dct-btn-neon inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-7 py-3 text-sm font-bold tracking-[0.06em]"
            >
              REGISTER NOW
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#about"
              className="dct-btn-outline inline-flex min-h-[48px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-7 py-3 text-sm font-semibold tracking-[0.06em]"
            >
              ABOUT TEAM
            </a>
          </div>
        </div>
      </div>

      {/* Full-width bottom metrics bar anchored cleanly below hero copy */}
      <div className="relative z-10 border-t border-[#A6FF8F]/16 bg-[#050505]/85 backdrop-blur-sm">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-[#A6FF8F]/12 px-4 sm:px-6 md:grid-cols-4 md:divide-y-0 lg:px-8">
          <div className="py-5 pr-4 sm:pr-6">
            <p className="font-mono text-2xl font-medium tabular-nums text-[#F4F7F4] sm:text-3xl">
              {totalRegistered === null ? '—' : totalRegistered}
            </p>
            <p className="mt-1 text-xs text-[#A6B0A6]">Registered Applications</p>
          </div>
          <div className="py-5 pl-4 pr-4 sm:px-6">
            <p className="font-mono text-2xl font-medium tabular-nums text-[#A6FF8F] sm:text-3xl">
              {groupAdminCount}
            </p>
            <p className="mt-1 text-xs text-[#A6B0A6]">Group Admins</p>
          </div>
          <div className="py-5 pr-4 sm:px-6">
            <p className="font-mono text-2xl font-medium tabular-nums text-[#F4F7F4] sm:text-3xl">
              {projectCount}
            </p>
            <p className="mt-1 text-xs text-[#A6B0A6]">Team Projects</p>
          </div>
          <div className="py-5 pl-4 sm:pl-6">
            <p className="font-mono text-2xl font-medium tabular-nums text-[#A6FF8F] sm:text-3xl">
              2026
            </p>
            <p className="mt-1 text-xs text-[#A6B0A6]">Active Competitive Season</p>
          </div>
        </div>
      </div>
    </section>
  );
}
