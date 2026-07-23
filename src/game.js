const chalk = require('chalk');
const os = require('os');
const fs = require('fs');
const path = require('path');

const GROUND_Y = 10;
const PLAY_WIDTH = 50;
const SCORE_FILE = path.join(os.homedir(), '.venc-scores.json');

function loadHighScore() {
  try {
    if (fs.existsSync(SCORE_FILE)) {
      const data = JSON.parse(fs.readFileSync(SCORE_FILE, 'utf-8'));
      return data.highScore || 0;
    }
  } catch (_) {}
  return 0;
}

function saveHighScore(score) {
  try {
    fs.writeFileSync(SCORE_FILE, JSON.stringify({ highScore: score }), 'utf-8');
  } catch (_) {}
}

function startJumpGame() {
  const persistentHigh = loadHighScore();

  const state = {
    playerY: 0,
    playerVY: 0,
    gravity: 0.6,
    jumpForce: -8,
    obstacles: [],
    score: 0,
    highScore: persistentHigh,
    speed: 3,
    gameOver: false,
    frame: 0,
    spawnTimer: 0,
    playerX: 8,
  };

  console.log(chalk.bold.cyan('\n╔══════════════════════════╗'));
  console.log(chalk.bold.cyan('║    🏃 JUMP RUNNER GAME    ║'));
  console.log(chalk.bold.cyan('╚══════════════════════════╝'));
  console.log(chalk.gray(`\n  Best: ${persistentHigh}  |  Press SPACE to jump  |  Q to quit\n`));

  if (!process.stdin.isTTY) {
    console.log(chalk.red('\n  ✖ Game requires an interactive terminal.\n'));
    return;
  }

  setTimeout(() => {
    process.stdout.write('\x1b[?25l');
    startGameLoop(state);
  }, 800);
}

function startGameLoop(state) {
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.setEncoding('utf-8');

  process.stdin.on('data', (key) => {
    if (key === ' ' || key === 'Space') {
      if (!state.gameOver && state.playerY === 0) {
        state.playerVY = state.jumpForce;
      }
    }
    if (key === 'q' || key === 'Q' || key === '\x03') {
      cleanupAndExit(state);
    }
  });

  const gameInterval = setInterval(() => {
    if (!state.gameOver) {
      update(state);
    }
    render(state);

    if (state.gameOver) {
      clearInterval(gameInterval);
      setTimeout(() => showGameOver(state), 500);
    }
  }, 50);
}

function update(state) {
  state.frame++;

  state.playerVY += state.gravity;
  state.playerY += state.playerVY;

  if (state.playerY > 0) {
    state.playerY = 0;
    state.playerVY = 0;
  }

  state.spawnTimer++;
  const spawnRate = Math.max(20, 50 - Math.floor(state.score / 10) * 2);
  if (state.spawnTimer >= spawnRate) {
    state.spawnTimer = 0;
    state.obstacles.push({
      x: PLAY_WIDTH - 1,
      width: Math.random() < 0.3 ? 2 : 1,
      height: 1,
    });
  }

  state.speed = 3 + Math.floor(state.score / 20);

  for (let i = state.obstacles.length - 1; i >= 0; i--) {
    state.obstacles[i].x -= state.speed;
    if (state.obstacles[i].x + state.obstacles[i].width < 0) {
      state.obstacles.splice(i, 1);
      state.score++;
    }
  }

  for (const obs of state.obstacles) {
    if (collides(state.playerX, state.playerY, obs)) {
      state.gameOver = true;
      if (state.score > state.highScore) {
        state.highScore = state.score;
        saveHighScore(state.highScore);
      }
      break;
    }
  }
}

function collides(px, py, obs) {
  const playerLeft = px;
  const playerRight = px + 2;
  const playerBottom = py;
  const playerTop = py - 3;

  const obsLeft = obs.x;
  const obsRight = obs.x + obs.width;
  const obsBottom = 0;
  const obsTop = -obs.height;

  const hCollide = playerRight > obsLeft && playerLeft < obsRight;
  const vCollide = playerBottom >= obsTop && playerTop <= obsBottom;

  return hCollide && vCollide;
}

function render(state) {
  const screen = [];

  for (let y = 0; y <= GROUND_Y; y++) {
    screen[y] = ' '.repeat(PLAY_WIDTH);
  }

  const playerChar = state.gameOver ? '💀' : state.playerY < 0 ? '🐱' : '🐱';
  const playerScreenY = GROUND_Y + Math.floor(state.playerY);
  if (playerScreenY >= 0 && playerScreenY <= GROUND_Y) {
    const row = screen[playerScreenY].split('');
    if (state.playerX >= 0 && state.playerX < PLAY_WIDTH) {
      row[state.playerX] = playerChar;
    }
    screen[playerScreenY] = row.join('');
  }

  for (const obs of state.obstacles) {
    for (let w = 0; w < obs.width; w++) {
      const ox = obs.x + w;
      if (ox >= 0 && ox < PLAY_WIDTH) {
        const row = screen[GROUND_Y].split('');
        row[ox] = '🌵';
        screen[GROUND_Y] = row.join('');
      }
    }
  }

  const displayBest = Math.max(state.score, state.highScore);
  const newBest = !state.gameOver && state.score > state.highScore;
  const scoreStr = chalk.yellow(`SCORE: ${state.score}`) + '  ' + chalk.gray(`BEST: ${displayBest}`);
  const speedStr = chalk.cyan(`SPEED: ${state.speed}`);
  const header = `  ${scoreStr}  |  ${speedStr}  |  ${chalk.gray('[SPACE] jump [Q] quit')}`;

  const groundLine = chalk.green(groundStr(state.frame));

  console.clear();
  console.log('\n' + header);
  if (newBest) {
    console.log(chalk.yellow('  ⭐ NEW HIGH SCORE! ⭐'));
  }
  for (let y = 3; y <= GROUND_Y; y++) {
    console.log('  ' + screen[y]);
  }
  console.log('  ' + groundLine);
}

function groundStr(frame) {
  const chars = ['═', '╗', '║', '╔', '╚', '╝'];
  return chars.map(c => {
    if (Math.random() < 0.02) return chalk.green(chars[Math.floor(Math.random() * chars.length)]);
    return chalk.green(c);
  }).join('').repeat(PLAY_WIDTH).substring(0, PLAY_WIDTH);
}

function showGameOver(state) {
  const isNewBest = state.score === state.highScore && state.score > 0;

  console.log(chalk.red('\n  ╔══════════════════════════╗'));
  console.log(chalk.red('  ║       GAME OVER!         ║'));
  console.log(chalk.red('  ╚══════════════════════════╝'));
  console.log(chalk.yellow(`\n  Final Score: ${state.score}`));
  if (isNewBest) {
    console.log(chalk.yellow('  ⭐ NEW HIGH SCORE! ⭐'));
  }
  console.log(chalk.gray(`  All-time Best: ${state.highScore}`));
  console.log(chalk.gray('\n  Press ENTER to exit...'));

  process.stdin.once('data', () => {
    cleanupAndExit(state);
  });
}

function cleanupAndExit(state) {
  process.stdout.write('\x1b[0m\x1b[?25h');
  process.stdin.setRawMode(false);
  process.stdin.pause();
  process.stdin.removeAllListeners('data');
  console.clear();
  console.log(chalk.cyan('\n  Thanks for playing! 🎮\n'));
  process.exit(0);
}

module.exports = { startJumpGame };
