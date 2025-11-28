// TypeScript Types für Fitness & Ernährungs-Tracker
// Auto-generiert aus Living Apps API Metadaten

// ============================================
// BASE TYPES
// ============================================

export interface LivingAppsRecord {
  record_id: string;
  createdat: string;
  updatedat: string | null;
}

// ============================================
// ÜBUNGEN
// ============================================

export type MuskelgruppeType = 'brust' | 'ruecken' | 'beine' | 'schultern' | 'bizeps' | 'trizeps' | 'bauch' | 'ganzkoerper';
export type EquipmentType = 'langhantel' | 'kurzhantel' | 'maschine' | 'kabelzug' | 'bodyweight' | 'kettlebell' | 'resistance_band' | 'sonstiges';
export type SchwierigkeitsgradType = 'anfaenger' | 'fortgeschritten' | 'experte';

export interface UebungFields {
  name: string;
  muskelgruppe: MuskelgruppeType;
  equipment: EquipmentType;
  schwierigkeitsgrad: SchwierigkeitsgradType;
}

export interface Uebung extends LivingAppsRecord {
  fields: UebungFields;
}

// ============================================
// WORKOUTS
// ============================================

export type TrainingstypType = 'push' | 'pull' | 'beine' | 'ganzkoerper' | 'oberkoerper' | 'unterkoerper' | 'cardio' | 'sonstiges';
export type StimmungType = 'schlecht' | 'okay' | 'gut' | 'brutal';

export interface WorkoutFields {
  datum: string; // YYYY-MM-DD
  typ: TrainingstypType;
  dauer_minuten: number;
  stimmung: StimmungType;
  rest_day: boolean;
}

export interface Workout extends LivingAppsRecord {
  fields: WorkoutFields;
}

// ============================================
// ERNÄHRUNG
// ============================================

export type MahlzeittypType = 'fruehstueck' | 'snack' | 'mittagessen' | 'abendessen' | 'pre_workout' | 'post_workout' | 'sonstiges';

export interface ErnaehrungFields {
  datum: string; // YYYY-MM-DD
  mahlzeit_typ: MahlzeittypType;
  beschreibung: string;
  kalorien: number;
  protein: number;
  carbs: number;
  fett: number;
}

export interface Ernaehrung extends LivingAppsRecord {
  fields: ErnaehrungFields;
}

// ============================================
// WORKOUT-LOGS
// ============================================

export type RPEType = 'rpe_1' | 'rpe_2' | 'rpe_3' | 'rpe_4' | 'rpe_5' | 'rpe_6' | 'rpe_7' | 'rpe_8' | 'rpe_9' | 'rpe_10';

export interface WorkoutLogFields {
  workout: string | null; // applookup URL to workout
  uebung: string | null; // applookup URL to uebung
  satz_nummer: number;
  gewicht: number;
  wiederholungen: number;
  rpe: RPEType;
}

export interface WorkoutLog extends LivingAppsRecord {
  fields: WorkoutLogFields;
}

// ============================================
// ZIELE
// ============================================

export type ZielStatusType = 'aktiv' | 'erreicht' | 'verworfen';

export interface ZieleFields {
  taeglich_kalorien: number;
  taeglich_protein: number;
  trainingstage_pro_woche: number;
  schlaf_ziel_stunden: number;
  status: ZielStatusType;
  notizen: string;
}

export interface Ziele extends LivingAppsRecord {
  fields: ZieleFields;
}

// ============================================
// KÖRPERDATEN
// ============================================

export interface KoerperdatenFields {
  datum: string; // YYYY-MM-DD
  gewicht_kg: number;
  kfa_geschaetzt: number | null;
  brustumfang: number | null;
  taillenumfang: number | null;
  hueftumfang: number | null;
  armumfang: number | null;
  beinumfang: number | null;
  notizen: string;
}

export interface Koerperdaten extends LivingAppsRecord {
  fields: KoerperdatenFields;
}

// ============================================
// DASHBOARD AGGREGATION TYPES
// ============================================

export interface DashboardStats {
  workoutsThisWeek: number;
  workoutsThisMonth: number;
  avgWorkoutDuration: number;
  totalWorkoutMinutesWeek: number;

  caloriesYesterday: number;
  caloriesAvgWeek: number;
  proteinYesterday: number;
  proteinAvgWeek: number;

  currentWeight: number | null;
  weightChange7Days: number | null;
  weightChangeTrend: 'up' | 'down' | 'stable' | null;

  goalProgress: {
    workouts: { current: number; target: number; percentage: number };
    calories: { current: number; target: number; percentage: number };
    protein: { current: number; target: number; percentage: number };
  } | null;
}

export interface WorkoutTrend {
  date: string; // YYYY-MM-DD
  count: number;
  totalMinutes: number;
  avgDuration: number;
}

export interface NutritionTrend {
  date: string; // YYYY-MM-DD
  calories: number;
  protein: number;
  carbs: number;
  fett: number;
  mealCount: number;
}

export interface WeightTrend {
  datum: string; // YYYY-MM-DD
  gewicht_kg: number;
  kfa_geschaetzt: number | null;
}

export interface TopExercise {
  uebung: Uebung;
  totalSets: number;
  totalVolume: number; // gewicht * wiederholungen
  maxWeight: number;
  avgRPE: number;
}
