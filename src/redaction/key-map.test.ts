import {describe, expect, it} from "vitest";
import {buildKeyMap} from "./key-map";

describe("buildKeyMap", () => {
    const entities = [
        {id: "e", label: "EMAIL", value: 'a,"b"@example.com', tag: "[EMAIL_001]", count: 1},
        {id: "p", label: "PERSON", value: "Priya", tag: "[PERSON_001]", count: 3},
        {id: "x", label: "PERSON", value: "Gus", tag: "[PERSON_002]", count: 1},
    ];

    it("writes a CSV of redacted tags to values, grouped by type, skipping unredacted ones", () => {
        const map = buildKeyMap(entities, new Set(["x"]));
        expect(map.startsWith("﻿")).toBe(true);
        expect(map.slice(1).split("\r\n")).toEqual([
            "Key,Original value,Type,Occurrences",
            "[PERSON_001],Priya,Name,3",
            '[EMAIL_001],"a,""b""@example.com",Email,1',
            "",
        ]);
    });
});
