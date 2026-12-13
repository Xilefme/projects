const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");

//begining of game or gameover
let state = "start";

let player, obstacles, score, spawnTimer, spawnInterval, speedMultiplier;
let lastTime = performance.now();

//highscore. loaded from localstorage
let best = 0;
try{
    best = Number(localStorage.getItem("dodgerBest")) || 0;
}catch (e){}
bestEl.textContent = best;

//Tracks which keys are currently held
const keys = {};

window.addEventListener("keydown", (e) => {
    keys[e.key.toLocaleLowerCase()] = true;

    //stop arrow keys and space from scrolling the page
    if (e.key === " " || e.key.startsWith("Arrow")) e.preventDefault();

    //space starts or restarts the game
    if (e.key === " " && state !== "playing") startGame();
});

window.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

function resetGame() {
    player = {
        w: 40,
        h: 30,
        x: canvas.width / 2 - 20,
        y: canvas.height - 60,
        speed: 320,
    };

    obstacles = [];
    score = 0;
    spawnTimer = 0;
    spawnInterval = 0.8;
    speedMultiplier = 1;
    scoreEl.textContent = 0;
}

function startGame() {
    resetGame();
    state = "playing";
}

function gameOver (){
    state = "gameover";
    const finalScore = Math.floor(score);
    if (finalScore > best){
        best = finalScore;
        bestEl.textContent = best;
        try {
            localStorage.setItem("dodgrBest", best);
        }catch (e) {}
    }
}

function spawnObstacle() {
    const size = 20 + Math.random() * 30;
    obstacles.push({
        w: size,
        h: size,
        x: Math.random() * (canvas.width - size),
        y: -size, 
        speed: 150 + Math.random() * 100
    });
}

//The collision check works by asking whether the rectangles overlap on both axes. If A's left edge is left of B's right edge, A's right edge is right of B's left edge, and the same vertically, they're overlapping.

function hits(a, b){
    return(
        a.x < b.x + b.w &&
        a.x + a.w > b.x &&
        a.y < b.y + b.h &&
        a.y + a.h > b.y
    );
}

function update(dt){
    if (keys["arrowleft"] || keys["a"]) player.x -= player.speed * dt;
    if (keys["arrowright"] || keys["d"]) player.x += player.speed * dt;

    //keep the player inside the canvas
    player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));

    //spawn obstacles on a timer
    spawnTimer += dt;
    if (spawnTimer >= spawnInterval){
        spawnTimer = 0;
        spawnObstacle();
    }

    //move obstacles down, then remove the ones that left the screen
    for(const o of obstacles) {
        o.y += o.speed * speedMultiplier * dt;
    }

    obstacles = obstacles.filter((o) => o.y < canvas.height);

    //collision
    for (const o of obstacles) {
        if (hits(player, o)){
            gameOver();
            return;
        }
    }

    //score and difficulty map
    //dt is delta time, the seconds since the last frame. Multiplying every movement by dt means the game runs at the same speed on a 60Hz and a 144Hz screen. Speed and spawn rate ramp up slowly, with Math.max setting a floor so spawning never becomes absurd.
    score += dt * 10;
    scoreEl.textContent = Math.floor(score);
    speedMultiplier += dt * 0.03;
    spawnInterval = Math.max(0.25, spawnInterval - dt * 0.01);
}

function draw() {
    //clear the previous frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    //player ship (a triangle)
    ctx.fillStyle = "#4dd0e1";
    ctx.beginPath();
    ctx.moveTo(player.x + player.w / 2, player.y);
    ctx.lineTo(player.x + player.w, player.y + player.h);
    ctx.lineTo(player.x, player.y + player.h);
    ctx.closePath();
    ctx.fill();

    //obstacles
    ctx.fillStyle = "#b0b0c0";
    for (const o of obstacles){
        ctx.fillRect(o.x, o.y, o.w, o.h);
    }

    //overlay texts for game start and over screens
    if (state !== "playing"){
        ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle =" #ffffff";
        ctx.textAlign = "center";

        ctx.font = "36px Arial";
        const title = state === "start" ? "SPACEDODGER" : "GAME OVER";
        ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 20);

        ctx.font = "20px Arial";
        if (state === "gameover"){
            ctx.fillText(
                "score: " + Math.floor(score),
                canvas.width / 2,
                canvas.height / 2 + 15
            );
        }
        ctx.fillText(
            "press space to play",
            canvas.width / 2,
            canvas.height / 2 +50
        );
    }
}

function loop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (state === "playing") update(dt);
    draw();

    requestAnimationFrame(loop);
}

resetGame();
requestAnimationFrame(loop);

//This is my very first created game project the time is 0327hrs 7/12/2026......
//It is Done
