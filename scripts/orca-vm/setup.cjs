const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { Script } = require('node:vm');

// No packages to install. Validate the checkout without contacting the live sheet.
const python = process.platform === 'win32' ? 'python' : 'python3';
execFileSync(python, ['-I', '-c', [
  'import pathlib, sys',
  'for name in sys.argv[1:]:',
  '    compile(pathlib.Path(name).read_bytes(), name, "exec")',
].join('\n'), 'sync/sheet_sync.py', 'sync/test/check.py'], { stdio: 'inherit' });
for (const filename of ['sync/Code.gs', 'sync/test/fake_gas_server.js']) {
  new Script(readFileSync(filename, 'utf8'), { filename });
}
