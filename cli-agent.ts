/**
 * Run with: npm run example:cli
 *
 * Demonstrates: compiling one profile across two platforms and two
 * urgency levels, plus a custom profile that extends a built-in one.
 */
import { Acapulco, ProfileRegistry, builtinProfiles } from "../src/index.js";
import type { BehaviorProfile } from "../src/index.js";

const registry = new ProfileRegistry().registerMany(builtinProfiles);

const supportBot: BehaviorProfile = {
  id: "support-bot-v1",
  name: "Support Bot v1",
  extends: ["customer-success-specialist"],
  matrix: {
    humor: 0.15,
  },
  tags: ["custom"],
};
registry.register(supportBot);

const acapulco = new Acapulco({ registry });

function show(profileId: string, platform: "web_chat" | "imessage", urgency: number) {
  const instruction = acapulco.compile(profileId, {
    userId: "demo-user",
    platform,
    urgency,
  });

  console.log(`\n=== ${profileId} · ${platform} · urgency=${urgency} ===`);
  console.log(acapulco.toSystemPrompt(instruction));
  if (instruction.meta.appliedAdaptations.length) {
    console.log(`\n[adaptations applied: ${instruction.meta.appliedAdaptations.join(", ")}]`);
  }
}

show("executive-operator", "web_chat", 0.2);
show("executive-operator", "web_chat", 0.9);
show("support-bot-v1", "imessage", 0.8);
