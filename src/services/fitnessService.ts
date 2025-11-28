// API Service für Fitness & Ernährungs-Tracker
// Implementiert alle CRUD-Operationen für Living Apps Backend

import type {
  Uebung,
  Workout,
  Ernaehrung,
  WorkoutLog,
  Ziele,
  Koerperdaten,
} from '@/types/fitness';

// ============================================
// CONFIGURATION
// ============================================

const API_BASE_URL = '/api/rest'; // WICHTIG: Vite Proxy nutzen!
const API_KEY = import.meta.env.VITE_LIVING_APPS_API_KEY || '';

// App IDs aus Metadaten
export const APP_IDS = {
  UEBUNGEN: '6914a7e259d98c952771c809',
  WORKOUTS: '6914a7e7b773d677cf3838c1',
  ERNAEHRUNG: '6914a7e8078cdd936a7fe8bf',
  WORKOUT_LOGS: '6914a7e8154ee0268140a731',
  ZIELE: '6914a7ead630b6a1488ff831',
  KOERPERDATEN: '6914a7e9764e7bbbd63bbd93',
} as const;

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Erstellt vollständige URL für applookup-Felder
 * WICHTIG: Vollständige URL verwenden, NICHT /api/rest!
 */
export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

/**
 * Extrahiert record_id aus applookup URL
 * WICHTIG: Null-safe handling!
 */
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  const parts = url.split('/');
  return parts[parts.length - 1];
}

/**
 * Konvertiert Datum für date/date Felder
 */
export function formatDateForAPI(date: Date | string): string {
  if (typeof date === 'string') return date; // Bereits formatiert
  return date.toISOString().split('T')[0]; // YYYY-MM-DD
}

/**
 * Generic API Call Handler
 */
async function callLivingAppsAPI(
  method: string,
  endpoint: string,
  data?: any
): Promise<any> {
  const url = `${API_BASE_URL}${endpoint}`;

  const options: RequestInit = {
    method,
    headers: {
      'X-API-KEY': API_KEY,
      'Content-Type': 'application/json',
    },
  };

  if (data && (method === 'POST' || method === 'PATCH' || method === 'PUT')) {
    options.body = JSON.stringify(data);
  }

  const response = await fetch(url, options);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Living Apps API Error (${response.status}): ${errorText}`);
  }

  return response.json();
}

// ============================================
// ÜBUNGEN
// ============================================

export class UebungenService {
  static async getAll(): Promise<Uebung[]> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.UEBUNGEN}/records`);
    return Object.entries(data).map(([record_id, record]: [string, any]) => ({
      record_id,
      createdat: record.createdat,
      updatedat: record.updatedat,
      fields: record.fields,
    }));
  }

  static async getById(recordId: string): Promise<Uebung> {
    const data = await callLivingAppsAPI(
      'GET',
      `/apps/${APP_IDS.UEBUNGEN}/records/${recordId}`
    );
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  }

  static async create(fields: Uebung['fields']): Promise<Uebung> {
    const data = await callLivingAppsAPI('POST', `/apps/${APP_IDS.UEBUNGEN}/records`, fields);
    const recordId = data.record_id;
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  }
}

// ============================================
// WORKOUTS
// ============================================

