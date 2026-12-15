import {View} from "@khanacademy/wonder-blocks-core";
import {semanticColor, sizing} from "@khanacademy/wonder-blocks-tokens";
import {BodyText} from "@khanacademy/wonder-blocks-typography";
import {StyleSheet} from "../styles/style-sheet";
import {MODEL_SIZE} from "../pii/config";
import type {DetectionState} from "../pii/use-pii-detection";
import {ProgressBar} from "./progress-bar";

type Props = {
    state: DetectionState;
    /** Number of unique values found, once parsing is done. */
    entityCount: number;
};

/** Toolbar status: parsing progress, the result summary or an error. */
export function ParseStatus({state, entityCount}: Props) {
    switch (state.status) {
        case "idle":
            return null;
        case "parsing": {
            const label = `Finding PII with the ${MODEL_SIZE} model`;
            const percent =
                state.progress === null ? "" : ` ${Math.round(state.progress * 100)}%`;
            return (
                <View style={styles.root} aria-live="polite">
                    <BodyText size="small" style={[styles.text, styles.label]}>
                        {`${label}…${percent}`}
                    </BodyText>
                    <View style={styles.bar}>
                        <ProgressBar value={state.progress} aria-label={label} />
                    </View>
                </View>
            );
        }
        case "done":
            return (
                <BodyText size="small" style={styles.text} aria-live="polite">
                    {entityCount === 1 ? "1 item found" : `${entityCount} items found`}
                </BodyText>
            );
        case "error":
            return (
                <BodyText size="small" style={styles.error} role="alert">
                    {`Couldn't parse the document: ${state.message}`}
                </BodyText>
            );
    }
}

const styles = StyleSheet.create({
    root: {
        flexDirection: "row",
        alignItems: "center",
        gap: sizing.size_120,
        maxWidth: "100%",
    },
    label: {
        minWidth: 0,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        // Keep the label from shifting as the percentage's digits change.
        fontVariantNumeric: "tabular-nums",
    },
    bar: {
        width: 160,
        flexShrink: 0,
    },
    text: {
        color: semanticColor.core.foreground.neutral.subtle,
    },
    error: {
        color: semanticColor.core.foreground.critical.default,
    },
});
