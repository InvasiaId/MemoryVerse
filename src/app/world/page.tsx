"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { WorldViewerClient } from "@/components/viewer/WorldViewerClient";

function WorldQueryReader() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? undefined;
  const shareToken = searchParams.get("s") ?? undefined;

  return <WorldViewerClient worldId={id} shareToken={shareToken} />;
}

export default function WorldPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-[#FBF9F3] p-6">
          <p className="font-display text-lg text-[#554E5E]">
            Menyiapkan diorama pulau kenangan...
          </p>
        </main>
      }
    >
      <WorldQueryReader />
    </Suspense>
  );
}