export class WorkoutsService {
  static async getAll(): Promise<Workout[]> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.WORKOUTS}/records`);
    return Object.entries(data).map(([record_id, record]: [string, any]) => ({
      record_id,
      createdat: record.createdat,
      updatedat: record.updatedat,
      fields: record.fields,
    }));
  }

  static async getById(recordId: string): Promise<Workout> {
    const data = await callLivingAppsAPI(
      'GET',
      `/apps/${APP_IDS.WORKOUTS}/records/${recordId}`
    );
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  }

  static async create(fields: Workout['fields']): Promise<Workout> {
    // Datum-Konvertierung für date/date Feld
    const formattedFields = {
      ...fields,
      datum: formatDateForAPI(fields.datum),
    };

    const data = await callLivingAppsAPI('POST', `/apps/${APP_IDS.WORKOUTS}/records`, formattedFields);
    const recordId = data.record_id;
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  }

  static async update(recordId: string, fields: Partial<Workout['fields']>): Promise<Workout> {
    const formattedFields = fields.datum
      ? { ...fields, datum: formatDateForAPI(fields.datum) }
      : fields;

    const data = await callLivingAppsAPI(
      'PATCH',
      `/apps/${APP_IDS.WORKOUTS}/records/${recordId}`,
      formattedFields
    );
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  }

  static async delete(recordId: string): Promise<void> {
    await callLivingAppsAPI('DELETE', `/apps/${APP_IDS.WORKOUTS}/records/${recordId}`);
  }
}

// ============================================
// ERNÄHRUNG
// ============================================

export class ErnaehrungService {
  static async getAll(): Promise<Ernaehrung[]> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.ERNAEHRUNG}/records`);
    return Object.entries(data).map(([record_id, record]: [string, any]) => ({
      record_id,
      createdat: record.createdat,
      updatedat: record.updatedat,
      fields: record.fields,
    }));
  }

  static async getById(recordId: string): Promise<Ernaehrung> {
    const data = await callLivingAppsAPI(
      'GET',
      `/apps/${APP_IDS.ERNAEHRUNG}/records/${recordId}`
    );
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  }

  static async create(fields: Ernaehrung['fields']): Promise<Ernaehrung> {
    const formattedFields = {
      ...fields,
      datum: formatDateForAPI(fields.datum),
    };

    const data = await callLivingAppsAPI('POST', `/apps/${APP_IDS.ERNAEHRUNG}/records`, formattedFields);
    const recordId = data.record_id;
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  }
}

// ============================================
// WORKOUT-LOGS
// ============================================

export class WorkoutLogsService {
  static async getAll(): Promise<WorkoutLog[]> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.WORKOUT_LOGS}/records`);
    return Object.entries(data).map(([record_id, record]: [string, any]) => ({
      record_id,
      createdat: record.createdat,
      updatedat: record.updatedat,
      fields: record.fields,
    }));
  }

  static async getById(recordId: string): Promise<WorkoutLog> {
    const data = await callLivingAppsAPI(
      'GET',
      `/apps/${APP_IDS.WORKOUT_LOGS}/records/${recordId}`
    );
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  }

  static async create(fields: WorkoutLog['fields']): Promise<WorkoutLog> {
    // WICHTIG: applookup-Felder müssen vollständige URLs sein!
    const formattedFields = {
      ...fields,
      // URLs sind bereits im korrekten Format wenn mit createRecordUrl() erstellt
    };

    const data = await callLivingAppsAPI('POST', `/apps/${APP_IDS.WORKOUT_LOGS}/records`, formattedFields);
    const recordId = data.record_id;
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  }
}

// ============================================
// ZIELE
// ============================================

export class ZieleService {
  static async getAll(): Promise<Ziele[]> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.ZIELE}/records`);
    return Object.entries(data).map(([record_id, record]: [string, any]) => ({
      record_id,
      createdat: record.createdat,
      updatedat: record.updatedat,
      fields: record.fields,
    }));
  }

  static async getActive(): Promise<Ziele | null> {
    const all = await this.getAll();
    const active = all.find(z => z.fields.status === 'aktiv');
    return active || null;
  }

  static async create(fields: Ziele['fields']): Promise<Ziele> {
    const data = await callLivingAppsAPI('POST', `/apps/${APP_IDS.ZIELE}/records`, fields);
    const recordId = data.record_id;
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  }

  static async update(recordId: string, fields: Partial<Ziele['fields']>): Promise<Ziele> {
    const data = await callLivingAppsAPI(
      'PATCH',
      `/apps/${APP_IDS.ZIELE}/records/${recordId}`,
      fields
    );
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  }
}

// ============================================
// KÖRPERDATEN
// ============================================

export class KoerperdatenService {
  static async getAll(): Promise<Koerperdaten[]> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.KOERPERDATEN}/records`);
    return Object.entries(data).map(([record_id, record]: [string, any]) => ({
      record_id,
      createdat: record.createdat,
      updatedat: record.updatedat,
      fields: record.fields,
    }));
  }

  static async create(fields: Koerperdaten['fields']): Promise<Koerperdaten> {
    const formattedFields = {
      ...fields,
      datum: formatDateForAPI(fields.datum),
    };

    const data = await callLivingAppsAPI('POST', `/apps/${APP_IDS.KOERPERDATEN}/records`, formattedFields);
    const recordId = data.record_id;
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  }
}
