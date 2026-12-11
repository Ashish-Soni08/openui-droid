import type { Metadata } from "next";
import "./proto.css";
import { ProtoShellHarness } from "@/components/proto/shell/proto-shell-harness";

export const metadata: Metadata = {
  title: "Shell Prototype · openui-droid",
  description: "Throwaway design exploration comparing 3 shell & entry directions.",
};

interface ProtoShellPageProps {
  searchParams: Promise<{ v?: string | string[] }>;
}

export default async function ProtoShellPage({ searchParams }: ProtoShellPageProps) {
  const params = await searchParams;
  const rawParam = Array.isArray(params.v) ? params.v[0] : params.v;
  const parsed = Number.parseInt(rawParam ?? "1", 10);
  const initialVariantIndex =
    Number.isFinite(parsed) && parsed >= 1 && parsed <= 3 ? parsed - 1 : 0;

  return <ProtoShellHarness initialVariantIndex={initialVariantIndex} />;
}
