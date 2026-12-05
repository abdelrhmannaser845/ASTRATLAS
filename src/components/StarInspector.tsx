import { useMemo, useState } from 'react';
import {
  Compass,
  Crosshair,
  Focus,
  Orbit,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  azimuthToCompass,
  equatorialToHorizontal,
  formatDegreesDM,
  formatHoursHMS,
  spectralClassToColor,
} from '../astronomy/coordinates';
import type {
  HorizontalCoords,
  ObserverLocation,
  Star,
} from '../astronomy/types';

export interface StarInspectorProps {
  stars: Star[];
  date: Date;
  observer: ObserverLocation;
  selectedStarId: string | null;
  show24hPath: boolean;
  followSelected: boolean;
  onSelectStar: (starId: string | null) => void;
  onToggle24hPath: () => void;
  onFocusStar: () => void;
  onToggleFollow: () => void;
}

interface StarWithCoords {
  star: Star;
  coords: HorizontalCoords;
  visible: boolean;
  color: string;
}

export function StarInspector({
  stars,
  date,
  observer,
  selectedStarId,
  show24hPath,
  followSelected,
  onSelectStar,
  onToggle24hPath,
  onFocusStar,
  onToggleFollow,
}: StarInspectorProps) {
  const [query, setQuery] = useState('');
  const [onlyVisible, setOnlyVisible] = useState(false);

  const enrichedStars = useMemo<StarWithCoords[]>(() => {
    return stars
      .map((star) => {
        const coords = equatorialToHorizontal(
          star.raHours,
          star.decDeg,
          date,
          observer.latitude,
          observer.longitude
        );
        return {
          star,
          coords,
          visible: coords.altitudeDeg >= 0,
          color: spectralClassToColor(star.spectralClass),
        };
      })
      .sort((a, b) => a.star.magnitude - b.star.magnitude);
  }, [stars, date, observer.latitude, observer.longitude]);

  const selectedEntry = useMemo(
    () =>
      selectedStarId
        ? enrichedStars.find((item) => item.star.id === selectedStarId) ?? null
        : null,
    [enrichedStars, selectedStarId]
  );

  const filteredStars = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedStars.filter((item) => {
      if (onlyVisible && !item.visible) return false;
      if (!q) return true;
      return (
        item.star.name.toLowerCase().includes(q) ||
        item.star.constellation.toLowerCase().includes(q) ||
        item.star.constellationName.toLowerCase().includes(q)
      );
    });
  }, [enrichedStars, query, onlyVisible]);

  const visibleCount = useMemo(
    () => enrichedStars.filter((item) => item.visible).length,
    [enrichedStars]
  );

  return (
    <div className="drawer-fixed-shell">
      <div className="section-header">
        <span className="section-title">
          <Sparkles size={14} />
          Star Inspector
        </span>
        <span
          style={{
            fontSize: 11,
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          {visibleCount}/{stars.length} up
        </span>
      </div>

      {selectedEntry && (
        <div className="telemetry-card" aria-label="Selected star telemetry">
          <div className="telemetry-top">
            <div>
              <h2 className="telemetry-name">{selectedEntry.star.name}</h2>
              <div className="telemetry-sub">
                {selectedEntry.star.constellationName} (
                {selectedEntry.star.constellation})
              </div>
            </div>
            <button
              type="button"
              className="icon-btn-sm"
              onClick={() => onSelectStar(null)}
              aria-label="Deselect star"
              title="Deselect star (Esc)"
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
                color: selectedEntry.color,
                borderColor: `${selectedEntry.color}55`,
              }}
            >
              <span
                className="spectral-dot"
                style={{ backgroundColor: selectedEntry.color }}
              />
              {selectedEntry.star.spectralType}
            </span>
          </div>

          <div className="telemetry-grid">
            <div className="telemetry-cell">
              <div className="telemetry-cell-label">Magnitude</div>
              <div className="telemetry-cell-value">
                {selectedEntry.star.magnitude.toFixed(2)} mag
              </div>
            </div>
            <div className="telemetry-cell">
              <div className="telemetry-cell-label">Distance</div>
              <div className="telemetry-cell-value">
                {selectedEntry.star.distanceLy.toLocaleString()} ly
              </div>
            </div>
            <div className="telemetry-cell">
              <div className="telemetry-cell-label">RA (J2000)</div>
              <div className="telemetry-cell-value">
                {formatHoursHMS(selectedEntry.star.raHours)}
              </div>
            </div>
            <div className="telemetry-cell">
              <div className="telemetry-cell-label">Dec (J2000)</div>
              <div className="telemetry-cell-value">
                {formatDegreesDM(selectedEntry.star.decDeg)}
              </div>
            </div>
            <div className="telemetry-cell">
              <div className="telemetry-cell-label">Altitude</div>
              <div
                className="telemetry-cell-value"
                style={{
                  color: selectedEntry.visible
                    ? 'var(--accent-emerald)'
                    : 'var(--text-secondary)',
                }}
              >
                {selectedEntry.coords.altitudeDeg >= 0 ? '+' : ''}
                {selectedEntry.coords.altitudeDeg.toFixed(1)}°
              </div>
            </div>
            <div className="telemetry-cell">
              <div className="telemetry-cell-label">Azimuth</div>
              <div className="telemetry-cell-value">
                {selectedEntry.coords.azimuthDeg.toFixed(1)}°{' '}
                {azimuthToCompass(selectedEntry.coords.azimuthDeg)}
              </div>
            </div>
          </div>

          <div className="telemetry-actions">
            <button
              type="button"
              className="obs-btn telemetry-action-btn"
              onClick={onFocusStar}
              disabled={!selectedEntry.visible}
              title={
                selectedEntry.visible
                  ? 'Zoom and center on star'
                  : 'Star is currently below horizon'
              }
            >
              <Focus size={13} />
              <span>Focus</span>
            </button>

            <button
              type="button"
              className={`obs-btn telemetry-action-btn ${followSelected ? 'primary' : ''}`}
              onClick={onToggleFollow}
              disabled={!selectedEntry.visible}
              aria-pressed={followSelected}
              title={
                selectedEntry.visible
                  ? 'Keep camera locked onto moving star'
                  : 'Star is currently below horizon'
              }
            >
              <Crosshair size={13} />
              <span>Follow</span>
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
          type="search"
          className="obs-input search-input"
          placeholder="Search star or constellation…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search stars by name or constellation"
        />
      </div>

      <div className="catalog-filter-row">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Compass size={12} />
          {filteredStars.length} stars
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

      <div className="star-list" role="listbox" aria-label="Star catalog">
        {filteredStars.length === 0 ? (
          <div className="empty-state">No stars match your filter.</div>
        ) : (
          filteredStars.map((item) => {
            const isSelected = item.star.id === selectedStarId;
            return (
              <button
                key={item.star.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`star-row ${isSelected ? 'selected' : ''}`}
                onClick={() => onSelectStar(item.star.id)}
              >
                <div className="star-row-left">
                  <span
                    className={`vis-dot ${item.visible ? 'up' : 'down'}`}
                    title={item.visible ? 'Above horizon' : 'Below horizon'}
                  />
                  <div className="star-row-text">
                    <span className="star-row-name">{item.star.name}</span>
                    <span className="star-row-const">
                      {item.star.constellationName} · {item.star.constellation}
                    </span>
                  </div>
                </div>
                <div className="star-row-right">
                  <span
                    className="spectral-dot"
                    style={{ backgroundColor: item.color }}
                    title={`Spectral ${item.star.spectralType}`}
                  />
                  <span className="star-mag">
                    {item.star.magnitude.toFixed(2)}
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
