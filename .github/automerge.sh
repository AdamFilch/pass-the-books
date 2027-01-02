#!/usr/bin/env bash
set -euo pipefail

repo="$GITHUB_REPOSITORY"
here="$(dirname "$0")"
sensitive='^(\.github/|supabase/|\.gitleaks|\.claude/settings[^/]*\.json$|\.claude/hooks/)'
marker='<!-- pr-status -->'

if [ $# = 0 ]; then
  failed=0
  again=true
  while [ "$again" = true ]; do
    again=false
    prs=$(gh pr list -R "$repo" --state open --limit 200 --json number | jq -r '.[].number')
    for pr in $prs; do
      out=$("$0" "$pr") || failed=1
      echo "$out"
      if grep -q '^merged #' <<<"$out"; then again=true; fi
    done
  done
  exit "$failed"
fi

pr="$1"
report() {
  echo "$1"
  [ -z "${GITHUB_STEP_SUMMARY:-}" ] || echo "$1" >>"$GITHUB_STEP_SUMMARY"
}
skip() {
  report "not merging #$pr: $1"
  exit 0
}
field() { jq -r "$1" <<<"$pr_json"; }

for attempt in 1 2 3 4; do
  pr_json=$(gh pr view "$pr" -R "$repo" --json state,isDraft,isCrossRepository,labels,headRefOid,mergeStateStatus,changedFiles)
  [ "$(field .state)" = OPEN ] || skip "not open"
  [ "$(field .isCrossRepository)" = false ] || skip "from a fork"
  [ "$(field .mergeStateStatus)" = UNKNOWN ] || break
  [ "$attempt" = 4 ] || sleep "${RETRY_DELAY:-3}"
done
sha=$(field .headRefOid)
[[ "$sha" =~ ^[0-9a-f]{40}$ ]] || skip "bad head SHA"

rows='[]'
row() {
  rows=$(jq --arg check "$1" --arg owner "$2" --arg detail "$3" '. + [{$check, $owner, $detail}]' <<<"$rows")
}

runs=$(gh api "repos/$repo/commits/$sha/check-runs?per_page=100" | jq '[.check_runs[] | select(.app.slug == "github-actions")]')
gate=$(jq -r '[.[] | select(.name == "gate")] | sort_by(.started_at) | last | if . == null then "missing" else .conclusion // "running" end' <<<"$runs")
failed_jobs=$(jq -r '[.[] | select(.name != "gate" and (.conclusion | IN("failure", "cancelled", "timed_out"))) | .name] | unique | join(", ")' <<<"$runs")
case "$gate" in
  success) row CI "" "gate is green" ;;
  missing | running) row CI GitHub "gate has not finished on this commit" ;;
  *) row CI developer "gate is $gate${failed_jobs:+, failed jobs: $failed_jobs}" ;;
esac

files_json=$(gh api --paginate "repos/$repo/pulls/$pr/files" | jq -s 'add')
files=$(jq -r '.[] | .filename, (.previous_filename // empty)' <<<"$files_json")
if [ "$(jq length <<<"$files_json")" != "$(field .changedFiles)" ]; then
  row "Changed files" GitHub "GitHub returned an incomplete file list"
fi
docs_only=false
if "$here/docs-only.sh" <<<"$files"; then docs_only=true; fi

statuses=$(gh api "repos/$repo/commits/$sha/status")
signoff=false
for ctx in code-review verifier; do
  name="Code review"
  [ "$ctx" = code-review ] || name=Verifier
  status=$(jq -c --arg c "$ctx" '[.statuses[] | select(.context == $c)][0] // {state: "missing"}' <<<"$statuses")
  state=$(jq -r .state <<<"$status")
  detail=$(jq -r '.description // .state' <<<"$status")
  case "$state" in
    success) row "$name" "" "$detail" ;;
    missing)
      if [ "$docs_only" = true ]; then
        row "$name" "" "not needed: only docs changed"
      else
        row "$name" "$ctx" "no result on this commit, and older results don't count"
      fi
      ;;
    pending)
      if [ "$ctx" = verifier ] && [[ "$detail" == *"needs sign-off"* ]]; then
        signoff=true
        row "$name" Adam "$detail"
      else
        row "$name" "$ctx" "$detail"
      fi
      ;;
    *) row "$name" developer "$detail" ;;
  esac
