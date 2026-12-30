import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { SOCIAL_CHANNELS, WHATSAPP_CONTACT_URL } from '../data/clanData';

export function ContactSection() {
  return (
    <section
      id="contact"
      className="border-t border-[#A6FF8F]/14 bg-[#080B08] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="dct-glow-card overflow-hidden rounded-2xl bg-[#101410] p-6 sm:p-10 lg:p-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="text-sm font-medium tracking-[0.1em] text-[#A6FF8F]">
                Contact
              </p>
              <h2 className="mt-2 font-display text-balance text-4xl font-bold tracking-[0.02em] text-[#F4F7F4] sm:text-5xl">
                Connect with DEMON CLAN TITANS
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-[#A6B0A6]">
                Have questions about clan tryouts, scrimmage bookings, or tournament
                partnerships? Message our admin desk directly on WhatsApp or follow our
                official social channels.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={WHATSAPP_CONTACT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dct-btn-neon inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-lg px-7 py-3 text-sm font-bold tracking-[0.04em]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Contact on WhatsApp
                </a>
                <a
                  href="#registration"
                  className="dct-btn-outline inline-flex min-h-[48px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-6 py-3 text-sm font-medium"
                >
                  Open Registration Form
                </a>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
              {SOCIAL_CHANNELS.map((channel) => (
                <a
                  key={channel.id}
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-xl border border-[#A6FF8F]/16 bg-[#050505] p-5 transition-all duration-200 hover:border-[#A6FF8F]/55 hover:shadow-[0_0_24px_-10px_rgba(166,255,143,0.35)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-[#F4F7F4] transition-colors group-hover:text-[#A6FF8F]">
                      {channel.name}
                    </h3>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[#A6B0A6] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#A6FF8F]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 font-mono text-xs text-[#A6FF8F]">{channel.handle}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#A6B0A6]">
                    {channel.description}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
