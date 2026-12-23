// The Diagnosis results wording, shared with the summary email.
// COPIED from diagnosis/index.html so the email says exactly what the results page said.
// If you change the wording or scoring there, change it here too, then run:
//   node --experimental-strip-types supabase/functions/on-new-lead/results.test.mjs
// Built here on the server (not sent by the browser) so nobody can put their own words in our emails.

// deno-lint-ignore no-explicit-any
type Answers = Record<string, any>;
type Step = { t: string; d: string };
export type Area = { id: string; name: string; score: number; high: boolean; observation: string; step: Step };

// An area is only called "high friction" at or above this score (1-10).
// 7 is where the form's own slider turns to "one of the heavier things on your plate".
export const HIGH_FRICTION = 7;

// Highest option value per scored question; friction sliders run 1-10.
const MODULES = [
  { id: "comms", name: "Communications", quick: ["comms_reach", 4], deep: [["comms_friction", 10], ["comms_feel", 5]] },
  { id: "admin", name: "Admin & Scheduling", quick: ["admin_systems", 4], deep: [["admin_friction", 10], ["admin_feel", 5]] },
  { id: "tech", name: "Tech & Tools", quick: ["tech_confidence", 4], deep: [["tech_friction", 10], ["tech_feel", 5]] },
  { id: "compliance", name: "Compliance", quick: ["compliance_confidence", 4], deep: [["compliance_friction", 10], ["compliance_feel", 5]] },
  { id: "pastoral", name: "Connection", quick: ["pastoral_confidence", 4], deep: [["pastoral_friction", 10], ["pastoral_feel", 4]] },
] as { id: string; name: string; quick: [string, number]; deep: [string, number][] }[];

// Score every area, heaviest first, with the same observation and next step as the results page.
export function buildAreas(answers: Answers, selected: string[]): Area[] {
  const areas: (Area & { avg: number })[] = [];
  for (const m of MODULES) {
    const isDeep = selected.includes(m.id);
    const vals = (isDeep ? m.deep : [m.quick])
      .filter(([id]) => typeof answers[id] === "number")
      .map(([id, max]) => 1 + (answers[id] - 1) * (9 / (max - 1)));
    if (!vals.length) continue;
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    const score = Math.round(avg * 10) / 10;
    areas.push({
      id: m.id, name: m.name, avg, score, high: score >= HIGH_FRICTION,
      observation: moduleObservation(m.id, answers, isDeep),
      step: moduleNextStep(m.id, answers, isDeep),
    });
  }
  return areas.sort((a, b) => b.avg - a.avg);
}

function frictionVal(answers: Answers, moduleId: string) {
  return answers[moduleId + "_friction"] ?? null;
}

function feelVal(answers: Answers, moduleId: string) {
  return answers[moduleId + "_feel"] ?? null;
}

