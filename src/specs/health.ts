import type { Base } from '../types.ts';

// Health charts. They explain and follow figures; none of them is a medical device.

export interface BloodPressureReading {
  label: string;
  /** mmHg. */
  systolic: number;
  diastolic: number;
  /** Beats by minute, in the tooltip. */
  pulse?: number;
}
/** Readings placed on the grid of blood pressure categories: normal, elevated, stage 1, stage 2, crisis. */
export interface BloodPressureSpec extends Base {
  type: 'bloodpressure';
  data: BloodPressureReading[];
  /** Name of each category in another language, from normal to crisis. */
  labels?: string[];
}

/** Blood sugar over a day, with the target range, the meals and the time spent in range. */
export interface GlucoseSpec extends Base {
  type: 'glucose';
  /** `time` is "07:30" or minutes from midnight. */
  data: { time: string | number; value: number }[];
  /** Target range; 70 and 180 by default. */
  low?: number;
  high?: number;
  unit?: string;
  meals?: { time: string | number; name: string }[];
}

export interface HeartZone {
  name: string;
  /** Beats by minute. */
  from: number;
  to: number;
  color?: string;
}
/** A heart rate trace over coloured zones, and the time spent in each zone beside it. */
export interface HeartZonesSpec extends Base {
  type: 'hrzones';
  /** One heart rate a minute (or every `every` minutes). */
  data: (number | null)[];
  zones: HeartZone[];
  every?: number;
}

/** Body mass index on the scale of its categories. */
export interface BmiSpec extends Base {
  type: 'bmi';
  /** The index; computed from `weight` (kg) and `height` (cm) when missing. */
  value?: number;
  weight?: number;
  height?: number;
  /** An earlier index: a faint mark and the change. */
  previous?: number;
  /** Name of each category in another language, from underweight to obese class III. */
  labels?: string[];
}

/** Growth of a child among percentile curves. */
export interface GrowthSpec extends Base {
  type: 'growth';
  /** Ages of the curve points, in months. */
  ages: number[];
  /** From the lowest curve to the highest: P3, P15, P50, P85, P97. */
  curves: { name: string; data: number[] }[];
  /** The measures of the child. */
  child: { age: number; value: number }[];
  unit?: string;
  xLabel?: string;
  yLabel?: string;
}

export interface VaccineDose {
  /** Age when it is due, in months. */
  month: number;
  given?: boolean;
}
/** Vaccination schedule: doses by age, given, late or to come. */
export interface VaccinesSpec extends Base {
  type: 'vaccines';
  data: { name: string; doses: VaccineDose[] }[];
  /** Columns of the calendar; each dose goes to the column of its month. */
  ages: { label: string; month: number }[];
  /** Age of the child now, in months: doses before it and not given are late. */
  today?: number;
}

export type DoseState = 'taken' | 'late' | 'missed' | 'skipped' | null;
/** A week of doses: one row by medicine and time, one pill by day, taken or missed. */
export interface MedicationSpec extends Base {
  type: 'medication';
  days: string[];
  data: { name: string; time?: string; states: DoseState[]; color?: string }[];
  /** Words of the states in another language. */
  labels?: Partial<Record<Exclude<DoseState, null>, string>>;
}

/** Pain from 0 to 10, on the faces of a scale. */
export interface PainScaleSpec extends Base {
  type: 'painscale';
  value: number;
  previous?: number;
  /** Words under the faces 0, 2, 4, 6, 8 and 10. */
  labels?: string[];
}

/** Mood day after day, as faces on five levels. */
export interface MoodSpec extends Base {
  type: 'mood';
  /** `mood` from 1 (very bad) to 5 (very good). */
  data: { label: string; mood: number; note?: string }[];
  labels?: string[];
}

/** Body temperature, with the fever line and the doses given. */
export interface FeverSpec extends Base {
  type: 'fever';
  data: { label: string; value: number }[];
  /** 38 in °C, 100.4 in °F by default. */
  threshold?: number;
  unit?: '°C' | '°F';
  doses?: { label: string; name: string }[];
}

