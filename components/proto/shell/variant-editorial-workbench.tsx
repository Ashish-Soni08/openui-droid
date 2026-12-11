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
  ArrowRight,
  Code2,
  Command,
  FolderGit2,
  Moon,
  PanelRight,
  Paperclip,
  Play,
  Send,
  Sun,
  Terminal,
  UploadCloud,
  Wand2,
  X,
} from "lucide-react";

/**
 * Variant 3: Editorial Workbench
 * Axis: calm top-tabbed studio navigation + open two-pane editorial stage + collapsible right Droid inspector.
 * Replaces the permanent left sidebar with horizontal studio tabs, generous editorial hierarchy,
 * and an on-demand right-hand Droid inspector hidden by default.
 */
export function VariantEditorialWorkbench() {
  const ws = useProtoWorkspace({ initialView: "studio", initialStudio: "pdf" });
  const [inspectorOpen, setInspectorOpen] = React.useState(false);
  const [showSnapshot, setShowSnapshot] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (!inspectorOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspectorOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inspectorOpen]);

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
      data-testid="proto-variant-editorial"
      className="flex h-screen w-screen flex-col overflow-hidden bg-background text-foreground"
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

      {/* Row 1: Calm Editorial Masthead (center intentionally airy, clear of top-center picker) */}
      <header className="shrink-0 border-b border-border bg-card">
        <div className="flex h-14 items-center justify-between gap-4 px-6">
          {/* Brand + Repo Pill */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-md bg-foreground text-background">
                <Command className="size-3.5" />
              </span>
              <span className="text-sm font-semibold tracking-tight whitespace-nowrap">
                openui-droid
              </span>
            </div>

            <span className="h-4 w-px bg-border" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setInspectorOpen(true)}
              title={ws.workspacePath}
              className="inline-flex h-7 max-w-[240px] items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 font-mono text-[11px] text-muted-foreground transition-colors duration-150 ease-out hover:bg-muted hover:text-foreground"
            >
              <FolderGit2 className="size-3 shrink-0" />
              <span className="truncate">{repoShortName}</span>
            </button>
          </div>

          {/* Right Workspace Pills + Collapsible Droid Inspector Trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-1.5 lg:flex">
              <Select
                value={ws.selectedModel}
                onValueChange={(v) => v && ws.setSelectedModel(v)}
              >
                <SelectTrigger
                  size="sm"
                  className="h-8 w-40 bg-background text-xs"
                  aria-label="Select Droid model"
                >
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

              <Select
                value={ws.autonomy}
                onValueChange={(v) =>
                  ws.setAutonomy((v as "low" | "medium" | "high") ?? "medium")
                }
              >
                <SelectTrigger
                  size="sm"
                  className="h-8 w-36 bg-background text-xs"
                  aria-label="Select autonomy level"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low autonomy</SelectItem>
                  <SelectItem value="medium">Medium autonomy</SelectItem>
                  <SelectItem value="high">High autonomy</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label="Toggle color theme"
              onClick={ws.toggleTheme}
              className="relative before:absolute before:-inset-1.5 active:scale-[0.96] transition-transform duration-150 ease-out"
            >
              {ws.openuiMode === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>

            <Button
              type="button"
              size="sm"
              variant={inspectorOpen ? "secondary" : "outline"}
              data-testid="editorial-inspector-toggle"
              aria-expanded={inspectorOpen}
              onClick={() => setInspectorOpen((v) => !v)}
              className="h-8 whitespace-nowrap tabular-nums active:scale-[0.96] transition-transform duration-150 ease-out"
            >
              <PanelRight className="size-3.5" />
              <span>Inspector</span>
              <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                {ws.agentControls.length}
              </span>
            </Button>
          </div>
        </div>

        {/* Row 2: Calm Horizontal Top-Tabbed Studio Navigation */}
        <div className="flex h-11 items-center justify-between gap-4 border-t border-border/70 px-6">
          <nav
            aria-label="Editorial studio navigation"
            className="flex h-full items-center gap-1 overflow-x-auto"
          >
            <button
              type="button"
              data-testid="editorial-tab-entry"
              aria-current={ws.viewMode === "entry" ? "page" : undefined}
              onClick={() => ws.setViewMode("entry")}
              className={`relative flex h-full shrink-0 items-center px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 ease-out ${
                ws.viewMode === "entry"
                  ? "text-foreground after:absolute after:right-2 after:bottom-0 after:left-2 after:h-0.5 after:rounded-full after:bg-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Overview
            </button>

            <span className="mx-1 h-4 w-px shrink-0 bg-border/80" aria-hidden="true" />

            {PROTO_STUDIO_PRESETS.map((preset) => {
              const Icon = preset.icon;
              const isActive =
                ws.viewMode === "studio" && ws.activeThread?.modality === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`editorial-tab-${preset.id}`}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() =>
                    void ws.runStudioTurn({
                      prompt: preset.prompt,
                      explicitModality: preset.id,
                      titleOverride: preset.worstTitle,
                    })
                  }
                  className={`relative flex h-full shrink-0 items-center gap-1.5 px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 ease-out ${
                    isActive
                      ? "text-foreground after:absolute after:right-2 after:bottom-0 after:left-2 after:h-0.5 after:rounded-full after:bg-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="size-3.5 shrink-0" />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </nav>

          <Button
            type="button"
            size="xs"
            variant="ghost"
            onClick={() => fileInputRef.current?.click()}
            className="h-7 shrink-0 whitespace-nowrap text-muted-foreground hover:text-foreground"
          >
            <UploadCloud className="size-3.5" />
            <span>Upload file</span>
          </Button>
        </div>
      </header>

      {/* Main Open Editorial Stage + Collapsible Right Droid Inspector */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <main className="flex-1 overflow-y-auto px-8 py-7">
          <div className="proto-stage-container proto-enter mx-auto w-full space-y-6">
            {ws.agentFeedback && (
              <div
                role="status"
                aria-live="polite"
                data-testid="editorial-feedback-banner"
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-2 text-xs"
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
                  aria-label="Dismiss status notification"
                  onClick={() => ws.setAgentFeedback(null)}
                  className="relative inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground before:absolute before:-inset-2"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            )}

            {ws.viewMode === "entry" || !ws.activeThread?.openuiProgram ? (
              <section
                data-testid="editorial-entry-view"
                aria-label="Editorial workspace overview"
                className="grid grid-cols-1 gap-10 pt-3 lg:grid-cols-12"
              >
                {/* Left Editorial Column: Headline, Prose, Inline Prompt & Drop Surface */}
                <div className="space-y-6 lg:col-span-5">
                  <div className="space-y-3">
                    <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
                      Factory Droid · Multimodal Workbench
                    </div>
                    <h1 className="text-3xl font-semibold tracking-tight leading-[1.12] text-foreground">
                      Work directly in the right studio for every artifact.
                    </h1>
                    <p className="max-w-prose text-sm leading-relaxed text-muted-foreground [text-wrap:pretty]">
                      Open a PDF architecture brief, a security diff, a latency CSV, or an incident
                      recording. Droid streams the matching interactive surface and keeps its own
                      controls in the collapsible inspector on the right.
                    </p>
                  </div>

                  <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                    <div className="text-xs font-medium text-muted-foreground">
                      Repository context
                    </div>
                    <div
                      className="break-all rounded-md bg-muted/50 px-3 py-2 font-mono text-[11px] leading-relaxed text-foreground"
                      title={ws.workspacePath}
                    >
                      {ws.workspacePath}
                    </div>
                    <form onSubmit={ws.handlePromptSubmit} className="space-y-2.5 pt-1">
                      <label htmlFor="editorial-entry-prompt" className="block text-xs font-medium">
                        Ask Droid to open a studio
                      </label>
                      <Input
                        id="editorial-entry-prompt"
                        spellCheck={false}
                        autoComplete="off"
                        className="h-10 text-base"
                        placeholder="e.g., Review checkout hardening diff for HMAC risks…"
                        value={ws.promptInput}
                        onChange={(e) => ws.setPromptInput(e.target.value)}
                      />
                      <div className="flex items-center justify-between gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Paperclip className="size-3.5" />
                          <span>Drop or attach file</span>
                        </Button>
                        <Button
                          type="submit"
                          size="sm"
                          disabled={ws.isStreaming}
                          className="active:scale-[0.96] transition-transform duration-150 ease-out"
                        >
                          <span>{ws.isStreaming ? "Streaming…" : "Open Studio"}</span>
                          <ArrowRight className="size-3.5" />
                        </Button>
                      </div>
                    </form>
                  </div>
                </div>

                {/* Right Editorial Column: Clean Structured Index of Real Studios */}
                <div className="space-y-3 lg:col-span-7">
                  <div className="flex items-baseline justify-between border-b border-border pb-2">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                      Available Studios ({PROTO_STUDIO_PRESETS.length})
                    </h2>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      Click any artifact to stream live
                    </span>
                  </div>

                  <div className="divide-y divide-border rounded-xl border border-border bg-card">
                    {PROTO_STUDIO_PRESETS.map((preset) => {
                      const Icon = preset.icon;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          data-testid={`editorial-entry-row-${preset.id}`}
                          onClick={() =>
                            void ws.runStudioTurn({
                              prompt: preset.prompt,
                              explicitModality: preset.id,
                              titleOverride: preset.worstTitle,
                            })
                          }
                          className="flex w-full items-start justify-between gap-4 px-4 py-3.5 text-left transition-colors duration-150 ease-out hover:bg-muted/45 active:scale-[0.995]"
                        >
                          <div className="flex min-w-0 items-start gap-3">
                            <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
                              <Icon className="size-4" />
                            </span>
                            <div className="min-w-0 space-y-0.5">
                              <div className="text-sm font-semibold leading-snug text-foreground line-clamp-2">
                                {preset.worstTitle}
                              </div>
                              <p className="text-xs leading-relaxed text-muted-foreground [text-wrap:pretty]">
                                {preset.summary}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 whitespace-nowrap rounded-full border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                            {preset.badge}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            ) : (
              <div className="space-y-5">
                {/* Editorial Studio Header with Generous Hierarchy */}
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
                      <span
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border px-2 py-0.5 text-[10px] font-medium ${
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
                      <span className="max-w-xl truncate" title={ws.workspacePath}>
                        {ws.workspacePath}
                      </span>
                      {ws.activeThread.toolTrace.map((t, idx) => (
                        <span
                          key={`${t.name}-${idx}`}
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded bg-muted px-1.5 py-0.5 text-[10px]"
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
                    <h1 className="max-w-4xl text-xl font-semibold tracking-tight leading-snug text-foreground">
                      {ws.activeThread.title}
                    </h1>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {ws.activePreset && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        data-testid="editorial-quick-agent-btn"
                        onClick={() =>
                          void ws.handleRunAgentUiCommand(ws.activePreset!.agentHint)
                        }
                        className="whitespace-nowrap active:scale-[0.96] transition-transform duration-150 ease-out"
                      >
                        <Play className="size-3.5" />
                        <span>{ws.activePreset.agentHint}</span>
                      </Button>
                    )}
                  </div>
                </div>

                {/* Live Studio Renderer */}
                <OpenUIThemeProvider mode={ws.openuiMode}>
                  <div className="openui-canvas" data-testid="editorial-openui-canvas">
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

                {/* Inline Editorial Follow-Up Composer (part of page rhythm, never floating over work) */}
                <form
                  onSubmit={ws.handlePromptSubmit}
                  className="flex items-center gap-2 rounded-xl border border-border bg-card p-2"
                >
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Attach file to follow-up"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Paperclip className="size-4" />
                  </Button>
                  <Input
                    aria-label="Ask Droid a follow-up or request another studio"
                    spellCheck={false}
                    autoComplete="off"
                    className="h-9 flex-1 border-0 bg-transparent text-base shadow-none focus-visible:ring-0"
                    placeholder="Ask Droid to refine this studio or switch to a git diff, CSV, or video…"
                    value={ws.promptInput}
                    onChange={(e) => ws.setPromptInput(e.target.value)}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={ws.isStreaming}
                    className="active:scale-[0.96] transition-transform duration-150 ease-out"
                  >
                    <Send className="size-3.5" />
                    <span>{ws.isStreaming ? "Streaming…" : "Generate"}</span>
                  </Button>
                </form>

                {ws.showRawOpenUI && (
                  <div className="rounded-xl border border-border bg-card p-4">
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

        {/* Collapsible Right Droid Inspector — hidden by default, GPU slide, inert when closed */}
        <aside
          data-testid="editorial-droid-inspector"
          aria-label="Droid inspector drawer"
          inert={!inspectorOpen}
          style={{
            backdropFilter: "blur(var(--proto-blur))",
            WebkitBackdropFilter: "blur(var(--proto-blur))",
          }}
          className={`proto-drawer-transition fixed top-[97px] right-0 bottom-0 z-40 flex w-[min(340px,100vw)] flex-col border-l border-border bg-sidebar/96 text-sidebar-foreground surface-raised ${
            inspectorOpen
              ? "translate-x-0 opacity-100 visible"
              : "translate-x-full opacity-0 invisible"
          }`}
        >
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-sidebar-border px-4">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
              Droid Inspector
            </span>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label="Close Droid inspector"
              onClick={() => setInspectorOpen(false)}
            >
              <X className="size-4" />
            </Button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {/* Demo mode + Mid-turn triggers */}
            <div className="rounded-xl border border-sidebar-border bg-card p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="editorial-demo-switch" className="text-xs font-medium cursor-pointer">
                  Interactive Demo Mode
                </label>
                <Switch
                  id="editorial-demo-switch"
                  checked={ws.demoMode}
                  onCheckedChange={ws.setDemoMode}
                />
              </div>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                {ws.demoMode
                  ? "Zero-setup replay with bundled samples & mid-turn interaction hooks."
                  : ws.hasCredentials
                    ? "Live @factory/droid-sdk with in-process MCP tools."
                    : "Set FACTORY_API_KEY in .env.local for live Droid sessions."}
              </p>
              {ws.demoMode && ws.activeThreadId && (
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    data-testid="editorial-sim-qa"
                    className="h-7 flex-1 text-[11px]"
                    onClick={() => void ws.interactionHook.simulate("question")}
                  >
                    Mid-Turn Q&amp;A
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    data-testid="editorial-sim-spec"
                    className="h-7 flex-1 text-[11px]"
                    onClick={() => void ws.interactionHook.simulate("spec_approval")}
                  >
                    Spec Approval
                  </Button>
                </div>
              )}
            </div>

            {/* Editable Workspace Path */}
            <div className="space-y-1.5">
              <label
                htmlFor="editorial-workspace-path"
                className="block text-[11px] font-medium text-muted-foreground"
              >
                Workspace Path
              </label>
              <Input
                id="editorial-workspace-path"
                spellCheck={false}
                autoComplete="off"
                className="font-mono text-base"
                value={ws.workspacePath}
                onChange={(e) => ws.setWorkspacePath(e.target.value)}
              />
            </div>

            <Separator />

            {/* Live createAgent() UI Control */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                  Agent UI Control
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      ws.refreshAgentControls();
                      setShowSnapshot((s) => !s);
                    }}
                    className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground hover:text-foreground tabular-nums"
                  >
                    <Terminal className="size-3" />
                    {ws.agentControls.length}
                  </button>
                  <button
                    type="button"
                    onClick={() => ws.setShowRawOpenUI((v) => !v)}
                    className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground hover:text-foreground"
                  >
                    <Code2 className="size-3" />
                    Lang
                  </button>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void ws.handleRunAgentUiCommand();
                }}
                className="flex items-center gap-1.5"
              >
                <Input
                  aria-label="Run live UI agent command"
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
                <pre className="code-scroll max-h-40 overflow-auto rounded-lg border border-border bg-card p-2.5 font-mono text-[10px] text-muted-foreground">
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

            {/* Thread History */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-muted-foreground tabular-nums">
                Session History ({ws.threads.length})
              </div>
              <div className="space-y-1">
                {ws.threads.map((thread) => (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => {
                      ws.setActiveThreadId(thread.id);
                      ws.setViewMode("studio");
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
      </div>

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
              Drop file to open in Editorial Workbench
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
