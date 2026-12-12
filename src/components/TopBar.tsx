import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { DEVELOPER_PROFILE } from '../data/portfolio';

export type DrawerTab = 'projects' | 'capabilities' | 'connect';

interface TopBarProps {
  activeSection: 'stage' | DrawerTab;
  onSelectStage: () => void;
  onOpenDrawer: (tab: DrawerTab) => void;
}

export function TopBar({ activeSection, onSelectStage, onOpenDrawer }: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleStage = () => {
    setMobileMenuOpen(false);
    onSelectStage();
  };

  const handleTab = (tab: DrawerTab) => {
    setMobileMenuOpen(false);
    onOpenDrawer(tab);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-30 h-14 px-4 sm:px-6 lg:px-10 bg-[#070b14]/92 border-b border-white/10 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={handleStage}
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-sky-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded"
        >
          {DEVELOPER_PROFILE.brand}
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          <button
            type="button"
            onClick={handleStage}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b ${
              activeSection === 'stage'
                ? 'text-white border-sky-400'
                : 'border-transparent hover:text-white hover:border-white/30'
            }`}
          >
            3D Stage
          </button>
          <button
            type="button"
            onClick={() => handleTab('projects')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b ${
              activeSection === 'projects'
                ? 'text-white border-sky-400'
                : 'border-transparent hover:text-white hover:border-white/30'
            }`}
          >
            Websites
          </button>
          <button
            type="button"
            onClick={() => handleTab('capabilities')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b ${
              activeSection === 'capabilities'
                ? 'text-white border-sky-400'
                : 'border-transparent hover:text-white hover:border-white/30'
            }`}
          >
            Capabilities
          </button>
          <button
            type="button"
            onClick={() => handleTab('connect')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b ${
              activeSection === 'connect'
                ? 'text-white border-sky-400'
                : 'border-transparent hover:text-white hover:border-white/30'
            }`}
          >
            Socials
          </button>
        </nav>

        {/* Zone 3: Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleTab('connect')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            Get in Touch
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg bg-white/5 border border-white/10 text-slate-100 hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Sheet */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-14 z-30 md:hidden bg-[#090e1a]/98 border-b border-white/12 px-4 py-4 shadow-2xl">
          <nav className="flex flex-col gap-1.5" aria-label="Mobile Navigation">
            <button
              type="button"
              onClick={handleStage}
              className="w-full min-h-[44px] px-4 rounded-lg text-left text-sm font-medium text-slate-100 hover:bg-white/8 transition-colors flex items-center justify-between"
            >
              <span>3D Stage</span>
              <span className="text-xs text-slate-400">Interactive View</span>
            </button>
            <button
              type="button"
              onClick={() => handleTab('projects')}
              className="w-full min-h-[44px] px-4 rounded-lg text-left text-sm font-medium text-slate-100 hover:bg-white/8 transition-colors flex items-center justify-between"
            >
              <span>Websites</span>
              <span className="text-xs text-sky-400 tabular-nums">5 Live Sites</span>
            </button>
            <button
              type="button"
              onClick={() => handleTab('capabilities')}
              className="w-full min-h-[44px] px-4 rounded-lg text-left text-sm font-medium text-slate-100 hover:bg-white/8 transition-colors flex items-center justify-between"
            >
              <span>Capabilities</span>
              <span className="text-xs text-slate-400">Engineering</span>
            </button>
            <button
              type="button"
              onClick={() => handleTab('connect')}
              className="w-full min-h-[44px] px-4 rounded-lg text-left text-sm font-medium text-slate-100 hover:bg-white/8 transition-colors flex items-center justify-between"
            >
              <span>Socials & Contact</span>
              <span className="text-xs text-slate-400 tabular-nums">6 Channels</span>
            </button>
            <button
              type="button"
              onClick={() => handleTab('connect')}
              className="mt-2 w-full min-h-[44px] px-4 rounded-lg text-center text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 transition-colors"
            >
              Get in Touch
            </button>
          </nav>
        </div>
      )}
    </>
  );
}
