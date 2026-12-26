/** The annual New Year countdown follows Chinese Standard Time (UTC+08:00). */
const dayMs = 86_400_000;
const chinaOffset = 8 * 60 * 60 * 1000;

export function chineseDate(date: Date): {
	year: number;
	month: number;
	day: number;
} {
	const shifted = new Date(date.getTime() + chinaOffset);
	return {
		year: shifted.getUTCFullYear(),
		month: shifted.getUTCMonth() + 1,
		day: shifted.getUTCDate(),
	};
}

export function isNewYearWindow(date = new Date()): boolean {
	if (!Number.isFinite(date.getTime())) return false;
	const { month, day } = chineseDate(date);
	return (month === 12 && day === 31) || (month === 1 && day === 1);
}

export function millisecondsToChinaMidnight(now = new Date()): number {
	return dayMs - ((((now.getTime() + chinaOffset) % dayMs) + dayMs) % dayMs);
}

export function newYearCountdown(date = new Date()): {
	year: number;
	celebrating: boolean;
	hours: number;
	minutes: number;
	seconds: number;
} {
	const { year, month, day } = chineseDate(date);
	const celebrating = month === 1 && day === 1;
	const targetYear = celebrating ? year : year + 1;
	const target = Date.UTC(targetYear, 0, 1) - chinaOffset;
	const total = Math.max(0, Math.ceil((target - date.getTime()) / 1000));
	return {
		year: targetYear,
		celebrating,
		hours: Math.floor(total / 3600),
		minutes: Math.floor((total % 3600) / 60),
		seconds: total % 60,
	};
}
