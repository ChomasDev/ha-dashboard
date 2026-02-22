"use client";

import { useState, useEffect, useCallback } from "react";
import { RefreshCw, Home } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import EntityCard from "@/components/EntityCard";
import DomainFilter from "@/components/DomainFilter";
import type { HAEntity } from "@/types/home-assistant";

interface HealthData {
  ok: boolean;
  location?: string;
  version?: string;
  error?: string;
}

export default function DashboardPage() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [entities, setEntities] = useState<HAEntity[]>([]);
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [healthRes, entitiesRes] = await Promise.all([
        fetch("/api/health"),
        fetch(`/api/entities${domain ? `?domain=${domain}` : ""}`),
      ]);
      const [healthData, entitiesData] = await Promise.all([
        healthRes.json(),
        entitiesRes.json(),
      ]);
      setHealth(healthData as HealthData);
      setEntities(Array.isArray(entitiesData) ? entitiesData : []);
    } catch (err) {
      console.error("Failed to fetch HA data:", err);
      setHealth({ ok: false, error: "Connection failed" });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [domain]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto-refresh every 15 seconds
  useEffect(() => {
    const interval = setInterval(fetchData, 15_000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleToggle = async (entityId: string) => {
    const domain = entityId.split(".")[0];
    const isScene = ["scene", "script"].includes(domain);

    await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        domain,
        service: isScene ? "turn_on" : "toggle",
        target: { entity_id: entityId },
      }),
    });

    // Refresh state after action
    setTimeout(fetchData, 500);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleDomainChange = (d: string) => {
    setDomain(d);
    setLoading(true);
  };

  const toggleableEntities = entities.filter((e) =>
    ["light", "switch", "input_boolean", "scene", "script"].includes(
      e.entity_id.split(".")[0]
    )
  );
  const infoEntities = entities.filter((e) =>
    ["sensor", "binary_sensor", "weather", "person", "climate", "media_player"].includes(
      e.entity_id.split(".")[0]
    )
  );
  const otherEntities = entities.filter(
    (e) =>
      !toggleableEntities.includes(e) && !infoEntities.includes(e)
  );

  return (
    <div className="min-h-screen bg-ha-dark p-4 md:p-8">
      {/* Header */}
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-ha-primary/20 border border-ha-primary/40 flex items-center justify-center">
            <Home size={18} className="text-ha-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">HA Dashboard</h1>
            <p className="text-xs text-gray-500">Home Assistant Control Panel</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {health && (
            <StatusBadge
              ok={health.ok}
              location={health.location}
              version={health.version}
            />
          )}
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 rounded-lg border border-ha-border text-gray-400 hover:text-white hover:border-ha-primary/50 transition-colors"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
          </button>
        </div>
      </header>

      {/* Domain Filter */}
      <div className="mb-6">
        <DomainFilter active={domain} onChange={handleDomainChange} />
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center h-64 text-gray-500">
          <RefreshCw size={24} className="animate-spin mr-2" />
          Connecting to Home Assistant…
        </div>
      ) : health?.ok === false ? (
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <p className="text-ha-danger text-lg font-semibold">
            Cannot reach Home Assistant
          </p>
          <p className="text-gray-500 text-sm text-center max-w-sm">
            Make sure <code className="text-ha-primary">HA_URL</code> and{" "}
            <code className="text-ha-primary">HA_TOKEN</code> are set in your{" "}
            <code>.env.local</code> file.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Controls */}
          {toggleableEntities.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4">
                Controls
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                {toggleableEntities.map((e) => (
                  <EntityCard key={e.entity_id} entity={e} onToggle={handleToggle} />
                ))}
              </div>
            </section>
          )}

          {/* Sensors / Info */}
          {infoEntities.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4">
                Sensors & Info
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                {infoEntities.map((e) => (
                  <EntityCard key={e.entity_id} entity={e} />
                ))}
              </div>
            </section>
          )}

          {/* Other */}
          {otherEntities.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4">
                Other
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                {otherEntities.map((e) => (
                  <EntityCard key={e.entity_id} entity={e} />
                ))}
              </div>
            </section>
          )}

          {entities.length === 0 && (
            <div className="text-center text-gray-500 py-16">
              No entities found
              {domain && ` for domain "${domain}"`}.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
