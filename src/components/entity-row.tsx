import {NeutralBadge, StatusBadge} from "@khanacademy/wonder-blocks-badge";
import {DetailCell} from "@khanacademy/wonder-blocks-cell";
import {View} from "@khanacademy/wonder-blocks-core";
import {ActionItem, ActionMenu} from "@khanacademy/wonder-blocks-dropdown";
import IconButton from "@khanacademy/wonder-blocks-icon-button";
import {font, semanticColor, sizing} from "@khanacademy/wonder-blocks-tokens";
import {BodyText} from "@khanacademy/wonder-blocks-typography";
import dotsThreeIcon from "@phosphor-icons/core/bold/dots-three-bold.svg";
import {StyleSheet} from "../styles/style-sheet";
import type {Entity} from "../redaction/types";
import {CURRENT_ROW_ID} from "../use-occurrence-navigation";

type Props = {
    entity: Entity;
    excluded: boolean;
    onToggleExcluded: (entityId: string) => void;
    /** Whether this entity is hovered here or in the document. */
    highlighted: boolean;
    onHover: (entityId: string | null) => void;
    /** Number of tags for this entity in the document. */
    occurrences: number;
    /** Index of the current occurrence, when this entity is the current one. */
    currentIndex: number | null;
    /** Scrolls the document to this entity's next occurrence. */
    onGoToNext: (entityId: string) => void;
};

/** One detected value: its text, tag, occurrence count and actions. */
export function EntityRow({
    entity,
    excluded,
    onToggleExcluded,
    highlighted,
    onHover,
    occurrences,
    currentIndex,
    onGoToNext,
}: Props) {
    const isCurrent = currentIndex !== null;
    const position = isCurrent ? `${currentIndex + 1} of ${occurrences}` : null;
    return (
        <View tag="li" id={isCurrent ? CURRENT_ROW_ID : undefined} style={styles.row}>
            {/* The cell (value, tag line and count badge) is one button: it
                steps through the value's tags in the document, and hovering
                or focusing it highlights them. DetailCell has no hover or
                focus props, so this wrapper listens (both events reach it).
                The actions menu sits outside: no button inside a button. */}
            <View
                style={styles.cellWrapper}
                onMouseEnter={() => onHover(entity.id)}
                onMouseLeave={() => onHover(null)}
                onFocus={() => onHover(entity.id)}
                onBlur={() => onHover(null)}
            >
                <DetailCell
                    title={
                        <BodyText
                            tag="span"
                            size="small"
                            weight="semi"
                            style={[styles.value, excluded && styles.excluded]}
                        >
                            {entity.value}
                        </BodyText>
                    }
                    subtitle2={
                        <BodyText tag="span" size="xsmall" style={styles.tag}>
                            {excluded ? "Not redacted" : entity.tag}
                        </BodyText>
                    }
                    rightAccessory={
                        // Selected: an info badge with the position, even for a
                        // single occurrence ("1 of 1"). Hovered and selected
                        // cells share a fill in this theme, so this is the cue.
                        position ? (
                            <StatusBadge tag="span" kind="info" label={position} />
                        ) : occurrences > 1 ? (
                            <NeutralBadge tag="span" label={String(occurrences)} />
                        ) : undefined
                    }
                    horizontalRule="none"
                    active={isCurrent}
                    disabled={occurrences === 0}
                    onClick={() => onGoToNext(entity.id)}
                    aria-label={[
                        entity.value,
                        excluded ? "not redacted" : entity.tag,
                        position && `showing ${position}`,
                        occurrences > 1
                            ? `show the next of ${occurrences} occurrences in the document`
                            : "show in the document",
                    ]
                        .filter(Boolean)
                        .join(", ")}
                    styles={{
                        root: [
                            styles.cell,
                            occurrences > 0 && styles.pressable,
                            // Hovering this value's tags in the document
                            // shows the cell's own hover look.
                            highlighted && !isCurrent && styles.highlighted,
                        ],
                    }}
                />
            </View>
            <ActionMenu
                menuText="Actions"
                alignment="right"
                opener={() => (
                    <IconButton
                        icon={dotsThreeIcon}
                        kind="tertiary"
                        actionType="neutral"
                        size="medium"
                        aria-label={`Actions for ${entity.value}`}
                    />
                )}
            >
                <ActionItem
                    label={excluded ? "Redact again" : "Don't redact"}
                    onClick={() => onToggleExcluded(entity.id)}
                />
            </ActionMenu>
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: sizing.size_040,
    },
    cellWrapper: {
        flex: 1,
        minWidth: 0,
        // Bleed past the panel's text edge so the cell's fill has room.
        marginInlineStart: `calc(-1 * ${sizing.size_080})`,
    },
    cell: {
        paddingBlock: sizing.size_080,
        paddingInline: sizing.size_080,
    },
    pressable: {
        // Selected cells step to the next tag too, so keep the pointer.
        cursor: "pointer",
    },
    highlighted: {
        backgroundColor: semanticColor.core.background.instructive.subtle,
    },
    value: {
        overflowWrap: "anywhere",
    },
    excluded: {
        color: semanticColor.core.foreground.disabled.default,
        textDecoration: "line-through",
    },
    tag: {
        fontFamily: font.family.mono,
        color: semanticColor.core.foreground.neutral.subtle,
    },
});
