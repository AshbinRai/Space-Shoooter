import Player from './Player.js';
import Enemy from './Enemy.js';
import Particle from './Particle.js';

class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;

        this.score = 0;
        this.lives = 3;
        this.wave = 1;
        this.enemiesDestroyed = 0;
        this.gameOver = false;
        this.isPaused = false;

        this.player = new Player(this.width, this.height);
        this.enemies = [];
        this.playerBullets = [];
        this.enemyBullets = [];
        this.particles = [];
        
        this.waveSize = 5;
        this.enemiesToSpawn = 0;
        this.waveActive = false;
        this.waveComplete = false;
        this.waveCompleteTime = 0;

        this.lastSpawnTime = 0;
        this.spawnInterval = 2000;
        this.waveStartTime = 0;
        
        this.deathMessages = [
            "SHIP DESTROYED!",
            "YOU WERE HIT!",
            "ENEMY FIRE!",
            "CRITICAL DAMAGE!",
            "MISSION FAILED!"
        ];
        this.showDeathMessage = false;
        this.deathMessage = "";
        this.deathMessageTime = 0;
        
        this.scoreElement = document.getElementById('score');
        this.livesElement = document.getElementById('lives');
        this.waveElement = document.getElementById('wave');
        this.healthFill = document.getElementById('healthFill');
        this.deathMessageElement = document.getElementById('deathMessage');
        this.waveMessageElement = document.getElementById('waveMessage');
        
        this.setupEventListeners();
        
        this.startWave();
    }

    setupEventListeners() {
        this.canvas.addEventListener('click', (e) => {
            if (!this.gameOver && !this.isPaused) {
                const bullet = this.player.shoot();
                if (bullet) {
                    this.playerBullets.push(bullet);
                    this.playSound('./audio/laser-shot-ingame-230500.ogg', 0.3);
                }
            }
        });
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && !this.gameOver && !this.isPaused) {
                e.preventDefault();
                const bullet = this.player.shoot();
                if (bullet) {
                    this.playerBullets.push(bullet);
                    this.playSound('./audio/laser-shot-ingame-230500.ogg', 0.3);
                }
            }
            
            if (e.code === 'KeyP') {
                this.togglePause();
            }
        });

        window.addEventListener('resize', () => {
            this.width = window.innerWidth;
            this.height = window.innerHeight;
            this.canvas.width = this.width;
            this.canvas.height = this.height;
            this.player.canvasWidth = this.width;
            this.player.canvasHeight = this.height;
        });
    }

    playSound(src, volume = 1) {
        try {
            const audio = new Audio(src);
            audio.volume = volume;
            audio.play().catch(() => {});
        } catch (error) {

        }
    }

    startWave() {
        this.waveActive = true;
        this.waveComplete = false;
        this.enemiesToSpawn = this.waveSize;
        this.lastSpawnTime = Date.now();

        this.waveMessageElement.textContent = `WAVE ${this.wave}`;
        this.waveMessageElement.style.opacity = '1';
        this.waveElement.textContent = this.wave;
        
        setTimeout(() => {
            this.waveMessageElement.style.opacity = '0';
        }, 2000);
    }

    spawnEnemy() {
        if (this.enemiesToSpawn <= 0) return;
        
        const enemyTypes = ['basic', 'fast', 'tank'];
        let typeWeights = [0.7, 0.2, 0.1];
        
        if (this.wave > 3) {
            typeWeights = [0.6, 0.2, 0.2];
        }
        if (this.wave > 6) {
            typeWeights = [0.5, 0.2, 0.3];
        }
        
        const rand = Math.random();
        let type = 'basic';
        if (rand < typeWeights[0]) type = 'basic';
        else if (rand < typeWeights[0] + typeWeights[1]) type = 'fast';
        else type = 'tank';
        
        const x = Math.random() * (this.width - 100) + 50;
        const enemy = new Enemy(x, -50, type);
        this.enemies.push(enemy);
        this.enemiesToSpawn--;
    }

    completeWave() {
        if (this.waveComplete) return;
        
        this.waveComplete = true;
        this.waveActive = false;
        this.waveCompleteTime = Date.now();
        
        this.wave++;
        this.waveSize = Math.min(15, 5 + (this.wave - 1) * 2);
        this.spawnInterval = Math.max(800, 2000 - (this.wave - 1) * 100);
        
        setTimeout(() => {
            this.startWave();
        }, 3000);
    }

    checkCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    createExplosion(x, y, color, count = 15) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color, 5));
        }
    }

    update() {
        if (this.isPaused || this.gameOver) return;
        this.player.update();

        if (this.waveActive && !this.waveComplete) {
            const currentTime = Date.now();
            if (currentTime - this.lastSpawnTime > this.spawnInterval && 
                this.enemiesToSpawn > 0) {
                this.spawnEnemy();
                this.lastSpawnTime = currentTime;
            }
            
            if (this.enemiesToSpawn === 0 && this.enemies.length === 0) {
                this.completeWave();
            }
        }
        
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            enemy.update();
            
            if (enemy.shouldShoot() && this.player.isAlive) {
                const bullet = enemy.shoot();
                this.enemyBullets.push(bullet);
                this.playSound('./audio/laser-shot-ingame-230500.ogg', 0.2);
            }
            
            if (this.player.isAlive && this.checkCollision(enemy.getBounds(), this.player.getBounds())) {
                enemy.isAlive = false;
                this.player.takeDamage(50);
                this.createExplosion(enemy.x, enemy.y, '#ff3333', 20);
                if (!this.player.isAlive) {
                    this.playerDeath();
                }
            }
            
            if (enemy.isOffScreen(this.height)) {
                this.enemies.splice(i, 1);
            }
        }
        
        for (let i = this.playerBullets.length - 1; i >= 0; i--) {
            const bullet = this.playerBullets[i];
            bullet.update();
            
            for (let j = this.enemies.length - 1; j >= 0; j--) {
                const enemy = this.enemies[j];
                if (this.checkCollision(bullet.getBounds(), enemy.getBounds())) {
                    const destroyed = enemy.takeDamage(bullet.damage);
                    
                    if (destroyed) {
                        this.score += enemy.value;
                        this.enemiesDestroyed++;
                        this.createExplosion(enemy.x, enemy.y, '#ffff00', 25);
                        this.playSound('./audio/epic-cinematic-explosion-454857.ogg', 0.2);
                        this.enemies.splice(j, 1);
                        
                        if (this.score >= 5000 && Math.floor(this.score / 5000) > Math.floor((this.score - enemy.value) / 5000)) {
                            this.lives++;
                        }
                    } else {
                        this.createExplosion(bullet.x, bullet.y, '#ff9900', 8);
                    }
                    
                    this.playerBullets.splice(i, 1);
                    break;
                }
            }
            
            if (bullet.isOffScreen()) {
                this.playerBullets.splice(i, 1);
            }
        }
        
        for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
            const bullet = this.enemyBullets[i];
            bullet.update();

            if (this.player.isAlive && this.checkCollision(bullet.getBounds(), this.player.getBounds())) {
                const died = this.player.takeDamage(bullet.damage);
                this.createExplosion(bullet.x, bullet.y, bullet.color, 10);
                this.enemyBullets.splice(i, 1);
                
                if (died) {
                    this.playerDeath();
                }
            }
        
            if (bullet.isOffScreen(this.height)) {
                this.enemyBullets.splice(i, 1);
            }
        }
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update();
            if (!this.particles[i].isAlive()) {
                this.particles.splice(i, 1);
            }
        }

        this.updateHUD();
    }

    playerDeath() {
        this.lives--;
        this.createExplosion(this.player.x, this.player.y, '#ff0000', 50);
        this.playSound('./audio/epic-cinematic-explosion-454857.ogg', 0.5);
        
        this.deathMessage = this.deathMessages[Math.floor(Math.random() * this.deathMessages.length)];
        this.showDeathMessage = true;
        this.deathMessageTime = 120;
        
        this.deathMessageElement.textContent = this.deathMessage;
        this.deathMessageElement.style.opacity = '1';
        
        if (this.lives > 0) {
            setTimeout(() => {
                this.player.respawn();
                this.deathMessageElement.style.opacity = '0';
                this.showDeathMessage = false;
            }, 2000);
        } else {
            this.gameOver = true;
            this.showFinalGameOver();
        }
    }

    showFinalGameOver() {
        this.deathMessageElement.textContent = `GAME OVER\n${this.deathMessage}\nFINAL SCORE: ${this.score}\n\nRefresh page to play again`;
        this.deathMessageElement.style.fontSize = '36px';
        this.deathMessageElement.style.lineHeight = '1.5';
        this.deathMessageElement.style.whiteSpace = 'pre-line';
        this.deathMessageElement.style.opacity = '1';
        this.deathMessageElement.classList.add('game-over');

        this.deathMessageElement.style.textAlign = 'center';
        this.deathMessageElement.style.width = '100%';
    }

    updateHUD() {
        this.scoreElement.textContent = this.score;
        this.livesElement.textContent = this.lives;
        if (this.player.health > 0) {
            const healthPercent = this.player.health / this.player.maxHealth;
            this.healthFill.style.width = `${healthPercent * 100}%`;

            let healthColor;
            if (healthPercent > 0.6) {
                healthColor = 'linear-gradient(90deg, #00ff00, #00cc00)';
            } else if (healthPercent > 0.3) {
                healthColor = 'linear-gradient(90deg, #ffff00, #ffcc00)';
            } else {
                healthColor = 'linear-gradient(90deg, #ff0000, #cc0000)';
            }
            this.healthFill.style.background = healthColor;
        } else {
            this.healthFill.style.width = '0%';
        }
        if (this.showDeathMessage && this.deathMessageTime > 0) {
            this.deathMessageTime--;
            if (this.deathMessageTime === 0 && !this.gameOver) {
                this.deathMessageElement.style.opacity = '0';
                this.deathMessageElement.classList.remove('game-over');
            }
        }
    }

    draw() {
        if (this.gameOver) {
            return;
        }
        
        this.ctx.save();
        
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        this.particles.forEach(particle => particle.draw(this.ctx));
        
        this.enemyBullets.forEach(bullet => bullet.draw(this.ctx));
        
        this.playerBullets.forEach(bullet => bullet.draw(this.ctx));
    
        this.enemies.forEach(enemy => enemy.draw(this.ctx));
        
        this.player.draw(this.ctx);
        
        this.ctx.restore();
        
        if (this.isPaused) {
            this.drawPauseScreen();
        }
    }

    drawPauseScreen() {
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.ctx.fillStyle = '#00ffff';
        this.ctx.font = 'bold 60px "Courier New", monospace';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('PAUSED', this.width / 2, this.height / 2);
        
        this.ctx.restore();
    }

    togglePause() {
        this.isPaused = !this.isPaused;
    }

    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }

    start() {
        this.gameLoop();
    }

    cleanup() {
        this.player.cleanup();
    }
}

export default Game;