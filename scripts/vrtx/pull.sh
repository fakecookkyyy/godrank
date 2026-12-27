#!/bin/bash
# Copies finished Godrank workouts from your private repo to VRTX. Runs every minute (install.sh); VRTX adds the ones it doesn't have.
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"; DIR="${GODRANK_DIR:-$HOME/Library/Application Support/VRTX/workouts}"; T=$(mktemp) || exit 1; trap 'rm -f "$T"' EXIT
${GODRANK_GET:-gh api repos/fakecookkyyy/godrank-vrtx/contents/workouts.json -H "Accept: application/vnd.github.raw+json"} > "$T" 2>/dev/null || exit 0   # offline or nothing sent yet
[ "$(head -c 6 "$T")" = '{"v":1' ] && [ "$(wc -c < "$T")" -lt 200000 ] && plutil -convert xml1 -o /dev/null "$T" 2>/dev/null || exit 0                    # not a workout list: leave everything as it is
mkdir -p "$DIR"; cmp -s "$T" "$DIR/godrank-phone.json" || { cp "$T" "$DIR/.godrank-phone.tmp" && mv "$DIR/.godrank-phone.tmp" "$DIR/godrank-phone.json"; }
