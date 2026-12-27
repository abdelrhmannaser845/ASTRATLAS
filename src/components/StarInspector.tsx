import { useMemo, useState } from 'react';
import {
  Compass,
  Crosshair,
  Focus,
  Orbit,
  Search,
  Sparkles,
  Sunrise,
  X,
} from 'lucide-react';
import {
  azimuthToCompass,
  computeRiseTransitSet,
  equatorialToHorizontal,
  formatDegreesDM,
  formatHoursHMS,
  formatTimeHMUTC,
  spectralClassToThemeColor,
} from '../astronomy/coordinates';
import { computeSolarSystemBodies } from '../astronomy/solarSystem';
import type {
  DeepSkyObject,
  ObserverLocation,
  RiseTransitSet,
  SolarSystemBodyState,
  Star,
} from '../astronomy/types';
import type { ThemeMode } from '../rendering/skyTheme';

export interface StarInspectorProps {
  stars: Star[];
  dsos: DeepSkyObject[];
  date: Date;
  observer: ObserverLocation;
  selectedTargetId: string | null;
  show24hPath: boolean;
  followSelected: boolean;
  maxMagnitude: number;
  applyRefraction: boolean;
  themeMode: ThemeMode;
  searchInputRef?: React.RefObject<HTMLInputElement>;
  onSelectTarget: (targetId: string | null) => void;
  onToggle24hPath: () => void;
  onFocusTarget: () => void;
  onToggleFollow: () => void;
  onJumpToDate: (date: Date) => void;
}

type CatalogCategory = 'all' | 'stars' | 'planets' | 'dso';

interface CatalogRowItem {
  targetId: string;
  kind: 'star' | 'body' | 'dso';
  name: string;
  subtitle: string;
  searchBlob: string;
  raHours: number;
  decDeg: number;
  altitudeDeg: number;
  azimuthDeg: number;
  visible: boolean;
  magnitude: number;
  dotColor: string;
  badgeText: string;
  distanceText: string;
  lore?: string;
  star?: Star;
  body?: SolarSystemBodyState;
  dso?: DeepSkyObject;
}

