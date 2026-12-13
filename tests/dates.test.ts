import { describe, it, expect } from "vitest";
import { formatDate, toLocalInput } from "@/lib/dates";

describe("formatDate", () => {
  it("formats a known ISO string as UTC date", () => {
    // Dec 11, 2026 in UTC
    expect(formatDate("2026-12-11T14:00:00.000Z")).toBe("Dec 11, 2026");
  });

  it("formats midnight UTC correctly", () => {
    expect(formatDate("2026-01-01T00:00:00.000Z")).toBe("Jan 1, 2026");
  });

  it("returns the raw string for invalid input", () => {
    expect(formatDate("not-a-date")).toBe("not-a-date");
  });
});

describe("toLocalInput", () => {
  it("formats an ISO string as UTC datetime-local value", () => {
    const result = toLocalInput("2026-12-11T14:00:00.000Z");
    expect(result).toBe("2026-12-11T14:00");
  });

  it("handles single-digit month and day", () => {
    const result = toLocalInput("2026-01-05T09:05:00.000Z");
    expect(result).toBe("2026-01-05T09:05");
  });

  it("returns empty string for invalid input", () => {
    expect(toLocalInput("")).toBe("");
    expect(toLocalInput("garbage")).toBe("");
  });

  it("produces value that survives round-trip with +Z parsing", () => {
    // Simulate: user enters "2026-12-11T14:00" in datetime-local input,
    // server appends "Z" and stores as ISO, then toLocalInput converts back
    const userInput = "2026-12-11T14:00";
    const stored = new Date(userInput + "Z").toISOString();
    const displayed = toLocalInput(stored);
    expect(displayed).toBe(userInput);
  });

  it("round-trips another time correctly", () => {
    const userInput = "2026-06-15T03:30";
    const stored = new Date(userInput + "Z").toISOString();
    const displayed = toLocalInput(stored);
    expect(displayed).toBe(userInput);
  });
});
