"use client";

import * as React from "react";
import { useTriggerAction } from "@openuidev/react-lang";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, FileCode2, FlaskConical, GitCompare, ShieldAlert, X } from "lucide-react";

export interface DiffHunk {
  id: string;
  filePath: string;
  lineRange: string;
  severity: "high" | "medium" | "low";
  category: string;
  finding: string;
  explanation: string;
  beforeCode: string;
  afterCode: string;
  suggestedTest?: string;
}

export interface DiffReviewStudioProps {
  title: string;
  branch?: string;
  summary?: string;
  hunks: DiffHunk[];
}

type HunkDecision = "pending" | "applied" | "tested" | "dismissed";

export function DiffReviewStudio({
  title,
  branch = "feat/checkout-hardening",
  summary,
  hunks = [],
}: DiffReviewStudioProps) {
  const triggerAction = useTriggerAction();
  const [severityFilter, setSeverityFilter] = React.useState<string>("all");
  const [queueFilter, setQueueFilter] = React.useState<string>("all");
  const [decisions, setDecisions] = React.useState<Record<string, HunkDecision>>({});
  const [auditLog, setAuditLog] = React.useState<string | null>(null);

  const decidedCount = Object.values(decisions).filter((d) => d !== "pending").length;
  const progressPct = hunks.length ? Math.round((decidedCount / hunks.length) * 100) : 0;

  const visibleHunks = React.useMemo(() => {
    return hunks.filter((hunk) => {
      if (severityFilter !== "all" && hunk.severity !== severityFilter) return false;
      const status = decisions[hunk.id] ?? "pending";
      if (queueFilter === "pending" && status !== "pending") return false;
      if (queueFilter === "applied" && status !== "applied" && status !== "tested") return false;
      if (queueFilter === "dismissed" && status !== "dismissed") return false;
      return true;
    });
  }, [hunks, severityFilter, queueFilter, decisions]);

  const recordDecision = async (hunk: DiffHunk, decision: HunkDecision) => {
    setDecisions((prev) => ({ ...prev, [hunk.id]: decision }));
    setAuditLog(`${decision.toUpperCase()} · ${hunk.filePath} (${hunk.lineRange})`);
    try {
      await fetch("/api/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "diff-decision",
          payload: { hunkId: hunk.id, filePath: hunk.filePath, decision },
        }),
      });
    } catch {
      // Non-blocking audit call
    }
    if (decision === "applied" || decision === "tested") {
      triggerAction(
        `${decision === "applied" ? "Apply fix" : "Add regression test"} for ${hunk.filePath} (${hunk.lineRange}): ${hunk.finding}`,
      );
    }
  };

  return (
    <Card className="border-border/80 shadow-sm" data-studio="DiffReviewStudio">
      <CardHeader className="border-b border-border/60 pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="gap-1 font-mono text-[11px]">
                <GitCompare className="size-3" />
                Diff Review Studio
              </Badge>
              <Badge variant="outline" className="font-mono text-[11px]">
                {branch}
              </Badge>
              <Badge variant="outline" className="font-mono text-[11px]">
                {decidedCount}/{hunks.length} triaged ({progressPct}%)
              </Badge>
            </div>
            <CardTitle className="text-base">{title}</CardTitle>
            {summary && <CardDescription className="text-xs">{summary}</CardDescription>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              aria-label="Diff severity filter"
              value={severityFilter}
              onValueChange={(v) => setSeverityFilter(v ?? "all")}
            >
              <SelectTrigger size="sm" className="w-36" aria-label="Diff severity filter">
                <SelectValue placeholder="All severities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All severities</SelectItem>
                <SelectItem value="high">High severity</SelectItem>
                <SelectItem value="medium">Medium severity</SelectItem>
                <SelectItem value="low">Low severity</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Tabs
            value={queueFilter}
            onValueChange={(v) => setQueueFilter(v ?? "all")}
            aria-label="Review queue filter"
          >
            <TabsList>
              <TabsTrigger value="all">All ({hunks.length})</TabsTrigger>
              <TabsTrigger value="pending">
                Pending ({hunks.length - decidedCount})
              </TabsTrigger>
              <TabsTrigger value="applied">
                Applied (
                {Object.values(decisions).filter((d) => d === "applied" || d === "tested").length})
              </TabsTrigger>
              <TabsTrigger value="dismissed">
                Dismissed ({Object.values(decisions).filter((d) => d === "dismissed").length})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {auditLog && (
            <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
              {auditLog}
            </span>
          )}
        </div>

        <div className="space-y-3">
          {visibleHunks.map((hunk) => {
            const status = decisions[hunk.id] ?? "pending";
            return (
              <div
                key={hunk.id}
                className="overflow-hidden rounded-lg border border-border/80 bg-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-muted/40 px-3 py-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <FileCode2 className="size-3.5 text-muted-foreground" />
                    <span className="font-mono text-xs font-semibold">{hunk.filePath}</span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      L{hunk.lineRange}
                    </span>
                    <Badge
                      variant={
                        hunk.severity === "high"
                          ? "destructive"
                          : hunk.severity === "medium"
                            ? "secondary"
                            : "outline"
                      }
                      className="gap-1 font-mono text-[10px] uppercase"
                    >
                      <ShieldAlert className="size-3" />
                      {hunk.severity} · {hunk.category}
                    </Badge>
                  </div>

                  {status !== "pending" && (
                    <Badge
                      variant={status === "dismissed" ? "outline" : "default"}
                      className="font-mono text-[10px] uppercase"
                    >
                      {status}
                    </Badge>
                  )}
                </div>

                <div className="space-y-3 p-3">
                  <div>
                    <div className="text-sm font-medium">{hunk.finding}</div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{hunk.explanation}</p>
                  </div>

                  <div className="grid gap-2 md:grid-cols-2">
                    <div className="code-scroll overflow-x-auto rounded-md border border-rose-500/30 bg-rose-500/8 p-2.5">
                      <div className="mb-1 font-mono text-[10px] font-semibold uppercase text-rose-600 dark:text-rose-400">
                        - Before
                      </div>
                      <pre className="font-mono text-xs leading-relaxed text-foreground/90">
                        {hunk.beforeCode}
                      </pre>
                    </div>
                    <div className="code-scroll overflow-x-auto rounded-md border border-emerald-500/30 bg-emerald-500/8 p-2.5">
                      <div className="mb-1 font-mono text-[10px] font-semibold uppercase text-emerald-600 dark:text-emerald-400">
                        + Proposed Fix
                      </div>
                      <pre className="font-mono text-xs leading-relaxed text-foreground/90">
                        {hunk.afterCode}
                      </pre>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button
                      size="sm"
                      variant={status === "applied" ? "secondary" : "default"}
                      aria-label={`Apply fix for ${hunk.filePath}`}
                      onClick={() => void recordDecision(hunk, "applied")}
                    >
                      <Check className="size-3.5" />
                      {status === "applied" ? "Fix Applied" : "Apply Fix"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`Add test for ${hunk.filePath}`}
                      onClick={() => void recordDecision(hunk, "tested")}
                    >
                      <FlaskConical className="size-3.5" />
                      {status === "tested" ? "Test Queued" : "Add Test"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Dismiss finding for ${hunk.filePath}`}
                      onClick={() => void recordDecision(hunk, "dismissed")}
                    >
                      <X className="size-3.5" />
                      Dismiss
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}

          {visibleHunks.length === 0 && (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
              No diff hunks match the current severity and queue filters.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