export function StarInspector({
  stars,
  dsos,
  date,
  observer,
  selectedTargetId,
  show24hPath,
  followSelected,
  maxMagnitude,
  applyRefraction,
  themeMode,
  searchInputRef,
  onSelectTarget,
  onToggle24hPath,
  onFocusTarget,
  onToggleFollow,
  onJumpToDate,
}: StarInspectorProps) {
  const [query, setQuery] = useState('');
  const [onlyVisible, setOnlyVisible] = useState(false);
  const [category, setCategory] = useState<CatalogCategory>('all');

  const catalogItems = useMemo<CatalogRowItem[]>(() => {
    const items: CatalogRowItem[] = [];

    // 1. Solar System bodies (Sun, Moon, 5 classical Planētai)
    const bodies = computeSolarSystemBodies(date, observer, applyRefraction);
    for (const body of bodies) {
      const dotColor =
        themeMode === 'nightVision'
          ? '#f87171'
          : themeMode === 'light'
            ? body.id === 'mars'
              ? '#B43D21'
              : '#8C5E14'
            : body.color;

      const distText =
        body.kind === 'moon' && body.distanceKm
          ? `${body.distanceKm.toLocaleString()} km`
          : `${body.distanceAU.toFixed(2)} AU`;

      const badgeText =
        body.kind === 'moon' && body.phaseName
          ? `${body.phaseName}`
          : body.kind === 'sun'
            ? 'G2V · Sun'
            : body.greekName;

      items.push({
        targetId: body.targetId,
        kind: 'body',
        name: `${body.symbol} ${body.name}`,
        subtitle:
          body.kind === 'moon' && body.phaseName
            ? `${body.greekName} · ${body.phaseName} (${Math.round((body.phaseFraction ?? 0) * 100)}%)`
            : `${body.greekName} · Solar System`,
        searchBlob: `${body.name} ${body.greekName} planet solar system ${body.kind}`.toLowerCase(),
        raHours: body.raHours,
        decDeg: body.decDeg,
        altitudeDeg: body.altitudeDeg,
        azimuthDeg: body.azimuthDeg,
        visible: body.visible,
        magnitude: body.magnitude,
        dotColor,
        badgeText,
        distanceText: distText,
        lore:
          body.elongationDeg !== undefined && body.kind !== 'sun'
            ? `Solar elongation ${body.elongationDeg.toFixed(1)}°${body.phaseFraction !== undefined ? ` · ${Math.round(body.phaseFraction * 100)}% illuminated` : ''}.`
            : 'Central star of the Solar System governing local twilight and seasons.',
        body,
      });
    }

    // 2. Catalog stars
    const starItems: CatalogRowItem[] = stars.map((star) => {
      const coords = equatorialToHorizontal(
        star.raHours,
        star.decDeg,
        date,
        observer.latitude,
        observer.longitude,
        { precess: true, refraction: applyRefraction }
      );
      const dotColor = spectralClassToThemeColor(star.spectralClass, themeMode);
      return {
        targetId: star.id,
        kind: 'star',
        name: star.name,
        subtitle: star.bayer
          ? `${star.bayer} · ${star.constellationName}`
          : `${star.constellationName} (${star.constellation})`,
        searchBlob:
          `${star.name} ${star.bayer ?? ''} ${star.constellation} ${star.constellationName} ${star.spectralType}`.toLowerCase(),
        raHours: star.raHours,
        decDeg: star.decDeg,
        altitudeDeg: coords.altitudeDeg,
        azimuthDeg: coords.azimuthDeg,
        visible: coords.altitudeDeg >= 0,
        magnitude: star.magnitude,
        dotColor,
        badgeText: star.spectralType,
        distanceText: `${star.distanceLy.toLocaleString()} ly`,
        lore: star.lore,
        star,
      };
    });
    starItems.sort((a, b) => a.magnitude - b.magnitude);
    items.push(...starItems);

    // 3. Bright Deep-Sky Objects
    const dsoItems: CatalogRowItem[] = dsos.map((dso) => {
      const coords = equatorialToHorizontal(
        dso.raHours,
        dso.decDeg,
        date,
        observer.latitude,
        observer.longitude,
        { precess: true, refraction: applyRefraction }
      );
      const dotColor =
        themeMode === 'nightVision'
          ? '#f87171'
          : themeMode === 'light'
            ? '#1B365D'
            : '#8FB4E8';
      return {
        targetId: dso.id,
        kind: 'dso',
        name: `${dso.messier} · ${dso.name}`,
        subtitle: `${dso.kind[0].toUpperCase()}${dso.kind.slice(1)} · ${dso.constellationName}`,
        searchBlob:
          `${dso.messier} ${dso.name} ${dso.kind} ${dso.constellation} ${dso.constellationName}`.toLowerCase(),
        raHours: dso.raHours,
        decDeg: dso.decDeg,
        altitudeDeg: coords.altitudeDeg,
        azimuthDeg: coords.azimuthDeg,
        visible: coords.altitudeDeg >= 0,
        magnitude: dso.magnitude,
        dotColor,
        badgeText: dso.kind.toUpperCase(),
        distanceText: `${dso.distanceLy.toLocaleString()} ly`,
        lore: dso.notes,
        dso,
      };
    });
    dsoItems.sort((a, b) => a.magnitude - b.magnitude);
    items.push(...dsoItems);

    return items;
  }, [stars, dsos, date, observer, applyRefraction, themeMode]);

  const selectedEntry = useMemo(
    () =>
      selectedTargetId
        ? catalogItems.find((item) => item.targetId === selectedTargetId) ?? null
        : null,
    [catalogItems, selectedTargetId]
  );

  const selectedRts = useMemo<RiseTransitSet | null>(() => {
    if (!selectedEntry) return null;
    const h0 =
      selectedEntry.body?.kind === 'sun'
        ? -0.8333
        : selectedEntry.body?.kind === 'moon'
          ? 0.125
          : -0.5667;
    return computeRiseTransitSet(
      selectedEntry.raHours,
      selectedEntry.decDeg,
      date,
      observer,
      h0,
      selectedEntry.kind !== 'body'
    );
  }, [selectedEntry, date, observer]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalogItems.filter((item) => {
      if (category === 'stars' && item.kind !== 'star') return false;
      if (category === 'planets' && item.kind !== 'body') return false;
      if (category === 'dso' && item.kind !== 'dso') return false;
      if (onlyVisible && !item.visible) return false;
      if (!q) return true;
      return item.searchBlob.includes(q);
    });
  }, [catalogItems, category, onlyVisible, query]);

  const starUpCount = useMemo(
    () => catalogItems.filter((item) => item.kind === 'star' && item.visible).length,
    [catalogItems]
  );

  const handleListKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (filteredItems.length === 0) return;
    const buttons = Array.from(
      e.currentTarget.querySelectorAll<HTMLButtonElement>('button.star-row')
    );
    const activeIdx = buttons.findIndex((b) => b === document.activeElement);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = buttons[Math.min(buttons.length - 1, activeIdx + 1)];
      next?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = buttons[Math.max(0, activeIdx - 1)];
      prev?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      buttons[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      buttons[buttons.length - 1]?.focus();
    }
  };

  const selectedFilteredOutByMag =
    selectedEntry?.kind === 'star' &&
    selectedEntry.visible &&
    selectedEntry.magnitude > maxMagnitude;

  return (
    <div className="drawer-fixed-shell">
      <div className="section-header">
        <span className="section-title">
          <Sparkles size={14} />
          Celestial Inspector
        </span>
        <span className="inspector-count-mono" title="Catalog stars currently above horizon">
          {starUpCount}/{stars.length} up
        </span>
      </div>

      {selectedEntry && (
        <div className="telemetry-card" aria-label="Selected celestial telemetry">
          <div className="telemetry-top">
            <div>
              <h2 className="telemetry-name">{selectedEntry.name}</h2>
              <div className="telemetry-sub">{selectedEntry.subtitle}</div>
            </div>
            <button
              type="button"
              className="icon-btn-sm"
              onClick={() => onSelectTarget(null)}
              aria-label="Deselect object"
              title="Deselect (Esc)"
            >
              <X size={14} />
            </button>
          </div>

          <div className="telemetry-badges">
            <span
              className={`status-badge ${selectedEntry.visible ? 'visible' : 'hidden'}`}
            >
              <span
                className={`vis-dot ${selectedEntry.visible ? 'up' : 'down'}`}
                style={{ width: 6, height: 6 }}
              />
              {selectedEntry.visible ? 'Above Horizon' : 'Below Horizon'}
            </span>

            <span
              className="spectral-badge"
              style={{
                color: selectedEntry.dotColor,
                borderColor: `${selectedEntry.dotColor}66`,
              }}
            >
              <span
                className="spectral-dot"
                style={{ backgroundColor: selectedEntry.dotColor }}
              />
              {selectedEntry.badgeText}
            </span>

            {selectedRts?.status === 'circumpolar' && (
              <span className="status-badge info">Circumpolar</span>
            )}
            {selectedRts?.status === 'never_rises' && (
              <span className="status-badge hidden">Never Rises</span>
            )}
          </div>

          {followSelected && !selectedEntry.visible && (
            <div className="telemetry-note">
              Follow lock paused while below horizon — click Follow to unlock.
            </div>
          )}

          {selectedFilteredOutByMag && (
            <div className="telemetry-note">
              Shown via selection (fainter than ≤ {maxMagnitude.toFixed(1)} mag filter).
            </div>
          )}

          <div className="telemetry-grid">
            <div className="telemetry-cell">
              <div className="telemetry-cell-label">Magnitude</div>
              <div className="telemetry-cell-value">
                {selectedEntry.magnitude.toFixed(2)} mag
              </div>
            </div>
            <div className="telemetry-cell">
              <div className="telemetry-cell-label">Distance</div>
              <div className="telemetry-cell-value">
                {selectedEntry.distanceText}
              </div>
            </div>
            <div className="telemetry-cell">
              <div className="telemetry-cell-label">RA</div>
              <div className="telemetry-cell-value">
                {formatHoursHMS(selectedEntry.raHours)}
              </div>
            </div>
            <div className="telemetry-cell">
              <div className="telemetry-cell-label">Dec</div>
              <div className="telemetry-cell-value">
                {formatDegreesDM(selectedEntry.decDeg)}
              </div>
            </div>
            <div className="telemetry-cell">
              <div className="telemetry-cell-label">Altitude</div>
              <div
                className="telemetry-cell-value"
                style={{
                  color: selectedEntry.visible
                    ? 'var(--accent-status)'
                    : 'var(--text-secondary)',
                }}
              >
                {selectedEntry.altitudeDeg >= 0 ? '+' : ''}
                {selectedEntry.altitudeDeg.toFixed(1)}°
              </div>
            </div>
            <div className="telemetry-cell">
              <div className="telemetry-cell-label">Azimuth</div>
              <div className="telemetry-cell-value">
                {selectedEntry.azimuthDeg.toFixed(1)}°{' '}
                {azimuthToCompass(selectedEntry.azimuthDeg)}
              </div>
            </div>
          </div>

          {selectedRts && (
            <div className="rts-strip" aria-label="Rise, transit, and set times">
              <div className="rts-item">
                <span className="rts-label">Rise</span>
                <span className="rts-val">
                  {selectedRts.riseDate
                    ? formatTimeHMUTC(selectedRts.riseDate)
                    : selectedRts.status === 'circumpolar'
                      ? 'Always up'
                      : '—'}
                </span>
              </div>
              <div className="rts-item">
                <span className="rts-label">
                  Transit ({selectedRts.maxAltitudeDeg >= 0 ? '+' : ''}
                  {selectedRts.maxAltitudeDeg.toFixed(0)}°)
                </span>
                <span className="rts-val">
                  {formatTimeHMUTC(selectedRts.transitDate)}
                </span>
              </div>
              <div className="rts-item">
                <span className="rts-label">Set</span>
                <span className="rts-val">
                  {selectedRts.setDate
                    ? formatTimeHMUTC(selectedRts.setDate)
                    : selectedRts.status === 'circumpolar'
                      ? 'Never sets'
                      : '—'}
                </span>
              </div>
            </div>
          )}

          {selectedEntry.lore && (
            <p className="telemetry-lore">{selectedEntry.lore}</p>
          )}

          <div className="telemetry-actions">
            {!selectedEntry.visible && selectedRts?.riseDate ? (
              <button
                type="button"
                className="obs-btn telemetry-action-btn primary"
                onClick={() => onJumpToDate(selectedRts.transitDate)}
                title="Jump simulation time to upper transit"
              >
                <Sunrise size={13} />
                <span>Transit</span>
              </button>
            ) : (
              <button
                type="button"
                className="obs-btn telemetry-action-btn"
                onClick={onFocusTarget}
                disabled={!selectedEntry.visible}
                title={
                  selectedEntry.visible
                    ? 'Zoom and center on target (F)'
                    : 'Target is currently below horizon'
                }
              >
                <Focus size={13} />
                <span>Focus</span>
              </button>
            )}

            <button
              type="button"
              className={`obs-btn telemetry-action-btn ${followSelected ? 'primary' : ''}`}
              onClick={onToggleFollow}
              disabled={!selectedEntry.visible && !followSelected}
              aria-pressed={followSelected}
              title={
                followSelected
                  ? 'Unlock camera follow (Shift+F)'
                  : selectedEntry.visible
                    ? 'Keep camera locked onto moving target (Shift+F)'
                    : 'Target is currently below horizon'
              }
            >
              <Crosshair size={13} />
              <span>{followSelected ? 'Unlock' : 'Follow'}</span>
            </button>

            <button
              type="button"
              className={`obs-btn telemetry-action-btn ${show24hPath ? 'primary' : ''}`}
              onClick={onToggle24hPath}
              aria-pressed={show24hPath}
              title="Toggle 24-hour trajectory path"
            >
              <Orbit size={13} />
              <span>24h Path</span>
            </button>
          </div>
        </div>
      )}

      <div className="search-wrap">
        <Search size={14} className="search-icon" />
        <input
          ref={searchInputRef}
          type="search"
          className="obs-input search-input"
          placeholder={`Search ${stars.length} stars, planets, DSOs… (/)`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search stars, planets, deep-sky objects, or constellations"
        />
      </div>

      <div className="category-tabs" role="tablist" aria-label="Catalog categories">
        {(
          [
            ['all', 'All'],
            ['stars', 'Stars'],
            ['planets', 'Planētai'],
            ['dso', 'DSOs'],
          ] as [CatalogCategory, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={category === key}
            className={`category-tab ${category === key ? 'active' : ''}`}
            onClick={() => setCategory(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="catalog-filter-row">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Compass size={12} />
          {filteredItems.length} objects
        </span>
        <div className="filter-pills">
          <button
            type="button"
            className={`filter-pill ${!onlyVisible ? 'active' : ''}`}
            onClick={() => setOnlyVisible(false)}
          >
            All
          </button>
          <button
            type="button"
            className={`filter-pill ${onlyVisible ? 'active' : ''}`}
            onClick={() => setOnlyVisible(true)}
          >
            Above Horizon
          </button>
        </div>
      </div>

      <div
        className="star-list"
        role="listbox"
        aria-label="Celestial catalog"
        onKeyDown={handleListKeyDown}
      >
        {filteredItems.length === 0 ? (
          <div className="empty-state">No celestial objects match your filter.</div>
        ) : (
          filteredItems.map((item) => {
            const isSelected = item.targetId === selectedTargetId;
            return (
              <button
                key={item.targetId}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`star-row ${isSelected ? 'selected' : ''}`}
                onClick={() => onSelectTarget(item.targetId)}
              >
                <div className="star-row-left">
                  <span
                    className={`vis-dot ${item.visible ? 'up' : 'down'}`}
                    title={item.visible ? 'Above horizon' : 'Below horizon'}
                  />
                  <div className="star-row-text">
                    <span className="star-row-name">{item.name}</span>
                    <span className="star-row-const">{item.subtitle}</span>
                  </div>
                </div>
                <div className="star-row-right">
                  <span
                    className="spectral-dot"
                    style={{ backgroundColor: item.dotColor }}
                    title={item.badgeText}
                  />
                  <span className="star-mag">
                    {item.magnitude.toFixed(2)}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
