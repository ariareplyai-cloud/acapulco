# Architecture

Acapulco compiles declarative **behavior profiles** into model-agnostic
**runtime instructions**. Nothing in the core engine talks to a model
provider directly — that's the adapter layer's job, and it's intentionally
thin.

```
BehaviorProfile (declarative, serializable)
        │
        ▼
ProfileRegistry.resolveMatrix()     ── flattens `extends` chains
        │
        ▼
platform overrides merged in        ── src/adapters + profile.platformOverrides
        │
        ▼
AdaptationRule[] evaluated          ── src/core/adaptation.ts
   against live InteractionContext
        │
        ▼
learned bias applied                ── src/learning/heuristics.ts
   (per-user, capped, additive)
        │
        ▼
compileDirectives()                 ── src/core/compiler.ts
   matrix → natural-language directives
        │
        ▼
RuntimeInstruction                  ── handed to any model adapter
```

## Why a matrix instead of a prompt string

A hand-written system prompt is a single opaque artifact: to change "a bit
more proactive" you're editing prose and hoping the model reads it the way
you intended, and there's no way to programmatically ask "how proactive is
this profile, exactly?" or interpolate between two personalities.

A behavioral matrix is:

- **Inspectable** — every dimension has a value you can log, diff, and test.
- **Composable** — profiles extend other profiles; matrices merge predictably.
- **Interpolable** — `lerpMatrix` lets you blend profiles or animate a shift
  in behavior over the course of a conversation.
- **Model-agnostic** — the compiled directives are plain English. Swap
  GPT-4o for Claude for Llama and the profile doesn't change.

## Compiler, not template engine

`compileDirectives` is a rule table (`Dimension × Bucket → sentence`), not a
templating system. Buckets (`low` / `mid` / `high`) keep the directive set
small and readable instead of generating a sentence per 0.01 of matrix
space. This is a deliberate simplicity/expressiveness tradeoff — see
[Roadmap](#roadmap) for where finer-grained compilation could go.

## Adaptation vs. learning — two different timescales

These are separate subsystems on purpose:

| | Adaptation rules | Preference learning |
|---|---|---|
| Timescale | Per-message | Across sessions |
| Source of truth | Declared in the profile | Inferred from behavior |
| Storage | None (stateless, re-evaluated each call) | `UserState.learnedBias` |
| Bound | Whatever the profile author sets | Capped at ±0.35 |

Adaptation answers "what should this profile do *right now* given urgency,
platform, time of day?" Learning answers "what has this *specific user*
taught us over time, independent of any single profile?" Learned bias is
applied last and is capped so it can tune a profile, never invert it.

## Roadmap

- Weighted/probabilistic profile blending (multiple profiles active with
  mixture weights, not just single-parent inheritance)
- A `directives` renderer with finer bucket granularity for high-precision
  use cases (e.g. clinical, legal)
- Adapter packages for common model SDKs (`@acapulco/adapter-openai`,
  `@acapulco/adapter-anthropic`)
- A hosted profile library / marketplace
