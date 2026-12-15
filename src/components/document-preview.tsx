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
import {useEffect, type ReactNode} from "react";
import {
    CURRENT_OCCURRENCE_ID,
    scrollToId,
    type NavigationRequest,
} from "../use-occurrence-navigation";
import {RedactedSpan} from "./redacted-span";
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
};

/** The scrolling area and the page card that documents are shown on. */
export function DocumentPage({
    label,
    loading,
    fill,
    children,
}: {
    label: string;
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
                aria-label={label}
                aria-busy={loading}
                style={[styles.page, fill && styles.fill]}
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
}: Props) {
    useEffect(() => {
        if (current?.scrollTarget === "document") {
            scrollToId(CURRENT_OCCURRENCE_ID, "center");
        }
    }, [current]);

    const seen = new Map<string, number>();
    return (
        <DocumentPage label="Document preview" loading={loading}>
            <Heading size="xlarge" tag="h2" style={styles.title}>
                {title}
            </Heading>
            <View style={[styles.text, monospace && styles.monospace]}>
                {segments.map((segment, i) => {
                    const entity =
                        segment.kind === "entity"
                            ? entitiesById.get(segment.entityId)
                            : undefined;
                    if (segment.kind === "protected") {
                        return segment.text.length > COLLAPSE_AFTER ? (
                            <StyledSpan
                                key={i}
                                style={[styles.protected, styles.collapsed]}
                                title="Encoded data (such as an attachment) or formatting. It can't be read as text, so it isn't scanned or redacted."
                            >
                                {`⋯ ${segment.text.length.toLocaleString()} characters of encoded data, not scanned or redacted ⋯`}
                            </StyledSpan>
                        ) : (
                            <StyledSpan key={i} style={styles.protected}>
                                {segment.text}
                            </StyledSpan>
                        );
                    }
                    if (!entity) {
                        return <span key={i}>{segment.text}</span>;
                    }
                    const occurrence = seen.get(entity.id) ?? 0;
                    seen.set(entity.id, occurrence + 1);
                    return (
                        <RedactedSpan
                            key={i}
                            entityId={entity.id}
                            label={entity.label}
                            tag={entity.tag}
                            original={segment.text}
                            highlighted={entity.id === hoveredEntityId}
                            onHover={onHoverEntity}
                            occurrence={occurrence}
                            current={
                                current?.entityId === entity.id && current.index === occurrence
                            }
                            onSelect={onSelectOccurrence}
                            excluded={excluded.has(entity.id)}
                        />
                    );
                })}
            </View>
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
