#!/bin/bash
cd "$(dirname "$0")"
while ! grep -q KONEC out/vrsta2.log 2>/dev/null; do sleep 20; done
obj() { cd /home/claude/ucilnica && git add -A video reeli && git commit -q -m "Reeli MAT III: $1

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01ENcHQ8byLJAZkUGtui9xAf" && git -c push.negotiate=true push -q origin main 2>&1 | tail -1; cd reeli/video3d; }
obj "gradient, divergenca in rotor, delo, potencial, pretok, Stokes"
for id in mat12-green mat06-jacobi mat07-trojni mat01-krivulje mat13-kompleksna mat18-residui; do echo "== $id $(date +%H:%M)"; python3 render.py "$id" 2>&1 | tail -2; python3 objavi.py; obj "$id"; done
echo KONEC3
