#!/usr/bin/env bash
# Look up every name/type pair in lymefiber.net.zone on two DNS servers and
# compare the full records: name, type, TTL, and value. Print any that differ,
# and any that a server doesn't return at all.
#
# Usage: dns/compare-dns.sh [--recursion] [server1] [server2]
#   defaults: beau.ns.cloudflare.com ns3.dreamhost.com, without recursion
#
#   --recursion  Let the servers look answers up elsewhere. Needed for public
#                resolvers such as 8.8.8.8, which otherwise may return SERVFAIL.
#                Their TTLs count down while cached, so expect TTL differences.
#
# Exits 0 if everything matches, 1 if not, 2 for a usage error.

set -u

usage="Usage: $0 [--recursion] [server1] [server2]"
RECURSE=+norecurse
servers=()
for arg in "$@"; do
  case "$arg" in
    --recursion) RECURSE=+recurse ;;
    -*) echo "Unknown option: $arg" >&2; echo "$usage" >&2; exit 2 ;;
    *)  servers+=("$arg") ;;
  esac
done
if [[ ${#servers[@]} -gt 2 ]]; then
  echo "$usage" >&2
  exit 2
fi

SERVER1=${servers[0]:-beau.ns.cloudflare.com}
SERVER2=${servers[1]:-ns3.dreamhost.com}
ZONE_FILE="$(dirname "$0")/lymefiber.net.zone"

# Ask one server for one name/type; print "name type TTL value" lines, sorted.
# If there are no records, print the reason (NXDOMAIN, no response, ...) instead.
# TXT records split into several quoted strings are joined into one value,
# so different chunking of the same text doesn't count as a difference.
lookup() {
  dig +noall +comments +answer "$RECURSE" +time=3 +tries=2 "@$1" "$2" "$3" 2>&1 \
    | awk '
        /^;; ->>HEADER<<-/ { status = $0; sub(/.*status: /, "", status); sub(/,.*/, "", status) }
        /^;/ || NF < 5     { next }
        {
          name = tolower($1); ttl = $2; type = $4
          value = $0
          sub(/^[^ \t]+[ \t]+[^ \t]+[ \t]+[^ \t]+[ \t]+[^ \t]+[ \t]+/, "", value)
          if (type == "TXT") gsub(/" "/, "", value)
          print name, type, "TTL=" ttl, value
          found = 1
        }
        END { if (!found) print "(no records: " (status ? status : "no response") ")" }
      ' \
    | LC_ALL=C sort
}

# Unique name/type pairs from the zone file (skip comments, $ directives, blanks).
pairs=$(awk '!/^[;$]/ && NF >= 5 { print $1, $4 }' "$ZONE_FILE" | LC_ALL=C sort -u)
if [[ -z "$pairs" ]]; then
  echo "No records found in $ZONE_FILE" >&2
  exit 1
fi

total=0
problems=0
while read -r name type; do
  total=$((total + 1))
  a=$(lookup "$SERVER1" "$name" "$type")
  b=$(lookup "$SERVER2" "$name" "$type")
  if [[ "$a" != "$b" || "$a" == "(no records"* ]]; then
    problems=$((problems + 1))
    echo "=== $name $type"
    echo "  $SERVER1:"
    echo "$a" | sed 's/^/    /'
    echo "  $SERVER2:"
    echo "$b" | sed 's/^/    /'
    echo
  fi
done <<< "$pairs"

echo "Checked $total name/type pairs (name, type, TTL, value): $problems differ or are missing."
[[ $problems -eq 0 ]]
