#!/usr/bin/env bash
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir "$work/bin"
cat >"$work/bin/gh" <<'GH'
#!/usr/bin/env bash
case "$1 $2" in
  "pr view") cat "$CASE/pr.json" ;;
  "pr merge" | "pr edit") echo "$*" >>"$CASE/calls" ;;
  "pr list") if grep -q "^pr merge" "$CASE/calls"; then echo "[]"; else echo '[{"number": 1}]'; fi ;;
  *)
    case "$*" in
      *"-X POST"* | *"-X PATCH"* | */statuses/*) echo "$*" >>"$CASE/calls" ;;
      */contents/*) path="${*##*/contents/}"; cat "$CASE/$(basename "${path%%\?*}")" ;;
      */comments*) cat "$CASE/comments.json" ;;
      */pulls/1) jq '{head: {sha: .headRefOid}}' "$CASE/pr.json" ;;
      *check-runs*) cat "$CASE/checks.json" ;;
      */files*) cat "$CASE/files.json" ;;
      */status*) cat "$CASE/status.json" ;;
      *) echo "unexpected gh call: $*" >&2; exit 1 ;;
    esac
    ;;
esac
GH
chmod +x "$work/bin/gh"

sha=$(printf 'a%.0s' {1..40})
groups=()
pids=()

setup() {
  export CASE="$work/$group"
  rm -rf "$CASE"
  mkdir "$CASE"
  : >"$CASE/calls"
  jq -n --arg sha "$sha" '{state: "OPEN", isDraft: false, isCrossRepository: false, labels: [], headRefOid: $sha, mergeStateStatus: "CLEAN", changedFiles: 1}' >"$CASE/pr.json"
  echo '{"check_runs": [{"name": "gate", "conclusion": "success", "started_at": "2026-01-01T00:00:00Z", "app": {"slug": "github-actions"}}]}' >"$CASE/checks.json"
  echo '[{"filename": "src/app/index.tsx"}]' >"$CASE/files.json"
  echo '{"statuses": [{"context": "code-review", "state": "success"}, {"context": "verifier", "state": "success"}]}' >"$CASE/status.json"
  echo '[]' >"$CASE/comments.json"
}
change() {
  jq "$2" "$CASE/$1.json" >"$CASE/new"
  mv "$CASE/new" "$CASE/$1.json"
}
expect() {
  local got=blocked
  env -u GITHUB_STEP_SUMMARY PATH="$work/bin:$PATH" GITHUB_REPOSITORY=o/r "$here/automerge.sh" 1 >"$CASE/out" 2>&1 || got=error
  if grep -q '^pr merge' "$CASE/calls"; then got=merged; fi
  if grep -q -- '--add-label needs human' "$CASE/calls"; then got=human; fi
  check "$1" "$2" "$got"
}
check() {
  if [ "$2" = "$3" ]; then
    echo "ok    $1"
  else
    echo "FAIL  $1: want $2, got $3: $(cat "$CASE/out")"
  fi
}
called() {
  if grep -qF -- "$1" "$CASE/calls"; then echo yes; else echo no; fi
}
signoff() {
  local got=approved
  PATH="$work/bin:$PATH" GITHUB_REPOSITORY=o/r GITHUB_SERVER_URL=https://github.com GITHUB_RUN_ID=1 GITHUB_ACTOR=adam \
    PR=1 BODY="$2" "$here/signoff.sh" >"$CASE/out" 2>&1 || got=refused
  if [ "$got" = refused ] && [ -s "$CASE/calls" ]; then got="refused after a write"; fi
  check "$1" "$3" "$got"
}

waiting='.statuses[1] |= {context, state: "pending", description: "✅ 3 · ❌ 0 · ⚠️ 1 · needs sign-off"}'
box="<!-- signoff sha=$sha -->"
ticked="<!-- pr-status -->
- [x] $box **Approve**"

group=merging
groups+=("$group")
(
  setup
  expect "all green merges" merged
  grep -q -- "--match-head-commit $sha" "$CASE/calls" || { echo "FAIL  merge is not pinned to the checked SHA"; }
) >"$work/$group.log" 2>&1 &
pids+=("$!")

