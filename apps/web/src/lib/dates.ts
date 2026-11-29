const TIME_ZONE = "America/Sao_Paulo";

function parseDate(value: string) {
    return new Date(`${value}T12:00:00Z`);
}

export function formatWeek(start: string, end: string) {
    const first = parseDate(start);
    const last = parseDate(end);

    const month = new Intl.DateTimeFormat("pt-BR", {
        month: "long",
        timeZone: "UTC",
    });

    return `${first.getUTCDate()} a ${last.getUTCDate()} de ${month.format(last)}`;
}

export function formatTime(value: string) {
    return new Intl.DateTimeFormat("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone: TIME_ZONE,
    }).format(new Date(value));
}

export function formatHistoryDate(
    value: string,
    today: string,
) {
    const date = parseDate(value);
    const yesterday = parseDate(today);

    yesterday.setUTCDate(yesterday.getUTCDate() - 1);

    const description = new Intl.DateTimeFormat("pt-BR", {
        day: "numeric",
        month: "long",
        timeZone: "UTC",
    }).format(date);

    let title: string;

    if (value === today) {
        title = "Hoje";
    } else if (
        value === yesterday.toISOString().slice(0, 10)
    ) {
        title = "Ontem";
    } else {
        const weekday = new Intl.DateTimeFormat("pt-BR", {
            weekday: "long",
            timeZone: "UTC",
        }).format(date);

        const short = weekday.replace("-feira", "");

        title = short.charAt(0).toUpperCase() + short.slice(1);
    }

    return { title, description };
}