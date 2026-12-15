import {useCallback, useEffect, useRef, useState} from "react";
import type {Detection} from "../redaction/types";
import type {DocumentKind, WorkerRequest, WorkerResponse} from "./worker-protocol";

export type DetectionState =
    | {status: "idle"}
    /** progress is 0–1, or null while it is unknown (model loading, table mode). */
    | {status: "parsing"; progress: number | null}
    | {status: "done"; detections: Detection[]}
    | {status: "error"; message: string};

const createWorker = () =>
    new Worker(new URL("./pii.worker.ts", import.meta.url), {type: "module"});

/**
 * Runs PII detection in a Web Worker. Starting a new run while one is in
 * progress cancels the old one.
 */
export function usePiiDetection() {
    const [state, setState] = useState<DetectionState>({status: "idle"});
    const workerRef = useRef<Worker | null>(null);

    useEffect(() => () => workerRef.current?.terminate(), []);

    const detect = useCallback((text: string, kind: DocumentKind) => {
        // Terminating is the only way to stop a busy worker. The model files
        // stay in the browser's Cache API, so a restart is cheap.
        workerRef.current?.terminate();
        const worker = createWorker();
        workerRef.current = worker;

        setState({status: "parsing", progress: null});
        worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
            const message = event.data;
            switch (message.type) {
                case "progress":
                    setState({
                        status: "parsing",
                        progress: message.total ? message.done / message.total : null,
                    });
                    break;
                case "done":
                    setState({status: "done", detections: message.detections});
                    break;
                case "error":
                    setState({status: "error", message: message.message});
                    break;
            }
        };
        worker.onerror = (event) =>
            setState({status: "error", message: event.message || "Worker failed"});
        worker.postMessage({type: "detect", text, kind} satisfies WorkerRequest);
    }, []);

    return {state, detect};
}
