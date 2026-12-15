import {emptyMarks, type Marks} from "./ranges";

/**
 * JSON and JSON Lines. String values and numbers are text. Keys are context
 * (the model sees `email` next to a value) but are never redacted.
 * Punctuation, quotes, escape sequences and literals are hidden, so tags only
 * ever replace characters inside a value and the output stays valid JSON.
 * Tolerant of invalid input: anything unrecognized is left as text.
 */
export function jsonMarks(text: string): Marks {
    const marks = emptyMarks();
    const n = text.length;
    let i = 0;
    while (i < n) {
        const c = text[i];
        if (c === '"') {
            const open = i++;
            while (i < n && text[i] !== '"' && text[i] !== "\n") {
                if (text[i] === "\\") {
                    const length = text[i + 1] === "u" ? 6 : 2;
                    marks.hidden.push({start: i, end: Math.min(i + length, n)});
                    i += length;
                } else {
                    i++;
                }
            }
            const close = Math.min(i, n);
            marks.hidden.push({start: open, end: open + 1});
            if (text[close] === '"') {
                marks.hidden.push({start: close, end: close + 1});
                i = close + 1;
            }
            let next = i;
            while (next < n && /\s/.test(text[next])) {
                next++;
            }
            if (text[next] === ":") {
                marks.context.push({start: open + 1, end: close});
            }
            continue;
        }
        const number = /^-?\d+(\.\d+)?([eE][+-]?\d+)?/.exec(text.slice(i, i + 64));
        if (number) {
            marks.atoms.push({start: i, end: i + number[0].length});
            i += number[0].length;
            continue;
        }
        const literal = /^(true|false|null)\b/.exec(text.slice(i, i + 6));
        if (literal) {
            marks.hidden.push({start: i, end: i + literal[0].length});
            i += literal[0].length;
            continue;
        }
        if ("{}[]:,".includes(c)) {
            marks.hidden.push({start: i, end: i + 1});
        }
        i++;
    }
    return marks;
}
