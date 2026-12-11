import { discoverDroidModels, hasDroidCredentials } from "@/lib/droid-runtime";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const { models, source } = await discoverDroidModels();
  return Response.json({
    models,
    source,
    hasCredentials: hasDroidCredentials(),
    defaultWorkspace: process.cwd(),
  });
}
