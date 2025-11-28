import { useEffect, useState } from 'react';
import { format, subDays, startOfWeek, endOfWeek, isWithinInterval, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import {
  Activity,
  TrendingUp,
  TrendingDown,
  Minus,
  Apple,
  Dumbbell,
  Target,
  Weight,
  Plus,
  Calendar,
  AlertCircle,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

import type {
  Workout,
  Ernaehrung,
  Koerperdaten,
  Ziele,
  DashboardStats,
  WorkoutTrend,
  NutritionTrend,
  WeightTrend,
  TrainingstypType,
  StimmungType,
} from '@/types/fitness';

import {
  WorkoutsService,
  ErnaehrungService,
  KoerperdatenService,
  ZieleService,
} from '@/services/fitnessService';

// ============================================
// CONSTANTS
// ============================================

const CHART_COLORS = {
  primary: 'hsl(var(--primary))',
  secondary: 'hsl(var(--secondary))',
  accent: 'hsl(var(--accent))',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
};

const TRAININGSTYP_COLORS: Record<TrainingstypType, string> = {
  push: '#3b82f6',
  pull: '#8b5cf6',
  beine: '#f59e0b',
  ganzkoerper: '#10b981',
  oberkoerper: '#06b6d4',
  unterkoerper: '#f97316',
  cardio: '#ec4899',
  sonstiges: '#6b7280',
};

const TRAININGSTYP_LABELS: Record<TrainingstypType, string> = {
  push: 'Push',
  pull: 'Pull',
  beine: 'Beine',
  ganzkoerper: 'Ganzkörper',
  oberkoerper: 'Oberkörper',
  unterkoerper: 'Unterkörper',
  cardio: 'Cardio',
  sonstiges: 'Sonstiges',
};

const STIMMUNG_LABELS: Record<StimmungType, string> = {
  schlecht: 'Schlecht',
  okay: 'Okay',
  gut: 'Gut',
  brutal: 'Brutal',
};

// ============================================
// HELPER FUNCTIONS
// ============================================

function calculateDashboardStats(
  workouts: Workout[],
  nutrition: Ernaehrung[],
  bodyData: Koerperdaten[],
  goal: Ziele | null
): DashboardStats {
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
  const yesterday = subDays(today, 1);
  const sevenDaysAgo = subDays(today, 7);

  // Workouts diese Woche
  const workoutsThisWeek = workouts.filter((w) => {
    if (w.fields.rest_day) return false;
    const date = parseISO(w.fields.datum);
    return isWithinInterval(date, { start: weekStart, end: weekEnd });
  });

  // Workouts diesen Monat
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const workoutsThisMonth = workouts.filter((w) => {
    if (w.fields.rest_day) return false;
    const date = parseISO(w.fields.datum);
    return date >= firstDayOfMonth && date <= today;
  });

  // Durchschnittliche Workout-Dauer
  const totalMinutes = workoutsThisWeek.reduce((sum, w) => sum + (w.fields.dauer_minuten || 0), 0);
  const avgWorkoutDuration = workoutsThisWeek.length > 0 ? totalMinutes / workoutsThisWeek.length : 0;

  // Ernährung gestern
  const yesterdayStr = format(yesterday, 'yyyy-MM-dd');
  const nutritionYesterday = nutrition.filter((n) => n.fields.datum === yesterdayStr);
  const caloriesYesterday = nutritionYesterday.reduce((sum, n) => sum + (n.fields.kalorien || 0), 0);
  const proteinYesterday = nutritionYesterday.reduce((sum, n) => sum + (n.fields.protein || 0), 0);

  // Ernährung diese Woche (Durchschnitt)
  const nutritionThisWeek = nutrition.filter((n) => {
    const date = parseISO(n.fields.datum);
    return isWithinInterval(date, { start: weekStart, end: weekEnd });
  });
  const caloriesAvgWeek = nutritionThisWeek.length > 0
    ? nutritionThisWeek.reduce((sum, n) => sum + (n.fields.kalorien || 0), 0) / 7
    : 0;
  const proteinAvgWeek = nutritionThisWeek.length > 0
    ? nutritionThisWeek.reduce((sum, n) => sum + (n.fields.protein || 0), 0) / 7
    : 0;

  // Körpergewicht
  const sortedBodyData = [...bodyData].sort(
    (a, b) => new Date(b.fields.datum).getTime() - new Date(a.fields.datum).getTime()
  );
  const currentWeight = sortedBodyData.length > 0 ? sortedBodyData[0].fields.gewicht_kg : null;

  const bodyDataLastWeek = bodyData.filter((b) => {
    const date = parseISO(b.fields.datum);
    return date >= sevenDaysAgo && date <= today;
  });
  const weightChange7Days =
    bodyDataLastWeek.length >= 2
      ? currentWeight! - bodyDataLastWeek[bodyDataLastWeek.length - 1].fields.gewicht_kg
      : null;

  const weightChangeTrend =
    weightChange7Days === null
      ? null
      : weightChange7Days > 0.2
      ? 'up'
      : weightChange7Days < -0.2
      ? 'down'
      : 'stable';

  // Ziel-Fortschritt
  const goalProgress = goal
    ? {
        workouts: {
          current: workoutsThisWeek.length,
          target: goal.fields.trainingstage_pro_woche,
          percentage: (workoutsThisWeek.length / goal.fields.trainingstage_pro_woche) * 100,
        },
        calories: {
          current: Math.round(caloriesAvgWeek),
          target: goal.fields.taeglich_kalorien,
          percentage: (caloriesAvgWeek / goal.fields.taeglich_kalorien) * 100,
        },
        protein: {
          current: Math.round(proteinAvgWeek),
          target: goal.fields.taeglich_protein,
          percentage: (proteinAvgWeek / goal.fields.taeglich_protein) * 100,
        },
      }
    : null;

  return {
    workoutsThisWeek: workoutsThisWeek.length,
    workoutsThisMonth: workoutsThisMonth.length,
    avgWorkoutDuration: Math.round(avgWorkoutDuration),
    totalWorkoutMinutesWeek: totalMinutes,
    caloriesYesterday: Math.round(caloriesYesterday),
    caloriesAvgWeek: Math.round(caloriesAvgWeek),
    proteinYesterday: Math.round(proteinYesterday),
    proteinAvgWeek: Math.round(proteinAvgWeek),
    currentWeight,
    weightChange7Days,
    weightChangeTrend,
    goalProgress,
  };
}

function calculateWorkoutTrends(workouts: Workout[]): WorkoutTrend[] {
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = subDays(new Date(), 29 - i);
    return format(date, 'yyyy-MM-dd');
  });

  return last30Days.map((date) => {
    const dayWorkouts = workouts.filter((w) => w.fields.datum === date && !w.fields.rest_day);
    const totalMinutes = dayWorkouts.reduce((sum, w) => sum + (w.fields.dauer_minuten || 0), 0);

    return {
      date,
      count: dayWorkouts.length,
      totalMinutes,
      avgDuration: dayWorkouts.length > 0 ? totalMinutes / dayWorkouts.length : 0,
    };
  });
}

