// 获取DOM元素
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');

// 设置游戏参数
const gridSize = 20;
const canvasSize = 400;
canvas.width = canvasSize;
canvas.height = canvasSize;

// 游戏状态
let snake = [];
let food = {};
let direction = '';
let nextDirection = '';
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameSpeed = 150;
let gameInterval;
let isGameRunning = false;
let isPaused = false;

// 初始化游戏
function initGame() {
    // 重置游戏状态
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    direction = 'right';
    nextDirection = 'right';
    score = 0;
    updateScore();
    generateFood();
    drawGame();
}

// 生成食物
function generateFood() {
    let newFood;
    let onSnake;
    
    do {
        onSnake = false;
        // 在画布范围内随机生成食物位置
        newFood = {
            x: Math.floor(Math.random() * (canvasSize / gridSize)),
            y: Math.floor(Math.random() * (canvasSize / gridSize))
        };
        
        // 检查食物是否生成在蛇身上
        for (let segment of snake) {
            if (segment.x === newFood.x && segment.y === newFood.y) {
                onSnake = true;
                break;
            }
        }
    } while (onSnake);
    
    food = newFood;
}

// 绘制游戏
function drawGame() {
    // 清空画布
    ctx.clearRect(0, 0, canvasSize, canvasSize);
    
    // 绘制背景'晓'字
    ctx.fillStyle = 'rgba(102, 126, 234, 0.07)'; // 使用半透明的蓝色
    ctx.font = '300px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('晓', canvasSize / 2, canvasSize / 2);
    
    // 绘制背景网格
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= canvasSize; i += gridSize) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvasSize);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvasSize, i);
        ctx.stroke();
    }
    
    // 绘制蛇头
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(snake[0].x * gridSize, snake[0].y * gridSize, gridSize, gridSize);
    
    // 绘制蛇身
    ctx.fillStyle = '#8BC34A';
    for (let i = 1; i < snake.length; i++) {
        ctx.fillRect(snake[i].x * gridSize, snake[i].y * gridSize, gridSize, gridSize);
    }
    
    // 绘制食物
    ctx.fillStyle = '#FF5722';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        gridSize / 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
}

// 更新游戏状态
function updateGame() {
    if (isPaused) return;
    
    // 更新方向
    direction = nextDirection;
    
    // 获取蛇头位置
    let head = { x: snake[0].x, y: snake[0].y };
    
    // 根据方向移动蛇头
    switch (direction) {
        case 'up':
            head.y -= 1;
            break;
        case 'down':
            head.y += 1;
            break;
        case 'left':
            head.x -= 1;
            break;
        case 'right':
            head.x += 1;
            break;
    }
    
    // 检查边界碰撞
    if (head.x < 0 || head.x >= canvasSize / gridSize || 
        head.y < 0 || head.y >= canvasSize / gridSize) {
        gameOver();
        return;
    }
    
    // 检查自身碰撞
    for (let i = 0; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            gameOver();
            return;
        }
    }
    
    // 将新的蛇头添加到数组开头
    snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        // 增加分数
        score += 10;
        updateScore();
        // 生成新食物
        generateFood();
        // 随着分数增加，提高游戏速度
        if (score % 50 === 0 && gameSpeed > 50) {
            gameSpeed -= 10;
            clearInterval(gameInterval);
            gameInterval = setInterval(updateGame, gameSpeed);
        }
    } else {
        // 如果没吃到食物，移除尾部
        snake.pop();
    }
    
    // 绘制游戏
    drawGame();
}

// 更新分数显示
function updateScore() {
    scoreElement.textContent = score;
    if (score > highScore) {
        highScore = score;
        highScoreElement.textContent = highScore;
        localStorage.setItem('snakeHighScore', highScore);
    }
}

// 游戏结束
function gameOver() {
    isGameRunning = false;
    clearInterval(gameInterval);
    alert(`游戏结束！您的分数是: ${score}`);
    initGame();
}

// 开始游戏
function startGame() {
    if (!isGameRunning) {
        isGameRunning = true;
        isPaused = false;
        gameInterval = setInterval(updateGame, gameSpeed);
    }
}

// 暂停游戏
function pauseGame() {
    if (isGameRunning) {
        isPaused = !isPaused;
    }
}

// 重新开始游戏
function restartGame() {
    isGameRunning = false;
    clearInterval(gameInterval);
    initGame();
}

// 处理键盘输入
function handleKeyDown(e) {
    // 防止页面滚动
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
    }
    
    // 根据按键设置下一个方向
    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (direction !== 'down') {
                nextDirection = 'up';
            }
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (direction !== 'up') {
                nextDirection = 'down';
            }
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (direction !== 'right') {
                nextDirection = 'left';
            }
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (direction !== 'left') {
                nextDirection = 'right';
            }
            break;
        case ' ': // 空格暂停/继续
            pauseGame();
            break;
    }
}

// 添加触摸控制
function addTouchControls() {
    const touchContainer = document.createElement('div');
    touchContainer.className = 'touch-controls';
    
    const touchButtons = [
        { id: 'up', text: '↑' },
        { id: 'left', text: '←' },
        { id: 'down', text: '↓' },
        { id: 'right', text: '→' }
    ];
    
    // 创建空白元素以正确定位控制按钮
    const emptyDiv = document.createElement('div');
    touchContainer.appendChild(emptyDiv);
    
    touchButtons.forEach(btn => {
        const button = document.createElement('button');
        button.id = btn.id + 'Touch';
        button.className = 'touch-btn';
        button.textContent = btn.text;
        button.addEventListener('touchstart', (e) => {
            e.preventDefault();
            switch (btn.id) {
                case 'up':
                    if (direction !== 'down') nextDirection = 'up';
                    break;
                case 'down':
                    if (direction !== 'up') nextDirection = 'down';
                    break;
                case 'left':
                    if (direction !== 'right') nextDirection = 'left';
                    break;
                case 'right':
                    if (direction !== 'left') nextDirection = 'right';
                    break;
            }
        });
        touchContainer.appendChild(button);
    });
    
    document.querySelector('.game-container').appendChild(touchContainer);
}

// 初始化事件监听器
function initEventListeners() {
    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', pauseGame);
    restartBtn.addEventListener('click', restartGame);
    document.addEventListener('keydown', handleKeyDown);
    
    // 添加触摸控制
    addTouchControls();
}

// 初始化游戏
function init() {
    highScoreElement.textContent = highScore;
    initGame();
    initEventListeners();
}

// 启动游戏
window.addEventListener('load', init);