group=waiting_reviews
groups+=("$group")
(
  for ctx in code-review verifier; do
    for state in failure pending error; do
      setup; change status "(.statuses[] | select(.context == \"$ctx\")).state = \"$state\""
      expect "$ctx $state blocks" blocked
    done
    setup; change status "del(.statuses[] | select(.context == \"$ctx\"))"
    expect "$ctx missing blocks" blocked
  done

  setup; change status '.statuses[1] |= {context, state: "pending", description: "✅ 3 · ❌ 0 · ⚠️ 1 · needs sign-off"}'
  expect "verifier waiting for sign-off needs a human" human
) >"$work/$group.log" 2>&1 &
pids+=("$!")

group=gate_states
groups+=("$group")
(
  for conclusion in '"failure"' '"cancelled"' null; do
    setup; change checks ".check_runs[0].conclusion = $conclusion"
    expect "gate $conclusion blocks" blocked
  done
  setup; change checks '.check_runs = []'
  expect "gate missing blocks" blocked
  setup; change checks '.check_runs += [{name: "gate", conclusion: "failure", started_at: "2026-01-02T00:00:00Z", app: {slug: "github-actions"}}]'
  expect "newest gate run wins" blocked
  setup; change checks '.check_runs[0].app.slug = "other-app"'
  expect "gate from another app blocks" blocked
) >"$work/$group.log" 2>&1 &
pids+=("$!")

group=docs_only
groups+=("$group")
(
  for path in README.md docs/a.md .claude/context/a.md .claude/prds/1-a.prd.md; do
    setup; change status '.statuses = []'; change files ".[0].filename = \"$path\""
    expect "docs-only $path merges without reviews" merged
  done
  for path in CLAUDE.md .claude/agents/a.md src/README.md docs.ts; do
    setup; change status '.statuses = []'; change files ".[0].filename = \"$path\""
    expect "$path is not docs-only" blocked
  done
) >"$work/$group.log" 2>&1 &
pids+=("$!")

group=docs_mixed
groups+=("$group")
(
  setup; change status '.statuses = [{context: "code-review", state: "failure"}]'; change files '.[0].filename = "README.md"'
  expect "docs-only with a failed review blocks" blocked
  setup; change status '.statuses = []'; change files '. = [{filename: "README.md"}, {filename: "src/a.ts"}]'; change pr '.changedFiles = 2'
  expect "docs mixed with code blocks" blocked
  setup; change status '.statuses = []'; change files '.[0] = {filename: "docs/a.md", previous_filename: "src/a.ts"}'
  expect "code renamed into docs blocks" blocked
  setup; change status '.statuses = []'; change files '.[0].filename = "README.md"'; change pr '.changedFiles = 2'
  expect "incomplete file list blocks" blocked
  setup; change status '.statuses = []'; change files '. = []'; change pr '.changedFiles = 0'
  expect "empty file list is not docs-only" blocked
) >"$work/$group.log" 2>&1 &
pids+=("$!")

group=sensitive
groups+=("$group")
(
  for path in .github/workflows/ci.yml supabase/config.toml supabase/seed.sql .gitleaks.toml .gitleaksignore .claude/settings.json .claude/hooks/a.sh; do
    setup; change files ".[0].filename = \"$path\""
    expect "$path needs a human" human
  done
  setup; change files '.[0] = {filename: "src/a.sh", previous_filename: ".github/automerge.sh"}'
  expect "sensitive file renamed away needs a human" human
) >"$work/$group.log" 2>&1 &
pids+=("$!")

table='create table public.shelves (id uuid primary key, club_id uuid not null);
alter table public.shelves enable row level security;
grant select on public.shelves to authenticated;
create policy shelves_read on public.shelves for select to authenticated using (club_id in (select private.my_clubs()));'
func='create function public.tidy(p_id uuid) returns void language sql security definer set search_path = '"''"' as $$ delete from public.shelves where id = p_id; $$;
grant execute on function public.tidy(uuid) to authenticated;'
asserts="select throws_ok('select public.tidy(null)', '42501', null, 'public.shelves is refused');"
migration() {
  setup
  printf '%s\n' "$2" >"$CASE/1.sql"
  printf '%s\n' "${3-$asserts}" >"$CASE/a.test.sql"
  echo '[{"filename": "supabase/migrations/1.sql", "status": "added", "deletions": 0}, {"filename": "supabase/tests/a.test.sql", "status": "added", "deletions": 0}]' >"$CASE/files.json"
  change pr '.changedFiles = 2'
  [ -z "${4:-}" ] || change files "$4"
  expect "$1" "${5:-human}"
}

