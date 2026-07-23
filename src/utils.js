const chalk = require('chalk');
const os = require('os');

const ASCII_LOGO = `
   _  _  _  _  _
  | \\| |(_)| | | |
  | .\` | | | | | |_
  |_|\\_| |_| |_|____|

`;

const BOX_CHARS = {
  top: '╔══════════════════════════════════════════════════════════╗',
  mid: '║                                                          ║',
  bot: '╚══════════════════════════════════════════════════════════╝'
};

function showHelp() {
  const helpText = `
${chalk.cyan('venc')} ${chalk.gray('v2.0 — Terminal Customization CLI')}

${chalk.bold('Usage:')}
  venc [options] [arguments]

${chalk.bold('Color Modes:')}
  ${chalk.green('-g, --green')}             Green mode
  ${chalk.red('-r, --red')}               Red mode  
  ${chalk.blue('-b, --blue')}              Blue mode
  ${chalk.yellow('-y, --yellow')}            Yellow mode
  ${chalk.cyan('-c, --cyan')}              Cyan mode
  ${chalk.magenta('-m, --magenta')}          Magenta mode
  ${chalk.white('--white')}                 White mode
  ${chalk.gray('--black')}                 Black mode
  ${chalk.hex('#FF69B4')('--mix')}                  All colors mixed (cycles all)

${chalk.bold('Extended Colors:')}
  --orange, --pink, --purple, --lime, --teal, --gold, --silver, --coral

${chalk.bold('ASCII Art:')}
  ${chalk.magenta('-n, --name <text>')}       Generate ASCII art text
  ${chalk.magenta('--font <font>')}           Font: standard, block, slant, small, big, banner, digital, lean, shadow, doom, graffiti
  ${chalk.magenta('--effect <effect>')}       Effect: none, color, rainbow, gradient, border, shadow, glitch
  ${chalk.magenta('--2color <color>')}        Secondary color for gradient effect
  ${chalk.white('--preview')}               Preview all fonts

${chalk.bold('Games:')}
  ${chalk.magenta('--game, --jump')}          Jump runner game with scoring

${chalk.bold('Hacker Mode:')}
  ${chalk.green('-h, --hacker')}            Matrix-style hacker animation
  ${chalk.yellow('--fast')}                  Faster animation
  ${chalk.yellow('--slow')}                  Slower animation
  ${chalk.yellow('--ultra')}                 Ultra-fast animation
  ${chalk.yellow('--theme <theme>')}         Theme: matrix, redteam, blueteam, gold
  ${chalk.yellow('--duration <ms>')}         Auto-stop after N milliseconds

${chalk.bold('Rainbow Mode:')}
  ${chalk.cyan('--rainbow')}               Rainbow demo
  ${chalk.cyan('--pattern <pattern>')}     Pattern: rainbow, fire, ocean, forest, sunset, matrix
  ${chalk.cyan('--bounce')}                Bouncing animation

${chalk.bold('Utility:')}
  ${chalk.white('--reset')}                 Reset terminal styling
  ${chalk.white('--list-colors')}           List all available colors
  ${chalk.white('--list-patterns')}         List rainbow patterns
  ${chalk.white('--list-themes')}           List hacker themes
  ${chalk.gray('--help')}                   Show this help
  ${chalk.gray('--version')}                Show version
  ${chalk.gray('--info')}                  System info

${chalk.bold('Examples:')}
  venc                              Interactive mode
  venc -g                           Activate green mode
  venc --mix                        Cycle through all colors
  venc -n "VENKEY"                  Generate ASCII art
  venc -n "HELLO" --mix             All-color ASCII art
  venc -n "HELLO" -r --effect rainbow   Rainbow ASCII art
  venc -n "TEST" --effect mix       Mixed color ASCII art
  venc -h --theme redteam --fast    Red team hacker mode
  venc --rainbow --pattern fire     Fire rainbow demo
`;
  console.log(ASCII_LOGO);
  console.log(helpText);
}

function showVersion(pkg) {
  console.log(`${chalk.cyan('venc')} v${pkg.version || '2.0.0'} ${chalk.gray('— Terminal Customization CLI')}`);
}

function showInfo() {
  const info = {
    platform: os.platform(),
    arch: os.arch(),
    node: process.version,
    cpus: os.cpus().length,
    memory: `${Math.round(os.totalmem() / 1024 / 1024 / 1024)}GB`,
    uptime: `${Math.floor(os.uptime() / 3600)}h`
  };
  
  console.log(chalk.bold('\nSystem Information:\n'));
  Object.entries(info).forEach(([key, value]) => {
    console.log(`  ${chalk.cyan(key.padEnd(10))} ${value}`);
  });
  console.log('');
}

function showBanner(text = 'venc') {
  const line = BOX_CHARS.top;
  const mid = BOX_CHARS.mid;
  const bot = BOX_CHARS.bot;
  const padding = ' '.repeat(Math.max(0, 54 - text.length));
  
  console.log(chalk.cyan(line));
  console.log(chalk.cyan('║') + ' '.repeat(26) + chalk.bold(text) + ' '.repeat(26) + chalk.cyan('║'));
  console.log(chalk.cyan(bot));
}

function handleUnknownOption(option) {
  console.log(`${chalk.red('✖ Error:')} Unknown option "${option}"\n`);
  console.log(`Run ${chalk.cyan('venc --help')} for usage information\n`);
}

function handleError(message, suggestion = null) {
  console.log(`${chalk.red('✖ Error:')} ${message}`);
  if (suggestion) {
    console.log(`${chalk.yellow('💡 Tip:')} ${suggestion}`);
  }
  console.log('');
}

function isTTY() {
  return process.stdout.isTTY;
}

function logSuccess(message) {
  console.log(`${chalk.green('✓')} ${message}`);
}

function logWarning(message) {
  console.log(`${chalk.yellow('⚠')} ${message}`);
}

function logInfo(message) {
  console.log(`${chalk.blue('ℹ')} ${message}`);
}

module.exports = { 
  showHelp, showVersion, showInfo, showBanner,
  handleUnknownOption, handleError, isTTY,
  logSuccess, logWarning, logInfo, ASCII_LOGO 
};