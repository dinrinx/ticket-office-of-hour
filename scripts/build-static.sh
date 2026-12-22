#!/bin/sh
set -eu

if [ "$#" -ne 1 ]; then
  printf 'Usage: sh scripts/build-static.sh <new-output-directory>\n' >&2
  exit 2
fi

project=$(CDPATH='' cd -- "$(dirname -- "$0")/.." && pwd)
mkdir -- "$1"
cp -- "$project/index.html" "$1/"
cp -R -- "$project/tender" "$1/"
