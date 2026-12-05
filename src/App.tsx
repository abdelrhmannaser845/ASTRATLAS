import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Telescope,
  X,
} from 'lucide-react';
import {
  azimuthToCompass,
  equatorialToHorizontal,
} from './astronomy/coordinates';
import type {
  DisplaySettings,
  HorizontalCoords,
  ObserverLocation,
} from './astronomy/types';
import {
  clampPan,
  clampZoom,
  DEFAULT_VIEWPORT,
  type ViewportTransform,
} from './astronomy/viewport';
import { DisplayToggles } from './components/DisplayToggles';
import { LocationPanel } from './components/LocationPanel';
import { SkyCanvas } from './components/SkyCanvas';
import { StarInspector } from './components/StarInspector';
import { TimeControls } from './components/TimeControls';
import { ZoomControls } from './components/ZoomControls';
import { PRESET_LOCATIONS } from './data/locations';
import { STARS } from './data/stars';

const DEFAULT_SETTINGS: DisplaySettings = {
  showTrails: true,
  trailMinutes: 120,
  showConstellations: true,
  showLabels: true,
  showGrid: true,
  maxMagnitude: 4.5,
  show24hPath: true,
  nightVision: false,
};

function estimateDomeRadius(): number {
  if (typeof window === 'undefined') return 320;
  return Math.max(
    120,
    Math.min(window.innerWidth - 48, window.innerHeight - 130) * 0.46
  );
}

