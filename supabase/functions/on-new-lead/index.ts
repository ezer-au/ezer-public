// EZER Co — on-new-lead
// Runs on every insert into public.leads (called by the leads_notify trigger via pg_net).
// Sends: (1) a warm reply to the person, if they gave an email, carrying the AI-for-churches guide;
//        (2) a new-lead notification to EZER.
// Security: the caller only passes a lead id. The function re-reads that row with the service role
// and only acts on a row that is under 15 minutes old and not yet emailed, so a spoofed call can't
// send anything a real form submission couldn't. Secrets live in Supabase Edge Function secrets only:
//   RESEND_API_KEY (required), EMAIL_FROM and OWNER_EMAIL (optional overrides).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { replyEmail, ownerEmail } from "./emails.ts";

// Also accepts API-RESEND-KEY (the name the secret was first saved under on the ezer-co project).
const RESEND_KEY = Deno.env.get("RESEND_API_KEY") ?? Deno.env.get("API-RESEND-KEY");
const FROM = Deno.env.get("EMAIL_FROM") ?? "EZER Co <hello@ezerco.au>";
const OWNER = Deno.env.get("OWNER_EMAIL") ?? "hello@ezerco.au";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

async function send(to: string, mail: { subject: string; html: string }, replyTo?: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], subject: mail.subject, html: mail.html, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  let id: unknown;
  try { ({ id } = await req.json()); } catch { return json({ error: "bad request" }, 400); }
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) return json({ error: "bad id" }, 400);

  // Claim the row atomically: only a fresh, not-yet-emailed lead gets through, exactly once.
  const since = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  const { data: lead, error } = await sb.from("leads")
    .update({ emailed_at: new Date().toISOString() })
    .eq("id", id).is("emailed_at", null).gte("created_at", since)
    .select().maybeSingle();
  if (error) return json({ error: error.message }, 500);
  if (!lead) return json({ skipped: true });

  const problems: string[] = [];
  if (!RESEND_KEY) problems.push("RESEND_API_KEY not set");
  else {
    if (lead.email) {
      try { await send(lead.email, replyEmail(lead), OWNER); } catch (e) { problems.push(`reply: ${(e as Error).message}`); }
    }
    try { await send(OWNER, ownerEmail(lead)); } catch (e) { problems.push(`owner: ${(e as Error).message}`); }
  }
  if (problems.length) {
    await sb.from("leads").update({ email_error: problems.join(" | ") }).eq("id", id);
    return json({ ok: false, problems }, 500);
  }
  return json({ ok: true });
});
