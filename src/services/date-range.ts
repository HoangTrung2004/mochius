export function startOfDay(date: Date) {
  const output = new Date(date);
  output.setHours(0, 0, 0, 0);
  return output;
}

export function endOfDay(date: Date) {
  const output = new Date(date);
  output.setHours(23, 59, 59, 999);
  return output;
}

export function startOfMonth(date: Date) {
  const output = new Date(date.getFullYear(), date.getMonth(), 1);
  output.setHours(0, 0, 0, 0);
  return output;
}

export function parseOptionalDate(value: string | null) {
  return value ? new Date(value) : undefined;
}
