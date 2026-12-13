const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");

const CELL = 20;
const COLS = canvas.width / CELL;
const ROWS = canvas.height / CELL;

//"start", "playing", "gameover" or "won"
let state = "start";

let snake, dir, nextDir, food, score, stepMs, accumulator;
let lastTime = performance.now();

let best = 0;
try{
    best = Number(localStorage.getItem("snakeBest")) || 0;
}catch (e) {}
bestEl.textContent = best;

const DIRS = {
    arrowup: { x: 0, y: -1},
    w: { x: 0, y: -1},
    arrowdown: { x: 0, y: 1},
    s: { x: 0, y: 1},
    arrowleft: { x: -1, y: 0},
    a: { x: -1, y: 0},
    arrowright: { x: 1, y: 0},
    d: { x: 1, y: 0},
};

window.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();

    if (DIRS[key]) {
        e.preventDefault();
        const d = DIRS[key];
        //igoring a 180 degree turn coz it would run into its own neck

        if (state === "playing" && !(d.x === -dir.x && d.y === -dir.y)){
            nextDir = d;
        }
    }

    if (e.key === " "){
        e.preventDefault();
        if (state !== "playing") startGame();
    }
});

//game setup functions
function resetGame(){
    //index 0 is the head
snake = [
    { x: 10, y:10 },
    { x: 9, y:10 },
    { x: 8, y:10 },
];

dir = { x:1, y:0};
nextDir = dir;
score = 0;
stepMs = 140;
accumulator = 0;
scoreEl.textContent = 0;
placeFood();
}

function startGame() {
    resetGame();
    state = "playing";
}

function endGame(newState) {
    state = newState;
    if (score > best) {
        best = score;
        bestEl.textContent = best;
        try{
            localStorage.setItem("snakeBest", best);
        }catch (e) {}
    }
}

function placeFood () {
    const free = [];
    for (let y = 0; y < ROWS; y++){
        for (let x = 0; x < COLS; x++){
            if (!snake.some((s) => s.x === x && s.y === y)) free.push({x, y});
        }
    }
    food = free.length ? free[Math.floor(Math.random() * free.length)] : null;
}

function step(){
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y:snake[0].y + dir.y };

    //hit a wall

    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS){
        endGame("gameover");
        return;
    }

    const eating = food && head.x === food.x && head.y === food.y;

    //hit itself if not eating the tail cell is about to move away so moving into it is allowed

    const body = eating ? snake : snake.slice(0, -1);
    if(body.some((s) => s.x === head.x && s.y === head.y)){
        endGame("gameover");
        return;
    }

    snake.unshift(head);

    if (eating){
        score++;
        scoreEl.textContent = score;
        stepMs = Math.max(60, stepMs -3);
        placeFood();
        if (!food) endGame("won");
    }else {
        snake.pop();
    }
}

//The Drawing
function draw(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    //food
    if (food) {
        ctx.fillStyle = "#ef5350"
        ctx.beginPath();
        ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL / 2 - 2, 0, Math.PI * 2);
        ctx.fill();
    }

    snake.forEach((s, i) => {
        ctx.fillstyle = i === 0 ? "#b2ff59" : "#66bb6a";
        ctx.fillRect(s.x * CELL +1, s.y * CELL + 1, CELL - 2, CELL - 2);
    });

    //overlay for start / gameover / win
    if (state !== "playing") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";

        const titles = {start: "SNAKE", gameover: "GAME OVER", won: "YOU WIN!"};
        ctx.font = "36px Arial";
        ctx.fillText(titles[state], canvas.width / 2, canvas.height / 2 - 20);

        ctx.font = "20px Arial";
        if (state !== "start") {
            ctx.fillText("Score: " + score, canvas.width / 2, canvas.height / 2 + 15);
        }
        ctx.fillText("press space to play", canvas.width / 2, canvas.height / 2 + 50);
    }
}

//the loop
function loop(now) {
    const dt = now - lastTime;
    lastTime = now;

    if (state === "playing") {
        accumulator += Math.min(dt, 100);
        while (accumulator >= stepMs && state === "playing") {
        accumulator -= stepMs;
        step();
        }   
    }

    
draw();
requestAnimationFrame(loop);
}

resetGame();
requestAnimationFrame(loop);

//it is done Amen
//this is my mark on all my writings it's how I write
//It's a complete susccess very small bugs can kill the entire project I was missing an 'i' in 'playing' hence the struggle of finding where the bug was it was very hard to notice but here we are 