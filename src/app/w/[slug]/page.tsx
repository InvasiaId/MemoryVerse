import React from "react";
import { CURATED_WORLDS } from "@/lib/sampleWorlds";
import { WorldViewerClient } from "@/components/viewer/WorldViewerClient";

export function generateStaticParams() {
  return CURATED_WORLDS.map((w) => ({ slug: w.slug }));
}

export default async function CuratedWorldSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <WorldViewerClient worldId={slug} />;
}
