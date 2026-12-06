import { expect, test } from "bun:test";
import { tenure } from "./tenure";

const now = new Date(2026, 11, 6); // 6 December 2026

test("an open-ended role counts up to now", () => {
  expect(tenure("Apr 2026 – Present", now)).toBe("8 months");
});

test("whole years read as years", () => {
  expect(tenure("2021 – 2025", now)).toBe("4 years");
});

test("years and months combine, singulars stay singular", () => {
  expect(tenure("Jan 2025 – Feb 2026", now)).toBe("1 year 1 month");
  expect(tenure("Dec 2026 – Present", now)).toBe("Under a month");
});

test("anything unreadable returns null", () => {
  expect(tenure("Summer 2024", now)).toBeNull();
  expect(tenure("2026 – 2024", now)).toBeNull();
});
