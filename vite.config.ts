import react from "@vitejs/plugin-react";
import {defineConfig} from "vite";

export default defineConfig({
    plugins: [react()],
    // GitHub Pages serves the site from /<repo>/; CI sets BASE_PATH to that.
    base: process.env.BASE_PATH ?? "/",
    build: {
        // Wonder Blocks' PhosphorIcon uses the icon in an unquoted CSS url(),
        // which breaks on inlined SVG data URLs, so serve SVGs as files.
        assetsInlineLimit: (filePath) => (filePath.endsWith(".svg") ? false : undefined),
    },
});
