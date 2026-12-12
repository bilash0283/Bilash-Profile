import { ArrowUpRight, CheckCircle2, Globe, X } from 'lucide-react';
import type { PortfolioProject } from '../data/portfolio';

interface ProjectModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
  onResetCamera: () => void;
}

export function ProjectModal({ project, onClose, onResetCamera }: ProjectModalProps) {
  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-x-0 bottom-0 sm:inset-auto sm:top-18 sm:right-6 z-40 sm:w-[420px] max-h-[82vh] bg-[#0b101d]/96 border border-white/15 sm:rounded-2xl rounded-t-2xl shadow-2xl flex flex-col overflow-hidden"
    >
      {/* Top accent line */}
      <div className="h-1 w-full shrink-0" style={{ backgroundColor: project.accentHex }} />

      {/* Header */}
      <div className="px-5 pt-4 pb-3 border-b border-white/10 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <span className="font-mono-tech text-slate-300">{project.indexLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{project.categoryLabel}</span>
          </div>
          <h2
            id="project-modal-title"
            className="mt-1 font-display text-xl font-bold text-white tracking-tight"
          >
            {project.title}
          </h2>
          <p className="mt-0.5 font-mono-tech text-xs text-sky-400 truncate">
            {project.domain}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="w-10 h-10 rounded-lg bg-white/6 hover:bg-white/12 text-slate-300 hover:text-white flex items-center justify-center transition-colors shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="p-5 overflow-y-auto custom-scrollbar space-y-4">
        {/* Stylized Domain Preview Header Card */}
        <div
          className="rounded-xl p-4 border border-white/10"
          style={{
            background: `linear-gradient(155deg, ${project.previewTheme.bgTop}, ${project.previewTheme.bgBottom})`,
          }}
        >
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tech text-slate-300 pb-2.5 border-b border-white/10">
            <span className="inline-flex items-center gap-1.5 truncate">
              <Globe className="w-3.5 h-3.5 shrink-0" style={{ color: project.accentHex }} />
              {project.url}
            </span>
            <span className="text-slate-400 shrink-0">{project.year}</span>
          </div>

          <p className="mt-3 text-sm font-semibold text-white">
            {project.previewTheme.headline}
          </p>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {project.previewTheme.metrics.map((metric) => (
              <div
                key={metric}
                className="rounded-lg px-2.5 py-2 bg-black/30 border border-white/8 text-[11px] font-medium text-slate-200 text-center truncate"
              >
                {metric}
              </div>
            ))}
          </div>
        </div>

        <p className="text-sm leading-relaxed text-slate-300">{project.summary}</p>

        {/* Key Deliverables */}
        <div>
          <h3 className="text-xs font-semibold text-slate-200 mb-2">
            Engineering Highlights
          </h3>
          <ul className="space-y-2">
            {project.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                <CheckCircle2
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: project.accentHex }}
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Clean Unboxed Stack Metadata */}
        <div className="pt-3 border-t border-white/10 text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-slate-200 font-medium">{project.role}</span>
          <span aria-hidden="true">·</span>
          <span>{project.stack.join(' · ')}</span>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-white/10 bg-[#080c16] flex items-center gap-2.5">
        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 min-h-[44px] px-4 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <span>Visit Live Website</span>
          <ArrowUpRight className="w-4 h-4" />
        </a>
        <button
          type="button"
          onClick={onResetCamera}
          className="min-h-[44px] px-4 rounded-lg bg-white/8 hover:bg-white/14 text-slate-200 text-sm font-medium transition-colors"
        >
          Overview
        </button>
      </div>
    </div>
  );
}
