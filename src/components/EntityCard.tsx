"use client";

import { useState } from "react";
import clsx from "clsx";
import { Lightbulb, Power, Thermometer, Tv, PlayCircle, Info } from "lucide-react";
import type { HAEntity } from "@/types/home-assistant";

interface EntityCardProps {
  entity: HAEntity;
  onToggle?: (entityId: string) => Promise<void>;
}

const DOMAIN_ICONS: Record<string, React.ReactNode> = {
  light: <Lightbulb size={20} />,
  switch: <Power size={20} />,
  climate: <Thermometer size={20} />,
  media_player: <Tv size={20} />,
  scene: <PlayCircle size={20} />,
  script: <PlayCircle size={20} />,
};

function getDomain(entityId: string): string {
  return entityId.split(".")[0];
}

function stateColor(state: string): string {
  switch (state) {
    case "on":
    case "open":
    case "playing":
    case "home":
      return "text-ha-primary border-ha-primary";
    case "off":
    case "closed":
    case "idle":
    case "not_home":
      return "text-gray-500 border-ha-border";
    case "unavailable":
      return "text-ha-danger border-ha-danger/40";
    default:
      return "text-gray-400 border-ha-border";
  }
}

export default function EntityCard({ entity, onToggle }: EntityCardProps) {
  const [loading, setLoading] = useState(false);
  const domain = getDomain(entity.entity_id);
  const icon = DOMAIN_ICONS[domain] ?? <Info size={20} />;
  const label =
    (entity.attributes.friendly_name as string) ?? entity.entity_id;
  const isToggleable = ["light", "switch", "input_boolean"].includes(domain);
  const isScene = ["scene", "script"].includes(domain);

  const handleAction = async () => {
    if (!onToggle) return;
    setLoading(true);
    try {
      await onToggle(entity.entity_id);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={clsx(
        "rounded-xl border bg-ha-card p-4 flex flex-col gap-3 transition-all",
        stateColor(entity.state),
        (isToggleable || isScene) &&
          "cursor-pointer hover:border-ha-primary/60 hover:shadow-lg hover:shadow-ha-primary/10"
      )}
      onClick={isToggleable || isScene ? handleAction : undefined}
    >
      <div className="flex items-center justify-between">
        <span className="opacity-70">{icon}</span>
        <span
          className={clsx(
            "text-xs px-2 py-0.5 rounded-full font-medium uppercase tracking-wide",
            entity.state === "on" || entity.state === "open"
              ? "bg-ha-primary/20 text-ha-primary"
              : "bg-ha-border/30 text-gray-400"
          )}
        >
          {loading ? "..." : entity.state}
        </span>
      </div>

      <div>
        <p className="text-sm font-semibold text-white truncate">{label}</p>
        <p className="text-xs text-gray-500 truncate">{entity.entity_id}</p>
      </div>

      {/* Extra attributes */}
      {domain === "sensor" && (
        <p className="text-2xl font-bold text-white">
          {entity.state}
          {entity.attributes.unit_of_measurement
            ? ` ${entity.attributes.unit_of_measurement}`
            : ""}
        </p>
      )}

      {domain === "climate" && (
        <p className="text-sm text-gray-400">
          Target:{" "}
          {entity.attributes.temperature ?? "–"}°
          {entity.attributes.hvac_action
            ? ` · ${entity.attributes.hvac_action}`
            : ""}
        </p>
      )}
    </div>
  );
}
