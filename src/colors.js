const chalk = require('chalk');

const COLORS = {
  // Basic colors
  green: { chalk: chalk.green, name: 'Green', ansi: '\x1b[32m', hex: '#00FF00' },
  red: { chalk: chalk.red, name: 'Red', ansi: '\x1b[31m', hex: '#FF0000' },
  blue: { chalk: chalk.blue, name: 'Blue', ansi: '\x1b[34m', hex: '#0000FF' },
  yellow: { chalk: chalk.yellow, name: 'Yellow', ansi: '\x1b[33m', hex: '#FFFF00' },
  cyan: { chalk: chalk.cyan, name: 'Cyan', ansi: '\x1b[36m', hex: '#00FFFF' },
  magenta: { chalk: chalk.magenta, name: 'Magenta', ansi: '\x1b[35m', hex: '#FF00FF' },
  white: { chalk: chalk.white, name: 'White', ansi: '\x1b[37m', hex: '#FFFFFF' },
  black: { chalk: chalk.black, name: 'Black', ansi: '\x1b[30m', hex: '#000000' },
  
  // Extended colors
  orange: { chalk: chalk.hex('#FF8C00'), name: 'Orange', ansi: '\x1b[38;5;208m', hex: '#FF8C00' },
  pink: { chalk: chalk.hex('#FF69B4'), name: 'Pink', ansi: '\x1b[38;5;205m', hex: '#FF69B4' },
  purple: { chalk: chalk.hex('#9370DB'), name: 'Purple', ansi: '\x1b[38;5;98m', hex: '#9370DB' },
  lime: { chalk: chalk.hex('#32CD32'), name: 'Lime', ansi: '\x1b[38;5;118m', hex: '#32CD32' },
  teal: { chalk: chalk.hex('#008080'), name: 'Teal', ansi: '\x1b[38;5;30m', hex: '#008080' },
  gold: { chalk: chalk.hex('#FFD700'), name: 'Gold', ansi: '\x1b[38;5;220m', hex: '#FFD700' },
  silver: { chalk: chalk.hex('#C0C0C0'), name: 'Silver', ansi: '\x1b[38;5;250m', hex: '#C0C0C0' },
  coral: { chalk: chalk.hex('#FF7F50'), name: 'Coral', ansi: '\x1b[38;5;209m', hex: '#FF7F50' },
  
  // Special
  rainbow: { chalk: null, name: 'Rainbow', ansi: '', hex: null },
  random: { chalk: null, name: 'Random', ansi: '', hex: null },
  mix: { chalk: null, name: 'Mix', ansi: '', hex: null },
};

const COLOR_NAMES = Object.keys(COLORS);
const BASIC_COLORS = ['green', 'red', 'blue', 'yellow', 'cyan', 'magenta', 'white', 'black'];
const ALL_COLORS = Object.keys(COLORS).filter(c => !['rainbow', 'random', 'mix'].includes(c));

function getColor(name) {
  return COLORS[name.toLowerCase()] || null;
}

function applyColor(name, text) {
  if (!text) return '';
  const color = getColor(name);
  if (!color) return text;
  
  if (name === 'rainbow') {
    return applyRainbow(text);
  }
  if (name === 'random') {
    const randomColor = BASIC_COLORS[Math.floor(Math.random() * BASIC_COLORS.length)];
    return applyColor(randomColor, text);
  }
  if (name === 'mix') {
    return applyMix(text);
  }
  
  return color.chalk(text);
}

function applyRainbow(text) {
  const rainbowColors = ['red', 'yellow', 'green', 'cyan', 'blue', 'magenta'];
  return text.split('').map((char, i) => {
    if (char === ' ' || char === '\n') return char;
    const colorName = rainbowColors[i % rainbowColors.length];
    return applyColor(colorName, char);
  }).join('');
}

function applyMix(text, offset = 0) {
  return text.split('').map((char, i) => {
    if (char === ' ' || char === '\n') return char;
    const colorName = ALL_COLORS[(i + offset) % ALL_COLORS.length];
    return applyColor(colorName, char);
  }).join('');
}

function animateMixArt(art, speed = 120) {
  process.stdout.write('\x1b[?25l');
  let offset = 0;
  const interval = setInterval(() => {
    const output = art.split('\n').map(line => applyMix(line, offset)).join('\n');
    process.stdout.write('\x1b[0m\x1b[H' + output);
    offset++;
  }, speed);

  process.on('SIGINT', () => {
    clearInterval(interval);
    process.stdout.write('\x1b[0m\x1b[?25h\n');
    process.exit(0);
  });
  return interval;
}

function applyGradient(text, startColor, endColor) {
  // Simple gradient implementation
  const start = getColor(startColor);
  const end = getColor(endColor);
  if (!start || !end) return text;
  
  const chars = text.split('');
  const mid = Math.floor(chars.length / 2);
  
  return chars.map((char, i) => {
    if (char === ' ' || char === '\n') return char;
    return i < mid ? start.chalk(char) : end.chalk(char);
  }).join('');
}

function activateColor(name) {
  const color = getColor(name);
  if (!color) {
    console.log(`Unknown color: ${name}`);
    return false;
  }
  
  if (name === 'rainbow' || name === 'random') {
    console.log(`venc: ${color.name} mode activated (applies to subsequent output)`);
    return true;
  }
  
  if (name === 'mix') {
    activateMix();
    return true;
  }
  
  process.stdout.write(color.ansi);
  console.log(`venc: ${color.name} mode activated`);
  return true;
}

function activateMix(intervalMs = 800) {
  console.log('venc: Mix mode activated — cycling through all colors\n');
  let i = 0;
  const mixInterval = setInterval(() => {
    const colorName = ALL_COLORS[i % ALL_COLORS.length];
    const c = getColor(colorName);
    if (c && c.ansi) {
      process.stdout.write('\x1b[0m' + c.ansi);
      process.stdout.write(`\rvenc: ${c.name.padEnd(8)} ${c.hex}`);
    }
    i++;
  }, intervalMs);

  process.on('SIGINT', () => {
    clearInterval(mixInterval);
    process.stdout.write('\x1b[0m\x1b[?25h\n');
    console.log('\nvenc: Mix mode stopped');
    process.exit(0);
  });
}

function resetTerminal() {
  process.stdout.write('\x1b[0m\x1b[?25h');
  console.log('venc: Terminal style reset');
}

function getRandomColor() {
  return BASIC_COLORS[Math.floor(Math.random() * BASIC_COLORS.length)];
}

function listColors() {
  console.log(chalk.bold('\nAvailable Colors:\n'));
  COLOR_NAMES.forEach(name => {
    const color = COLORS[name];
    const preview = color.chalk ? color.chalk('████') : '████';
    console.log(`  ${preview}  ${chalk.bold(name.padEnd(12))} ${color.hex || 'N/A'}`);
  });
  console.log('');
}

module.exports = { 
  COLORS, COLOR_NAMES, BASIC_COLORS, ALL_COLORS,
  getColor, applyColor, applyRainbow, applyMix, animateMixArt, applyGradient,
  activateColor, activateMix, resetTerminal, getRandomColor, listColors 
};