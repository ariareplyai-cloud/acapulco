# Acapulco

**Behavioral infrastructure for AI.** Personality as a configuration problem, not a prompt-engineering one.

Acapulco is a model-agnostic middleware layer that compiles declarative behavior definitions into runtime instructions governing tone, initiative, memory, and context-handling. Define a personality once as a set of composable, numeric traits; deploy it consistently across messaging, voice, and web, on any model, without hand-tuning a prompt per surface.

```
npm install @acapulco/core
```

---

## The problem

Most "AI personality" today is a paragraph of prose stapled to a system prompt, re-tuned by hand for every surface and every model swap. It's not testable, not composable, and it doesn't travel — a personality that works in a web chat window silently breaks over SMS, or drifts every time you touch the wording.

Acapulco treats personality the way infrastructure treats configuration: as structured, versionable, inspectable data.

## The idea

```ts
import { Acapulco, ProfileRegistry, builtinProfiles } from "@acapulco/core";

const registry = new ProfileRegistry().registerMany(builtinProfiles);
const acapulco = new Acapulco({ registry });

const instruction = acapulco.compile("executive-operator", {
  userId: "user_123",
  platform: "imessage",
  urgency: 0.8,
});

console.log(acapulco.toSystemPrompt(instruction));
```

```
Tone:
- Keep responses tight — one to two sentences where possible, no throat-clearing.
- Be direct and blunt. Don't bury the point.

Initiative:
- Proactively surface next steps, risks, and follow-ups without being asked.
- Act autonomously on well-understood goals; report back rather than asking first.

Context handling:
- Prioritize a fast, snappy reply over exhaustive coverage.
```

Feed that string (or the structured `instruction` object) to any model. Change the profile, not the prompt.

## How it works

```
BehaviorProfile  →  ProfileRegistry  →  platform overrides  →  adaptation rules  →  learned bias  →  RuntimeInstruction
   (declarative)     (resolves          (per-surface           (live context,        (per-user,        (model-agnostic
                       inheritance)       tuning)                stateless)            persisted)         output)
```

Full breakdown in [`docs/architecture.md`](docs/architecture.md).

## Core capabilities

**Personality architecture.** Ten reference profiles ship out of the box — Executive Operator, Research Analyst, Gen Z Native, Concierge, Founder Copilot, Customer Success Specialist, Personal Chief of Staff, Creative Collaborator, Mentor, Tutor — each a point in the behavioral matrix, each extendable.

**A large behavioral matrix.** Nineteen bipolar dimensions out of the box — concise↔verbose, reactive↔proactive, playful↔professional, analytical↔intuitive, structured↔conversational, reserved↔expressive, supportive↔challenging, formal↔casual, human-like↔operator-like, plus scalar traits (warmth, humor, confidence, empathy, curiosity, initiative, risk tolerance, directness, patience, response-speed bias). New dimensions register without touching the compiler.

**Composable profiles.** Profiles `extend` other profiles; the registry flattens inheritance chains and resolves conflicts in favor of the most-derived definition. Circular inheritance fails loudly at resolve time.

**Platform awareness.** Built-in adapters for iMessage, SMS, Discord, Slack, email, voice, and web chat handle surface-specific formatting (markdown dialects, message-length ceilings, list-flattening for voice) without touching the personality itself.

**Dynamic adaptation.** Declarative rules shift a profile's matrix in response to live signals — urgency, task complexity, time of day, conversation length, or any custom signal — evaluated per-message and blended in via linear interpolation.

**Preference-learning heuristics.** A lightweight, explainable (not black-box) per-user learning layer nudges the matrix based on observed behavior — message length, edits, explicit ratings — capped so learned bias tunes a profile rather than overriding it.

## Behavioral matrix, visualized

```
concise        ●─────────────────○  verbose
reactive       ○─────────────●─────  proactive
playful        ○───────●───────────  professional
analytical     ●───────────────○───  intuitive
structured     ○───●───────────────  conversational
reserved       ○───────────●───────  expressive
supportive     ○───────────────●───  challenging
formal         ●───────○───────────  casual
human-like     ○─────────────────●  operator-like
```
*(Executive Operator profile shown — see `src/profiles/library.ts` for exact values.)*

## Quickstart

```bash
git clone https://github.com/acapulco-ai/acapulco.git
cd acapulco
npm install
npm run build
npm test
npm run example:cli
```

## Defining a custom profile

```ts
import type { BehaviorProfile } from "@acapulco/core";

const supportBot: BehaviorProfile = {
  id: "support-bot-v1",
  name: "Support Bot v1",
  extends: ["customer-success-specialist"],
  matrix: {
    humor: 0.15,
  },
  adaptations: [
    {
      id: "escalation-mode",
      trigger: { signal: "urgency", when: "gte", value: 0.8 },
      shift: { concise_verbose: 0.2, directness: 0.8 },
    },
  ],
  platformOverrides: {
    imessage: { concise_verbose: 0.1 },
  },
};
```

See [`docs/authoring-profiles.md`](docs/authoring-profiles.md) for the full guide.

## Project structure

```
src/
  types/        Matrix, profile, and context type definitions
  core/         Compiler, adaptation resolver, registry, engine
  adapters/     Platform-specific output formatting
  learning/     Preference-learning heuristics
  profiles/     Built-in profile library
  __tests__/    Unit tests (vitest)
examples/
  cli-agent.ts  End-to-end usage example
docs/
  architecture.md
  authoring-profiles.md
```

## Philosophy

Intelligence answers questions. Behavior creates experiences.

Model capability is converging — most frontier models can reason, retrieve, and act. What's differentiated, and what users actually notice, is *how an assistant shows up*: whether it's terse or thorough, whether it waits to be asked or gets ahead of you, whether it feels like a tool or like a colleague. Acapulco exists to make that layer engineerable — designed, tested, versioned, and reused — instead of re-discovered by trial and error in every new prompt.

## Status

Early-stage. Core engine, compiler, adaptation system, and learning heuristics are implemented and tested (`npm test`). Model-provider adapter packages (`@acapulco/adapter-openai`, `@acapulco/adapter-anthropic`) are on the roadmap — see [`docs/architecture.md`](docs/architecture.md#roadmap).

## License

MIT — see [LICENSE](LICENSE).
