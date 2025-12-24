class EnemyBullet {
    constructor(x, y, type = 'basic') {
        this.x = x;
        this.y = y;
        this.width = 6;
        this.height = 15;
        this.type = type;
        switch(type) {
            case 'fast':
                this.speed = 3;
                this.color = '#ff9900';
                this.damage = 15;
                break;
            case 'tank':
                this.speed = 2;
                this.color = '#ff3366';
                this.damage = 25;
                this.width = 8;
                this.height = 20;
                break;
            default:
                this.speed = 2;
                this.color = '#ff3333';
                this.damage = 10;
        }
    }

    update() {
        this.y += this.speed;
    }

    draw(ctx) {
        ctx.save();
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;
        
        ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
        
        ctx.globalAlpha = 0.3;
        ctx.fillRect(this.x - this.width/4, this.y - 10, this.width/2, 10);
        
        ctx.restore();
    }

    isOffScreen(canvasHeight) {
        return this.y > canvasHeight;
    }

    getBounds() {
        return {
            x: this.x - this.width/2,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

export default EnemyBullet;