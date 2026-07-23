const chalk = require('chalk');

// ─── Configuration ─────────────────────────────
const WIDTH = 60;
const HEIGHT = 18;
const GROUND_Y = HEIGHT - 3;
const PLAYER_X = 10;

// ─── Sprites ───────────────────────────────────
const PLAYER_RUN = [
  '  🏃 ',
  ' /|\ ',
  ' / \ '
];

const PLAYER_JUMP = [
  '  🏃 ',
  ' /|\ ',
  '  |  '
];

const PLAYER_DEAD = [
  '  💀 ',
  ' /|\ ',
  ' / \ '
];

const CACTUS_SPRITE = [
  '  🌵  ',
  '  |   '
];

const BIRD_SPRITE = [
  ' 🦅 ',
  '    '
];

const CLOUD_SPRITE = [
  ' ☁️  ',
  '     '
];

// ─── Game State ────────────────────────────────
let state = null;
let gameInterval = null;
let inputHandler = null;

// ─── Main Entry ────────────────────────────────
function startJumpGame() {
  if (!process.stdin.isTTY) {
    console.log(chalk.red('\n  ✖ Game requires an interactive terminal.\n'));
    return;
  }

  initState();
  showTitleScreen();
  
  setTimeout(() => {
    process.stdout.write('\x1b[?25l');
    setupInput();
    startGameLoop();
  }, 1200);
}

function initState() {
  state = {
    playerY: 0,
    playerVY: 0,
    gravity: 0.55,
    jumpForce: -7.5,
    obstacles: [],
    clouds: [],
    particles: [],
    score: 0,
    highScore: loadHighScore(),
    speed: 2.5,
    gameOver: false,
    frame: 0,
    spawnTimer: 0,
    playerState: 'run', // 'run', 'jump', 'dead'
    dayNightCycle: 0,
    isNight: false,
    combo: 0,
    lastObstacleX: WIDTH,
  };
}

function loadHighScore() {
  try {
    return parseInt(process.env.JUMP_HIGH_SCORE) || 0;
  } catch {
    return 0;
  }
}

function saveHighScore() {
  process.env.JUMP_HIGH_SCORE = state.highScore.toString();
}

// ─── Title Screen ──────────────────────────────
function showTitleScreen() {
  console.clear();
  const title = [
    '',
    chalk.bold.cyan('    ╔══════════════════════════════════════════╗'),
    chalk.bold.cyan('    ║                                          ║'),
    chalk.bold.cyan('    ║     🏃  J U M P   R U N N E R  🏃      ║'),
    chalk.bold.cyan('    ║                                          ║'),
    chalk.bold.cyan('    ╚══════════════════════════════════════════╝'),
    '',
    chalk.gray('    A terminal endless runner with physics & particles'),
    '',
    chalk.yellow('    ┌─────────────────────────────────────┐'),
    chalk.yellow('    │  CONTROLS                           │'),
    chalk.yellow('    │  ─────────                          │'),
    chalk.yellow('    │  [SPACE]  Jump / Double-jump        │'),
    chalk.yellow('    │  [Q]      Quit game                 │'),
    chalk.yellow('    │  [P]      Pause                     │'),
    chalk.yellow('    └─────────────────────────────────────┘'),
    '',
    chalk.cyan('    🎮  Press SPACE to start...'),
    '',
  ];
  console.log(title.join('\n'));
}

// ─── Input Handling ────────────────────────────
function setupInput() {
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.setEncoding('utf-8');

  inputHandler = (key) => {
    const k = key.toString();
    
    // Ctrl+C
    if (k === '') {
      cleanupAndExit();
      return;
    }
    if (state.gameOver) {
      if (k === ' ' || k === 'Space' || k === '\r' || k === '\n') {
        restartGame();
      }
      if (k === 'q' || k === 'Q') {
        cleanupAndExit();
      }
      return;
    }

    if (k === ' ' || k === 'Space') {
      if (state.playerY === 0) {
        state.playerVY = state.jumpForce;
        state.playerState = 'jump';
        spawnDust(state.playerX, GROUND_Y, 'jump');
      } else if (state.playerVY > -2 && state.combo < 1) {
        // Double jump
        state.playerVY = state.jumpForce * 0.8;
        state.combo++;
        spawnDust(state.playerX, GROUND_Y + state.playerY, 'double');
      }
    }

    if (k === 'q' || k === 'Q') {
      cleanupAndExit();
    }
  };

  process.stdin.on('data', inputHandler);
}

