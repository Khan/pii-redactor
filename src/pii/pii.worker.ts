import {createRedactor, type Redactor} from "@newmean-ai/pii";
import type {Detection} from "../redaction/types";
import {chunkText} from "./chunk-text";
import {MODEL_SIZE} from "./config";
import type {WorkerRequest, WorkerResponse} from "./worker-protocol";

// Model files are self-hosted from public/models/<size>/ (see scripts/fetch-models.mjs).
const modelUrl = new URL(
    `${import.meta.env.BASE_URL}models/${MODEL_SIZE}/`,
    self.location.origin,
).href;

let redactorPromise: Promise<Redactor> | null = null;
const getRedactor = () =>
    (redactorPromise ??= createRedactor({size: MODEL_SIZE, modelUrl}));

// The app's tsconfig uses the DOM lib, so type the worker scope by hand.
const scope = self as unknown as {
    postMessage(message: WorkerResponse): void;
    onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null;
};
const post = (message: WorkerResponse) => scope.postMessage(message);

async function detect({text, kind}: WorkerRequest): Promise<Detection[]> {
    const redactor = await getRedactor();

    if (kind === "table") {
        // Table mode needs the whole table at once, so there is no per-chunk progress.
        return redactor.detectTable(text);
    }

    const chunks = chunkText(text);
    const detections: Detection[] = [];
    post({type: "progress", done: 0, total: chunks.length});
    for (const [i, chunk] of chunks.entries()) {
        for (const span of await redactor.detect(chunk.text)) {
            detections.push({
                label: span.label,
                start: span.start + chunk.start,
                end: span.end + chunk.start,
            });
        }
        post({type: "progress", done: i + 1, total: chunks.length});
    }
    return detections;
}

scope.onmessage = async (event) => {
    try {
        const detections = await detect(event.data);
        post({
            type: "done",
            detections: detections.map(({start, end, label}) => ({start, end, label})),
        });
    } catch (error) {
        post({type: "error", message: error instanceof Error ? error.message : String(error)});
    }
};
