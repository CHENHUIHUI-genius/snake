

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const nameInputContainer = document.getElementById('nameInputContainer');
const gameArea = document.getElementById('gameArea');
const playerNameInput = document.getElementById('playerName');
const startGameButton = document.getElementById('startGame');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [
    {x: 10, y: 10}
];
let food = {
    x: Math.floor(Math.random() * tileCount),
    y: Math.floor(Math.random() * tileCount)
};
let velocityX = 0;
let velocityY = 0;
let score = 0;
let playerName = '';
let gameLoopInterval;

// Initialize the game
document.addEventListener('DOMContentLoaded', function() {
    // Initialize database on first load
    initializeDatabase();

    // Load and display leaderboard
    loadLeaderboard();

    // Set up start game button
    startGameButton.addEventListener('click', startGame);
    playerNameInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            startGame();
        }
    });

    // Enable/disable start button based on input
    playerNameInput.addEventListener('input', function() {
        startGameButton.disabled = !this.value.trim();
    });

    // Set up mobile control buttons
    setupMobileControls();
});

// Initialize database function
async function initializeDatabase() {
    try {
        const response = await fetch('/api/init-db', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (response.ok) {
            console.log('Database initialized successfully');
        } else {
            console.log('Database may already be initialized');
        }
    } catch (error) {
        console.log('Database initialization note:', error);
    }
}

async function startGame() {
    const name = playerNameInput.value.trim();
    if (!name) {
        alert('Please enter your name!');
        return;
    }

    playerName = name;

    // Hide name input, show game area
    nameInputContainer.style.display = 'none';
    gameArea.style.display = 'block';

    // Reset game state
    snake = [{x: 10, y: 10}];
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    velocityX = 0;
    velocityY = 0;
    score = 0;
    scoreElement.textContent = score;

    // Start game loop
    if (gameLoopInterval) {
        clearInterval(gameLoopInterval);
    }
    gameLoopInterval = setInterval(gameLoop, 100);
}

function gameLoop() {
    // Clear canvas
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Move snake
    const head = {x: snake[0].x + velocityX, y: snake[0].y + velocityY};
    snake.unshift(head);

    // Check if snake ate food
    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreElement.textContent = score;
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
    } else {
        snake.pop();
    }

    // Draw food (circular bean)
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        gridSize / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Add a subtle shadow/highlight for 3D effect
    ctx.fillStyle = '#ff8e8e';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2 - 2,
        food.y * gridSize + gridSize / 2 - 2,
        gridSize / 6,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Draw snake with modern styling
    snake.forEach((segment, index) => {
        const x = segment.x * gridSize;
        const y = segment.y * gridSize;

        // Create gradient for snake body
        const gradient = ctx.createLinearGradient(x, y, x + gridSize, y + gridSize);
        if (index === 0) {
            // Snake head - darker green
            gradient.addColorStop(0, '#2ecc71');
            gradient.addColorStop(1, '#27ae60');
        } else {
            // Snake body - lighter green with gradient
            gradient.addColorStop(0, '#27ae60');
            gradient.addColorStop(1, '#2ecc71');
        }

        ctx.fillStyle = gradient;

        // Draw rounded rectangle for snake body
        const radius = 4;
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + gridSize - radius, y);
        ctx.quadraticCurveTo(x + gridSize, y, x + gridSize, y + radius);
        ctx.lineTo(x + gridSize, y + gridSize - radius);
        ctx.quadraticCurveTo(x + gridSize, y + gridSize, x + gridSize - radius, y + gridSize);
        ctx.lineTo(x + radius, y + gridSize);
        ctx.quadraticCurveTo(x, y + gridSize, x, y + gridSize - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        ctx.fill();

        // Add a subtle border
        ctx.strokeStyle = '#219a52';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Add eyes to snake head
        if (index === 0) {
            ctx.fillStyle = 'white';
            const eyeSize = 3;
            const eyeOffset = 5;

            // Left eye
            ctx.beginPath();
            ctx.arc(x + eyeOffset, y + eyeOffset, eyeSize, 0, Math.PI * 2);
            ctx.fill();

            // Right eye
            ctx.beginPath();
            ctx.arc(x + gridSize - eyeOffset, y + eyeOffset, eyeSize, 0, Math.PI * 2);
            ctx.fill();

            // Eye pupils
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.arc(x + eyeOffset, y + eyeOffset, eyeSize * 0.6, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.arc(x + gridSize - eyeOffset, y + eyeOffset, eyeSize * 0.6, 0, Math.PI * 2);
            ctx.fill();
        }
    });

    // Game over conditions
    if (
        head.x < 0 || head.x >= tileCount ||
        head.y < 0 || head.y >= tileCount ||
        snake.slice(1).some(segment => segment.x === head.x && segment.y === head.y)
    ) {
        gameOver();
    }
}

async function gameOver() {
    // Clear the game loop
    clearInterval(gameLoopInterval);

    // Save score to database
    try {
        await saveScoreToDatabase(playerName, score);
        alert(`Game Over! Score: ${score}\nYour score has been saved to the database!`);
        // Refresh leaderboard to show the new score
        await loadLeaderboard();
    } catch (error) {
        console.error('Failed to save score:', error);
        alert(`Game Over! Score: ${score}\nFailed to save score to database.`);
    }

    // Show name input again for new game
    nameInputContainer.style.display = 'block';
    gameArea.style.display = 'none';
    playerNameInput.value = '';
    startGameButton.disabled = true;
}

// Keyboard controls
document.addEventListener('keydown', e => {
    // Only handle controls when game is active
    if (gameArea.style.display !== 'block') return;

    switch(e.key) {
        case 'ArrowUp':
            if (velocityY !== 1) {
                velocityX = 0;
                velocityY = -1;
            }
            break;
        case 'ArrowDown':
            if (velocityY !== -1) {
                velocityX = 0;
                velocityY = 1;
            }
            break;
        case 'ArrowLeft':
            if (velocityX !== 1) {
                velocityX = -1;
                velocityY = 0;
            }
            break;
        case 'ArrowRight':
            if (velocityX !== -1) {
                velocityX = 1;
                velocityY = 0;
            }
            break;
    }
});

// Database functions
async function saveScoreToDatabase(playerName, score) {
    // Use Next.js API route to save score to database
    const response = await fetch('/api/save-score', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            playerName: playerName,
            score: score
        })
    });

    if (!response.ok) {
        throw new Error('Failed to save score');
    }

    return await response.json();
}

