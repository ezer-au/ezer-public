// Checks the summary email still matches the Diagnosis results page, for every combination of answers.
// Run from the repo root: node --experimental-strip-types supabase/functions/on-new-lead/results.test.mjs
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { buildAreas, HIGH_FRICTION } from "./results.ts";
import { replyEmail } from "./emails.ts";

const html = readFileSync(new URL("../../../diagnosis/index.html", import.meta.url), "utf8");
const cut = (from, to) => html.slice(html.indexOf(from), html.indexOf(to));
const page = new Function(
  cut("const MODULES = [", "/* ─── SHARED STYLES") +
  cut("function normalizedVal(", "/* ─── RESULTS ─── */") +
  "return { MODULES, scoreModules, moduleObservation, moduleNextStep };")();

let n = 0;
const same = (answers, selected) => {
  const want = page.scoreModules(answers, selected).map((m) => ({
    id: m.id, name: m.name, score: Math.round(m.avg * 10) / 10,
    observation: page.moduleObservation(m.id, answers, m.isDeep),
    t: page.moduleNextStep(m.id, answers, m.isDeep).t, d: page.moduleNextStep(m.id, answers, m.isDeep).d,
  }));
  const got = buildAreas(answers, selected).map((r) => {
    assert.equal(r.high, r.score >= HIGH_FRICTION);
    return { id: r.id, name: r.name, score: r.score, observation: r.observation, t: r.step.t, d: r.step.d };
  });
  assert.deepEqual(got, want); n++;
};
for (const m of page.MODULES) {
  for (const o of [null, ...m.diagnosticQ.options.map((o) => o.value)]) same({ [m.diagnosticQ.id]: o }, []);
  const feel = m.deepQs.find((q) => q.id === m.id + "_feel").options.map((o) => o.value);
  for (let f = 0; f <= 10; f++) for (const v of [null, ...feel])
    same({ [m.id + "_friction"]: f || null, [m.id + "_feel"]: v, [m.id + "_tools"]: ["x"], [m.id + "_vision"]: "y" }, [m.id]);
}
// Whole-form runs, so the order of areas is checked too.
for (let i = 0; i < 2000; i++) {
  const r = (k) => 1 + Math.floor(Math.random() * k), a = {};
  const sel = page.MODULES.filter(() => Math.random() < 0.5).slice(0, 3).map((m) => m.id);
  for (const m of page.MODULES) {
    if (sel.includes(m.id)) { a[m.id + "_friction"] = r(10); a[m.id + "_feel"] = r(4); } else a[m.diagnosticQ.id] = r(4);
  }
  same(a, sel);
}
const hi = (church, source = "diagnosis-free") => replyEmail({ source, answers: { church } }).html.match(/<p>(Hi.*?)<\/p>/)[1];
assert.equal(hi("Grace Church"), "Hi Grace Church team,");
assert.equal(hi("Grace Church Team"), "Hi Grace Church team,");
assert.equal(hi("  "), "Hi,");
assert.equal(hi(null), "Hi,");
assert.equal(hi("Grace Church", "operations-survey"), "Hi Grace Church team,");
assert.equal(hi("<b>x</b>"), "Hi &lt;b&gt;x&lt;/b&gt; team,");
assert.ok(!replyEmail({ source: "operations-survey", answers: {} }).html.includes("One thing this week"));
const calm = replyEmail({ source: "diagnosis-free", triage: [], answers: { responses: { comms_reach: 1, admin_systems: 2 } } }).html;
assert.ok(calm.includes("no area came out") && !calm.includes("High friction"));
const notes = (h) => h.split("One thing this week").length - 1;
assert.equal(notes(calm), 1); // nothing high: only the heaviest area gets a next step
const mixed = replyEmail({ source: "diagnosis-free", triage: [], answers: { responses: { comms_reach: 4, admin_systems: 1, tech_confidence: 3 } } }).html;
assert.equal(notes(mixed), 2);
assert.ok(mixed.includes("Test one message") && mixed.includes("who do we call"));
console.log(`OK: email matches the results page in ${n} cases`);
