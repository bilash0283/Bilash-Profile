import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Globe, Layers } from 'lucide-react';
import {
  DEVELOPER_PROFILE,
  PORTFOLIO_PROJECTS,
  SOCIAL_LINKS,
  type CameraPresetId,
  type LightingMoodId,
  type PortfolioProject,
} from './data/portfolio';
import { StudioScene, type HoverPayload } from './three/StudioScene';
import { TopBar, type DrawerTab } from './components/TopBar';
import { BottomControlDock } from './components/BottomControlDock';
import { ProjectModal } from './components/ProjectModal';
import { PortfolioDrawer } from './components/PortfolioDrawer';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<StudioScene | null>(null);

  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [activeCamera, setActiveCamera] = useState<CameraPresetId>('overview');
  const [activeMood, setActiveMood] = useState<LightingMoodId>('cobalt');
  const [explodeValue, setExplodeValue] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);

  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [hoveredPayload, setHoveredPayload] = useState<HoverPayload>({
    project: null,
    x: 0,
    y: 0,
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('projects');

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const studio = new StudioScene(container, {
      onSelectProject: (project) => {
        setSelectedProject(project);
        setDrawerOpen(false);
      },
      onHoverProject: (payload) => {
        setHoveredPayload(payload);
      },
      onWebGLUnavailable: () => {
        setWebglUnavailable(true);
      },
    });
    sceneRef.current = studio;

    return () => {
      studio.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (drawerOpen) {
          setDrawerOpen(false);
        } else if (selectedProject) {
          setSelectedProject(null);
          sceneRef.current?.setCameraPreset('overview');
          setActiveCamera('overview');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen, selectedProject]);

  const handleSelectCamera = useCallback((presetId: CameraPresetId) => {
    setActiveCamera(presetId);
    setSelectedProject(null);
    sceneRef.current?.setCameraPreset(presetId);
  }, []);

  const handleFocusProject = useCallback((projectId: string) => {
    const proj = PORTFOLIO_PROJECTS.find((p) => p.id === projectId) || null;
    setSelectedProject(proj);
    setDrawerOpen(false);
    sceneRef.current?.focusProject(projectId);
  }, []);

  const handleSelectMood = useCallback((moodId: LightingMoodId) => {
    setActiveMood(moodId);
    sceneRef.current?.setLightingMood(moodId);
  }, []);

  const handleChangeExplode = useCallback((val: number) => {
    setExplodeValue(val);
    sceneRef.current?.setExplodeProgress(val);
  }, []);

  const handleToggleAutoRotate = useCallback(() => {
    setAutoRotate((prev) => {
      const next = !prev;
      sceneRef.current?.setAutoRotate(next);
      return next;
    });
  }, []);

  const handleOpenDrawer = useCallback((tab: DrawerTab) => {
    setDrawerTab(tab);
    setDrawerOpen(true);
    setSelectedProject(null);
  }, []);

  const handleSelectStage = useCallback(() => {
    setDrawerOpen(false);
    setSelectedProject(null);
    setActiveCamera('overview');
    sceneRef.current?.setCameraPreset('overview');
  }, []);

  const activeSection = drawerOpen ? drawerTab : 'stage';

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#070b14] text-slate-100 select-none">
      {/* Isolated WebGL Mount Container */}
      <div
        ref={canvasMountRef}
        aria-label="Interactive 3D developer studio and project showcase"
        className="fixed inset-0 z-0"
      />

      {/* Graceful Static Fallback if WebGL2 is unavailable */}
      {webglUnavailable && (
        <div className="fixed inset-0 z-10 overflow-y-auto pt-20 pb-12 px-4 sm:px-8 bg-[#070b14]">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="rounded-2xl bg-[#0d1424] border border-white/10 p-6 sm:p-8">
              <p className="text-xs font-mono-tech text-sky-400">
                {DEVELOPER_PROFILE.handle} · {DEVELOPER_PROFILE.title}
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold text-white text-balance">
                {DEVELOPER_PROFILE.headline}
              </h1>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                {DEVELOPER_PROFILE.bio}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PORTFOLIO_PROJECTS.map((proj) => (
                <a
                  key={proj.id}
                  href={proj.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-[#0d1424] border border-white/10 hover:border-sky-400/50 p-5 transition-colors flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-mono-tech text-slate-400">
                      {proj.indexLabel} · {proj.categoryLabel}
                    </div>
                    <h2 className="mt-1 font-display text-lg font-bold text-white">
                      {proj.title}
                    </h2>
                    <p className="mt-1.5 text-xs text-slate-300">{proj.summary}</p>
                  </div>
                  <div className="text-xs font-mono-tech text-sky-400 flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5" />
                    <span>{proj.domain}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 ml-auto" />
                  </div>
                </a>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-[#0d1424] border border-white/10 hover:border-white/30 p-4 text-sm font-medium text-white flex items-center justify-between"
                >
                  <span>{s.platform}</span>
                  <ArrowUpRight className="w-4 h-4 text-sky-400" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Top Navigation Bar (3-Zone Contract) */}
      <TopBar
        activeSection={activeSection}
        onSelectStage={handleSelectStage}
        onOpenDrawer={handleOpenDrawer}
      />

      {/* Minimal Unobtrusive Top-Left Title Badge (Zero Center Occlusion) */}
      {!webglUnavailable && !selectedProject && !drawerOpen && (
        <div className="fixed top-18 left-4 sm:left-6 lg:left-10 z-10 max-w-xs sm:max-w-sm pointer-events-none">
          <div className="inline-block pointer-events-auto">
            <h1 className="font-display text-lg sm:text-2xl font-bold tracking-tight text-white leading-tight text-balance">
              Web Application Developer
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-snug">
              I am a web developer currently working with Contacts International, with about Two year of experience
            </p>
            <div className="mt-2.5 flex items-center gap-4 text-xs font-medium">
              <button
                type="button"
                onClick={() => handleOpenDrawer('projects')}
                className="text-sky-400 hover:text-sky-300 transition-colors inline-flex items-center gap-1 py-1"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>All 5 Websites</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenDrawer('connect')}
                className="text-slate-300 hover:text-white transition-colors inline-flex items-center gap-1 py-1"
              >
                <span>6 Social Links</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Hover Tooltip over 3D Monoliths */}
      {hoveredPayload.project && !selectedProject && !drawerOpen && (
        <div
          className="hidden md:flex fixed z-20 pointer-events-none px-3 py-2 rounded-lg bg-[#090e1a]/95 border border-white/15 shadow-xl items-center gap-2.5"
          style={{
            left: Math.min(hoveredPayload.x + 14, window.innerWidth - 220),
            top: Math.max(hoveredPayload.y - 46, 68),
          }}
        >
          <span
            className="w-2.5 h-2.5 rounded-xs shrink-0"
            style={{ backgroundColor: hoveredPayload.project.accentHex }}
          />
          <div>
            <div className="text-xs font-semibold text-white leading-tight">
              {hoveredPayload.project.title}
            </div>
            <div className="font-mono-tech text-[11px] text-sky-400 leading-tight">
              {hoveredPayload.project.domain}
            </div>
          </div>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock */}
      {!webglUnavailable && !drawerOpen && (
        <BottomControlDock
          collapsed={dockCollapsed}
          onToggleCollapse={() => setDockCollapsed((p) => !p)}
          activeCamera={activeCamera}
          onSelectCamera={handleSelectCamera}
          activeProjectId={selectedProject?.id ?? null}
          onFocusProject={handleFocusProject}
          activeMood={activeMood}
          onSelectMood={handleSelectMood}
          explodeValue={explodeValue}
          onChangeExplode={handleChangeExplode}
          autoRotate={autoRotate}
          onToggleAutoRotate={handleToggleAutoRotate}
        />
      )}

      {/* Selected 3D Website Monolith Detail Sheet / Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => {
          setSelectedProject(null);
          handleSelectCamera('overview');
        }}
        onResetCamera={() => {
          setSelectedProject(null);
          handleSelectCamera('overview');
        }}
      />

      {/* Full-Featured Slide-Over Drawer for All 5 Websites, Capabilities & 6 Social Links */}
      <PortfolioDrawer
        open={drawerOpen}
        activeTab={drawerTab}
        onChangeTab={setDrawerTab}
        onClose={() => setDrawerOpen(false)}
        onInspectIn3D={(project) => {
          handleFocusProject(project.id);
        }}
      />
    </div>
  );
}
