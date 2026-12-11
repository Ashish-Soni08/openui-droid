"use client";

import * as React from "react";

interface ProtoControlsProps {
  rootRef: React.RefObject<HTMLDivElement | null>;
}

const EASING_OPTIONS = [
  { label: "Strong ease-out (0.32, 0.72, 0, 1)", value: "cubic-bezier(0.32, 0.72, 0, 1)" },
  { label: "Expo ease-out (0.23, 1, 0.32, 1)", value: "cubic-bezier(0.23, 1, 0.32, 1)" },
  { label: "Quint ease-out (0.22, 1, 0.36, 1)", value: "cubic-bezier(0.22, 1, 0.36, 1)" },
  { label: "Standard ease-in-out (0.4, 0, 0.2, 1)", value: "cubic-bezier(0.4, 0, 0.2, 1)" },
];

const SPEED_OPTIONS = [
  { label: "1x", multiplier: 1 },
  { label: "0.5x", multiplier: 2 },
  { label: "0.25x", multiplier: 4 },
];

const INITIAL_CONTROLS = {
  duration: 240,
  speedMultiplier: 1,
  ease: EASING_OPTIONS[0]!.value,
  blur: 14,
  stageMaxWidth: 1180,
};

export function ProtoControls({ rootRef }: ProtoControlsProps) {
  const [open, setOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  // Store values in refs and mutate CSS vars directly on rootRef so dragging never re-renders the active variant
  const valuesRef = React.useRef({ ...INITIAL_CONTROLS });

  const durationReadoutRef = React.useRef<HTMLSpanElement | null>(null);
  const blurReadoutRef = React.useRef<HTMLSpanElement | null>(null);
  const stageReadoutRef = React.useRef<HTMLSpanElement | null>(null);
  const [speedMultiplier, setSpeedMultiplier] = React.useState(INITIAL_CONTROLS.speedMultiplier);

  const syncCssVars = React.useCallback(() => {
    const el = rootRef.current;
    if (!el) return;
    const v = valuesRef.current;
    el.style.setProperty("--proto-duration", `${v.duration}ms`);
    el.style.setProperty("--proto-speed", String(v.speedMultiplier));
    el.style.setProperty("--proto-ease", v.ease);
    el.style.setProperty("--proto-blur", `${v.blur}px`);
    el.style.setProperty("--proto-stage-max-width", `${v.stageMaxWidth}px`);
  }, [rootRef]);

  React.useEffect(() => {
    syncCssVars();
  }, [syncCssVars]);

  const handleCopy = async () => {
    const v = valuesRef.current;
    const speedLabel =
      v.speedMultiplier === 1 ? "1x" : v.speedMultiplier === 2 ? "0.5x" : "0.25x";
    const summary = `duration: ${v.duration}ms · speed: ${speedLabel} · ease: ${v.ease} · blur: ${v.blur}px · stageMaxWidth: ${v.stageMaxWidth}px`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="proto-controls-wrap" data-testid="proto-controls">
      <button
        type="button"
        className="proto-controls-toggle"
        data-testid="proto-controls-toggle"
        aria-expanded={open}
        aria-label={open ? "Close prototype controls" : "Open prototype controls"}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span aria-hidden="true">⚙</span>
        <span>Controls</span>
      </button>

      {open && (
        <section className="proto-controls-panel" aria-label="Prototype CSS variable controls">
          <div className="proto-controls-row">
            <div className="proto-controls-header">
              <label htmlFor="proto-ctrl-duration" className="proto-controls-label">
                Entrance &amp; drawer duration
              </label>
              <span ref={durationReadoutRef} className="proto-controls-value">
                {INITIAL_CONTROLS.duration}ms
              </span>
            </div>
            <input
              id="proto-ctrl-duration"
              type="range"
              min={80}
              max={520}
              step={10}
              defaultValue={INITIAL_CONTROLS.duration}
              className="proto-controls-range"
              onInput={(e) => {
                const next = Number((e.target as HTMLInputElement).value);
                valuesRef.current.duration = next;
                if (durationReadoutRef.current) {
                  durationReadoutRef.current.textContent = `${next}ms`;
                }
                syncCssVars();
              }}
            />
          </div>

          <div className="proto-controls-row">
            <div className="proto-controls-header">
              <span className="proto-controls-label">Motion speed</span>
              <span className="proto-controls-value">
                {speedMultiplier === 1 ? "1x" : speedMultiplier === 2 ? "0.5x" : "0.25x"}
              </span>
            </div>
            <div className="proto-controls-speeds" role="group" aria-label="Motion speed multiplier">
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  className="proto-controls-speed-btn"
                  data-active={speedMultiplier === opt.multiplier ? "true" : "false"}
                  onClick={() => {
                    valuesRef.current.speedMultiplier = opt.multiplier;
                    setSpeedMultiplier(opt.multiplier);
                    syncCssVars();
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="proto-controls-row">
            <label htmlFor="proto-ctrl-ease" className="proto-controls-label">
              Easing curve
            </label>
            <select
              id="proto-ctrl-ease"
              defaultValue={INITIAL_CONTROLS.ease}
              className="proto-controls-select"
              onChange={(e) => {
                valuesRef.current.ease = e.target.value;
                syncCssVars();
              }}
            >
              {EASING_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="proto-controls-row">
            <div className="proto-controls-header">
              <label htmlFor="proto-ctrl-blur" className="proto-controls-label">
                Dock &amp; drawer blur
              </label>
              <span ref={blurReadoutRef} className="proto-controls-value">
                {INITIAL_CONTROLS.blur}px
              </span>
            </div>
            <input
              id="proto-ctrl-blur"
              type="range"
              min={0}
              max={24}
              step={1}
              defaultValue={INITIAL_CONTROLS.blur}
              className="proto-controls-range"
              onInput={(e) => {
                const next = Number((e.target as HTMLInputElement).value);
                valuesRef.current.blur = next;
                if (blurReadoutRef.current) {
                  blurReadoutRef.current.textContent = `${next}px`;
                }
                syncCssVars();
              }}
            />
          </div>

          <div className="proto-controls-row">
            <div className="proto-controls-header">
              <label htmlFor="proto-ctrl-stage" className="proto-controls-label">
                Stage max-width
              </label>
              <span ref={stageReadoutRef} className="proto-controls-value">
                {INITIAL_CONTROLS.stageMaxWidth}px
              </span>
            </div>
            <input
              id="proto-ctrl-stage"
              type="range"
              min={920}
              max={1440}
              step={20}
              defaultValue={INITIAL_CONTROLS.stageMaxWidth}
              className="proto-controls-range"
              onInput={(e) => {
                const next = Number((e.target as HTMLInputElement).value);
                valuesRef.current.stageMaxWidth = next;
                if (stageReadoutRef.current) {
                  stageReadoutRef.current.textContent = `${next}px`;
                }
                syncCssVars();
              }}
            />
          </div>

          <button
            type="button"
            className="proto-controls-copy"
            data-testid="proto-controls-copy"
            onClick={() => void handleCopy()}
          >
            {copied ? "Copied CSS values" : "Copy values"}
          </button>
        </section>
      )}
    </div>
  );
}
