// PreToolUse hook (Bash): enforce the mechanical commit and PR rules (ADR 0012, ADR 0013).
// Exit code 2 denies the call and returns stderr to the model, naming the rule.
// Rules that need judgement (commit only when asked, small thematic commits) stay prose.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Global git options before the subcommand. `-C <path>` and other flags are disjoint
// alternatives (a flag may not be a bare -C/-c), so the repetition cannot backtrack exponentially.
const GIT_OPTIONS = String.raw`(?:\s+-[Cc]\s+\S+|\s+--?(?![Cc](?:\s|$))\S+)*`;
const GIT_COMMIT = new RegExp(String.raw`\bgit${GIT_OPTIONS}\s+commit\b`);
const GIT_ADD = new RegExp(String.raw`\bgit${GIT_OPTIONS}\s+add\b[^\n;&|]*`);
const PR_CREATE = /\bgh\s+pr\s+create\b/;
const PR_WRITE = /\bgh\s+pr\s+(?:create|edit)\b/;
const PR_MERGE = /\bgh\s+pr\s+merge\b/;

const TRAILER =
    /^\s*(?:Co-Authored-By|Claude-Session|Signed-off-by|Reviewed-by|Acked-by|Tested-by|Reported-by|Helped-by|Suggested-by):/im;
const CONVENTIONAL_PREFIX =
    /(?:^|["'\n])\s*(?:feat|fix|chore|docs|style|refactor|perf|test|build|ci|revert)(?:\([^)\n]*\))?!?:\s/m;
const ATTRIBUTION = /Generated with|claude\.ai\/code\/session|🤖/i;

/** Rules that apply to the text of a commit message and of a PR body alike. */
const attributionViolations = command => {
    const found = [];
    if (TRAILER.test(command))
        found.push('no git trailers (Co-Authored-By, Claude-Session, Signed-off-by, ...), ADR 0012');
    if (ATTRIBUTION.test(command)) found.push('no "Generated with" footer and no session links, ADR 0012');
    return found;
};

const commitViolations = command => {
    const found = attributionViolations(command);
    if (/--trailer\b|(?:\s-[a-zA-Z]*s\b|--signoff)/.test(command)) found.push('no --trailer / --signoff, ADR 0012');
    if (CONVENTIONAL_PREFIX.test(command))
        found.push('no conventional-commit prefix (feat:, fix:, build:, ...), ADR 0012');
    if (/--no-gpg-sign|--no-verify/.test(command)) found.push('do not skip signing or verification, commit skill');
    return found;
};

const addViolations = command => {
    const add = GIT_ADD.exec(command)?.[0] ?? '';
    return /\s(?:-f|--force)\b/.test(add)
        ? ['no git add -f (UPPERCASE.md and docs/plan stay uncommitted), ADR 0013']
        : [];
};

const prViolations = command => {
    const found = attributionViolations(command);
    if (PR_CREATE.test(command) && !/--base[=\s]+main\b/.test(command))
        found.push('gh pr create needs an explicit --base main, pr skill');
    return found;
};

/** Returns the rules the shell command violates; empty when it is fine. */
export const check = command => {
    const found = [];
    if (GIT_COMMIT.test(command)) found.push(...commitViolations(command));
    if (GIT_ADD.test(command)) found.push(...addViolations(command));
    if (PR_WRITE.test(command)) found.push(...prViolations(command));
    if (PR_MERGE.test(command)) found.push('never merge a PR, the user squash-merges in the PR, ADR 0028');
    return found;
};

const main = () => {
    const input = JSON.parse(readFileSync(0, 'utf8'));
    const violations = check(input.tool_input?.command ?? '');
    if (violations.length === 0) return;
    process.stderr.write(`Blocked by repo rules:\n${violations.map(rule => `- ${rule}`).join('\n')}\n`);
    process.exit(2);
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
