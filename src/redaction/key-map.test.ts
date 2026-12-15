import {describe, expect, it} from "vitest";
import {buildKeyMap} from "./key-map";

describe("buildKeyMap", () => {
    const entities = [
        {id: "e", label: "EMAIL", value: "a|b@example.com", tag: "[EMAIL_001]", count: 1},
        {id: "p", label: "PERSON", value: "Priya", tag: "[PERSON_001]", count: 3},
        {id: "x", label: "PERSON", value: "Gus", tag: "[PERSON_002]", count: 1},
    ];

    it("maps redacted tags to values, grouped by type, skipping unredacted ones", () => {
        const map = buildKeyMap("notes.redacted.txt", entities, new Set(["x"]));
        expect(map).toContain("# Redaction key for notes.redacted.txt");
        expect(map).toContain("Caution");
        const rows = map.split("\n").filter((line) => line.startsWith("| `"));
        expect(rows).toEqual([
            "| `[PERSON_001]` | Priya | Name | 3 |",
            "| `[EMAIL_001]` | a\\|b@example.com | Email | 1 |",
        ]);
    });
});
