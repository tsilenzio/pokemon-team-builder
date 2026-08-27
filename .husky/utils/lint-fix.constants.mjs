/** Whether a rule stops the commit when it fires. */
export const CommitAction = { Block: 'block', Allow: 'allow' };

/** How loudly a rule reports, from silent through error. */
export const LogLevel = {
  None: 'none',
  Debug: 'debug',
  Info: 'info',
  Warning: 'warning',
  Error: 'error',
};

/** @typedef {(typeof CommitAction)[keyof typeof CommitAction]} CommitActionValue */
/** @typedef {(typeof LogLevel)[keyof typeof LogLevel]} LogLevelValue */

/**
 * @typedef {object} LintRule
 * @property {CommitActionValue} commitAction Whether this trigger stops the commit. CI
 *   enforces either way, so `Allow` means the problem is reported and the commit goes
 *   through, `Block` means it's reported and the commit stops.
 * @property {LogLevelValue} logLevel Sets the logging level when encountering
 *   non-optimal outcomes, with `LogLevel.None` for silence through `LogLevel.Error`.
 */

/**
 * @typedef {object} LintConfig
 * @property {boolean} enabled Automatic lint fixing on commit. False turns the whole
 *   thing off without uninstalling husky or editing the hook. Overridden by the
 *   `LINT_AUTOFIX` environment variable, which takes `on`/`off`, `true`/`false`,
 *   `yes`/`no`, or `1`/`0`.
 * @property {LintRule} onPartiallyStaged Files carrying both staged and unstaged
 *   changes. These are skipped rather than fixed, because rewriting one can destroy
 *   the unstaged edit.
 * @property {LintRule} onLintError Files that still fail lint after eslint applied what
 *   fixes it could.
 */
