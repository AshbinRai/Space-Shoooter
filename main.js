import Game from './Game.js';

window.addEventListener('load', () => {
    const canvas = document.getElementById('canvas');
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const game = new Game(canvas);
    game.start();
    addPauseScreenStyle();

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        if (game && game.player) {
            game.width = canvas.width;
            game.height = canvas.height;
            game.player.canvasWidth = canvas.width;
            game.player.canvasHeight = canvas.height;
        }
    });
});

function addPauseScreenStyle() {
    const style = document.createElement('style');
    style.textContent = `
        .pause-screen {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: none;
            justify-content: center;
            align-items: center;
            z-index: 1000;
            color: #00ffff;
            font-size: 48px;
            font-weight: bold;
            font-family: 'Courier New', monospace;
        }
        
        .pause-screen.active {
            display: flex;
        }
    `;
    document.head.appendChild(style);
}
