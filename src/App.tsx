import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  HelpCircle,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Share2,
  Sun,
  X,
} from 'lucide-react';
import { equatorialToHorizontal } from './astronomy/coordinates';
import { SimulationClock } from './astronomy/simulationClock';
import type {
  DisplaySettings,
  HorizontalCoords,
  ObserverLocation,
} from './astronomy/types';
import {
  clampPan,
  clampZoom,
  computeDomeGeometry,
  DEFAULT_VIEWPORT,
  type ViewportTransform,
} from './astronomy/viewport';
import { BrandMark } from './components/BrandMark';
import { CursorCoordsPill } from './components/CursorCoordsPill';
import { DisplayToggles } from './components/DisplayToggles';
import { GreekMeander } from './components/GreekMeander';
import { LocationPanel } from './components/LocationPanel';
import { SkyCanvas } from './components/SkyCanvas';
import { StarInspector } from './components/StarInspector';
import { SPEED_PRESETS, TimeControls } from './components/TimeControls';
import { ZoomControls } from './components/ZoomControls';
import { DEEP_SKY_OBJECTS } from './data/deepSky';
import { STARS } from './data/stars';
import { exportStarChartPNG } from './rendering/exportChart';
import { resolveThemeMode } from './rendering/skyTheme';
import {
  buildShareableSkyUrl,
  loadInitialState,
  savePersistedPreferences,
} from './utils/persistence';

