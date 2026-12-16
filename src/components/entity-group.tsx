import {View} from "@khanacademy/wonder-blocks-core";
import {PhosphorIcon} from "@khanacademy/wonder-blocks-icon";
import {border, semanticColor, sizing} from "@khanacademy/wonder-blocks-tokens";
import {Heading} from "@khanacademy/wonder-blocks-typography";
import {StyleSheet} from "../styles/style-sheet";
import {labelIcon} from "../pii/label-icons";
import type {Entity} from "../redaction/types";
import type {NavigationRequest} from "../use-occurrence-navigation";
import {EntityRow} from "./entity-row";

type Props = {
    title: string;
    /** The group's label, e.g. "EMAIL", which picks the icon. */
    label: string;
    entities: ReadonlyArray<Entity>;
    excluded: ReadonlySet<string>;
    onToggleExcluded: (entityId: string) => void;
    hoveredEntityId: string | null;
    onHoverEntity: (entityId: string | null) => void;
    occurrenceCounts: ReadonlyMap<string, number>;
    current: NavigationRequest | null;
    onGoToNext: (entityId: string) => void;
};

/** A titled list of the entities of one label, e.g. "Email". */
export function EntityGroup({
    title,
    label,
    entities,
    excluded,
    onToggleExcluded,
    hoveredEntityId,
    onHoverEntity,
    occurrenceCounts,
    current,
    onGoToNext,
}: Props) {
    const icon = labelIcon(label);
    return (
        <View tag="section" style={styles.group}>
            <Heading size="small" tag="h3" style={styles.title}>
                {icon && <PhosphorIcon icon={icon} size="small" style={styles.icon} />}
                {`${title} (${entities.length})`}
            </Heading>
            <View tag="ul" style={styles.list}>
                {entities.map((entity) => (
                    <EntityRow
                        key={entity.id}
                        entity={entity}
                        excluded={excluded.has(entity.id)}
                        onToggleExcluded={onToggleExcluded}
                        highlighted={entity.id === hoveredEntityId}
                        onHover={onHoverEntity}
                        occurrences={occurrenceCounts.get(entity.id) ?? 0}
                        currentIndex={current?.entityId === entity.id ? current.index : null}
                        onGoToNext={onGoToNext}
                    />
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    group: {
        paddingBlock: sizing.size_160,
        borderBlockEnd: `${border.width.thin} solid ${semanticColor.core.border.neutral.subtle}`,
    },
    title: {
        color: semanticColor.core.foreground.neutral.default,
        display: "flex",
        alignItems: "center",
        gap: sizing.size_080,
        paddingBlock: sizing.size_080,
    },
    icon: {
        flexShrink: 0,
    },
    list: {
        margin: 0,
        padding: 0,
        listStyle: "none",
    },
});
