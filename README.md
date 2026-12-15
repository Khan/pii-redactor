# PII Redactor

A utility for redacting PII from a document: a browser tool that finds personal information (PII) in a text document, shows
it in place, and downloads a redacted copy. Detection runs entirely in the
browser with the [`@newmean-ai/pii`](https://github.com/newmean-ai/pii) large
model; the document never leaves the machine.

- Drop or pick a `.txt`, `.md` or `.csv` file.
- Each detected value is replaced by a numbered tag such as `[PERSON_001]` or
  `[DATE_OF_BIRTH_001]`. The same value always gets the same tag, so speakers in
  a transcript stay distinguishable after redaction.
- Hover a tag to see the original value.
- The side panel groups values by type with an occurrence count. Use the ⋯ menu
  to choose **Don't redact** (and **Redact again**).
- **Download redacted** saves `<name>.redacted.<ext>`.

## Getting started

```bash
npm install
npm run dev
```

```bash
npm test        # unit tests for the redaction logic
npm run build   # type-check and production build
```

## Model files

The model is self-hosted from `public/models/large/` and committed to the repo
(about 16 MB), so the app never depends on Hugging Face at runtime. To upgrade
`@newmean-ai/pii` or change the model size:

1. Update the package (and `MODEL_SIZE` in `src/pii/config.ts` if changing size).
2. Run `npm run fetch-models` (or `npm run fetch-models -- medium`). It downloads
   the files for the package's pinned model version and checks their SHA-256.
3. Commit the new files under `public/models/`.

## Deployment

`.github/workflows/pages.yml` lints, tests and builds every push and pull
request. Pushes to `main` also deploy the build to GitHub Pages at
https://khan.github.io/pii-redactor/. The build reads `BASE_PATH` for the
subpath the site is served from; locally it defaults to `/`.

One-time setup: in the repo's **Settings → Pages**, set **Source** to
**GitHub Actions**.

Sample documents for trying the redactor live in `testing/`.

## How it works

```
file ─▶ read-file ─▶ pii.worker (chunk-text ▶ detect) ─▶ Detection[]
                                                      │
               build-entities ◀──────────────────────┘
                    │  Entity[] + EntitySpan[]
        ┌───────────┼─────────────────┐
  segment-text   EntityPanel     apply-redaction
  (preview)      (grouped list)  (download)
```

| Path | Responsibility |
| --- | --- |
| `src/pii/pii.worker.ts` | Loads the model in a Web Worker; detects chunk by chunk and reports progress. CSV uses the library's table mode in one pass (indeterminate progress). |
| `src/pii/chunk-text.ts` | Splits text at paragraph/line breaks while keeping offsets. |
| `src/pii/use-pii-detection.ts` | React hook around the worker; a new file cancels the previous run. |
| `src/pii/labels.ts` | Label display names and panel order. |
| `src/redaction/build-entities.ts` | Dedupes detections into entities and assigns stable per-label tags. |
| `src/redaction/segment-text.ts` | Splits the document into text/entity segments for the preview. |
| `src/redaction/apply-redaction.ts` | Produces the redacted text, skipping excluded entities. |
| `src/use-redaction-session.ts` | Document state: file, detection, entities, exclusions. |
| `src/components/*` | One component per UI piece (toolbar, status, progress bar, drop zone, preview, tag, panel, group, row). |

### Styling

The app uses the **Thunderblocks** Wonder Blocks theme, set in `src/theme.ts`.
It's applied as `data-wb-theme` on `<html>` rather than with `<ThemeSwitcher>`,
so tooltips and menus rendered in portals are themed too.

Everything uses Wonder Blocks components and **semantic** tokens
(`semanticColor.core.*`, `sizing`, `font`, `border`), so changing themes (e.g. a
future dark mode) needs no component changes. Redaction tags use
`background.base.strong` on `foreground.knockout`: white on near-black
(#151521) in Thunderblocks.

`src/styles/style-sheet.ts` wraps aphrodite's `StyleSheet.create` so its output
type-checks against Wonder Blocks' `style` props.

## Known limitations

- The model can over-detect (e.g. a capitalized word at the start of a sentence
  read as a name) or miss things. Review the panel before downloading; use
  **Don't redact** for false positives.
- Values are deduped case-insensitively per label, so `Jane Doe` and `JANE DOE`
  share a tag, but `Daniel` and `Daniel Kim` are separate entities.

## Future improvements

### A pipeline of detectors

Today the PII model is the only source of detections. Other techniques (regex
for student IDs, a block list of known names, custom rules, a second model)
should plug in alongside it without touching the UI. The shape:

```ts
type Detector = {
    id: string;                       // "pii-model", "student-id-regex", …
    detect: (text: string, ctx: {signal: AbortSignal; onProgress: (p: number) => void})
        => Promise<Detection[]>;      // spans on the ORIGINAL text
};

const pipeline: Detector[] = [blockListDetector, piiModelDetector, studentIdRegex];
```

- Each detector returns spans against the original text, so detectors stay
  independent and can run in any order ("before" or "after" the model is just
  list order, which matters only for merging and progress).
- A `mergeDetections` step resolves overlaps (for example, earlier detectors or a
  longer span win) before `buildEntities`. Recording `source` on each detection
  would let the panel show which technique found a value.
- Overall progress is the weighted sum of each detector's progress.
- Text *transforms* (normalizing whitespace, stripping markup before detection)
  are deliberately left out: they change offsets and need an offset map back to
  the original. Add them only if a real need appears.

### Other ideas

- Dark mode via the Wonder Blocks theme switcher.
- Manually mark a missed value (select text, then "Redact") and apply it to all
  occurrences.
- Merge related entities (e.g. `Daniel` into `Daniel Kim`) so they share a tag.
- `.docx` / `.pdf` / `.vtt` / `.srt` input. Subtitle formats fit transcripts
  well and are plain text.
- A sensitivity control (the library's `sensitivity` option) and label filters.
- Remember exclusions per value across documents (the library's `allow` list).
