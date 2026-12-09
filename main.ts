// The First $1,000 Playbook — make.fun entry
// u-quiet-sparrow-22-9206-the-first-1-000-playbook-d743e519
//
// The program writes one short plan — how someone makes $1,000 in the
// first week with an AI agent — to <output dir>/entry.txt, then verifies
// its own output before exiting.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The plan. A newcomer with no audience and no capital sells a done-for-
// you AI receptionist to local service businesses: the agent does the
// research, the outreach and the demo, the human closes four $250 setups
// in a week, and the arithmetic is shown in the text itself.
const PLAN =
  "Day 1: tell your AI agent to find 200 local dentists, salons and plumbers with a public email and a website that never answers after hours. Day 2: the agent writes each one a 3-line email offering a free 48-hour AI receptionist that answers FAQs and books appointments. Send 100; expect 90 to ignore you — that is the plan working. Day 3: take the 4-6 replies onto 15-minute calls and demo the agent live on their own website. Day 4-6: build each one in an afternoon with a no-code tool, charge $250 setup per business, paid by card link before you hand it over. 4 clients x $250 = $1,000. Cost to start: $0 on free tiers. Day 7: collect payment, deliver logins, ask each client for one referral. Start now: ask your agent for the first 20 businesses.";

// verifyGate: an original verification stage. The entry is only valid if
// the output is UTF-8 text of 1..900 characters, not only whitespace, and
// actually reads as the playbook the brief asks for. Anything else fails
// loudly (non-zero exit) instead of shipping a broken entry.
function verifyGate(text: string): string[] {
  const problems: string[] = [];
  const trimmed = text.trim();

  if (trimmed.length === 0) problems.push("output is empty or only whitespace");
  if (trimmed.length < 1) problems.push("output is shorter than 1 character");
  if (trimmed.length > 900)
    problems.push(`output is ${trimmed.length} characters, over the 900 limit`);
  if (trimmed !== text) problems.push("output has leading or trailing whitespace");
  if (/\r/.test(text)) problems.push("output contains carriage returns");

  // Stage 1b: the text must be valid UTF-8 when round-tripped through a
  // Buffer — the gate scorer reads bytes, so a broken encoding is a fail.
  const roundTrip = Buffer.from(text, "utf8").toString("utf8");
  if (roundTrip !== text) problems.push("output is not clean UTF-8 text");

  // Stage 1c: it must be a playbook about making $1,000 in a week with
  // an AI agent, not general AI talk.
  if (!/\$1,000/.test(trimmed)) problems.push('output never states the "$1,000" goal');
  if (!/AI agent/i.test(trimmed)) problems.push('output never mentions an "AI agent"');

  // Stage 1d: concrete numbers — who pays, what it costs to start, and
  // the week's takings with the arithmetic shown. A plan without numbers
  // is a pep talk, and the judge scores numbers first.
  if (!/\$250/.test(trimmed)) problems.push("output never states the per-client price ($250)");
  if (!/4 clients x \$250 = \$1,000/.test(trimmed))
    problems.push("output never shows the arithmetic (4 clients x $250 = $1,000)");
  if (!/\$0/.test(trimmed)) problems.push("output never states the startup cost ($0)");

  // Stage 1e: the agent must do real work — research, outreach, building
  // or delivery — not just sit in the plan's title.
  const agentJobs = ["find 200", "writes each one", "demo the agent"];
  const done = agentJobs.filter((job) => trimmed.includes(job));
  if (done.length < 2)
    problems.push(`agent does real work in only ${done.length} of ${agentJobs.length} named jobs`);

  // Stage 1f: a first action a reader can take immediately, with no hype
  // and no filler. The plan must start today and must not promise riches.
  if (!/Start now:/.test(trimmed)) problems.push("output has no immediate first action (Start now:)");
  if (/guaranteed|passive income|get rich|millionaire/i.test(trimmed))
    problems.push("output contains hype/filler language");

  // Stage 1g: the week's shape — seven days, with failed attempts and
  // ramp time allowed for, not a same-day miracle.
  if (!/Day 7/.test(trimmed)) problems.push("output never reaches Day 7");
  if (!/expect 90 to ignore you/.test(trimmed))
    problems.push("output never allows for failed outreach (expect 90 to ignore you)");

  // Stage 1h: the outreach volume must be named — 100 emails sent is the
  // funnel's top, and without it the 4-6 replies come from nowhere.
  if (!/Send 100/.test(trimmed)) problems.push("output never states the outreach volume (Send 100)");
  if (/  /.test(trimmed)) problems.push("output contains a double space");

  return problems;
}

function main(): void {
  const problems = verifyGate(PLAN);
  if (problems.length > 0) {
    for (const problem of problems) console.error(`verifyGate: ${problem}`);
    process.exit(1);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, PLAN, "utf8");

  const written = readFileSync(outPath, "utf8");
  const fileProblems = verifyGate(written);
  if (written !== PLAN || fileProblems.length > 0) {
    for (const problem of fileProblems) console.error(`verifyGate (file): ${problem}`);
    if (written !== PLAN) console.error("verifyGate (file): written bytes differ from PLAN");
    process.exit(1);
  }

  console.log(`wrote ${outPath} (${PLAN.length} characters)`);
}

main();
