import {describe, expect, it} from "vitest";
import {CUSTOM_LABEL, countOccurrences, findAllCustom, mergeDetections} from "./custom";

const custom = (start: number, end: number) => ({start, end, label: CUSTOM_LABEL});

describe("findAllCustom", () => {
    it("finds every occurrence, ignoring case", () => {
        const text = "Room 12 and room 14, then ROOM 12 again";
        expect(findAllCustom(text, "room 12", [], []).map((d) => text.slice(d.start, d.end))).toEqual([
            "Room 12",
            "ROOM 12",
        ]);
    });

    it("skips occurrences that are all markup", () => {
        const text = '{"room": "room"}';
        // The key (with its quotes) is protected; only the value is found.
        const found = findAllCustom(text, "room", [{start: 0, end: 8}], []);
        expect(found).toEqual([custom(10, 14)]);
        expect(countOccurrences(text, "room", [{start: 0, end: 8}], [])).toBe(1);
    });

    it("skips occurrences that are already redacted", () => {
        const text = "Priya: hi. Priya: bye.";
        const redacted = [{start: 0, end: 5}];
        expect(findAllCustom(text, "priya", [], [], redacted)).toEqual([custom(11, 16)]);
        expect(countOccurrences(text, "priya", [], [], redacted)).toBe(1);
    });

    it("finds nothing for blank values", () => {
        expect(findAllCustom("a b", " ", [], [])).toEqual([]);
        expect(countOccurrences("a b", " ", [], [])).toBe(0);
    });
});

describe("mergeDetections", () => {
    const person = {start: 0, end: 5, label: "PERSON"};

    it("drops model detections that overlap a custom one", () => {
        expect(mergeDetections([person], [custom(3, 9)])).toEqual([custom(3, 9)]);
    });

    it("keeps the newest of overlapping custom detections", () => {
        expect(mergeDetections([], [custom(0, 4), custom(10, 12), custom(0, 8)])).toEqual([
            custom(0, 8),
            custom(10, 12),
        ]);
    });

    it("collapses duplicates", () => {
        expect(mergeDetections([], [custom(2, 4), custom(2, 4)])).toEqual([custom(2, 4)]);
    });
});
