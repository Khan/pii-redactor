import {describe, expect, it} from "vitest";
import {clipDetections, prepare, formatFor} from "./formats";
import {parseTable} from "./table";

const cells = (text: string, delimiter = ",") =>
    parseTable(text, delimiter).map((row) => row.map((c) => text.slice(c.start, c.end)));

describe("parseTable", () => {
    it("splits rows and cells", () => {
        expect(cells("a,b\nc,d\n")).toEqual([
            ["a", "b"],
            ["c", "d"],
        ]);
    });

    it("handles quoted delimiters, line breaks, doubled quotes and CRLF", () => {
        expect(cells('name,note\r\n"Bell, Marcus","said ""hi""\nthen left"\r\n')).toEqual([
            ["name", "note"],
            ["Bell, Marcus", 'said ""hi""\nthen left'],
        ]);
    });

    it("keeps empty cells and a last line without a line break", () => {
        expect(cells("a\t\tc\nd", "\t")).toEqual([["a", "", "c"], ["d"]]);
    });
});

describe("table formats", () => {
    it("keep redactions inside cells", () => {
        const text = 'name,email\n"Dana Whitfield",dana@example.org\n';
        const {protectedRanges} = prepare(text, formatFor(".csv")!);
        // A detection running across the delimiter is cut at the cell edges.
        const start = text.indexOf("Dana");
        const end = text.indexOf(".org") + 4;
        const clipped = clipDetections(text, [{start, end, label: "PERSON"}], protectedRanges);
        expect(clipped.map((d) => text.slice(d.start, d.end))).toEqual([
            "Dana Whitfield",
            "dana@example.org",
        ]);
    });
});
