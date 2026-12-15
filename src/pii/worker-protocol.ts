import type {Detection} from "../redaction/types";

/** "table" runs table mode (CSV); "text" is chunked for progress. */
export type DocumentKind = "text" | "table";

export type WorkerRequest = {
    type: "detect";
    text: string;
    kind: DocumentKind;
};

export type WorkerResponse =
    | {type: "progress"; done: number; total: number}
    | {type: "done"; detections: Detection[]}
    | {type: "error"; message: string};
