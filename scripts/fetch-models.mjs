// Downloads the self-hosted PII model files into public/models/<size>/ and checks
// them against the SHA-256 values pinned by @newmean-ai/pii. Run it when upgrading
// the package or changing the model size, then commit the files.
//
//   npm run fetch-models            # large (default)
//   npm run fetch-models -- medium
import {createHash} from "node:crypto";
import {mkdir, writeFile} from "node:fs/promises";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";
import {MODEL_FILES, MODEL_VERSION} from "@newmean-ai/pii";

const size = process.argv[2] ?? "large";
// The package defaults to q4e for medium and large, q4 for small and nano.
const variant = size === "large" || size === "medium" ? "q4e" : "q4";
const files = MODEL_FILES[size];
if (!files) {
    throw new Error(`Unknown model size "${size}"`);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "models", size);
const base = `https://huggingface.co/newmean-ai/pii-${size}/resolve/v${MODEL_VERSION}/`;

const downloads = [
    {path: `onnx/model_${variant}.onnx`, info: files[variant]},
    {path: "tokenizer.web.json", info: files.tokenizer},
];

for (const {path, info} of downloads) {
    const res = await fetch(base + path);
    if (!res.ok) {
        throw new Error(`${path}: HTTP ${res.status}`);
    }
    const bytes = Buffer.from(await res.arrayBuffer());
    const sha = createHash("sha256").update(bytes).digest("hex");
    if (sha !== info.sha256) {
        throw new Error(`${path}: SHA-256 mismatch (got ${sha})`);
    }
    const dest = join(outDir, path);
    await mkdir(dirname(dest), {recursive: true});
    await writeFile(dest, bytes);
    console.log(`✓ ${path} (${(bytes.length / 1e6).toFixed(1)} MB)`);
}
console.log(`Model ${size} v${MODEL_VERSION} saved to ${outDir}`);
