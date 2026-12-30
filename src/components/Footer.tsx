import { Lock } from 'lucide-react';
import { ClanCrest } from './ClanCrest';

interface FooterProps {
  onOpenAdmin: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  return (
    <footer className="border-t border-[#A6FF8F]/14 bg-[#050505]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <ClanCrest className="h-7 w-7 shrink-0" />
          <div>
            <p className="font-display text-xl font-bold tracking-[0.08em] text-[#F4F7F4]">
              DEMON CLAN TITANS
            </p>
            <p className="text-xs text-[#A6B0A6]">Rise Together. Rule The Game.</p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#A6B0A6]">
          <a href="#home" className="transition-colors hover:text-[#A6FF8F]">
            Home
          </a>
          <a href="#about" className="transition-colors hover:text-[#A6FF8F]">
            About Team
          </a>
          <a href="#registration" className="transition-colors hover:text-[#A6FF8F]">
            Registration
          </a>
          <a href="#team" className="transition-colors hover:text-[#A6FF8F]">
            Team Members
          </a>
          <a href="#projects" className="transition-colors hover:text-[#A6FF8F]">
            Projects
          </a>
          <a href="#contact" className="transition-colors hover:text-[#A6FF8F]">
            Contact
          </a>
        </nav>
      </div>

      <div className="border-t border-[#A6FF8F]/10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-5 text-xs text-[#8D988D] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>© 2026 All Rights Reserved. DEMON CLAN TITANS.</p>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2 py-1 text-xs text-[#9FA99F] transition-colors hover:text-[#A6FF8F]"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Admin Portal
          </button>
        </div>
      </div>
    </footer>
  );
}