done

database='^supabase/(migrations|tests)/'
others=$(grep -vE "$database" <<<"$files" || true)
risky=$(grep -m 1 -E "$sensitive" <<<"$others" || true)
if [ -n "$risky" ]; then
  row "Sensitive files" Adam "merge by hand: $risky"
else
  row "Sensitive files" "" "none changed"
fi
if grep -qE "$database" <<<"$files"; then
  unsafe=$("$here/safe-migration.py" "$repo" "$sha" member_contacts --closed-by-default <<<"$files_json")
  if [ -n "$unsafe" ]; then
    more=$(($(wc -l <<<"$unsafe") - 1))
    [ "$more" = 0 ] && more="" || more=" (and $more more)"
    row "Database changes" Adam "merge by hand: $(head -n 1 <<<"$unsafe")$more"
  else
    row "Database changes" "" "only additions, with tests"
  fi
fi

case "$(field .mergeStateStatus)" in
  BEHIND) row "Up to date" developer "behind main: update the branch, then run the agents again" ;;
  DIRTY) row "Up to date" developer "conflicts with main" ;;
  *) row "Up to date" "" "nothing to bring in from main" ;;
esac
[ "$(field .isDraft)" = false ] || row Draft author "mark it ready for review"

body=$(jq -r --arg marker "$marker" --arg sha "$sha" --argjson signoff "$signoff" '
  def cell: gsub("\\|"; "\\|") | gsub("[\r\n]+"; " ");
  ([.[].owner | select(. != "")] | unique) as $owners
  | [$marker, "## Merge status", "",
     (if $owners == [] then "**Waiting for:** nothing, it merges by itself" else "**Waiting for:** " + ($owners | join(", ")) end), ""]
  + (if $signoff then
       ["- [ ] <!-- signoff sha=\($sha) --> **Approve the verifier warnings.** Check the ⚠️ rows in the verifier comment first. If nothing else is missing, ticking this merges the PR.", ""]
     else [] end)
  + ["| | Check | Who acts | Detail |", "|---|---|---|---|"]
  + [.[] | "| \(if .owner == "" then "✅" elif .owner == "Adam" then "👤" elif .owner == "GitHub" then "⏳" else "❌" end) | \(.check) | \(.owner) | \(.detail | cell) |"]
  + ["", "For commit `\($sha[0:7])`."]
  | join("\n")' <<<"$rows")

comment=$(gh api --paginate "repos/$repo/issues/$pr/comments" |
  jq -sc --arg m "$marker" '[add[]? | select(.user.login == "github-actions[bot]" and (.body | startswith($m)))][0] // empty')
if [ -z "$comment" ]; then
  gh api -X POST "repos/$repo/issues/$pr/comments" -f body="$body" >/dev/null
elif [ "$(jq -r .body <<<"$comment")" != "$body" ]; then
  gh api -X PATCH "repos/$repo/issues/comments/$(jq -r .id <<<"$comment")" -f body="$body" >/dev/null
fi

blockers=$(jq -r '[.[] | select(.owner != "") | "\(.check): \(.detail)"] | join("; ")' <<<"$rows")
only_adam=$(jq 'map(.owner) - [""] | unique == ["Adam"]' <<<"$rows")
labelled=$(field 'any(.labels[]; .name == "needs human")')
if [ "$only_adam" = true ] && [ "$labelled" = false ]; then
  gh pr edit "$pr" -R "$repo" --add-label "needs human" >/dev/null
elif [ "$only_adam" = false ] && [ "$labelled" = true ]; then
  gh pr edit "$pr" -R "$repo" --remove-label "needs human" >/dev/null
fi
[ -z "$blockers" ] || skip "$blockers"

gh pr merge "$pr" -R "$repo" --merge --match-head-commit "$sha"
report "merged #$pr at $sha"
