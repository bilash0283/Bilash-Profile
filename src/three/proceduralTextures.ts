import * as THREE from 'three';
import type { PortfolioProject } from '../data/portfolio';

function configureColorTexture(tex: THREE.CanvasTexture, maxAnisotropy: number): THREE.CanvasTexture {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft radial contact shadow plane texture (alpha gradient).
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.36)');
  grad.addColorStop(0.8, 'rgba(0, 0, 0, 0.08)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Architectural precision studio floor grid & radial markings.
 */
export function createStudioFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0a0f1a';
  ctx.fillRect(0, 0, size, size);

  // Subtle brushed radial vignette
  const vignette = ctx.createRadialGradient(size / 2, size / 2, 60, size / 2, size / 2, size * 0.5);
  vignette.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
  vignette.addColorStop(0.55, 'rgba(15, 23, 42, 0.03)');
  vignette.addColorStop(1, 'rgba(5, 8, 15, 0.92)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, size, size);

  // Fine architectural grid
  const step = size / 16;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Concentric calibration rings
  const cx = size / 2;
  const cy = size / 2;
  const radii = [120, 220, 340, 445];
  radii.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = idx === 2 ? 'rgba(56, 189, 248, 0.22)' : 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = idx === 2 ? 2 : 1;
    ctx.stroke();
  });

  // Degree tick marks on outer ring
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  for (let a = 0; a < 72; a++) {
    const angle = (a / 72) * Math.PI * 2;
    const inner = a % 6 === 0 ? 430 : 438;
    const outer = 445;
    ctx.lineWidth = a % 6 === 0 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.stroke();
  }

  return configureColorTexture(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/**
 * Brushed metal linear roughness/bump map (stays in linear NoColorSpace).
 */
export function createBrushedMetalBumpTexture(): THREE.CanvasTexture {
  const width = 256;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, width, height);

  for (let y = 0; y < height; y++) {
    const shade = 115 + Math.floor(Math.sin(y * 0.7) * 12 + (Math.random() - 0.5) * 26);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, width, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Ultrawide developer monitor screen showing responsive web architecture & code.
 */
export function createUltrawideCodeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 440;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Background IDE window
  ctx.fillStyle = '#090e1a';
  ctx.fillRect(0, 0, w, h);

  // Top IDE bar
  ctx.fillStyle = '#11192c';
  ctx.fillRect(0, 0, w, 34);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('bilash.dev — studio-workspace.tsx', 24, 22);

  // Left sidebar explorer
  ctx.fillStyle = '#0d1424';
  ctx.fillRect(0, 34, 170, h - 34);
  const files = ['src/', '  three/StudioScene.ts', '  three/Workstation.ts', '  data/portfolio.ts', '  components/Dock.tsx', '  App.tsx'];
  ctx.font = '13px monospace';
  files.forEach((f, idx) => {
    ctx.fillStyle = idx === 1 ? '#38bdf8' : '#64748b';
    ctx.fillText(f, 16, 68 + idx * 26);
  });

  // Code pane
  const codeLines: Array<[string, string]> = [
    ['export const', 'portfolioSites = ['],
    ['  01.', 'ci-gsc.com · Global Advisory'],
    ['  02.', 'bishwas.org · Community Impact'],
    ['  03.', 'contactsint.com · Enterprise'],
    ['  04.', 'admission-portal.com · EdTech'],
    ['  05.', 'myrent.contactsint.com · PropTech'],
    ['];', ''],
    ['function', 'initStudioRenderer(canvas) {'],
    ['  renderer.', 'toneMapping = ACESFilmic;'],
    ['  scene.', 'environment = RoomEnvironment;'],
    ['  return', 'dampedCameraLoop(60);'],
    ['}', ''],
  ];

  ctx.font = '14px monospace';
  codeLines.forEach(([kw, rest], idx) => {
    const y = 70 + idx * 28;
    ctx.fillStyle = '#475569';
    ctx.fillText(String(idx + 1).padStart(2, '0'), 190, y);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText(kw, 224, y);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(rest, 224 + ctx.measureText(kw + ' ').width, y);
  });

  // Right live responsive preview panel
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 2;
  ctx.fillRect(670, 56, 326, 356);
  ctx.strokeRect(670, 56, 326, 356);

  // Preview header inside IDE
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(686, 72, 294, 48);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Responsive 3D Preview', 702, 102);

  // Mini cards inside preview
  const colors = ['#38bdf8', '#34d399', '#f59e0b'];
  colors.forEach((col, i) => {
    const cy = 138 + i * 86;
    ctx.fillStyle = '#162033';
    ctx.fillRect(686, cy, 294, 72);
    ctx.fillStyle = col;
    ctx.fillRect(686, cy, 6, 72);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(['CI-GSC Platform', 'ContactsInt Hub', 'MyRent Web App'][i], 706, cy + 28);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px monospace';
    ctx.fillText(['60fps WebGL', 'Mobile First', 'Live Production'][i], 706, cy + 52);
  });

  return configureColorTexture(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/**
 * Secondary vertical portrait monitor screen showing system metrics & mobile preview.
 */
export function createVerticalMonitorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 400;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#080d18';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#131d33';
  ctx.fillRect(0, 0, w, 46);
  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('MOBILE VIEWPORT · 390x844', 24, 29);

  // Phone frame simulation
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 74, 304, 524);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(51, 77, 298, 518);

  // Hero inside phone
  const grad = ctx.createLinearGradient(51, 77, 349, 250);
  grad.addColorStop(0, '#0c2340');
  grad.addColorStop(1, '#101829');
  ctx.fillStyle = grad;
  ctx.fillRect(51, 77, 298, 170);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Bilash Portfolio', 74, 134);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px sans-serif';
  ctx.fillText('Full-Stack & 3D Web', 74, 162);

  // Accent bar
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(74, 186, 118, 32);
  ctx.fillStyle = '#08101c';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('View Projects', 90, 207);

  // Stack items
  const labels = ['ci-gsc.com', 'bishwas.org', 'contactsint.com', 'admission-portal.com', 'myrent.contactsint.com'];
  labels.forEach((lbl, idx) => {
    const y = 270 + idx * 60;
    ctx.fillStyle = '#172238';
    ctx.fillRect(70, y, 260, 46);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(70, y, 4, 46);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '14px monospace';
    ctx.fillText(lbl, 88, y + 28);
  });

  return configureColorTexture(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/**
 * Custom UI showcase screen texture for each of Bilash's 5 live website monoliths.
 */
export function createProjectScreenTexture(
  project: PortfolioProject,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = 640;
  const h = 860;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const { previewTheme } = project;

  // Gradient background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, previewTheme.bgTop);
  bg.addColorStop(1, previewTheme.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Browser chrome header
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fillRect(0, 0, w, 64);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(0, 63, w, 1);

  // Window controls + URL bar
  ['#f87171', '#fbbf24', '#34d399'].forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(34 + i * 20, 32, 6, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(114, 16, 486, 32);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '15px monospace';
  ctx.fillText(`https://${project.domain}`, 132, 37);

  // Project Index & Category
  ctx.fillStyle = previewTheme.accent;
  ctx.font = 'bold 18px monospace';
  ctx.fillText(`${project.indexLabel} / ${project.categoryLabel}`, 44, 122);

  // Big Project Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText(project.title, 44, 182);

  // Headline & subline
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '22px sans-serif';
  ctx.fillText(previewTheme.headline, 44, 224);

  // Main UI Hero Mockup Block
  ctx.fillStyle = previewTheme.cardBg;
  ctx.fillRect(44, 266, w - 88, 250);
  ctx.strokeStyle = previewTheme.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 266, w - 88, 250);

  // Decorative architectural UI grid inside hero block
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(72, 294, 220, 26);
  ctx.fillRect(72, 336, 390, 18);
  ctx.fillRect(72, 366, 340, 18);

  // Accent CTA preview inside hero block
  ctx.fillStyle = previewTheme.accent;
  ctx.fillRect(72, 424, 190, 48);
  ctx.fillStyle = '#060a12';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('OPEN LIVE SITE', 94, 454);

  // 3 Metric / Highlight Blocks
  const cardW = (w - 88 - 28) / 3;
  previewTheme.metrics.forEach((metric, idx) => {
    const x = 44 + idx * (cardW + 14);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(x, 548, cardW, 114);
    ctx.fillStyle = previewTheme.accent;
    ctx.fillRect(x, 548, cardW, 4);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(metric, x + 16, 608);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.fillText('VERIFIED', x + 16, 636);
  });

  // Stack strip at bottom
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(44, 704, w - 88, 1);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '16px monospace';
  ctx.fillText(project.stack.join(' · '), 44, 750);

  ctx.fillStyle = previewTheme.accent;
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Tap to inspect project details →', 44, 804);

  return configureColorTexture(new THREE.CanvasTexture(canvas), maxAnisotropy);
}
