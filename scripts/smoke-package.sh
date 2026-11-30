#!/usr/bin/env bash
set -euo pipefail

# Test the packed artifact from a separate consumer, including npm dependency resolution.
package_root="$(cd "$(dirname "$0")/.." && pwd)"
tmp_dir="$(mktemp -d)"
trap 'rm -rf "$tmp_dir"' EXIT

cd "$package_root"
npm pack --ignore-scripts --pack-destination "$tmp_dir" --json > "$tmp_dir/pack.json"
archive="$(node -e 'const p = require(process.argv[1]); process.stdout.write(p[0].filename)' "$tmp_dir/pack.json")"
cd "$tmp_dir"
npm install --ignore-scripts --no-audit --no-fund --no-save "./$archive" 'react@^19' 'react-dom@^19'
cat > smoke.mjs <<'JS'
import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = await import("@anter-ai/ai-chat-sdk");
const headless = await import("@anter-ai/ai-chat-sdk/headless");
const ui = await import("@anter-ai/ai-chat-sdk/ui");
await import("@anter-ai/ai-chat-sdk/types");
assert.equal(typeof root.ChatProvider, "function");
assert.equal(typeof headless.useChat, "function");
assert.equal(typeof ui.ChatShell, "function");
for (const style of ["styles.css", "styles-no-base.css"]) {
  await access(fileURLToPath(import.meta.resolve(`@anter-ai/ai-chat-sdk/${style}`)));
}
console.log("Packed SDK consumer imports and CSS exports verified.");
JS
node smoke.mjs
