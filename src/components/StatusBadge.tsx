"use client";

import clsx from "clsx";
import { Wifi, WifiOff } from "lucide-react";

interface StatusBadgeProps {
  ok: boolean;
  location?: string;
  version?: string;
}

export default function StatusBadge({ ok, location, version }: StatusBadgeProps) {
  return (
    <div
      className={clsx(
        "flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-medium",
        ok
          ? "border-ha-success/40 bg-ha-success/10 text-ha-success"
          : "border-ha-danger/40 bg-ha-danger/10 text-ha-danger"
      )}
    >
      {ok ? <Wifi size={14} /> : <WifiOff size={14} />}
      <span>{ok ? `${location ?? "Home Assistant"} · v${version}` : "Offline"}</span>
    </div>
  );
}