function restartGame() {
  clearInterval(gameInterval);
  initState();
  startGameLoop();
}

// ─── Game Loop ─────────────────────────────────
function startGameLoop() {
  gameInterval = setInterval(() => {
    if (!state.gameOver) {
      update();
    }
    render();

    if (state.gameOver) {
      clearInterval(gameInterval);
      setTimeout(() => showGameOver(), 600);
    }
  }, 45);
}

// ─── Physics & Logic ───────────────────────────
function update() {
  state.frame++;
  state.dayNightCycle = (state.frame * 0.5) % 360;
  state.isNight = Math.sin(state.dayNightCycle * Math.PI / 180) < -0.3;

  // Player physics
  state.playerVY += state.gravity;
  state.playerY += state.playerVY;

  if (state.playerY >= 0) {
    if (state.playerY > 0) {
      spawnDust(state.playerX, GROUND_Y, 'land');
    }
    state.playerY = 0;
    state.playerVY = 0;
    state.playerState = 'run';
    state.combo = 0;
  }

  // Speed progression
  state.speed = Math.min(6, 2.5 + state.score * 0.08);

  // Spawn obstacles
  state.spawnTimer++;
  const baseSpawnRate = Math.max(25, 55 - state.score * 0.5);
  const randomVariance = Math.random() * 15;
  
  if (state.spawnTimer >= baseSpawnRate + randomVariance && state.lastObstacleX < WIDTH - 15) {
    state.spawnTimer = 0;
    const type = Math.random() < 0.7 ? 'cactus' : 'bird';
    const height = type === 'bird' ? -4 - Math.random() * 3 : 0;
    
    state.obstacles.push({
      x: WIDTH + 5,
      y: height,
      width: type === 'cactus' ? (Math.random() < 0.4 ? 2 : 1) : 1,
      height: type === 'cactus' ? 2 : 1,
      type: type,
      frame: 0,
    });
    state.lastObstacleX = WIDTH + 5;
  }

  // Update obstacles
  for (let i = state.obstacles.length - 1; i >= 0; i--) {
    const obs = state.obstacles[i];
    obs.x -= state.speed;
    obs.frame++;
    state.lastObstacleX = Math.max(state.lastObstacleX, obs.x);

    if (obs.x + 4 < 0) {
      state.obstacles.splice(i, 1);
      state.score++;
      if (state.score > state.highScore) {
        state.highScore = state.score;
        saveHighScore();
      }
    }
  }

  // Spawn clouds
  if (state.frame % 80 === 0 && state.clouds.length < 4) {
    state.clouds.push({
      x: WIDTH + Math.random() * 20,
      y: 2 + Math.random() * 5,
      speed: 0.3 + Math.random() * 0.5,
    });
  }

  // Update clouds
  for (let i = state.clouds.length - 1; i >= 0; i--) {
    state.clouds[i].x -= state.clouds[i].speed;
    if (state.clouds[i].x < -10) {
      state.clouds.splice(i, 1);
    }
  }

  // Update particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
    p.vy += 0.1;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
    }
  }

  // Collision detection
  for (const obs of state.obstacles) {
    if (collides(obs)) {
      state.gameOver = true;
      state.playerState = 'dead';
      state.highScore = Math.max(state.highScore, state.score);
      saveHighScore();
      spawnDust(state.playerX, GROUND_Y + state.playerY, 'explosion');
      break;
    }
  }
}

function collides(obs) {
  const pLeft = PLAYER_X;
  const pRight = PLAYER_X + 3;
  const pBottom = state.playerY;
  const pTop = state.playerY - 3;

  const oLeft = obs.x;
  const oRight = obs.x + (obs.type === 'cactus' ? obs.width * 3 : 3);
  const oBottom = obs.y;
  const oTop = obs.y - obs.height;

  return pRight > oLeft && pLeft < oRight && pBottom >= oTop && pTop <= oBottom;
}

