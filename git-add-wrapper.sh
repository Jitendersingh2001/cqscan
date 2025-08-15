#!/bin/bash
echo "🔍 Running CQScan on added files..."
command git add "$@"
npx cqscan scan --staged --hook-mode
