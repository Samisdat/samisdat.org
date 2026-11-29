import assert from 'node:assert/strict';
import { test } from 'node:test';

import { check } from './guard-git-commands.mjs';

const allowed = [
    'git commit -m "panorama: repository-feld für provenance fixen"',
    'git -C /tmp/x commit -m "node version aus .nvmrc lesen"',
    "git commit -F - <<'EOF'\nUpdate Storybook to 10.6.9\n\nBody text.\nEOF",
    'git add packages/storybook/package.json',
    'gh pr create --base main --title "Update Storybook" --body "What and why"',
    'git log --oneline -5',
    'git status --short',
    'rg "fix: " src',
];

const denied = [
    ['git commit -m "x\n\nCo-Authored-By: Claude <noreply@anthropic.com>"', 'trailers'],
    ['git commit -m "x\n\nClaude-Session: https://claude.ai/code/session_1"', 'trailers'],
    ['git commit --signoff -m "x"', 'signoff'],
    ['git commit -s -m "x"', 'signoff'],
    ['git commit -m "fix(panorama): add tokens"', 'conventional'],
    ['git commit -m "build: add script"', 'conventional'],
    ["git commit -F - <<'EOF'\nci: bump action\nEOF", 'conventional'],
    ['git commit --no-gpg-sign -m "x"', 'signing'],
    ['git add -f docs/plan/STATUS.md', 'add -f'],
    ['git add --force NOTES.md', 'add -f'],
    ['gh pr create --title t --body b', '--base main'],
    ['gh pr create --base main --title t --body "x\n🤖 Generated with Claude Code"', 'footer'],
    ['gh pr edit 12 --body "see https://claude.ai/code/session_1"', 'session link'],
    ['gh pr merge 12 --squash', 'merge'],
];

for (const command of allowed) {
    test(`allows: ${command.split('\n')[0]}`, () => assert.deepEqual(check(command), []));
}

for (const [command, rule] of denied) {
    test(`denies (${rule}): ${command.split('\n')[0]}`, () => assert.notDeepEqual(check(command), []));
}
