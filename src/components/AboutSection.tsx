import { Crosshair, Shield, Users } from 'lucide-react';
import { useState } from 'react';
import { ABOUT_BANNER_IMAGE, CORE_PILLARS } from '../data/clanData';

export function AboutSection() {
  const [bannerError, setBannerError] = useState(false);

  return (
    <section id="about" className="relative bg-[#050505] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl">
          <p className="text-sm font-medium tracking-[0.1em] text-[#A6FF8F]">About Team</p>
          <h2 className="mt-2 font-display text-balance text-4xl font-bold tracking-[0.02em] text-[#F4F7F4] sm:text-5xl">
            Built for coordinated play and lasting brotherhood
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#A6B0A6]">
            DEMON CLAN TITANS unites dedicated competitors into one organized banner. We
            focus on structured practice, clear leadership, and calm execution when the
            match is on the line.
          </p>
        </div>

        {/* Asymmetric editorial grid */}
        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {/* Lead command room showcase card */}
          <div className="dct-glow-card relative overflow-hidden rounded-2xl bg-[#101410] lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden lg:h-full lg:min-h-[360px]">
              {!bannerError ? (
                <img
                  src={ABOUT_BANNER_IMAGE}
                  alt="DEMON CLAN TITANS dark training command room illuminated with pale neon green lighting"
                  referrerPolicy="no-referrer"
                  onError={() => setBannerError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="dct-grid-overlay flex h-full w-full items-center justify-center bg-[#101410]">
                  <Shield className="h-14 w-14 text-[#A6FF8F]/50" aria-hidden="true" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#050505]/95 via-[#050505]/45 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="text-xs font-medium tracking-[0.12em] text-[#A6FF8F]">
                  Team Introduction
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-bold text-[#F4F7F4] sm:text-3xl">
                  From casual lobbies to tournament discipline
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#C6D0C6]">
                  Founded by veteran squad leaders, DEMON CLAN TITANS pairs competitive
                  ambition with a supportive community where every role matters.
                </p>
              </div>
            </div>
          </div>

          {/* Stacked Mission & Vision cards */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <article className="dct-glow-card flex flex-1 flex-col justify-between rounded-2xl bg-[#101410] p-6 sm:p-8">
              <div>
                <div className="flex items-center gap-3">
                  <Crosshair className="h-5 w-5 text-[#A6FF8F]" aria-hidden="true" />
                  <h3 className="font-display text-2xl font-bold tracking-[0.02em] text-[#F4F7F4]">
                    Our Mission
                  </h3>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#B6C0B6] sm:text-base">
                  To train, organize, and mentor dedicated players through weekly scrims,
                  match reviews, and respectful leadership—turning raw potential into
                  tournament-ready squads.
                </p>
              </div>
              <p className="mt-6 border-t border-[#A6FF8F]/14 pt-4 text-xs text-[#A6B0A6]">
                Structured Scrims · Tactical Review · Verified Roster
              </p>
            </article>

            <article className="dct-glow-card flex flex-1 flex-col justify-between rounded-2xl bg-[#101410] p-6 sm:p-8">
              <div>
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-[#A6FF8F]" aria-hidden="true" />
                  <h3 className="font-display text-2xl font-bold tracking-[0.02em] text-[#F4F7F4]">
                    Our Vision
                  </h3>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#B6C0B6] sm:text-base">
                  To stand among the most respected competitive gaming clans in the region,
                  recognized for consistency, sportsmanship, and a roster that rises
                  together every season.
                </p>
              </div>
              <p className="mt-6 border-t border-[#A6FF8F]/14 pt-4 text-xs text-[#A6B0A6]">
                Long-Term Community · Regional Events · Shared Pride
              </p>
            </article>
          </div>
        </div>

        {/* Core pillars row with human editorial numbering */}
        <div className="mt-12 grid gap-6 border-t border-[#A6FF8F]/14 pt-12 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_PILLARS.map((pillar) => (
            <div key={pillar.index} className="group flex flex-col">
              <span className="font-mono text-sm tabular-nums text-[#A6FF8F]">
                {pillar.index}
              </span>
              <h3 className="mt-2 font-display text-xl font-bold text-[#F4F7F4] transition-colors group-hover:text-[#A6FF8F]">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A6B0A6]">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
