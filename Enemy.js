import EnemyBullet from './EnemyBullet.js';

class Enemy {
    constructor(x, y, type = 'basic') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.width = 40;
        this.height = 40;
        this.health = 1;
        this.maxHealth = 1;
        this.speed = 1;
        
        this.shootChance = 0.002;

        this.canShoot = true;
        this.shootCooldown = 0;
        this.shootCooldownTime = 60;
        
        this.value = 100;
        this.isAlive = true;
        this.hitFlash = 0;
        this.setTypeProperties();
        this.image = new Image();
        this.image.src = "./pics/ship2.png";
    }

    setTypeProperties() {
        switch(this.type) {
            case 'fast':
                this.width = 30;
                this.height = 30;
                this.speed = 2.5;
                this.health = 1;
                this.maxHealth = 1;
                this.shootChance = 0.003;
                this.shootCooldownTime = 45;
                break;
            case 'tank':
                this.width = 60;
                this.height = 60;
                this.speed = 0.8;
                this.health = 3;
                this.maxHealth = 3;
                this.shootChance = 0.004;
                this.shootCooldownTime = 90;
                this.value = 250;
                break;
            default:
                this.width = 40;
                this.height = 40;
                this.speed = 1.5;
                this.health = 1;
                this.maxHealth = 1;
                this.shootChance = 0.002;
                this.shootCooldownTime = 75;
                this.value = 100;
        }
    }

    update() {
        this.y += this.speed;
        
        if (this.type === 'fast') {
            this.x += Math.sin(this.y * 0.05) * 1.5;
        }

        if (this.hitFlash > 0) {
            this.hitFlash--;
        }
    
        if (this.shootCooldown > 0) {
            this.shootCooldown--;
        } else {
            this.canShoot = true;
        }
    }

    draw(ctx) {
        ctx.save();
        

        if (this.hitFlash > 0) {
            ctx.globalAlpha = 0.7;
        }
        
        ctx.drawImage(
            this.image,
            0, 0, 500, 500,
            this.x - this.width/2,
            this.y - this.height/2,
            this.width,
            this.height
        );
        
        if (this.type === 'tank' && this.health < this.maxHealth) {
            const barWidth = 40;
            const barHeight = 5;
            const barX = this.x - barWidth/2;
            const barY = this.y - this.height/2 - 10;
            
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(barX, barY, barWidth, barHeight);
            
            const healthPercent = this.health / this.maxHealth;
            ctx.fillStyle = healthPercent > 0.5 ? '#00ff00' : 
                           healthPercent > 0.25 ? '#ffff00' : '#ff0000';
            ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 1;
            ctx.strokeRect(barX, barY, barWidth, barHeight);
        }
        
        ctx.restore();
    }

    takeDamage(damage) {
        this.health -= damage;
        this.hitFlash = 5;
        
        if (this.health <= 0) {
            this.isAlive = false;
            return true;
        }
        return false;
    }

    shouldShoot() {
        if (!this.canShoot) return false;
        const shouldShoot = Math.random() < this.shootChance;
        
        if (shouldShoot) {
            this.canShoot = false;
            this.shootCooldown = this.shootCooldownTime;
        }
        
        return shouldShoot;
    }

    shoot() {
        return new EnemyBullet(this.x, this.y, this.type);
    }

    isOffScreen(canvasHeight) {
        return this.y > canvasHeight + this.height;
    }

    getBounds() {
        return {
            x: this.x - this.width/2,
            y: this.y - this.height/2,
            width: this.width,
            height: this.height
        };
    }
}

export default Enemy;