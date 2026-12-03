// ============================================================
// SUPER SMASH BROS MVP - SIMPLE & WORKING
// ============================================================
var canvas = document.getElementById('game');
var ctx = canvas.getContext('2d');
var W = 960, H = 540;
canvas.width = W;
canvas.height = H;

// Audio
var audioCtx = null;
function initAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) {}
  }
}

function playSound(freq, dur, type, vol) {
  if (!audioCtx) return;
  try {
    var o = audioCtx.createOscillator();
    var g = audioCtx.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, audioCtx.currentTime);
    o.frequency.exponentialRampToValueAtTime(freq * 0.3, audioCtx.currentTime + (dur || 0.1));
    g.gain.setValueAtTime(vol || 0.15, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (dur || 0.1));
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + (dur || 0.1) + 0.01);
  } catch(e) {}
}

// Game state
var STATE = { MENU: 0, SELECT: 1, COUNTDOWN: 2, FIGHT: 3, GAMEOVER: 4 };
var gameState = STATE.MENU;
var frame = 0;

// Characters - originais, estilo Smash Bros
var CHARS = [
  {name:'HEROI', color:'#3355cc', dark:'#223399', light:'#6688ff', accent:'#cc3333', speed:5, jump:14, weight:1.0, power:1.0, type:'espada'},
  {name:'ESPRITA', color:'#44aa44', dark:'#227722', light:'#88dd88', accent:'#ddaa44', speed:6.5, jump:15, weight:0.85, power:0.85, type:'arco'},
  {name:'SAMURAI', color:'#cc3333', dark:'#992222', light:'#ff6666', accent:'#ddaa44', speed:5.5, jump:14, weight:1.1, power:1.15, type:'katana'},
  {name:'MAGO', color:'#8833cc', dark:'#662299', light:'#bb88ff', accent:'#ffdd44', speed:4, jump:13, weight:0.9, power:1.25, type:'feitiço'},
  {name:'GLADIADOR', color:'#cc9933', dark:'#996622', light:'#ddbb66', accent:'#aa3333', speed:3.5, jump:11, weight:1.6, power:1.45, type:'martelo'},
  {name:'NINJA', color:'#333333', dark:'#1a1a1a', light:'#777777', accent:'#cc3333', speed:7.5, jump:16, weight:0.8, power:0.9, type:'shuriken'}
];

// Platforms
var PLATFORMS = [
  {x:100, y:380, w:760, h:24},
  {x:200, y:275, w:130, h:14},
  {x:630, y:275, w:130, h:14},
  {x:370, y:195, w:220, h:14}
];

// Input
var keys = {};
var justPressed = {};

window.addEventListener('keydown', function(e) {
  keys[e.code] = true;
  if (!justPressed[e.code]) justPressed[e.code] = true;
  e.preventDefault();
  initAudio();
});

window.addEventListener('keyup', function(e) {
  keys[e.code] = false;
  e.preventDefault();
});

function clearJustPressed() {
  for (var k in justPressed) justPressed[k] = false;
}

// Players
var players = [];
var projectiles = [];
var effects = [];
var countdown = 0;
var winner = -1;
var shakeX = 0, shakeY = 0, shakeMag = 0;

// Selection
var selP1 = 0, selP2 = 1;
var lockedP1 = false, lockedP2 = false;

function newPlayer(charIdx, x, num) {
  return {
    x: x, y: 200, vx: 0, vy: 0,
    char: CHARS[charIdx],
    num: num,
    facing: num === 1 ? 1 : -1,
    damage: 0,
    stocks: 3,
    grounded: false,
    state: 'idle',
    stateTime: 0,
    canAct: true,
    invincible: 0,
    spawnTimer: 0,
    specialEnergy: 0,
    alive: true
  };
}

function startFight() {
  gameState = STATE.COUNTDOWN;
  countdown = 120;
  winner = -1;
  players = [
    newPlayer(selP1, W * 0.3, 1),
    newPlayer(selP2, W * 0.7, 2)
  ];
  projectiles = [];
  effects = [];
}

function applyHit(victim, attacker, baseDamage) {
  if (victim.invincible > 0 || !victim.alive || victim.stateTime > 0) return;

  var dmg = baseDamage * (1 + victim.damage / 100) * attacker.char.power;
  victim.damage = Math.min(999, victim.damage + dmg * 0.3);

  var knockDir = victim.x > attacker.x ? 1 : -1;
  var power = attacker.char.weight || 1;
  var knockX = knockDir * dmg * 0.2 * power;
  var knockY = -dmg * 0.15 * power * 0.6;

  victim.vx = knockX;
  victim.vy = knockY;
  victim.state = 'hit';
  victim.stateTime = 20;
  victim.canAct = false;
  victim.invincible = 5;

  // Effects
  effects.push({type:'spark', x: victim.x, y: victim.y - 15, life: 10, maxLife: 10, size: dmg * 0.3});
  for (var i = 0; i < 10; i++) {
    effects.push({type:'particle', x: victim.x, y: victim.y - 15,
      vx: (Math.random() - 0.5) * 10, vy: (Math.random() - 0.5) * 10,
      life: 20, color: ['#fff','#ff0','#f80'][Math.floor(Math.random()*3)], size: 3});
  }

  shakeMag = Math.min(dmg * 0.8, 20);

  if (dmg > 20) playSound(100, 0.25, 'sawtooth', 0.3);
  else playSound(200, 0.1, 'sawtooth', 0.2);

  victim.specialEnergy = Math.min(100, victim.specialEnergy + 10);
}