function spawnDust(x, y, type) {
  const count = type === 'explosion' ? 12 : 4;
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: x + 1 + Math.random() * 2,
      y: y,
      vx: (Math.random() - 0.5) * (type === 'explosion' ? 3 : 1),
      vy: -Math.random() * (type === 'explosion' ? 2 : 1),
      life: 15 + Math.random() * 10,
      char: type === 'explosion' ? ['✦', '✧', '•', '·'][Math.floor(Math.random() * 4)] : '·',
      color: type === 'explosion' ? 'red' : 'gray',
    });
  }
}

// ─── Rendering ─────────────────────────────────
function render() {
  const screen = [];
  
  // Initialize empty screen
  for (let y = 0; y < HEIGHT; y++) {
    screen[y] = Array(WIDTH).fill(' ');
  }

  // Sky gradient (day/night)
  const skyChar = state.isNight ? '·' : ' ';
  if (state.isNight) {
    for (let y = 0; y < GROUND_Y; y++) {
      for (let x = 0; x < WIDTH; x++) {
        if (Math.random() < 0.02) {
          screen[y][x] = '✦';
        }
      }
    }
  }

  // Draw sun/moon
  const celestialX = Math.floor((Math.sin(state.dayNightCycle * Math.PI / 180) + 1) * 0.4 * WIDTH);
  const celestialY = 2 + Math.floor(Math.abs(Math.cos(state.dayNightCycle * Math.PI / 180)) * 4);
  if (celestialX >= 0 && celestialX < WIDTH - 2 && celestialY >= 0 && celestialY < GROUND_Y) {
    const symbol = state.isNight ? '🌙' : '☀️';
    drawSprite(screen, symbol, celestialX, celestialY);
  }

  // Draw clouds
  for (const cloud of state.clouds) {
    const cx = Math.floor(cloud.x);
    const cy = Math.floor(cloud.y);
    if (cx >= -5 && cx < WIDTH) {
      drawSprite(screen, '☁️', cx, cy);
    }
  }

  // Draw distant mountains (parallax)
  const mountainOffset = Math.floor(state.frame * 0.1) % 20;
  for (let x = 0; x < WIDTH; x++) {
    const mx = (x + mountainOffset) % 40;
    const mountainHeight = Math.floor(Math.sin(mx * Math.PI / 20) * 3);
    for (let h = 0; h < mountainHeight; h++) {
      const my = GROUND_Y - 1 - h;
      if (my >= 0 && my < HEIGHT) {
        screen[my][x] = state.isNight ? '▓' : '░';
      }
    }
  }

  // Draw ground with texture
  for (let x = 0; x < WIDTH; x++) {
    const groundChar = getGroundChar(x, state.frame);
    screen[GROUND_Y][x] = groundChar;
    // Underground
    if (GROUND_Y + 1 < HEIGHT) {
      screen[GROUND_Y + 1][x] = '▓';
    }
    if (GROUND_Y + 2 < HEIGHT) {
      screen[GROUND_Y + 2][x] = '█';
    }
  }

  // Draw obstacles
  for (const obs of state.obstacles) {
    const ox = Math.floor(obs.x);
    if (obs.type === 'cactus') {
      for (let w = 0; w < obs.width; w++) {
        drawSprite(screen, '🌵', ox + w * 3, GROUND_Y - 1);
      }
    } else {
      // Bird animation
      const birdChar = obs.frame % 8 < 4 ? '🦅' : '🐦';
      drawSprite(screen, birdChar, ox, GROUND_Y + obs.y);
    }
  }

  // Draw player
  const playerSprite = state.playerState === 'dead' ? PLAYER_DEAD : 
                       state.playerState === 'jump' ? PLAYER_JUMP : PLAYER_RUN;
  const playerScreenY = GROUND_Y + Math.floor(state.playerY) - 2;
  
  for (let i = 0; i < playerSprite.length; i++) {
    const row = playerSprite[i];
    const py = playerScreenY + i;
    if (py >= 0 && py < HEIGHT) {
      for (let j = 0; j < row.length; j++) {
        const px = PLAYER_X + j;
        if (px >= 0 && px < WIDTH && row[j] !== ' ') {
          screen[py][px] = row[j];
        }
      }
    }
  }

  // Draw particles
  for (const p of state.particles) {
    const px = Math.floor(p.x);
    const py = Math.floor(p.y);
    if (px >= 0 && px < WIDTH && py >= 0 && py < HEIGHT) {
      screen[py][px] = p.char;
    }
  }

  // ─── Compose Output ──────────────────────────
  const lines = [];
  
  // Header bar
  const scoreColor = state.score > 0 && state.score === state.highScore ? chalk.green : chalk.yellow;
  const scoreStr = scoreColor(` SCORE: ${state.score.toString().padStart(3, '0')} `);
  const bestStr = chalk.gray(` BEST: ${state.highScore.toString().padStart(3, '0')} `);
  const speedStr = chalk.cyan(` SPD: ${state.speed.toFixed(1)}x `);
  const statusStr = state.isNight ? chalk.blue(' 🌙 NIGHT ') : chalk.yellow(' ☀️ DAY  ');
  
  lines.push('');
  lines.push(`  ${scoreStr}${bestStr}${speedStr}${statusStr}`);
  lines.push(chalk.gray('  ' + '─'.repeat(WIDTH - 4)));

  // Game screen
  for (let y = 0; y < HEIGHT; y++) {
    let line = '  ';
    for (let x = 0; x < WIDTH; x++) {
      const char = screen[y][x];
      
      // Apply colors
      if (y === GROUND_Y) {
        line += chalk.green(char);
      } else if (y > GROUND_Y) {
        line += chalk.hex('#8B4513')(char);
      } else if (char === '✦' || char === '✧') {
        line += chalk.white(char);
      } else if (char === '░' || char === '▓') {
        line += state.isNight ? chalk.gray(char) : chalk.hex('#87CEEB')(char);
      } else if (char === '·' || char === '•') {
        line += chalk.gray(char);
      } else if (char === '🌵') {
        line += chalk.green(char);
      } else {
        line += char;
      }
    }
    lines.push(line);
  }

  // Footer
  lines.push(chalk.gray('  ' + '─'.repeat(WIDTH - 4)));
  if (!state.gameOver) {
    lines.push(chalk.gray('  [SPACE] Jump • [Q] Quit'));
  }

  console.clear();
  console.log(lines.join('\n'));
}

