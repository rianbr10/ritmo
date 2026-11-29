export interface WeeklyGoal {
    id: string;
    title: string;
    target: number;
    createdAt: string;
    completed: number;
    completedToday: boolean;
    isDone: boolean;
    canComplete: boolean;
}

export interface HistoryEntry {
    id: string;
    goalId: string;
    title: string;
    completionDate: string;
    completedAt: string;
}

export interface DashboardData {
    week: {
        today: string;
        start: string;
        end: string;
    };

    progress: {
        totalGoals: number;
        totalTarget: number;
        totalCompleted: number;
        percentage: number;
        isComplete: boolean;
    };

    goals: WeeklyGoal[];
    history: HistoryEntry[];
}