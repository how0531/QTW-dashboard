const { execFileSync } = require('node:child_process');
const { isAbsolute } = require('node:path');

const username = process.env.QTW_SSH_USER;
const port = Number(process.env.QTW_SSH_PORT || 2222);
const identityFile = process.env.QTW_SSH_IDENTITY;
if (!/^[a-z_][a-z0-9_-]*$/.test(username || '')) {
  throw new Error('Set QTW_SSH_USER to your Ubuntu username. See README.md.');
}
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid QTW_SSH_PORT');
const target = { label: 'QTW Ubuntu', host: '127.0.0.1', port, username };
const args = ['-p', String(port), '-o', 'BatchMode=yes', '-o', 'StrictHostKeyChecking=yes',
  '-o', 'ConnectTimeout=10'];
if (identityFile) {
  if (!isAbsolute(identityFile)) throw new Error('QTW_SSH_IDENTITY must be an absolute path');
  Object.assign(target, { identityFile, identitiesOnly: true });
  args.push('-o', 'IdentitiesOnly=yes', '-i', identityFile);
}

// Keep the primary checkout intact. Orca creates a linked worktree from the fetched refs.
const remote = `
set -euo pipefail
export GIT_TERMINAL_PROMPT=0 GH_PROMPT_DISABLED=1
url=https://github.com/how0531/QTW-dashboard.git
root="$HOME/orca/QTW-dashboard"
for tool in git gh node python3 claude codex; do
  command -v "$tool" >/dev/null || { echo "Missing $tool" >&2; exit 1; }
done
gh auth status --hostname github.com >/dev/null
claude auth status >/dev/null
codex login status >/dev/null
if [ ! -e "$root" ]; then
  mkdir -p "$HOME/orca"
  git clone "$url" "$root" >&2
fi
cd "$root"
[[ "$(git rev-parse --show-toplevel)" == "$PWD" && "$(git remote get-url origin)" == "$url" ]] ||
  { echo "Unexpected checkout at $root" >&2; exit 1; }
git fetch origin >&2
pwd -P
`;
const projectRoot = execFileSync('ssh', [...args, username + '@' + target.host, 'bash -se'],
  { input: remote, encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'] }).trim();
if (!/^\/[^\r\n]+\/orca\/QTW-dashboard$/.test(projectRoot)) throw new Error('Invalid SSH checkout path');
process.stdout.write(JSON.stringify({ schemaVersion: 1, connection: { type: 'ssh', projectRoot, target } }));
