const chalk = require('chalk');

const THEMES = {
  matrix: {
    primary: chalk.green,
    secondary: chalk.hex('#00FF00'),
    bg: '\x1b[40m',
    chars: ['0', '1'],
    prefix: '0x',
    glitchRate: 0.05
  },
  redteam: {
    primary: chalk.red,
    secondary: chalk.hex('#FF4444'),
    bg: '\x1b[40m',
    chars: ['X', '▓', '▒', '░'],
    prefix: '[ALERT]',
    glitchRate: 0.08
  },
  blueteam: {
    primary: chalk.cyan,
    secondary: chalk.blue,
    bg: '\x1b[40m',
    chars: ['■', '□', '▪', '▫'],
    prefix: '[SECURE]',
    glitchRate: 0.03
  },
  gold: {
    primary: chalk.yellow,
    secondary: chalk.hex('#FFD700'),
    bg: '\x1b[40m',
    chars: ['$', '€', '£', '¥'],
    prefix: '[CRYPTO]',
    glitchRate: 0.06
  }
};

const STATUS_MESSAGES = [
  'Initializing terminal session...',
  'Loading kernel modules...',
  'Establishing encrypted tunnel...',
  'Bypassing firewall rules...',
  'Decrypting payload packets...',
  'Scanning open ports...',
  'Injecting shellcode...',
  'Accessing remote mainframe...',
  'Compiling exploit chain...',
  'Elevating privileges...',
  'Establishing persistence...',
  'Exfiltrating data stream...',
  'SYSTEM BREACH DETECTED',
  'ROOT ACCESS GRANTED'
];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomString(length, chars) {
  return Array.from({ length }, () => randomFrom(chars)).join('');
}

function generateHexDump(length) {
  const hex = '0123456789ABCDEF';
  let result = '';
  for (let i = 0; i < length; i += 2) {
    result += randomFrom(hex) + randomFrom(hex) + ' ';
  }
  return result.trim();
}

function generateIP() {
  return `${rand(1,255)}.${rand(1,255)}.${rand(1,255)}.${rand(1,255)}`;
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function startHackerMode(options = {}) {
  const {
    speed = 'normal',
    theme = 'matrix',
    duration = 0, // 0 = infinite
    showIPs = true,
    showHex = true
  } = options;
  
  const config = THEMES[theme] || THEMES.matrix;
  const speedMap = { slow: 200, normal: 80, fast: 30, ultra: 10 };
  const interval = speedMap[speed] || speedMap.normal;

  console.log(config.primary(`\n┌─ venc // HACKER MODE [${theme.toUpperCase()}] ─┐\n`));

  let step = 0;
  let dataCount = 0;
  const loadingChars = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
  const startTime = Date.now();

  // Phase 1: Loading sequence
  const loadingInterval = setInterval(() => {
    if (step < STATUS_MESSAGES.length) {
      const progress = Math.min(Math.floor((step / (STATUS_MESSAGES.length - 1)) * 100), 100);
      const bar = '█'.repeat(Math.floor(progress / 5)) + '░'.repeat(20 - Math.floor(progress / 5));
      process.stdout.write(config.primary(
        `\r${loadingChars[step % loadingChars.length]} [${bar}] ${progress}% ${STATUS_MESSAGES[step]}`
      ));
      step++;
    } else {
      clearInterval(loadingInterval);
      process.stdout.write(config.primary('\n\n✓ SYSTEM READY\n\n'));

      // Phase 2: Data stream
      const dataInterval = setInterval(() => {
        // Check duration
        if (duration > 0 && (Date.now() - startTime) >= duration) {
          clearInterval(dataInterval);
          shutdown(config);
          return;
        }

        const lines = Math.floor(Math.random() * 3) + 1;
        for (let i = 0; i < lines; i++) {
          const mode = Math.floor(Math.random() * 5);
          let line = '';
          const timestamp = new Date().toISOString().split('T')[1].split('.')[0];

          switch (mode) {
            case 0: // Binary stream
              line = `[${timestamp}] ${config.prefix} ${randomString(rand(16, 48), config.chars)}`;
              break;
            case 1: // Hex dump
              line = showHex ? `[${timestamp}] MEM: 0x${randomString(8, '0123456789ABCDEF')}  ${generateHexDump(32)}` : '';
              break;
            case 2: // IP/Network
              line = showIPs ? `[${timestamp}] CONN: ${generateIP()}:${rand(1000, 65535)} -> ${generateIP()}:${rand(1000, 65535)}` : '';
              break;
            case 3: // File system
              line = `[${timestamp}] FS: /sys/kernel/${randomString(8, 'abcdefghijklmnopqrstuvwxyz')}/${randomString(12, 'abcdefghijklmnopqrstuvwxyz0123456789')}.ko`;
              break;
            case 4: // Mixed with status
              line = `[${timestamp}] ${randomString(rand(20, 40), config.chars)} [${randomString(4, '0123456789ABCDEF')}] ${randomFrom(STATUS_MESSAGES)}`;
              break;
          }

          if (line) {
            if (Math.random() < config.glitchRate) {
              line = config.secondary(line.replace(/[a-zA-Z]/g, c => 
                Math.random() < 0.3 ? randomFrom(['▓', '▒', '░', '█', '▀']) : c
              ));
            }
            console.log(config.primary(line));
            dataCount++;
          }
        }
      }, interval);

      process.on('SIGINT', () => {
        clearInterval(dataInterval);
        shutdown(config);
      });
    }
  }, 300);
}

function shutdown(config) {
  console.log(config.primary('\n\n[!] Terminating session...'));
  console.log(config.primary('[!] Clearing traces...'));
  console.log(config.primary('[!] Connection closed\n'));
  process.stdout.write('\x1b[?25h');
  process.stdout.write('\x1b[0m');
  process.exit(0);
}

function listThemes() {
  console.log(chalk.bold('\nAvailable Hacker Themes:\n'));
  Object.keys(THEMES).forEach(t => {
    const theme = THEMES[t];
    console.log(`  ${theme.primary('▓▓▓▓')}  ${chalk.bold(t.padEnd(12))} ${theme.prefix}`);
  });
  console.log('');
}

module.exports = { startHackerMode, listThemes, THEMES };