/** Oxygen saturation over a night: bands, drops and the lowest value. */
export interface Spo2Spec extends Base {
  type: 'spo2';
  /** Percent, one value a minute (or every `every` minutes). */
  data: (number | null)[];
  every?: number;
  /** Clock time of the first value, "23:00". */
  start?: string;
}

/** Steps a day against a goal, with the days the goal was reached and the streak. */
export interface StepCountSpec extends Base {
  type: 'stepcount';
  data: { label: string; steps: number }[];
  /** 10 000 by default. */
  goal?: number;
}

/** Calories and macronutrients: the energy share of each, and grams against a goal. */
export interface MacrosSpec extends Base {
  type: 'macros';
  /** Protein, carbohydrates, fat… `kcal` by gram: 4, or 9 for a name with "fat", 7 for "alcohol". */
  data: { name: string; grams: number; goal?: number; kcal?: number; color?: string }[];
  /** Calories planned for the day. */
  goal?: number;
}

/** A menstrual cycle as a wheel: period, fertile window, ovulation and today. */
export interface MenstrualSpec extends Base {
  type: 'menstrual';
  /** Days in the cycle; 28 by default. */
  length?: number;
  /** Days of bleeding; 5 by default. */
  period?: number;
  /** Day of ovulation; 14 days before the end by default. */
  ovulation?: number;
  /** Day of the cycle today, from 1. */
  day?: number;
  labels?: Partial<Record<'period' | 'fertile' | 'ovulation' | 'other' | 'day', string>>;
}

/** Beds of hospital wards: occupied, reserved, free or closed, and the rate of each ward. */
export interface WardsSpec extends Base {
  type: 'wards';
  data: { name: string; beds: number; occupied: number; reserved?: number; closed?: number }[];
}

export interface TriageLevel {
  /** 1 (immediate) to 5 (not urgent). */
  level: number;
  name?: string;
  /** Patients waiting. */
  waiting: number;
  /** Median wait, in minutes. */
  wait: number;
  /** Longest wait allowed, in minutes. */
  target: number;
  color?: string;
}
/** An emergency room: patients waiting at each triage level, and their wait against its target. */
export interface TriageSpec extends Base {
  type: 'triage';
  data: TriageLevel[];
}

/** Epidemic curve: new cases a day, their moving average and the waves. */
export interface EpicurveSpec extends Base {
  type: 'epicurve';
  data: { label: string; cases: number }[];
  /** Days of the moving average; 7 by default. */
  window?: number;
  waves?: { from: string; to: string; name: string }[];
  color?: string;
}

export type ToothState = 'healthy' | 'caries' | 'filled' | 'crown' | 'root' | 'implant' | 'missing';
/** Dental chart: the 32 teeth in two arches, numbered the FDI way (11 to 48), by state. */
export interface DentalSpec extends Base {
  type: 'dental';
  /** Teeth not listed are healthy. */
  data: { tooth: number; state: ToothState; note?: string }[];
  labels?: Partial<Record<ToothState, string>>;
}

/** Audiogram: the softest sound heard at each pitch, by ear, over the bands of hearing loss. */
export interface AudiogramSpec extends Base {
  type: 'audiogram';
  /** Hertz; 250 to 8000 by default. */
  frequencies?: number[];
  /** Decibels (dB HL), one by frequency. */
  right: (number | null)[];
  left: (number | null)[];
}

export interface LabResult {
  name: string;
  value: number;
  /** Reference range. */
  low: number;
  high: number;
  unit?: string;
  /** The last result: a faint dot and an arrow. */
  previous?: number;
}
/** Lab results against their reference ranges, flagged high or low. */
export interface LabPanelSpec extends Base {
  type: 'labpanel';
  data: LabResult[];
}

export type HealthCharts =
  | BloodPressureSpec
  | GlucoseSpec
  | HeartZonesSpec
  | BmiSpec
  | GrowthSpec
  | VaccinesSpec
  | MedicationSpec
  | PainScaleSpec
  | MoodSpec
  | FeverSpec
  | Spo2Spec
  | StepCountSpec
  | MacrosSpec
  | MenstrualSpec
  | WardsSpec
  | TriageSpec
  | EpicurveSpec
  | DentalSpec
  | AudiogramSpec
  | LabPanelSpec;