function killPlayer(p, killer) {
  p.stocks--;
  if (p.stocks <= 0) {
    p.alive = false;
    p.invincible = 0;
    playSound(150, 0.5, 'sawtooth', 0.3);
    shakeMag = 25;
    for (var i = 0; i < 40; i++) {
      effects.push({type:'particle', x: p.x, y: p.y,
        vx: (Math.random()-0.5)*20, vy: (Math.random()-0.5)*20,
        life: 40, color: ['#fff','#f00','#ff0'][Math.floor(Math.random()*3)], size: 5});
    }
  } else {
    p.spawnTimer = 60;
    p.damage = 0;
    p.x = W/2;
    p.y = 100;
    p.vx = 0;
    p.vy = 0;
    p.invincible = 60;
    p.state = 'idle';
    p.canAct = true;
  }
}

function doAttack(p, type) {
  if (!p.canAct && p.state !== 'idle') return;
  if (p.spawnTimer > 0) return;

  var c = p.char;
  var hitbox = null;

  switch(type) {
    case 'light':
      p.state = 'attack'; p.stateTime = 12;
      hitbox = {damage: 5, knockX: 4, knockY: -3, activeStart: 3, activeEnd: 8};
      p.specialEnergy = Math.min(100, p.specialEnergy + 5);
      break;
    case 'heavy':
      p.state = 'attack'; p.stateTime = 22;
      hitbox = {damage: 12, knockX: 8, knockY: -6, activeStart: 8, activeEnd: 16};
      p.specialEnergy = Math.min(100, p.specialEnergy + 12);
      break;
    case 'special':
      if (p.specialEnergy >= 100) {
        p.specialEnergy = 0;
        p.state = 'attack'; p.stateTime = 20;
        hitbox = {damage: 20, knockX: 12, knockY: -8, activeStart: 6, activeEnd: 14};
        // Fire projectile
        projectiles.push({
          x: p.x + p.facing * 35,
          y: p.y - 10,
          vx: p.facing * 8,
          vy: 0,
          owner: p.num,
          damage: 12,
          color: c.color,
          size: 10,
          life: 80,
          hit: false
        });
      } else {
        p.state = 'attack'; p.stateTime = 10;
        hitbox = {damage: 3, knockX: 2, knockY: -2, activeStart: 2, activeEnd: 6};
      }
      break;
    case 'upspecial':
      p.vy = -14;
      p.vx = p.facing * 4;
      p.grounded = false;
      p.state = 'attack'; p.stateTime = 15;
      hitbox = {damage: 8, knockX: 6, knockY: -5, activeStart: 4, activeEnd: 12};
      break;
  }

  if (hitbox) {
    p.attackData = {
      hitbox: hitbox,
      timer: p.stateTime,
      hasHit: false,
      created: frame
    };
  }
}

// Update players
function updatePlayers() {
  for (var pi = 0; pi < players.length; pi++) {
    var p = players[pi];

    if (!p.alive) continue;

    // Spawn invincibility
    if (p.spawnTimer > 0) {
      p.spawnTimer--;
      continue;
    }

    var c = p.char;

    // Invincibility countdown
    if (p.invincible > 0) p.invincible--;

    // State timer
    if (p.stateTime > 0) {
      p.stateTime--;
      if (p.stateTime <= 0) {
        p.state = 'idle';
        p.canAct = true;
      }
    }

    // Attack hitbox timer
    if (p.attackData) {
      p.attackData.timer--;
      if (p.attackData.timer <= 0) {
        p.attackData = null;
      }
    }

    // Friction
    if (p.grounded) p.vx *= 0.85;
    else p.vx *= 0.92;

    // Gravity
    p.vy += 0.65;

    // Movement
    var moveX = 0;
    if (p.num === 1) {
      if (keys['KeyA']) moveX = -1;
      if (keys['KeyD']) moveX = 1;

      if (justPressed['KeyW'] && p.grounded) {
        p.vy = -c.jump;
        p.grounded = false;
        playSound(350, 0.1, 'sine', 0.1);
      }
      if (justPressed['KeyJ']) doAttack(p, 'light');
      if (justPressed['KeyK']) doAttack(p, 'special');
      if (justPressed['KeyL']) doAttack(p, 'heavy');
      if (justPressed['KeyW'] && justPressed['KeyK'] && !p.grounded) doAttack(p, 'upspecial');
    } else {
      if (keys['ArrowLeft']) moveX = -1;
      if (keys['ArrowRight']) moveX = 1;

      if (justPressed['ArrowUp'] && p.grounded) {
        p.vy = -c.jump;
        p.grounded = false;
        playSound(350, 0.1, 'sine', 0.1);
      }
      if (justPressed['Digit1']) doAttack(p, 'light');
      if (justPressed['Digit2']) doAttack(p, 'special');
      if (justPressed['Digit3']) doAttack(p, 'heavy');
      if (justPressed['ArrowUp'] && justPressed['Digit2'] && !p.grounded) doAttack(p, 'upspecial');
    }

    if (moveX !== 0) {
      p.vx += moveX * c.speed * 0.4;
      p.facing = moveX;
    }

    // Clamp speed
    var maxSpeed = c.speed * 1.5;
    p.vx = Math.max(-maxSpeed, Math.min(maxSpeed, p.vx));

    // Apply velocity
    p.x += p.vx;
    p.y += p.vy;

    // Platform collision
    p.grounded = false;
    for (var i = 0; i < PLATFORMS.length; i++) {
      var plat = PLATFORMS[i];
      // Only land if falling and feet are near platform top
      if (p.vy >= 0 &&
          p.x > plat.x - 20 && p.x < plat.x + plat.w + 20 &&
          p.y + 20 >= plat.y && p.y + 20 <= plat.y + plat.h + 8) {
        p.y = plat.y - 20;
        p.vy = 0;
        p.grounded = true;
      }
    }

    // Stage boundaries
    if (p.x < 15) { p.x = 15; p.vx = 0; }
    if (p.x > W - 15) { p.x = W - 15; p.vx = 0; }

    // Fall off stage
    if (p.y > H + 60) {
      killPlayer(p, players[pi === 0 ? 1 : 0]);
    }

    // Check attack hitbox
    if (p.attackData && p.attackData.hitbox) {
      var hb = p.attackData.hitbox;
      if (frame >= p.attackData.created + hb.activeStart &&
          frame <= p.attackData.created + hb.activeEnd &&
          !p.attackData.hasHit) {

        var hbX = p.x + p.facing * 30;
        var hbY = p.y - 10;

        for (var ti = 0; ti < players.length; ti++) {
          var target = players[ti];
          if (target.num === p.num || !target.alive || target.invincible > 0 || target.spawnTimer > 0) continue;
          if (Math.abs(target.x - hbX) < 30 && Math.abs(target.y - hbY) < 25) {
            p.attackData.hasHit = true;
            applyHit(target, p, hb.damage);
            break;
          }
        }
      }
    }

    // Energy regen
    if (p.specialEnergy < 100) p.specialEnergy += 0.05;
  }
}

