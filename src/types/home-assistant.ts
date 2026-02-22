// ─── Home Assistant Core Types ─────────────────────────────────────────────

export interface HAEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
  last_changed: string;
  last_updated: string;
  context: {
    id: string;
    parent_id: string | null;
    user_id: string | null;
  };
}

export interface HAService {
  name: string;
  description: string;
  fields: Record<string, HAServiceField>;
}

export interface HAServiceField {
  description: string;
  example?: unknown;
  required?: boolean;
  selector?: Record<string, unknown>;
}

export interface HAServiceDomain {
  domain: string;
  services: Record<string, HAService>;
}

export interface HAConfig {
  location_name: string;
  latitude: number;
  longitude: number;
  elevation: number;
  unit_system: {
    length: string;
    mass: string;
    temperature: string;
    volume: string;
  };
  time_zone: string;
  components: string[];
  version: string;
}

export interface HALogbookEntry {
  when: string;
  name: string;
  message?: string;
  entity_id?: string;
  icon?: string;
  source?: string;
  domain?: string;
}

export interface HAEventState {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}

// ─── Google Home / Voice Assistant Entity Attributes ───────────────────────

export interface GoogleHomeAttributes {
  friendly_name?: string;
  icon?: string;
  device_class?: string;
  supported_features?: number;
  // Google Home specific
  google_home_integration?: boolean;
  voice_assistant?: "google_home" | "alexa" | "none";
  room?: string;
}

// ─── Dashboard UI Types ─────────────────────────────────────────────────────

export type EntityDomain =
  | "light"
  | "switch"
  | "sensor"
  | "binary_sensor"
  | "climate"
  | "cover"
  | "media_player"
  | "scene"
  | "script"
  | "automation"
  | "camera"
  | "person"
  | "weather"
  | string;

export interface DashboardCard {
  entity_id: string;
  domain: EntityDomain;
  label: string;
  icon?: string;
  type: "toggle" | "info" | "climate" | "media" | "scene";
}

export interface ServiceCallPayload {
  domain: string;
  service: string;
  data?: Record<string, unknown>;
  target?: {
    entity_id?: string | string[];
    area_id?: string | string[];
    device_id?: string | string[];
  };
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status: number;
}
