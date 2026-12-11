"use client";

import * as React from "react";

export interface ProtoVariantMeta {
  id: number;
  name: string;
}

interface ProtoPickerProps {
  variants: ProtoVariantMeta[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onReplay: () => void;
  position?: "bottom" | "top";
}

export function ProtoPicker({
  variants,
  activeIndex,
  onSelect,
  onReplay,
  position = "top",
}: ProtoPickerProps) {
  const pickerRef = React.useRef<HTMLElement | null>(null);
  const highlightRef = React.useRef<HTMLSpanElement | null>(null);
  const itemRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const [ready, setReady] = React.useState(false);

  const moveHighlight = React.useCallback(() => {
    const el = itemRefs.current[activeIndex];
    const hl = highlightRef.current;
    if (!el || !hl) return;
    hl.style.width = `${el.offsetWidth}px`;
    hl.style.transform = `translateX(${el.offsetLeft}px)`;
  }, [activeIndex]);

  React.useLayoutEffect(() => {
    moveHighlight();
  }, [moveHighlight]);

  React.useEffect(() => {
    const raf1 = requestAnimationFrame(() => {
      moveHighlight();
      requestAnimationFrame(() => setReady(true));
    });
    window.addEventListener("resize", moveHighlight);
    return () => {
      cancelAnimationFrame(raf1);
      window.removeEventListener("resize", moveHighlight);
    };
  }, [moveHighlight]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const num = Number.parseInt(e.key, 10);
      if (num >= 1 && num <= variants.length) {
        onSelect(num - 1);
      } else if (e.key === "ArrowRight") {
        onSelect((activeIndex + 1) % variants.length);
      } else if (e.key === "ArrowLeft") {
        onSelect((activeIndex - 1 + variants.length) % variants.length);
      } else if (e.key === "r" || e.key === "R") {
        onReplay();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, onReplay, onSelect, variants.length]);

  return (
    <nav
      ref={pickerRef}
      className="proto-picker"
      data-position={position === "top" ? "top" : undefined}
      data-ready={ready ? "" : undefined}
      aria-label="Prototype variants"
    >
      <span ref={highlightRef} className="proto-picker-highlight" aria-hidden="true" />
      {variants.map((variant, idx) => {
        const isActive = idx === activeIndex;
        return (
          <button
            key={variant.id}
            ref={(node) => {
              itemRefs.current[idx] = node;
            }}
            type="button"
            className="proto-picker-item"
            data-testid={`proto-picker-v${variant.id}`}
            data-active={isActive ? "" : undefined}
            aria-current={isActive ? "true" : undefined}
            onClick={() => onSelect(idx)}
          >
            {variant.name}
          </button>
        );
      })}
      <span className="proto-picker-divider" aria-hidden="true" />
      <button
        type="button"
        className="proto-picker-item proto-picker-replay"
        data-testid="proto-picker-replay"
        aria-label="Replay animation (R)"
        onClick={onReplay}
      >
        ↻
      </button>
    </nav>
  );
}
