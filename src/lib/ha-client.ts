/**
 * Home Assistant REST API Client
 *
 * Wraps the HA REST API with typed methods.
 * Docs: https://developers.home-assistant.io/docs/api/rest/
 */

import axios, { AxiosInstance, AxiosError } from "axios";
import type {
  HAEntity,
  HAConfig,
  HALogbookEntry,
  ServiceCallPayload,
} from "@/types/home-assistant";

// ─── Client Config ───────────────────────────────────────────────────────────

interface HAClientConfig {
  baseUrl: string;
  token: string;
  timeout?: number;
}

// ─── HA Client Class ─────────────────────────────────────────────────────────

export class HomeAssistantClient {
  private http: AxiosInstance;

  constructor(config: HAClientConfig) {
    this.http = axios.create({
      baseURL: `${config.baseUrl}/api`,
      timeout: config.timeout ?? 10_000,
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
    });

    // Response error interceptor
    this.http.interceptors.response.use(
      (res) => res,
      (err: AxiosError) => {
        const status = err.response?.status;
        const message =
          (err.response?.data as Record<string, string>)?.message ??
          err.message;
        console.error(`[HA Client] ${status} – ${message}`);
        return Promise.reject(err);
      }
    );
  }

  // ─── Health ────────────────────────────────────────────────────────────────

  /** Check API connectivity. Returns true if reachable. */
  async ping(): Promise<boolean> {
    try {
      const res = await this.http.get<{ message: string }>("/");
      return res.data?.message === "API running.";
    } catch {
      return false;
    }
  }

  // ─── Config ────────────────────────────────────────────────────────────────

  /** Get Home Assistant configuration info. */
  async getConfig(): Promise<HAConfig> {
    const res = await this.http.get<HAConfig>("/config");
    return res.data;
  }

  // ─── Entities / States ────────────────────────────────────────────────────

  /** List all entity states. */
  async getStates(): Promise<HAEntity[]> {
    const res = await this.http.get<HAEntity[]>("/states");
    return res.data;
  }

  /** Get state for a single entity. */
  async getState(entityId: string): Promise<HAEntity> {
    const res = await this.http.get<HAEntity>(`/states/${entityId}`);
    return res.data;
  }

  /** Get all entities for a specific domain (e.g. "light", "switch"). */
  async getStatesByDomain(domain: string): Promise<HAEntity[]> {
    const all = await this.getStates();
    return all.filter((e) => e.entity_id.startsWith(`${domain}.`));
  }

  // ─── Services ─────────────────────────────────────────────────────────────

  /** Call a Home Assistant service. */
  async callService(payload: ServiceCallPayload): Promise<HAEntity[]> {
    const { domain, service, data = {}, target } = payload;
    const body = target ? { ...data, ...target } : data;
    const res = await this.http.post<HAEntity[]>(
      `/services/${domain}/${service}`,
      body
    );
    return res.data;
  }

  // ─── Convenience Helpers ──────────────────────────────────────────────────

  /** Turn a light/switch on. */
  async turnOn(entityId: string, extra?: Record<string, unknown>) {
    return this.callService({
      domain: entityId.split(".")[0],
      service: "turn_on",
      target: { entity_id: entityId },
      data: extra,
    });
  }

  /** Turn a light/switch off. */
  async turnOff(entityId: string) {
    return this.callService({
      domain: entityId.split(".")[0],
      service: "turn_off",
      target: { entity_id: entityId },
    });
  }

  /** Toggle a light/switch. */
  async toggle(entityId: string) {
    return this.callService({
      domain: entityId.split(".")[0],
      service: "toggle",
      target: { entity_id: entityId },
    });
  }

  /** Activate a scene. */
  async activateScene(entityId: string) {
    return this.callService({
      domain: "scene",
      service: "turn_on",
      target: { entity_id: entityId },
    });
  }

  /** Run a script. */
  async runScript(entityId: string) {
    const scriptId = entityId.replace("script.", "");
    return this.callService({
      domain: "script",
      service: scriptId,
    });
  }

  // ─── Logbook ──────────────────────────────────────────────────────────────

  /** Get logbook entries (last N hours). */
  async getLogbook(hours = 6, entityId?: string): Promise<HALogbookEntry[]> {
    const since = new Date(Date.now() - hours * 3_600_000).toISOString();
    const params: Record<string, string> = {};
    if (entityId) params.entity = entityId;
    const res = await this.http.get<HALogbookEntry[]>(`/logbook/${since}`, {
      params,
    });
    return res.data;
  }
}

// ─── Singleton ────────────────────────────────────────────────────────────────

let _client: HomeAssistantClient | null = null;

export function getHAClient(): HomeAssistantClient {
  if (!_client) {
    const baseUrl = process.env.HA_URL;
    const token = process.env.HA_TOKEN;

    if (!baseUrl || !token) {
      throw new Error(
        "Missing HA_URL or HA_TOKEN environment variables. " +
          "Copy .env.example to .env.local and fill in your credentials."
      );
    }

    _client = new HomeAssistantClient({ baseUrl, token });
  }
  return _client;
}
