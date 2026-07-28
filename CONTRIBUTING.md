# Contributing

## Setup

```bash
npm install
npm run build
npm test
```

## Adding a built-in profile

New reference profiles go in `src/profiles/library.ts` and must be added to
the `builtinProfiles` export array. Include a `description` and at least one
`tags` entry. If it's a variant of an existing profile, prefer `extends`
over duplicating matrix values.

## Adding a behavioral dimension

1. Add the key to `Dimension` in `src/types/matrix.ts`.
2. Add pole labels to `DIMENSION_POLES`.
3. Add at least one rule to the relevant table in `src/core/compiler.ts`
   (`TONE_RULES`, `INITIATIVE_RULES`, `MEMORY_RULES`, or `CONTEXT_RULES`).
4. Add a test asserting the directive text changes across low/mid/high.

## Adding a platform adapter

Implement `PlatformAdapter` in `src/adapters/platform.ts` and register it in
`builtinAdapters`. Adapters format *delivery*, not personality — they should
never read or mutate the behavioral matrix.

## Tests

All PRs should include tests. Run `npm test` before opening a PR; CI runs
the same suite on Node 18 and 20.

## Commit style

Conventional, imperative commit subjects (`Add voice adapter`, not `Added`
or `Adding`). Keep the first line under 72 characters.
