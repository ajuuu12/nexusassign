// Single source of truth for deadlines, grace periods, extensions and penalties.
const DAY = 86400000;

/** The student's own due date: the latest approved extension, or the class deadline. */
export function dueFor(assignment, extensions = []) {
  const ok = extensions.filter((e) => e.status === 'approved' && e.newDueAt).map((e) => e.newDueAt).sort();
  const last = ok.at(-1);
  return last && last > assignment.dueAt ? last : assignment.dueAt;
}

export function lateness(assignment, extensions, at) {
  const dueAt = dueFor(assignment, extensions);
  const graceEndsAt = new Date(Date.parse(dueAt) + assignment.graceHours * 3600000).toISOString();
  const t = Date.parse(at);
  const base = { dueAt, graceEndsAt, extended: dueAt !== assignment.dueAt, daysLate: 0, penaltyPct: 0 };
  if (t <= Date.parse(dueAt)) return { ...base, timing: 'on_time' };
  if (t <= Date.parse(graceEndsAt)) return { ...base, timing: 'grace' };
  const daysLate = Math.ceil((t - Date.parse(graceEndsAt)) / DAY);
  return { ...base, timing: 'late', daysLate, penaltyPct: Math.min(assignment.maxPenaltyPct, daysLate * assignment.penaltyPerDay) };
}

export const isClosed = (a, late) => late.timing === 'late' && !a.acceptLate;

/** Penalty is a share of the marks awarded; result is rounded to 2 decimals. */
export function finalMarks(marks, penaltyPct, waived) {
  if (marks == null) return null;
  return Math.round(marks * (1 - (waived ? 0 : penaltyPct) / 100) * 100) / 100;
}
