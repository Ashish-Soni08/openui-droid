"use client";

import * as React from "react";
import { useTriggerAction } from "@openuidev/react-lang";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Highlighter,
  Plus,
  ZoomIn,
} from "lucide-react";

export interface PdfHighlight {
  id: string;
  page: number;
  label: string;
  note: string;
  quote?: string;
  severity?: "info" | "warning" | "critical";
  color?: "amber" | "rose" | "sky" | "emerald";
  topPct?: number;
  leftPct?: number;
  widthPct?: number;
  heightPct?: number;
}

export interface PdfAnnotatorProps {
  src: string;
  title: string;
  initialPage?: number;
  highlights?: PdfHighlight[];
}

const COLOR_STYLES: Record<string, { box: string; pill: string }> = {
  amber: {
    box: "border-amber-500/80 bg-amber-400/25 hover:bg-amber-400/35",
    pill: "bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30",
  },
  rose: {
    box: "border-rose-500/85 bg-rose-500/22 hover:bg-rose-500/32",
    pill: "bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30",
  },
  sky: {
    box: "border-sky-500/80 bg-sky-400/22 hover:bg-sky-400/32",
    pill: "bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/30",
  },
  emerald: {
    box: "border-emerald-500/80 bg-emerald-400/22 hover:bg-emerald-400/32",
    pill: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30",
  },
};

