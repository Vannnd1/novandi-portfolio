import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, GitBranch, ZoomIn } from 'lucide-react';
import type { ProjectItem } from '../../data/projects';
import { useLanguage } from '../../context/useLanguage';
import { RevealOnScroll } from '../RevealOnScroll';
import { TiltCard } from '../TiltCard';
import { Magnetic } from '../MagneticButton';
import { TechPill } from '../TechPill';
import { ProjectMockup } from '../ProjectMockup';
import { ImageLightbox, type LightboxImage } from '../ImageLightbox';
import { ScrambleText } from '../ScrambleText';

interface ProjectShowcaseProps {
  projects: ProjectItem[];
  onSelectProject: (id: string) => void;
}

export const ProjectShowcase: React.FC<ProjectShowcaseProps> = ({
  projects,
  onSelectProject,
}) => {
  const { language, t } = useLanguage();
  const [lightboxProjectId, setLightboxProjectId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const projectScreenshots: Record<string, LightboxImage[]> = {
    'chaotic-image-encryption': [
      {
        src: '/projects/crypto-main-menu.png',
        alt: language === 'id' ? 'Halaman Utama Enkripsi Citra Digital Berbasis Chaos (.exe)' : 'Main Menu Chaos Image Encryption (.exe)',
        title: language === 'id' ? '01 · Halaman Utama (Main Menu & Pemilihan Algoritma Chaos)' : '01 · Main Menu (Chaos Algorithm Selection & Setup)',
        subtitle: language === 'id' ? 'Antarmuka GUI Tkinter untuk pemilihan algoritma chaos, inisialisasi kunci rahasia & pengujian NIST' : 'Tkinter GUI for chaotic algorithm selection, seed initialization & NIST SP 800-22 testing',
        badge: '01 / 03 · Main Menu',
      },
      {
        src: '/projects/crypto-encrypt.jpg',
        alt: language === 'id' ? 'Modul Enkripsi Citra Digital (.exe)' : 'Image Encryption Module (.exe)',
        title: language === 'id' ? '02 · Modul Enkripsi Citra Medis (Gauss-MS Map · Latensi 18 ms)' : '02 · Medical Image Encryption Module (Gauss-MS Map · 18 ms)',
        subtitle: language === 'id' ? 'Pengacakan piksel citra medis resolusi tinggi secara bitwise XOR dengan latensi 18 ms dan entropi 7.998' : 'High-speed bitwise XOR medical image scrambling with 18 ms latency and 7.998 Shannon entropy',
        badge: '02 / 03 · Enkripsi',
      },
      {
        src: '/projects/crypto-decrypt.jpg',
        alt: language === 'id' ? 'Modul Dekripsi Citra Digital (.exe)' : 'Image Decryption Module (.exe)',
        title: language === 'id' ? '03 · Modul Dekripsi & Restorasi Citra Lossless (100% Sempurna)' : '03 · Decryption & 100% Lossless Restoration Module',
        subtitle: language === 'id' ? 'Pemulihan citra medis 100% utuh tanpa cacat piksel dengan parameter kunci chaos yang sama' : 'Exact 100% pixel restoration preserving full diagnostic clarity using identical chaos parameters',
        badge: '03 / 03 · Dekripsi',
      },
    ],
    'adaptive-learning-insight': [
      {
        src: '/projects/asah-dashboard.jpg',
        alt: language === 'id' ? 'Dasbor Adaptive Learning Insight — Capstone Program Asah (Dicoding × Accenture)' : 'Adaptive Learning Insight Dashboard — Program Asah Capstone (Dicoding × Accenture)',
        title: language === 'id' ? '01 · Dasbor Utama Adaptive Learning Insight' : '01 · Adaptive Learning Insight Main Dashboard',
        subtitle: language === 'id' ? 'Ringkasan gaya belajar, target harian, AI Insight, dan rekomendasi kursus personal' : 'Learning style, daily target progress, AI Insight diagnostics, and course recommendations',
        badge: '01 / 01 · Dashboard',
      },
    ],
  };

  const cryptoScreenshots = projectScreenshots['chaotic-image-encryption'];
  const activeLightboxImages = lightboxProjectId ? (projectScreenshots[lightboxProjectId] ?? []) : [];

  return (
    <motion.div
      key="works"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] as const }}
      className="space-y-8 sm:space-y-10"
    >
      {projects.map((project, idx) => (
        <RevealOnScroll key={project.id} delay={idx * 50} distance={24}>
          <article className="group relative rounded-3xl border border-[#cfe2f5] dark:border-[#182b4a] bg-white/90 dark:bg-[#0a1222] hover:bg-white hover:dark:bg-[#0f1a30] p-6 sm:p-8 md:p-10 lg:p-11 xl:p-12 transition-all duration-300 shadow-[0_4px_24px_rgba(14,165,233,0.05)] hover:shadow-[0_16px_40px_rgba(14,165,233,0.14)] dark:hover:shadow-[0_16px_40px_rgba(0,0,0,0.5)] hover:border-[#0ea5e9]/45 dark:hover:border-[#38bdf8]/45 overflow-hidden">
            {/* Subtle top corner gradient accent */}
            <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-bl from-[#00d9ff]/14 via-[#2563eb]/10 to-transparent rounded-bl-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center">
              {/* Left Column (Metadata, Title, Clean Summary, Tech Stack, Actions) */}
              <div className="w-full lg:col-span-6 space-y-4 text-left flex flex-col justify-between">
                <div className="space-y-3.5">
                  {/* Header tags: Category & Year */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3eef9] dark:border-[#152540] pb-2.5 transition-colors">
                    <span className="font-space text-xs font-bold px-3 py-1 rounded-full bg-[#eaf4ff] dark:bg-[#11203a] text-[#0369a1] dark:text-[#38bdf8] border border-[#0ea5e9]/30 uppercase tracking-wider shadow-2xs">
                      {project.categoryLabel}
                    </span>
                    <span className="font-dm-sans italic font-bold text-base text-[#577399] dark:text-[#2dd4bf]">
                      {project.year}
                    </span>
                  </div>

                  {/* Project Title */}
                  <button
                    type="button"
                    onClick={() => onSelectProject(project.id)}
                    className="text-left group/title cursor-pointer block focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#00d9ff] rounded-md"
                  >
                    <h3 className="font-hegarty text-2xl sm:text-3xl lg:text-[2.15rem] text-[#0c192c] dark:text-[#f0f7ff] leading-[1.08] m-0 group-hover/title:text-[#0284c7] dark:group-hover/title:text-[#38bdf8] transition-colors">
                      {project.title}
                    </h3>
                  </button>

                  {/* Summary: What was done, output, and impact (Simple, direct, uncluttered) */}
                  <p className="font-space font-normal text-sm sm:text-base text-[#2c4466] dark:text-[#b8cfe8] leading-[1.65] max-w-[640px] m-0 transition-colors">
                    <ScrambleText
                      key={project.summary}
                      text={project.summary}
                      duration={850}
                      triggerOnView
                    />
                  </p>

                  {/* Tech Stack Badges */}
                  <div className="flex flex-wrap gap-1.5 pt-0.5" role="group" aria-label={t.works.techStackAria}>
                    {project.techStack.map((tech) => (
                      <TechPill key={tech} name={tech} size="sm" />
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-3">
                  <Magnetic strength={0.2}>
                    <button
                      type="button"
                      onClick={() => onSelectProject(project.id)}
                      className="inline-flex items-center gap-1.5 font-hegarty text-xs sm:text-sm bg-[#0c192c] dark:bg-gradient-to-r dark:from-[#0284c7] dark:to-[#14b8a6] hover:bg-[#0284c7] hover:dark:brightness-110 text-white px-4 py-2 rounded-full transition-all duration-200 cursor-pointer active:scale-95 shadow-sm hover:shadow-md hover:shadow-[#00d9ff]/25 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#00d9ff]"
                    >
                      <span>{t.works.viewCaseStudy}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </Magnetic>

                  {project.demoUrl && (
                    <Magnetic strength={0.2}>
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-hegarty text-xs sm:text-sm bg-white dark:bg-[#0d1930] hover:bg-[#0284c7] hover:dark:bg-[#00d9ff] text-[#1e3a5f] dark:text-[#d9ecff] hover:text-white hover:dark:text-[#050914] border border-[#cfe2f5] dark:border-[#1e355c] px-3.5 py-2 rounded-full transition-all duration-200 cursor-pointer active:scale-95 shadow-2xs focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#00d9ff]"
                        title={t.works.liveDemo}
                      >
                        <span>{t.works.liveDemo}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </Magnetic>
                  )}

                  {project.githubUrl && (
                    <Magnetic strength={0.2}>
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-hegarty text-xs sm:text-sm bg-white dark:bg-[#0d1930] hover:bg-[#2563eb] hover:dark:bg-[#3b82f6] text-[#1e3a5f] dark:text-[#d9ecff] hover:text-white border border-[#cfe2f5] dark:border-[#1e355c] px-3.5 py-2 rounded-full transition-all duration-200 cursor-pointer active:scale-95 shadow-2xs focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#00d9ff]"
                        title="GitHub Repository"
                      >
                        <GitBranch className="w-3.5 h-3.5" />
                        <span>github</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </Magnetic>
                  )}
                </div>
              </div>

              {/* Right Column: Visual Mockup Viewport */}
              <div className="w-full lg:col-span-6 flex items-center justify-center relative group/imageArea">
                <TiltCard maxTilt={3} scale={1.01} className="w-full">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectProject(project.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectProject(project.id);
                      }
                    }}
                    aria-label={`${t.works.viewCaseStudy}: ${project.title}`}
                    className="group/window relative w-full block text-left cursor-pointer rounded-2xl bg-white dark:bg-[#091224] border border-[#cfe2f5] dark:border-[#1e3358] shadow-[0_10px_30px_rgba(14,165,233,0.08)] hover:shadow-[0_20px_45px_rgba(0,217,255,0.16)] dark:hover:shadow-[0_20px_45px_rgba(0,0,0,0.5)] hover:border-[#0ea5e9]/45 dark:hover:border-[#38bdf8]/45 overflow-hidden transition-all duration-300 focus:outline-hidden focus-visible:ring-4 focus-visible:ring-[#00d9ff]"
                  >
                    {/* Clean Minimalist Window Titlebar */}
                    <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#f7fbff] dark:bg-[#070e1d] border-b border-[#e3eef9] dark:border-[#152540] select-none transition-colors">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]/70" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#00d9ff]/70" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#2dd4bf]/70" />
                      </div>

                      {project.demoUrl ? (
                        <span className="text-[10px] font-mono text-[#647fa3] dark:text-[#7e9bc2] truncate max-w-[200px] sm:max-w-[260px]">
                          {project.demoUrl.replace(/^https?:\/\//, '')}
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-[#647fa3] dark:text-[#7e9bc2]">
                          {project.id === 'chaotic-image-encryption' ? 'chaotic_crypto_system.exe' : project.id}
                        </span>
                      )}

                      <div className="flex items-center gap-1 text-[10px] font-space text-[#577399] dark:text-[#8fb0d8] group-hover/window:text-[#0284c7] dark:group-hover/window:text-[#38bdf8] transition-colors">
                        <span>Inspect</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    {/* Viewport Content */}
                    <div className="relative w-full">
                      <ProjectMockup projectId={project.id} />
                      {project.id === 'adaptive-learning-insight' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setLightboxProjectId('adaptive-learning-insight');
                            setLightboxIndex(0);
                          }}
                          aria-label={language === 'id' ? 'Perbesar gambar proyek' : 'Zoom project screenshot'}
                          className="absolute bottom-2.5 left-2.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 hover:bg-[#0284c7] sm:backdrop-blur-md border border-white/15 text-[10px] font-mono text-white shadow-sm transition-colors cursor-pointer"
                        >
                          <ZoomIn className="w-3 h-3" />
                          <span>{language === 'id' ? 'Perbesar' : 'Zoom'}</span>
                        </button>
                      )}
                    </div>

                    {/* Crypto Project Hover Overlay: TRIGGERS ONLY WHEN HOVERING THIS IMAGE WINDOW! */}
                    {project.id === 'chaotic-image-encryption' && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute inset-0 z-20 bg-[#f4f9ff]/96 dark:bg-[#050914]/96 sm:backdrop-blur-md p-3 sm:p-3.5 flex flex-col justify-between opacity-0 pointer-events-none group-hover/imageArea:opacity-100 group-hover/imageArea:pointer-events-auto transition-opacity duration-250 select-none overflow-hidden"
                      >
                        {/* Header: Desktop App Context */}
                        <div className="flex items-center justify-between pb-2 border-b border-[#cfe2f5] dark:border-[#182b4a] text-xs">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#00d9ff] animate-pulse" />
                            <span className="font-hegarty text-xs text-[#0c192c] dark:text-[#f0f7ff]">
                              {language === 'id' ? 'Alur Aplikasi Windows (.exe)' : 'Windows App Flow (.exe)'}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-[#0284c7] dark:text-[#38bdf8] font-medium">
                            {language === 'id' ? 'Klik gambar untuk zoom ↗' : 'Click image to zoom ↗'}
                          </span>
                        </div>

                        {/* 3 Images Stacked Vertically Downwards - Fits Without Scrolling */}
                        <div className="flex-1 flex flex-col justify-between gap-1.5 py-1.5">
                          {cryptoScreenshots.map((screen, sIdx) => (
                            <button
                              key={screen.src}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setLightboxProjectId('chaotic-image-encryption');
                                setLightboxIndex(sIdx);
                              }}
                              className="group/item w-full flex items-center gap-2.5 p-1.5 rounded-xl bg-[#eaf4ff] dark:bg-[#0a1324] hover:bg-white dark:hover:bg-[#11203a] border border-[#cfe2f5] dark:border-[#1c3052] hover:border-[#0ea5e9] dark:hover:border-[#38bdf8] transition-all duration-150 cursor-pointer text-left shadow-2xs hover:shadow-xs"
                              title={language === 'id' ? 'Klik untuk melihat screenshot layar penuh' : 'Click to view full screenshot'}
                            >
                              {/* Thumbnail preview */}
                              <div className="relative w-20 sm:w-24 aspect-[16/10] shrink-0 rounded-lg overflow-hidden bg-black border border-[#0ea5e9]/25">
                                <img
                                  src={screen.src}
                                  alt={screen.alt}
                                  className="w-full h-full object-cover group-hover/item:scale-105 transition-transform duration-200"
                                  loading="lazy"
                                />
                                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/item:opacity-100 transition-opacity flex items-center justify-center">
                                  <ZoomIn className="w-3.5 h-3.5 text-white drop-shadow" />
                                </div>
                              </div>

                              {/* Label & Context */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[9.5px] font-mono font-bold text-[#0284c7] dark:text-[#38bdf8] uppercase tracking-wider">
                                    0{sIdx + 1}
                                  </span>
                                  <span className="font-hegarty text-xs text-[#0c192c] dark:text-[#f0f7ff] truncate">
                                    {sIdx === 0
                                      ? (language === 'id' ? 'Halaman Utama' : 'Main Menu')
                                      : sIdx === 1
                                        ? (language === 'id' ? 'Modul Enkripsi Citra' : 'Image Encryption')
                                        : (language === 'id' ? 'Modul Dekripsi Citra' : 'Image Decryption')}
                                  </span>
                                </div>
                                <p className="text-[9.5px] font-space text-[#577399] dark:text-[#8fb0d8] truncate m-0 leading-tight">
                                  {sIdx === 0
                                    ? (language === 'id' ? 'Menu GUI & inisialisasi chaos' : 'GUI menu & chaos setup')
                                    : sIdx === 1
                                      ? (language === 'id' ? 'Enkripsi citra medis (18 ms)' : 'Medical image encryption (18 ms)')
                                      : (language === 'id' ? 'Restorasi lossless 100%' : '100% lossless restoration')}
                                </p>
                              </div>

                              <span className="text-xs text-[#647fa3] group-hover/item:text-[#0284c7] dark:group-hover/item:text-[#38bdf8] group-hover/item:translate-x-0.5 transition-all pr-1">
                                ↗
                              </span>
                            </button>
                          ))}
                        </div>

                        {/* Bottom Footer hint */}
                        <div className="flex items-center justify-between pt-1 border-t border-[#cfe2f5] dark:border-[#182b4a] text-[9.5px] font-mono text-[#577399] dark:text-[#7e9bc2]">
                          <span>Tkinter GUI · Standalone .exe</span>
                          <span className="text-[#0284c7] dark:text-[#38bdf8]">3 / 3 Screens</span>
                        </div>
                      </div>
                    )}
                  </div>
                </TiltCard>
              </div>
            </div>
          </article>
        </RevealOnScroll>
      ))}

      {/* Fullscreen Screenshot Lightbox */}
      <ImageLightbox
        isOpen={Boolean(lightboxProjectId)}
        currentIndex={lightboxIndex}
        images={activeLightboxImages}
        onClose={() => setLightboxProjectId(null)}
        onNavigate={(newIdx) => setLightboxIndex(newIdx)}
        onViewCaseStudy={() => {
          if (lightboxProjectId) onSelectProject(lightboxProjectId);
        }}
        caseStudyLabel={t.works.viewCaseStudy}
        hintLabel={
          language === 'id'
            ? 'Gunakan tombol panah ← → untuk navigasi · Esc untuk menutup'
            : 'Use arrow keys ← → to navigate · Esc to close'
        }
      />
    </motion.div>
  );
};
