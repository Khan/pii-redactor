import {describe, expect, it} from "vitest";
import {chunkText} from "../pii/chunk-text";
import {applyRedaction} from "./apply-redaction";
import {buildEntities} from "./build-entities";
import {segmentText} from "./segment-text";
import type {Detection} from "./types";

const text = "Jane Doe (jane@ex.com) met JANE DOE and Bob. Email jane@ex.com.";
const find = (value: string, from = 0) => text.indexOf(value, from);
const at = (label: string, value: string, from = 0): Detection => ({
    label,
    start: find(value, from),
    end: find(value, from) + value.length,
});

const detections: Detection[] = [
    at("EMAIL", "jane@ex.com", 30),
    at("PERSON", "Jane Doe"),
    at("EMAIL", "jane@ex.com"),
    at("PERSON", "JANE DOE"),
    at("PERSON", "Bob"),
];

describe("buildEntities", () => {
    it("dedupes values case-insensitively and numbers them per label", () => {
        const {entities, spans} = buildEntities(text, detections);
        expect(entities.map((e) => [e.tag, e.value, e.count])).toEqual([
            ["[PERSON_001]", "Jane Doe", 2],
            ["[EMAIL_001]", "jane@ex.com", 2],
            ["[PERSON_002]", "Bob", 1],
        ]);
        expect(spans.map((s) => s.start)).toEqual(
            [...spans.map((s) => s.start)].sort((a, b) => a - b),
        );
    });
});

describe("applyRedaction", () => {
    const {entities, spans} = buildEntities(text, detections);

    it("replaces every occurrence with its tag", () => {
        expect(applyRedaction(text, spans, entities)).toBe(
            "[PERSON_001] ([EMAIL_001]) met [PERSON_001] and [PERSON_002]. Email [EMAIL_001].",
        );
    });

    it("keeps excluded entities as original text", () => {
        const bob = entities.find((e) => e.value === "Bob")!;
        expect(applyRedaction(text, spans, entities, new Set([bob.id]))).toContain(
            "and Bob.",
        );
    });
});

describe("segmentText", () => {
    it("round-trips to the original text", () => {
        const {spans} = buildEntities(text, detections);
        expect(segmentText(text, spans).map((s) => s.text).join("")).toBe(text);
    });
});

describe("chunkText", () => {
    it("preserves offsets and prefers line breaks", () => {
        const doc = "aaaa bbbb\ncccc dddd\n\neeee ffff gggg";
        const chunks = chunkText(doc, 12);
        expect(chunks.map((c) => c.text).join("")).toBe(doc);
        for (const c of chunks) {
            expect(doc.slice(c.start, c.start + c.text.length)).toBe(c.text);
            expect(c.text.length).toBeLessThanOrEqual(12);
        }
        expect(chunks[0].text).toBe("aaaa bbbb\n");
    });
});
