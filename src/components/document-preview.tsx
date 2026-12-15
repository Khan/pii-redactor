import {View} from "@khanacademy/wonder-blocks-core";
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
import {RedactedSpan} from "./redacted-span";

type Props = {
    /** Shown as the page's heading, e.g. the file name. */
    title: string;
    segments: ReadonlyArray<Segment>;
    entitiesById: ReadonlyMap<string, Entity>;
    /** Show the text in a monospace font (tables). */
    monospace?: boolean;
    /** Entity whose occurrences are highlighted. */
    hoveredEntityId: string | null;
    onHoverEntity: (entityId: string | null) => void;
};

/** Renders the document as a page, with detected PII shown as tags. */
export function DocumentPreview({
    title,
    segments,
    entitiesById,
    monospace,
    hoveredEntityId,
    onHoverEntity,
}: Props) {
    return (
        <View style={styles.scroller}>
            <View
                tag="article"
                aria-label="Document preview"
                style={styles.page}
            >
                <Heading size="xlarge" tag="h2" style={styles.title}>
                    {title}
                </Heading>
                <View style={[styles.text, monospace && styles.monospace]}>
                    {segments.map((segment, i) => {
                        const entity =
                            segment.kind === "entity"
                                ? entitiesById.get(segment.entityId)
                                : undefined;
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
            </View>
        </View>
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
});