// Leaderboard functions
async function loadLeaderboard() {
    try {
        const response = await fetch('/api/top-scores');
        if (response.ok) {
            const scores = await response.json();
            displayLeaderboard(scores);
        } else {
            console.error('Failed to load leaderboard');
            displayLeaderboard([]);
        }
    } catch (error) {
        console.error('Error loading leaderboard:', error);
        displayLeaderboard([]);
    }
}

function displayLeaderboard(scores) {
    const leaderboardList = document.getElementById('leaderboardList');
    if (!scores || scores.length === 0) {
        leaderboardList.innerHTML = '<p>No scores yet. Be the first!</p>';
        return;
    }

    const listHtml = scores.map((score, index) => `
        <div class="leaderboard-item">
            <span class="leaderboard-rank">#${index + 1}</span>
            <span class="leaderboard-name">${escapeHtml(score.playerName)}</span>
            <span class="leaderboard-score">${score.score}</span>
        </div>
    `).join('');

    leaderboardList.innerHTML = listHtml;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Mobile controls setup
function setupMobileControls() {
    const upBtn = document.getElementById('upBtn');
    const downBtn = document.getElementById('downBtn');
    const leftBtn = document.getElementById('leftBtn');
    const rightBtn = document.getElementById('rightBtn');

    // Prevent default touch behavior
    [upBtn, downBtn, leftBtn, rightBtn].forEach(btn => {
        btn.addEventListener('touchstart', function(e) {
            e.preventDefault();
        });
    });

    // Arrow key functions
    upBtn.addEventListener('touchstart', () => changeDirection(0, -1));
    downBtn.addEventListener('touchstart', () => changeDirection(0, 1));
    leftBtn.addEventListener('touchstart', () => changeDirection(-1, 0));
    rightBtn.addEventListener('touchstart', () => changeDirection(1, 0));

    // Prevent continuous movement on touch hold
    upBtn.addEventListener('touchend', stopDirection);
    downBtn.addEventListener('touchend', stopDirection);
    leftBtn.addEventListener('touchend', stopDirection);
    rightBtn.addEventListener('touchend', stopDirection);
}

function changeDirection(x, y) {
    if (gameArea.style.display !== 'block') return;

    if (x === 0 && y === -1 && velocityY !== 1) {
        velocityX = 0;
        velocityY = -1;
    } else if (x === 0 && y === 1 && velocityY !== -1) {
        velocityX = 0;
        velocityY = 1;
    } else if (x === -1 && y === 0 && velocityX !== 1) {
        velocityX = -1;
        velocityY = 0;
    } else if (x === 1 && y === 0 && velocityX !== -1) {
        velocityX = 1;
        velocityY = 0;
    }
}

function stopDirection() {
    // This function can be used to stop movement if needed
    // For now, we rely on the direction change logic
}
