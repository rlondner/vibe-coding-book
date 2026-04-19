const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score-display');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreDisplay = document.getElementById('final-score');

// Game State
let gameState = 'START'; // START, PLAYING, GAMEOVER
let score = 0;
let frames = 0;

// Game Constants
const GRAVITY = 0.25;
const JUMP = -5.5;
const PIPE_SPEED = 2;
const PIPE_WIDTH = 50;
const PIPE_GAP = 120;
const BIRD_RADIUS = 12;

// Entities
const bird = {
    x: 50,
    y: 150,
    velocity: 0,
    radius: BIRD_RADIUS,
    
    draw() {
        ctx.fillStyle = '#f1c40f'; // Yellow bird
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.closePath();
        
        // Eye
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(this.x + 4, this.y - 4, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.closePath();
        
        // Pupil
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(this.x + 5, this.y - 4, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.closePath();
    },
    
    update() {
        this.velocity += GRAVITY;
        this.y += this.velocity;
        
        // Floor collision
        if (this.y + this.radius >= canvas.height) {
            this.y = canvas.height - this.radius;
            gameOver();
        }
        
        // Ceiling collision (optional, but good for feel)
        if (this.y - this.radius <= 0) {
            this.y = this.radius;
            this.velocity = 0;
        }
    },
    
    flap() {
        this.velocity = JUMP;
    },
    
    reset() {
        this.y = 150;
        this.velocity = 0;
    }
};

const pipes = {
    items: [],
    
    draw() {
        ctx.fillStyle = '#2ecc71'; // Green pipes
        for (let i = 0; i < this.items.length; i++) {
            let p = this.items[i];
            
            // Top pipe
            ctx.fillRect(p.x, 0, PIPE_WIDTH, p.topHeight);
            // Top pipe cap
            ctx.fillRect(p.x - 2, p.topHeight - 10, PIPE_WIDTH + 4, 10);
            
            // Bottom pipe
            ctx.fillRect(p.x, p.topHeight + PIPE_GAP, PIPE_WIDTH, canvas.height - (p.topHeight + PIPE_GAP));
            // Bottom pipe cap
            ctx.fillRect(p.x - 2, p.topHeight + PIPE_GAP, PIPE_WIDTH + 4, 10);
        }
    },
    
    update() {
        // Add new pipes
        if (frames % 100 === 0) {
            // Min height for a pipe is 50, max is canvas height - gap - 50
            let minPipeHeight = 50;
            let maxPipeHeight = canvas.height - PIPE_GAP - minPipeHeight;
            let topHeight = Math.floor(Math.random() * (maxPipeHeight - minPipeHeight + 1)) + minPipeHeight;
            
            this.items.push({
                x: canvas.width,
                topHeight: topHeight,
                passed: false
            });
        }
        
        for (let i = 0; i < this.items.length; i++) {
            let p = this.items[i];
            p.x -= PIPE_SPEED;
            
            // Collision Detection
            // Check if bird x overlaps with pipe x
            if (bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + PIPE_WIDTH) {
                // Check if bird y overlaps with top or bottom pipe
                if (bird.y - bird.radius < p.topHeight || bird.y + bird.radius > p.topHeight + PIPE_GAP) {
                    gameOver();
                }
            }
            
            // Score update
            if (p.x + PIPE_WIDTH < bird.x && !p.passed) {
                score++;
                scoreDisplay.innerText = score;
                p.passed = true;
            }
            
            // Remove off-screen pipes
            if (p.x + PIPE_WIDTH < 0) {
                this.items.shift();
                i--; // Adjust index since we removed an element
            }
        }
    },
    
    reset() {
        this.items = [];
    }
};

// Functions
function draw() {
    // Clear canvas / Draw background
    ctx.fillStyle = '#70c5ce';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw Ground (Optional, simple green rect at bottom)
    ctx.fillStyle = '#ded895'; // Sandy color
    ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
    ctx.fillStyle = '#73bf2e'; // Grass top
    ctx.fillRect(0, canvas.height - 20, canvas.width, 5);

    pipes.draw();
    bird.draw();
}

function update() {
    if (gameState !== 'PLAYING') return;
    
    bird.update();
    pipes.update();
}

function loop() {
    update();
    draw();
    frames++;
    requestAnimationFrame(loop);
}

function handleInput() {
    if (gameState === 'START') {
        startGame();
        bird.flap();
    } else if (gameState === 'PLAYING') {
        bird.flap();
    } else if (gameState === 'GAMEOVER') {
        resetGame();
    }
}

function startGame() {
    gameState = 'PLAYING';
    startScreen.classList.add('hidden');
}

function gameOver() {
    gameState = 'GAMEOVER';
    gameOverScreen.classList.remove('hidden');
    finalScoreDisplay.innerText = score;
}

function resetGame() {
    bird.reset();
    pipes.reset();
    score = 0;
    frames = 0;
    scoreDisplay.innerText = score;
    gameOverScreen.classList.add('hidden');
    gameState = 'START';
    startScreen.classList.remove('hidden');
    draw(); // Draw initial state
}

// Event Listeners
document.addEventListener('keydown', function(e) {
    if (e.code === 'Space') {
        handleInput();
    }
});

document.addEventListener('mousedown', function() {
    handleInput();
});

document.addEventListener('touchstart', function(e) {
    e.preventDefault(); // Prevent double firing on some devices
    handleInput();
}, {passive: false});

// Initial draw
draw();
loop();
