import {THEME_DATA_ATTRIBUTE, type SupportedThemes} from "@khanacademy/wonder-blocks-theming";

/** The Wonder Blocks theme for the whole app. */
export const THEME: SupportedThemes = "thunderblocks";

/**
 * Applies the theme on <html> rather than with <ThemeSwitcher>, whose wrapper
 * div would not reach tooltips and menus rendered in portals on <body>.
 */
export function applyTheme(theme: SupportedThemes = THEME): void {
    document.documentElement.setAttribute(THEME_DATA_ATTRIBUTE, theme);
}
