# HA Dashboard

> A **Next.js 14 + TypeScript** dashboard for [Home Assistant](https://www.home-assistant.io/), with support for Google Home–integrated devices.

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Docker](https://img.shields.io/badge/Docker-ready-blue?logo=docker)
![CI](https://github.com/ChomasDev/ha-dashboard/actions/workflows/ci.yml/badge.svg)

---

## Features

- 🏠 **Real-time dashboard** — entity state cards auto-refresh every 15s
- 🔌 **Toggle controls** — lights, switches, scenes, and scripts
- 🌡️ **Sensor display** — temperature, humidity, binary sensors
- 🔍 **Domain filter** — filter by Light / Switch / Sensor / Climate / etc.
- 📡 **REST API routes** — `/api/entities`, `/api/services`, `/api/health`, `/api/logbook`
- 🐳 **Docker & Compose** ready
- ✅ **GitHub Actions CI** — type-check + lint + build + Docker build

---

## Google Home Integration

Home Assistant natively integrates with **Google Home** via the [Google Assistant integration](https://www.home-assistant.io/integrations/google_assistant/).

Once connected, all your Google Home devices appear as standard HA entities and are visible in this dashboard — lights, thermostats, media players, and more.

**To enable:**
1. In Home Assistant, go to **Settings → Devices & Services → Add Integration → Google Assistant**
2. Follow the OAuth flow to link your Google account
3. Your Google Home devices will sync into HA as entities
4. This dashboard picks them up automatically via the REST API

---

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/ChomasDev/ha-dashboard.git
cd ha-dashboard
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
HA_URL=http://homeassistant.local:8123
HA_TOKEN=your_long_lived_access_token_here
```

**How to get a Long-Lived Access Token:**
1. Open Home Assistant → your profile (bottom-left avatar)
2. Scroll to **Long-Lived Access Tokens**
3. Click **Create Token**, copy it

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Docker

```bash
# Build and run
docker compose up -d

# With env vars
HA_URL=http://homeassistant.local:8123 HA_TOKEN=your_token docker compose up -d
```

---

## API Reference

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/health` | HA connectivity + version |
| `GET` | `/api/entities` | All entity states |
| `GET` | `/api/entities?domain=light` | Entities filtered by domain |
| `GET` | `/api/entities/:entityId` | Single entity state |
| `POST` | `/api/services` | Call any HA service |
| `GET` | `/api/logbook?hours=6` | Recent logbook entries |

### Service Call Example

```bash
curl -X POST http://localhost:3000/api/services \
  -H "Content-Type: application/json" \
  -d '{
    "domain": "light",
    "service": "turn_on",
    "target": { "entity_id": "light.living_room" },
    "data": { "brightness_pct": 80, "color_temp": 4000 }
  }'
```

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── health/route.ts       # GET  /api/health
│   │   ├── entities/route.ts     # GET  /api/entities
│   │   ├── entities/[id]/route.ts# GET  /api/entities/:id
│   │   ├── services/route.ts     # POST /api/services
│   │   └── logbook/route.ts      # GET  /api/logbook
│   ├── layout.tsx
│   ├── page.tsx                  # Main dashboard
│   └── globals.css
├── components/
│   ├── EntityCard.tsx            # Entity tile UI
│   ├── StatusBadge.tsx           # HA connection status
│   └── DomainFilter.tsx          # Domain tabs
├── lib/
│   └── ha-client.ts              # Home Assistant REST client
└── types/
    └── home-assistant.ts         # Shared TypeScript types
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `HA_URL` | ✅ | Home Assistant base URL |
| `HA_TOKEN` | ✅ | Long-Lived Access Token |

---

## License

MIT