group=safe_migrations
groups+=("$group")
(
  migration "a new table with rules merges" "$table" "$asserts" "" merged
  migration "a new function with a refusal test merges" "$table $func" "$asserts" "" merged
  migration "a new type, index and column merge" "create type public.mood as enum ('a;b'); create index loans_due on public.loans (due_on);
    alter table public.books add column mood public.mood, add column pages integer not null default 0; -- drop table x;" "" "" merged
  migration "a higher test plan count merges" "$table" "$asserts" '.[1] += {status: "modified", deletions: 1, patch: "@@ -1 +1 @@\n-select plan(3);\n+select plan(4);"}' merged
) >"$work/$group.log" 2>&1 &
pids+=("$!")

group=unsafe_statements
groups+=("$group")
(
  migration "dropping a table" "drop table public.books;"
  migration "changing data" "delete from public.books;"
  migration "changing a column" "alter table public.books alter column title drop not null;"
  migration "dropping beside an added column" "alter table public.books add column a text, drop column title;"
  migration "a required column without a default" "alter table public.books add column a text not null;"
  migration "a view" "create view public.v as select 1;"
  migration "a do block" 'do $$ begin end $$;'
  migration "a trigger" "create trigger t before insert on public.books for each row execute function private.x();"
  migration "a unique index on an existing table" "create unique index u on public.books (title);"
  migration "a drop hidden after a string" "create type public.m as enum ('--'); drop table public.books;"
  migration "a drop hidden in an index" 'create index i on public.books (a$$); drop table public.books; --$$);'
) >"$work/$group.log" 2>&1 &
pids+=("$!")

group=unsafe_access
groups+=("$group")
(
  migration "a table without row security" "create table public.shelves (id uuid);"
  migration "a rule on an existing table" "create policy p on public.books for select to authenticated using (true);"
  migration "a rule for everyone" "${table/to authenticated using/using}"
  migration "a grant on an existing table" "grant select on public.books to authenticated;"
  migration "a grant to signed-out users" "$table grant select on public.shelves to anon;"
  migration "a grant to signed-out users beside members" "$table grant select on public.shelves to authenticated, anon;"
  migration "broad permissions" "$table grant all on public.shelves to authenticated;"
  migration "a protected table" "$table $func -- member_contacts"
  migration "a protected table inside a function" "$table ${func/delete from public.shelves/delete from public.member_contacts}"
) >"$work/$group.log" 2>&1 &
pids+=("$!")

group=unsafe_functions
groups+=("$group")
(
  migration "replacing a function" "$table ${func/create function/create or replace function}"
  migration "another version of an existing function" "create function public.read_notification(p_id text) returns void language sql as \$\$ select 1 \$\$;"
  migration "a function that builds SQL" "$table ${func/delete from/execute}"
  migration "a function that drops a table" "$table ${func/delete from/drop table}"
  migration "a function that reads sign-in data" "$table ${func/public.shelves where/auth.users where}"
  migration "a function without a test" "$table $func" "select ok(true, 'public.shelves and public.tidy');"
  migration "a function whose test expects another error" "$table $func" "${asserts/42501/23505}"
  migration "a table without a test" "$table" "select ok(true);"
) >"$work/$group.log" 2>&1 &
pids+=("$!")

group=unsafe_files
groups+=("$group")
(
  migration "an edited migration" "$table" "$asserts" '.[0].status = "modified"'
  migration "a deleted migration" "$table" "$asserts" '.[0].status = "removed"'
  migration "a migration renamed away" "$table" "$asserts" '.[0] = {filename: "src/a.sql", previous_filename: "supabase/migrations/1.sql", status: "renamed", deletions: 0}'
  migration "a removed test line" "$table" "$asserts" '.[1] += {status: "modified", deletions: 1, patch: "@@ -1 +1 @@\n-select ok(true);"}'
  migration "a removed line without a patch" "$table" "$asserts" '.[1] += {status: "modified", deletions: 1}'
  migration "a changed test runner" "$table" "$asserts" '.[1].filename = "supabase/tests/races.sh"'
  migration "a config change beside a safe migration" "$table" "$asserts" '.[1].filename = "supabase/config.toml"'
  migration "a migration that can't be read stops the run" "$table" "$asserts" '.[0].filename = "supabase/migrations/gone.sql"' error
) >"$work/$group.log" 2>&1 &
pids+=("$!")

