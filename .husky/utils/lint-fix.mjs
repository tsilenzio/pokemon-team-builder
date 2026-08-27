import { ESLint } from 'eslint';
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { relative } from 'node:path';
import { CommitAction, LogLevel } from './lint-fix.constants.mjs';

const DIM = '\u001b[2m';
const RESET = '\u001b[0m';
const LABEL = '⚠ ';
const INDENT = ' '.repeat(LABEL.length);

const LOGGERS = {
  [LogLevel.None]: () => undefined,
  [LogLevel.Debug]: console.debug,
  [LogLevel.Info]: console.info,
  [LogLevel.Warning]: console.warn,
  [LogLevel.Error]: console.error,
};

const COLORS = {
  [LogLevel.Debug]: DIM,
  [LogLevel.Info]: '\u001b[1;36m',
  [LogLevel.Warning]: '\u001b[1;33m',
  [LogLevel.Error]: '\u001b[1;31m',
};

const report = ({ commitAction, logLevel }, title, files) => {
  if (!Object.values(CommitAction).includes(commitAction)) {
    throw new Error(`Unknown commitAction: ${commitAction}`);
  }
  if (!Object.values(LogLevel).includes(logLevel)) {
    throw new Error(`Unknown logLevel: ${logLevel}`);
  }
  if (files.length === 0) return false;

  const log = LOGGERS[logLevel];
  log(`${COLORS[logLevel] ?? ''}${LABEL}${logLevel}: ${title}${RESET}`);
  files.forEach((file) => log(`${DIM}${INDENT}${file}${RESET}`));
  log('');

  return commitAction === CommitAction.Block;
};

const config = JSON.parse(process.env['LINT_CONFIG'] ?? '{}');
const list = (name) => (process.env[name] ?? '').split(',').filter(Boolean);
const files = list('LINT_FILES');

const eslint = new ESLint({ fix: true, warnIgnored: false });
const results = files.length > 0 ? await eslint.lintFiles(files) : [];
await ESLint.outputFixes(results);

const blocked = [
  report(config.onPartiallyStaged, 'Skipping partially staged files', list('LINT_SKIPPED')),
  report(
    config.onLintError,
    'Fixed what it could, still failing lint',
    results.filter((r) => r.errorCount > 0).map((r) => relative(process.cwd(), r.filePath)),
  ),
].some(Boolean);

// Blocking goes through a file, not an exit code: lint-staged reverts the whole run
// when a task fails, which would undo the fixes it just staged.
if (blocked) {
  writeFileSync(`${execSync('git rev-parse --git-dir', { encoding: 'utf8' }).trim()}/lint-blocked`, '');
}
