import {emptyMarks, type Marks} from "./ranges";

/** Groups that hold formatting or binary data, never document text. */
const HIDDEN_GROUPS = new Set([
    "fonttbl",
    "colortbl",
    "stylesheet",
    "pict",
    "listtable",
    "listoverridetable",
    "rsidtbl",
    "generator",
    "themedata",
    "colorschememapping",
    "datastore",
    "latentstyles",
    "xmlnstbl",
    "mmathPr",
    "filetbl",
    "revtbl",
    "object",
]);

/**
 * Rich Text Format. Braces, control words and symbols, and formatting groups
 * (font and color tables, pictures, `{\*...}` destinations) are hidden. Body
 * text and document info such as `{\author ...}` are text.
 *
 * Accented characters are written as escapes (`Jos\'e9`), which are hidden,
 * so the model reads such names with a gap in them.
 */
export function rtfMarks(text: string): Marks {
    const marks = emptyMarks();
    const n = text.length;
    let i = 0;
    while (i < n) {
        const c = text[i];
        if (c === "{") {
            const group = /^\{(\\\*)?\\([a-zA-Z]+)/.exec(text.slice(i, i + 40));
            if (group && (group[1] || HIDDEN_GROUPS.has(group[2]))) {
                const close = matchingBrace(text, i);
                marks.hidden.push({start: i, end: close});
                i = close;
            } else {
                marks.hidden.push({start: i, end: i + 1});
                i++;
            }
            continue;
        }
        if (c === "}") {
            marks.hidden.push({start: i, end: i + 1});
            i++;
            continue;
        }
        if (c === "\\") {
            const control = /^\\([a-zA-Z]+)(-?\d+)? ?|^\\'[0-9a-fA-F]{2}|^\\[^a-zA-Z]/.exec(
                text.slice(i, i + 40),
            );
            let length = control ? control[0].length : 1;
            if (control?.[1] === "bin" && control[2]) {
                length += Number(control[2]);
            } else if (control?.[1] === "u" && control[2]) {
                // \uN is followed by a fallback character for old readers.
                length += 1;
            }
            marks.hidden.push({start: i, end: Math.min(i + length, n)});
            i += length;
            continue;
        }
        i++;
    }
    return marks;
}

/** Offset just past the brace closing the group that opens at `open`. */
function matchingBrace(text: string, open: number): number {
    let depth = 0;
    for (let i = open; i < text.length; i++) {
        if (text[i] === "\\") {
            i++;
        } else if (text[i] === "{") {
            depth++;
        } else if (text[i] === "}" && --depth === 0) {
            return i + 1;
        }
    }
    return text.length;
}
