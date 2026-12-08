import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Compass,
  Copy,
  ExternalLink,
  FolderKanban,
  Languages,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/useLanguage';
import { useTheme } from '../context/useTheme';

export type PortfolioSectionTarget = 'heatmap' | 'works' | 'experience' | 'education' | 'tech';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProject: (projectId: string) => void;
  onNavigateSection: (target: PortfolioSectionTarget) => void;
}

interface CommandItem {
  id: string;
  group: 'projects' | 'navigation' | 'actions';
  label: string;
  subtitle?: string;
  icon: React.ReactNode;
  run: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onSelectProject,
  onNavigateSection,
}) => {
  const { t, projects, profile, toggleLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  const items = useMemo<CommandItem[]>(() => {
    const projectItems: CommandItem[] = projects.map((project) => ({
      id: `project-${project.id}`,
      group: 'projects',
      label: project.title,
      subtitle: project.categoryLabel,
      icon: <FolderKanban className="w-4 h-4 text-[#0284c7] dark:text-[#38bdf8]" />,
      run: () => {
        onSelectProject(project.id);
        onClose();
      },
    }));

    const navigationItems: CommandItem[] = [
      {
        id: 'nav-works',
        group: 'navigation',
        label: t.commandPalette.navWorks,
        icon: <Compass className="w-4 h-4 text-[#0d9488] dark:text-[#2dd4bf]" />,
        run: () => {
          onNavigateSection('works');
          onClose();
        },
      },
      {
        id: 'nav-experience',
        group: 'navigation',
        label: t.commandPalette.navExperience,
        icon: <Compass className="w-4 h-4 text-[#0d9488] dark:text-[#2dd4bf]" />,
        run: () => {
          onNavigateSection('experience');
          onClose();
        },
      },
      {
        id: 'nav-education',
        group: 'navigation',
        label: t.commandPalette.navEducation,
        icon: <Compass className="w-4 h-4 text-[#0d9488] dark:text-[#2dd4bf]" />,
        run: () => {
          onNavigateSection('education');
          onClose();
        },
      },
      {
        id: 'nav-heatmap',
        group: 'navigation',
        label: t.commandPalette.navHeatmap,
        icon: <Compass className="w-4 h-4 text-[#0d9488] dark:text-[#2dd4bf]" />,
        run: () => {
          onNavigateSection('heatmap');
          onClose();
        },
      },
      {
        id: 'nav-tech',
        group: 'navigation',
        label: t.commandPalette.navTechStack,
        icon: <Compass className="w-4 h-4 text-[#0d9488] dark:text-[#2dd4bf]" />,
        run: () => {
          onNavigateSection('tech');
          onClose();
        },
      },
    ];

    const actionItems: CommandItem[] = [
      {
        id: 'action-theme',
        group: 'actions',
        label: t.commandPalette.actionToggleTheme,
        icon:
          theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-[#2563eb]" />
          ),
        run: () => {
          toggleTheme();
          onClose();
        },
      },
      {
        id: 'action-lang',
        group: 'actions',
        label: t.commandPalette.actionSwitchLang,
        icon: <Languages className="w-4 h-4 text-[#2563eb] dark:text-[#38bdf8]" />,
        run: () => {
          toggleLanguage();
          onClose();
        },
      },
      {
        id: 'action-copy-email',
        group: 'actions',
        label: copiedEmail ? t.bento.location.copied : t.commandPalette.actionCopyEmail,
        icon: copiedEmail ? (
          <Check className="w-4 h-4 text-emerald-500" />
        ) : (
          <Copy className="w-4 h-4 text-[#577399] dark:text-[#8fb0d8]" />
        ),
        run: () => {
          if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
            void navigator.clipboard.writeText(profile.email);
          }
          setCopiedEmail(true);
          window.setTimeout(() => setCopiedEmail(false), 1600);
        },
      },
      {
        id: 'action-github',
        group: 'actions',
        label: t.commandPalette.actionGithub,
        icon: <ExternalLink className="w-4 h-4 text-[#577399] dark:text-[#8fb0d8]" />,
        run: () => {
          window.open(profile.githubUrl, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'action-linkedin',
        group: 'actions',
        label: t.commandPalette.actionLinkedin,
        icon: <ExternalLink className="w-4 h-4 text-[#577399] dark:text-[#8fb0d8]" />,
        run: () => {
          window.open(profile.linkedinUrl, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
    ];

    return [...projectItems, ...navigationItems, ...actionItems];
  }, [
    projects,
    t,
    theme,
    copiedEmail,
    profile,
    onSelectProject,
    onNavigateSection,
    onClose,
    toggleTheme,
    toggleLanguage,
  ]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q))
    );
  }, [items, query]);

  const safeActiveIndex = filteredItems.length === 0 ? 0 : Math.min(activeIndex, filteredItems.length - 1);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filteredItems.length === 0 ? 0 : (prev + 1) % filteredItems.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredItems.length === 0
            ? 0
            : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      } else if (e.key === 'Enter' && filteredItems[safeActiveIndex]) {
        e.preventDefault();
        filteredItems[safeActiveIndex].run();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredItems, safeActiveIndex, onClose]);

  if (!isOpen) return null;

  const groups: { key: CommandItem['group']; label: string }[] = [
    { key: 'projects', label: t.commandPalette.groupProjects },
    { key: 'navigation', label: t.commandPalette.groupNavigation },
    { key: 'actions', label: t.commandPalette.groupActions },
  ];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4 bg-[#050914]/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.commandPalette.ariaLabel}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#0b1528] border border-[#cfe2f5] dark:border-[#1c3257] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#e5f0fb] dark:border-[#172846]">
          <Search className="w-4 h-4 text-[#577399] dark:text-[#8fb0d8] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder={t.commandPalette.searchPlaceholder}
            className="w-full bg-transparent text-sm font-dm-sans text-[#0c192c] dark:text-[#f0f7ff] placeholder:text-[#7a96ba] dark:placeholder:text-[#5d7ca6] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.commandPalette.escHint}
            className="p-1 rounded-lg text-[#577399] hover:text-[#0c192c] dark:text-[#8fb0d8] dark:hover:text-white hover:bg-[#eaf4ff] dark:hover:bg-[#13223d] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[56vh] overflow-y-auto p-2 space-y-3">
          {filteredItems.length === 0 ? (
            <p className="py-8 text-center text-sm font-dm-sans text-[#577399] dark:text-[#8fb0d8]">
              {t.commandPalette.noResults}
            </p>
          ) : (
            groups.map((group) => {
              const groupItems = filteredItems.filter((item) => item.group === group.key);
              if (groupItems.length === 0) return null;

              return (
                <div key={group.key} className="space-y-1">
                  <div className="px-2.5 pt-1 font-space text-[10px] font-bold uppercase tracking-wider text-[#6c87ab] dark:text-[#6f8fb8]">
                    {group.label}
                  </div>
                  {groupItems.map((item) => {
                    const globalIdx = filteredItems.findIndex((x) => x.id === item.id);
                    const isActive = globalIdx === safeActiveIndex;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(globalIdx)}
                        onClick={item.run}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#eaf4ff] dark:bg-[#132340] text-[#0c192c] dark:text-[#f0f7ff]'
                            : 'text-[#314866] dark:text-[#bfd6f2] hover:bg-[#f4f9ff] dark:hover:bg-[#0f1c33]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="shrink-0">{item.icon}</span>
                          <div className="min-w-0">
                            <div className="font-dm-sans text-sm font-medium truncate">
                              {item.label}
                            </div>
                            {item.subtitle && (
                              <div className="font-space text-[10px] uppercase tracking-wider text-[#6c87ab] dark:text-[#7896bd] truncate">
                                {item.subtitle}
                              </div>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-2 border-t border-[#e5f0fb] dark:border-[#172846] bg-[#f8fbff] dark:bg-[#081020] font-space text-[11px] text-[#6c87ab] dark:text-[#7896bd]">
          <span>↑↓ · Enter</span>
          <span>{t.commandPalette.escHint}</span>
        </div>
      </div>
    </div>
  );
};
