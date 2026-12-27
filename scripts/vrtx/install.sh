#!/bin/bash
# Mac side of Godrank -> VRTX: runs pull.sh every minute.   install.sh   |   install.sh remove
set -e; HERE="$(cd "$(dirname "$0")"; pwd)"; BIN="$HOME/Library/Application Support/VRTX/godrank-pull.sh"; ID=com.godrank.vrtx-pull; PLIST="$HOME/Library/LaunchAgents/$ID.plist"
launchctl bootout "gui/$UID/$ID" 2>/dev/null || true
if [ "$1" = remove ]; then rm -f "$PLIST" "$BIN"; echo "Removed. Workouts already in VRTX stay."; exit; fi
mkdir -p "$HOME/Library/LaunchAgents"; cp "$HERE/pull.sh" "$BIN"; chmod 755 "$BIN"
cat > "$PLIST" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>Label</key><string>$ID</string><key>ProgramArguments</key><array><string>/bin/bash</string><string>$BIN</string></array>
<key>StartInterval</key><integer>60</integer><key>RunAtLoad</key><true/><key>ProcessType</key><string>Background</string></dict></plist>
P
plutil -lint -s "$PLIST"; launchctl bootstrap "gui/$UID" "$PLIST"; echo "Running. New workouts reach VRTX within about two minutes."