function updateProjectiles() {
  for (var i = projectiles.length - 1; i >= 0; i--) {
    var proj = projectiles[i];
    proj.x += proj.vx;
    proj.y += proj.vy;
    proj.life--;

    if (proj.life <= 0) {
      projectiles.splice(i, 1);
      continue;
    }

    // Check collision with players
    for (var j = 0; j < players.length; j++) {
      var p = players[j];
      if (p.num === proj.owner || !p.alive || p.invincible > 0) continue;
      if (Math.abs(p.x - proj.x) < 25 && Math.abs(p.y - proj.y) < 25) {
        applyHit(p, players[proj.owner === 1 ? 1 : 0], proj.damage);
        projectiles.splice(i, 1);
        break;
      }
    }
  }
}

function updateEffects() {
  for (var i = effects.length - 1; i >= 0; i--) {
    var e = effects[i];
    e.life--;
    if (e.type === 'particle') {
      e.x += e.vx;
      e.y += e.vy;
      e.vy += 0.1;
    }
    if (e.life <= 0) {
      effects.splice(i, 1);
    }
  }

  // Screen shake
  if (shakeMag > 0) {
    shakeX = (Math.random() - 0.5) * shakeMag;
    shakeY = (Math.random() - 0.5) * shakeMag;
    shakeMag *= 0.88;
    if (shakeMag < 0.5) { shakeMag = 0; shakeX = 0; shakeY = 0; }
  }
}

// Update game
function update() {
  frame++;

  switch(gameState) {
    case STATE.MENU:
      if (justPressed['Enter']) {
        gameState = STATE.SELECT;
        selP1 = 0; selP2 = 1;
        lockedP1 = false; lockedP2 = false;
        playSound(600, 0.1, 'sine', 0.2);
      }
      break;

    case STATE.SELECT:
      // P1 moves
      if (!lockedP1) {
        if (justPressed['KeyA']) { selP1 = (selP1 - 1 + CHARS.length) % CHARS.length; playSound(500, 0.05, 'sine', 0.1); }
        if (justPressed['KeyD']) { selP1 = (selP1 + 1) % CHARS.length; playSound(500, 0.05, 'sine', 0.1); }
        if (justPressed['Enter']) {
          lockedP1 = true;
          playSound(700, 0.1, 'sine', 0.2);
          if (selP1 === selP2) {
            selP2 = (selP2 + 1) % CHARS.length;
          }
        }
      }
      // P2 moves
      if (!lockedP2) {
        if (justPressed['ArrowLeft']) { selP2 = (selP2 - 1 + CHARS.length) % CHARS.length; playSound(500, 0.05, 'sine', 0.1); }
        if (justPressed['ArrowRight']) { selP2 = (selP2 + 1) % CHARS.length; playSound(500, 0.05, 'sine', 0.1); }
        if (justPressed['Enter']) {
          lockedP2 = true;
          playSound(700, 0.1, 'sine', 0.2);
          if (selP2 === selP1) {
            selP1 = (selP1 + 1) % CHARS.length;
          }
        }
      }
      // Start
      if (lockedP1 && lockedP2 && justPressed['Enter']) {
        startFight();
      }
      break;

    case STATE.COUNTDOWN:
      countdown--;
      if (countdown === 60 || countdown === 30) playSound(440, 0.1, 'square', 0.15);
      if (countdown <= 0) {
        gameState = STATE.FIGHT;
        playSound(600, 0.08, 'square', 0.2);
        playSound(800, 0.15, 'square', 0.2);
      }
      break;

    case STATE.FIGHT:
      updatePlayers();
      updateProjectiles();
      updateEffects();

      // Check stocks
      var alive1 = players[0].alive && players[0].stocks > 0;
      var alive2 = players[1].alive && players[1].stocks > 0;

      if (!alive1 || !alive2) {
        if (alive1 && !alive2) { winner = 0; }
        else if (!alive1 && alive2) { winner = 1; }
        else { winner = -1; } // draw

        if (winner >= 0) {
          gameState = STATE.GAMEOVER;
          playSound(500, 0.15, 'sine', 0.15);
          setTimeout(function() { playSound(700, 0.2, 'sine', 0.15); }, 150);
        }
      }

      // Check damage KO
      for (var i = 0; i < players.length; i++) {
        if (players[i].damage >= 999 && players[i].alive) {
          killPlayer(players[i], players[1 - i]);
        }
      }
      break;

    case STATE.GAMEOVER:
      updateEffects();
      if (justPressed['Enter']) {
        gameState = STATE.MENU;
        winner = -1;
        players = [];
        projectiles = [];
        effects = [];
      }
      break;
  }

  clearJustPressed();
}

