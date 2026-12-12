#!/usr/bin/env bash
# Look up every name/type pair in lymefiber.net.zone on two DNS servers
# and print any records whose answers differ.
#
# Usage: dns/compare-dns.sh [server1] [server2]
#   defaults: beau.ns.cloudflare.com ns3.dreamhost.com

set -u

SERVER1=${1:-beau.ns.cloudflare.com}
SERVER2=${2:-ns3.dreamhost.com}
ZONE_FILE="$(dirname "$0")/lymefiber.net.zone"

# Ask one server for one name/type; print the answers sorted, one per line.
# TXT records split into several quoted strings are joined into one value,
# so different chunking of the same text doesn't count as a difference.
lookup() {
  dig +short +norecurse +time=3 +tries=2 "@$1" "$2" "$3" 2>&1 \
    | sed -e 's/" "//g' -e 's/^"//' -e 's/"$//' \
    | LC_ALL=C sort
}

# Unique name/type pairs from the zone file (skip comments, $ directives, blanks).
pairs=$(awk '!/^[;$]/ && NF >= 4 { print $1, $4 }' "$ZONE_FILE" | LC_ALL=C sort -u)

total=0
diffs=0
while read -r name type; do
  total=$((total + 1))
  a=$(lookup "$SERVER1" "$name" "$type")
  b=$(lookup "$SERVER2" "$name" "$type")
  if [[ "$a" != "$b" ]]; then
    diffs=$((diffs + 1))
    echo "=== $name $type"
    echo "  $SERVER1:"
    echo "${a:-(no answer)}" | sed 's/^/    /'
    echo "  $SERVER2:"
    echo "${b:-(no answer)}" | sed 's/^/    /'
    echo
  fi
done <<< "$pairs"

echo "Checked $total name/type pairs: $diffs differ."
[[ $diffs -eq 0 ]]