group=pr_states
groups+=("$group")
(
  setup; change pr '.isDraft = true'; expect "draft blocks" blocked
  setup; change pr '.isCrossRepository = true'; expect "fork blocks" blocked
  setup; change pr '.state = "MERGED"'; expect "closed PR blocks" blocked
  setup; change pr '.mergeStateStatus = "BEHIND"'; expect "behind main blocks" blocked
  setup; change pr '.isDraft = true | .labels = [{name: "needs human"}]'; expect "stale label case blocks" blocked
  grep -q -- '--remove-label needs human' "$CASE/calls" || { echo "FAIL  stale needs human label is kept"; }
) >"$work/$group.log" 2>&1 &
pids+=("$!")

group=signoff_box
groups+=("$group")
(
  setup; change status "$waiting"
  expect "sign-off is offered" human
  check "the box names the commit" yes "$(called "- [ ] $box")"
  setup; change status "$waiting"; change checks '.check_runs[0].conclusion = "failure" | .check_runs += [{name: "app", conclusion: "failure", app: {slug: "github-actions"}}]'
  expect "sign-off with a red gate does not ask for a human yet" blocked
  check "the failed job is named" yes "$(called "failed jobs: app")"
  setup; change status '.statuses[1] |= {context, state: "failure", description: "❌ 1 | 2"}'
  expect "a failed verifier blocks" blocked
  check "a failed verifier gets no box" no "$(called "$box")"
  check "a pipe in a detail is escaped" yes "$(called '❌ 1 \| 2')"
  setup; change status '.statuses[1] |= {context, state: "pending", description: "running"}'
  expect "a running verifier blocks" blocked
  check "a running verifier gets no box" no "$(called "$box")"
) >"$work/$group.log" 2>&1 &
pids+=("$!")

group=comments
groups+=("$group")
(
  setup; change pr '.isDraft = true'
  expect "the status comment is created" blocked
  check "created with POST" yes "$(called "-X POST repos/o/r/issues/1/comments")"
  body=$(sed -n '/body=/,$p' "$CASE/calls" | sed '1s/.*body=//')
  : >"$CASE/calls"
  jq -n --arg body "$body" '[{id: 7, body: $body, user: {login: "github-actions[bot]"}}]' >"$CASE/comments.json"
  expect "an unchanged status comment is left alone" blocked
  check "no comment call" no "$(called "-X ")"
  change comments '.[0].body += " old"'
  expect "a changed status comment is updated" blocked
  check "updated with PATCH" yes "$(called "-X PATCH repos/o/r/issues/comments/7")"
  setup; change pr '.isDraft = true'
  echo '[{"id": 8, "body": "<!-- pr-status -->", "user": {"login": "someone"}}]' >"$CASE/comments.json"
  expect "a look-alike comment is not used" blocked
  check "a new comment is created instead" yes "$(called "-X POST")"
) >"$work/$group.log" 2>&1 &
pids+=("$!")

group=all_prs
groups+=("$group")
(
  setup
  env -u GITHUB_STEP_SUMMARY PATH="$work/bin:$PATH" GITHUB_REPOSITORY=o/r "$here/automerge.sh" >"$CASE/out" 2>&1 || true
  check "without a number it goes through every open PR" yes "$(called "pr merge 1")"
) >"$work/$group.log" 2>&1 &
pids+=("$!")

group=signoff_tick
groups+=("$group")
(
  setup; change status "$waiting"
  signoff "a tick approves the warnings" "$ticked" approved
  check "the verifier status is set on that commit" yes "$(called "statuses/$sha -f state=success -f context=verifier")"
  setup; change status "$waiting"
  signoff "an empty box is refused" "${ticked/\[x\]/[ ]}" refused
  setup; change status "$waiting"; change pr ".headRefOid = \"$(printf 'b%.0s' {1..40})\""
  signoff "a tick for an older commit is refused" "$ticked" refused
  for state in failure success pending; do
    setup; change status ".statuses[1].state = \"$state\""
    signoff "verifier $state without a sign-off request is refused" "$ticked" refused
  done
  setup; change status '.statuses = []'
  signoff "a missing verifier status is refused" "$ticked" refused
) >"$work/$group.log" 2>&1 &
pids+=("$!")

failed=0
for i in "${!groups[@]}"; do
  wait "${pids[$i]}" || { echo "FAIL  group ${groups[$i]}"; failed=1; }
  cat "$work/${groups[$i]}.log"
  if grep -q '^FAIL' "$work/${groups[$i]}.log"; then failed=1; fi
done
exit "$failed"
