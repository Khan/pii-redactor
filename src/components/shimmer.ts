import {semanticColor} from "@khanacademy/wonder-blocks-tokens";
import {StyleSheet} from "../styles/style-sheet";

const sweep = {
    "0%": {backgroundPosition: "100% 0"},
    "100%": {backgroundPosition: "-100% 0"},
};

const highlight = `color-mix(in srgb, ${semanticColor.core.background.base.default} 75%, transparent)`;

/** Shared loading styles: a gray placeholder block and a sweeping highlight. */
export const shimmerStyles = StyleSheet.create({
    /** A placeholder block, e.g. for a line of text not loaded yet. */
    block: {
        backgroundColor: semanticColor.core.background.neutral.subtle,
        backgroundImage: `linear-gradient(90deg, transparent 25%, ${highlight} 50%, transparent 75%)`,
        backgroundSize: "200% 100%",
        animationName: [sweep],
        animationDuration: "1.6s",
        animationTimingFunction: "linear",
        animationIterationCount: "infinite",
        "@media (prefers-reduced-motion: reduce)": {
            animationName: "none",
        },
    },
    /** A highlight that sweeps over existing content; place it over the content. */
    overlay: {
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        borderRadius: "inherit",
        backgroundImage: `linear-gradient(100deg, transparent 35%, ${highlight} 50%, transparent 65%)`,
        backgroundSize: "200% 100%",
        animationName: [sweep],
        animationDuration: "2s",
        animationTimingFunction: "ease-in-out",
        animationIterationCount: "infinite",
        "@media (prefers-reduced-motion: reduce)": {
            display: "none",
        },
    },
});
