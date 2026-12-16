import {View} from "@khanacademy/wonder-blocks-core";
import {border, semanticColor, sizing} from "@khanacademy/wonder-blocks-tokens";
import {BodyText, Heading} from "@khanacademy/wonder-blocks-typography";
import {StyleSheet} from "../styles/style-sheet";
import {useEffect, useMemo} from "react";
import {labelDisplayName, labelOrder} from "../pii/labels";
import type {Entity} from "../redaction/types";
import {
    CURRENT_ROW_ID,
    scrollToId,
    type NavigationRequest,
} from "../use-occurrence-navigation";
import {EntityGroup} from "./entity-group";
import {shimmerStyles} from "./shimmer";

/** Placeholder groups shown while detection runs: rows per group. */
const SKELETON_GROUPS = [4, 2, 3];
const VALUE_WIDTHS = ["70%", "50%", "62%", "44%"];

type Props = {
    /** No document is open yet. */
    noDocument?: boolean;
    /** Detection is still running: show placeholder groups. */
    loading?: boolean;
    entities: ReadonlyArray<Entity>;
    excluded: ReadonlySet<string>;
    onToggleExcluded: (entityId: string) => void;
    hoveredEntityId: string | null;
    onHoverEntity: (entityId: string | null) => void;
    occurrenceCounts: ReadonlyMap<string, number>;
    /** The current occurrence; its row is scrolled to when a tag asks. */
    current: NavigationRequest | null;
    onGoToNext: (entityId: string) => void;
};

function groupByLabel(entities: ReadonlyArray<Entity>): Array<[string, Entity[]]> {
    const groups = new Map<string, Entity[]>();
    for (const entity of entities) {
        groups.set(entity.label, [...(groups.get(entity.label) ?? []), entity]);
    }
    return [...groups].sort(([a], [b]) => labelOrder(a) - labelOrder(b));
}

/** Side panel listing every detected entity, grouped by type. */
export function EntityPanel({
    noDocument,
    loading,
    entities,
    excluded,
    onToggleExcluded,
    hoveredEntityId,
    onHoverEntity,
    occurrenceCounts,
    current,
    onGoToNext,
}: Props) {
    const groups = useMemo(() => groupByLabel(entities), [entities]);
    const currentEntity = current && entities.find((e) => e.id === current.entityId);
    // Read out where stepping (or clicking a tag) went, e.g. "Priya, 2 of 3".
    const announcement = currentEntity
        ? `${currentEntity.value}, ${current.index + 1} of ${occurrenceCounts.get(currentEntity.id) ?? 1}`
        : "";

    useEffect(() => {
        if (current?.scrollTarget === "panel") {
            scrollToId(CURRENT_ROW_ID, "nearest");
        }
    }, [current]);

    return (
        <View tag="aside" aria-label="Detected PII" aria-busy={loading} style={styles.panel}>
            <Heading size="medium" tag="h2">
                Detected PII
            </Heading>
            <View role="status" style={styles.visuallyHidden}>
                {announcement}
            </View>
            {noDocument ? (
                <BodyText style={styles.empty}>
                    PII found in your document will be listed here.
                </BodyText>
            ) : loading ? (
                <PanelSkeleton />
            ) : groups.length === 0 ? (
                <BodyText style={styles.empty}>No PII found in this document.</BodyText>
            ) : (
                groups.map(([label, items]) => (
                    <EntityGroup
                        key={label}
                        title={labelDisplayName(label)}
                        label={label}
                        entities={items}
                        excluded={excluded}
                        onToggleExcluded={onToggleExcluded}
                        hoveredEntityId={hoveredEntityId}
                        onHoverEntity={onHoverEntity}
                        occurrenceCounts={occurrenceCounts}
                        current={current}
                        onGoToNext={onGoToNext}
                    />
                ))
            )}
        </View>
    );
}

/** Gray, shimmering stand-ins for groups and rows. */
function PanelSkeleton() {
    return (
        <View aria-hidden={true}>
            {SKELETON_GROUPS.map((rows, g) => (
                <View key={g} style={styles.skeletonGroup}>
                    <View style={[shimmerStyles.block, styles.skeletonTitle]} />
                    {Array.from({length: rows}, (_, r) => (
                        <View key={r} style={styles.skeletonRow}>
                            <View
                                style={[
                                    shimmerStyles.block,
                                    styles.skeletonValue,
                                    {width: VALUE_WIDTHS[(g + r) % VALUE_WIDTHS.length]},
                                ]}
                            />
                            <View style={[shimmerStyles.block, styles.skeletonTag]} />
                        </View>
                    ))}
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    panel: {
        // Block, not WB View's flex column: View's min-height: 0 would
        // squash the groups to fit and overlap their rows.
        display: "block",
        width: 360,
        flexShrink: 0,
        overflowY: "auto",
        padding: sizing.size_240,
        borderInlineStart: `${border.width.thin} solid ${semanticColor.core.border.neutral.subtle}`,
        backgroundColor: semanticColor.core.background.base.default,
    },
    skeletonGroup: {
        gap: sizing.size_160,
        paddingBlock: sizing.size_160,
        borderBlockEnd: `${border.width.thin} solid ${semanticColor.core.border.neutral.subtle}`,
    },
    skeletonTitle: {
        width: "40%",
        height: sizing.size_160,
        borderRadius: border.radius.radius_040,
    },
    skeletonRow: {
        gap: sizing.size_060,
    },
    skeletonValue: {
        height: sizing.size_140,
        borderRadius: border.radius.radius_040,
    },
    skeletonTag: {
        width: sizing.size_960,
        height: sizing.size_100,
        borderRadius: border.radius.radius_040,
    },
    visuallyHidden: {
        position: "absolute",
        width: 1,
        height: 1,
        margin: -1,
        padding: 0,
        overflow: "hidden",
        clip: "rect(0 0 0 0)",
        whiteSpace: "nowrap",
        border: 0,
    },
    empty: {
        marginBlockStart: sizing.size_160,
        color: semanticColor.core.foreground.neutral.subtle,
    },
});
