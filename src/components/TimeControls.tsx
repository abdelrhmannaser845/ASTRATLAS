import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { formatHoursHMS, getLSTHours } from '../astronomy/coordinates';
import type { ObserverLocation } from '../astronomy/types';

export interface TimeControlsProps {
  date: Date;
  isPlaying: boolean;
  speedMultiplier: number;
  observer: ObserverLocation;
  onTogglePlay: () => void;
  onChangeSpeed: (speed: number) => void;
  onChangeDate: (date: Date) => void;
  onStepMinutes: (minutes: number) => void;
  onResetNow: () => void;
}

export const SPEED_PRESETS: number[] = [-3600, -600, 1, 60, 600, 3600, 14400];

function toDatetimeLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatUTC(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())} UTC`;
}

export function TimeControls({
  date,
  isPlaying,
  speedMultiplier,
  observer,
  onTogglePlay,
  onChangeSpeed,
  onChangeDate,
  onStepMinutes,
  onResetNow,
}: TimeControlsProps) {
  const [draftDateStr, setDraftDateStr] = useState<string>('');
  const isEditingRef = useRef<boolean>(false);

  const lstHours = getLSTHours(date, observer.longitude);
  const displayDateValue = isEditingRef.current
    ? draftDateStr
    : toDatetimeLocalValue(date);

  const statusKind = !isPlaying
    ? 'paused'
    : speedMultiplier === 1
      ? 'live'
      : 'timelapse';
  const statusLabel = !isPlaying
    ? 'PAUSED'
    : speedMultiplier === 1
      ? 'LIVE 1x'
      : 'TIMELAPSE';

  const handleDateFocus = () => {
    isEditingRef.current = true;
    setDraftDateStr(toDatetimeLocalValue(date));
  };

  const handleDateBlur = () => {
    isEditingRef.current = false;
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setDraftDateStr(val);
    if (!val) return;
    const parsed = new Date(val);
    if (!Number.isNaN(parsed.getTime())) {
      onChangeDate(parsed);
    }
  };

  return (
    <div
      className="time-controls-bar glass-panel"
      role="region"
      aria-label="Simulation time controls"
    >
      <div className="time-play-cluster">
        <button
          type="button"
          className="icon-btn-sm"
          onClick={() => onStepMinutes(-15)}
          aria-label="Step back 15 minutes"
          title="Step back 15m (←)"
        >
          <ChevronLeft size={14} />
        </button>

        <button
          type="button"
          className="time-play-btn"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
          title={isPlaying ? 'Pause simulation (Space)' : 'Play simulation (Space)'}
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} />}
        </button>

        <button
          type="button"
          className="icon-btn-sm"
          onClick={() => onStepMinutes(15)}
          aria-label="Step forward 15 minutes"
          title="Step forward 15m (→)"
        >
          <ChevronRight size={14} />
        </button>

        <span className={`time-status-pill ${statusKind}`}>
          <span className="time-status-dot" />
          {statusLabel}
        </span>
      </div>

      <div className="speed-group" role="group" aria-label="Simulation speed presets">
        {SPEED_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            className={`speed-btn ${speedMultiplier === preset ? 'active' : ''}`}
            onClick={() => onChangeSpeed(preset)}
            aria-pressed={speedMultiplier === preset}
          >
            {preset}x
          </button>
        ))}
      </div>

      <div className="time-input-group">
        <input
          type="datetime-local"
          className="datetime-input"
          value={displayDateValue}
          onFocus={handleDateFocus}
          onBlur={handleDateBlur}
          onChange={handleDateChange}
          aria-label="Simulation date and time"
        />
        <button
          type="button"
          className="obs-btn"
          style={{ height: 30, padding: '0 9px' }}
          onClick={onResetNow}
          title="Reset to current time"
        >
          <RotateCcw size={12} />
          <span>Now</span>
        </button>
      </div>

      <div className="time-readouts">
        <div className="time-readout-item">
          <span className="time-readout-label">UTC Time</span>
          <span className="time-readout-value">{formatUTC(date)}</span>
        </div>
        <div className="time-readout-item">
          <span className="time-readout-label">Local Sidereal</span>
          <span className="time-readout-value lst">{formatHoursHMS(lstHours)}</span>
        </div>
      </div>
    </div>
  );
}
