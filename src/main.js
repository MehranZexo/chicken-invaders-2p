// src/main.js
import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene.js';

// حداقل اندازه برای اجازه بازی (رد کردن گوشی)
const MIN_W = 768;
const MIN_H = 500;

function checkSize() {
    const tooSmall = window.innerWidth < MIN_W || window.innerHeight < MIN_H;
    document.getElementById('too-small').style.display = tooSmall ? 'flex' : 'none';
}

// بررسی اولیه با inline script انجام شد، این فقط برای resize
window.addEventListener('resize', checkSize);

const config = {
    type: Phaser.AUTO,
    parent: 'game-root',
    width: 1280,
    height: 720,
    backgroundColor: '#000308',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [GameScene]
};

new Phaser.Game(config);