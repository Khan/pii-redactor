import {View, addStyle} from "@khanacademy/wonder-blocks-core";
import {
    border,
    boxShadow,
    font,
    semanticColor,
    sizing,
} from "@khanacademy/wonder-blocks-tokens";
import {Heading} from "@khanacademy/wonder-blocks-typography";
import {StyleSheet} from "../styles/style-sheet";
import type {Entity, Segment} from "../redaction/types";
import {useCallback, useEffect, useMemo, useRef, type ReactNode, type RefObject} from "react";
import type {Range} from "../formats/ranges";
import {parseTable} from "../formats/table";
import {
    CURRENT_OCCURRENCE_ID,
    scrollToId,
    type NavigationRequest,
} from "../use-occurrence-navigation";
import {RedactedSpan} from "./redacted-span";
import {pieceProps} from "./selection-offsets";
import {SelectionMenu} from "./selection-menu";
import {TablePreview} from "./table-preview";
import {shimmerStyles} from "./shimmer";

const StyledSpan = addStyle("span");

/** Protected runs longer than this (encoded attachments, RTF tables) collapse. */
const COLLAPSE_AFTER = 400;

type Props = {
    /** Shown as the page's heading, e.g. the file name. */
    title: string;
    segments: ReadonlyArray<Segment>;
    entitiesById: ReadonlyMap<string, Entity>;
    /** Show the text in a monospace font (tables, code-like formats). */
    monospace?: boolean;
    /** Detection is running: the page shimmers. */
    loading?: boolean;
    /** Entity whose occurrences are highlighted. */
    hoveredEntityId: string | null;
    onHoverEntity: (entityId: string | null) => void;
    /** The current occurrence, scrolled to when the panel asks for it. */
    current: NavigationRequest | null;
    onSelectOccurrence: (entityId: string, occurrence: number) => void;
    /** Entities set to "Don't redact": shown with their real text. */
    excluded: ReadonlySet<string>;
    /** The document's text, which the segments split up. */
    text: string;
    /** How many places "Redact all" would redact for a selected value. */
    countAll: (value: string) => number;
    onRedactRange: (range: Range) => void;
    onRedactAll: (value: string) => void;
    /** For delimited files (CSV, TSV): show the document as a table. */
    delimiter?: string;
};

/** The scrolling area and the page card that documents are shown on. */
export function DocumentPage({
    label,
    loading,
    fill,
    wide,
    pageRef,
    children,
}: {
    /** Use the full width between the margins (tables), not a page width. */
    wide?: boolean;
    label: string;
    /** The page element, which is positioned: overlays can sit inside it. */
    pageRef?: RefObject<HTMLElement | null>;
    /** Detection is running: the page shimmers. */
    loading?: boolean;
    /** Stretch the page to the available height (never shorter than its
     *  content), with its content centered vertically. */
    fill?: boolean;
    children: ReactNode;
}) {
    return (
        <View style={styles.scroller}>
            <View
                tag="article"
                ref={pageRef}
                aria-label={label}
                aria-busy={loading}
                style={[styles.page, fill && styles.fill, wide && styles.wide]}
            >
                {loading && <View style={shimmerStyles.overlay} />}
                {children}
            </View>
        </View>
    );
}

