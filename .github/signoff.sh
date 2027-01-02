#!/usr/bin/env bash
set -euo pipefail

repo="$GITHUB_REPOSITORY"
sha=$(sed -nE 's/^- \[x\] <!-- signoff sha=([0-9a-f]{40}) -->.*/\1/p' <<<"$BODY")
[[ "$sha" =~ ^[0-9a-f]{40}$ ]] || { echo "::error::No ticked sign-off box with a commit"; exit 1; }

head=$(gh api "repos/$repo/pulls/$PR" | jq -r .head.sha)
if [ "$head" != "$sha" ]; then
  echo "::error::The box was ticked for $sha, but the PR is now at $head"
  exit 1
fi

waiting=$(gh api "repos/$repo/commits/$sha/status" |
  jq '[.statuses[] | select(.context == "verifier")][0] | .state == "pending" and ((.description // "") | contains("needs sign-off"))')
if [ "$waiting" != true ]; then
  echo "::error::The verifier is not waiting for a sign-off on $sha"
  exit 1
fi

gh api "repos/$repo/statuses/$sha" -f state=success -f context=verifier \
  -f description="Warnings approved by $GITHUB_ACTOR" \
  -f target_url="$GITHUB_SERVER_URL/$repo/actions/runs/$GITHUB_RUN_ID" >/dev/null
echo "Approved the verifier warnings on $sha"
