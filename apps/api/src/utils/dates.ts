const TIME_ZONE = "America/Sao_Paulo";

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function getLocalDate(date = new Date()): string {
  const parts = dateFormatter.formatToParts(date);

  const year = parts.find((part) => part.type === "year")!.value;
  const month = parts.find((part) => part.type === "month")!.value;
  const day = parts.find((part) => part.type === "day")!.value;

  return `${year}-${month}-${day}`;
}

export function getWeekRange(date = new Date()) {
  const today = getLocalDate(date);

  const start = new Date(`${today}T00:00:00.000Z`);

  start.setUTCDate(start.getUTCDate() - start.getUTCDay());

  const end = new Date(start);

  end.setUTCDate(end.getUTCDate() + 6);

  return {
    today,
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  };
}
