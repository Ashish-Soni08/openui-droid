"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import type { AgentComponent } from "@ui-sdk/react/agent";
import { classifyFile, type Modality } from "@/lib/modality-router";
import { getUiAgent, getUiSnapshot, runUiAgentCommand } from "@/lib/ui-agent";
import type { UploadedFileMetadata } from "@/lib/file-store";
import { useDroidInteraction } from "@/hooks/use-droid-interaction";
import {
  AudioWaveform,
  Clapperboard,
  FileCode2,
  FileText,
  Image as ImageIcon,
  Layers,
  Table2,
} from "lucide-react";

export interface ProtoModelOption {
  id: string;
  displayName: string;
  provider?: string;
}

export interface ProtoToolTraceItem {
  name: string;
  status: "running" | "done" | "error";
  detail?: string;
}

export interface ProtoThread {
  id: string;
  title: string;
  modality: Modality | "spec";
  prompt: string;
  openuiProgram: string;
  attachment?: UploadedFileMetadata;
  toolTrace: ProtoToolTraceItem[];
  updatedAt: string;
}

export interface ProtoStudioPreset {
  id: Modality | "spec";
  label: string;
  shortLabel: string;
  badge: string;
  worstTitle: string;
  summary: string;
  prompt: string;
  agentHint: string;
  icon: React.ComponentType<{ className?: string }>;
}

// Realistic worst-case repository path & multi-line studio titles to stress truncation, wrapping, and visual rhythm
export const WORST_CASE_REPO_PATH =
  "/Users/ashish/work/acme-platform-monorepo/services/checkout-edge-v2";

export const PROTO_STUDIO_PRESETS: ProtoStudioPreset[] = [
  {
    id: "pdf",
    label: "PDF Annotator",
    shortLabel: "PDF",
    badge: "RFC PDF",
    worstTitle:
      "Q4 Edge Checkout Architecture & Latency Brief (RFC-2026-14) — Regional Redis Idempotency & Constant-Time HMAC Hardening",
    summary:
      "3-page architecture brief with 4 flagged SLO, security, and automated canary rollback findings.",
    prompt:
      "Review quarterly-architecture-brief.pdf and highlight SLO risks, security issues, and rollback gates.",
    agentHint: "filter to critical",
    icon: FileText,
  },
  {
    id: "code",
    label: "Diff Review + Spec",
    shortLabel: "Diff",
    badge: "Git Diff",
    worstTitle:
      "src/payments/checkout-edge-webhook-signature-verification-middleware.ts · Timing-Safe HMAC + Circuit Breaker Hardening",
    summary:
      "3-file security & reliability patch with inline hunks, severity queue, and RFC sign-off gate.",
    prompt:
      "Review the checkout hardening git diff for security/reliability issues and prepare an architecture sign-off card.",
    agentHint: "filter to high severity",
    icon: FileCode2,
  },
  {
    id: "image",
    label: "Image Inspector",
    shortLabel: "Image",
    badge: "PNG Crop",
    worstTitle:
      "telemetry-dashboard-ui-eu-west-1-canary-regression-capture.png · Visual Anomaly Pins & Cropper",
    summary:
      "Interactive coordinate pin inspector paired with rotate/flip/crop viewport.",
    prompt:
      "Inspect telemetry-dashboard-ui.png, pin visual anomalies, and enable interactive cropping.",
    agentHint: "switch to crop mode",
    icon: ImageIcon,
  },
  {
    id: "data",
    label: "Data Workbench",
    shortLabel: "Data",
    badge: "CSV Grid",
    worstTitle:
      "api-latency-metrics-q4-regional-p95-p99-checkout-endpoints-2026.csv · Column Profiler & SLO Chart",
    summary:
      "Sortable/filterable table, p99 latency bar chart, statistical profiler, and CSV export.",
    prompt:
      "Profile api-latency-metrics.csv in a sortable/filterable DataWorkbench with a p99 latency chart.",
    agentHint: "switch to chart view",
    icon: Table2,
  },
  {
    id: "video",
    label: "Video Studio",
    shortLabel: "Video",
    badge: "MP4 ffmpeg",
    worstTitle:
      "deploy-walkthrough-eu-west-1-regional-cutover-rehearsal-1080p.mp4 · Chapter Timeline & Clip Export",
    summary:
      "HTML5 chapter scrubber with live server-side ffmpeg MP4 clip extraction.",
    prompt:
      "Open deploy-walkthrough.mp4 with clickable chapters and ffmpeg clip extraction.",
    agentHint: "extract clip",
    icon: Clapperboard,
  },
  {
    id: "audio",
    label: "Audio Workbench",
    shortLabel: "Audio",
    badge: "WAV Wave",
    worstTitle:
      "incident-standup-checkout-redis-lock-contention-postmortem.wav · Waveform & Synced Transcript",
    summary:
      "Interactive waveform, clickable speaker transcript, and clip trim export.",
    prompt:
      "Load incident-standup.wav with interactive waveform, synced transcript, and trim export.",
    agentHint: "filter rows security",
    icon: AudioWaveform,
  },
  {
    id: "spec",
    label: "Spec Decision",
    shortLabel: "Spec",
    badge: "RFC Gates",
    worstTitle:
      "RFC-2026-14 · Regional Redis Idempotency & Asynchronous Fraud Guard Rollout Approval",
    summary:
      "Decision gate with blast-radius checklist, canary metrics, and sign-off controls.",
    prompt:
      "Create an architecture SpecDecisionCard for RFC-2026-14 regional idempotency.",
    agentHint: "approve spec",
    icon: Layers,
  },
];

