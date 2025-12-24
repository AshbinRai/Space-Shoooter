class PlayerBullet {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 4;
        this.height = 12;
        this.speed = 10;
        this.color = '#00ffff';
        this.damage = 1;
    }

    update() {
        this.y -= this.speed;
    }

    draw(ctx) {
        ctx.save();
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.5, this.color);
        gradient.addColorStop(1, '#0066ff');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(this.x - this.width/2, this.y);
        ctx.lineTo(this.x + this.width/2, this.y);
        ctx.lineTo(this.x, this.y - 4);
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
    }

    isOffScreen() {
        return this.y < -this.height;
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

export default PlayerBullet;