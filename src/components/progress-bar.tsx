import {View} from "@khanacademy/wonder-blocks-core";
import {semanticColor, sizing} from "@khanacademy/wonder-blocks-tokens";
import {StyleSheet} from "../styles/style-sheet";

type Props = {
    /** 0–1, or null for an indeterminate bar. */
    value: number | null;
    "aria-label": string;
};

/** A thin horizontal progress bar. */
export function ProgressBar({value, "aria-label": ariaLabel}: Props) {
    const percent = value === null ? null : Math.round(value * 100);
    return (
        <View
            role="progressbar"
            aria-label={ariaLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent ?? undefined}
            style={styles.track}
        >
            <View
                style={[
                    styles.fill,
                    percent === null ? styles.indeterminate : {width: `${percent}%`},
                ]}
            />
        </View>
    );
}

const slide = {
    "0%": {transform: "translateX(-100%)"},
    "100%": {transform: "translateX(250%)"},
};

const HEIGHT = sizing.size_060;
// Half the bar's height, so the ends are exactly round.
const RADIUS = `calc(${HEIGHT} / 2)`;

const styles = StyleSheet.create({
    track: {
        width: "100%",
        height: HEIGHT,
        borderRadius: RADIUS,
        backgroundColor: semanticColor.core.background.neutral.subtle,
        overflow: "hidden",
    },
    fill: {
        height: "100%",
        borderRadius: RADIUS,
        backgroundColor: semanticColor.core.background.instructive.default,
        transition: "width 150ms ease-out",
    },
    indeterminate: {
        width: "40%",
        animationName: [slide],
        animationDuration: "1.2s",
        animationIterationCount: "infinite",
        animationTimingFunction: "ease-in-out",
    },
});
