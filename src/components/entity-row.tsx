import {NeutralBadge} from "@khanacademy/wonder-blocks-badge";
import {View} from "@khanacademy/wonder-blocks-core";
import {ActionItem, ActionMenu} from "@khanacademy/wonder-blocks-dropdown";
import IconButton from "@khanacademy/wonder-blocks-icon-button";
import {border, font, semanticColor, sizing} from "@khanacademy/wonder-blocks-tokens";
import {BodyText} from "@khanacademy/wonder-blocks-typography";
import dotsThreeIcon from "@phosphor-icons/core/bold/dots-three-bold.svg";
import {StyleSheet, css} from "../styles/style-sheet";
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
            {/* The value, its tag line and the count badge are one button: it
                highlights the row and the document on hover, and steps
                through the value's tags in the document. The actions menu
                sits outside it. */}
            <button
                type="button"
                className={css(
                    styles.trigger,
                    highlighted && styles.highlighted,
                    isCurrent && styles.current,
                )}
                disabled={occurrences === 0}
                aria-current={isCurrent || undefined}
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
                onMouseEnter={() => onHover(entity.id)}
                onMouseLeave={() => onHover(null)}
                // Keyboard focus highlights the value in the document too.
                onFocus={() => onHover(entity.id)}
                onBlur={() => onHover(null)}
                onClick={() => onGoToNext(entity.id)}
            >
                {/* Selected: a bar along the start edge, so the state doesn't
                    rely on color alone. */}
                {isCurrent && <span aria-hidden className={css(styles.currentBar)} />}
                <View tag="span" style={styles.text}>
                    <BodyText
                        tag="span"
                        size="small"
                        weight="semi"
                        style={[styles.value, excluded && styles.excluded]}
                    >
                        {entity.value}
                    </BodyText>
                    <BodyText tag="span" size="xsmall" style={styles.tag}>
                        {excluded ? "Not redacted" : entity.tag}
                    </BodyText>
                </View>
                {occurrences > 1 && (
                    <NeutralBadge tag="span" label={position ?? String(occurrences)} />
                )}
            </button>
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
    /** The button around the value, tag line and badge. Its padding bleeds
     *  past the panel's text edge so the highlight has room.
     *
     *  States, after WB's secondary buttons, each visible without color:
     *  - hover (here or on a tag in the document) and keyboard focus: light
     *    fill and a 1px border
     *  - press: a 2px darker border
     *  - selected (the current occurrence): fill, border and a bar at the
     *    start edge; `aria-current` for assistive technology
     *  - focus: WB's focus ring (outside, so it never hides the others)
     *  Borders are inset shadows, so states never shift the layout; in
     *  forced colors (Windows high contrast) they switch to outlines. */
    trigger: {
        position: "relative",
        flex: 1,
        minWidth: 0,
        display: "flex",
        alignItems: "center",
        gap: sizing.size_080,
        paddingBlock: sizing.size_080,
        paddingInline: sizing.size_080,
        marginInlineStart: `calc(-1 * ${sizing.size_080})`,
        border: "none",
        borderRadius: border.radius.radius_080,
        background: "none",
        font: "inherit",
        color: "inherit",
        textAlign: "start",
        cursor: "pointer",
        ":active": {
            backgroundColor: semanticColor.action.secondary.progressive.press.background,
            boxShadow: `inset 0 0 0 ${border.width.medium} ${semanticColor.core.border.instructive.strong}`,
        },
        ":focus-visible": {
            outline: `${border.width.medium} solid ${semanticColor.focus.outer}`,
            outlineOffset: border.width.thin,
        },
        ":disabled": {
            cursor: "default",
        },
        "@media (forced-colors: active)": {
            ":active": {
                outline: `${border.width.medium} solid Highlight`,
                outlineOffset: `calc(-1 * ${border.width.medium})`,
            },
        },
    },
    highlighted: {
        backgroundColor: semanticColor.action.secondary.progressive.hover.background,
        boxShadow: `inset 0 0 0 ${border.width.thin} ${semanticColor.action.secondary.progressive.hover.border}`,
        "@media (forced-colors: active)": {
            outline: `${border.width.thin} solid Highlight`,
            outlineOffset: `calc(-1 * ${border.width.thin})`,
        },
    },
    current: {
        backgroundColor: semanticColor.core.background.instructive.subtle,
        boxShadow: `inset 0 0 0 ${border.width.thin} ${semanticColor.core.border.instructive.default}`,
        "@media (forced-colors: active)": {
            outline: `${border.width.thin} solid Highlight`,
            outlineOffset: `calc(-1 * ${border.width.thin})`,
        },
    },
    currentBar: {
        position: "absolute",
        insetBlock: sizing.size_060,
        // In the padding before the text, so selecting shifts nothing.
        insetInlineStart: border.width.medium,
        width: sizing.size_040,
        borderRadius: border.radius.radius_full,
        backgroundColor: semanticColor.core.border.instructive.strong,
        "@media (forced-colors: active)": {
            forcedColorAdjust: "none",
            backgroundColor: "Highlight",
        },
    },
    text: {
        display: "flex",
        flexDirection: "column",
        flex: 1,
        minWidth: 0,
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