export function PdfAnnotator({
  src,
  title,
  initialPage = 1,
  highlights: initialHighlights = [],
}: PdfAnnotatorProps) {
  const triggerAction = useTriggerAction();
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [numPages, setNumPages] = React.useState<number>(Math.max(1, initialPage));
  const [page, setPage] = React.useState<number>(Math.max(1, initialPage));
  const [zoom, setZoom] = React.useState<number>(100);
  const [activeTab, setActiveTab] = React.useState<string>("document");
  const [severityFilter, setSeverityFilter] = React.useState<string>("all");
  const [userHighlights, setUserHighlights] = React.useState<PdfHighlight[]>([]);
  const highlights = React.useMemo(
    () => [...initialHighlights, ...userHighlights],
    [initialHighlights, userHighlights],
  );
  const [selectedId, setSelectedId] = React.useState<string | null>(initialHighlights[0]?.id ?? null);
  const [newLabel, setNewLabel] = React.useState("");
  const [newNote, setNewNote] = React.useState("");
  const [renderStatus, setRenderStatus] = React.useState<"loading" | "ready" | "error">("loading");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [exportStatus, setExportStatus] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    let renderTask: { cancel?: () => void; promise: Promise<void> } | null = null;

    async function renderPdfPage() {
      if (!src) return;
      setRenderStatus("loading");
      setErrorMsg(null);

      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        const loadingTask = pdfjs.getDocument({ url: src });
        const pdf = await loadingTask.promise;
        if (cancelled) return;

        setNumPages(pdf.numPages);
        const safePage = Math.min(Math.max(1, page), pdf.numPages);
        if (safePage !== page) setPage(safePage);

        const pdfPage = await pdf.getPage(safePage);
        if (cancelled) return;

        const scale = (zoom / 100) * 1.2;
        const viewport = pdfPage.getViewport({ scale });
        const canvas = canvasRef.current;
        if (!canvas) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        renderTask = pdfPage.render({
          canvasContext: ctx,
          viewport,
          canvas,
        }) as unknown as { cancel?: () => void; promise: Promise<void> };
        await renderTask.promise;
        if (!cancelled) {
          setRenderStatus("ready");
        }
      } catch (err) {
        if (!cancelled) {
          setRenderStatus("error");
          setErrorMsg(err instanceof Error ? err.message : "Failed to render PDF page.");
        }
      }
    }

    void renderPdfPage();
    return () => {
      cancelled = true;
      renderTask?.cancel?.();
    };
  }, [src, page, zoom, activeTab]);

  const filteredHighlights = React.useMemo(() => {
    if (severityFilter === "all") return highlights;
    return highlights.filter((h) => (h.severity ?? "info") === severityFilter);
  }, [highlights, severityFilter]);

  const pageHighlights = React.useMemo(
    () => filteredHighlights.filter((h) => h.page === page),
    [filteredHighlights, page],
  );

  const selectedHighlight =
    filteredHighlights.find((h) => h.id === selectedId) ?? pageHighlights[0] ?? null;

  const handleAddHighlight = () => {
    if (!newLabel.trim()) return;
    const item: PdfHighlight = {
      id: `user-${Date.now()}`,
      page,
      label: newLabel.trim(),
      note: newNote.trim() || "User-added review annotation",
      severity: "info",
      color: "emerald",
      topPct: 24 + ((pageHighlights.length * 14) % 52),
      leftPct: 7,
      widthPct: 86,
      heightPct: 10,
    };
    setUserHighlights((prev) => [...prev, item]);
    setSelectedId(item.id);
    setNewLabel("");
    setNewNote("");
  };

  const handleExport = async () => {
    const payload = {
      title,
      src,
      exportedAt: new Date().toISOString(),
      highlights,
    };
    try {
      await fetch("/api/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "export-annotations", payload }),
      });
    } catch {
      // Non-blocking audit call
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-annotations.json`;
    link.click();
    URL.revokeObjectURL(url);
    setExportStatus(`Exported ${highlights.length} annotations`);
  };

  return (
    <Card className="border-border/80 shadow-sm" data-studio="PdfAnnotator">
      <CardHeader className="border-b border-border/60 pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="gap-1 font-mono text-[11px]">
                <FileText className="size-3" />
                PDF Annotator
              </Badge>
              <Badge variant="outline" className="font-mono text-[11px]">
                Page {page} / {numPages}
              </Badge>
              <Badge variant="outline" className="font-mono text-[11px]">
                {filteredHighlights.length} highlights
              </Badge>
            </div>
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription className="text-xs">
              Real PDF.js canvas with clickable AI highlight regions, severity filtering, and user annotations.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              aria-label="Highlight severity filter"
              value={severityFilter}
              onValueChange={(v) => setSeverityFilter(v ?? "all")}
            >
              <SelectTrigger size="sm" className="w-36" aria-label="Highlight severity filter">
                <SelectValue placeholder="All severities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All severities</SelectItem>
                <SelectItem value="critical">Critical only</SelectItem>
                <SelectItem value="warning">Warning only</SelectItem>
                <SelectItem value="info">Info only</SelectItem>
              </SelectContent>
            </Select>
            <Button
              size="sm"
              variant="outline"
              aria-label="Export PDF annotations"
              onClick={handleExport}
            >
              <Download className="size-3.5" />
              Export JSON
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        <Tabs
          value={activeTab}
          onValueChange={(val) => setActiveTab(val ?? "document")}
          aria-label="PDF studio view"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <TabsList>
              <TabsTrigger value="document">Document Canvas</TabsTrigger>
              <TabsTrigger value="annotations">All Annotations ({filteredHighlights.length})</TabsTrigger>
            </TabsList>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1">
                <Button
                  size="icon-sm"
                  variant="outline"
                  aria-label="Previous PDF page"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <span className="min-w-16 text-center font-mono text-xs text-muted-foreground">
                  p. {page} / {numPages}
                </span>
                <Button
                  size="icon-sm"
                  variant="outline"
                  aria-label="Next PDF page"
                  disabled={page >= numPages}
                  onClick={() => setPage((p) => Math.min(numPages, p + 1))}
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <ZoomIn className="size-3.5 text-muted-foreground" />
                <Slider
                  aria-label="PDF zoom"
                  className="w-24"
                  min={75}
                  max={150}
                  step={5}
                  value={[zoom]}
                  onValueChange={(v) => setZoom(Array.isArray(v) ? (v[0] ?? 100) : Number(v))}
                />
                <span className="w-10 font-mono text-xs text-muted-foreground">{zoom}%</span>
              </div>
            </div>
          </div>

          <TabsContent value="document" className="mt-0">
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div className="relative overflow-auto rounded-lg border border-border/70 bg-muted/40 p-4">
                <div className="relative mx-auto w-fit shadow-md">
                  <canvas
                    ref={canvasRef}
                    className="block rounded-sm bg-white"
                    data-testid="pdf-canvas"
                  />
                  {renderStatus === "ready" &&
                    pageHighlights.map((hl) => {
                      const style = COLOR_STYLES[hl.color ?? "amber"] ?? COLOR_STYLES.amber;
                      const isSelected = selectedHighlight?.id === hl.id;
                      return (
                        <button
                          key={hl.id}
                          type="button"
                          onClick={() => setSelectedId(hl.id)}
                          aria-label={`Highlight ${hl.label}`}
                          style={{
                            top: `${hl.topPct ?? 24}%`,
                            left: `${hl.leftPct ?? 7}%`,
                            width: `${hl.widthPct ?? 86}%`,
                            height: `${hl.heightPct ?? 12}%`,
                          }}
                          className={`absolute cursor-pointer rounded border-2 transition-all ${style.box} ${
                            isSelected ? "ring-2 ring-primary ring-offset-1" : ""
                          }`}
                        >
                          <span className="absolute -top-5 left-0 rounded bg-background/95 px-1.5 py-0.5 text-[10px] font-medium text-foreground shadow-sm ring-1 ring-border">
                            {hl.label}
                          </span>
                        </button>
                      );
                    })}
                </div>

                {renderStatus === "loading" && (
                  <div className="mt-3 text-center text-xs text-muted-foreground">
                    Rendering PDF page {page}...
                  </div>
                )}
                {renderStatus === "error" && (
                  <div className="mt-3 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
                    Could not render PDF ({errorMsg}).
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-3">
                <div className="rounded-lg border border-border/70 bg-card p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-semibold">
                      <Highlighter className="size-3.5 text-amber-500" />
                      AI & User Highlights
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      Click to jump
                    </span>
                  </div>
                  <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                    {filteredHighlights.map((hl) => {
                      const style = COLOR_STYLES[hl.color ?? "amber"] ?? COLOR_STYLES.amber;
                      const active = selectedHighlight?.id === hl.id;
                      return (
                        <button
                          key={hl.id}
                          type="button"
                          onClick={() => {
                            setPage(hl.page);
                            setSelectedId(hl.id);
                          }}
                          className={`w-full rounded-md border p-2.5 text-left transition-colors ${
                            active
                              ? "border-primary bg-primary/5"
                              : "border-border/70 hover:bg-muted/50"
                          }`}
                        >
                          <div className="mb-1 flex items-center justify-between gap-2">
                            <span className="text-xs font-medium">{hl.label}</span>
                            <span
                              className={`rounded-full border px-1.5 py-0.5 font-mono text-[10px] ${style.pill}`}
                            >
                              p.{hl.page} · {hl.severity ?? "info"}
                            </span>
                          </div>
                          <p className="text-xs leading-relaxed text-muted-foreground">{hl.note}</p>
                          {hl.quote && (
                            <p className="mt-1.5 border-l-2 border-border pl-2 font-mono text-[11px] text-foreground/80">
                              “{hl.quote}”
                            </p>
                          )}
                        </button>
                      );
                    })}
                    {filteredHighlights.length === 0 && (
                      <p className="py-4 text-center text-xs text-muted-foreground">
                        No highlights match the current filter.
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-lg border border-border/70 bg-muted/30 p-3 space-y-2">
                  <div className="text-xs font-semibold">Add highlight on page {page}</div>
                  <Input
                    aria-label="New highlight title"
                    placeholder="Highlight title (e.g., Redis TTL risk)"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                  />
                  <Input
                    aria-label="New highlight note"
                    placeholder="Reviewer note..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                  />
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      aria-label="Add PDF highlight"
                      onClick={handleAddHighlight}
                    >
                      <Plus className="size-3.5" />
                      Pin to Page {page}
                    </Button>
                    {selectedHighlight && (
                      <Button
                        size="sm"
                        variant="secondary"
                        aria-label="Ask Droid about selected highlight"
                        onClick={() =>
                          triggerAction(
                            `Explain how to remediate PDF highlight "${selectedHighlight.label}" on page ${selectedHighlight.page}: ${selectedHighlight.note}`,
                          )
                        }
                      >
                        <ArrowUpRight className="size-3.5" />
                        Ask Droid
                      </Button>
                    )}
                  </div>
                  {exportStatus && (
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                      {exportStatus}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="annotations" className="mt-0">
            <div className="grid gap-2.5 sm:grid-cols-2">
              {filteredHighlights.map((hl) => (
                <div
                  key={hl.id}
                  className="rounded-lg border border-border/70 bg-card p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{hl.label}</span>
                    <Badge variant={hl.severity === "critical" ? "destructive" : "secondary"}>
                      Page {hl.page} · {hl.severity ?? "info"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{hl.note}</p>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => {
                      setPage(hl.page);
                      setSelectedId(hl.id);
                      setActiveTab("document");
                    }}
                  >
                    Jump to page {hl.page}
                  </Button>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
