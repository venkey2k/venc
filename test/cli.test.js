const { execSync, spawn } = require('child_process');
const path = require('path');

const CLI = path.join(__dirname, '..', 'bin', 'venc.js');

function run(args) {
  try {
    return execSync(`node "${CLI}" ${args}`, { encoding: 'utf-8', timeout: 10000 });
  } catch (err) {
    return err.stdout || err.stderr || err.message;
  }
}

function stripAnsi(str) {
  return str.replace(/\x1b\[[0-9;]*m/g, '').trim();
}

describe('venc CLI', () => {
  test('--help shows help text', () => {
    const output = run('--help');
    expect(output).toMatch(/venc/);
    expect(output).toMatch(/Usage/);
  });

  test('--version shows version from package.json', () => {
    const pkg = require('../package.json');
    const output = run('--version').trim();
    expect(output).toMatch(/venc/);
    expect(output).toContain(pkg.version);
  });

  test('-g activates green mode', () => {
    const output = run('-g');
    expect(output).toMatch(/green/i);
  });

  test('-r activates red mode', () => {
    const output = run('-r');
    expect(output).toMatch(/red/i);
  });

  test('-b activates blue mode', () => {
    const output = run('-b');
    expect(output).toMatch(/blue/i);
  });

  test('-y activates yellow mode', () => {
    const output = run('-y');
    expect(output).toMatch(/yellow/i);
  });

  test('--green activates green mode', () => {
    const output = run('--green');
    expect(output).toMatch(/green/i);
  });

  test('-n generates ASCII text', () => {
    const output = run('-n "TEST"');
    expect(output.length).toBeGreaterThan(30);
    expect(output).toMatch(/\|/);
  });

  test('-n with -g generates colored ASCII', () => {
    const output = run('-n "VENKEY" -g');
    expect(output.length).toBeGreaterThan(30);
    expect(output).toMatch(/\|/);
  });

  test('--reset resets terminal', () => {
    const output = run('--reset');
    expect(output).toMatch(/reset/i);
  });

  test('invalid option shows error', () => {
    const output = run('--abc');
    expect(output).toMatch(/Unknown option/);
  });

  test('--font with invalid font shows error', () => {
    const output = run('-n "TEST" --font invalidfont');
    expect(output).toMatch(/Invalid font/i);
  });

  test('--cyan activates cyan mode', () => {
    const output = run('--cyan');
    expect(output).toMatch(/cyan/i);
  });

  test('--magenta activates magenta mode', () => {
    const output = run('--magenta');
    expect(output).toMatch(/magenta/i);
  });

  test('--white activates white mode', () => {
    const output = run('--white');
    expect(output).toMatch(/white/i);
  });

  test('-n with --font block works', () => {
    const output = stripAnsi(run('-n "AB" --font block'));
    expect(output.length).toBeGreaterThan(20);
  });

  test('-h starts hacker mode (exits cleanly)', () => {
    const child = spawn('node', [CLI, '-h'], { stdio: 'pipe', timeout: 3000 });
    let output = '';
    return new Promise((resolve) => {
      child.stdout.on('data', (data) => {
        output += data.toString();
        if (output.includes('HACKER')) {
          child.kill('SIGINT');
          setTimeout(() => resolve(), 200);
        }
      });
      child.on('close', () => {
        expect(output).toMatch(/HACKER/i);
        resolve();
      });
      setTimeout(() => {
        child.kill();
        resolve();
      }, 3000);
    });
  }, 10000);
});
