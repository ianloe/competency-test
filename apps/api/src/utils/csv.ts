export function csvCell(val: unknown): string {
  let s = val === null || val === undefined ? '' : String(val);
  if (/^[\s\u0000]*[=+\-@\t\r]/.test(s) || /^[\t\r]/.test(s)) {
    s = `'${s}`;
  }
  if (s.includes('"') || s.includes(',') || s.includes('\n') || s.includes('\r')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}
