import { MessageCircle, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { buildWhatsAppHref, GroupAdmin, isSafeHttpUrl, TeamMember } from '../data/clanData';

function MemberCard({ member }: { member: TeamMember }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [member.image]);

  const safeImage =
    member.image && (isSafeHttpUrl(member.image) || member.image.startsWith('/src/assets/'))
      ? member.image
      : '';
  const waHref = member.whatsapp
    ? buildWhatsAppHref(
        member.whatsapp,
        `Hello ${member.name} (${member.callsign}), contacting via DEMON CLAN TITANS website.`
      )
    : '';

  return (
    <article className="dct-glow-card group flex flex-col overflow-hidden rounded-2xl bg-[#101410]">
      <div className="relative aspect-square w-full overflow-hidden bg-[#050505]">
        {safeImage && !imgFailed ? (
          <img
            src={safeImage}
            alt={`${member.name} — ${member.role}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#0A0E0A] text-[#A6FF8F]/50">
            <User className="h-14 w-14" aria-hidden="true" />
            <span className="mt-2 font-mono text-xs">{member.callsign}</span>
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#101410] to-transparent"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <p className="font-mono text-xs tracking-[0.06em] text-[#A6FF8F]">
            {member.callsign}
            <span aria-hidden="true" className="mx-2 text-[#6B766B]">
              ·
            </span>
            <span className="font-sans text-[#A6B0A6]">{member.division}</span>
          </p>

          <h3 className="mt-2 font-display text-2xl font-bold text-[#F4F7F4]">
            {member.name}
          </h3>
          <p className="text-sm font-medium text-[#D5E0D5]">{member.role}</p>

          {member.bio && (
            <p className="mt-3 text-sm leading-relaxed text-[#9FA99F]">{member.bio}</p>
          )}
        </div>

        {waHref && (
          <div className="mt-5 border-t border-[#A6FF8F]/12 pt-4">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#A6FF8F] transition-colors hover:text-[#CCFFBF]"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="font-mono tabular-nums">{member.whatsapp}</span>
            </a>
          </div>
        )}
      </div>
    </article>
  );
}

interface TeamSectionProps {
  leaders: TeamMember[];
  groupAdmins: GroupAdmin[];
}

export function TeamSection({ leaders, groupAdmins }: TeamSectionProps) {
  return (
    <section id="team" className="bg-[#050505] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Core Clan Leadership Cards (Supports Catbox URLs) */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-medium tracking-[0.1em] text-[#A6FF8F]">
              Team Leaders
            </p>
            <h2 className="mt-2 font-display text-balance text-4xl font-bold tracking-[0.02em] text-[#F4F7F4] sm:text-5xl">
              Leadership behind the banner
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#A6B0A6]">
            Our admin council oversees scouting, match coordination, and community
            standards across every squad.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {leaders.map((member) => (
            <MemberCard key={member.id} member={member} />
          ))}
        </div>

        {/* 12 Group Admins WhatsApp Contact Directory */}
        <div className="mt-20 border-t border-[#A6FF8F]/16 pt-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-sm font-medium tracking-[0.1em] text-[#A6FF8F]">
                WhatsApp Support Directory
              </p>
              <h3 className="mt-2 font-display text-balance text-3xl font-bold tracking-[0.02em] text-[#F4F7F4] sm:text-4xl">
                {groupAdmins.length} Group Admin Numbers
              </h3>
            </div>
            <p className="max-w-sm text-sm text-[#A6B0A6]">
              Reach any DEMON CLAN TITANS group admin directly on WhatsApp for roster
              queries, scrim bookings, or member verification.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {groupAdmins.map((admin, index) => {
              const numLabel = String(index + 1).padStart(2, '0');
              const waHref = buildWhatsAppHref(
                admin.whatsapp,
                `Hello ${admin.name}, I am contacting you from the DEMON CLAN TITANS portal.`
              );

              return (
                <div
                  key={admin.id}
                  className="dct-glow-card flex flex-col justify-between rounded-xl bg-[#101410] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs tabular-nums text-[#A6FF8F]">
                        {numLabel}.
                      </span>
                      <span className="text-xs text-[#9FA99F]">{admin.role}</span>
                    </div>

                    <h4 className="mt-2 font-display text-xl font-bold text-[#F4F7F4]">
                      {admin.name}
                    </h4>
                    <p className="mt-1 font-mono text-sm tabular-nums text-[#D5E0D5]">
                      {admin.whatsapp || 'Number not set'}
                    </p>
                  </div>

                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dct-btn-outline mt-4 inline-flex min-h-[40px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold text-[#A6FF8F]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Chat on WhatsApp
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
