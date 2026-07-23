#!/usr/bin/env node

const pkg = require('../package.json');
const { activateColor, resetTerminal } = require('../src/colors');
const { renderAscii, isValidFont } = require('../src/ascii');
const { startHackerMode } = require('../src/hacker');
const { showRainbowDemo } = require('../src/rainbow');
const { startInteractive } = require('../src/interactive');
const { showHelp, showVersion, handleUnknownOption } = require('../src/utils');

const args = process.argv.slice(2);

if (args.length === 0) {
  startInteractive();
  process.exit(0);
}

const shortFlags = {};
const longOptions = {};
let nameText = null;
let font = 'standard';
let color = null;
let hackerSpeed = 'normal';

for (let i = 0; i < args.length; i++) {
  const arg = args[i];

  if (arg === '--help') {
    showHelp();
    process.exit(0);
  }

  if (arg === '--version') {
    showVersion(pkg);
    process.exit(0);
  }

  if (arg === '--reset') {
    resetTerminal();
    process.exit(0);
  }

  if (arg === '--rainbow') {
    longOptions.rainbow = true;
    continue;
  }

  if (arg === '--fast') {
    hackerSpeed = 'fast';
    continue;
  }

  if (arg === '--slow') {
    hackerSpeed = 'slow';
    continue;
  }

  if (arg === '--green') { longOptions.green = true; continue; }
  if (arg === '--red') { longOptions.red = true; continue; }
  if (arg === '--blue') { longOptions.blue = true; continue; }
  if (arg === '--yellow') { longOptions.yellow = true; continue; }
  if (arg === '--cyan') { longOptions.cyan = true; continue; }
  if (arg === '--magenta') { longOptions.magenta = true; continue; }
  if (arg === '--white') { longOptions.white = true; continue; }

  if (arg === '-g') { shortFlags.g = true; continue; }
  if (arg === '-r') { shortFlags.r = true; continue; }
  if (arg === '-b') { shortFlags.b = true; continue; }
  if (arg === '-y') { shortFlags.y = true; continue; }
  if (arg === '-h') { shortFlags.h = true; continue; }

  if (arg === '-n' || arg === '--name') {
    i++;
    if (i >= args.length) {
      console.error('Error: --name requires a text argument');
      process.exit(1);
    }
    nameText = args[i];
    continue;
  }

  if (arg === '--font') {
    i++;
    if (i >= args.length) {
      console.error('Error: --font requires a font name argument');
      process.exit(1);
    }
    font = args[i];
    continue;
  }

  if (arg.startsWith('-')) {
    handleUnknownOption(arg);
    process.exit(1);
  }
}

const colorMap = { g: 'green', r: 'red', b: 'blue', y: 'yellow' };
const longColorMap = {
  green: 'green', red: 'red', blue: 'blue', yellow: 'yellow',
  cyan: 'cyan', magenta: 'magenta', white: 'white',
};

for (const [flag, col] of Object.entries(shortFlags)) {
  if (flag !== 'h' && colorMap[flag]) {
    color = colorMap[flag];
  }
}

for (const [opt, val] of Object.entries(longOptions)) {
  if (opt !== 'rainbow' && longColorMap[opt]) {
    color = longColorMap[opt];
  }
}

if (nameText) {
  if (!isValidFont(font)) {
    console.error(`Error: Invalid font "${font}". Use a valid font like: standard, block, slant, small`);
    process.exit(1);
  }

  const useRainbow = longOptions.rainbow === true;
  renderAscii(nameText, font, useRainbow ? null : color)
    .then((result) => {
      if (useRainbow) {
        const { rainbowText } = require('../src/rainbow');
        console.log('\n' + result.split('\n').map(line => rainbowText(line)).join('\n') + '\n');
      } else {
        console.log('\n' + result + '\n');
      }
    })
    .catch((err) => {
      console.error(err.message);
      process.exit(1);
    });
  return;
}

if (shortFlags.h) {
  startHackerMode(hackerSpeed);
  return;
}

if (longOptions.rainbow) {
  showRainbowDemo();
  return;
}

if (color) {
  activateColor(color);
  return;
}

startInteractive();
