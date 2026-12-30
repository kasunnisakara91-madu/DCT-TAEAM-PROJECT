import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ClanCrest } from './ClanCrest';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About Team', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Registration', href: '#registration' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('#home');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const sectionIds = ['home', 'about', 'registration', 'team', 'projects', 'contact'];
      let current = '#home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 140) {
            current = id === 'team' ? '#about' : `#${id}`;
          }
        }
      }
      setActiveId(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'border-b border-[#A6FF8F]/18 bg-[#050505]/92 backdrop-blur-md'
          : 'border-b border-[#A6FF8F]/10 bg-[#050505]/70 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#home"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[#F4F7F4] transition-opacity hover:opacity-90"
        >
          <ClanCrest className="h-7 w-7 shrink-0" />
          <span className="font-display text-xl font-bold tracking-[0.08em] sm:text-2xl">
            DEMON CLAN TITANS
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#A6FF8F]'
                    : 'text-[#C5CFC5] hover:text-[#F4F7F4]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px bg-[#A6FF8F] transition-transform duration-200 ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action + mobile drawer trigger */}
        <div className="flex shrink-0 items-center gap-3">
          <a
            href="#registration"
            className="dct-btn-neon hidden shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold md:inline-flex"
          >
            Join Team
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#A6FF8F]/25 bg-[#101410] text-[#F4F7F4] transition-colors hover:border-[#A6FF8F] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-[#A6FF8F]/20 bg-[#050505]/98 px-4 pb-5 pt-3 backdrop-blur-md md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleLinkClick}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-[#E4ECE4] transition-colors hover:bg-[#101410] hover:text-[#A6FF8F]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#registration"
              onClick={handleLinkClick}
              className="dct-btn-neon mt-3 flex min-h-[44px] items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold"
            >
              Join Team
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
