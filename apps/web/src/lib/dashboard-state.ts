import type {
    DashboardData,
    HistoryEntry,
} from "../types/dashboard";

export function rebuildDashboard(
    data: DashboardData,
    history: HistoryEntry[],
): DashboardData {
    const goals = data.goals.map((goal) => {
        const entries = history.filter(
            (entry) => entry.goalId === goal.id,
        );

        const completed = entries.length;

        const completedToday = entries.some(
            (entry) =>
                entry.completionDate === data.week.today,
        );

        const isDone = completed >= goal.target;

        return {
            ...goal,
            completed,
            completedToday,
            isDone,
            canComplete: !completedToday && !isDone,
        };
    });

    const totalTarget = goals.reduce(
        (total, goal) => total + goal.target,
        0,
    );

    const totalCompleted = goals.reduce(
        (total, goal) =>
            total + Math.min(goal.completed, goal.target),
        0,
    );

    return {
        ...data,
        goals,
        history,
        progress: {
            totalGoals: goals.length,
            totalTarget,
            totalCompleted,
            percentage:
                totalTarget > 0
                    ? Math.round(
                        (totalCompleted / totalTarget) * 100,
                    )
                    : 0,
            isComplete:
                totalTarget > 0 &&
                totalCompleted >= totalTarget,
        },
    };
}