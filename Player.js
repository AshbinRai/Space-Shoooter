import PlayerBullet from './PlayerBullet.js';

class Player {
    constructor(canvasWidth, canvasHeight) {
        this.x = canvasWidth / 2;
        this.y = canvasHeight - 100;
        this.width = 50;
        this.height = 50;
        this.speed = 5;
        this.health = 100;
        this.maxHealth = 100;
        this.isAlive = true;
        this.hitFlash = 0;
        this.shootCooldown = 0;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;

        this.keys = {
            w: false,
            a: false,
            s: false,
            d: false
        };
        

        this.image = new Image();
        this.image.src = "./pics/ship.png";

        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleKeyUp = this.handleKeyUp.bind(this);
        
        window.addEventListener('keydown', this.handleKeyDown);
        window.addEventListener('keyup', this.handleKeyUp);
    }

    handleKeyDown(event) {
        switch(event.key.toLowerCase()) {
            case 'w': this.keys.w = true; break;
            case 'a': this.keys.a = true; break;
            case 's': this.keys.s = true; break;
            case 'd': this.keys.d = true; break;
        }
    }

    handleKeyUp(event) {
        switch(event.key.toLowerCase()) {
            case 'w': this.keys.w = false; break;
            case 'a': this.keys.a = false; break;
            case 's': this.keys.s = false; break;
            case 'd': this.keys.d = false; break;
        }
    }

    update() {
        if (!this.isAlive) return;
        
        if (this.shootCooldown > 0) {
            this.shootCooldown--;
        }
        
        if (this.hitFlash > 0) {
            this.hitFlash--;
        }
        
        if (this.keys.w && this.y > 0) this.y -= this.speed;
        if (this.keys.a && this.x > this.width/2) this.x -= this.speed;
        if (this.keys.s && this.y < this.canvasHeight - this.height) this.y += this.speed;
        if (this.keys.d && this.x < this.canvasWidth - this.width/2) this.x += this.speed;
    }

    draw(ctx) {
        if (!this.isAlive) return;
        
        ctx.save();

        if (this.hitFlash > 0) {
            ctx.globalAlpha = 0.6;
            ctx.filter = 'brightness(2)';
        }
        
        ctx.drawImage(
            this.image,
            0, 0, 618, 404,
            this.x - this.width/2,
            this.y - this.height/2,
            this.width,
            this.height
        );
        
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#00ffff';
        ctx.beginPath();
        ctx.ellipse(
            this.x,
            this.y + this.height/2 + 5,
            this.width/3,
            this.height/4,
            0, 0, Math.PI * 2
        );
        ctx.fill();
        
        ctx.restore();
    }

    shoot() {
        if (this.shootCooldown === 0 && this.isAlive) {
            this.shootCooldown = 10;
            return new PlayerBullet(this.x, this.y - this.height/2);
        }
        return null;
    }

    takeDamage(damage) {
        if (!this.isAlive || this.hitFlash > 0) return false;
        
        this.health -= damage;
        this.hitFlash = 15;
        
        if (this.health <= 0) {
            this.health = 0;
            this.isAlive = false;
            return true;
        }
        
        // Play hit sound
        const hitSound = new Audio('./audio/damage.mp3');
        hitSound.volume = 0.3;
        hitSound.play().catch(() => {});
        
        return false;
    }

    respawn() {
        this.x = this.canvasWidth / 2;
        this.y = this.canvasHeight - 100;
        this.health = this.maxHealth;
        this.isAlive = true;
        this.hitFlash = 30;
    }

    getBounds() {
        const hitboxScale = 0.7;
        return {
            x: this.x - (this.width * hitboxScale)/2,
            y: this.y - (this.height * hitboxScale)/2,
            width: this.width * hitboxScale,
            height: this.height * hitboxScale
        };
    }

    cleanup() {
        window.removeEventListener('keydown', this.handleKeyDown);
        window.removeEventListener('keyup', this.handleKeyUp);
    }
}

export default Player;