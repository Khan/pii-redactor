import {ACCEPTED_EXTENSIONS, formatFor, prepare, type Format, type Prepared} from "../formats/formats";

export {ACCEPTED_EXTENSIONS};

export type LoadedFile = Prepared & {
    /** File name without extension, e.g. "transcript". */
    baseName: string;
    /** Extension including the dot, e.g. ".md". */
    extension: string;
    text: string;
    format: Format;
};

export function isAcceptedFile(file: File): boolean {
    return formatFor(extensionOf(file.name)) !== undefined;
}

function extensionOf(name: string): string {
    const dot = name.lastIndexOf(".");
    return dot < 0 ? "" : name.slice(dot).toLowerCase();
}

export async function readFile(file: File): Promise<LoadedFile> {
    const extension = extensionOf(file.name);
    const format = formatFor(extension);
    if (!format) {
        throw new Error(`Unsupported file type: ${file.name}`);
    }
    const text = await file.text();
    return {
        baseName: file.name.slice(0, file.name.length - extension.length),
        extension,
        text,
        format,
        ...prepare(text, format),
    };
}