export default function App() {
  const initialState = useMemo(() => loadInitialState(), []);

  const clockRef = useRef<SimulationClock | null>(null);
  if (clockRef.current === null) {
    clockRef.current = new SimulationClock(
      initialState.date,
      initialState.isPlaying,
      initialState.speedMultiplier,
      250
    );
  }
  const clock = clockRef.current;

  const [hudDate, setHudDate] = useState<Date>(initialState.date);
  const [isPlaying, setIsPlaying] = useState<boolean>(initialState.isPlaying);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(
    initialState.speedMultiplier
  );
  const [observer, setObserver] = useState<ObserverLocation>(
    initialState.observer
  );
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(
    initialState.selectedTargetId
  );
  const [settings, setSettings] = useState<DisplaySettings>(
    initialState.settings
  );

  const [viewport, setViewport] = useState<ViewportTransform>(
    initialState.viewport
  );
  const [followSelected, setFollowSelected] = useState<boolean>(false);
  const [focusRequestToken, setFocusRequestToken] = useState<number>(0);
  const [shortcutsOpen, setShortcutsOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [leftDrawerOpen, setLeftDrawerOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [rightDrawerOpen, setRightDrawerOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1200 : true
  );

  const canvasSizeRef = useRef<{ width: number; height: number }>({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720,
  });
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const shortcutsRef = useRef<HTMLDivElement | null>(null);
  const shortcutsBtnRef = useRef<HTMLButtonElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Imperative cursor coordinates channel so pointermove never re-renders <App />
  const cursorListenersRef = useRef<Set<(c: HorizontalCoords | null) => void>>(
    new Set()
  );
  const emitCursorCoords = useCallback((coords: HorizontalCoords | null) => {
    cursorListenersRef.current.forEach((fn) => fn(coords));
  }, []);
  const subscribeCursorCoords = useCallback(
    (listener: (c: HorizontalCoords | null) => void) => {
      cursorListenersRef.current.add(listener);
      return () => {
        cursorListenersRef.current.delete(listener);
      };
    },
    []
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  // Subscribe throttled HUD date to SimulationClock (~4 Hz while playing, instant on jumps)
  useEffect(() => {
    return clock.subscribeHud(setHudDate);
  }, [clock]);

  useEffect(() => {
    clock.setPlaying(isPlaying);
  }, [clock, isPlaying]);

  useEffect(() => {
    clock.setSpeed(speedMultiplier);
  }, [clock, speedMultiplier]);

  // Persist observer & display settings in localStorage
  useEffect(() => {
    savePersistedPreferences(observer, settings);
  }, [observer, settings]);

  // Click-outside dismissal for shortcuts popover
  useEffect(() => {
    if (!shortcutsOpen) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        !shortcutsRef.current?.contains(target) &&
        !shortcutsBtnRef.current?.contains(target)
      ) {
        setShortcutsOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [shortcutsOpen]);

  const themeMode = resolveThemeMode(settings.nightVision, settings.lightMode);

  // Visible star count for the HUD counter (filtered by maxMagnitude, aligned with sky dome)
  const visibleStarsCount = useMemo(() => {
    let count = 0;
    for (let i = 0; i < STARS.length; i++) {
      const star = STARS[i];
      if (star.magnitude > settings.maxMagnitude) continue;
      const { altitudeDeg } = equatorialToHorizontal(
        star.raHours,
        star.decDeg,
        hudDate,
        observer.latitude,
        observer.longitude,
        { precess: true, refraction: settings.applyRefraction }
      );
      if (altitudeDeg >= 0) count++;
    }
    return count;
  }, [
    hudDate,
    observer.latitude,
    observer.longitude,
    settings.maxMagnitude,
    settings.applyRefraction,
  ]);

  const handleToggleLeftDrawer = useCallback(() => {
    setLeftDrawerOpen((prev) => {
      const next = !prev;
      if (next && typeof window !== 'undefined' && window.innerWidth < 1024) {
        setRightDrawerOpen(false);
      }
      return next;
    });
  }, []);

  const handleToggleRightDrawer = useCallback(() => {
    setRightDrawerOpen((prev) => {
      const next = !prev;
      if (next && typeof window !== 'undefined' && window.innerWidth < 1024) {
        setLeftDrawerOpen(false);
      }
      return next;
    });
  }, []);

  const handleSelectTarget = useCallback((targetId: string | null) => {
    setSelectedTargetId(targetId);
    if (targetId !== null) {
      setRightDrawerOpen(true);
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setLeftDrawerOpen(false);
      }
    } else {
      setFollowSelected(false);
    }
  }, []);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const handleChangeDate = useCallback(
    (nextDate: Date) => {
      clock.setDate(nextDate);
    },
    [clock]
  );

  const handleStepMinutes = useCallback(
    (minutes: number) => {
      clock.stepByMs(minutes * 60_000);
    },
    [clock]
  );

  const handleResetNow = useCallback(() => {
    clock.setDate(new Date());
  }, [clock]);

  const handleToggleLightMode = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      lightMode: !(prev.lightMode && !prev.nightVision),
      nightVision: false,
    }));
  }, []);

  const handleToggle24hPath = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      show24hPath: !prev.show24hPath,
    }));
  }, []);

  const handleCanvasSizeChange = useCallback(
    (nextSize: { width: number; height: number }) => {
      canvasSizeRef.current = nextSize;
    },
    []
  );

  const handleZoomBy = useCallback((factor: number) => {
    setViewport((prev) => {
      const nextZoom = clampZoom(prev.zoom * factor);
      if (nextZoom <= 1.0001) {
        return DEFAULT_VIEWPORT;
      }
      const { domeRadius } = computeDomeGeometry(
        canvasSizeRef.current.width,
        canvasSizeRef.current.height
      );
      const ratio = nextZoom / prev.zoom;
      const clamped = clampPan(
        prev.panX * ratio,
        prev.panY * ratio,
        nextZoom,
        domeRadius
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

  const handleFocusTarget = useCallback(() => {
    if (!selectedTargetId) return;
    setFocusRequestToken((t) => t + 1);
  }, [selectedTargetId]);

  const handleToggleFollow = useCallback(() => {
    if (!selectedTargetId) return;
    setFollowSelected((prev) => !prev);
  }, [selectedTargetId]);

  const handleShareSky = useCallback(async () => {
    const shareUrl = buildShareableSkyUrl({
      observer,
      date: clock.getDate(),
      settings,
      selectedTargetId,
      viewport,
    });
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Sky link copied to clipboard');
      } else {
        window.history.replaceState(null, '', shareUrl);
        showToast('URL updated with current sky view');
      }
    } catch {
      window.history.replaceState(null, '', shareUrl);
      showToast('URL updated with current sky view');
    }
  }, [observer, clock, settings, selectedTargetId, viewport, showToast]);

  const handleExportChart = useCallback(() => {
    exportStarChartPNG({
      date: clock.getDate(),
      observer,
      settings,
      selectedTargetId,
    });
    showToast('Archival star chart exported (PNG)');
  }, [clock, observer, settings, selectedTargetId, showToast]);

  // Global observatory keyboard shortcuts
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
        if (e.key === 'Escape') {
          target.blur();
        }
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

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
          handleSelectTarget(null);
        }
      } else if (e.key === '/') {
        e.preventDefault();
        setRightDrawerOpen(true);
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
          setLeftDrawerOpen(false);
        }
        requestAnimationFrame(() => searchInputRef.current?.focus());
      } else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        setSettings((p) => ({ ...p, showLabels: !p.showLabels }));
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        setSettings((p) => ({ ...p, showConstellations: !p.showConstellations }));
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        setSettings((p) => ({ ...p, showTrails: !p.showTrails }));
      } else if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        setSettings((p) => ({ ...p, showGrid: !p.showGrid }));
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleLightMode();
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setSettings((p) => ({
          ...p,
          nightVision: !p.nightVision,
          lightMode: p.nightVision ? p.lightMode : false,
        }));
      } else if (e.key === 'F' && e.shiftKey) {
        e.preventDefault();
        handleToggleFollow();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleFocusTarget();
      } else if (e.key === '[') {
        e.preventDefault();
        setSpeedMultiplier((curr) => {
          const idx = SPEED_PRESETS.indexOf(curr);
          return idx > 0 ? SPEED_PRESETS[idx - 1] : SPEED_PRESETS[0];
        });
      } else if (e.key === ']') {
        e.preventDefault();
        setSpeedMultiplier((curr) => {
          const idx = SPEED_PRESETS.indexOf(curr);
          return idx >= 0 && idx < SPEED_PRESETS.length - 1
            ? SPEED_PRESETS[idx + 1]
            : SPEED_PRESETS[SPEED_PRESETS.length - 1];
        });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepMinutes(e.shiftKey ? -60 : -15);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepMinutes(e.shiftKey ? 60 : 15);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    handleZoomIn,
    handleZoomOut,
    handleResetView,
    handleTogglePlay,
    handleSelectTarget,
    handleToggleLightMode,
    handleFocusTarget,
    handleToggleFollow,
    handleStepMinutes,
    shortcutsOpen,
  ]);

  return (
    <div
      className={`app-shell ${
        settings.nightVision
          ? 'night-vision'
          : settings.lightMode
            ? 'light-mode'
            : ''
      }`}
    >
      {/* Full-viewport Sky Dome Canvas */}
      <SkyCanvas
        clock={clock}
        isPlaying={isPlaying}
        observer={observer}
        settings={settings}
        selectedTargetId={selectedTargetId}
        viewport={viewport}
        followSelected={followSelected}
        focusRequestToken={focusRequestToken}
        onSelectTarget={handleSelectTarget}
        onChangeViewport={setViewport}
        onChangeFollowSelected={setFollowSelected}
        onCursorCoordsEmit={emitCursorCoords}
        onCanvasSizeChange={handleCanvasSizeChange}
      />

      {/* Top-Left Brand Header + Left Drawer Toggle */}
      <header className="hud-top-left">
        <div className="brand-card glass-panel">
          <div className="brand-icon" aria-hidden="true">
            <BrandMark size={22} />
          </div>
          <div>
            <div className="brand-title-row">
              <h1 className="brand-title">ASTRATLAS</h1>
              <span
                className="brand-badge"
                title={`Visible catalog stars brighter than mag ${settings.maxMagnitude.toFixed(1)}`}
              >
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
          onClick={handleToggleLeftDrawer}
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

      {/* Top-Right Controls: Theme + Share + Export + Shortcuts + Catalog Toggle */}
      <div className="hud-top-right">
        <button
          type="button"
          className={`hud-toggle-btn ${
            settings.lightMode && !settings.nightVision ? 'active' : ''
          }`}
          onClick={handleToggleLightMode}
          aria-pressed={settings.lightMode && !settings.nightVision}
          aria-label="Toggle Pentelic Marble Light Mode"
          title={
            settings.lightMode && !settings.nightVision
              ? 'Switch to Aegean Night (M)'
              : 'Switch to Pentelic Marble (M)'
          }
        >
          {settings.lightMode && !settings.nightVision ? (
            <Moon size={15} />
          ) : (
            <Sun size={15} />
          )}
          <span>
            {settings.lightMode && !settings.nightVision ? 'Aegean' : 'Marble'}
          </span>
        </button>

        <button
          type="button"
          className="hud-toggle-btn icon-only"
          onClick={handleShareSky}
          aria-label="Copy shareable sky link"
          title="Copy shareable sky link"
        >
          <Share2 size={15} />
        </button>

        <button
          type="button"
          className="hud-toggle-btn icon-only"
          onClick={handleExportChart}
          aria-label="Export archival star chart PNG"
          title="Export archival star chart (PNG)"
        >
          <Download size={15} />
        </button>

        <button
          ref={shortcutsBtnRef}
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
          onClick={handleToggleRightDrawer}
          aria-expanded={rightDrawerOpen}
          aria-label="Toggle star inspector panel"
          title="Toggle Celestial Catalog & Telemetry"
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
          ref={shortcutsRef}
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
              <span>Zoom In / Out / Reset</span>
              <span className="shortcut-keys">
                <kbd>+</kbd> <kbd>-</kbd> <kbd>0</kbd>
              </span>
            </div>
            <div className="shortcut-row">
              <span>Play / Pause</span>
              <span className="shortcut-keys">
                <kbd>Space</kbd>
              </span>
            </div>
            <div className="shortcut-row">
              <span>Step Time ±15m / ±1h</span>
              <span className="shortcut-keys">
                <kbd>←</kbd> <kbd>→</kbd>
              </span>
            </div>
            <div className="shortcut-row">
              <span>Speed Slower / Faster</span>
              <span className="shortcut-keys">
                <kbd>[</kbd> <kbd>]</kbd>
              </span>
            </div>
            <div className="shortcut-row">
              <span>Focus / Follow Lock</span>
              <span className="shortcut-keys">
                <kbd>F</kbd> <kbd>⇧F</kbd>
              </span>
            </div>
            <div className="shortcut-row">
              <span>Labels / Const. / Trails / Grid</span>
              <span className="shortcut-keys">
                <kbd>L</kbd> <kbd>C</kbd> <kbd>T</kbd> <kbd>G</kbd>
              </span>
            </div>
            <div className="shortcut-row">
              <span>Marble / Night Vision</span>
              <span className="shortcut-keys">
                <kbd>M</kbd> <kbd>N</kbd>
              </span>
            </div>
            <div className="shortcut-row">
              <span>Search Catalog / Deselect</span>
              <span className="shortcut-keys">
                <kbd>/</kbd> <kbd>Esc</kbd>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Toast confirmation banner */}
      {toastMessage && (
        <div className="hud-toast glass-panel" role="status" aria-live="polite">
          <Check size={14} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Collapsible Left Drawer: Observer Location & Display Settings */}
      <aside
        className={`side-drawer left glass-panel ${leftDrawerOpen ? '' : 'closed'}`}
        aria-label="Observer and display controls"
      >
        <div className="drawer-scroll">
          <LocationPanel observer={observer} onChangeObserver={setObserver} />
          <GreekMeander cells={18} />
          <DisplayToggles settings={settings} onChangeSettings={setSettings} />
        </div>
      </aside>

      {/* Collapsible Right Drawer: Celestial Catalog & Telemetry Inspector */}
      <aside
        className={`side-drawer right glass-panel ${rightDrawerOpen ? '' : 'closed'}`}
        aria-label="Celestial catalog and telemetry inspector"
      >
        <StarInspector
          stars={STARS}
          dsos={DEEP_SKY_OBJECTS}
          date={hudDate}
          observer={observer}
          selectedTargetId={selectedTargetId}
          show24hPath={settings.show24hPath}
          followSelected={followSelected}
          maxMagnitude={settings.maxMagnitude}
          applyRefraction={settings.applyRefraction}
          themeMode={themeMode}
          searchInputRef={searchInputRef}
          onSelectTarget={handleSelectTarget}
          onToggle24hPath={handleToggle24hPath}
          onFocusTarget={handleFocusTarget}
          onToggleFollow={handleToggleFollow}
          onJumpToDate={handleChangeDate}
        />
      </aside>

      {/* Bottom-Left Isolated Cursor Sky Coordinates Pill */}
      <CursorCoordsPill
        subscribe={subscribeCursorCoords}
        leftDrawerOpen={leftDrawerOpen}
      />

      {/* Bottom-Right Floating Zoom & Camera Controls */}
      <ZoomControls
        viewport={viewport}
        hasSelectedStar={selectedTargetId !== null}
        followSelected={followSelected}
        rightDrawerOpen={rightDrawerOpen}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetView={handleResetView}
        onToggleFollow={handleToggleFollow}
      />

      {/* Floating Bottom Time Controls */}
      <TimeControls
        date={hudDate}
        isPlaying={isPlaying}
        speedMultiplier={speedMultiplier}
        observer={observer}
        onTogglePlay={handleTogglePlay}
        onChangeSpeed={setSpeedMultiplier}
        onChangeDate={handleChangeDate}
        onStepMinutes={handleStepMinutes}
        onResetNow={handleResetNow}
      />
    </div>
  );
}
