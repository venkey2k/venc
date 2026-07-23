const inquirer = require('inquirer');
const chalk = require('chalk');
const { 
  activateColor, resetTerminal, COLOR_NAMES, COLORS, 
  listColors, getRandomColor 
} = require('./colors');
const { 
  renderAscii, getValidFonts, getValidEffects, previewFonts 
} = require('./ascii');
const { startHackerMode, listThemes } = require('./hacker');
const { showRainbowDemo, listPatterns } = require('./rainbow');
const { startJumpGame } = require('./game');
const { showHelp, showInfo, showBanner, logSuccess, logWarning } = require('./utils');

const MAIN_MENU = [
  { name: '🎨  Change Color', value: 'color' },
  { name: '📝  Create ASCII Art', value: 'ascii' },
  { name: '💻  Hacker Mode', value: 'hacker' },
  { name: '🎮  Jump Game', value: 'game' },
  { name: '🌈  Rainbow Mode', value: 'rainbow' },
  { name: '🔧  System Info', value: 'info' },
  { name: '♻️  Reset Terminal', value: 'reset' },
  { name: '❓  Help', value: 'help' },
  { name: '🚪  Exit', value: 'exit' },
];

async function startInteractive() {
  showBanner('venc v2.0');
  
  console.log(chalk.gray('Terminal Customization CLI\n'));
  
  let running = true;
  while (running) {
    try {
      const { action } = await inquirer.prompt([
        {
          type: 'list',
          name: 'action',
          message: 'What would you like to do?',
          choices: MAIN_MENU,
          pageSize: 10
        }
      ]);

      switch (action) {
        case 'color':
          await askColor();
          break;
        case 'ascii':
          await askAscii();
          break;
        case 'hacker':
          await askHacker();
          break;
        case 'game':
          startJumpGame();
          break;
        case 'rainbow':
          await askRainbow();
          break;
        case 'info':
          showInfo();
          break;
        case 'reset':
          resetTerminal();
          break;
        case 'help':
          showHelp();
          break;
        case 'exit':
          logSuccess('Goodbye! 👋');
          running = false;
          break;
      }
      
      if (running && action !== 'hacker' && action !== 'game') {
        console.log(''); // Spacing between actions
      }
    } catch (err) {
      logWarning(`Error: ${err.message}`);
    }
  }
}

async function askColor() {
  const { color } = await inquirer.prompt([
    {
      type: 'list',
      name: 'color',
      message: 'Choose a color:',
      choices: [
        new inquirer.Separator('── Basic Colors ──'),
        ...COLOR_NAMES.filter(c => !['rainbow', 'random'].includes(c)).map(c => ({
          name: `${COLORS[c].chalk ? COLORS[c].chalk('████') : '████'}  ${c.charAt(0).toUpperCase() + c.slice(1)}`,
          value: c
        })),
        new inquirer.Separator('── Special ──'),
        { name: '🌈  Rainbow', value: 'rainbow' },
        { name: '🎲  Random', value: 'random' },
        { name: '🎨  Mix (All Colors)', value: 'mix' },
        new inquirer.Separator(),
        { name: '↩  Back', value: 'back' }
      ],
      pageSize: 15
    }
  ]);

  if (color === 'back') return;
  
  if (color === 'random') {
    const randomColor = getRandomColor();
    activateColor(randomColor);
    logSuccess(`Random color selected: ${randomColor}`);
  } else if (color === 'mix') {
    activateColor('mix');
  } else {
    activateColor(color);
  }
}

async function askAscii() {
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'text',
      message: 'Enter text (max 20 chars):',
      default: 'Venkey',
      validate: (input) => {
        if (!input.trim()) return 'Text cannot be empty';
        if (input.length > 20) return 'Text too long (max 20 characters)';
        return true;
      }
    },
    {
      type: 'list',
      name: 'font',
      message: 'Select font:',
      choices: getValidFonts(),
      default: 'standard'
    },
    {
      type: 'list',
      name: 'effect',
      message: 'Select effect:',
      choices: getValidEffects().map(e => ({
        name: e.charAt(0).toUpperCase() + e.slice(1),
        value: e
      })),
      default: 'none'
    }
  ]);

  let secondaryColor = null;
  if (answers.effect === 'gradient') {
    const { color2 } = await inquirer.prompt([
      {
        type: 'list',
        name: 'color2',
        message: 'Select secondary color:',
        choices: COLOR_NAMES.filter(c => !['rainbow', 'random'].includes(c))
      }
    ]);
    secondaryColor = color2;
  }

  let color = null;
  if (answers.effect !== 'none') {
    const { selectedColor } = await inquirer.prompt([
      {
        type: 'list',
        name: 'selectedColor',
        message: 'Select primary color:',
        choices: ['none', ...COLOR_NAMES.filter(c => !['rainbow', 'random'].includes(c))]
      }
    ]);
    color = selectedColor === 'none' ? null : selectedColor;
  }

  try {
    const spinner = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
    let spinIdx = 0;
    const spinInterval = setInterval(() => {
      process.stdout.write(`\r${chalk.cyan(spinner[spinIdx])} Generating...`);
      spinIdx = (spinIdx + 1) % spinner.length;
    }, 80);

    const result = await renderAscii(
      answers.text,
      answers.font,
      answers.effect,
      color,
      secondaryColor
    );
    
    clearInterval(spinInterval);
    process.stdout.write('\r' + ' '.repeat(20) + '\r');
    console.log('\n' + result + '\n');
    logSuccess('ASCII art generated successfully!');
  } catch (err) {
    console.error(chalk.red(`✖ ${err.message}`));
  }
}

async function askHacker() {
  const { theme } = await inquirer.prompt([
    {
      type: 'list',
      name: 'theme',
      message: 'Select hacker theme:',
      choices: [
        { name: '🟢  Matrix (Green)', value: 'matrix' },
        { name: '🔴  Red Team', value: 'redteam' },
        { name: '🔵  Blue Team', value: 'blueteam' },
        { name: '🟡  Crypto/Gold', value: 'gold' }
      ]
    }
  ]);

  const { speed } = await inquirer.prompt([
    {
      type: 'list',
      name: 'speed',
      message: 'Select animation speed:',
      choices: [
        { name: '🐢  Slow', value: 'slow' },
        { name: '⚡  Normal', value: 'normal' },
        { name: '🚀  Fast', value: 'fast' },
        { name: '🔥  Ultra', value: 'ultra' }
      ],
      default: 'normal'
    }
  ]);

  const { duration } = await inquirer.prompt([
    {
      type: 'input',
      name: 'duration',
      message: 'Duration in seconds (0 = infinite):',
      default: '0',
      validate: (input) => !isNaN(input) && input >= 0 ? true : 'Enter a valid number'
    }
  ]);

  startHackerMode({
    speed,
    theme,
    duration: parseInt(duration) * 1000
  });
}

async function askRainbow() {
  const { pattern } = await inquirer.prompt([
    {
      type: 'list',
      name: 'pattern',
      message: 'Select rainbow pattern:',
      choices: [
        { name: '🌈  Classic Rainbow', value: 'rainbow' },
        { name: '🔥  Fire', value: 'fire' },
        { name: '🌊  Ocean', value: 'ocean' },
        { name: '🌲  Forest', value: 'forest' },
        { name: '🌅  Sunset', value: 'sunset' },
        { name: '💻  Matrix', value: 'matrix' }
      ]
    }
  ]);

  showRainbowDemo(pattern);
}

module.exports = { startInteractive };