/** Renders the document as a page, with detected PII shown as tags. */
export function DocumentPreview({
    title,
    segments,
    entitiesById,
    monospace,
    loading,
    hoveredEntityId,
    onHoverEntity,
    current,
    onSelectOccurrence,
    excluded,
    text,
    countAll,
    onRedactRange,
    onRedactAll,
    delimiter,
}: Props) {
    const table = useMemo(
        () => (delimiter === undefined ? null : parseTable(text, delimiter)),
        [text, delimiter],
    );
    const pageRef = useRef<HTMLElement>(null);
    const textRef = useRef<HTMLElement>(null);
    // A selection that is all inside one redacted value has nothing to add.
    const canRedact = useCallback(
        (range: Range) => {
            let start = 0;
            for (const segment of segments) {
                const end = start + segment.text.length;
                if (
                    segment.kind === "entity" &&
                    !excluded.has(segment.entityId) &&
                    start <= range.start &&
                    range.end <= end
                ) {
                    return false;
                }
                start = end;
            }
            return true;
        },
        [segments, excluded],
    );

    useEffect(() => {
        if (current?.scrollTarget === "document") {
            scrollToId(CURRENT_OCCURRENCE_ID, "center");
        }
    }, [current]);

    // Where each segment starts in the document, and which occurrence of its
    // entity it is (in document order, as the panel counts them).
    const starts: number[] = [];
    const occurrences: number[] = [];
    const seen = new Map<string, number>();
    segments.reduce((at, segment) => {
        starts.push(at);
        if (segment.kind === "entity") {
            const occurrence = seen.get(segment.entityId) ?? 0;
            seen.set(segment.entityId, occurrence + 1);
            occurrences.push(occurrence);
        } else {
            occurrences.push(-1);
        }
        return at + segment.text.length;
    }, 0);

    /** Segment `i`, or the part of it in [from, to) when given. */
    const renderSegment = (i: number, from = starts[i], to = from + segments[i].text.length) => {
        const segment = segments[i];
        const start = starts[i];
        const key = `${i}:${from}`;
        const shown =
            from === start && to === start + segment.text.length
                ? segment.text
                : segment.text.slice(from - start, to - start);
        if (segment.kind === "protected") {
            return shown.length > COLLAPSE_AFTER ? (
                <StyledSpan
                    key={key}
                    {...pieceProps(from, to)}
                    style={[styles.protected, styles.collapsed]}
                    title="Encoded data (such as an attachment) or formatting. It can't be read as text, so it isn't scanned or redacted."
                >
                    {`⋯ ${shown.length.toLocaleString()} characters of encoded data, not scanned or redacted ⋯`}
                </StyledSpan>
            ) : (
                <StyledSpan key={key} {...pieceProps(from)} style={styles.protected}>
                    {shown}
                </StyledSpan>
            );
        }
        const entity = segment.kind === "entity" ? entitiesById.get(segment.entityId) : undefined;
        if (!entity) {
            return (
                <span key={key} {...pieceProps(from)}>
                    {shown}
                </span>
            );
        }
        const occurrence = occurrences[i];
        return (
            <RedactedSpan
                key={key}
                entityId={entity.id}
                label={entity.label}
                tag={entity.tag}
                original={segment.text}
                highlighted={entity.id === hoveredEntityId}
                onHover={onHoverEntity}
                occurrence={occurrence}
                current={current?.entityId === entity.id && current.index === occurrence}
                onSelect={onSelectOccurrence}
                excluded={excluded.has(entity.id)}
                start={start}
            />
        );
    };

    /** The segments (or parts of them) inside a table cell. */
    const renderCell = (cell: Range) => {
        const pieces = [];
        // The last segment starting at or before the cell (binary search:
        // big tables have many cells).
        let lo = 0;
        let hi = segments.length - 1;
        while (lo < hi) {
            const mid = (lo + hi + 1) >> 1;
            if (starts[mid] <= cell.start) {
                lo = mid;
            } else {
                hi = mid - 1;
            }
        }
        for (let i = lo; i < segments.length; i++) {
            const start = starts[i];
            const end = start + segments[i].text.length;
            if (end <= cell.start) {
                continue;
            }
            if (start >= cell.end) {
                break;
            }
            // Redactions never cross cell edges (delimiters are protected),
            // so an entity is whole here; other text is cut to the cell.
            pieces.push(
                segments[i].kind === "entity"
                    ? renderSegment(i)
                    : renderSegment(i, Math.max(start, cell.start), Math.min(end, cell.end)),
            );
        }
        return pieces;
    };

    return (
        <DocumentPage
            label="Document preview"
            loading={loading}
            wide={!!table}
            pageRef={pageRef}
        >
            <Heading size="xlarge" tag="h2" style={styles.title}>
                {title}
            </Heading>
            {table ? (
                <TablePreview title={title} rows={table} textRef={textRef} renderCell={renderCell} />
            ) : (
                <View ref={textRef} style={[styles.text, monospace && styles.monospace]}>
                    {segments.map((_, i) => renderSegment(i))}
                </View>
            )}
            {!loading && (
                <SelectionMenu
                    textRef={textRef}
                    pageRef={pageRef}
                    text={text}
                    canRedact={canRedact}
                    countAll={countAll}
                    onRedactRange={onRedactRange}
                    onRedactAll={onRedactAll}
                />
            )}
        </DocumentPage>
    );
}

const styles = StyleSheet.create({
    scroller: {
        // Block, not WB View's flex column: View's min-height: 0 would let
        // the page shrink to the viewport and its text overflow the card.
        display: "block",
        flex: 1,
        minWidth: 0,
        overflow: "auto",
        padding: sizing.size_640,
        backgroundColor: semanticColor.core.background.base.subtle,
        // Narrow windows: give the card more of the width.
        "@media (max-width: 1200px)": {
            padding: sizing.size_240,
        },
    },
    page: {
        display: "block",
        maxWidth: 800,
        width: "100%",
        marginInline: "auto",
        padding: sizing.size_480,
        boxSizing: "border-box",
        backgroundColor: semanticColor.core.background.base.default,
        border: `${border.width.thin} solid ${semanticColor.core.border.neutral.subtle}`,
        borderRadius: border.radius.radius_080,
        boxShadow: boxShadow.low,
        position: "relative",
    },
    wide: {
        // The scroller's padding still gives the margins at each breakpoint.
        maxWidth: "none",
    },
    fill: {
        // The scroller's padding gives equal space above and below.
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        minHeight: "100%",
    },
    title: {
        marginBlockEnd: sizing.size_320,
        overflowWrap: "anywhere",
    },
    text: {
        display: "block",
        whiteSpace: "pre-wrap",
        overflowWrap: "anywhere",
        fontSize: font.body.size.medium,
        lineHeight: font.body.lineHeight.medium,
    },
    monospace: {
        fontFamily: font.family.mono,
    },
    /** Markup and data the model did not read. */
    protected: {
        color: semanticColor.core.foreground.neutral.subtle,
    },
    collapsed: {
        display: "inline-block",
        marginBlock: sizing.size_040,
        paddingInline: sizing.size_080,
        borderRadius: border.radius.radius_040,
        backgroundColor: semanticColor.core.background.neutral.subtle,
        fontFamily: font.family.sans,
        fontSize: font.body.size.small,
    },
});
