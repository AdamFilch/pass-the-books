#!/usr/bin/env bash
set -euo pipefail

files=$(cat)
[ -n "$files" ] || exit 1
if grep -qvE '^(README\.md$|docs/|\.claude/(context|prds)/)' <<<"$files"; then exit 1; fi
