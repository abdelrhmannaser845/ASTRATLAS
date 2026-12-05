import { useEffect, useMemo, useRef, useState } from 'react';
import {
  azimuthToCompass,
  compute24HourPath,
  computeStarTrail,
  projectSkyPoint,
  projectStar,
} from '../astronomy/coordinates';
import type {
  DisplaySettings,
  HorizontalCoords,
  ObserverLocation,
  ProjectedStar,
} from '../astronomy/types';
import {
  canvasPointToHorizontal,
  clampPan,
  MIN_ZOOM,
  panToWorldPoint,
  screenToWorld,
  type ViewportTransform,
  worldToScreen,
  zoomAtPoint,
} from '../astronomy/viewport';
import { CONSTELLATIONS } from '../data/constellations';
import { STAR_BY_ID, STARS } from '../data/stars';

export interface SkyCanvasProps {
  date: Date;
  observer: ObserverLocation;
  settings: DisplaySettings;
  selectedStarId: string | null;
  viewport: ViewportTransform;
  followSelected: boolean;
  focusRequestToken: number;
  onSelectStar: (starId: string | null) => void;
  onChangeViewport: (next: ViewportTransform) => void;
  onChangeFollowSelected: (follow: boolean) => void;
  onCursorCoordsChange: (coords: HorizontalCoords | null) => void;
}

interface DustPoint {
  nx: number;
  ny: number;
  size: number;
  baseAlpha: number;
  phase: number;
  speed: number;
}

interface HoveredState {
  projected: ProjectedStar;
}

interface LabelBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface DragState {
  active: boolean;
  pointerId: number;
  startX: number;
  startY: number;
  startPanX: number;
  startPanY: number;
  moved: boolean;
}

const COMPASS_POINTS: { label: string; az: number; cardinal: boolean }[] = [
  { label: 'N', az: 0, cardinal: true },
  { label: 'NE', az: 45, cardinal: false },
  { label: 'E', az: 90, cardinal: true },
  { label: 'SE', az: 135, cardinal: false },
  { label: 'S', az: 180, cardinal: true },
  { label: 'SW', az: 225, cardinal: false },
  { label: 'W', az: 270, cardinal: true },
  { label: 'NW', az: 315, cardinal: false },
];

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function boxesOverlap(a: LabelBox, b: LabelBox): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function generateMicroDust(count: number): DustPoint[] {
  const pts: DustPoint[] = [];
  let seed = 421973;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    pts.push({
      nx: nextRand(),
      ny: nextRand(),
      size: 0.45 + nextRand() * 0.95,
      baseAlpha: 0.06 + nextRand() * 0.16,
      phase: nextRand() * Math.PI * 2,
      speed: 0.6 + nextRand() * 1.4,
    });
  }
  return pts;
}

function computeDomeGeometry(width: number, height: number) {
  const centerX = width / 2;
  const centerY = height / 2 - 14;
  const domeRadius = Math.max(120, Math.min(width - 48, height - 130) * 0.46);
  return { centerX, centerY, domeRadius };
}