function drawSprite(screen, sprite, x, y) {
  const chars = sprite.split('');
  for (let i = 0; i < chars.length; i++) {
    const px = x + i;
    const py = y;
    if (px >= 0 && px < WIDTH && py >= 0 && py < HEIGHT && chars[i] !== ' ') {
      screen[py][px] = chars[i];
    }
  }
}

function getGroundChar(x, frame) {
  const groundPattern = ['═', '═', '═', '╗', '═', '║', '╔', '╚', '╝'];
  const idx = (x + Math.floor(frame * 0.5)) % groundPattern.length;
  
  // Random grass tufts
  if (Math.random() < 0.03) return '╬';
  if (Math.random() < 0.02) return '╦';
  
  return groundPattern[idx];
}

// ─── Game Over Screen ──────────────────────────
function showGameOver() {
  const lines = [];
  
  lines.push('');
  lines.push(chalk.red.bold('    ╔══════════════════════════════════════════╗'));
  lines.push(chalk.red.bold('    ║                                          ║'));
  lines.push(chalk.red.bold('    ║         💀   G A M E   O V E R   💀      ║'));
  lines.push(chalk.red.bold('    ║                                          ║'));
  lines.push(chalk.red.bold('    ╚══════════════════════════════════════════╝'));
  lines.push('');
  lines.push(chalk.yellow.bold(`         Final Score: ${state.score}`));
  
  if (state.score >= state.highScore && state.score > 0) {
    lines.push(chalk.green.bold('         🏆 NEW HIGH SCORE! 🏆'));
  } else {
    lines.push(chalk.gray(`         High Score: ${state.highScore}`));
  }
  
  lines.push('');
  lines.push(chalk.cyan('         [SPACE] Play Again'));
  lines.push(chalk.gray('         [Q] Quit'));
  lines.push('');

  console.log(lines.join('\n'));
}

// ─── Cleanup ───────────────────────────────────
function cleanupAndExit() {
  if (gameInterval) clearInterval(gameInterval);
  if (inputHandler) process.stdin.removeListener('data', inputHandler);
  
  process.stdout.write('[0m[?25h');
  process.stdin.setRawMode(false);
  process.stdin.pause();
  console.clear();
  console.log(chalk.cyan('\n    Thanks for playing Jump Runner! 🎮\n'));
  process.exit(0);
}

module.exports = { startJumpGame };

// Auto-start if run directly
if (require.main === module) {
  startJumpGame();
}
