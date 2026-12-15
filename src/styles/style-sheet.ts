import {StyleSheet as AphroditeStyleSheet, css, type CSSProperties} from "aphrodite";

/**
 * aphrodite's typings return `object` from StyleSheet.create, which Wonder
 * Blocks' `style` props (typed as aphrodite CSSProperties) reject. This keeps
 * the declared shape so styles type check; at runtime they are aphrodite
 * styles, which Wonder Blocks and `css()` both accept.
 */
export const StyleSheet = {
    create<T extends Record<string, CSSProperties>>(styles: T): T {
        return AphroditeStyleSheet.create(styles) as T;
    },
};

export {css};
