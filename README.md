# Fitness & Ernährungs-Tracker Dashboard

Ein modernes, reaktives Dashboard für das Living Apps Fitness & Ernährungs-Tracker Backend.

## Features

- **Übersichts-KPIs**: Workouts diese Woche, durchschnittliche Dauer, Kalorien, Gewicht
- **Ziel-Fortschritt**: Visuelles Tracking deiner Trainings- und Ernährungsziele
- **Workout-Trends**: Häufigkeit, Dauer und Trainingstypen-Verteilung (30 Tage)
- **Ernährungs-Trends**: Kalorien, Makronährstoffe und Mahlzeiten (14 Tage)
- **Gewichtsverlauf**: Tracking von Körpergewicht und Körperfettanteil
- **Quick Actions**: Schnelles Hinzufügen neuer Workouts per Dialog
- **Letzte Aktivitäten**: Übersicht der letzten Workouts und Mahlzeiten

## Tech Stack

- **React 18** + **TypeScript** (via Vite)
- **shadcn/ui** Komponenten (Tailwind CSS v4)
- **Living Apps REST API** (direkter fetch mit Vite Proxy)
- **date-fns** für Datumsformatierung
- **recharts** für Datenvisualisierung

## Installation

1. **Abhängigkeiten installieren**:
   ```bash
   npm install
   ```

2. **Umgebungsvariablen konfigurieren**:
   ```bash
   cp .env.example .env
   ```

   Trage deinen Living Apps API-Key ein:
   ```
   VITE_LIVING_APPS_API_KEY=dein_api_key_hier
   ```

3. **Development Server starten**:
   ```bash
   npm run dev
   ```

4. **Production Build erstellen**:
   ```bash
   npm run build
   ```

## Living Apps API

Das Projekt nutzt die Living Apps REST API mit folgenden Apps:

- **Übungen** (`6914a7e259d98c952771c809`)
- **Workouts** (`6914a7e7b773d677cf3838c1`)
- **Ernährung** (`6914a7e8078cdd936a7fe8bf`)
- **Workout-Logs** (`6914a7e8154ee0268140a731`)
- **Ziele** (`6914a7ead630b6a1488ff831`)
- **Körperdaten** (`6914a7e9764e7bbbd63bbd93`)

### CORS-Lösung

Das Projekt verwendet einen Vite Proxy, um CORS-Probleme zu vermeiden:

```typescript
// In der App verwenden:
const API_BASE_URL = '/api/rest';  // Wird zu https://my.living-apps.de/rest umgeleitet
```

Die Konfiguration befindet sich in `vite.config.ts`.

## Projektstruktur

```
src/
├── components/ui/      # shadcn/ui Komponenten
├── pages/
│   └── Dashboard.tsx   # Haupt-Dashboard Komponente
├── services/
│   └── fitnessService.ts  # Living Apps API Service
├── types/
│   └── fitness.ts      # TypeScript Type Definitionen
└── App.tsx             # Root Component
```

## API Service

Der `fitnessService.ts` bietet TypeScript-basierte Service-Klassen für alle Apps:

```typescript
// Beispiel: Workouts abrufen
const workouts = await WorkoutsService.getAll();

// Beispiel: Neues Workout erstellen
await WorkoutsService.create({
  datum: '2025-11-28',
  typ: 'push',
  dauer_minuten: 60,
  stimmung: 'gut',
  rest_day: false,
});
```

## Dashboard-Komponenten

### KPI Cards
- Workouts diese Woche
- Durchschnittliche Workout-Dauer
- Kalorien gestern
- Aktuelles Gewicht mit Trend

### Charts
- **Workout-Häufigkeit**: BarChart (30 Tage)
- **Trainingstypen-Verteilung**: PieChart
- **Workout-Dauer**: AreaChart (30 Tage)
- **Kalorien & Makronährstoffe**: LineChart (14 Tage)
- **Mahlzeiten-Häufigkeit**: BarChart (14 Tage)
- **Gewichtsverlauf**: LineChart (letzte 30 Messungen)

### Quick Actions
- **Workout hinzufügen**: Dialog zum schnellen Erfassen neuer Trainingseinheiten

## Entwicklung

### Code-Generierung

Das Dashboard wurde automatisch aus den Living Apps Metadaten generiert:

```bash
# Metadaten befinden sich in:
app_metadata.json
```

### Wichtige Hinweise

1. **Datumsformate**:
   - `date/date` Felder: `YYYY-MM-DD`
   - `date/datetimeminute` Felder: `YYYY-MM-DDTHH:MM` (ohne Sekunden!)

2. **applookup URLs**:
   - Für API-Calls: `/api/rest` (Proxy)
   - Für applookup-Werte: `https://my.living-apps.de/rest` (vollständige URL)

3. **TypeScript verbatimModuleSyntax**:
   - Immer `type` Keyword bei Type-Only Imports verwenden:
     ```typescript
     import type { Workout } from '@/types/fitness';
     ```

## Lizenz

Erstellt mit [Lilo AI](https://lilo-app.de) für Living Apps Backend.
