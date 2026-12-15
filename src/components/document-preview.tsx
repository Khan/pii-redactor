import {View} from "@khanacademy/wonder-blocks-core";
import {
    border,
    boxShadow,
    font,
    semanticColor,
    sizing,
} from "@khanacademy/wonder-blocks-tokens";
import {StyleSheet} from "../styles/style-sheet";
import type {Entity, Segment} from "../redaction/types";
import {RedactedSpan} from "./redacted-span";

type Props = {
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
                style={[styles.page, monospace && styles.monospace]}
            >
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
    );
}

const styles = StyleSheet.create({
    scroller: {
        flex: 1,
        minWidth: 0,
        overflow: "auto",
        padding: sizing.size_320,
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
        whiteSpace: "pre-wrap",
        overflowWrap: "anywhere",
        fontSize: font.body.size.medium,
        lineHeight: font.body.lineHeight.medium,
    },
    monospace: {
        fontFamily: font.family.mono,
    },
});
