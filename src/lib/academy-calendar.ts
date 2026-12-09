// Convert staff-entered academy wall time without depending on the host timezone.
export function academyTimestamp(date: string, time: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}(:\d{2})?$/.test(time))
    throw new Error("Enter a valid academy date and time.");
  const [year, month, day] = date.split("-").map(Number),
    [hour, minute, second = 0] = time.split(":").map(Number);
  const target = Date.UTC(year, month - 1, day, hour, minute, second);
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Denver",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const wall = (stamp: number) => {
    const p = Object.fromEntries(
      fmt.formatToParts(new Date(stamp)).map((p) => [p.type, p.value]),
    );
    return Date.UTC(
      +p.year,
      +p.month - 1,
      +p.day,
      +p.hour,
      +p.minute,
      +p.second,
    );
  };
  let stamp = target;
  for (let i = 0; i < 3; i++) stamp += target - wall(stamp);
  if (
    wall(stamp) !== target ||
    hour > 23 ||
    minute > 59 ||
    second > 59 ||
    new Date(target).toISOString().slice(0, 10) !== date
  )
    throw new Error(
      "That local time is invalid. Choose a valid Mountain Time session time.",
    );
  return new Date(stamp).toISOString();
}