// Render
function draw() {
  ctx.save();
  ctx.translate(shakeX, shakeY);

  switch(gameState) {
    case STATE.MENU:
      drawMenu();
      break;
    case STATE.SELECT:
      drawSelect();
      break;
    case STATE.COUNTDOWN:
      drawStage();
      drawCountdown();
      drawPlayers();
      break;
    case STATE.FIGHT:
      drawStage();
      drawEffects();
      drawProjectiles();
      drawPlayers();
      drawHUD();
      break;
    case STATE.GAMEOVER:
      drawStage();
      drawEffects();
      drawProjectiles();
      drawPlayers();
      drawHUD();
      drawGameOver();
      break;
  }

  ctx.restore();
}

function drawMenu() {
  // Background
  ctx.fillStyle = '#0a0a20';
  ctx.fillRect(0, 0, W, H);

  // Animated particles
  for (var i = 0; i < 30; i++) {
    var px = (Math.sin(frame * 0.005 + i * 2.1) * 0.5 + 0.5) * W;
    var py = (Math.cos(frame * 0.004 + i * 1.7) * 0.5 + 0.5) * H;
    var col = 'hsla(' + ((frame * 2 + i * 30) % 360) + ',70%,60%,0.15)';
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(px, py, 15 + Math.sin(frame * 0.03 + i) * 8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = 'center';

  // Title
  ctx.font = 'bold 52px Arial';
  ctx.fillStyle = '#fff';
  ctx.shadowColor = '#0af';
  ctx.shadowBlur = 25;
  ctx.fillText('SUPER SMASH', W/2, H * 0.3);
  ctx.font = 'bold 60px Arial';
  ctx.fillStyle = '#f44';
  ctx.shadowColor = '#f44';
  ctx.shadowBlur = 20;
  ctx.fillText('BROS MVP', W/2, H * 0.3 + 65);
  ctx.shadowBlur = 0;

  ctx.font = '18px Arial';
  ctx.fillStyle = '#888';
  ctx.fillText('Um lutador de plataforma inspirado em Smash Bros', W/2, H * 0.3 + 105);

  // Blinking text
  if (Math.sin(frame * 0.06) > -0.3) {
    ctx.font = 'bold 24px Arial';
    ctx.fillStyle = '#fff';
    ctx.fillText('PRESSIONE ENTER PARA COMECAR', W/2, H * 0.7);
  }

  ctx.font = '14px Arial';
  ctx.fillStyle = '#666';
  ctx.fillText('P1: WASD + J/K/L  |  P2: Setas + 1/2/3', W/2, H * 0.8);
}

function drawSelect() {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.font = 'bold 30px Arial';
  ctx.fillStyle = '#fff';
  ctx.fillText('ESCOLHA SEUS LUTADORES', W/2, 45);

  var cols = 3, rows = 2;
  var bw = 240, bh = 160;
  var spacing = 20;
  var totalW = cols * bw + (cols - 1) * spacing;
  var startX = (W - totalW) / 2 + bw / 2;
  var startY = 80;

  for (var i = 0; i < CHARS.length; i++) {
    var col = i % cols;
    var row = Math.floor(i / cols);
    var cx = startX + col * (bw + spacing) - bw / 2;
    var cy = startY + row * (bh + spacing) - bh / 2;
    var ch = CHARS[i];

    var isP1 = !lockedP1 && selP1 === i;
    var isP2 = !lockedP2 && selP2 === i;
    var isLocked1 = lockedP1 && selP1 === i;
    var isLocked2 = lockedP2 && selP2 === i;

    // Box
    ctx.fillStyle = '#2a2a40';
    ctx.fillRect(cx - bw/2, cy - bh/2, bw, bh);

    // Border
    if (isP1) {
      ctx.strokeStyle = '#4f4';
      ctx.lineWidth = 4;
    } else if (isP2) {
      ctx.strokeStyle = '#f44';
      ctx.lineWidth = 4;
    } else if (isLocked1) {
      ctx.strokeStyle = '#4f4';
      ctx.lineWidth = 3;
    } else if (isLocked2) {
      ctx.strokeStyle = '#f44';
      ctx.lineWidth = 3;
    } else {
      ctx.strokeStyle = '#555';
      ctx.lineWidth = 2;
    }
    ctx.strokeRect(cx - bw/2, cy - bh/2, bw, bh);

    // Character preview - mini detailed version
    ctx.save();
    ctx.translate(cx, cy - 18);
    ctx.scale(1.4, 1.4);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 16, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = ch.dark;
    ctx.fillRect(-7, 2, 5, 14);
    ctx.fillRect(2, 2, 5, 14);
    ctx.fillStyle = '#222';
    ctx.fillRect(-8, 12, 7, 5);
    ctx.fillRect(1, 12, 7, 5);

    // Body
    ctx.fillStyle = ch.color;
    ctx.fillRect(-11, -18, 22, 22);
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(-11, 2, 22, 3);
    ctx.fillStyle = '#ff0';
    ctx.fillRect(-3, 2, 5, 3);

    // Head
    ctx.fillStyle = ch.skin || ch.light;
    ctx.fillRect(-9, -32, 18, 16);

    // Character-specific head gear
    switch(ch.type) {
      case 'sword':
        ctx.fillStyle = ch.dark;
        ctx.fillRect(-10, -34, 20, 6);
        ctx.fillStyle = ch.accent;
        ctx.fillRect(-3, -38, 5, 6);
        break;
      case 'bow':
        ctx.fillStyle = '#ddaa33';
        ctx.fillRect(-10, -34, 20, 6);
        ctx.fillStyle = ch.skin || ch.light;
        ctx.beginPath();
        ctx.moveTo(-9, -30);
        ctx.lineTo(-16, -38);
        ctx.lineTo(-9, -24);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(9, -30);
        ctx.lineTo(16, -38);
        ctx.lineTo(9, -24);
        ctx.fill();
        ctx.fillStyle = ch.accent;
        ctx.fillRect(-11, -30, 22, 3);
        break;
      case 'katana':
        ctx.fillStyle = '#222';
        ctx.beginPath();
        ctx.arc(0, -28, 12, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = ch.accent;
        ctx.beginPath();
        ctx.moveTo(0, -44);
        ctx.lineTo(-7, -32);
        ctx.lineTo(7, -32);
        ctx.fill();
        break;
      case 'staff':
        ctx.fillStyle = ch.dark;
        ctx.beginPath();
        ctx.moveTo(0, -48);
        ctx.lineTo(-13, -32);
        ctx.lineTo(13, -32);
        ctx.fill();
        ctx.fillStyle = ch.accent;
        ctx.fillRect(-4, -42, 3, 3);
        ctx.fillRect(2, -38, 3, 3);
        break;
      case 'hammer':
        ctx.fillStyle = '#999';
        ctx.beginPath();
        ctx.arc(0, -28, 13, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = ch.accent;
        for (var si = 0; si < 3; si++) {
          ctx.fillRect(-4 + si * 4, -42, 2, 12);
        }
        break;
      case 'shuriken':
        ctx.fillStyle = '#222';
        ctx.fillRect(-10, -34, 20, 10);
        ctx.fillStyle = ch.accent;
        ctx.fillRect(-8, -28, 16, 4);
        ctx.fillStyle = '#fff';
        ctx.fillRect(-5, -27, 4, 2);
        ctx.fillRect(1, -27, 4, 2);
        break;
    }

    // Eyes
    ctx.fillStyle = '#fff';
    ctx.fillRect(-4, -26, 5, 4);
    ctx.fillRect(3, -26, 5, 4);
    ctx.fillStyle = '#000';
    ctx.fillRect(-2, -25, 3, 3);
    ctx.fillRect(5, -25, 3, 3);

    // Weapon
    ctx.fillStyle = '#aaa';
    ctx.fillRect(11, -14, 14, 2);
    ctx.fillStyle = '#ff0';
    ctx.fillRect(9, -16, 4, 6);

    ctx.restore();

    // Name
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Arial';
    ctx.fillText(ch.name, cx, cy + 5);
    ctx.font = '11px Arial';
    ctx.fillStyle = '#aaa';
    ctx.fillText('SPD:' + Math.round(ch.speed*4) + ' JMP:' + ch.jump + ' PWR:' + Math.round(ch.power*100) + '%', cx, cy + 22);

    // Lock indicators
    if (isLocked1) {
      ctx.fillStyle = '#4f4';
      ctx.font = 'bold 16px Arial';
      ctx.fillText('P1', cx, cy - bh/2 + 14);
    }
    if (isLocked2) {
      ctx.fillStyle = '#f44';
      ctx.font = 'bold 16px Arial';
      ctx.fillText('P2', cx, cy - bh/2 + 14);
    }

    // Arrow indicators
    if (isP1) {
      ctx.fillStyle = '#4f4';
      ctx.font = 'bold 18px Arial';
      ctx.fillText('>>', cx - bw/2 - 20, cy + 5);
    }
    if (isP2) {
      ctx.fillStyle = '#f44';
      ctx.font = 'bold 18px Arial';
      ctx.fillText('<<', cx + bw/2 + 10, cy + 5);
    }
  }

  // Instructions
  ctx.fillStyle = '#aaa';
  ctx.font = '14px Arial';
  if (!lockedP1) {
    ctx.fillStyle = '#4f4';
    ctx.fillText('P1: A/D para navegar', W * 0.25, H - 35);
  } else {
    ctx.fillStyle = '#4f4';
    ctx.fillText('P1: ' + CHARS[selP1].name, W * 0.25, H - 35);
  }

  if (!lockedP2) {
    ctx.fillStyle = '#f44';
    ctx.fillText('P2: <- -> para navegar', W * 0.75, H - 35);
  } else {
    ctx.fillStyle = '#f44';
    ctx.fillText('P2: ' + CHARS[selP2].name, W * 0.75, H - 35);
  }

  if (lockedP1 && lockedP2) {
    if (Math.sin(frame * 0.08) > -0.3) {
      ctx.fillStyle = '#ff0';
      ctx.font = 'bold 18px Arial';
      ctx.fillText('>>> PRESSIONE ENTER PARA LUTAR <<<', W/2, H - 10);
    }
  }
}

function drawStage() {
  // Background
  var grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#1a1a3e');
  grad.addColorStop(1, '#0a0a1e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Stars
  ctx.fillStyle = '#fff';
  for (var i = 0; i < 40; i++) {
    var sx = (i * 137.5 + frame * 0.02) % W;
    var sy = (i * 97.3) % 280;
    ctx.globalAlpha = 0.2 + Math.sin(frame * 0.03 + i) * 0.15;
    ctx.fillRect(sx, sy, 1, 1);
  }
  ctx.globalAlpha = 1;

  // Platforms
  for (var i = 0; i < PLATFORMS.length; i++) {
    var p = PLATFORMS[i];
    ctx.fillStyle = '#3a3a5e';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#5a5a8e';
    ctx.fillRect(p.x, p.y, p.w, 3);
    // Glow
    ctx.fillStyle = 'rgba(80,80,200,0.15)';
    ctx.fillRect(p.x, p.y - 2, p.w, 3);
  }
}

// ==================== CHARACTERS DETALHADOS ====================
function drawPlayer(p) {
  if (p.spawnTimer > 0 && Math.floor(p.spawnTimer / 4) % 2 === 0) {
    ctx.globalAlpha = 0.4;
  }
  if (p.invincible > 0 && Math.floor(frame / 3) % 2 === 0) {
    ctx.globalAlpha = 0.4;
  }

  var x = p.x;
  var y = p.y;
  var c = p.char;
  var f = p.facing;
  var isAttacking = p.attackData && p.attackData.hitbox &&
    frame >= p.attackData.created + p.attackData.hitbox.activeStart &&
    frame <= p.attackData.created + p.attackData.hitbox.activeEnd;
  var isHurt = p.state === 'hit' && p.stateTime > 0;

  ctx.save();
  ctx.translate(x, y);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Leg color
  var legColor = c.dark;

  if (isHurt) {
    // Shake when hurt
    ctx.translate((Math.random()-0.5)*3, (Math.random()-0.5)*3);
  }

  // Legs
  var legSpread = p.grounded ? Math.sin(frame * 0.15) * 2 : -3;
  ctx.fillStyle = legColor;
  ctx.fillRect(-8, -4, 6, 14);
  ctx.fillRect(2, -4, 6, 14);
  // Boots
  ctx.fillStyle = '#222';
  ctx.fillRect(-9 + legSpread, 8, 8, 5);
  ctx.fillRect(1 - legSpread, 8, 8, 5);

  // Body
  ctx.fillStyle = c.color;
  ctx.fillRect(-12, -28, 24, 26);
  // Belt
  ctx.fillStyle = '#8B4513';
  ctx.fillRect(-12, -4, 24, 4);
  ctx.fillStyle = '#ff0';
  ctx.fillRect(-3, -4, 6, 4);

  // Arms with animation
  var armAngle = 0;
  if (isAttacking) armAngle = f * 1.2;
  else if (p.grounded) armAngle = Math.sin(frame * 0.1) * 0.2;

  // Left arm
  ctx.save();
  ctx.translate(-14, -22);
  ctx.rotate(armAngle + 0.3);
  ctx.fillStyle = c.color;
  ctx.fillRect(-3, 0, 6, 16);
  ctx.fillStyle = c.skin || c.light;
  ctx.fillRect(-3, 14, 6, 5); // hand
  ctx.restore();

  // Right arm
  ctx.save();
  ctx.translate(14, -22);
  ctx.rotate(-armAngle - 0.3);
  ctx.fillStyle = c.color;
  ctx.fillRect(-3, 0, 6, 16);
  ctx.fillStyle = c.skin || c.light;
  ctx.fillRect(-3, 14, 6, 5); // hand
  ctx.restore();

  // Weapon based on character type
  ctx.save();
  ctx.translate(f * 14, -22);
  ctx.rotate(-armAngle - 0.3);
  switch(c.type) {
    case 'sword': // Hero - sword
      ctx.fillStyle = '#aaa';
      ctx.fillRect(0, -2, f * 28, 4);
      ctx.fillStyle = '#ff0';
      ctx.fillRect(-3, -5, 6, 10);
      ctx.fillStyle = c.accent;
      ctx.fillRect(-5, -6, 3, 12);
      break;
    case 'bow': // Elf - bow
      ctx.fillStyle = '#8B4513';
      ctx.beginPath();
      ctx.arc(0, 8, 14, -Math.PI * 0.6, Math.PI * 0.6);
      ctx.strokeStyle = '#8B4513';
      ctx.lineWidth = 3;
      ctx.stroke();
      // String
      ctx.strokeStyle = '#ddd';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(-Math.PI*0.6)*14, 8 + Math.sin(-Math.PI*0.6)*14);
      ctx.lineTo(Math.cos(Math.PI*0.6)*14, 8 + Math.sin(Math.PI*0.6)*14);
      ctx.stroke();
      break;
    case 'katana': // Samurai - katana
      ctx.fillStyle = '#ddd';
      ctx.fillRect(0, -2, f * 32, 3);
      ctx.fillStyle = '#333';
      ctx.fillRect(0, -3, 8, 5);
      ctx.fillStyle = c.accent;
      ctx.fillRect(8, -4, 3, 7);
      break;
    case 'staff': // Mage - staff
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(0, -20, 3, 30);
      ctx.fillStyle = c.accent;
      ctx.beginPath();
      ctx.arc(1.5, -24, 6, 0, Math.PI * 2);
      ctx.fill();
      // Glow
      ctx.globalAlpha = 0.3 + Math.sin(frame * 0.2) * 0.2;
      ctx.fillStyle = c.accent;
      ctx.beginPath();
      ctx.arc(1.5, -24, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      break;
    case 'hammer': // Gladiator - hammer
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(0, -5, f * 24, 4);
      ctx.fillStyle = '#888';
      ctx.fillRect(f * 22, -10, f * 12, 16);
      ctx.fillStyle = '#666';
      ctx.fillRect(f * 22, -10, f * 12, 4);
      break;
    case 'shuriken': // Ninja - shuriken
      ctx.fillStyle = '#999';
      ctx.beginPath();
      for (var si = 0; si < 4; si++) {
        var sa = (si / 4) * Math.PI * 2 + frame * 0.3;
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(sa) * 10, Math.sin(sa) * 10);
        ctx.lineTo(Math.cos(sa + 0.4) * 4, Math.sin(sa + 0.4) * 4);
      }
      ctx.fill();
      break;
  }
  ctx.restore();

  // Head
  var headY = -40;
  ctx.fillStyle = c.skin || c.light;
  ctx.fillRect(-10, headY, 20, 16);

  // Hair/helmet per character type
  switch(c.type) {
    case 'sword': // Hero - helmet with plume
      ctx.fillStyle = c.dark;
      ctx.fillRect(-11, headY - 4, 22, 8);
      ctx.fillRect(-8, headY - 8, 4, 6);
      ctx.fillRect(4, headY - 8, 4, 6);
      // Plume
      ctx.fillStyle = c.accent;
      ctx.fillRect(-2, headY - 12, 4, 6);
      ctx.fillRect(-4, headY - 10, 2, 4);
      ctx.fillRect(2, headY - 10, 2, 4);
      break;
    case 'bow': // Elf - pointy ears and hair
      ctx.fillStyle = '#ddaa33';
      ctx.fillRect(-10, headY - 3, 20, 8);
      // Pointy ears
      ctx.fillStyle = c.skin || c.light;
      ctx.beginPath();
      ctx.moveTo(-10, headY);
      ctx.lineTo(-18, headY - 8);
      ctx.lineTo(-10, headY + 8);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(10, headY);
      ctx.lineTo(18, headY - 8);
      ctx.lineTo(10, headY + 8);
      ctx.fill();
      // Headband
      ctx.fillStyle = c.accent;
      ctx.fillRect(-12, headY - 2, 24, 3);
      break;
    case 'katana': // Samurai - helmet with crest
      ctx.fillStyle = '#222';
      ctx.beginPath();
      ctx.arc(0, headY + 2, 13, Math.PI, 0);
      ctx.fill();
      // Visor
      ctx.fillStyle = '#333';
      ctx.fillRect(-12, headY - 4, 24, 4);
      // Crest
      ctx.fillStyle = c.accent;
      ctx.beginPath();
      ctx.moveTo(0, headY - 16);
      ctx.lineTo(-8, headY - 6);
      ctx.lineTo(8, headY - 6);
      ctx.fill();
      break;
    case 'staff': // Mage - pointed hat
      ctx.fillStyle = c.dark;
      ctx.fillRect(-12, headY - 3, 24, 8);
      // Pointy top
      ctx.beginPath();
      ctx.moveTo(0, headY - 28);
      ctx.lineTo(-14, headY - 3);
      ctx.lineTo(14, headY - 3);
      ctx.fill();
      // Stars on hat
      ctx.fillStyle = c.accent;
      ctx.fillRect(-5, headY - 18, 2, 2);
      ctx.fillRect(3, headY - 12, 2, 2);
      break;
    case 'hammer': // Gladiator - helmet with crest
      ctx.fillStyle = '#999';
      ctx.beginPath();
      ctx.arc(0, headY + 2, 14, Math.PI, 0);
      ctx.fill();
      // Crest
      ctx.fillStyle = c.accent;
      for (var gi = 0; gi < 3; gi++) {
        ctx.fillRect(-3 + gi * 3, headY - 14, 2, 12);
      }
      // Face guard
      ctx.fillStyle = '#777';
      ctx.fillRect(-12, headY, 24, 3);
      break;
    case 'shuriken': // Ninja - mask and hood
      ctx.fillStyle = '#222';
      ctx.fillRect(-11, headY - 3, 22, 12);
      // Eye opening
      ctx.fillStyle = c.accent;
      ctx.fillRect(-9, headY + 3, 18, 5);
      // Eye slits
      ctx.fillStyle = '#fff';
      ctx.fillRect(-6, headY + 4, 5, 3);
      ctx.fillRect(1, headY + 4, 5, 3);
      ctx.fillStyle = '#000';
      ctx.fillRect(-4 + f * 2, headY + 4, 2, 3);
      ctx.fillRect(3 + f * 2, headY + 4, 2, 3);
      break;
  }

  // Eyes (for characters without full masks)
  if (c.type !== 'shuriken') {
    ctx.fillStyle = '#fff';
    ctx.fillRect(f * 2 - 6, headY + 3, 6, 5);
    ctx.fillRect(f * 2 + 2, headY + 3, 6, 5);
    ctx.fillStyle = '#000';
    ctx.fillRect(f * 2 - 4 + f * 2, headY + 4, 3, 3);
    ctx.fillRect(f * 2 + 4 + f * 2, headY + 4, 3, 3);
  }

  // Mouth
  if (isHurt) {
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(f * 2, headY + 10, 3, 0, Math.PI);
    ctx.fill();
  } else {
    ctx.fillStyle = '#000';
    ctx.fillRect(f * 2 - 2, headY + 9, 4, 2);
  }

  ctx.restore();

  // Attack effect (hitspark)
  if (isAttacking) {
    ctx.save();
    ctx.translate(f * 30, -15);
    ctx.fillStyle = '#fff';
    ctx.globalAlpha = 0.8;
    for (var hi = 0; hi < 5; hi++) {
      var ha = (hi / 5) * Math.PI * 2 + frame * 0.5;
      var hr = 8 + Math.sin(frame * 0.3 + hi) * 4;
      ctx.fillRect(Math.cos(ha) * hr - 2, Math.sin(ha) * hr - 2, 4, 4);
    }
    ctx.fillStyle = c.accent;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.globalAlpha = 1;
}

function drawPlayers() {
  for (var i = 0; i < players.length; i++) {
    if (players[i].alive) drawPlayer(players[i]);
  }
}

function drawHUD() {
  ctx.textAlign = 'left';

  for (var i = 0; i < players.length; i++) {
    var p = players[i];
    var isP1 = i === 0;
    var xBase = isP1 ? 20 : W - 270;

    // Background bar
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(xBase, 10, 250, 50);

    // Border
    ctx.strokeStyle = isP1 ? '#4f4' : '#f44';
    ctx.lineWidth = 2;
    ctx.strokeRect(xBase, 10, 250, 50);

    // Damage bar
    var dmgW = Math.min(p.damage / 4, 235);
    var col = p.damage < 100 ? '#4f4' : p.damage < 200 ? '#ff0' : '#f44';
    ctx.fillStyle = col;
    if (isP1) ctx.fillRect(xBase + 5, 12, dmgW, 46);
    else ctx.fillRect(xBase + 245 - dmgW, 12, dmgW, 46);

    // Name and damage
    ctx.fillStyle = '#000';
    ctx.font = 'bold 18px Arial';
    if (isP1) {
      ctx.fillText(p.char.name + '  ' + Math.floor(p.damage) + '%', xBase + 8, 35);
    } else {
      ctx.fillText(p.char.name + '  ' + Math.floor(p.damage) + '%', xBase + 240 - (p.char.name + '  ' + Math.floor(p.damage) + '%').length * 6, 35);
    }

    // Stocks
    for (var s = 0; s < p.stocks; s++) {
      var sx = isP1 ? xBase + 8 + s * 22 : xBase + 240 - s * 22;
      ctx.fillStyle = '#ff0';
      ctx.beginPath();
      ctx.arc(sx, 50, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#aa0';
      ctx.beginPath();
      ctx.arc(sx, 50, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Special energy bar
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(xBase + 5, 62, 235, 4);
    var eCol = p.specialEnergy >= 100 ? '#ff0' : '#44f';
    if (isP1) ctx.fillStyle = eCol;
    else ctx.fillStyle = eCol;
    if (isP1) ctx.fillRect(xBase + 5, 62, p.specialEnergy * 2.35, 4);
    else ctx.fillRect(xBase + 235 - p.specialEnergy * 2.35, 62, p.specialEnergy * 2.35, 4);

    if (p.specialEnergy >= 100) {
      ctx.fillStyle = '#ff0';
      ctx.font = 'bold 10px Arial';
      if (isP1) ctx.fillText('ESPECIAL PRONTO!', xBase + 5, 74);
      else ctx.fillText('ESPECIAL PRONTO!', xBase + 200, 74);
    }
  }
}

function drawCountdown() {
  ctx.textAlign = 'center';

  if (countdown > 60) {
    var num = Math.ceil((countdown - 60) / 30);
    if (num >= 1 && num <= 3) {
      var progress = (countdown % 30) / 30;
      var scale = 1 + progress * 0.3;
      ctx.font = 'bold ' + Math.round(80 * scale) + 'px Arial';
      ctx.fillStyle = '#fff';
      ctx.shadowColor = '#0af';
      ctx.shadowBlur = 20;
      ctx.fillText(num.toString(), W/2, H/2 + 25);
      ctx.shadowBlur = 0;
    }
  } else if (countdown <= 0 && countdown > -25) {
    var scale = 1 + Math.min(-countdown, 20) / 25 * 0.2;
    ctx.font = 'bold ' + Math.round(90 * scale) + 'px Arial';
    ctx.fillStyle = '#ff0';
    ctx.shadowColor = '#f80';
    ctx.shadowBlur = 30;
    ctx.fillText('LUTE!', W/2, H/2 + 30);
    ctx.shadowBlur = 0;
  }
}

function drawGameOver() {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';

  if (winner >= 0 && players[winner]) {
    var w = players[winner];
    ctx.font = 'bold 50px Arial';
    ctx.fillStyle = w.char.color;
    ctx.shadowColor = w.char.color;
    ctx.shadowBlur = 20;
    ctx.fillText(w.char.name + ' VENCEU!', W/2, H/2 - 20);
    ctx.shadowBlur = 0;
    ctx.font = '22px Arial';
    ctx.fillStyle = '#fff';
    if (Math.sin(frame * 0.08) > -0.3) {
      ctx.fillText('PRESSIONE ENTER PARA JOGAR NOVAMENTE', W/2, H/2 + 30);
    }
  } else {
    ctx.font = 'bold 40px Arial';
    ctx.fillStyle = '#fff';
    ctx.fillText('EMPATE!', W/2, H/2);
    ctx.font = '22px Arial';
    ctx.fillStyle = '#aaa';
    ctx.fillText('Pressione ENTER para jogar novamente', W/2, H/2 + 40);
  }
}

function drawProjectiles() {
  for (var i = 0; i < projectiles.length; i++) {
    var p = projectiles[i];
    ctx.save();
    ctx.globalAlpha = Math.min(p.life / 20, 1);

    // Glow
    ctx.fillStyle = p.color;
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size + 5, 0, Math.PI * 2);
    ctx.fill();

    // Core
    ctx.globalAlpha = 1;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function drawEffects() {
  for (var i = 0; i < effects.length; i++) {
    var e = effects[i];
    var alpha = Math.min(e.life / 10, 1);

    if (e.type === 'spark') {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size * (e.life / e.maxLife), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff0';
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size * 0.6 * (e.life / e.maxLife), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (e.type === 'particle') {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = e.color;
      ctx.fillRect(e.x - e.size/2, e.y - e.size/2, e.size, e.size);
      ctx.restore();
    }
  }
}

// Main loop
function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

// Start!
console.log('Smash Bros MVP ready! Press ENTER to start.');
gameLoop();
