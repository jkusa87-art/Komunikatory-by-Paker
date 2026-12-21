#!/bin/sh
# Buduje program i instalator Windows (Linux: potrzebny makensis).
set -e; cd "$(dirname "$0")"; V=$(node -p "require('./package.json').version"); node --test test/logic.test.js >/dev/null;
node pack.js
cd installer && makensis -V2 -DVERSION=$V -DSRCDIR=../dist/win-unpacked komunikatory.nsi && cd ../dist && sha256sum Komunikatory-Windows.exe > SHA256SUMS.txt && ls -lh Komunikatory-Windows.exe