function moduleObservation(moduleId: string, answers: Answers, isDeep: boolean): string {
  const friction = frictionVal(answers, moduleId);
  const feel = feelVal(answers, moduleId);

  const frictionHigh = friction !== null && friction >= 7;
  const frictionMid  = friction !== null && friction >= 4 && friction < 7;
  const frictionLow  = friction !== null && friction < 4;

  if (moduleId === "comms") {
    const reach = answers["comms_reach"];
    if (!isDeep) {
      if (reach >= 3) return "You said getting the word out is hit and miss — that's one of the quietest drains in a pastor's week. People miss things, and you carry the blame.";
      return "Communications sounds mostly under control for you.";
    }
    if (frictionHigh && feel >= 3) return "You're spending real energy on communications every week, and you're not happy with what it produces. That's a double cost — the hours, and the gap between effort and result.";
    if (frictionHigh) return "Communications is costing you a lot of time. Even if you're satisfied with the output, that energy could be going somewhere else.";
    if (frictionMid && feel >= 3) return "There's a gap between the effort you put into comms and how you feel about it. That's worth looking at — often it means the system, not the person, needs to change.";
    if (feel >= 4) return "You flagged some honest discomfort with your church's communications. That instinct is worth trusting.";
    if (frictionLow && feel <= 2) return "Communications sounds like it's mostly working for you — worth holding onto.";
    return "There are some friction points in your communications that are worth naming.";
  }

  if (moduleId === "admin") {
    const systems = answers["admin_systems"];
    if (!isDeep) {
      if (systems >= 3) return "Admin held together by memory and goodwill is a risk — not because the people aren't capable, but because it all falls apart the moment someone's unavailable.";
      return "Your admin systems sound reasonably solid.";
    }
    if (frictionHigh && feel >= 3) return "Admin is swallowing the role, and you feel it. This is the pattern we see most often — capable pastors slowly buried under the weight of things that were never meant to be theirs.";
    if (frictionHigh) return "Admin is taking up a significant slice of your week. Even if the systems work, that's hours away from ministry.";
    if (feel >= 4) return "You said admin causes you real stress, or you've stopped looking at it. Either signal matters — one is pressure, the other is a system that's been quietly abandoned.";
    if (frictionMid) return "Admin isn't overwhelming, but it's present — enough to notice, enough to chip away at the week.";
    return "Admin sounds manageable for now, but worth keeping an eye on as you grow.";
  }

  if (moduleId === "tech") {
    const confidence = answers["tech_confidence"];
    if (!isDeep) {
      if (confidence >= 3) return "You said you muddle through or panic when tech breaks. One-person dependencies are the norm in churches — but the day that person is unavailable, everything stops.";
      return "Your tech coverage sounds reasonably solid.";
    }
    if (frictionHigh && feel >= 3) return "Tech is a genuine source of stress for you, and it breaks confidence when things go wrong. That's a systems problem, not a people problem.";
    if (feel === 3) return "You flagged that you're over-reliant on one person for tech. That's the most common and most fragile setup we see — everything is fine until it isn't.";
    if (feel >= 4) return "You're behind on tech and you know it. That self-awareness is actually the hardest part — the fixing is more straightforward than it feels.";
    if (frictionMid) return "Tech is manageable day to day, but not invisible. There are gaps worth closing before they become urgent.";
    return "Tech sounds mostly under control — a few things worth tidying, but no emergency.";
  }

  if (moduleId === "compliance") {
    const confidence = answers["compliance_confidence"];
    if (!isDeep) {
      if (confidence >= 3) return "You said you have concerns or genuinely don't know where your compliance sits. In a registered charity, that uncertainty itself is a risk worth addressing.";
      return "You sound reasonably confident about compliance — that's worth protecting.";
    }
    if (frictionHigh && feel >= 3) return "Compliance is keeping you up at night, and you suspect there are gaps you can't see. That combination is exactly when it's worth getting a clearer picture.";
    if (feel === 3 || feel === 4) return "You suspect there are gaps, or it worries you more than you let on. Churches carrying compliance risk usually don't know it until something surfaces — getting across it now costs far less than fixing it later.";
    if (feel === 5) return "You said you don't know enough to answer honestly — that's actually a useful signal. It means no one has given you a clear picture of your obligations, and that's fixable.";
    if (frictionMid) return "Compliance sits in the back of your mind. That low-level worry is worth converting into a clear picture of what you actually need to do.";
    return "Compliance sounds reasonably covered — worth a periodic review as legislation keeps shifting.";
  }

  if (moduleId === "pastoral") {
    const confidence = answers["pastoral_confidence"];
    if (!isDeep) {
      if (confidence >= 3) return "You said people are falling through, or you're stretched too thin to reach everyone. That weight is one of the hardest parts of ministry — knowing there are gaps you can't close alone.";
      return "Pastoral care sounds mostly covered for now.";
    }
    if (frictionHigh && feel >= 3) return "You're carrying the weight of people falling through, and you feel it. The gap between who your church is for and what you can actually deliver is one of the most painful places to sit in ministry.";
    if (feel >= 3) return "You know there are people not being reached — either because you're stretched, or because the system doesn't surface who needs care. Both are solvable, but both need naming first.";
    if (frictionMid) return "Pastoral care is mostly landing, but there are gaps you're aware of. The ones you know about are often the tip of a quieter pattern.";
    return "Pastoral care sounds mostly solid. Worth protecting the infrastructure that makes it work.";
  }

  return "There are some things here worth looking at more closely.";
}

