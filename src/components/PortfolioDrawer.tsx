import { useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Code2,
  Copy,
  Check,
  ExternalLink,
  Eye,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  Send,
  Share2,
  X,
  Youtube,
} from 'lucide-react';
import {
  CAPABILITIES,
  DEVELOPER_PROFILE,
  PORTFOLIO_PROJECTS,
  SOCIAL_LINKS,
  type PortfolioProject,
  type ProjectCategory,
} from '../data/portfolio';
import type { DrawerTab } from './TopBar';

interface PortfolioDrawerProps {
  open: boolean;
  activeTab: DrawerTab;
  onChangeTab: (tab: DrawerTab) => void;
  onClose: () => void;
  onInspectIn3D: (project: PortfolioProject) => void;
}

const CATEGORY_TABS: Array<{ id: ProjectCategory; label: string }> = [
  { id: 'all', label: 'All (5)' },
  { id: 'edtech', label: 'EdTech' },
  { id: 'enterprise', label: 'Enterprise' },
  { id: 'community', label: 'Community' },
  { id: 'proptech', label: 'PropTech' },
];

function getSocialIcon(id: string) {
  switch (id) {
    case 'github':
      return <Github className="w-5 h-5" />;
    case 'linkedin':
      return <Linkedin className="w-5 h-5" />;
    case 'instagram':
      return <Instagram className="w-5 h-5" />;
    case 'youtube-main':
    case 'youtube-bktech':
      return <Youtube className="w-5 h-5" />;
    case 'facebook':
      return <Share2 className="w-5 h-5" />;
    default:
      return <Globe className="w-5 h-5" />;
  }
}

