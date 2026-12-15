import type {DocumentKind} from "../pii/worker-protocol";

export const ACCEPTED_EXTENSIONS = [".txt", ".md", ".csv"] as const;

export type LoadedFile = {
    /** File name without extension, e.g. "transcript". */
    baseName: string;
    /** Extension including the dot, e.g. ".md". */
    extension: string;
    text: string;
    kind: DocumentKind;
};

export function isAcceptedFile(file: File): boolean {
    const name = file.name.toLowerCase();
    return ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
}

export async function readFile(file: File): Promise<LoadedFile> {
    const dot = file.name.lastIndexOf(".");
    const extension = file.name.slice(dot).toLowerCase();
    return {
        baseName: file.name.slice(0, dot),
        extension,
        text: await file.text(),
        kind: extension === ".csv" ? "table" : "text",
    };
}