function moduleNextStep(moduleId: string, answers: Answers, isDeep: boolean): Step {
  // Areas not chosen for a deep look: one quick question, so use its answer when it shows trouble (3 or 4).
  const quickSteps: Record<string, Step & { q: string }> = {
    comms: { q: "comms_reach", t: "Test one message", d: "After this Sunday, ask five people what they heard was coming up. Their answers will show you what's landing and what isn't." },
    admin: { q: "admin_systems", t: "Get one thing out of someone's head", d: "Pick the roster or record that would hurt most to lose. Write it down somewhere two people can find it." },
    tech: { q: "tech_confidence", t: "Write the \"who do we call\" list", d: "List your website, mailing list and AV desk. Put a name and a backup beside each one. The blanks are where to start." },
    compliance: { q: "compliance_confidence", t: "Write down what you're unsure about", d: "List the questions you can't answer, like who holds current checks or when your next report is due. Take the list to your board or treasurer." },
    pastoral: { q: "pastoral_confidence", t: "Share three names", d: "Ask two people you trust who they haven't seen lately. Choose three names together and decide who will call each one." },
  };
  const quick = quickSteps[moduleId];
  if (!isDeep && quick && answers[quick.q] >= 3) return { t: quick.t, d: quick.d };

  const friction = frictionVal(answers, moduleId);
  const feel = feelVal(answers, moduleId);

  const steps: Record<string, (Step & { cond: () => boolean })[]> = {
    comms: [
      { cond: () => feel >= 4, t: "Start with one channel", d: "Pick the one channel your people actually check, and make that excellent. Everything else is a distraction until that one works." },
      { cond: () => friction >= 7, t: "Protect your comms time", d: "Block 90 minutes once a week for communications. Reactive comms always gets worse — a scheduled slot makes it manageable." },
      { cond: () => true, t: "Audit what you're sending", d: "List every regular communication your church sends. For each one, ask: is this necessary, and who actually needs it?" },
    ],
    admin: [
      { cond: () => feel >= 4, t: "Name what's yours and what isn't", d: "Write down everything admin you did last week. Circle what genuinely needs the pastor — it's probably less than you think." },
      { cond: () => friction >= 7, t: "Find the one thing to hand off", d: "Pick the single most repeatable admin task you do each week. That's the first thing to document and delegate." },
      { cond: () => true, t: "Check what's holding together", d: "Ask: if you were unavailable for two weeks, what would break? The answer tells you exactly where to start." },
    ],
    tech: [
      { cond: () => feel === 3, t: "Map the dependency", d: "Write down every system that only one person knows how to run. That list is your risk register — start with whoever leaves soonest." },
      { cond: () => feel >= 4, t: "Don't try to catch up all at once", d: "Pick one tech thing that's causing the most friction right now. Fix that. Then the next one. Trying to overhaul everything creates paralysis." },
      { cond: () => true, t: "Do a tool audit", d: "List everything your church pays for or uses digitally. You'll likely find something you've forgotten about and something that could be replaced with something simpler." },
    ],
    compliance: [
      { cond: () => feel >= 3, t: "Get a clear picture first", d: "You can't manage compliance you can't see. Start with an ACNC self-evaluation (free, online) to find out where you actually stand." },
      { cond: () => friction >= 6, t: "Separate the urgent from the ongoing", d: "Some compliance obligations are one-off (policies, checks) and some are recurring (reporting, renewals). List them separately — the urgent list is almost always shorter than it feels." },
      { cond: () => true, t: "Check your Working With Children status", d: "For most Australian churches, this is the single most time-sensitive compliance item. Make sure everyone who needs a check has a current one." },
    ],
    pastoral: [
      { cond: () => feel >= 3, t: "Name who's invisible right now", d: "Think of three people in your church you haven't connected with in more than a month. That's your list for this week — not a system, just three names." },
      { cond: () => friction >= 7, t: "Distribute the care", d: "You can't carry everyone. Identify two or three people in your congregation who are naturally caring and give them a small, named role in pastoral follow-up." },
      { cond: () => true, t: "Close one loop this week", d: "Pick one person you've been meaning to follow up. Do it this week, before anything else. Sometimes the most important thing is also the most postponeable." },
    ],
  };

  const moduleSteps = steps[moduleId] || [];
  const matched = moduleSteps.find(s => s.cond());
  return matched || { t: "Take one small step", d: "Identify the single most pressing thing in this area and address that first." };
}
