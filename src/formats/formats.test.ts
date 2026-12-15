import {describe, expect, it} from "vitest";
import {applyRedaction} from "../redaction/apply-redaction";
import {buildEntities} from "../redaction/build-entities";
import {clipDetections, formatFor, prepare} from "./formats";
import {subtractRanges} from "./ranges";

/** The pieces of the document left for redaction, trimmed, empties dropped. */
function textParts(text: string, extension: string): string[] {
    const {protectedRanges} = prepare(text, formatFor(extension)!);
    return subtractRanges({start: 0, end: text.length}, protectedRanges)
        .map((r) => text.slice(r.start, r.end).trim())
        .filter(Boolean);
}

/** Redacts every occurrence of `value` as if the model had found it. */
function redact(text: string, extension: string, value: string): string {
    const {protectedRanges, atoms} = prepare(text, formatFor(extension)!);
    const detections = [...text.matchAll(new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"))].map(
        (m) => ({label: "PERSON", start: m.index, end: m.index + value.length}),
    );
    const {entities, spans} = buildEntities(
        text,
        clipDetections(text, detections, protectedRanges, atoms),
    );
    return applyRedaction(text, spans, entities, new Set(), atoms);
}

describe("prepare", () => {
    it("keeps offsets: the scan text has the document's length and line breaks", () => {
        const text = '{"name": "Dana\\nKim"}\n{"x": 1}';
        const {scanText} = prepare(text, formatFor(".jsonl")!);
        expect(scanText).toHaveLength(text.length);
        expect(scanText.indexOf("\n")).toBe(text.indexOf("\n"));
        expect(scanText).toContain("Dana");
        expect(scanText).not.toContain("{");
    });
});

describe("subtitles", () => {
    it("hides headers, cue numbers, timings and tags but keeps voice names", () => {
        const vtt = [
            "WEBVTT",
            "",
            "1",
            "00:00:01.000 --> 00:00:04.000 align:start",
            "<v Dana Whitfield>Hi, I'm <i>Dana</i>.",
        ].join("\n");
        expect(textParts(vtt, ".vtt")).toEqual(["Dana Whitfield", "Hi, I'm", "Dana", "."]);
    });

    it("reads SubRip", () => {
        const srt = "1\n00:00:01,000 --> 00:00:02,500\nPriya: Hello Dana\n";
        expect(textParts(srt, ".srt")).toEqual(["Priya: Hello Dana"]);
    });
});

describe("json", () => {
    it("scans values and numbers, keeps keys as context only", () => {
        const json = '{"email": "kim@example.com", "id": 20418833, "ok": true}';
        expect(textParts(json, ".json")).toEqual(["kim@example.com", "20418833"]);
        expect(prepare(json, formatFor(".json")!).scanText).toContain("email");
    });

    it("never redacts quotes or escapes, so the output stays valid JSON", () => {
        const json = '{"note": "Call \\"Dana\\" Kim"}';
        const out = redact(json, ".json", '\\"Dana\\" Kim');
        expect(() => JSON.parse(out)).not.toThrow();
        expect(out).not.toContain("Dana");
        expect(out).not.toContain(" Kim");
    });

    it("redacts a number whole, as a quoted tag", () => {
        const json = '{"id": 20418833, "n": [1, 2]}';
        const out = redact(json, ".json", "0418");
        expect(JSON.parse(out)).toEqual({id: "[PERSON_001]", n: [1, 2]});
    });
});

describe("html", () => {
    it("scans text, readable attributes and scripts; hides tags and entities", () => {
        const html =
            '<p class="x">Hi&nbsp;<a href="mailto:dana@example.com">Dana</a></p>' +
            "<script>var name = 'Dana';</script><!-- by Priya -->";
        expect(textParts(html, ".html")).toEqual([
            "Hi",
            "mailto:dana@example.com",
            "Dana",
            "var name = 'Dana';",
            "by Priya",
        ]);
    });

    it("keeps tags intact when a detection runs across them", () => {
        const html = "<b>Dana</b> Kim";
        expect(redact(html, ".html", "Dana</b> Kim")).toBe(
            "<b>[PERSON_001]</b> [PERSON_002]",
        );
    });
});

describe("eml", () => {
    const eml = [
        "From: Dana Whitfield <dana@example.org>",
        "Message-ID: <abc@mail.example.org>",
        "Subject: Thursday",
        "Content-Type: multipart/alternative; boundary=\"b1\"",
        "",
        "--b1",
        "Content-Type: text/plain; charset=utf-8",
        "Content-Transfer-Encoding: quoted-printable",
        "",
        "Hi Angela,=20see you Thurs=",
        "day.",
        "--b1",
        "Content-Type: text/html",
        "",
        "<p>Hi <b>Angela</b></p>",
        "--b1",
        "Content-Type: application/pdf",
        "Content-Transfer-Encoding: base64",
        "",
        "JVBERi0xLjQKJcfsj6IKNSAwIG9iago8PC9MZW5ndGggNiAwIFI=",
        "--b1--",
    ].join("\r\n");

    it("scans header values and text parts, hides technical and encoded parts", () => {
        expect(textParts(eml, ".eml")).toEqual([
            "Dana Whitfield <dana@example.org>",
            "Thursday",
            "Hi Angela,",
            "see you Thurs",
            "day.",
            "Hi",
            "Angela",
        ]);
    });
});

describe("rtf", () => {
    it("scans body text and document info, hides control words and tables", () => {
        const rtf =
            "{\\rtf1\\ansi{\\fonttbl{\\f0 Helvetica;}}{\\info{\\author Dana Whitfield}}" +
            "{\\*\\generator Word;}\\f0\\fs24 Hi Angela,\\par Call 319-555-0148.}";
        expect(textParts(rtf, ".rtf")).toEqual([
            "Dana Whitfield",
            "Hi Angela,",
            "Call 319-555-0148.",
        ]);
    });
});

describe("clipDetections", () => {
    it("drops pieces that are only punctuation or whitespace", () => {
        const text = '{"a": "x"}';
        const {protectedRanges} = prepare(text, formatFor(".json")!);
        expect(clipDetections(text, [{label: "PERSON", start: 0, end: 6}], protectedRanges)).toEqual([]);
    });
});
