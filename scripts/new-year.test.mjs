import assert from "node:assert/strict";
import { test } from "node:test";
import {
	chineseDate,
	isNewYearWindow,
	millisecondsToChinaMidnight,
	newYearCountdown,
} from "../src/utils/new-year.ts";

const cst = (date, time = "12:00:00") => new Date(`${date}T${time}+08:00`);
test("only December 31 and January 1 in Beijing have the countdown card", () => {
	for (const date of [
		"2026-12-25",
		"2026-12-30",
		"2027-01-02",
		"2027-02-06",
		"2027-07-01",
	])
		assert.equal(isNewYearWindow(cst(date)), false);
	assert.equal(isNewYearWindow(cst("2026-12-30", "23:59:59")), false);
	assert.equal(isNewYearWindow(cst("2026-12-31", "00:00:00")), true);
	assert.equal(isNewYearWindow(cst("2027-01-01", "23:59:59")), true);
	assert.equal(isNewYearWindow(cst("2027-01-02", "00:00:00")), false);
	assert.equal(isNewYearWindow(new Date(Number.NaN)), false);
	assert.deepEqual(chineseDate(new Date("2026-12-30T16:00:00Z")), {
		year: 2026,
		month: 12,
		day: 31,
	});
	assert.equal(
		millisecondsToChinaMidnight(cst("2026-12-31", "23:59:59")),
		1000,
	);
});
test("countdown advances to celebration at China's midnight and uses the actual year", () => {
	assert.deepEqual(newYearCountdown(cst("2026-12-31", "18:42:17")), {
		year: 2027,
		celebrating: false,
		hours: 5,
		minutes: 17,
		seconds: 43,
	});
	assert.deepEqual(newYearCountdown(cst("2026-12-31", "23:59:59")), {
		year: 2027,
		celebrating: false,
		hours: 0,
		minutes: 0,
		seconds: 1,
	});
	assert.deepEqual(newYearCountdown(cst("2027-01-01", "00:00:00")), {
		year: 2027,
		celebrating: true,
		hours: 0,
		minutes: 0,
		seconds: 0,
	});
	assert.deepEqual(newYearCountdown(cst("2028-01-01", "12:00:00")), {
		year: 2028,
		celebrating: true,
		hours: 0,
		minutes: 0,
		seconds: 0,
	});
	assert.deepEqual(newYearCountdown(cst("2027-12-31", "00:00:00")), {
		year: 2028,
		celebrating: false,
		hours: 24,
		minutes: 0,
		seconds: 0,
	});
});