export function SkyCanvas({
  date,
  observer,
  settings,
  selectedStarId,
  viewport,
  followSelected,
  focusRequestToken,
  onSelectStar,
  onChangeViewport,
  onChangeFollowSelected,
  onCursorCoordsChange,
}: SkyCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleStarsRef = useRef<ProjectedStar[]>([]);

  const [size, setSize] = useState<{ width: number; height: number }>({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720,
  });
  const [hovered, setHovered] = useState<HoveredState | null>(null);
  const [pulseTick, setPulseTick] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const dragRef = useRef<DragState>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    moved: false,
  });
  const suppressNextClickRef = useRef<boolean>(false);
  const lastFocusTokenRef = useRef<number>(focusRequestToken);

  // Refs for stable wheel/pointer callbacks
  const viewportRef = useRef<ViewportTransform>(viewport);
  viewportRef.current = viewport;
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const onChangeViewportRef = useRef(onChangeViewport);
  onChangeViewportRef.current = onChangeViewport;

  const microDust = useMemo(() => generateMicroDust(240), []);

  // ResizeObserver for full-viewport responsive canvas
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setSize((prev) =>
        prev.width === rect.width && prev.height === rect.height
          ? prev
          : { width: rect.width, height: rect.height }
      );
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Non-passive wheel listener for smooth cursor-anchored zooming
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const { centerX, centerY, domeRadius } = computeDomeGeometry(
        sizeRef.current.width,
        sizeRef.current.height
      );

      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      const vp = viewportRef.current;
      const next = zoomAtPoint(
        vp,
        vp.zoom * factor,
        mx,
        my,
        centerX,
        centerY,
        domeRadius
      );
      onChangeViewportRef.current(next);
    };

    canvas.addEventListener('wheel', handleWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', handleWheel);
  }, []);

  // Focus star when focusRequestToken increments
  useEffect(() => {
    if (focusRequestToken === lastFocusTokenRef.current) return;
    lastFocusTokenRef.current = focusRequestToken;

    if (!selectedStarId) return;
    const star = STAR_BY_ID[selectedStarId];
    if (!star) return;

    const { centerX, centerY, domeRadius } = computeDomeGeometry(
      size.width,
      size.height
    );
    const proj = projectStar(star, date, observer, centerX, centerY, domeRadius);
    if (!proj.visible) return;

    const targetZoom = Math.max(2.6, viewportRef.current.zoom);
    onChangeViewport(
      panToWorldPoint(proj.x, proj.y, targetZoom, centerX, centerY, domeRadius)
    );
  }, [focusRequestToken, selectedStarId, date, observer, size, onChangeViewport]);

  // Follow-lock selected star smoothly as simulation time advances
  useEffect(() => {
    if (!followSelected || !selectedStarId) return;
    const star = STAR_BY_ID[selectedStarId];
    if (!star) return;

    const { centerX, centerY, domeRadius } = computeDomeGeometry(
      size.width,
      size.height
    );
    const proj = projectStar(star, date, observer, centerX, centerY, domeRadius);
    if (!proj.visible) return;

    const vp = viewportRef.current;
    const targetZoom = Math.max(1.8, vp.zoom);
    const next = panToWorldPoint(
      proj.x,
      proj.y,
      targetZoom,
      centerX,
      centerY,
      domeRadius
    );

    if (
      Math.abs(next.panX - vp.panX) > 0.15 ||
      Math.abs(next.panY - vp.panY) > 0.15 ||
      Math.abs(next.zoom - vp.zoom) > 0.005
    ) {
      onChangeViewport(next);
    }
  }, [followSelected, selectedStarId, date, observer, size, onChangeViewport]);

  // Lightweight pulse animation when a star is selected so reticle animates smoothly even when paused
  useEffect(() => {
    if (!selectedStarId) return;
    let rafId = 0;
    const tick = () => {
      setPulseTick(performance.now());
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [selectedStarId]);

  // Main Canvas draw effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size.width <= 0 || size.height <= 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.round(size.width * dpr);
    const targetH = Math.round(size.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    const width = size.width;
    const height = size.height;
    const { centerX, centerY, domeRadius } = computeDomeGeometry(width, height);
    const vp = viewport;
    const invSqrtZoom = 1 / Math.sqrt(vp.zoom);
    const starScale = 1 / Math.pow(vp.zoom, 0.58);
    const nv = settings.nightVision;

    const nowSec = (pulseTick || performance.now()) * 0.001;

    // 1. Deep outer space background (screen-space)
    const bgGrad = ctx.createRadialGradient(
      centerX,
      centerY,
      domeRadius * 0.4,
      centerX,
      centerY,
      Math.max(width, height) * 0.78
    );
    if (nv) {
      bgGrad.addColorStop(0, '#160404');
      bgGrad.addColorStop(0.65, '#0b0202');
      bgGrad.addColorStop(1, '#050101');
    } else {
      bgGrad.addColorStop(0, '#070d1f');
      bgGrad.addColorStop(0.65, '#040712');
      bgGrad.addColorStop(1, '#02040a');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Subtle outer/inner twinkling micro-dust (screen-space)
    for (let i = 0; i < microDust.length; i++) {
      const p = microDust[i];
      const dx = p.nx * width;
      const dy = p.ny * height;
      const twinkle = 0.65 + 0.35 * Math.sin(nowSec * p.speed + p.phase);
      const alpha = p.baseAlpha * twinkle;
      ctx.fillStyle = nv
        ? `rgba(248, 113, 113, ${alpha.toFixed(3)})`
        : `rgba(203, 213, 225, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(dx, dy, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Project all catalog stars once in world coordinates
    const projectedMap = new Map<string, ProjectedStar>();
    const visibleFilteredStars: ProjectedStar[] = [];

    for (let i = 0; i < STARS.length; i++) {
      const star = STARS[i];
      const proj = projectStar(star, date, observer, centerX, centerY, domeRadius);
      projectedMap.set(star.id, proj);
      if (proj.visible && star.magnitude <= settings.maxMagnitude) {
        visibleFilteredStars.push(proj);
      }
    }
    visibleStarsRef.current = visibleFilteredStars;

    // 4. Apply camera transform (world-space rendering)
    ctx.save();
    ctx.translate(centerX + vp.panX, centerY + vp.panY);
    ctx.scale(vp.zoom, vp.zoom);
    ctx.translate(-centerX, -centerY);

    // 4a. Sky Dome atmosphere gradient
    const domeGrad = ctx.createRadialGradient(
      centerX,
      centerY,
      0,
      centerX,
      centerY,
      domeRadius
    );
    if (nv) {
      domeGrad.addColorStop(0, '#160505');
      domeGrad.addColorStop(0.62, '#1b0606');
      domeGrad.addColorStop(0.92, '#240808');
      domeGrad.addColorStop(1, '#310b0b');
    } else {
      domeGrad.addColorStop(0, '#091229');
      domeGrad.addColorStop(0.62, '#0b1530');
      domeGrad.addColorStop(0.92, '#0d1b3c');
      domeGrad.addColorStop(1, '#12264d');
    }

    ctx.beginPath();
    ctx.arc(centerX, centerY, domeRadius, 0, Math.PI * 2);
    ctx.fillStyle = domeGrad;
    ctx.fill();

    // Soft outer atmospheric halo around horizon
    const haloGrad = ctx.createRadialGradient(
      centerX,
      centerY,
      domeRadius * 0.96,
      centerX,
      centerY,
      domeRadius + 24 * invSqrtZoom
    );
    haloGrad.addColorStop(
      0,
      nv ? 'rgba(239, 68, 68, 0.16)' : 'rgba(56, 189, 248, 0.14)'
    );
    haloGrad.addColorStop(
      1,
      nv ? 'rgba(239, 68, 68, 0)' : 'rgba(56, 189, 248, 0)'
    );
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, domeRadius + 24 * invSqrtZoom, 0, Math.PI * 2);
    ctx.fill();

    // 4b. 24-hour trajectory path (below-horizon faint dotted arc outside dome clip)
    const selectedStar = selectedStarId ? STAR_BY_ID[selectedStarId] : undefined;
    const path24h =
      selectedStar && settings.show24hPath
        ? compute24HourPath(
            selectedStar,
            date,
            observer,
            centerX,
            centerY,
            domeRadius,
            128
          )
        : null;

    if (path24h && path24h.length > 1) {
      ctx.save();
      ctx.strokeStyle = nv
        ? 'rgba(248, 113, 113, 0.24)'
        : 'rgba(148, 163, 184, 0.24)';
      ctx.lineWidth = 1.1 * invSqrtZoom;
      ctx.setLineDash([2 * invSqrtZoom, 5 * invSqrtZoom]);
      ctx.beginPath();
      let drawing = false;
      for (let i = 0; i < path24h.length; i++) {
        const pt = path24h[i];
        if (!pt.visible) {
          if (!drawing) {
            ctx.moveTo(pt.x, pt.y);
            drawing = true;
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        } else {
          drawing = false;
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    // 4c. Clipped sky-dome interior
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, domeRadius, 0, Math.PI * 2);
    ctx.clip();

    // Subtle atmospheric Milky Way galactic band
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(-0.58);
    ctx.scale(1, 0.28);
    const mwGrad = ctx.createRadialGradient(
      0,
      0,
      domeRadius * 0.05,
      0,
      0,
      domeRadius * 1.05
    );
    if (nv) {
      mwGrad.addColorStop(0, 'rgba(239, 68, 68, 0.065)');
      mwGrad.addColorStop(0.55, 'rgba(185, 28, 28, 0.032)');
      mwGrad.addColorStop(1, 'rgba(185, 28, 28, 0)');
    } else {
      mwGrad.addColorStop(0, 'rgba(147, 197, 253, 0.075)');
      mwGrad.addColorStop(0.5, 'rgba(129, 140, 248, 0.04)');
      mwGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    }
    ctx.fillStyle = mwGrad;
    ctx.beginPath();
    ctx.arc(0, 0, domeRadius * 1.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Alt/Az Grid (Altitude rings 30°, 60° + Azimuth spokes)
    if (settings.showGrid) {
      ctx.save();
      ctx.strokeStyle = nv
        ? 'rgba(248, 113, 113, 0.16)'
        : 'rgba(148, 163, 184, 0.13)';
      ctx.lineWidth = 1 * invSqrtZoom;

      const altRings = [30, 60];
      for (const alt of altRings) {
        const r = ((90 - alt) / 90) * domeRadius;
        ctx.beginPath();
        ctx.setLineDash([3 * invSqrtZoom, 5 * invSqrtZoom]);
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
        ctx.stroke();

        // Altitude degree label along North meridian
        ctx.setLineDash([]);
        ctx.font = `500 ${(10 * invSqrtZoom).toFixed(2)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = nv
          ? 'rgba(248, 113, 113, 0.5)'
          : 'rgba(148, 163, 184, 0.45)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`${alt}°`, centerX + 14 * invSqrtZoom, centerY - r - 3 * invSqrtZoom);
      }

      // 8 azimuth spokes
      ctx.setLineDash([2 * invSqrtZoom, 6 * invSqrtZoom]);
      for (let az = 0; az < 360; az += 45) {
        const edge = projectSkyPoint(0, az, centerX, centerY, domeRadius);
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(edge.x, edge.y);
        ctx.stroke();
      }

      // Zenith crosshair
      ctx.setLineDash([]);
      ctx.strokeStyle = nv
        ? 'rgba(239, 68, 68, 0.36)'
        : 'rgba(56, 189, 248, 0.28)';
      const cross = 5 * invSqrtZoom;
      ctx.beginPath();
      ctx.moveTo(centerX - cross, centerY);
      ctx.lineTo(centerX + cross, centerY);
      ctx.moveTo(centerX, centerY - cross);
      ctx.lineTo(centerX, centerY + cross);
      ctx.stroke();
      ctx.restore();
    }

    // 24-hour trajectory path above horizon (crisp dashed arc)
    if (path24h && path24h.length > 1) {
      ctx.save();
      ctx.strokeStyle = nv
        ? 'rgba(248, 113, 113, 0.78)'
        : 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = 1.6 * invSqrtZoom;
      ctx.setLineDash([6 * invSqrtZoom, 4 * invSqrtZoom]);
      ctx.beginPath();
      let drawing = false;
      for (let i = 0; i < path24h.length; i++) {
        const pt = path24h[i];
        if (pt.visible) {
          if (!drawing) {
            ctx.moveTo(pt.x, pt.y);
            drawing = true;
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        } else {
          drawing = false;
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    // Constellation stick-figure lines (collect centroids for screen-space labels)
    const constellationCentroids: { name: string; x: number; y: number }[] = [];
    if (settings.showConstellations) {
      ctx.save();
      ctx.strokeStyle = nv
        ? 'rgba(239, 68, 68, 0.28)'
        : 'rgba(99, 179, 237, 0.24)';
      ctx.lineWidth = 1.05 * invSqrtZoom;

      for (let cIdx = 0; cIdx < CONSTELLATIONS.length; cIdx++) {
        const constellation = CONSTELLATIONS[cIdx];
        const visibleMemberIds = new Set<string>();

        ctx.beginPath();
        for (let lIdx = 0; lIdx < constellation.lines.length; lIdx++) {
          const [aId, bId] = constellation.lines[lIdx];
          const a = projectedMap.get(aId);
          const b = projectedMap.get(bId);
          if (!a || !b) continue;

          if (a.visible) visibleMemberIds.add(aId);
          if (b.visible) visibleMemberIds.add(bId);

          if (a.visible || b.visible) {
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
          }
        }
        ctx.stroke();

        if (visibleMemberIds.size > 0) {
          let sumX = 0;
          let sumY = 0;
          visibleMemberIds.forEach((id) => {
            const p = projectedMap.get(id);
            if (p) {
              sumX += p.x;
              sumY += p.y;
            }
          });
          constellationCentroids.push({
            name: constellation.name.toUpperCase(),
            x: sumX / visibleMemberIds.size,
            y: sumY / visibleMemberIds.size,
          });
        }
      }
      ctx.restore();
    }

    // Diurnal star trails
    if (settings.showTrails && settings.trailMinutes > 0) {
      const steps = Math.min(36, Math.max(12, Math.round(settings.trailMinutes / 8)));
      ctx.save();
      ctx.lineCap = 'round';

      for (let i = 0; i < visibleFilteredStars.length; i++) {
        const proj = visibleFilteredStars[i];
        const trail = computeStarTrail(
          proj.star,
          date,
          observer,
          settings.trailMinutes,
          steps,
          centerX,
          centerY,
          domeRadius
        );

        const isSelected = proj.star.id === selectedStarId;
        const maxAlpha = isSelected
          ? 0.85
          : Math.min(
              0.62,
              0.22 + (4.5 - Math.min(4.5, proj.star.magnitude)) * 0.08
            );
        const lineW =
          (isSelected
            ? Math.max(1.8, proj.radius * 0.55)
            : Math.max(0.85, proj.radius * 0.36)) * invSqrtZoom;

        const trailColor = nv ? '#f87171' : proj.color;

        for (let t = 1; t < trail.length; t++) {
          const p0 = trail[t - 1];
          const p1 = trail[t];
          if (!p0.visible && !p1.visible) continue;

          const frac = t / (trail.length - 1);
          const segAlpha = frac * frac * maxAlpha;

          ctx.strokeStyle = isSelected
            ? nv
              ? `rgba(239, 68, 68, ${segAlpha.toFixed(3)})`
              : `rgba(56, 189, 248, ${segAlpha.toFixed(3)})`
            : hexToRgba(trailColor, segAlpha);
          ctx.lineWidth = lineW * (0.45 + 0.55 * frac);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Real stars with radial spectral glow + crisp core
    for (let i = 0; i < visibleFilteredStars.length; i++) {
      const proj = visibleFilteredStars[i];
      const { x, y, star } = proj;
      const radius = proj.radius * starScale;
      const color = nv ? '#f87171' : proj.color;
      const isHovered = hovered?.projected.star.id === star.id;
      const isSelected = selectedStarId === star.id;

      const glowRadius = radius * (isHovered || isSelected ? 4.4 : 3.4);
      const glow = ctx.createRadialGradient(x, y, 0, x, y, glowRadius);
      glow.addColorStop(0, hexToRgba(color, 0.78));
      glow.addColorStop(0.35, hexToRgba(color, 0.28));
      glow.addColorStop(1, hexToRgba(color, 0));

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // Subtle 4-point diffraction sparkle for very bright stars
      if (star.magnitude <= 0.5) {
        const spike = radius * 3.1;
        ctx.save();
        ctx.strokeStyle = hexToRgba(color, 0.42);
        ctx.lineWidth = 0.8 * invSqrtZoom;
        ctx.beginPath();
        ctx.moveTo(x - spike, y);
        ctx.lineTo(x + spike, y);
        ctx.moveTo(x, y - spike);
        ctx.lineTo(x, y + spike);
        ctx.stroke();
        ctx.restore();
      }

      // Crisp bright core
      ctx.fillStyle = nv ? '#fecaca' : '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.8, radius * 0.72), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = hexToRgba(color, 0.9);
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.95, 0, Math.PI * 2);
      ctx.fill();
    }

    // Animated pulsing targeting reticle for selected star (if above horizon)
    if (selectedStarId) {
      const selProj = projectedMap.get(selectedStarId);
      if (selProj && selProj.visible) {
        const pulse = 0.5 + 0.5 * Math.sin(nowSec * 3.8);
        const baseR = Math.max(11, selProj.radius * starScale + 8) * invSqrtZoom;
        const outerR = baseR + pulse * 5 * invSqrtZoom;

        ctx.save();
        ctx.translate(selProj.x, selProj.y);

        ctx.strokeStyle = nv
          ? `rgba(239, 68, 68, ${(0.65 - pulse * 0.25).toFixed(3)})`
          : `rgba(56, 189, 248, ${(0.55 - pulse * 0.25).toFixed(3)})`;
        ctx.lineWidth = 1.4 * invSqrtZoom;
        ctx.beginPath();
        ctx.arc(0, 0, outerR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(nowSec * 0.45);
        ctx.strokeStyle = nv ? '#f87171' : '#fbbf24';
        ctx.lineWidth = 1.6 * invSqrtZoom;
        const arcSpan = Math.PI * 0.22;
        for (let q = 0; q < 4; q++) {
          const start = q * (Math.PI / 2) - arcSpan / 2;
          ctx.beginPath();
          ctx.arc(0, 0, baseR, start, start + arcSpan);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // End sky-dome clip
    ctx.restore();

    // 4d. Crisp Horizon Circle + degree ticks (world-space)
    ctx.save();
    ctx.strokeStyle = nv
      ? 'rgba(239, 68, 68, 0.48)'
      : 'rgba(125, 211, 252, 0.36)';
    ctx.lineWidth = 1.5 * invSqrtZoom;
    ctx.beginPath();
    ctx.arc(centerX, centerY, domeRadius, 0, Math.PI * 2);
    ctx.stroke();

    for (let az = 0; az < 360; az += 15) {
      const isMajor = az % 45 === 0;
      const tickLen = (isMajor ? 7 : 3.5) * invSqrtZoom;
      const azRad = (az * Math.PI) / 180;
      const sinA = Math.sin(azRad);
      const cosA = Math.cos(azRad);
      ctx.strokeStyle = isMajor
        ? nv
          ? 'rgba(248, 113, 113, 0.6)'
          : 'rgba(125, 211, 252, 0.5)'
        : nv
          ? 'rgba(248, 113, 113, 0.25)'
          : 'rgba(148, 163, 184, 0.24)';
      ctx.lineWidth = (isMajor ? 1.3 : 1) * invSqrtZoom;
      ctx.beginPath();
      ctx.moveTo(centerX - domeRadius * sinA, centerY - domeRadius * cosA);
      ctx.lineTo(
        centerX - (domeRadius + tickLen) * sinA,
        centerY - (domeRadius + tickLen) * cosA
      );
      ctx.stroke();
    }

    // 8-point Compass Rose (N at top, E to the left matching projectSkyPoint)
    const labelRadius = domeRadius + 20 * invSqrtZoom;
    for (let i = 0; i < COMPASS_POINTS.length; i++) {
      const cp = COMPASS_POINTS[i];
      const azRad = (cp.az * Math.PI) / 180;
      const lx = centerX - labelRadius * Math.sin(azRad);
      const ly = centerY - labelRadius * Math.cos(azRad);

      const fontSize = (cp.cardinal ? 12 : 10) * invSqrtZoom;
      ctx.font = `${cp.cardinal ? 700 : 500} ${fontSize.toFixed(2)}px "JetBrains Mono", monospace`;
      ctx.fillStyle =
        cp.label === 'N'
          ? nv
            ? '#ef4444'
            : '#38bdf8'
          : cp.cardinal
            ? nv
              ? 'rgba(252, 165, 165, 0.85)'
              : 'rgba(226, 232, 240, 0.85)'
            : nv
              ? 'rgba(248, 113, 113, 0.52)'
              : 'rgba(148, 163, 184, 0.55)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cp.label, lx, ly);
    }
    ctx.restore();

    // Restore camera transform -> back to crisp screen space
    ctx.restore();

    // 5. Screen-space crisp text rendering (clipped to zoomed sky dome circle)
    const domeScreenCenter = worldToScreen(centerX, centerY, centerX, centerY, vp);
    const domeScreenRadius = domeRadius * vp.zoom;

    ctx.save();
    ctx.beginPath();
    ctx.arc(
      domeScreenCenter.x,
      domeScreenCenter.y,
      domeScreenRadius,
      0,
      Math.PI * 2
    );
    ctx.clip();

    // 5a. Constellation labels in screen space
    if (settings.showConstellations && constellationCentroids.length > 0) {
      ctx.font = '600 9.5px "Inter", sans-serif';
      ctx.fillStyle = nv
        ? 'rgba(248, 113, 113, 0.42)'
        : 'rgba(148, 163, 184, 0.38)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let i = 0; i < constellationCentroids.length; i++) {
        const c = constellationCentroids[i];
        const sp = worldToScreen(c.x, c.y, centerX, centerY, vp);
        if (sp.x < -80 || sp.x > width + 80 || sp.y < -40 || sp.y > height + 40) {
          continue;
        }
        ctx.fillText(c.name, sp.x, sp.y + 13);
      }
    }

    // 5b. Star name labels with collision avoidance (de-overlapping)
    const hoveredId = hovered?.projected.star.id ?? null;
    const magLimitForLabels = Math.min(
      settings.maxMagnitude,
      2.1 + (vp.zoom - 1) * 0.9
    );

    const labelCandidates: ProjectedStar[] = [];
    for (let i = 0; i < visibleFilteredStars.length; i++) {
      const proj = visibleFilteredStars[i];
      const isSelected = proj.star.id === selectedStarId;
      const isHovered = proj.star.id === hoveredId;
      if (
        isSelected ||
        isHovered ||
        (settings.showLabels && proj.star.magnitude <= magLimitForLabels)
      ) {
        labelCandidates.push(proj);
      }
    }

    // Sort by priority: selected -> hovered -> brightest magnitude
    labelCandidates.sort((a, b) => {
      const aSel = a.star.id === selectedStarId ? 0 : 1;
      const bSel = b.star.id === selectedStarId ? 0 : 1;
      if (aSel !== bSel) return aSel - bSel;

      const aHov = a.star.id === hoveredId ? 0 : 1;
      const bHov = b.star.id === hoveredId ? 0 : 1;
      if (aHov !== bHov) return aHov - bHov;

      return a.star.magnitude - b.star.magnitude;
    });

    const placedBoxes: LabelBox[] = [];
    const padX = 4;
    const padY = 2;

    for (let i = 0; i < labelCandidates.length; i++) {
      const proj = labelCandidates[i];
      const sp = worldToScreen(proj.x, proj.y, centerX, centerY, vp);
      if (sp.x < -60 || sp.x > width + 60 || sp.y < -30 || sp.y > height + 30) {
        continue;
      }

      const isSelected = proj.star.id === selectedStarId;
      const isHovered = proj.star.id === hoveredId;
      const font =
        isSelected || isHovered
          ? '600 11.5px "Inter", sans-serif'
          : '500 10.5px "Inter", sans-serif';
      ctx.font = font;

      const textWidth = ctx.measureText(proj.star.name).width;
      const textHeight = isSelected || isHovered ? 13 : 12;
      const offsetX = Math.max(5, proj.radius * starScale * vp.zoom) + 5;
      const drawX = sp.x + offsetX;
      const drawY = sp.y - 1;

      const box: LabelBox = {
        x: drawX - padX,
        y: drawY - textHeight / 2 - padY,
        w: textWidth + padX * 2,
        h: textHeight + padY * 2,
      };

      let collides = false;
      for (let j = 0; j < placedBoxes.length; j++) {
        if (boxesOverlap(box, placedBoxes[j])) {
          collides = true;
          break;
        }
      }

      if (collides) continue;
      placedBoxes.push(box);

      ctx.fillStyle = isSelected
        ? nv
          ? '#ef4444'
          : '#38bdf8'
        : isHovered
          ? nv
            ? '#fecaca'
            : '#f8fafc'
          : nv
            ? 'rgba(252, 165, 165, 0.82)'
            : 'rgba(226, 232, 240, 0.8)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(proj.star.name, drawX, drawY);
    }

    ctx.restore();
    ctx.restore();
  }, [
    date,
    observer,
    settings,
    selectedStarId,
    viewport,
    size,
    hovered,
    microDust,
    pulseTick,
  ]);

  const findHitStar = (clientX: number, clientY: number): ProjectedStar | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;
    const { centerX, centerY } = computeDomeGeometry(size.width, size.height);

    const hitRadius = 14;
    let closest: ProjectedStar | null = null;
    let minDistSq = hitRadius * hitRadius;

    const candidates = visibleStarsRef.current;
    for (let i = 0; i < candidates.length; i++) {
      const p = candidates[i];
      const sp = worldToScreen(p.x, p.y, centerX, centerY, viewport);
      const dx = sp.x - mx;
      const dy = sp.y - my;
      const dSq = dx * dx + dy * dy;
      if (dSq <= minDistSq) {
        minDistSq = dSq;
        closest = p;
      }
    }
    return closest;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    if (viewport.zoom <= MIN_ZOOM + 0.001) return;

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPanX: viewport.panX,
      startPanY: viewport.panY,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const { centerX, centerY, domeRadius } = computeDomeGeometry(
      size.width,
      size.height
    );

    if (dragRef.current.active && dragRef.current.pointerId === e.pointerId) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (!dragRef.current.moved && Math.hypot(dx, dy) > 4) {
        dragRef.current.moved = true;
        setIsDragging(true);
        setHovered(null);
        if (followSelected) {
          onChangeFollowSelected(false);
        }
      }

      if (dragRef.current.moved) {
        const clamped = clampPan(
          dragRef.current.startPanX + dx,
          dragRef.current.startPanY + dy,
          viewport.zoom,
          domeRadius
        );
        onChangeViewport({
          zoom: viewport.zoom,
          panX: clamped.panX,
          panY: clamped.panY,
        });
        return;
      }
    }

    // Update live cursor horizontal sky coordinates
    const worldPt = screenToWorld(mx, my, centerX, centerY, viewport);
    const hCoords = canvasPointToHorizontal(
      worldPt.x,
      worldPt.y,
      centerX,
      centerY,
      domeRadius
    );
    onCursorCoordsChange(hCoords);

    // Update hovered star
    const hit = findHitStar(e.clientX, e.clientY);
    if (hit) {
      setHovered({ projected: hit });
    } else if (hovered !== null) {
      setHovered(null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) {
      return;
    }
    if (dragRef.current.moved) {
      suppressNextClickRef.current = true;
    }
    dragRef.current.active = false;
    dragRef.current.moved = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handlePointerLeave = () => {
    if (!dragRef.current.active) {
      setHovered(null);
      onCursorCoordsChange(null);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    const hit = findHitStar(e.clientX, e.clientY);
    onSelectStar(hit ? hit.star.id : null);
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const hit = findHitStar(e.clientX, e.clientY);
    if (!hit) return;

    const { centerX, centerY, domeRadius } = computeDomeGeometry(
      size.width,
      size.height
    );
    onSelectStar(hit.star.id);
    onChangeViewport(
      panToWorldPoint(
        hit.x,
        hit.y,
        Math.max(2.6, viewport.zoom),
        centerX,
        centerY,
        domeRadius
      )
    );
  };

  // Position tooltip at hovered star's screen coordinates, safely inside viewport bounds
  const tooltipStyle = useMemo(() => {
    if (!hovered) return undefined;
    const { centerX, centerY } = computeDomeGeometry(size.width, size.height);
    const sp = worldToScreen(
      hovered.projected.x,
      hovered.projected.y,
      centerX,
      centerY,
      viewport
    );
    const flipLeft = sp.x + 210 > size.width;
    const clampedY = Math.max(70, Math.min(size.height - 110, sp.y));
    return {
      left: flipLeft ? Math.max(12, sp.x - 200) : sp.x,
      top: clampedY,
      transform: flipLeft ? 'translate(-12px, -50%)' : 'translate(14px, -50%)',
    };
  }, [hovered, size, viewport]);

  const canvasCursor = isDragging
    ? 'grabbing'
    : hovered
      ? 'pointer'
      : viewport.zoom > MIN_ZOOM + 0.001
        ? 'grab'
        : 'default';

  return (
    <div ref={containerRef} className="sky-canvas-container">
      <canvas
        ref={canvasRef}
        className="sky-canvas"
        style={{ cursor: canvasCursor, touchAction: 'none' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        aria-label="Interactive astronomical sky dome"
      />

      {hovered && !isDragging && (
        <div className="sky-tooltip" style={tooltipStyle}>
          <div className="sky-tooltip-header">
            <span className="sky-tooltip-name">{hovered.projected.star.name}</span>
            <span
              className="spectral-dot"
              style={{
                backgroundColor: settings.nightVision
                  ? '#f87171'
                  : hovered.projected.color,
              }}
            />
          </div>
          <div className="sky-tooltip-constellation">
            {hovered.projected.star.constellationName} (
            {hovered.projected.star.constellation})
          </div>
          <div className="sky-tooltip-grid">
            <span>
              Mag <strong>{hovered.projected.star.magnitude.toFixed(2)}</strong>
            </span>
            <span>
              Spec <strong>{hovered.projected.star.spectralType}</strong>
            </span>
            <span>
              Alt <strong>{hovered.projected.altitudeDeg.toFixed(1)}°</strong>
            </span>
            <span>
              Az{' '}
              <strong>
                {hovered.projected.azimuthDeg.toFixed(0)}°{' '}
                {azimuthToCompass(hovered.projected.azimuthDeg)}
              </strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
