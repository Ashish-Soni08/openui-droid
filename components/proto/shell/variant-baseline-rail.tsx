"use client";

import { WorkspaceShell } from "@/components/workspace-shell";

/**
 * Variant 1: Baseline Rail
 * Axis: persistent left sidebar + 48px toolbar + bottom prompt bar.
 * Renders the current shipped WorkspaceShell completely unchanged as the true baseline control.
 */
export function VariantBaselineRail() {
  return <WorkspaceShell />;
}
