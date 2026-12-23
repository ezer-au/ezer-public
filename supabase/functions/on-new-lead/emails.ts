// The two emails sent by on-new-lead. No secrets or network calls here, so they can be tested on their own.
import { type Area, buildAreas } from "./results.ts";

const GUIDE_URL = "https://ezerco.au/ezer-ai-guide.html";
const DASHBOARD = "https://supabase.com/dashboard/project/itlhvbugfkdkesivxakz/editor";

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

const SIZE: Record<string, string> = {
  under_50: "Under 50", "50_100": "50–100", "100_150": "100–150", "150_200": "150–200",
  "200_300": "200–300", "300_500": "300–500", "500_1000": "500–1000", "1000_plus": "1000+",
};

type Rank = { id: string; name: string; score: number };

function wrap(inner: string) {
  return `<div style="font-family:Georgia,serif;background:#F2EDE4;padding:28px 0">
  <div style="max-width:560px;margin:0 auto;background:#FBF8F3;border-radius:10px;padding:28px 26px;color:#2A2420;font-size:16px;line-height:1.55">
  ${inner}
  <p style="font-family:Arial,sans-serif;font-size:12px;color:#9B8D85;margin-top:28px;border-top:1px solid #E8E0D3;padding-top:12px">
  EZER Co · ezerco.au · This email was sent automatically and written with AI, directed and owned by Ryan. Just reply to reach a real person.</p>
  </div></div>`;
}

// Ryan's EZER email signature, matching the one saved in his Gmail. Tables, because email apps need them.
const SIGNATURE = `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;max-width:400px;border-collapse:collapse;margin-top:18px">
      <tr><td style="width:12%;height:3px;line-height:3px;font-size:0;background:#B5674A">&nbsp;</td><td colspan="2" style="height:3px;line-height:3px;font-size:0;background:#E3DACB">&nbsp;</td></tr>
      <tr><td colspan="2" style="padding:14px 0 12px;vertical-align:top;font-family:Georgia,serif;font-size:21px;line-height:1.3;color:#2A2420">Ryan Scholar<br><span style="font-family:Arial,sans-serif;font-size:12px;letter-spacing:2px;color:#B5674A">HELPER</span></td>
        <td align="right" style="padding:14px 0 12px;vertical-align:top;font-family:Georgia,serif;font-size:23px;line-height:1.2;letter-spacing:3px;color:#2A2420">EZER<br><span lang="he" dir="rtl" style="font-size:16px;letter-spacing:0;color:#B5674A">עֵזֶר</span></td></tr>
      <tr><td colspan="3" style="border-top:1px solid #E3DACB;padding-top:12px;font-family:Arial,sans-serif;font-size:13px;line-height:1.7;color:#5C4E47"><a href="tel:+61478419633" style="color:#5C4E47;text-decoration:none;white-space:nowrap">0478 419 633</a> &nbsp;·&nbsp; <a href="mailto:hello@ezerco.au" style="color:#B5674A;text-decoration:none">hello@ezerco.au</a> &nbsp;·&nbsp; <a href="https://ezerco.au" style="color:#5C4E47;text-decoration:none">ezerco.au</a><br><span style="font-family:Georgia,serif;font-style:italic;font-size:14px">Helping churches steward what God has given.</span></td></tr>
    </table>`;

