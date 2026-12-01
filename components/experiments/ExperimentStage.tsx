"use client";

import dynamic from "next/dynamic";

// Each experiment is its own chunk, loaded only on the client.
const FlowField = dynamic(() => import("./FlowField").then((m) => m.FlowField), { ssr: false });
const Lens = dynamic(() => import("./Lens").then((m) => m.Lens), { ssr: false });
const Repel = dynamic(() => import("./Repel").then((m) => m.Repel), { ssr: false });

type Props = { kind: "flow" | "lens" | "repel"; word?: string };

export function ExperimentStage({ kind, word }: Props) {
  return (
    <div className="absolute inset-0">
      {kind === "flow" ? <FlowField /> : null}
      {kind === "lens" ? <Lens /> : null}
      {kind === "repel" ? <Repel word={word ?? ""} /> : null}
    </div>
  );
}
