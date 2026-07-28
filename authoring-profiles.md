# Authoring Behavior Profiles

A profile is plain data — safe to store in a database, version in git, or
generate from a UI slider panel.

```ts
import type { BehaviorProfile } from "@acapulco/core";

export const myProfile: BehaviorProfile = {
  id: "my-profile",
  name: "My Profile",
  description: "One line describing who this assistant is for.",
  matrix: {
    concise_verbose: 0.3,     // leans concise
    warmth: 0.7,              // fairly warm
    directness: 0.6,
  },
  tags: ["custom"],
};
```

## Picking values

Every dimension is bipolar on `[0, 1]`. See `DIMENSION_POLES` in
`src/types/matrix.ts` for the exact pole labels. You don't need to set every
dimension — unset dimensions simply produce no directive, which is often
correct (not every profile needs an opinion about `risk_tolerance`).

Start from a built-in profile in `src/profiles/library.ts` and adjust 2–4
dimensions rather than authoring from a blank matrix. Most recognizable
"personalities" differ from a neutral baseline in a handful of dimensions,
not all nineteen.

## Composition with `extends`

```ts
export const seniorSupportSpecialist: BehaviorProfile = {
  id: "senior-support-specialist",
  name: "Senior Support Specialist",
  extends: ["customer-success-specialist"],
  matrix: {
    directness: 0.7,   // more willing to say "that won't work" than the base profile
  },
};
```

Resolution walks the `extends` chain depth-first, applies ancestors first,
then applies the current profile's own `matrix` last — so the most-derived
definition always wins on a given dimension. Circular `extends` throws at
resolve time rather than infinite-looping.

## Platform overrides

```ts
platformOverrides: {
  imessage: { concise_verbose: 0.1 },   // even terser over iMessage
  voice: { structured_conversational: 0.9 },  // avoid lists when spoken aloud
}
```

Platform overrides are merged over the resolved base matrix, before
adaptation rules run.

## Adaptation rules

```ts
adaptations: [
  {
    id: "late-night-mode",
    trigger: { signal: "time_of_day", when: "gte", value: 22 },
    shift: { concise_verbose: 0.2, patience: 0.7 },
    weight: 0.6,
  },
]
```

`signal` can be any of the built-in context fields (`urgency`,
`task_complexity`, `conversation_turn_count`, `time_of_day`, `platform`) or a
custom key read from `InteractionContext.signals`. `weight` controls how
much of the shift is applied via linear interpolation — 1.0 fully applies
it, 0.5 applies it halfway.

## Testing a profile

```ts
const engine = new Acapulco({ registry });
const instruction = engine.compile("my-profile", {
  userId: "test",
  platform: "web_chat",
});
console.log(engine.toSystemPrompt(instruction));
```

Read the output like a human would read a system prompt — if a directive
reads oddly, it usually means two dimensions are set to conflicting extremes
(e.g. `directness: 0.95` with `empathy: 0.95` and `supportive_challenging:
0.05` can produce tonally muddled output). Treat the compiler's output as a
lint signal on the matrix itself.