export function PortfolioDrawer({
  open,
  activeTab,
  onChangeTab,
  onClose,
  onInspectIn3D,
}: PortfolioDrawerProps) {
  const [category, setCategory] = useState<ProjectCategory>('all');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [messageText, setMessageText] = useState('');
  const [formSent, setFormSent] = useState(false);

  if (!open) return null;

  const filteredProjects =
    category === 'all'
      ? PORTFOLIO_PROJECTS
      : PORTFOLIO_PROJECTS.filter((p) => p.category === category);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(DEVELOPER_PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !messageText.trim()) return;

    const subject = encodeURIComponent(`Web Project Inquiry from ${senderName.trim()}`);
    const body = encodeURIComponent(
      `Name: ${senderName.trim()}\nEmail: ${senderEmail.trim()}\n\n${messageText.trim()}`,
    );
    window.location.href = `mailto:${DEVELOPER_PROFILE.email}?subject=${subject}&body=${body}`;
    setFormSent(true);
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-black/65 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Bilash Portfolio Explorer"
    >
      {/* Click outside backdrop to dismiss */}
      <div className="flex-1" onClick={onClose} aria-hidden="true" />

      <aside className="w-full max-w-2xl h-full bg-[#090d18] border-l border-white/12 flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
              {DEVELOPER_PROFILE.fullName} — Web Developer Studio
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {DEVELOPER_PROFILE.title} · {DEVELOPER_PROFILE.location}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close portfolio drawer"
            className="w-11 h-11 rounded-lg bg-white/6 hover:bg-white/12 text-slate-200 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Tab Switcher */}
        <div className="px-5 sm:px-7 py-3 border-b border-white/10 bg-[#0b101d] flex items-center gap-1.5 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() => onChangeTab('projects')}
            className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'projects'
                ? 'bg-sky-400 text-slate-950'
                : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Live Websites (5)
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('capabilities')}
            className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'capabilities'
                ? 'bg-sky-400 text-slate-950'
                : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Capabilities & Stack
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('connect')}
            className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'connect'
                ? 'bg-sky-400 text-slate-950'
                : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Social Links (6) & Contact
          </button>
        </div>

        {/* Main Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 sm:p-7 space-y-6">
          {activeTab === 'projects' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    Production Web Platforms
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Inspect any project inside the 3D scene or launch the live website directly.
                  </p>
                </div>

                <div className="flex items-center gap-1 p-1 rounded-lg bg-white/5 border border-white/8 overflow-x-auto">
                  {CATEGORY_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCategory(tab.id)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        category === tab.id
                          ? 'bg-white/14 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {filteredProjects.map((project) => (
                  <article
                    key={project.id}
                    className="rounded-xl bg-[#0e1526] border border-white/10 p-5 hover:border-white/25 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs text-slate-400 flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-xs shrink-0"
                            style={{ backgroundColor: project.accentHex }}
                          />
                          <span className="font-mono-tech text-slate-300">
                            {project.indexLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{project.categoryLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.role}</span>
                        </div>
                        <h4 className="mt-1.5 font-display text-lg font-bold text-white">
                          {project.title}
                        </h4>
                        <p className="font-mono-tech text-xs text-sky-400 mt-0.5">
                          {project.url}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onInspectIn3D(project)}
                          className="min-h-[40px] px-3 rounded-lg bg-white/8 hover:bg-white/15 text-slate-100 text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5 text-sky-400" />
                          <span>View in 3D</span>
                        </button>
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[40px] px-3.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <span>Live Site</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>

                    <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                      {project.summary}
                    </p>

                    <div className="mt-3 pt-3 border-t border-white/8 text-xs text-slate-400 font-mono-tech">
                      {project.stack.join(' · ')}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          {activeTab === 'capabilities' && (
            <>
              <div className="rounded-xl bg-[#0e1526] border border-white/10 p-5 sm:p-6">
                <div className="flex items-center gap-2 text-xs text-sky-400 font-medium">
                  <Code2 className="w-4 h-4" />
                  <span>About Bilash ({DEVELOPER_PROFILE.handle})</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-white text-balance">
                  {DEVELOPER_PROFILE.headline}
                </h3>
                <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                  {DEVELOPER_PROFILE.bio}
                </p>

                <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-3 gap-4">
                  <div>
                    <div className="font-display text-2xl font-bold text-white tabular-nums">
                      5+
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">Live Web Platforms</div>
                  </div>
                  <div>
                    <div className="font-display text-2xl font-bold text-white tabular-nums">
                      100%
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">Mobile Responsive</div>
                  </div>
                  <div>
                    <div className="font-display text-2xl font-bold text-white tabular-nums">
                      60fps
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">3D WebGL Craft</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {CAPABILITIES.map((cap) => (
                  <div
                    key={cap.number}
                    className="rounded-xl bg-[#0e1526] border border-white/10 p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="font-mono-tech text-xs text-sky-400">
                        {cap.number}.
                      </div>
                      <h4 className="mt-1 font-display text-base font-bold text-white">
                        {cap.title}
                      </h4>
                      <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                        {cap.description}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/8 text-[11px] font-mono-tech text-slate-400">
                      {cap.deliverables.join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'connect' && (
            <>
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Social Channels & Developer Profiles
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Follow builds, code repositories, and tech content across all 6 channels.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {SOCIAL_LINKS.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-xl bg-[#0e1526] border border-white/10 hover:border-white/25 p-4 flex flex-col justify-between gap-3 transition-colors min-h-[112px]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-10 h-10 rounded-lg bg-white/6 flex items-center justify-center shrink-0"
                          style={{ color: social.accentHex }}
                        >
                          {getSocialIcon(social.id)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white truncate">
                            {social.platform}
                          </div>
                          <div className="font-mono-tech text-xs text-slate-400 truncate">
                            {social.handle}
                          </div>
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-sky-400 transition-colors shrink-0" />
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {social.description}
                    </p>
                  </a>
                ))}
              </div>

              {/* Direct Message & Email Copy */}
              <div className="rounded-xl bg-[#0e1526] border border-white/10 p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div>
                    <h4 className="font-display text-base font-bold text-white">
                      Start a Web Project
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Send a direct project brief or copy email address.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="min-h-[40px] px-3.5 rounded-lg bg-white/8 hover:bg-white/14 text-xs font-medium text-slate-100 inline-flex items-center gap-2 transition-colors self-start sm:self-auto"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied Email</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-sky-400" />
                        <span className="font-mono-tech">{DEVELOPER_PROFILE.email}</span>
                      </>
                    )}
                  </button>
                </div>

                {formSent ? (
                  <div className="rounded-lg bg-emerald-500/10 border border-emerald-400/25 p-4 text-sm text-emerald-200 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2">
                      <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                      Your email client was opened with your project brief.
                    </span>
                    <button
                      type="button"
                      onClick={() => setFormSent(false)}
                      className="text-xs font-semibold text-emerald-300 underline shrink-0"
                    >
                      Send Another
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Your Name
                        </label>
                        <input
                          type="text"
                          required
                          value={senderName}
                          onChange={(e) => setSenderName(e.target.value)}
                          placeholder="Alex Morgan"
                          className="w-full min-h-[44px] px-3.5 rounded-lg bg-[#070b14] border border-white/12 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          required
                          value={senderEmail}
                          onChange={(e) => setSenderEmail(e.target.value)}
                          placeholder="alex@company.com"
                          className="w-full min-h-[44px] px-3.5 rounded-lg bg-[#070b14] border border-white/12 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Project Details
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder="Tell me about the website, 3D experience, or web app you want to build..."
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#070b14] border border-white/12 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full min-h-[44px] px-5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      <span>Compose Project Message</span>
                    </button>
                  </form>
                )}
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
