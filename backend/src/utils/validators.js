export function requiredFields(body, fields) {
  const missing = fields.filter((field) => !String(body[field] ?? "").trim());

  if (missing.length > 0) {
    return `Missing required field(s): ${missing.join(", ")}`;
  }

  return null;
}

export function daysBetween(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const difference = end.getTime() - start.getTime();
  const days = Math.ceil(difference / (1000 * 60 * 60 * 24));

  return Math.max(days, 1);
}
