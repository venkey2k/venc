const figlet = require('figlet');
const { applyColor, applyMix, applyRainbow, applyGradient } = require('./colors');

const VALID_FONTS = [
  'standard', 'block', 'slant', 'small', 'big', 'banner', 
  'digital', 'lean', 'shadow', 'rectangles', 'script', 
  'doom', 'graffiti', 'mini', 'script', 'speed', 'stampatello'
];

const EFFECTS = ['none', 'color', 'mix', 'rainbow', 'gradient', 'border', 'shadow', 'glitch'];

function renderAscii(text, font = 'standard', effect = 'none', color = null, secondaryColor = null) {
  return new Promise((resolve, reject) => {
    if (!text || text.trim().length === 0) {
      reject(new Error('Text cannot be empty'));
      return;
    }
    
    if (text.length > 20) {
      reject(new Error('Text too long (max 20 characters for best results)'));
      return;
    }

    figlet.text(text, { font }, (err, result) => {
      if (err) {
        reject(new Error(`Invalid font: "${font}". Available: ${VALID_FONTS.join(', ')}`));
        return;
      }

      let output = result;
      
      switch (effect) {
        case 'mix':
          output = applyMix(output);
          break;
        case 'rainbow':
          output = applyRainbow(output);
          break;
        case 'gradient':
          output = applyGradient(output, color || 'cyan', secondaryColor || 'magenta');
          break;
        case 'border':
          output = addBorder(output, color || 'cyan');
          break;
        case 'shadow':
          output = addShadow(output, color || 'gray');
          break;
        case 'glitch':
          output = addGlitchEffect(output, color || 'green');
          break;
        case 'color':
          if (color) output = applyColor(color, output);
          break;
        default:
          if (color) output = applyColor(color, output);
      }

      resolve(output);
    });
  });
}

function addBorder(art, color) {
  const lines = art.split('\n');
  const width = Math.max(...lines.map(l => l.length));
  const borderChar = '═';
  const top = '╔' + borderChar.repeat(width + 2) + '╗';
  const bottom = '╚' + borderChar.repeat(width + 2) + '╝';
  
  const bordered = lines.map(line => '║ ' + line.padEnd(width) + ' ║');
  const result = [top, ...bordered, bottom].join('\n');
  
  return applyColor(color, result);
}

function addShadow(art, color) {
  const lines = art.split('\n');
  const shadowed = lines.map((line, i) => {
    const shadow = ' '.repeat(2) + line;
    return line + '\n' + applyColor(color, shadow);
  }).join('\n');
  return shadowed;
}

function addGlitchEffect(art, color) {
  const glitchChars = ['▓', '▒', '░', '█', '▀', '▄', '▌', '▐'];
  return art.split('').map(char => {
    if (char === ' ' || char === '\n') return char;
    if (Math.random() < 0.1) {
      return applyColor(color, glitchChars[Math.floor(Math.random() * glitchChars.length)]);
    }
    return char;
  }).join('');
}

function getValidFonts() {
  return VALID_FONTS;
}

function isValidFont(font) {
  return VALID_FONTS.includes(font.toLowerCase());
}

function getValidEffects() {
  return EFFECTS;
}

function previewFonts(text, color = 'cyan') {
  console.log(chalk.bold(`\nFont Previews for "${text}":\n`));
  VALID_FONTS.forEach(font => {
    figlet.text(text, { font }, (err, result) => {
      if (!err) {
        console.log(chalk.gray(`--- ${font} ---`));
        console.log(applyColor(color, result));
        console.log('');
      }
    });
  });
}

module.exports = { 
  renderAscii, getValidFonts, isValidFont, 
  getValidEffects, previewFonts, addBorder, addShadow, addGlitchEffect 
};