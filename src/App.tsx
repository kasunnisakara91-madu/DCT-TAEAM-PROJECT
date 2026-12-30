/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminModal } from './components/AdminModal';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { ProjectsSection } from './components/ProjectsSection';
import { RegistrationSection } from './components/RegistrationSection';
import { TeamSection } from './components/TeamSection';
import { DEFAULT_SITE_CONTENT, SiteContent } from './data/clanData';

export default function App() {
  const [loadingDone, setLoadingDone] = useState(false);
  const [totalRegistered, setTotalRegistered] = useState<number | null>(null);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [adminOpen, setAdminOpen] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const response = await fetch('/api/stats');
      if (!response.ok) return;
      const data = await response.json();
      if (typeof data.totalRegistered === 'number') {
        setTotalRegistered(data.totalRegistered);
      }
    } catch {
      // Keep UI quiet if stats endpoint is temporarily unavailable
    }
  }, []);

  const loadContent = useCallback(async () => {
    try {
      const response = await fetch('/api/content');
      if (!response.ok) return;
      const data = await response.json();
      if (
        data &&
        Array.isArray(data.leaders) &&
        Array.isArray(data.groupAdmins) &&
        Array.isArray(data.projects)
      ) {
        setSiteContent(data);
      }
    } catch {
      // Fall back smoothly to DEFAULT_SITE_CONTENT
    }
  }, []);

  useEffect(() => {
    loadStats();
    loadContent();
  }, [loadStats, loadContent]);

  const handleLoadingComplete = useCallback(() => {
    setLoadingDone(true);
  }, []);

  const handleContentSaved = useCallback((nextContent: SiteContent) => {
    setSiteContent(nextContent);
    loadStats();
  }, [loadStats]);

  return (
    <div className="min-h-screen bg-[#050505] text-[#F4F7F4]">
      {!loadingDone && <LoadingScreen onComplete={handleLoadingComplete} />}

      <Navbar />

      <main>
        <HeroSection
          totalRegistered={totalRegistered}
          groupAdminCount={siteContent.groupAdmins.length}
          projectCount={siteContent.projects.length}
        />
        <AboutSection />
        <RegistrationSection
          totalRegistered={totalRegistered}
          onRegistrationSuccess={loadStats}
        />
        <TeamSection
          leaders={siteContent.leaders}
          groupAdmins={siteContent.groupAdmins}
        />
        <ProjectsSection projects={siteContent.projects} />
        <ContactSection />
      </main>

      <Footer onOpenAdmin={() => setAdminOpen(true)} />

      <AdminModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        siteContent={siteContent}
        onContentSaved={handleContentSaved}
        onDataChanged={loadStats}
      />
    </div>
  );
}
