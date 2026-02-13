export class AppError extends Error {
  public statusCode: number;
  public code: string;
  public details?: any[];

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details?: any[],
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  const intervals: [number, string][] = [
    [31536000, "tahun"],
    [2592000, "bulan"],
    [86400, "hari"],
    [3600, "jam"],
    [60, "menit"],
  ];

  for (const [value, unit] of intervals) {
    const interval = Math.floor(seconds / value);
    if (interval >= 1) return `${interval} ${unit} lalu`;
  }
  return "baru saja";
}
