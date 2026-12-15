import type {Marks, Range} from "./ranges";

/** A parsed delimited file: rows of cells, each the range of its content. */
export type Table = Range[][];

/**
 * Splits CSV/TSV text into rows of cell ranges (RFC 4180): quoted cells may
 * hold delimiters, line breaks and doubled quotes. A quoted cell's range is
 * the text between its quotes. A trailing line break adds no empty row.
 */
export function parseTable(text: string, delimiter: string): Table {
    const rows: Table = [];
    let row: Range[] = [];
    let i = 0;
    const n = text.length;
    while (i <= n) {
        let cell: Range;
        if (text[i] === '"') {
            const start = i + 1;
            let j = start;
            for (;;) {
                const quote = text.indexOf('"', j);
                if (quote < 0) {
                    // Unclosed quote: the rest of the file is the cell.
                    j = n;
                    cell = {start, end: n};
                    break;
                }
                if (text[quote + 1] === '"') {
                    j = quote + 2;
                    continue;
                }
                cell = {start, end: quote};
                j = quote + 1;
                break;
            }
            // Anything between the closing quote and the delimiter belongs to
            // the cell too (malformed, but keep it visible).
            while (j < n && text[j] !== delimiter && text[j] !== "\n" && text[j] !== "\r") {
                j++;
            }
            if (j > cell.end + 1) {
                cell = {start: cell.start, end: j};
            }
            i = j;
        } else {
            let j = i;
            while (j < n && text[j] !== delimiter && text[j] !== "\n" && text[j] !== "\r") {
                j++;
            }
            cell = {start: i, end: j};
            i = j;
        }
        row.push(cell);
        if (i < n && text[i] === delimiter) {
            i++;
            continue;
        }
        // End of line or file.
        rows.push(row);
        row = [];
        if (text[i] === "\r" && text[i + 1] === "\n") {
            i += 2;
        } else {
            i++;
        }
        if (i >= n) {
            break;
        }
    }
    return rows;
}

/**
 * Delimiters, quotes and line breaks are read by the model (they help it see
 * the columns) but never redacted, so redactions stay inside cells and the
 * file stays valid.
 */
export function tableMarks(delimiter: string) {
    return (text: string): Marks => {
        const context: Range[] = [];
        let cursor = 0;
        for (const row of parseTable(text, delimiter)) {
            for (const cell of row) {
                if (cell.start > cursor) {
                    context.push({start: cursor, end: cell.start});
                }
                cursor = Math.max(cursor, cell.end);
            }
        }
        if (cursor < text.length) {
            context.push({start: cursor, end: text.length});
        }
        return {hidden: [], context, atoms: []};
    };
}
