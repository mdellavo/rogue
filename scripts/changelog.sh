#!/usr/bin/env bash
# Regenerates CHANGELOG.md from git history, grouped by commit date (UTC).
# Usage: scripts/changelog.sh > CHANGELOG.md
set -euo pipefail
echo "# Changelog"
echo
echo "Changes by date, generated from the git history by \`scripts/changelog.sh\`."
TZ=UTC git log --no-merges --date=short-local --format='%ad%x09%h%x09%s' \
  | awk -F'\t' '$3 ~ /^Update CHANGELOG\.md/ { next }
                $1 != d { d = $1; printf "\n## %s\n\n", d }
                { print "- " $3 " (" $2 ")" }'