function calculateNutritionTrends(nutrition: Ernaehrung[]): NutritionTrend[] {
  const last14Days = Array.from({ length: 14 }, (_, i) => {
    const date = subDays(new Date(), 13 - i);
    return format(date, 'yyyy-MM-dd');
  });

  return last14Days.map((date) => {
    const dayNutrition = nutrition.filter((n) => n.fields.datum === date);

    return {
      date,
      calories: dayNutrition.reduce((sum, n) => sum + (n.fields.kalorien || 0), 0),
      protein: dayNutrition.reduce((sum, n) => sum + (n.fields.protein || 0), 0),
      carbs: dayNutrition.reduce((sum, n) => sum + (n.fields.carbs || 0), 0),
      fett: dayNutrition.reduce((sum, n) => sum + (n.fields.fett || 0), 0),
      mealCount: dayNutrition.length,
    };
  });
}

function calculateWeightTrends(bodyData: Koerperdaten[]): WeightTrend[] {
  return bodyData
    .map((b) => ({
      datum: b.fields.datum,
      gewicht_kg: b.fields.gewicht_kg,
      kfa_geschaetzt: b.fields.kfa_geschaetzt,
    }))
    .sort((a, b) => new Date(a.datum).getTime() - new Date(b.datum).getTime())
    .slice(-30); // Letzte 30 Einträge
}

function calculateWorkoutTypeDistribution(workouts: Workout[]) {
  const distribution: Record<string, number> = {};

  workouts
    .filter((w) => !w.fields.rest_day)
    .forEach((w) => {
      const typ = w.fields.typ;
      distribution[typ] = (distribution[typ] || 0) + 1;
    });

  return Object.entries(distribution).map(([typ, count]) => ({
    name: TRAININGSTYP_LABELS[typ as TrainingstypType],
    value: count,
    color: TRAININGSTYP_COLORS[typ as TrainingstypType],
  }));
}

