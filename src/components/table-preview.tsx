import {View} from "@khanacademy/wonder-blocks-core";
import {border, font, semanticColor, sizing} from "@khanacademy/wonder-blocks-tokens";
import {BodyText} from "@khanacademy/wonder-blocks-typography";
import type {ReactNode, RefObject} from "react";
import type {Range} from "../formats/ranges";
import type {Table} from "../formats/table";
import {StyleSheet, css} from "../styles/style-sheet";

/** Cells longer than this many characters make their column wide. */
const WIDE_AFTER = 40;

type Props = {
    /** The file name, naming the table for assistive technology. */
    title: string;
    rows: Table;
    /** Set on the table: the element text selections are read from. */
    textRef: RefObject<HTMLElement>;
    renderCell: (cell: Range) => ReactNode;
};

/**
 * A CSV/TSV file as a real table: the first row as column headers, so
 * screen readers announce each cell with its column. Wide tables scroll
 * sideways in a focusable region, so they can be scrolled by keyboard too.
 */
export function TablePreview({title, rows, textRef, renderCell}: Props) {
    // Blank lines carry nothing to show.
    const shown = rows.filter((row) => row.length > 1 || row[0].end > row[0].start);
    // With more than one row, the first is the header.
    const header = shown.length > 1 ? shown[0] : null;
    const body = shown.length > 1 ? shown.slice(1) : shown;
    const columns = Math.max(0, ...shown.map((row) => row.length));
    // Columns of long free text (comments, notes) get room to read.
    const wide = Array.from({length: columns}, (_, c) =>
        shown.some((row) => row[c] && row[c].end - row[c].start > WIDE_AFTER),
    );
    const pad = (row: Range[]) => Array.from({length: columns - row.length}, (_, i) => i);
    const summary = `${body.length.toLocaleString()} ${body.length === 1 ? "row" : "rows"}, ${columns} ${columns === 1 ? "column" : "columns"}`;

    return (
        <>
            <BodyText size="small" style={styles.summary}>
                {summary}
            </BodyText>
            <View
                role="region"
                aria-label={`${title}, table`}
                tabIndex={0}
                style={styles.scroller}
            >
                <table ref={textRef as RefObject<HTMLTableElement>} className={css(styles.table)}>
                    {header && (
                        <thead>
                            <tr>
                                {header.map((cell, c) => (
                                    <th
                                        key={c}
                                        scope="col"
                                        className={css(styles.cell, styles.head, wide[c] && styles.wide)}
                                    >
                                        {renderCell(cell)}
                                    </th>
                                ))}
                                {pad(header).map((i) => (
                                    <th key={`pad${i}`} scope="col" className={css(styles.cell, styles.head)} />
                                ))}
                            </tr>
                        </thead>
                    )}
                    <tbody>
                        {body.map((row, r) => (
                            <tr key={r} className={css(styles.row)}>
                                {row.map((cell, c) => (
                                    <td key={c} className={css(styles.cell, wide[c] && styles.wide)}>
                                        {renderCell(cell)}
                                    </td>
                                ))}
                                {pad(row).map((i) => (
                                    <td key={`pad${i}`} className={css(styles.cell)} />
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    summary: {
        color: semanticColor.core.foreground.neutral.subtle,
        marginBlockEnd: sizing.size_120,
    },
    scroller: {
        display: "block",
        overflowX: "auto",
        border: `${border.width.thin} solid ${semanticColor.core.border.neutral.subtle}`,
        borderRadius: border.radius.radius_080,
        ":focus-visible": {
            outline: `${border.width.medium} solid ${semanticColor.core.border.instructive.default}`,
            outlineOffset: border.width.medium,
        },
    },
    table: {
        borderCollapse: "collapse",
        minWidth: "100%",
        fontSize: font.body.size.small,
        lineHeight: font.body.lineHeight.small,
    },
    head: {
        backgroundColor: semanticColor.core.background.base.subtle,
        // Token is typed as number; aphrodite's typings want a weight literal.
        fontWeight: font.weight.semi as 600,
        whiteSpace: "nowrap",
    },
    row: {
        ":nth-child(even)": {
            backgroundColor: semanticColor.core.background.base.subtle,
        },
    },
    cell: {
        textAlign: "start",
        verticalAlign: "top",
        padding: `${sizing.size_080} ${sizing.size_120}`,
        borderBlockEnd: `${border.width.thin} solid ${semanticColor.core.border.neutral.subtle}`,
        // Line breaks inside quoted cells show as line breaks.
        whiteSpace: "pre-wrap",
        // Long free text wraps; short values stay on one line.
        minWidth: 120,
        maxWidth: 360,
        overflowWrap: "anywhere",
    },
    wide: {
        minWidth: 280,
    },
});
