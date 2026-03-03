export interface StepEntry {
  date: string; // ISO format YYYY-MM-DD
  steps: number;
}

export interface WeekEntry {
  week_start: string;
  week_end: string;
  steps: number;
}

export interface UserStats {
  id: string;
  name: string;
  avatar: string;
  totalSteps: number;
  points: number;
  improvementPercentage: number;
  history: StepEntry[];       // daily history (for individual charts)
  weeklyHistory: WeekEntry[]; // weekly history (for group charts)
}

export interface GroupStats {
  totalSteps: number;
  teamGoal: number;
  daysRemaining: number;
}
