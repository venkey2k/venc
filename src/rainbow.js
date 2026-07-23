const chalk = require('chalk');
const { applyRainbow } = require('./colors');

const RAINBOW_COLORS = [
  chalk.red, chalk.yellow, chalk.green, 
  chalk.cyan, chalk.blue, chalk.magenta
];

const PATTERNS = {
  rainbow: RAINBOW_COLORS,
  fire: [chalk.red, chalk.yellow, chalk.hex('#FF8C00'), chalk.red],
  ocean: [chalk.blue, chalk.cyan, chalk.hex('#008080'), chalk.blue],
  forest: [chalk.green, chalk.hex('#32CD32'), chalk.hex('#008000'), chalk.green],
  sunset: [chalk.red, chalk.magenta, chalk.yellow, chalk.hex('#FF8C00')],
  matrix: [chalk.green, chalk.hex('#00FF00'), chalk.hex('#32CD32'), chalk.green],
};

function rainbowText(text, pattern = 'rainbow') {
  const colors = PATTERNS[pattern] || PATTERNS.rainbow;
  return text.split('').map((char, i) => {
    if (char === ' ' || char === '\n') return char;
    const colorFn = colors[i % colors.length];
    return colorFn(char);
  }).join('');
}

function animateRainbow(lines, options = {}) {
  const {
    duration = 5000,
    speed = 100,
    pattern = 'rainbow',
    bounce = false,
    fade = false
  } = options;
  
  const colors = PATTERNS[pattern] || PATTERNS.rainbow;
  const start = Date.now();
  let offset = 0;
  let direction = 1;
  
  // Hide cursor
  process.stdout.write('\x1b[?25l');
  
  const interval = setInterval(() => {
    const elapsed = Date.now() - start;
    if (elapsed >= duration && duration !== 0) {
      clearInterval(interval);
      cleanup();
      return;
    }

    const output = lines.map(line => {
      return line.split('').map((char, i) => {
        const colorFn = colors[(i + offset) % colors.length];
        return colorFn(char);
      }).join('');
    }).join('\n');

    process.stdout.write('\x1b[2J\x1b[H'); // Clear screen and move to top
    process.stdout.write(output);
    
    if (bounce) {
      offset += direction;
      if (offset >= colors.length - 1 || offset <= 0) direction *= -1;
    } else {
      offset++;
    }
  }, speed);

  function cleanup() {
    process.stdout.write('\x1b[0m');
    process.stdout.write('\x1b[?25h'); // Show cursor
    process.stdout.write('\n');
  }

  process.on('SIGINT', () => {
    clearInterval(interval);
    cleanup();
    process.exit(0);
  });
  
  return { stop: () => { clearInterval(interval); cleanup(); } };
}

function showRainbowDemo(pattern = 'rainbow') {
  const lines = [
    '  ██╗   ██╗███████╗███╗   ██╗ ██████╗',
    '  ██║   ██║██╔════╝████╗  ██║██╔════╝',
    '  ██║   ██║█████╗  ██╔██╗ ██║██║     ',
    '  ╚██╗ ██╔╝██╔══╝  ██║╚██╗██║██║     ',
    '   ╚████╔╝ ███████╗██║ ╚████║╚██████╗',
    '    ╚═══╝  ╚══════╝╚═╝  ╚═══╝ ╚═════╝',
    '',
    `         🌈 ${pattern.charAt(0).toUpperCase() + pattern.slice(1)} Mode!`,
    '',
    '  Type "venc --help" for options',
  ];
  animateRainbow(lines, { duration: 8000, speed: 80, pattern, bounce: true });
}

function listPatterns() {
  console.log(chalk.bold('\nAvailable Rainbow Patterns:\n'));
  Object.keys(PATTERNS).forEach(p => {
    console.log(`  ${rainbowText('████', p)}  ${chalk.bold(p)}`);
  });
  console.log('');
}

module.exports = { rainbowText, animateRainbow, showRainbowDemo, listPatterns, PATTERNS };