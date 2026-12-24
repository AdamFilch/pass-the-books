#!/usr/bin/env bash
set -euo pipefail

pr="$1"
repo="$GITHUB_REPOSITORY"
here="$(dirname "$0")"
sensitive='^(\.github/|supabase/|\.gitleaks|\.claude/settings[^/]*\.json$|\.claude/hooks/)'

report() {
  echo "$1"
  [ -z "${GITHUB_STEP_SUMMARY:-}" ] || echo "$1" >>"$GITHUB_STEP_SUMMARY"
}
stop() {
  report "not merging #$pr: $1"
  if [ "$(field 'any(.labels[]; .name == "needs human")')" = true ]; then
    gh pr edit "$pr" -R "$repo" --remove-label "needs human"
  fi
  exit 0
}
needs_human() {
  report "not merging #$pr, needs human: $1"
  gh pr edit "$pr" -R "$repo" --add-label "needs human"
  exit 0
}

pr_json=$(gh pr view "$pr" -R "$repo" --json state,isDraft,isCrossRepository,labels,headRefOid,mergeStateStatus,changedFiles)
field() { jq -r "$1" <<<"$pr_json"; }

[ "$(field .state)" = OPEN ] || stop "not open"
[ "$(field .isDraft)" = false ] || stop "draft"
[ "$(field .isCrossRepository)" = false ] || stop "from a fork"
sha=$(field .headRefOid)
[[ "$sha" =~ ^[0-9a-f]{40}$ ]] || stop "bad head SHA"

gate=$(gh api "repos/$repo/commits/$sha/check-runs?check_name=gate" |
  jq -r '[.check_runs[] | select(.app.slug == "github-actions")] | sort_by(.started_at) | last | .conclusion // "missing"')
[ "$gate" = success ] || stop "gate is $gate on $sha"

files_json=$(gh api --paginate "repos/$repo/pulls/$pr/files" | jq -s 'add')
[ "$(jq length <<<"$files_json")" = "$(field .changedFiles)" ] || stop "incomplete file list"
files=$(jq -r '.[] | .filename, (.previous_filename // empty)' <<<"$files_json")

docs_only=false
if "$here/docs-only.sh" <<<"$files"; then docs_only=true; fi

statuses=$(gh api "repos/$repo/commits/$sha/status")
for ctx in code-review verifier; do
  status=$(jq -c --arg c "$ctx" '[.statuses[] | select(.context == $c)][0] // {state: "missing"}' <<<"$statuses")
  state=$(jq -r .state <<<"$status")
  if [ "$docs_only" = true ] && [ "$state" = missing ]; then continue; fi
  if [ "$ctx/$state" = verifier/pending ] && [[ "$(jq -r .description <<<"$status")" == *"needs sign-off"* ]]; then
    needs_human "verifier is waiting for sign-off"
  fi
  [ "$state" = success ] || stop "$ctx is $state on $sha"
done

merge_state=$(field .mergeStateStatus)
case "$merge_state" in
  BEHIND | DIRTY) stop "branch is $merge_state" ;;
esac

risky=$(grep -m 1 -E "$sensitive" <<<"$files" || true)
[ -z "$risky" ] || needs_human "sensitive file $risky"

gh pr merge "$pr" -R "$repo" --merge --match-head-commit "$sha"
report "merged #$pr at $sha"
