import { execSync } from 'node:child_process';
import { relative } from 'node:path';
import { CommitAction, LogLevel } from './.husky/utils/lint-fix.constants.mjs';

// Adjustable settings for controlling lint autofix behavior.
// Hover keys and enum-like constants for descriptions.
/** @type {import('./.husky/utils/lint-fix.constants.mjs').LintConfig} */
const config = {
  enabled: true,
  onPartiallyStaged: { commitAction: CommitAction.Allow, logLevel: LogLevel.Warning },
  onLintError: { commitAction: CommitAction.Allow, logLevel: LogLevel.Error },
};

const AUTOFIX = { on: ['1', 'true', 'on', 'yes'], off: ['0', 'false', 'off', 'no'] };

// LINT_AUTOFIX lets someone turn this off on their machine without dirtying the config file.
const autofixEnabled = () => {
  const raw = process.env['LINT_AUTOFIX'];
  if (raw === undefined) return config.enabled;

  const value = raw.trim().toLowerCase();
  if (AUTOFIX.on.includes(value)) return true;
  if (AUTOFIX.off.includes(value)) return false;
  throw new Error(`Unknown LINT_AUTOFIX value: ${raw}`);
};

// Gather partially staged files, which get skipped rather than autofixed.
const partial = new Set(
  execSync('git diff --name-only', { encoding: 'utf8' }).split('\n').filter(Boolean),
);

export default {
  '*.{ts,tsx,js,jsx,mjs}': (files) => {
    if (!autofixEnabled()) return [];

    const rel = files.map((file) => relative(process.cwd(), file));
    process.env['LINT_CONFIG'] = JSON.stringify(config);
    process.env['LINT_FILES'] = rel.filter((file) => !partial.has(file)).join(',');
    process.env['LINT_SKIPPED'] = rel.filter((file) => partial.has(file)).join(',');
    return ['node .husky/utils/lint-fix.mjs'];
  },
};