export default function App() {
  const [date, setDate] = useState<Date>(() => new Date());
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(600);
  const [observer, setObserver] = useState<ObserverLocation>(
    () => PRESET_LOCATIONS[0]
  );
  const [selectedStarId, setSelectedStarId] = useState<string | null>(null);
  const [settings, setSettings] = useState<DisplaySettings>(DEFAULT_SETTINGS);

  const [viewport, setViewport] = useState<ViewportTransform>(DEFAULT_VIEWPORT);
  const [followSelected, setFollowSelected] = useState<boolean>(false);
  const [focusRequestToken, setFocusRequestToken] = useState<number>(0);
  const [cursorCoords, setCursorCoords] = useState<HorizontalCoords | null>(
    null
  );
  const [shortcutsOpen, setShortcutsOpen] = useState<boolean>(false);

  const [leftDrawerOpen, setLeftDrawerOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [rightDrawerOpen, setRightDrawerOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1200 : true
  );

  // Smooth requestAnimationFrame simulation loop
  const speedRef = useRef<number>(speedMultiplier);
  speedRef.current = speedMultiplier;

  useEffect(() => {
    if (!isPlaying) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dtMs = Math.min(100, Math.max(0, now - lastTime));
      lastTime = now;

      if (dtMs > 0) {
        const deltaSimMs = dtMs * speedRef.current;
        setDate((prev) => new Date(prev.getTime() + deltaSimMs));
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  // Visible star count for the HUD counter
  const visibleStarsCount = useMemo(() => {
    let count = 0;
    for (let i = 0; i < STARS.length; i++) {
      const star = STARS[i];
      if (star.magnitude > settings.maxMagnitude) continue;
      const { altitudeDeg } = equatorialToHorizontal(
        star.raHours,
        star.decDeg,
        date,
        observer.latitude,
        observer.longitude
      );
      if (altitudeDeg >= 0) count++;
    }
    return count;
  }, [date, observer.latitude, observer.longitude, settings.maxMagnitude]);

  const handleSelectStar = useCallback((starId: string | null) => {
    setSelectedStarId(starId);
    if (starId !== null) {
      setRightDrawerOpen(true);
    } else {
      setFollowSelected(false);
    }
  }, []);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const handleResetNow = useCallback(() => {
    setDate(new Date());
  }, []);

  const handleToggle24hPath = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      show24hPath: !prev.show24hPath,
    }));
  }, []);

  const handleZoomBy = useCallback((factor: number) => {
    setViewport((prev) => {
      const nextZoom = clampZoom(prev.zoom * factor);
      if (nextZoom <= 1.0001) {
        return DEFAULT_VIEWPORT;
      }
      const ratio = nextZoom / prev.zoom;
      const clamped = clampPan(
        prev.panX * ratio,
        prev.panY * ratio,
        nextZoom,
        estimateDomeRadius()
      );
      return {
        zoom: nextZoom,
        panX: clamped.panX,
        panY: clamped.panY,
      };
    });
  }, []);

  const handleZoomIn = useCallback(() => handleZoomBy(1.35), [handleZoomBy]);
  const handleZoomOut = useCallback(() => handleZoomBy(1 / 1.35), [handleZoomBy]);

  const handleResetView = useCallback(() => {
    setFollowSelected(false);
    setViewport(DEFAULT_VIEWPORT);
  }, []);

  const handleFocusStar = useCallback(() => {
    if (!selectedStarId) return;
    setFocusRequestToken((t) => t + 1);
  }, [selectedStarId]);

  const handleToggleFollow = useCallback(() => {
    if (!selectedStarId) return;
    setFollowSelected((prev) => !prev);
  }, [selectedStarId]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        handleZoomIn();
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        handleZoomOut();
      } else if (e.key === '0') {
        e.preventDefault();
        handleResetView();
      } else if (e.key === ' ') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'Escape') {
        if (shortcutsOpen) {
          setShortcutsOpen(false);
        } else {
          handleSelectStar(null);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    handleZoomIn,
    handleZoomOut,
    handleResetView,
    handleTogglePlay,
    handleSelectStar,
    shortcutsOpen,
  ]);

  return (
    <div className={`app-shell ${settings.nightVision ? 'night-vision' : ''}`}>
      {/* Full-viewport Sky Dome Canvas */}
      <SkyCanvas
        date={date}
        observer={observer}
        settings={settings}
        selectedStarId={selectedStarId}
        viewport={viewport}
        followSelected={followSelected}
        focusRequestToken={focusRequestToken}
        onSelectStar={handleSelectStar}
        onChangeViewport={setViewport}
        onChangeFollowSelected={setFollowSelected}
        onCursorCoordsChange={setCursorCoords}
      />

      {/* Top-Left Brand Header + Left Drawer Toggle */}
      <header className="hud-top-left">
        <div className="brand-card glass-panel">
          <div className="brand-icon" aria-hidden="true">
            <Telescope size={18} />
          </div>
          <div>
            <div className="brand-title-row">
              <h1 className="brand-title">ASTRATLAS</h1>
              <span className="brand-badge" title="Catalog stars above horizon">
                {visibleStarsCount} visible
              </span>
            </div>
            <div className="brand-subtitle">
              <span>{observer.name}</span>
              <span>·</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>
                {Math.abs(observer.latitude).toFixed(2)}°
                {observer.latitude >= 0 ? 'N' : 'S'},{' '}
                {Math.abs(observer.longitude).toFixed(2)}°
                {observer.longitude >= 0 ? 'E' : 'W'}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          className={`hud-toggle-btn ${leftDrawerOpen ? 'active' : ''}`}
          onClick={() => setLeftDrawerOpen((prev) => !prev)}
          aria-expanded={leftDrawerOpen}
          aria-label="Toggle controls panel"
          title="Toggle Observer & Display Controls"
        >
          {leftDrawerOpen ? (
            <PanelLeftClose size={16} />
          ) : (
            <PanelLeftOpen size={16} />
          )}
          <span>Controls</span>
        </button>
      </header>

      {/* Top-Right Controls: Shortcuts Help + Catalog Toggle */}
      <div className="hud-top-right">
        <button
          type="button"
          className={`hud-toggle-btn icon-only ${shortcutsOpen ? 'active' : ''}`}
          onClick={() => setShortcutsOpen((prev) => !prev)}
          aria-expanded={shortcutsOpen}
          aria-label="Keyboard shortcuts"
          title="Keyboard shortcuts"
        >
          <HelpCircle size={16} />
        </button>

        <button
          type="button"
          className={`hud-toggle-btn ${rightDrawerOpen ? 'active' : ''}`}
          onClick={() => setRightDrawerOpen((prev) => !prev)}
          aria-expanded={rightDrawerOpen}
          aria-label="Toggle star inspector panel"
          title="Toggle Star Catalog & Telemetry"
        >
          <span>Catalog</span>
          {rightDrawerOpen ? (
            <PanelRightClose size={16} />
          ) : (
            <PanelRightOpen size={16} />
          )}
        </button>
      </div>

      {/* Keyboard Shortcuts Popover */}
      {shortcutsOpen && (
        <div
          className="shortcuts-popover glass-panel"
          role="dialog"
          aria-label="Keyboard shortcuts"
        >
          <div className="shortcuts-header">
            <span className="section-title">Keyboard Shortcuts</span>
            <button
              type="button"
              className="icon-btn-sm"
              onClick={() => setShortcutsOpen(false)}
              aria-label="Close shortcuts"
            >
              <X size={13} />
            </button>
          </div>
          <div className="shortcuts-list">
            <div className="shortcut-row">
              <span>Zoom In / Out</span>
              <span className="shortcut-keys">
                <kbd>+</kbd> <kbd>-</kbd>
              </span>
            </div>
            <div className="shortcut-row">
              <span>Reset View</span>
              <span className="shortcut-keys">
                <kbd>0</kbd>
              </span>
            </div>
            <div className="shortcut-row">
              <span>Play / Pause</span>
              <span className="shortcut-keys">
                <kbd>Space</kbd>
              </span>
            </div>
            <div className="shortcut-row">
              <span>Deselect Star</span>
              <span className="shortcut-keys">
                <kbd>Esc</kbd>
              </span>
            </div>
            <div className="shortcut-row">
              <span>Focus Star</span>
              <span className="shortcut-keys">
                <kbd>Double-click</kbd>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Collapsible Left Drawer: Observer Location & Display Settings */}
      <aside
        className={`side-drawer left glass-panel ${leftDrawerOpen ? '' : 'closed'}`}
        aria-label="Observer and display controls"
      >
        <div className="drawer-scroll">
          <LocationPanel observer={observer} onChangeObserver={setObserver} />
          <div className="panel-divider" />
          <DisplayToggles settings={settings} onChangeSettings={setSettings} />
        </div>
      </aside>

      {/* Collapsible Right Drawer: Star Catalog & Telemetry Inspector */}
      <aside
        className={`side-drawer right glass-panel ${rightDrawerOpen ? '' : 'closed'}`}
        aria-label="Star catalog and telemetry inspector"
      >
        <StarInspector
          stars={STARS}
          date={date}
          observer={observer}
          selectedStarId={selectedStarId}
          show24hPath={settings.show24hPath}
          followSelected={followSelected}
          onSelectStar={handleSelectStar}
          onToggle24hPath={handleToggle24hPath}
          onFocusStar={handleFocusStar}
          onToggleFollow={handleToggleFollow}
        />
      </aside>

      {/* Bottom-Left Live Cursor Sky Coordinates Pill */}
      <div
        className={`cursor-coords-pill glass-panel ${leftDrawerOpen ? 'drawer-open' : ''}`}
        aria-live="polite"
      >
        <Compass size={13} className="cursor-coords-icon" />
        {cursorCoords ? (
          <span className="cursor-coords-mono">
            ALT{' '}
            <strong>
              {cursorCoords.altitudeDeg >= 0 ? '+' : ''}
              {cursorCoords.altitudeDeg.toFixed(1)}°
            </strong>{' '}
            · AZ{' '}
            <strong>
              {Math.round(cursorCoords.azimuthDeg)}°{' '}
              {azimuthToCompass(cursorCoords.azimuthDeg)}
            </strong>
          </span>
        ) : (
          <span className="cursor-coords-hint">
            Scroll to zoom · Drag to pan
          </span>
        )}
      </div>

      {/* Bottom-Right Floating Zoom & Camera Controls */}
      <ZoomControls
        viewport={viewport}
        hasSelectedStar={selectedStarId !== null}
        followSelected={followSelected}
        rightDrawerOpen={rightDrawerOpen}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetView={handleResetView}
        onToggleFollow={handleToggleFollow}
      />

      {/* Floating Bottom Time Controls */}
      <TimeControls
        date={date}
        isPlaying={isPlaying}
        speedMultiplier={speedMultiplier}
        observer={observer}
        onTogglePlay={handleTogglePlay}
        onChangeSpeed={setSpeedMultiplier}
        onChangeDate={setDate}
        onResetNow={handleResetNow}
      />
    </div>
  );
}
