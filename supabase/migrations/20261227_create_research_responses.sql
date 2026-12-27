-- Anonymous Diagnosis answers for EZER research (27 Dec 2026). Already applied to the ezer-co project.
-- No email, name or church. Multiple-choice answers only. The public key can add a row and nothing else.
create table public.research_responses (
  id uuid primary key,
  created_at timestamptz not null default now(),
  source text not null default 'diagnosis-free' check (char_length(source) <= 40),
  church_size text check (church_size is null or char_length(church_size) <= 20),
  state text check (state is null or char_length(state) <= 5),
  triage jsonb,
  answers jsonb not null check (pg_column_size(answers) < 20000)
);
comment on table public.research_responses is 'Anonymous Diagnosis answers for EZER research. Multiple-choice only, no email, name or church. A leads row with the same answers->>research_id is the same person: count once, and leave out if that lead has research_consent false.';
alter table public.research_responses enable row level security;
revoke all on table public.research_responses from anon, authenticated;
grant insert on table public.research_responses to anon;
create policy "Public can add an anonymous research row" on public.research_responses for insert to anon with check (true);
