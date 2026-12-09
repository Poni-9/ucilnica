#!/bin/bash
# Izriše po vrsti vse naštete reele in jih objavi v ../../video
cd "$(dirname "$0")"
for id in "$@"; do echo "== $id $(date +%H:%M)"; python3 render.py "$id" 2>&1 | tail -2; python3 objavi.py; done
echo KONEC