function resultsBlock(results: Area[]) {
  // Keep it short: next steps only for high-friction areas, or the heaviest one if none are high.
  const showStep = (r: Area, i: number) => r.high || (!results.some((x) => x.high) && i === 0);
  const high = results.filter((r) => r.high).map((r) => `<strong>${esc(r.name)}</strong>`);
  const list = high.length > 1 ? `${high.slice(0, -1).join(", ")} and ${high[high.length - 1]}` : high[0];
  const lead = high.length
    ? `From your answers, the most friction right now looks to be in ${list}.`
    : "From your answers, no area came out as high friction overall.";
  return `<p>${lead} Here's what we saw in each area, heaviest first, with one thing to do this week where it matters most.</p>
    ${results.map((r, i) => `<div style="border-top:1px solid #E8E0D3;padding:14px 0 4px">
      <p style="margin:0 0 6px;font-size:17px"><strong>${esc(r.name)}</strong>${r.high ? ` <span style="font-family:Arial,sans-serif;font-size:12px;color:#B5674A">· High friction</span>` : ""}</p>
      <p style="margin:0 0 10px">${esc(r.observation)}</p>
      ${showStep(r, i) ? `<p style="margin:0 0 10px;background:#F2EDE4;border-left:3px solid #B5674A;padding:10px 12px"><strong>One thing this week: ${esc(r.step.t)}.</strong><br>${esc(r.step.d)}</p>` : ""}
    </div>`).join("")}
    <p>That's not a verdict, just a starting point for a conversation.</p>`;
}

export function replyEmail(lead: any) {
  const a = lead.answers ?? {};
  // Drop a trailing "team" so we never write "Hi Grace Church team team".
  const church = String(a.church ?? "").trim().replace(/\s+team$/i, "");
  const isSurvey = lead.source === "operations-survey";
  const subject = isSurvey ? "Thanks for doing the EZER operations survey" : "Your EZER Diagnosis summary";
  const results = isSurvey ? [] : buildAreas(a.responses ?? {}, Array.isArray(lead.triage) ? lead.triage : []);
  const areas = results.length ? resultsBlock(results) : "";
  const html = wrap(`
    <p>Hi${church ? ` ${esc(church)} team` : ""},</p>
    <p>${isSurvey
      ? "Thank you for taking the time to do the survey. Every response helps build a clearer picture of how Australian church offices actually run."
      : "Thanks for taking the EZER Diagnosis. It takes honesty to look at how things are really going, and you did that."}</p>
    ${areas}
    <p>As promised, here's a free resource: <a href="${GUIDE_URL}" style="color:#B5674A"><strong>Using AI Well in Your Church</strong></a>, a plain-English guide with simple ground rules your team can use straight away.</p>
    <p>If you'd like a hand with anything, just reply to this email. No pressure and no sales pitch.</p>
    <p>Go Well!</p>
    ${SIGNATURE}`);
  return { subject, html };
}

export function ownerEmail(lead: any) {
  const a = lead.answers ?? {};
  const ranking: Rank[] = Array.isArray(a.ranking) ? a.ranking : [];
  const who = a.church || lead.email || "Anonymous";
  const row = (k: string, v: unknown) =>
    v == null || v === "" ? "" : `<tr><td style="padding:3px 12px 3px 0;color:#5C4E47">${k}</td><td>${esc(v)}</td></tr>`;
  const triage = Array.isArray(lead.triage) ? lead.triage.join(", ") : lead.triage;
  const html = wrap(`
    <p style="font-size:18px"><strong>New lead: ${esc(who)}</strong></p>
    <table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">
      ${row("Source", lead.source)}${row("Email", lead.email)}${row("Church", a.church)}
      ${row("Size", SIZE[a.church_size] ?? a.church_size)}${row("State", a.state)}
      ${row("Denomination", a.denomination)}${row("Deep-dive areas", triage)}
      ${row("Research consent", a.research_consent === false ? "No" : "Yes")}
      ${row("Received", new Date(lead.created_at).toLocaleString("en-AU", { timeZone: "Australia/Adelaide" }))}
    </table>
    ${ranking.length ? `<p><strong>Friction ranking</strong> (1–10, higher = more need)</p>
      <ol style="font-family:Arial,sans-serif;font-size:14px">${ranking.map((r) => `<li>${esc(r.name)}: ${esc(r.score)}</li>`).join("")}</ol>` : ""}
    ${a.other_data_wanted ? `<p><strong>Feedback:</strong> ${esc(a.other_data_wanted)}</p>` : ""}
    <p><a href="${DASHBOARD}" style="color:#B5674A">Open the leads table</a> for full answers.</p>`);
  return { subject: `New EZER lead: ${who} (${lead.source})`, html };
}
