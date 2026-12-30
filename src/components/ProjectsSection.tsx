import { ArrowUpRight, Layers } from 'lucide-react';
import { useState } from 'react';
import { ClanProject, isSafeHttpUrl } from '../data/clanData';

function ProjectCard({ project, index }: { project: ClanProject; index: number }) {
  const [logoFailed, setLogoFailed] = useState(false);
  const safeLogo = project.logo && (isSafeHttpUrl(project.logo) || project.logo.startsWith('/src/assets/'))
    ? project.logo
    : '';
  const safeLink = isSafeHttpUrl(project.link) ? project.link : '';
  const numLabel = `${String(index + 1).padStart(2, '0')}.`;

  return (
    <article className="dct-glow-card group flex flex-col justify-between rounded-2xl bg-[#101410] p-5 sm:p-6">
      <div>
        <div className="flex items-start justify-between gap-4">
          {/* Project Logo Slot (supports Catbox URLs with clean neon fallback) */}
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#A6FF8F]/25 bg-[#050505]">
            {safeLogo && !logoFailed ? (
              <img
                src={safeLogo}
                alt={`${project.name} logo`}
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <Layers className="h-6 w-6 text-[#A6FF8F]/75" aria-hidden="true" />
            )}
          </div>

          <span className="font-mono text-xs tabular-nums text-[#A6FF8F]">
            {numLabel}
          </span>
        </div>

        <h3 className="mt-4 font-display text-2xl font-bold leading-tight text-[#F4F7F4] transition-colors group-hover:text-[#A6FF8F]">
          {project.name}
        </h3>

        <p className="mt-1 text-xs text-[#A6B0A6]">
          <span>{project.category || 'Clan Project'}</span>
          {project.owner && (
            <>
              <span aria-hidden="true" className="mx-1.5 text-[#5D685D]">
                ·
              </span>
              <span>{project.owner}</span>
            </>
          )}
        </p>

        {project.description && (
          <p className="mt-3 text-sm leading-relaxed text-[#9FA99F]">
            {project.description}
          </p>
        )}
      </div>

      <div className="mt-5 border-t border-[#A6FF8F]/12 pt-4">
        {safeLink ? (
          <a
            href={safeLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A6FF8F] transition-colors hover:text-[#CCFFBF]"
          >
            <span>Open Project</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        ) : (
          <span className="text-xs text-[#7E897E]">Link not added yet</span>
        )}
      </div>
    </article>
  );
}

interface ProjectsSectionProps {
  projects: ClanProject[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  return (
    <section
      id="projects"
      className="border-t border-[#A6FF8F]/14 bg-[#050505] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-medium tracking-[0.1em] text-[#A6FF8F]">
              Team Projects
            </p>
            <h2 className="mt-2 font-display text-balance text-4xl font-bold tracking-[0.02em] text-[#F4F7F4] sm:text-5xl">
              {projects.length} Clan Projects &amp; Tools
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#A6B0A6]">
            Explore projects built and managed by DEMON CLAN TITANS members. Logos and
            links can be updated anytime via the Admin Portal.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
