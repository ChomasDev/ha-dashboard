"use client";

import clsx from "clsx";

const DOMAINS = [
  { label: "All", value: "" },
  { label: "Lights", value: "light" },
  { label: "Switches", value: "switch" },
  { label: "Sensors", value: "sensor" },
  { label: "Climate", value: "climate" },
  { label: "Media", value: "media_player" },
  { label: "Scenes", value: "scene" },
];

interface DomainFilterProps {
  active: string;
  onChange: (domain: string) => void;
}

export default function DomainFilter({ active, onChange }: DomainFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {DOMAINS.map((d) => (
        <button
          key={d.value}
          onClick={() => onChange(d.value)}
          className={clsx(
            "px-3 py-1 rounded-full text-sm font-medium border transition-colors",
            active === d.value
              ? "bg-ha-primary text-white border-ha-primary"
              : "bg-transparent text-gray-400 border-ha-border hover:border-ha-primary/50 hover:text-white"
          )}
        >
          {d.label}
        </button>
      ))}
    </div>
  );
}