const emptySubscribe = () => () => {};

export function useProtoWorkspace(options: { initialView?: "studio" | "entry"; initialStudio?: Modality | "spec" } = {}) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const [viewMode, setViewMode] = React.useState<"studio" | "entry">(
    options.initialView ?? "studio",
  );
  const [workspacePath, setWorkspacePath] = React.useState(WORST_CASE_REPO_PATH);
  const [models, setModels] = React.useState<ProtoModelOption[]>([
    { id: "claude-sonnet-4-5-20250929", displayName: "Claude Sonnet 4.5" },
    { id: "gpt-5.3-codex", displayName: "GPT-5.3 Codex" },
    { id: "gemini-3-pro", displayName: "Gemini 3 Pro" },
  ]);
  const [modelSource, setModelSource] = React.useState<"live" | "fallback">("fallback");
  const [hasCredentials, setHasCredentials] = React.useState(false);
  const [selectedModel, setSelectedModel] = React.useState("claude-sonnet-4-5-20250929");
  const [autonomy, setAutonomy] = React.useState<"low" | "medium" | "high">("medium");
  const [demoMode, setDemoMode] = React.useState(true);

  const [threads, setThreads] = React.useState<ProtoThread[]>([]);
  const [activeThreadId, setActiveThreadId] = React.useState<string | null>(null);
  const [promptInput, setPromptInput] = React.useState("");
  const [isDragging, setIsDragging] = React.useState(false);
  const [isStreaming, setIsStreaming] = React.useState(false);
  const [streamStatus, setStreamStatus] = React.useState<string | null>(null);
  const [showRawOpenUI, setShowRawOpenUI] = React.useState(false);

  const [agentCommand, setAgentCommand] = React.useState("");
  const [agentFeedback, setAgentFeedback] = React.useState<{ ok: boolean; text: string } | null>(
    null,
  );
  const [agentControls, setAgentControls] = React.useState<AgentComponent[]>([]);

  const activeThread = React.useMemo(
    () => threads.find((t) => t.id === activeThreadId) ?? null,
    [threads, activeThreadId],
  );

  const handleInteractionResolved = React.useCallback((summary: string) => {
    setAgentFeedback({ ok: true, text: summary });
  }, []);

  const interactionHook = useDroidInteraction(
    activeThreadId ?? undefined,
    handleInteractionResolved,
  );

  React.useEffect(() => {
    getUiAgent();
    const refresh = () => setAgentControls(getUiSnapshot());
    const initial = window.setTimeout(refresh, 150);
    const timer = window.setInterval(refresh, 1500);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, []);

  React.useEffect(() => {
    let active = true;
    void fetch("/api/models")
      .then((r) => r.json())
      .then(
        (data: {
          models?: ProtoModelOption[];
          source?: "live" | "fallback";
          hasCredentials?: boolean;
        }) => {
          if (!active) return;
          if (data.models?.length) {
            setModels(data.models);
            setSelectedModel(data.models[0]!.id);
          }
          if (data.source) setModelSource(data.source);
          if (typeof data.hasCredentials === "boolean") {
            setHasCredentials(data.hasCredentials);
          }
        },
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const runStudioTurn = React.useCallback(
    async (opts: {
      prompt: string;
      explicitModality?: Modality | "spec";
      attachment?: UploadedFileMetadata | null;
      titleOverride?: string;
      reuseThreadId?: string;
    }) => {
      const threadId = opts.reuseThreadId ?? crypto.randomUUID();
      const modality = opts.explicitModality ?? opts.attachment?.modality ?? "code";
      const preset = PROTO_STUDIO_PRESETS.find((p) => p.id === modality);
      const title =
        opts.titleOverride ??
        opts.attachment?.name ??
        preset?.worstTitle ??
        (opts.prompt.length > 56 ? `${opts.prompt.slice(0, 56)}…` : opts.prompt);

      setViewMode("studio");
      setThreads((prev) => {
        const exists = prev.some((t) => t.id === threadId);
        const timestamp = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        if (exists) {
          return prev.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  prompt: opts.prompt,
                  openuiProgram: "",
                  toolTrace: [],
                  attachment: opts.attachment ?? t.attachment,
                  updatedAt: timestamp,
                }
              : t,
          );
        }
        return [
          {
            id: threadId,
            title,
            modality,
            prompt: opts.prompt,
            openuiProgram: "",
            attachment: opts.attachment ?? undefined,
            toolTrace: [],
            updatedAt: timestamp,
          },
          ...prev,
        ];
      });
      setActiveThreadId(threadId);
      setAgentFeedback(null);
      setIsStreaming(true);
      setStreamStatus("Streaming OpenUI studio…");

      const snapshotSummary = getUiSnapshot()
        .slice(0, 12)
        .map((c) => `${c.component}(${c.label ?? c.ref})`)
        .join(", ");

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            threadId,
            prompt: opts.prompt,
            demoMode,
            modelId: selectedModel,
            autonomy,
            attachment: opts.attachment ?? undefined,
            explicitModality: opts.explicitModality,
            uiSnapshotSummary: snapshotSummary,
          }),
        });

        if (!response.ok || !response.body) {
          throw new Error(`Chat API failed (${response.status})`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const parts = buffer.split("\n\n");
          buffer = parts.pop() ?? "";

          for (const part of parts) {
            const line = part.trim();
            if (!line.startsWith("data:")) continue;
            const raw = line.slice(5).trim();
            if (!raw || raw === "[DONE]") continue;

            const evt = JSON.parse(raw) as {
              type: string;
              name?: string;
              detail?: string;
              ok?: boolean;
              message?: string;
              delta?: string;
              program?: string;
            };

            if (evt.type === "status" && evt.message) {
              setStreamStatus(evt.message);
            } else if (evt.type === "tool_call" && evt.name) {
              setThreads((prev) =>
                prev.map((t) =>
                  t.id === threadId
                    ? {
                        ...t,
                        toolTrace: [
                          ...t.toolTrace,
                          { name: evt.name!, status: "running", detail: evt.detail },
                        ],
                      }
                    : t,
                ),
              );
            } else if (evt.type === "tool_result" && evt.name) {
              setThreads((prev) =>
                prev.map((t) =>
                  t.id === threadId
                    ? {
                        ...t,
                        toolTrace: t.toolTrace.map((item) =>
                          item.name === evt.name
                            ? {
                                ...item,
                                status: evt.ok === false ? "error" : "done",
                                detail: evt.detail ?? item.detail,
                              }
                            : item,
                        ),
                      }
                    : t,
                ),
              );
            } else if (evt.type === "openui_delta" && evt.delta) {
              setThreads((prev) =>
                prev.map((t) =>
                  t.id === threadId
                    ? { ...t, openuiProgram: t.openuiProgram + evt.delta }
                    : t,
                ),
              );
            } else if (evt.type === "openui_done" && evt.program) {
              setThreads((prev) =>
                prev.map((t) =>
                  t.id === threadId ? { ...t, openuiProgram: evt.program! } : t,
                ),
              );
            }
          }
        }
      } catch (err) {
        setStreamStatus(err instanceof Error ? err.message : "Failed to stream studio.");
      } finally {
        setIsStreaming(false);
        window.setTimeout(() => setAgentControls(getUiSnapshot()), 240);
      }
    },
    [demoMode, selectedModel, autonomy],
  );

  // Boot initial studio automatically when starting in studio mode
  const didBootRef = React.useRef(false);
  React.useEffect(() => {
    if (didBootRef.current) return;
    didBootRef.current = true;
    if ((options.initialView ?? "studio") !== "studio") return;
    const target =
      PROTO_STUDIO_PRESETS.find((p) => p.id === (options.initialStudio ?? "pdf")) ??
      PROTO_STUDIO_PRESETS[0]!;
    const timer = window.setTimeout(() => {
      void runStudioTurn({
        prompt: target.prompt,
        explicitModality: target.id,
        titleOverride: target.worstTitle,
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [options.initialStudio, options.initialView, runStudioTurn]);

  const handleFileUpload = React.useCallback(
    async (file: File) => {
      const classified = classifyFile(file.name, file.size, file.type);
      setStreamStatus(`Uploading ${file.name} (${classified.studioComponent})…`);
      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = (await res.json()) as {
          ok?: boolean;
          file?: UploadedFileMetadata;
          error?: string;
        };
        if (!res.ok || !data.file) {
          setStreamStatus(data.error ?? "Upload failed.");
          return;
        }
        await runStudioTurn({
          prompt: `Inspect dropped file ${data.file.name} in ${data.file.studioComponent}.`,
          attachment: data.file,
          explicitModality: data.file.modality,
          titleOverride: data.file.name,
        });
      } catch (err) {
        setStreamStatus(err instanceof Error ? err.message : "Upload failed.");
      }
    },
    [runStudioTurn],
  );

  const handlePromptSubmit = React.useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const text = promptInput.trim();
      if (!text) return;
      setPromptInput("");
      void runStudioTurn({ prompt: text });
    },
    [promptInput, runStudioTurn],
  );

  const handleRunAgentUiCommand = React.useCallback(
    async (cmdOverride?: string) => {
      const cmd = (cmdOverride ?? agentCommand).trim();
      if (!cmd) return;
      const res = await runUiAgentCommand(cmd);
      setAgentFeedback({
        ok: res.ok,
        text: res.ok
          ? `Executed: ${res.description}`
          : `${res.description} ${res.error ?? ""}`.trim(),
      });
      setAgentControls(getUiSnapshot());
      if (!cmdOverride) setAgentCommand("");
    },
    [agentCommand],
  );

  const activePreset = PROTO_STUDIO_PRESETS.find((p) => p.id === activeThread?.modality);
  const openuiMode: "light" | "dark" =
    mounted && resolvedTheme === "dark" ? "dark" : "light";

  return {
    openuiMode,
    toggleTheme: () => setTheme(openuiMode === "dark" ? "light" : "dark"),
    viewMode,
    setViewMode,
    workspacePath,
    setWorkspacePath,
    models,
    modelSource,
    hasCredentials,
    selectedModel,
    setSelectedModel,
    autonomy,
    setAutonomy,
    demoMode,
    setDemoMode,
    threads,
    activeThread,
    activeThreadId,
    setActiveThreadId,
    activePreset,
    promptInput,
    setPromptInput,
    isDragging,
    setIsDragging,
    isStreaming,
    streamStatus,
    showRawOpenUI,
    setShowRawOpenUI,
    agentCommand,
    setAgentCommand,
    agentFeedback,
    setAgentFeedback,
    agentControls,
    refreshAgentControls: () => setAgentControls(getUiSnapshot()),
    runStudioTurn,
    handleFileUpload,
    handlePromptSubmit,
    handleRunAgentUiCommand,
    interactionHook,
  };
}
