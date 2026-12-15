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
import type {ReactNode} from "react";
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
};

/** The scrolling area and the page card that documents are shown on. */
export function DocumentPage({
    label,
    loading,
    children,
}: {
    label: string;
    /** Detection is running: the page shimmers. */
    loading?: boolean;
    children: ReactNode;
}) {
    return (
        <View style={styles.scroller}>
            <View tag="article" aria-label={label} aria-busy={loading} style={styles.page}>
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
}: Props) {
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
                    return entity ? (
                        <RedactedSpan
                            key={i}
                            entityId={entity.id}
                            label={entity.label}
                            tag={entity.tag}
                            original={segment.text}
                            highlighted={entity.id === hoveredEntityId}
                            onHover={onHoverEntity}
                        />
                    ) : (
                        <span key={i}>{segment.text}</span>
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
