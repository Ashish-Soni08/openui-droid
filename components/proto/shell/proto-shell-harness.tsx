"use client";

import * as React from "react";
import { ProtoPicker, type ProtoVariantMeta } from "@/components/proto/shell/proto-picker";
import { ProtoControls } from "@/components/proto/shell/proto-controls";
import { VariantBaselineRail } from "@/components/proto/shell/variant-baseline-rail";
import { VariantSpatialStage } from "@/components/proto/shell/variant-spatial-stage";
import { VariantEditorialWorkbench } from "@/components/proto/shell/variant-editorial-workbench";

const VARIANTS: ProtoVariantMeta[] = [
  { id: 1, name: "Baseline Rail" },
  { id: 2, name: "Spatial Stage" },
  { id: 3, name: "Editorial Workbench" },
];

interface ProtoShellHarnessProps {
  initialVariantIndex: number;
}

export function ProtoShellHarness({ initialVariantIndex }: ProtoShellHarnessProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = React.useState<number>(initialVariantIndex);
  const [replayCount, setReplayCount] = React.useState<number>(0);

  const handleSelect = React.useCallback((nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= VARIANTS.length) return;
    setActiveIndex(nextIndex);
    setReplayCount((c) => c + 1);
    const url = new URL(window.location.href);
    url.searchParams.set("v", String(nextIndex + 1));
    window.history.replaceState(null, "", url.toString());
  }, []);

  const handleReplay = React.useCallback(() => {
    setReplayCount((c) => c + 1);
  }, []);

  return (
    <div ref={rootRef} className="proto-root relative h-screen w-screen overflow-hidden">
      {/* Instant variant mount — keyed by variant + replay so entrance animations re-trigger on switch or R */}
      <div key={`${activeIndex}-${replayCount}`} className="h-full w-full">
        {activeIndex === 0 ? (
          <VariantBaselineRail />
        ) : activeIndex === 1 ? (
          <VariantSpatialStage />
        ) : (
          <VariantEditorialWorkbench />
        )}
      </div>

      {/* Verbatim PICKER.md dark-glass pill at top-center (Spatial Stage occupies bottom-center dock) */}
      <ProtoPicker
        variants={VARIANTS}
        activeIndex={activeIndex}
        onSelect={handleSelect}
        onReplay={handleReplay}
        position="top"
      />

      {/* Minimal neutral CONTROLS.md CSS-variable panel at top-right, clear of top-center picker */}
      <ProtoControls rootRef={rootRef} />
    </div>
  );
}
