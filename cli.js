#!/usr/bin/env node

const pkg = require('./package.json');
const { activateColor, activateMix, animateMixArt, resetTerminal, listColors } = require('./src/colors');
const { renderAscii, isValidFont, getValidFonts, getValidEffects, previewFonts } = require('./src/ascii');
const { startHackerMode, listThemes } = require('./src/hacker');
const { showRainbowDemo, listPatterns } = require('./src/rainbow');
const { startJumpGame } = require('./src/game');
const { startInteractive } = require('./src/interactive');
const { showHelp, showVersion, showInfo, handleUnknownOption } = require('./src/utils');

const args = process.argv.slice(2);

async function main() {
  if (args.length === 0) {
    await startInteractive();
    process.exit(0);
  }

  const shortFlags = {};
  const longOptions = {};
  let nameText = null;
  let font = 'standard';
  let effect = 'none';
  let color = null;
  let secondaryColor = null;
  let hackerSpeed = 'normal';
  let hackerTheme = 'matrix';
  let hackerDuration = 0;
  let rainbowPattern = 'rainbow';
  let rainbowBounce = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === '--help') { showHelp(); process.exit(0); }
    if (arg === '--version') { showVersion(pkg); process.exit(0); }
    if (arg === '--info') { showInfo(); process.exit(0); }
    if (arg === '--reset') { resetTerminal(); process.exit(0); }

    if (arg === '--list-colors') { listColors(); process.exit(0); }
    if (arg === '--list-themes') { listThemes(); process.exit(0); }
    if (arg === '--list-patterns') { listPatterns(); process.exit(0); }

    if (arg === '--preview') { longOptions.preview = true; continue; }
    if (arg === '--game' || arg === '--jump') { longOptions.game = true; continue; }

    if (arg === '--mix') { longOptions.mix = true; continue; }
    if (arg === '--rainbow') { longOptions.rainbow = true; continue; }
    if (arg === '--bounce') { rainbowBounce = true; continue; }

    if (arg === '--fast') { hackerSpeed = 'fast'; continue; }
    if (arg === '--slow') { hackerSpeed = 'slow'; continue; }
    if (arg === '--ultra') { hackerSpeed = 'ultra'; continue; }

    if (arg === '--green') { longOptions.green = true; continue; }
    if (arg === '--red') { longOptions.red = true; continue; }
    if (arg === '--blue') { longOptions.blue = true; continue; }
    if (arg === '--yellow') { longOptions.yellow = true; continue; }
    if (arg === '--cyan') { longOptions.cyan = true; continue; }
    if (arg === '--magenta') { longOptions.magenta = true; continue; }
    if (arg === '--white') { longOptions.white = true; continue; }
    if (arg === '--black') { longOptions.black = true; continue; }
    if (arg === '--orange') { longOptions.orange = true; continue; }
    if (arg === '--pink') { longOptions.pink = true; continue; }
    if (arg === '--purple') { longOptions.purple = true; continue; }
    if (arg === '--lime') { longOptions.lime = true; continue; }
    if (arg === '--teal') { longOptions.teal = true; continue; }
    if (arg === '--gold') { longOptions.gold = true; continue; }
    if (arg === '--silver') { longOptions.silver = true; continue; }
    if (arg === '--coral') { longOptions.coral = true; continue; }

    if (arg === '-g') { shortFlags.g = true; continue; }
    if (arg === '-r') { shortFlags.r = true; continue; }
    if (arg === '-b') { shortFlags.b = true; continue; }
    if (arg === '-y') { shortFlags.y = true; continue; }
    if (arg === '-c') { shortFlags.c = true; continue; }
    if (arg === '-m') { shortFlags.m = true; continue; }
    if (arg === '-h' || arg === '--hacker') { shortFlags.h = true; continue; }

    if (arg === '-n' || arg === '--name') {
      i++;
      if (i >= args.length) { console.error('Error: --name requires a text argument'); process.exit(1); }
      nameText = args[i];
      continue;
    }

    if (arg === '--font') {
      i++;
      if (i >= args.length) { console.error('Error: --font requires a font name argument'); process.exit(1); }
      font = args[i];
      continue;
    }

    if (arg === '--effect') {
      i++;
      if (i >= args.length) { console.error('Error: --effect requires an effect name'); process.exit(1); }
      effect = args[i];
      continue;
    }

    if (arg === '--2color') {
      i++;
      if (i >= args.length) { console.error('Error: --2color requires a color name'); process.exit(1); }
      secondaryColor = args[i];
      continue;
    }

    if (arg === '--theme') {
      i++;
      if (i >= args.length) { console.error('Error: --theme requires a theme name'); process.exit(1); }
      hackerTheme = args[i];
      continue;
    }

    if (arg === '--duration') {
      i++;
      if (i >= args.length) { console.error('Error: --duration requires milliseconds'); process.exit(1); }
      hackerDuration = parseInt(args[i]) || 0;
      continue;
    }

    if (arg === '--pattern') {
      i++;
      if (i >= args.length) { console.error('Error: --pattern requires a pattern name'); process.exit(1); }
      rainbowPattern = args[i];
      continue;
    }

    if (arg.startsWith('-')) {
      handleUnknownOption(arg);
      process.exit(1);
    }
  }

  const shortColorMap = { g: 'green', r: 'red', b: 'blue', y: 'yellow', c: 'cyan', m: 'magenta' };
  const longColorMap = {
    green: 'green', red: 'red', blue: 'blue', yellow: 'yellow',
    cyan: 'cyan', magenta: 'magenta', white: 'white', black: 'black',
    orange: 'orange', pink: 'pink', purple: 'purple', lime: 'lime',
    teal: 'teal', gold: 'gold', silver: 'silver', coral: 'coral',
  };

  for (const [flag] of Object.entries(shortFlags)) {
    if (flag !== 'h' && shortColorMap[flag]) color = shortColorMap[flag];
  }

  for (const [opt] of Object.entries(longOptions)) {
    if (opt !== 'rainbow' && opt !== 'preview' && longColorMap[opt]) color = longColorMap[opt];
  }

  if (longOptions.preview) {
    const fontColor = color || 'cyan';
    previewFonts(nameText || 'Venkey', fontColor);
    process.exit(0);
  }

  if (nameText) {
    if (!isValidFont(font)) {
      console.error(`Error: Invalid font "${font}". Available: ${getValidFonts().join(', ')}`);
      process.exit(1);
    }
    if (!getValidEffects().includes(effect)) {
      console.error(`Error: Invalid effect "${effect}". Available: ${getValidEffects().join(', ')}`);
      process.exit(1);
    }

    const useMix = longOptions.mix === true || effect === 'mix';
    const useRainbow = longOptions.rainbow === true || effect === 'rainbow';
    const effectToUse = useMix ? 'mix' : useRainbow ? 'rainbow' : effect;

    try {
      const result = await renderAscii(nameText, font, 'none', null, secondaryColor);
      if (useMix) {
        console.log('\n');
        animateMixArt(result);
      } else {
        const colored = await renderAscii(nameText, font, effectToUse, color, secondaryColor);
        console.log('\n' + colored + '\n');
      }
    } catch (err) {
      console.error(err.message);
      process.exit(1);
    }
    return;
  }

  if (longOptions.game) {
    startJumpGame();
    return;
  }

  if (shortFlags.h) {
    startHackerMode({ speed: hackerSpeed, theme: hackerTheme, duration: hackerDuration });
    return;
  }

  if (longOptions.mix) {
    activateMix();
    return;
  }

  if (longOptions.rainbow) {
    showRainbowDemo(rainbowPattern);
    return;
  }

  if (color) {
    activateColor(color);
    return;
  }

  startInteractive();
}

main();
