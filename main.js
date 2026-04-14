class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.bpm = 120;
        this.noteManager = null;
        this.audioManager = new AudioManager();
        
        this.hitLineY = 600;
        this.lanePositions = [];
        
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        
        this.keys = {};
        this.effects = [];
        
        this.running = false;
        this.gameTime = 0;
        this.maxGameTime = 60000;
        
        this.setupControls();
        this.calculateLanePositions();
    }

    calculateLanePositions() {
        const laneWidth = 120;
        const startX = (600 - 4 * laneWidth) / 2;
        
        for (let i = 0; i < 4; i++) {
            this.lanePositions.push({
                x: startX + i * laneWidth + laneWidth / 2,
                width: laneWidth
            });
        }
    }

    setupControls() {
        document.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            
            if (['d', 'f', 'j', 'k'].includes(key)) {
                const lane = ['d', 'f', 'j', 'k'].indexOf(key);
                this.handleHit(lane);
            }
            
            if (e.key === ' ' && !this.running) {
                this.start();
            }
            
            this.keys[key] = true;
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
    }

    handleHit(lane) {
        if (!this.running) return;
        
        this.audioManager.init();
        
        const result = this.noteManager.checkHit(lane, this.hitLineY);
        
        if (result) {
            const x = this.lanePositions[lane].x;
            this.effects.push(new HitEffect(x, this.hitLineY, result));
            
            this.audioManager.playHitSound(result);
            
            let scoreAdd = 0;
            if (result === 'perfect') {
                scoreAdd = 300;
                this.combo++;
            } else if (result === 'good') {
                scoreAdd = 100;
                this.combo++;
            } else if (result === 'bad') {
                scoreAdd = 50;
                this.combo = 0;
            }
            
            this.score += scoreAdd * (1 + this.combo / 10);
        } else {
            this.combo = 0;
        }
        
        if (this.combo > this.maxCombo) {
            this.maxCombo = this.combo;
        }
    }

    start() {
        this.audioManager.init();
        
        this.noteManager = new NoteManager(this.bpm);
        this.noteManager.start();
        
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.gameTime = 0;
        
        this.running = true;
        
        this.audioManager.playBGM();
        
        document.getElementById('startScreen').classList.add('hidden');
        document.getElementById('resultScreen').classList.add('hidden');
        
        this.gameLoop();
    }

    restart() {
        this.start();
    }

    update(deltaTime) {
        if (!this.running) return;
        
        this.gameTime += deltaTime;
        
        if (this.gameTime >= this.maxGameTime) {
            this.endGame();
            return;
        }
        
        this.noteManager.update();
        
        const missed = this.noteManager.checkMiss(this.hitLineY);
        if (missed > 0) {
            this.combo = 0;
            this.audioManager.playMissSound();
        }
        
        for (let i = this.effects.length - 1; i >= 0; i--) {
            this.effects[i].update();
            if (this.effects[i].life <= 0) {
                this.effects.splice(i, 1);
            }
        }
        
        this.updateUI();
    }

    draw() {
        this.ctx.fillStyle = '#1e3c72';
        this.ctx.fillRect(0, 0, 600, 700);
        
        this.drawBackground();
        
        this.drawLanes();
        this.drawHitLine();
        
        if (this.noteManager) {
            this.noteManager.draw(this.ctx, this.hitLineY);
        }
        
        for (const effect of this.effects) {
            effect.draw(this.ctx);
        }
        
        this.drawKeyHints();
    }

    drawBackground() {
        const time = Date.now() / 1000;
        
        for (let i = 0; i < 30; i++) {
            const x = (i * 137) % 600;
            const y = (i * 89 + time * 50) % 700;
            const size = 2 + (i % 3);
            
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            this.ctx.beginPath();
            this.ctx.arc(x, y, size, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    drawLanes() {
        const laneWidth = 120;
        
        for (let i = 0; i < 4; i++) {
            const x = this.lanePositions[i].x;
            
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
            this.ctx.fillRect(x - laneWidth / 2, 0, laneWidth, 700);
            
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.moveTo(x - laneWidth / 2, 0);
            this.ctx.lineTo(x - laneWidth / 2, 700);
            this.ctx.stroke();
            this.ctx.beginPath();
            this.ctx.moveTo(x + laneWidth / 2, 0);
            this.ctx.lineTo(x + laneWidth / 2, 700);
            this.ctx.stroke();
        }
    }

    drawHitLine() {
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 4;
        this.ctx.beginPath();
        this.ctx.moveTo(50, this.hitLineY);
        this.ctx.lineTo(550, this.hitLineY);
        this.ctx.stroke();
        
        this.ctx.shadowColor = '#fff';
        this.ctx.shadowBlur = 10;
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;
    }

    drawKeyHints() {
        const keys = ['D', 'F', 'J', 'K'];
        
        for (let i = 0; i < 4; i++) {
            const x = this.lanePositions[i].x;
            const y = this.hitLineY + 50;
            
            this.ctx.fillStyle = this.keys[keys[i].toLowerCase()] ? '#ff6b6b' : '#666';
            this.ctx.font = 'bold 24px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(keys[i], x, y);
        }
    }

    updateUI() {
        document.getElementById('score').textContent = Math.floor(this.score);
        document.getElementById('combo').textContent = this.combo;
    }

    endGame() {
        this.running = false;
        
        const maxScore = 100000;
        const percentage = this.score / maxScore * 100;
        
        let rating = 'D';
        if (percentage >= 95) rating = 'S';
        else if (percentage >= 90) rating = 'A';
        else if (percentage >= 80) rating = 'B';
        else if (percentage >= 70) rating = 'C';
        
        document.getElementById('finalScore').textContent = Math.floor(this.score);
        document.getElementById('maxCombo').textContent = this.maxCombo;
        document.getElementById('rating').textContent = rating;
        
        document.getElementById('resultScreen').classList.remove('hidden');
    }

    gameLoop() {
        if (!this.running) return;
        
        const deltaTime = 16.67;
        
        this.update(deltaTime);
        this.draw();
        
        requestAnimationFrame(() => this.gameLoop());
    }
}

const game = new Game();