"use client";

import * as React from "react";
import { Renderer } from "@openuidev/react-lang";
import { ThemeProvider as OpenUIThemeProvider } from "@openuidev/intelligent-ui-library";
import { library as openuiLibrary } from "@/src/lib/openui-library";
import { DroidInteractionDialog } from "@/components/droid-interaction-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  PROTO_STUDIO_PRESETS,
  useProtoWorkspace,
} from "@/components/proto/shell/use-proto-workspace";
import {
  Code2,
  Command,
  FolderGit2,
  Home,
  Moon,
  Paperclip,
  PanelLeft,
  Play,
  Send,
  Sparkles,
  Sun,
  Terminal,
  UploadCloud,
  Wand2,
  X,
} from "lucide-react";

/**
 * Variant 2: Spatial Stage
 * Axis: zero-chrome full-viewport canvas + floating command/drop dock + slide-over workspace drawer.
 * Maximum "Burn The Chat" posture — no permanent sidebar; studio or entry canvas owns 100% of the viewport.
 */
export function VariantSpatialStage() {
  const ws = useProtoWorkspace({ initialView: "studio", initialStudio: "pdf" });
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [showSnapshot, setShowSnapshot] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Close drawer cleanly on Escape
  React.useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const repoShortName = React.useMemo(() => {
    const clean = ws.workspacePath.replace(/\/+$/, "");
    const parts = clean.split("/");
    return parts[parts.length - 1] || "workspace";
  }, [ws.workspacePath]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    ws.setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void ws.handleFileUpload(file);
  };

  return (
    <div
      data-testid="proto-variant-spatial"
      className="relative flex h-screen w-screen flex-col overflow-hidden bg-background text-foreground"
      onDragOver={(e) => {
        e.preventDefault();
        ws.setIsDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) ws.setIsDragging(false);
      }}
      onDrop={handleDrop}
    >
      {/* Hidden file picker */}
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void ws.handleFileUpload(file);
          e.target.value = "";
        }}
      />

      {/* Minimal Floating Top-Left Pill — leaves top-center completely clear for picker */}
      <div className="pointer-events-none fixed top-4 left-4 z-30 flex items-center gap-1.5">
        <div className="pointer-events-auto surface-raised flex items-center gap-1 rounded-full bg-card/90 p-1 backdrop-blur-md">
          <button
            type="button"
            data-testid="spatial-drawer-toggle"
            aria-label="Open workspace settings drawer"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-8 items-center gap-2 rounded-full px-3 text-xs font-medium text-foreground transition-colors duration-150 ease-out hover:bg-muted active:scale-[0.96]"
          >
            <PanelLeft className="size-3.5 shrink-0" />
            <span className="max-w-[140px] truncate font-mono text-[11px]" title={ws.workspacePath}>
              {repoShortName}
            </span>
          </button>

          <span className="h-4 w-px bg-border" aria-hidden="true" />

          <button
            type="button"
            data-testid="spatial-entry-toggle"
            aria-label={ws.viewMode === "entry" ? "Return to active studio" : "Open spatial entry canvas"}
            onClick={() => ws.setViewMode(ws.viewMode === "entry" ? "studio" : "entry")}
            className={`inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-colors duration-150 ease-out active:scale-[0.96] ${
              ws.viewMode === "entry"
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Home className="size-3.5" />
            <span>{ws.viewMode === "entry" ? "Entry" : "Canvas"}</span>
          </button>

          <button
            type="button"
            aria-label="Toggle color theme"
            onClick={ws.toggleTheme}
            className="relative inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 ease-out hover:bg-muted hover:text-foreground active:scale-[0.96] before:absolute before:-inset-1.5"
          >
            {ws.openuiMode === "dark" ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
          </button>
        </div>
      </div>

      {/* Minimal Floating Top-Right Utility Pill — clear of top-center picker & top:64px controls */}
      <div className="pointer-events-none fixed top-4 right-4 z-30 flex items-center gap-1.5">
        <div className="pointer-events-auto surface-raised flex items-center gap-1 rounded-full bg-card/90 p-1 backdrop-blur-md">
          <span
            className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 font-mono text-[10px] font-medium ${
              ws.demoMode ? "text-muted-foreground" : "text-emerald-600 dark:text-emerald-400"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${
                ws.isStreaming
                  ? "animate-pulse bg-amber-500"
                  : ws.demoMode
                    ? "bg-foreground/50"
                    : "bg-emerald-500"
              }`}
            />
            {ws.demoMode ? "DEMO" : "LIVE"}
          </span>

          {ws.viewMode === "studio" && ws.activePreset && (
            <button
              type="button"
              data-testid="spatial-quick-agent-btn"
              onClick={() => void ws.handleRunAgentUiCommand(ws.activePreset!.agentHint)}
              className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full bg-muted/70 px-3 text-xs font-medium text-foreground transition-colors duration-150 ease-out hover:bg-muted active:scale-[0.96]"
            >
              <Play className="size-3" />
              <span>{ws.activePreset.agentHint}</span>
            </button>
          )}

          <button
            type="button"
            aria-label="Toggle raw OpenUI Lang source"
            aria-expanded={ws.showRawOpenUI}
            onClick={() => ws.setShowRawOpenUI((v) => !v)}
            className={`relative inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-xs font-medium transition-colors duration-150 ease-out active:scale-[0.96] before:absolute before:-inset-1 ${
              ws.showRawOpenUI
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Code2 className="size-3.5" />
            <span>Lang</span>
          </button>
        </div>
      </div>

      {/* Full-Viewport Stage — zero permanent sidebar */}
      <main className="flex-1 overflow-y-auto px-6 pt-18 pb-40">
        <div className="proto-stage-container proto-enter mx-auto w-full space-y-5">
          {ws.agentFeedback && (
            <div
              role="status"
              aria-live="polite"
              data-testid="spatial-feedback-banner"
              className="surface-raised flex items-center justify-between gap-3 rounded-xl bg-card px-4 py-2 text-xs"
            >
              <span
                className={`truncate font-mono text-[11px] ${
                  ws.agentFeedback.ok
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-amber-700 dark:text-amber-400"
                }`}
              >
                createAgent() → {ws.agentFeedback.text}
              </span>
              <button
                type="button"
                aria-label="Dismiss status message"
                onClick={() => ws.setAgentFeedback(null)}
                className="relative inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground before:absolute before:-inset-2"
              >
                <X className="size-3.5" />
              </button>
            </div>
          )}

          {ws.viewMode === "entry" || !ws.activeThread?.openuiProgram ? (
            <section
              data-testid="spatial-entry-view"
              aria-label="Spatial entry canvas"
              className="mx-auto max-w-4xl space-y-7 pt-6"
            >
              <div className="space-y-2.5 text-center">
                <div className="mx-auto inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-[11px] text-muted-foreground">
                  <FolderGit2 className="size-3.5 shrink-0" />
                  <span className="truncate" title={ws.workspacePath}>
                    {ws.workspacePath}
                  </span>
                </div>
                <h1 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight leading-[1.14]">
                  Drop an artifact or summon a studio — skip the chat column
                </h1>
                <p className="mx-auto max-w-prose text-sm leading-relaxed text-muted-foreground [text-wrap:pretty]">
                  Factory Droid streams the interactive surface for PDFs, git diffs, screenshots,
                  telemetry tables, audio, or video straight onto an unencumbered canvas.
                </p>
              </div>

              {/* Concentric drop target: outer rounded-2xl (16px) - p-2 (8px) = inner rounded-lg (8px) */}
              <div className="surface-raised rounded-2xl bg-card p-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-6 py-8 text-center transition-[background-color,border-color] duration-150 ease-out hover:border-foreground/40 hover:bg-muted/55 active:scale-[0.99]"
                >
                  <UploadCloud className="size-6 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">
                    Drop any file anywhere on this stage, or browse from disk
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    PDF · Git Diff · PNG/WebP · CSV/XLSX · MP4 · WAV
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {PROTO_STUDIO_PRESETS.slice(0, 6).map((preset) => {
                  const Icon = preset.icon;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`spatial-entry-card-${preset.id}`}
                      onClick={() =>
                        void ws.runStudioTurn({
                          prompt: preset.prompt,
                          explicitModality: preset.id,
                          titleOverride: preset.worstTitle,
                        })
                      }
                      className="surface-raised proto-card-hover flex flex-col items-start gap-2 rounded-xl bg-card p-4 text-left active:scale-[0.98] transition-transform duration-150 ease-out"
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="inline-flex size-8 items-center justify-center rounded-lg bg-muted text-foreground">
                          <Icon className="size-4" />
                        </span>
                        <span className="whitespace-nowrap rounded-full border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                          {preset.badge}
                        </span>
                      </div>
                      <div className="text-sm font-semibold leading-snug text-foreground line-clamp-2">
                        {preset.worstTitle}
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground line-clamp-2 [text-wrap:pretty]">
                        {preset.summary}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : (
            <div className="space-y-4">
              {/* Calm Floating Title Metadata above Full-Bleed Studio */}
              <div className="flex flex-wrap items-baseline justify-between gap-3 px-1">
                <div className="min-w-0 flex-1 space-y-1">
                  <h1 className="text-base font-semibold tracking-tight leading-snug text-foreground">
                    {ws.activeThread.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
                    <span className="max-w-lg truncate" title={ws.workspacePath}>
                      {ws.workspacePath}
                    </span>
                    {ws.activeThread.toolTrace.map((t, idx) => (
                      <span
                        key={`${t.name}-${idx}`}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded bg-muted/70 px-1.5 py-0.5 text-[10px]"
                      >
                        <span
                          className={`size-1.5 rounded-full ${
                            t.status === "running"
                              ? "animate-pulse bg-amber-500"
                              : t.status === "error"
                                ? "bg-rose-500"
                                : "bg-emerald-500"
                          }`}
                        />
                        {t.name}
                      </span>
                    ))}
                  </div>
                </div>
                <span className="shrink-0 whitespace-nowrap font-mono text-[11px] text-muted-foreground tabular-nums">
                  {ws.agentControls.length} ui-sdk controls · {ws.activeThread.updatedAt}
                </span>
              </div>

              <OpenUIThemeProvider mode={ws.openuiMode}>
                <div className="openui-canvas" data-testid="spatial-openui-canvas">
                  <Renderer
                    response={ws.activeThread.openuiProgram}
                    library={openuiLibrary}
                    isStreaming={ws.isStreaming}
                    onAction={(evt) => {
                      const msg =
                        typeof evt === "object" && evt && "humanFriendlyMessage" in evt
                          ? String(
                              (evt as { humanFriendlyMessage?: string }).humanFriendlyMessage ?? "",
                            )
                          : "";
                      if (msg && ws.activeThread) {
                        void ws.runStudioTurn({
                          prompt: msg,
                          reuseThreadId: ws.activeThread.id,
                        });
                      }
                    }}
                  />
                </div>
              </OpenUIThemeProvider>

              {ws.showRawOpenUI && (
                <div className="surface-raised rounded-xl bg-card p-3.5">
                  <div className="mb-1.5 font-mono text-[11px] font-semibold text-muted-foreground">
                    Validated OpenUI Lang Program
                  </div>
                  <pre className="code-scroll max-h-64 overflow-auto font-mono text-xs leading-relaxed text-foreground/85">
                    {ws.activeThread.openuiProgram}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Bottom-Center Floating Command + Drop Dock (concentric radii: rounded-2xl p-2 -> rounded-lg) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4">
      <div
        data-testid="spatial-command-dock"
        className="proto-dock-surface surface-raised pointer-events-auto w-[min(780px,100%)] rounded-2xl bg-card/88 p-2"
      >
        <div className="flex items-center justify-between gap-2 pb-1.5 px-1">
          <nav aria-label="Quick studio switcher" className="flex items-center gap-1 overflow-x-auto">
            {PROTO_STUDIO_PRESETS.map((preset) => {
              const Icon = preset.icon;
              const active =
                ws.viewMode === "studio" && ws.activeThread?.modality === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`spatial-dock-studio-${preset.id}`}
                  aria-current={active ? "page" : undefined}
                  onClick={() =>
                    void ws.runStudioTurn({
                      prompt: preset.prompt,
                      explicitModality: preset.id,
                      titleOverride: preset.worstTitle,
                    })
                  }
                  className={`inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium transition-colors duration-150 ease-out active:scale-[0.96] ${
                    active
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="size-3.5" />
                  <span>{preset.shortLabel}</span>
                </button>
              );
            })}
          </nav>

          {ws.demoMode && ws.activeThreadId && (
            <div className="hidden shrink-0 items-center gap-1 sm:flex">
              <button
                type="button"
                data-testid="spatial-sim-qa"
                onClick={() => void ws.interactionHook.simulate("question")}
                className="inline-flex h-7 items-center whitespace-nowrap rounded-lg border border-border bg-background/70 px-2 text-[11px] font-medium text-muted-foreground transition-colors duration-150 ease-out hover:bg-muted hover:text-foreground active:scale-[0.96]"
              >
                Q&amp;A
              </button>
              <button
                type="button"
                data-testid="spatial-sim-spec"
                onClick={() => void ws.interactionHook.simulate("spec_approval")}
                className="inline-flex h-7 items-center whitespace-nowrap rounded-lg border border-border bg-background/70 px-2 text-[11px] font-medium text-muted-foreground transition-colors duration-150 ease-out hover:bg-muted hover:text-foreground active:scale-[0.96]"
              >
                Spec
              </button>
            </div>
          )}
        </div>

        <form onSubmit={ws.handlePromptSubmit} className="flex items-center gap-1.5">
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="size-10 shrink-0 rounded-lg"
            aria-label="Upload file to open its studio"
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip className="size-4" />
          </Button>
          <Input
            aria-label="Ask Factory Droid to open or transform a studio"
            spellCheck={false}
            autoComplete="off"
            className="h-10 flex-1 rounded-lg bg-background/90 text-base"
            placeholder="Ask Droid to review a diff, profile CSV, or drop any file…"
            value={ws.promptInput}
            onChange={(e) => ws.setPromptInput(e.target.value)}
          />
          <Button
            type="submit"
            disabled={ws.isStreaming}
            className="h-10 shrink-0 rounded-lg px-4 active:scale-[0.96] transition-transform duration-150 ease-out"
          >
            <Send className="size-3.5" />
            <span>{ws.isStreaming ? "Streaming…" : "Summon"}</span>
          </Button>
        </form>
      </div>
      </div>

      {/* Slide-Over Workspace Drawer (hidden from tab order via inert when closed) */}
      <div
        aria-hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
        className={`proto-drawer-transition fixed inset-0 z-40 bg-black/35 ${
          drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />
      <aside
        data-testid="spatial-workspace-drawer"
        aria-label="Workspace settings and threads"
        inert={!drawerOpen}
        style={{
          backdropFilter: "blur(var(--proto-blur))",
          WebkitBackdropFilter: "blur(var(--proto-blur))",
        }}
        className={`proto-drawer-transition fixed top-3 bottom-3 left-3 z-50 flex w-[min(340px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl bg-sidebar/95 text-sidebar-foreground surface-raised ${
          drawerOpen ? "translate-x-0 opacity-100 visible" : "-translate-x-[108%] opacity-0 invisible"
        }`}
      >
        <div className="flex h-13 shrink-0 items-center justify-between border-b border-sidebar-border px-4">
          <div className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded-md bg-foreground text-background">
              <Command className="size-3.5" />
            </span>
            <span className="text-sm font-semibold tracking-tight">openui-droid</span>
          </div>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label="Close workspace drawer"
            onClick={() => setDrawerOpen(false)}
          >
            <X className="size-4" />
          </Button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <div className="rounded-xl border border-sidebar-border bg-card p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="spatial-demo-switch" className="text-xs font-medium cursor-pointer">
                Interactive Demo Mode
              </label>
              <Switch
                id="spatial-demo-switch"
                checked={ws.demoMode}
                onCheckedChange={ws.setDemoMode}
              />
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              {ws.demoMode
                ? "Zero-setup replay with bundled samples & dropped files."
                : ws.hasCredentials
                  ? "Live @factory/droid-sdk with in-process MCP tools."
                  : "Set FACTORY_API_KEY in .env.local for live Droid turns."}
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="space-y-1">
              <label
                htmlFor="spatial-workspace-path"
                className="block text-[11px] font-medium text-muted-foreground"
              >
                Workspace Path
              </label>
              <Input
                id="spatial-workspace-path"
                spellCheck={false}
                autoComplete="off"
                className="font-mono text-base"
                value={ws.workspacePath}
                onChange={(e) => ws.setWorkspacePath(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span className="font-medium">Droid Model</span>
                <span className="font-mono text-[10px]">
                  {ws.modelSource === "live" ? "listModels()" : "defaults"}
                </span>
              </div>
              <Select
                value={ws.selectedModel}
                onValueChange={(v) => v && ws.setSelectedModel(v)}
              >
                <SelectTrigger size="sm" className="w-full" aria-label="Droid model selector">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ws.models.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <span className="block text-[11px] font-medium text-muted-foreground">
                Autonomy Level
              </span>
              <Select
                value={ws.autonomy}
                onValueChange={(v) =>
                  ws.setAutonomy((v as "low" | "medium" | "high") ?? "medium")
                }
              >
                <SelectTrigger size="sm" className="w-full" aria-label="Autonomy level selector">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low (read &amp; propose)</SelectItem>
                  <SelectItem value="medium">Medium (edit + test)</SelectItem>
                  <SelectItem value="high">High (autonomous)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                Live Agent UI Control
              </span>
              <button
                type="button"
                onClick={() => {
                  ws.refreshAgentControls();
                  setShowSnapshot((s) => !s);
                }}
                className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground hover:text-foreground tabular-nums"
              >
                <Terminal className="size-3" />
                {ws.agentControls.length} controls
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void ws.handleRunAgentUiCommand();
              }}
              className="flex items-center gap-1.5"
            >
              <Input
                aria-label="Run UI agent command"
                spellCheck={false}
                autoComplete="off"
                className="flex-1 text-base"
                placeholder={ws.activePreset ? `“${ws.activePreset.agentHint}”` : "Drive UI…"}
                value={ws.agentCommand}
                onChange={(e) => ws.setAgentCommand(e.target.value)}
              />
              <Button type="submit" size="sm" variant="secondary">
                <Wand2 className="size-3.5" />
                Run
              </Button>
            </form>

            {showSnapshot && (
              <pre className="code-scroll max-h-36 overflow-auto rounded-lg border border-border bg-card p-2.5 font-mono text-[10px] text-muted-foreground">
                {JSON.stringify(
                  ws.agentControls.slice(0, 12).map((c) => ({
                    ref: c.ref,
                    component: c.component,
                    label: c.label,
                  })),
                  null,
                  2,
                )}
              </pre>
            )}
          </div>

          <Separator />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-muted-foreground tabular-nums">
                Recent Studios ({ws.threads.length})
              </span>
              <Button
                type="button"
                size="xs"
                variant="ghost"
                onClick={() => {
                  ws.setViewMode("entry");
                  setDrawerOpen(false);
                }}
              >
                <Sparkles className="size-3" />
                New
              </Button>
            </div>
            <div className="space-y-1">
              {ws.threads.map((thread) => (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => {
                    ws.setActiveThreadId(thread.id);
                    ws.setViewMode("studio");
                    setDrawerOpen(false);
                  }}
                  className={`flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors duration-150 ease-out ${
                    thread.id === ws.activeThreadId
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                  }`}
                >
                  <span className="line-clamp-2 leading-snug">{thread.title}</span>
                  <span className="shrink-0 whitespace-nowrap font-mono text-[10px] opacity-65 tabular-nums">
                    {thread.updatedAt}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Mid-Turn Q&A & Spec Approval Dialog */}
      {ws.interactionHook.interaction && (
        <DroidInteractionDialog
          key={ws.interactionHook.interaction.id}
          interaction={ws.interactionHook.interaction}
          error={ws.interactionHook.error}
          submitting={ws.interactionHook.submitting}
          onRespond={ws.interactionHook.respond}
        />
      )}

      {/* Drag Overlay */}
      {ws.isDragging && (
        <div
          style={{ zIndex: "var(--z-overlay)" }}
          className="pointer-events-none fixed inset-0 flex items-center justify-center bg-background/85 backdrop-blur-sm"
        >
          <div className="surface-raised rounded-2xl border border-dashed border-foreground/40 bg-card px-10 py-8 text-center">
            <UploadCloud className="mx-auto size-9 text-foreground" />
            <div className="mt-2 text-base font-semibold">
              Drop onto Spatial Stage to launch its studio
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