// ============================================
// QUICK ACTION DIALOG
// ============================================

interface QuickWorkoutDialogProps {
  onSuccess: () => void;
}

function QuickWorkoutDialog({ onSuccess }: QuickWorkoutDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    datum: format(new Date(), 'yyyy-MM-dd'),
    typ: 'push' as TrainingstypType,
    dauer_minuten: 60,
    stimmung: 'gut' as StimmungType,
    rest_day: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await WorkoutsService.create(formData);
      setOpen(false);
      onSuccess();

      // Reset form
      setFormData({
        datum: format(new Date(), 'yyyy-MM-dd'),
        typ: 'push',
        dauer_minuten: 60,
        stimmung: 'gut',
        rest_day: false,
      });
    } catch (error) {
      console.error('Fehler beim Erstellen des Workouts:', error);
      alert('Fehler beim Erstellen des Workouts. Bitte versuche es erneut.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="gap-2">
          <Plus className="h-5 w-5" />
          Workout hinzufügen
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Neues Workout hinzufügen</DialogTitle>
            <DialogDescription>
              Erfasse dein heutiges Training mit allen Details.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="datum">Datum</Label>
              <Input
                id="datum"
                type="date"
                value={formData.datum}
                onChange={(e) => setFormData({ ...formData, datum: e.target.value })}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="typ">Trainingstyp</Label>
              <Select
                value={formData.typ}
                onValueChange={(value) => setFormData({ ...formData, typ: value as TrainingstypType })}
              >
                <SelectTrigger id="typ">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="push">Push</SelectItem>
                  <SelectItem value="pull">Pull</SelectItem>
                  <SelectItem value="beine">Beine</SelectItem>
                  <SelectItem value="ganzkoerper">Ganzkörper</SelectItem>
                  <SelectItem value="oberkoerper">Oberkörper</SelectItem>
                  <SelectItem value="unterkoerper">Unterkörper</SelectItem>
                  <SelectItem value="cardio">Cardio</SelectItem>
                  <SelectItem value="sonstiges">Sonstiges</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="dauer">Dauer (Minuten)</Label>
              <Input
                id="dauer"
                type="number"
                min="1"
                value={formData.dauer_minuten}
                onChange={(e) =>
                  setFormData({ ...formData, dauer_minuten: parseInt(e.target.value) || 0 })
                }
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="stimmung">Stimmung</Label>
              <Select
                value={formData.stimmung}
                onValueChange={(value) => setFormData({ ...formData, stimmung: value as StimmungType })}
              >
                <SelectTrigger id="stimmung">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="schlecht">Schlecht</SelectItem>
                  <SelectItem value="okay">Okay</SelectItem>
                  <SelectItem value="gut">Gut</SelectItem>
                  <SelectItem value="brutal">Brutal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Abbrechen
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Speichert...' : 'Speichern'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ============================================
// MAIN DASHBOARD COMPONENT
// ============================================

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [nutrition, setNutrition] = useState<Ernaehrung[]>([]);
  const [goal, setGoal] = useState<Ziele | null>(null);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [workoutTrends, setWorkoutTrends] = useState<WorkoutTrend[]>([]);
  const [nutritionTrends, setNutritionTrends] = useState<NutritionTrend[]>([]);
  const [weightTrends, setWeightTrends] = useState<WeightTrend[]>([]);
  const [workoutTypeDistribution, setWorkoutTypeDistribution] = useState<any[]>([]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [workoutsData, nutritionData, bodyDataData, goalData] = await Promise.all([
        WorkoutsService.getAll(),
        ErnaehrungService.getAll(),
        KoerperdatenService.getAll(),
        ZieleService.getActive(),
      ]);

      setWorkouts(workoutsData);
      setNutrition(nutritionData);
      setGoal(goalData);

      // Berechnungen
      const dashboardStats = calculateDashboardStats(workoutsData, nutritionData, bodyDataData, goalData);
      setStats(dashboardStats);

      const workoutTrendsData = calculateWorkoutTrends(workoutsData);
      setWorkoutTrends(workoutTrendsData);

      const nutritionTrendsData = calculateNutritionTrends(nutritionData);
      setNutritionTrends(nutritionTrendsData);

      const weightTrendsData = calculateWeightTrends(bodyDataData);
      setWeightTrends(weightTrendsData);

      const workoutDistribution = calculateWorkoutTypeDistribution(workoutsData);
      setWorkoutTypeDistribution(workoutDistribution);
    } catch (err) {
      console.error('Fehler beim Laden der Daten:', err);
      setError('Fehler beim Laden der Dashboard-Daten. Bitte versuche es erneut.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
          <Skeleton className="h-10 w-48" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Fehler</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={fetchData} className="mt-4">
          Erneut versuchen
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Fitness & Ernährungs-Tracker</h1>
          <p className="text-muted-foreground">
            Dein persönliches Dashboard für Training und Ernährung
          </p>
        </div>
        <QuickWorkoutDialog onSuccess={fetchData} />
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Workouts diese Woche */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Workouts diese Woche</CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.workoutsThisWeek || 0}</div>
            {goal && (
              <p className="text-xs text-muted-foreground">
                Ziel: {goal.fields.trainingstage_pro_woche} / Woche
              </p>
            )}
          </CardContent>
        </Card>

        {/* Durchschnittliche Dauer */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ø Workout-Dauer</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.avgWorkoutDuration || 0} min</div>
            <p className="text-xs text-muted-foreground">
              Total: {stats?.totalWorkoutMinutesWeek || 0} min diese Woche
            </p>
          </CardContent>
        </Card>

        {/* Kalorien gestern */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Kalorien gestern</CardTitle>
            <Apple className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.caloriesYesterday || 0} kcal</div>
            {goal && (
              <p className="text-xs text-muted-foreground">
                Ziel: {goal.fields.taeglich_kalorien} kcal
              </p>
            )}
          </CardContent>
        </Card>

        {/* Aktuelles Gewicht */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aktuelles Gewicht</CardTitle>
            <Weight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.currentWeight ? `${stats.currentWeight} kg` : 'N/A'}
            </div>
            {stats?.weightChange7Days !== null && stats?.weightChangeTrend && (
              <div className="flex items-center text-xs text-muted-foreground">
                {stats.weightChangeTrend === 'up' && <TrendingUp className="h-3 w-3 text-red-500 mr-1" />}
                {stats.weightChangeTrend === 'down' && <TrendingDown className="h-3 w-3 text-green-500 mr-1" />}
                {stats.weightChangeTrend === 'stable' && <Minus className="h-3 w-3 text-gray-500 mr-1" />}
                {stats.weightChange7Days > 0 ? '+' : ''}
                {stats.weightChange7Days.toFixed(1)} kg (7 Tage)
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Ziel-Fortschritt */}
      {stats?.goalProgress && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Ziel-Fortschritt (Diese Woche)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Trainingstage</span>
                <span className="font-medium">
                  {stats.goalProgress.workouts.current} / {stats.goalProgress.workouts.target}
                </span>
              </div>
              <Progress value={Math.min(stats.goalProgress.workouts.percentage, 100)} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Kalorien (Ø täglich)</span>
                <span className="font-medium">
                  {stats.goalProgress.calories.current} / {stats.goalProgress.calories.target} kcal
                </span>
              </div>
              <Progress value={Math.min(stats.goalProgress.calories.percentage, 100)} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Protein (Ø täglich)</span>
                <span className="font-medium">
                  {stats.goalProgress.protein.current} / {stats.goalProgress.protein.target} g
                </span>
              </div>
              <Progress value={Math.min(stats.goalProgress.protein.percentage, 100)} />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts */}
      <Tabs defaultValue="workouts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="workouts">Workouts</TabsTrigger>
          <TabsTrigger value="nutrition">Ernährung</TabsTrigger>
          <TabsTrigger value="weight">Gewicht</TabsTrigger>
        </TabsList>

        {/* Workout Trends */}
        <TabsContent value="workouts" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Workout Häufigkeit */}
            <Card>
              <CardHeader>
                <CardTitle>Workout-Häufigkeit (30 Tage)</CardTitle>
                <CardDescription>Anzahl der Workouts pro Tag</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={workoutTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(date) => format(parseISO(date), 'dd.MM', { locale: de })}
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(date) => format(parseISO(date as string), 'PPP', { locale: de })}
                    />
                    <Bar dataKey="count" fill={CHART_COLORS.primary} name="Workouts" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Trainingstypen Verteilung */}
            <Card>
              <CardHeader>
                <CardTitle>Trainingstypen-Verteilung</CardTitle>
                <CardDescription>Verteilung der Workouts nach Typ</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={workoutTypeDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label
                    >
                      {workoutTypeDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Workout-Dauer Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Workout-Dauer (30 Tage)</CardTitle>
              <CardDescription>Gesamtminuten pro Tag</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={workoutTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(date) => format(parseISO(date), 'dd.MM', { locale: de })}
                  />
                  <YAxis />
                  <Tooltip
                    labelFormatter={(date) => format(parseISO(date as string), 'PPP', { locale: de })}
                  />
                  <Area
                    type="monotone"
                    dataKey="totalMinutes"
                    stroke={CHART_COLORS.primary}
                    fill={CHART_COLORS.primary}
                    fillOpacity={0.6}
                    name="Minuten"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Nutrition Trends */}
        <TabsContent value="nutrition" className="space-y-4">
          {/* Kalorien & Makros */}
          <Card>
            <CardHeader>
              <CardTitle>Kalorien & Makronährstoffe (14 Tage)</CardTitle>
              <CardDescription>Tägliche Aufnahme</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={nutritionTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(date) => format(parseISO(date), 'dd.MM', { locale: de })}
                  />
                  <YAxis />
                  <Tooltip
                    labelFormatter={(date) => format(parseISO(date as string), 'PPP', { locale: de })}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="calories"
                    stroke={CHART_COLORS.primary}
                    name="Kalorien"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="protein"
                    stroke={CHART_COLORS.success}
                    name="Protein (g)"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="carbs"
                    stroke={CHART_COLORS.warning}
                    name="Carbs (g)"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="fett"
                    stroke={CHART_COLORS.danger}
                    name="Fett (g)"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Mahlzeiten-Häufigkeit */}
          <Card>
            <CardHeader>
              <CardTitle>Mahlzeiten-Häufigkeit (14 Tage)</CardTitle>
              <CardDescription>Anzahl der Mahlzeiten pro Tag</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={nutritionTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(date) => format(parseISO(date), 'dd.MM', { locale: de })}
                  />
                  <YAxis />
                  <Tooltip
                    labelFormatter={(date) => format(parseISO(date as string), 'PPP', { locale: de })}
                  />
                  <Bar dataKey="mealCount" fill={CHART_COLORS.secondary} name="Mahlzeiten" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Weight Trends */}
        <TabsContent value="weight" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Gewichtsverlauf</CardTitle>
              <CardDescription>Letzte 30 Messungen</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={weightTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="datum"
                    tickFormatter={(date) => format(parseISO(date), 'dd.MM', { locale: de })}
                  />
                  <YAxis />
                  <Tooltip
                    labelFormatter={(date) => format(parseISO(date as string), 'PPP', { locale: de })}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="gewicht_kg"
                    stroke={CHART_COLORS.primary}
                    name="Gewicht (kg)"
                    strokeWidth={2}
                  />
                  {weightTrends.some((d) => d.kfa_geschaetzt !== null) && (
                    <Line
                      type="monotone"
                      dataKey="kfa_geschaetzt"
                      stroke={CHART_COLORS.warning}
                      name="KFA (%)"
                      strokeWidth={2}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Letzte Aktivitäten */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Letzte Workouts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Letzte Workouts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {workouts
                .filter((w) => !w.fields.rest_day)
                .slice(0, 5)
                .map((workout) => (
                  <div key={workout.record_id} className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">
                        {TRAININGSTYP_LABELS[workout.fields.typ]}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {format(parseISO(workout.fields.datum), 'PPP', { locale: de })}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{workout.fields.dauer_minuten} min</Badge>
                      <Badge variant="secondary">{STIMMUNG_LABELS[workout.fields.stimmung]}</Badge>
                    </div>
                  </div>
                ))}
              {workouts.filter((w) => !w.fields.rest_day).length === 0 && (
                <p className="text-sm text-muted-foreground">Noch keine Workouts vorhanden.</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Letzte Mahlzeiten */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Apple className="h-5 w-5" />
              Letzte Mahlzeiten
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {nutrition.slice(0, 5).map((meal) => (
                <div key={meal.record_id} className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{meal.fields.beschreibung}</div>
                    <div className="text-xs text-muted-foreground">
                      {format(parseISO(meal.fields.datum), 'PPP', { locale: de })}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant="outline">{meal.fields.kalorien} kcal</Badge>
                    <Badge variant="secondary">{meal.fields.protein}g P</Badge>
                  </div>
                </div>
              ))}
              {nutrition.length === 0 && (
                <p className="text-sm text-muted-foreground">Noch keine Mahlzeiten vorhanden.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
