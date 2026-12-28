#!/usr/bin/env bash
set -euo pipefail

export PGCONNECT_TIMEOUT=10
export PGOPTIONS='-c client_min_messages=warning -c statement_timeout=30s'
db=postgresql://postgres:postgres@127.0.0.1:55322/postgres
cases="${1:-$(dirname "$0")/races}"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

cat >"$tmp/barrier.psql" <<'SQL'
begin;
select nextval('public.race_barrier');
do $$
begin
  for i in 1..200 loop
    if (select last_value from public.race_barrier) = 2 then return; end if;
    perform pg_sleep(0.05);
  end loop;
  raise exception 'race_barrier_timeout';
end $$;
SQL

sql() { psql "$db" -X -q -v ON_ERROR_STOP=1 "$@"; }

session() {
  sql -f "$tmp/barrier.psql" -f "$1" -c 'select pg_sleep(1)' -c commit >/dev/null 2>"$2"
}

race() {
  local dir="$1" a=0 b=0 pid_a pid_b loser=a s
  for s in a b; do
    grep -qs '[^[:space:]]' "$dir/$s.expect" || { echo "missing expected error: $dir/$s.expect"; return 1; }
  done
  sql -c 'drop sequence if exists public.race_barrier' -c 'create sequence public.race_barrier' || return 1
  session "$dir/a.psql" "$tmp/a.err" &
  pid_a=$!
  session "$dir/b.psql" "$tmp/b.err" &
  pid_b=$!
  wait "$pid_a" || a=$?
  wait "$pid_b" || b=$?
  sql -c 'drop sequence public.race_barrier' || return 1
  if ((a == 0 && b == 0)); then
    echo "both sessions succeeded"
    return 1
  fi
  if ((a != 0 && b != 0)); then
    echo "both sessions failed"
    cat "$tmp/a.err" "$tmp/b.err"
    return 1
  fi
  if ((a == 0)); then loser=b; fi
  if [[ "$(sed -n 's/^.*ERROR: *//p' "$tmp/$loser.err")" != *"$(<"$dir/$loser.expect")"* ]]; then
    echo "session $loser failed with an unexpected error"
    cat "$tmp/$loser.err"
    return 1
  fi
}

status=0
found=0
for dir in "$cases"/*/; do
  [ -d "$dir" ] || continue
  dir=${dir%/}
  found=1
  result=ok
  if ! { sql -1 -f "$dir/setup.psql" >/dev/null && race "$dir"; }; then result='not ok'; fi
  if ! sql -1 -f "$dir/cleanup.psql" >/dev/null; then
    echo "cleanup failed: ${dir##*/}"
    result='not ok'
  fi
  echo "$result ${dir##*/}"
  if [ "$result" != ok ]; then status=1; fi
done

if ((!found)); then
  echo "no race cases in $cases" >&2
  exit 1
fi
exit "$status"
