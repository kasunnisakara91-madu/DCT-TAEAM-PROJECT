import { useEffect, useState } from 'react';
import { ClanCrest } from './ClanCrest';

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onComplete();
      return;
    }

    const fadeTimer = window.setTimeout(() => setFading(true), 1180);
    const doneTimer = window.setTimeout(() => onComplete(), 1560);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setFading(true);
    window.setTimeout(() => onComplete(), 180);
  };

  return (
    <div
      role="dialog"
      aria-label="Loading Demon Clan Titans"
      onClick={handleSkip}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050505] px-6 transition-opacity duration-300 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="dct-grid-overlay pointer-events-none absolute inset-0 opacity-40" />

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
        <div className="dct-crest-anim mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-[#A6FF8F]/35 bg-[#101410] shadow-[0_0_40px_-10px_rgba(166,255,143,0.45)]">
          <ClanCrest className="h-12 w-12" />
        </div>

        <h1 className="font-display text-3xl font-bold tracking-[0.14em] text-[#F4F7F4] sm:text-4xl">
          DEMON CLAN TITANS
        </h1>

        <div className="mt-7 h-1.5 w-full overflow-hidden rounded-full border border-[#A6FF8F]/25 bg-[#101410]">
          <div className="dct-boot-bar h-full w-full rounded-full bg-[#A6FF8F] shadow-[0_0_16px_rgba(166,255,143,0.85)]" />
        </div>

        <p className="mt-4 font-mono text-xs tracking-[0.22em] text-[#A6FF8F]">
          INITIALIZING SYSTEM...
        </p>

        <button
          type="button"
          onClick={handleSkip}
          className="mt-8 text-xs text-[#A6B0A6] underline-offset-4 transition-colors hover:text-[#F4F7F4] hover:underline"
        >
          Tap anywhere to enter
        </button>
      </div>
    </div>
  );
}
