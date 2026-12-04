#!/usr/bin/env bash
# One-time, per clone (srs#243): tell git how to display SRS records.
# `.gitattributes` is committed; the `[diff]` driver is local config and
# cannot be, so a fresh clone must run this once.
set -euo pipefail
root=$(git rev-parse --show-toplevel)
git -C "$root" config diff.srsrecord.textconv "node $root/scripts/record-textconv.mjs"
git -C "$root" config diff.srsrecord.cachetextconv true
echo "srsrecord textconv installed for $root"
