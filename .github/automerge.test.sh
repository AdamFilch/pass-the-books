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
  *)
    case "$*" in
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
fails=0

setup() {
  export CASE="$work/case"
  rm -rf "$CASE"
  mkdir "$CASE"
  : >"$CASE/calls"
  jq -n --arg sha "$sha" '{state: "OPEN", isDraft: false, isCrossRepository: false, labels: [], headRefOid: $sha, mergeStateStatus: "CLEAN", changedFiles: 1}' >"$CASE/pr.json"
  echo '{"check_runs": [{"conclusion": "success", "started_at": "2026-01-01T00:00:00Z", "app": {"slug": "github-actions"}}]}' >"$CASE/checks.json"
  echo '[{"filename": "src/app/index.tsx"}]' >"$CASE/files.json"
  echo '{"statuses": [{"context": "code-review", "state": "success"}, {"context": "verifier", "state": "success"}]}' >"$CASE/status.json"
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
  if [ "$got" = "$2" ]; then
    echo "ok    $1"
  else
    echo "FAIL  $1: want $2, got $got: $(cat "$CASE/out")"
    fails=1
  fi
}

setup
expect "all green merges" merged
grep -q -- "--match-head-commit $sha" "$CASE/calls" || { echo "FAIL  merge is not pinned to the checked SHA"; fails=1; }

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

for conclusion in '"failure"' '"cancelled"' null; do
  setup; change checks ".check_runs[0].conclusion = $conclusion"
  expect "gate $conclusion blocks" blocked
done
setup; change checks '.check_runs = []'
expect "gate missing blocks" blocked
setup; change checks '.check_runs += [{conclusion: "failure", started_at: "2026-01-02T00:00:00Z", app: {slug: "github-actions"}}]'
expect "newest gate run wins" blocked
setup; change checks '.check_runs[0].app.slug = "other-app"'
expect "gate from another app blocks" blocked

for path in README.md docs/a.md .claude/context/a.md .claude/prds/1-a.prd.md; do
  setup; change status '.statuses = []'; change files ".[0].filename = \"$path\""
  expect "docs-only $path merges without reviews" merged
done
for path in CLAUDE.md .claude/agents/a.md src/README.md docs.ts; do
  setup; change status '.statuses = []'; change files ".[0].filename = \"$path\""
  expect "$path is not docs-only" blocked
done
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

for path in .github/workflows/ci.yml supabase/migrations/1.sql .gitleaks.toml .gitleaksignore .claude/settings.json .claude/hooks/a.sh; do
  setup; change files ".[0].filename = \"$path\""
  expect "$path needs a human" human
done
setup; change files '.[0] = {filename: "src/a.sh", previous_filename: ".github/automerge.sh"}'
expect "sensitive file renamed away needs a human" human

setup; change pr '.isDraft = true'; expect "draft blocks" blocked
setup; change pr '.isCrossRepository = true'; expect "fork blocks" blocked
setup; change pr '.state = "MERGED"'; expect "closed PR blocks" blocked
setup; change pr '.mergeStateStatus = "BEHIND"'; expect "behind main blocks" blocked
setup; change pr '.isDraft = true | .labels = [{name: "needs human"}]'; expect "stale label case blocks" blocked
grep -q -- '--remove-label needs human' "$CASE/calls" || { echo "FAIL  stale needs human label is kept"; fails=1; }

exit $fails
