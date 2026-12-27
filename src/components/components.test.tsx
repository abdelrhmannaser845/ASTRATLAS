// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEEP_SKY_OBJECTS } from '../data/deepSky';
import { STARS } from '../data/stars';
import { DEFAULT_DISPLAY_SETTINGS } from '../utils/persistence';
import { DisplayToggles } from './DisplayToggles';
import { LocationPanel } from './LocationPanel';
import { StarInspector } from './StarInspector';

afterEach(() => {
  cleanup();
});

describe('LocationPanel', () => {
  it('allows typing partial negative coordinates without snapping back', () => {
    const onChange = vi.fn();
    render(
      <LocationPanel
        observer={{ name: 'Athens', latitude: 37.9733, longitude: 23.7181 }}
        onChangeObserver={onChange}
      />
    );

    const latInput = screen.getByLabelText(/latitude in degrees/i) as HTMLInputElement;
    fireEvent.change(latInput, { target: { value: '-' } });
    expect(latInput.value).toBe('-');
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.change(latInput, { target: { value: '-33.8688' } });
    expect(onChange).toHaveBeenCalledWith({
      name: 'Custom Coordinates',
      latitude: -33.8688,
      longitude: 23.7181,
    });
  });

  it('shows validation alert for out-of-range latitude', () => {
    render(
      <LocationPanel
        observer={{ name: 'Athens', latitude: 37.9733, longitude: 23.7181 }}
        onChangeObserver={vi.fn()}
      />
    );
    const latInput = screen.getByLabelText(/latitude in degrees/i);
    fireEvent.change(latInput, { target: { value: '95' } });
    expect(screen.getByRole('alert')).toHaveTextContent(/between -90° and \+90°/i);
  });
});

describe('DisplayToggles', () => {
  it('enforces mutual exclusion between Pentelic Marble and Night Vision', () => {
    const onChange = vi.fn();
    render(
      <DisplayToggles
        settings={{ ...DEFAULT_DISPLAY_SETTINGS, lightMode: true, nightVision: false }}
        onChangeSettings={onChange}
      />
    );

    fireEvent.click(screen.getByRole('switch', { name: /night vision/i }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ nightVision: true, lightMode: false })
    );
  });

  it('switches sky dome projection mode', () => {
    const onChange = vi.fn();
    render(
      <DisplayToggles
        settings={DEFAULT_DISPLAY_SETTINGS}
        onChangeSettings={onChange}
      />
    );
    fireEvent.change(screen.getByLabelText(/dome projection/i), {
      target: { value: 'stereographic' },
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ projection: 'stereographic' })
    );
  });
});

describe('StarInspector', () => {
  const observer = { name: 'Athens', latitude: 37.9733, longitude: 23.7181 };
  const date = new Date('2026-12-27T20:00:00Z');

  it('keeps Follow unlockable when a followed target is below the horizon', () => {
    const onToggleFollow = vi.fn();
    render(
      <StarInspector
        stars={STARS}
        dsos={DEEP_SKY_OBJECTS}
        date={date}
        observer={observer}
        selectedTargetId="acrux" // Never rises in Athens
        show24hPath={true}
        followSelected={true}
        maxMagnitude={4.5}
        applyRefraction={true}
        themeMode="dark"
        onSelectTarget={vi.fn()}
        onToggle24hPath={vi.fn()}
        onFocusTarget={vi.fn()}
        onToggleFollow={onToggleFollow}
        onJumpToDate={vi.fn()}
      />
    );

    expect(screen.getByText(/never rises/i)).toBeInTheDocument();
    const unlockBtn = screen.getByRole('button', { name: /unlock/i });
    expect(unlockBtn).not.toBeDisabled();
    fireEvent.click(unlockBtn);
    expect(onToggleFollow).toHaveBeenCalledTimes(1);
  });

  it('filters Planētai and displays Bayer designation & RTS strip for stars', () => {
    render(
      <StarInspector
        stars={STARS}
        dsos={DEEP_SKY_OBJECTS}
        date={date}
        observer={observer}
        selectedTargetId="sirius"
        show24hPath={true}
        followSelected={false}
        maxMagnitude={4.5}
        applyRefraction={true}
        themeMode="light"
        onSelectTarget={vi.fn()}
        onToggle24hPath={vi.fn()}
        onFocusTarget={vi.fn()}
        onToggleFollow={vi.fn()}
        onJumpToDate={vi.fn()}
      />
    );

    expect(screen.getAllByText(/α canis majoris/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByLabelText(/rise, transit, and set times/i)).toBeInTheDocument();
    // Verify Pentelic Marble spectral badge uses high-contrast ink (not washed-out starlight)
    const badge = screen.getByText('A1V');
    expect(badge).toHaveStyle({ color: 'rgb(36, 70, 117)' });

    fireEvent.click(screen.getByRole('tab', { name: /planētai/i }));
    expect(screen.getByText(/jupiter/i)).toBeInTheDocument();
    expect(screen.getByText(/moon/i)).toBeInTheDocument();
  });
});
