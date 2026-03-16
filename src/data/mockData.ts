import { UserStats, GroupStats, StepEntry } from '../types';

// ============================================================
//  REAL STEP DATA — Update this each week with actual numbers
//  Steps are weekly totals; they get spread evenly across
//  the 7 days in each week for the charts.
// ============================================================

interface WeekEntry {
    week_start: string;
    week_end: string;
    steps: number;
}

const realData: Record<string, WeekEntry[]> = {
    'Riad': [
        { week_start: '2026-01-12', week_end: '2026-01-18', steps: 27752 },
        { week_start: '2026-01-19', week_end: '2026-01-25', steps: 49292 },
        { week_start: '2026-01-26', week_end: '2026-02-01', steps: 31982 },
        { week_start: '2026-02-02', week_end: '2026-02-08', steps: 76525 },
        { week_start: '2026-02-09', week_end: '2026-02-15', steps: 87871 },
        { week_start: '2026-02-16', week_end: '2026-02-22', steps: 62596 },
        { week_start: '2026-02-23', week_end: '2026-03-01', steps: 60270 },
        { week_start: '2026-03-02', week_end: '2026-03-08', steps: 67470 },
    ],
    'Keith': [
        { week_start: '2026-01-12', week_end: '2026-01-18', steps: 23976 },
        { week_start: '2026-01-19', week_end: '2026-01-25', steps: 15678 },
        { week_start: '2026-01-26', week_end: '2026-02-01', steps: 48914 },
        { week_start: '2026-02-02', week_end: '2026-02-08', steps: 69140 },
        { week_start: '2026-02-09', week_end: '2026-02-15', steps: 47051 },
        { week_start: '2026-02-16', week_end: '2026-02-22', steps: 25021 },
        { week_start: '2026-02-23', week_end: '2026-03-01', steps: 34393 },
        { week_start: '2026-03-02', week_end: '2026-03-08', steps: 17212 },
    ],
    'Hari': [
        { week_start: '2026-01-12', week_end: '2026-01-18', steps: 39056 },
        { week_start: '2026-01-19', week_end: '2026-01-25', steps: 22940 },
        { week_start: '2026-01-26', week_end: '2026-02-01', steps: 10936 },
        { week_start: '2026-02-02', week_end: '2026-02-08', steps: 16071 },
        { week_start: '2026-02-09', week_end: '2026-02-15', steps: 10000 },
        { week_start: '2026-02-16', week_end: '2026-02-22', steps: 11217 },
        { week_start: '2026-02-23', week_end: '2026-03-01', steps: 15000 },
        { week_start: '2026-03-02', week_end: '2026-03-08', steps: 10000 },
    ],
    'Victoria': [
        { week_start: '2026-01-12', week_end: '2026-01-18', steps: 30160 },
        { week_start: '2026-01-19', week_end: '2026-01-25', steps: 23677 },
        { week_start: '2026-01-26', week_end: '2026-02-01', steps: 47364 },
        { week_start: '2026-02-02', week_end: '2026-02-08', steps: 102030 },
        { week_start: '2026-02-09', week_end: '2026-02-15', steps: 57004 },
        { week_start: '2026-02-16', week_end: '2026-02-22', steps: 46579 },
        { week_start: '2026-02-23', week_end: '2026-03-01', steps: 69893 },
        { week_start: '2026-03-02', week_end: '2026-03-08', steps: 82045 },
    ],
    'Leigeme': [
        { week_start: '2026-01-12', week_end: '2026-01-18', steps: 37615 },
        { week_start: '2026-01-19', week_end: '2026-01-25', steps: 31684 },
        { week_start: '2026-01-26', week_end: '2026-02-01', steps: 50604 },
        { week_start: '2026-02-02', week_end: '2026-02-08', steps: 60038 },
        { week_start: '2026-02-09', week_end: '2026-02-15', steps: 53486 },
        { week_start: '2026-02-16', week_end: '2026-02-22', steps: 81073 },
        { week_start: '2026-02-23', week_end: '2026-03-01', steps: 45666 },
        { week_start: '2026-03-02', week_end: '2026-03-08', steps: 41435 },
    ],
    'Derek': [
        { week_start: '2026-01-12', week_end: '2026-01-18', steps: 24767 },
        { week_start: '2026-01-19', week_end: '2026-01-25', steps: 31123 },
        { week_start: '2026-01-26', week_end: '2026-02-01', steps: 42328 },
        { week_start: '2026-02-02', week_end: '2026-02-08', steps: 36304 },
        { week_start: '2026-02-09', week_end: '2026-02-15', steps: 30615 },
        { week_start: '2026-02-16', week_end: '2026-02-22', steps: 26455 },
        { week_start: '2026-02-23', week_end: '2026-03-01', steps: 27421 },
        { week_start: '2026-03-02', week_end: '2026-03-08', steps: 30734 },
    ],
};

// Expand weekly totals into daily entries (steps spread evenly across each day)
const buildHistory = (weeks: WeekEntry[]): StepEntry[] => {
    const history: StepEntry[] = [];
    for (const week of weeks) {
        const start = new Date(week.week_start + 'T12:00:00Z');
        const dailySteps = Math.round(week.steps / 9);
        for (let i = 0; i < 9; i++) {
            const d = new Date(start);
            d.setDate(d.getDate() + i);
            history.push({ date: d.toISOString().split('T')[0], steps: dailySteps });
        }
    }
    return history;
};

const buildUserStats = (name: string, idx: number): UserStats => {
    const weeklyHistory = realData[name];
    const history = buildHistory(weeklyHistory);
    const totalSteps = weeklyHistory.reduce((sum, e) => sum + e.steps, 0);
    const points = Math.floor(totalSteps / 1000);

    // Week-over-week improvement: last week vs prior week
    const len = weeklyHistory.length;
    const lastWeekSteps = len >= 1 ? weeklyHistory[len - 1].steps : 0;
    const prevWeekSteps = len >= 2 ? weeklyHistory[len - 2].steps : lastWeekSteps;
    const improvementPercentage = prevWeekSteps > 0
        ? Math.round(((lastWeekSteps - prevWeekSteps) / prevWeekSteps) * 100)
        : 0;

    return {
        id: `user-${idx}`,
        name,
        avatar: `https://api.dicebear.com/7.x/notionists/svg?seed=${name}`,
        history,
        weeklyHistory,
        totalSteps,
        points,
        improvementPercentage,
    };
};

export const mockUsers: UserStats[] = Object.keys(realData).map((name, idx) =>
    buildUserStats(name, idx)
);

const teamTotal = mockUsers.reduce((sum, user) => sum + user.totalSteps, 0);

const calculateDaysRemaining = () => {
    const end = new Date('2026-03-31T23:59:59Z');
    const today = new Date('2026-03-03T12:00:00Z');
    return Math.max(0, Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
};

export const mockGroupStats: GroupStats = {
    totalSteps: teamTotal,
    teamGoal: 2000000,
    daysRemaining: calculateDaysRemaining(),
};
