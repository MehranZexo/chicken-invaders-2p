// src/scenes/GameScene.js
import Phaser from 'phaser';
import { generateAllTextures } from '../gfx/textures.js';
import { getAudio } from '../audio/AudioManager.js';

const BULLET_SPEED = 680;
const FIRE_COOLDOWN_MS = 140;
const ENEMY_SPAWN_MS = 900;
const START_LIVES = 6;
const INVULN_MS = 1500;

export class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    create() {
        generateAllTextures(this);

        // ---- state ----
        this.score = 0;
        this.lives = START_LIVES;
        this.gameOver = false;

        // ---- audio ----
        this.audio = getAudio();
        this.input.keyboard.once('keydown', () => this.audio.init());
        this.input.once('pointerdown', () => this.audio.init());

        // ---- lighting (WebGL only) ----
        if (this.game.renderer.type === Phaser.WEBGL) {
            try {
                this.cameras.main.postFX.addBloom(0xffffff, 1, 1, 1.0, 1.2, 4);
                this.cameras.main.postFX.addVignette(0.5, 0.5, 0.85, 0.4);
            } catch (e) {
                console.warn('Camera postFX failed:', e);
            }
        }

        // ---- background ----
        this.bgFar = this.add
            .tileSprite(640, 360, 1280, 720, 'starfield_far')
            .setScrollFactor(0)
            .setDepth(-10);
        this.bgNear = this.add
            .tileSprite(640, 360, 1280, 720, 'starfield_near')
            .setScrollFactor(0)
            .setDepth(-9);

        // ---- pools ----
        this.bulletsP1 = this.physics.add.group({
            defaultKey: 'bullet_player1',
            maxSize: 40
        });
        this.bulletsP2 = this.physics.add.group({
            defaultKey: 'bullet_player2',
            maxSize: 40
        });
        this.enemies = this.physics.add.group({
            defaultKey: 'chicken1',
            maxSize: 60
        });

        // ---- players ----
        this.p1 = this.physics.add.sprite(400, 620, 'player1');
        this.p1.setCollideWorldBounds(true).setDepth(10);
        this.p1.body.setSize(40, 40);
        this.p1.lastShot = 0;
        this.p1.invulnUntil = 0;

        this.p2 = this.physics.add.sprite(880, 620, 'player2');
        this.p2.setCollideWorldBounds(true).setDepth(10);
        this.p2.body.setSize(40, 40);
        this.p2.lastShot = 0;
        this.p2.invulnUntil = 0;

        if (this.game.renderer.type === Phaser.WEBGL) {
            try {
                this.p1.preFX.addGlow(0x00aaff, 3, 0, false, 0.1);
                this.p2.preFX.addGlow(0x00ff88, 3, 0, false, 0.1);
            } catch (e) {
                console.warn('preFX failed:', e);
            }
        }

        // ---- effects ----
        this.muzzleFlash = this.add
            .particles(0, 0, 'particle', {
                lifespan: 140,
                speed: { min: 40, max: 140 },
                scale: { start: 0.45, end: 0 },
                alpha: { start: 0.9, end: 0 },
                blendMode: 'ADD',
                emitting: false
            })
            .setDepth(6);

        this.explosionEmitter = this.add
            .particles(0, 0, 'particle', {
                lifespan: 480,
                speed: { min: 80, max: 280 },
                scale: { start: 0.7, end: 0 },
                alpha: { start: 1, end: 0 },
                tint: [0xffaa00, 0xff6600, 0xffff00, 0xffffff],
                blendMode: 'ADD',
                emitting: false
            })
            .setDepth(4);

        this.shockwaveEmitter = this.add
            .particles(0, 0, 'shockwave', {
                lifespan: 380,
                speed: 0,
                scale: { start: 0.3, end: 2.6 },
                alpha: { start: 0.9, end: 0 },
                blendMode: 'ADD',
                emitting: false
            })
            .setDepth(3);

        // ---- keys ----
        this.p1Keys = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.UP,
            down: Phaser.Input.Keyboard.KeyCodes.DOWN,
            left: Phaser.Input.Keyboard.KeyCodes.LEFT,
            right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
            fire: Phaser.Input.Keyboard.KeyCodes.SPACE
        });
        this.p2Keys = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            fire: Phaser.Input.Keyboard.KeyCodes.F
        });
        this.restartKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);

        // ---- collisions ----
        this.physics.add.overlap(
            this.bulletsP1,
            this.enemies,
            (b, e) => this.onBulletHitEnemy(b, e)
        );
        this.physics.add.overlap(
            this.bulletsP2,
            this.enemies,
            (b, e) => this.onBulletHitEnemy(b, e)
        );
        this.physics.add.overlap(
            this.p1,
            this.enemies,
            (p, e) => this.onEnemyHitPlayer(e, this.p1)
        );
        this.physics.add.overlap(
            this.p2,
            this.enemies,
            (p, e) => this.onEnemyHitPlayer(e, this.p2)
        );

        // ---- HUD ----
        this.livesText = this.add
            .text(20, 20, '', {
                fontSize: '22px',
                color: '#88ff88',
                fontStyle: 'bold'
            })
            .setDepth(100);

        this.scoreText = this.add
            .text(640, 20, 'SCORE: 0', {
                fontSize: '26px',
                color: '#ffffff',
                fontStyle: 'bold'
            })
            .setOrigin(0.5, 0)
            .setDepth(100);

        this.add
            .text(20, 700, 'P1: Arrows + Space   |   P2: WASD + F', {
                fontSize: '16px',
                color: '#88aacc'
            })
            .setDepth(100);

        this.updateHud();

        // ---- spawn timer ----
        this.spawnTimer = this.time.addEvent({
            delay: ENEMY_SPAWN_MS,
            loop: true,
            callback: this.spawnEnemy,
            callbackScope: this
        });
    }

    update(time, delta) {
        if (this.gameOver) {
            if (Phaser.Input.Keyboard.JustDown(this.restartKey)) {
                this.scene.restart();
            }
            return;
        }

        const dt = delta / 16.67;
        this.bgFar.tilePositionY -= 0.4 * dt;
        this.bgNear.tilePositionY -= 1.2 * dt;

        this.movePlayer(this.p1, this.p1Keys, 380);
        this.movePlayer(this.p2, this.p2Keys, 380);

        if (this.p1Keys.fire.isDown) this.tryShoot(this.p1, this.bulletsP1);
        if (this.p2Keys.fire.isDown) this.tryShoot(this.p2, this.bulletsP2);

        this.cleanupBullets(this.bulletsP1);
        this.cleanupBullets(this.bulletsP2);
        this.updateEnemies(time);
    }

    // ---------------- player ----------------

    movePlayer(sprite, keys, speed) {
        let vx = 0;
        let vy = 0;
        if (keys.left.isDown) vx = -speed;
        if (keys.right.isDown) vx = speed;
        if (keys.up.isDown) vy = -speed;
        if (keys.down.isDown) vy = speed;

        if (vx !== 0 && vy !== 0) {
            const inv = 1 / Math.sqrt(2);
            vx *= inv;
            vy *= inv;
        }
        sprite.setVelocity(vx, vy);
    }

    tryShoot(sprite, pool) {
        if (this.time.now - sprite.lastShot < FIRE_COOLDOWN_MS) return;
        sprite.lastShot = this.time.now;

        const bx = sprite.x;
        const by = sprite.y - 28;

        const b = pool.get(bx, by);
        if (!b) return;

        b.setActive(true).setVisible(true);
        b.body.reset(bx, by);
        b.setVelocity(0, -BULLET_SPEED);
        b.setDepth(5);

        this.muzzleFlash.emitParticleAt(bx, by, 3);
        this.audio.playLaser();
    }

    cleanupBullets(pool) {
        const arr = pool.getChildren();
        for (let i = 0; i < arr.length; i++) {
            const b = arr[i];
            if (!b.active) continue;
            if (b.y < -20 || b.y > 740 || b.x < -20 || b.x > 1300) {
                b.setActive(false).setVisible(false);
                b.body.stop();
            }
        }
    }

    // ---------------- enemies ----------------

    spawnEnemy() {
        if (this.gameOver) return;

        const key = Math.random() < 0.5 ? 'chicken1' : 'chicken2';
        const x = Phaser.Math.Between(80, 1200);

        const e = this.enemies.get(x, -40);
        if (!e) return;

        e.setTexture(key);
        e.setActive(true).setVisible(true);
        e.body.reset(x, -40);
        e.setDepth(3);

        e.spawnX = x;
        e.phase = Math.random() * Math.PI * 2;
        e.oscFreq = Phaser.Math.FloatBetween(0.8, 1.4);
        e.oscAmp = Phaser.Math.FloatBetween(30, 70);
        e.descendSpeed = Phaser.Math.Between(80, 140);

        e.setScale(Phaser.Math.FloatBetween(0.85, 1.1));
    }

    updateEnemies(time) {
        const enemies = this.enemies.getChildren();
        const t = time * 0.001;

        for (let i = 0; i < enemies.length; i++) {
            const e = enemies[i];
            if (!e.active) continue;

            const targetX =
                e.spawnX + Math.sin(t * e.oscFreq + e.phase) * e.oscAmp;
            const dx = targetX - e.x;
            e.setVelocity(dx * 5, e.descendSpeed);

            e.setAngle(Math.sin(t * 5 + e.phase) * 6);

            if (e.y > 780) {
                e.setActive(false).setVisible(false);
                e.body.stop();
                this.takeDamage(null);
            }
        }
    }

    onBulletHitEnemy(bullet, enemy) {
        if (!bullet.active || !enemy.active) return;

        bullet.setActive(false).setVisible(false);
        bullet.body.stop();

        enemy.setActive(false).setVisible(false);
        enemy.body.stop();

        this.explosionEmitter.emitParticleAt(enemy.x, enemy.y, 14);
        this.shockwaveEmitter.emitParticleAt(enemy.x, enemy.y, 1);
        this.cameras.main.shake(60, 0.003);
        this.audio.playExplosion();

        this.score += 10;
        this.updateHud();
    }

    onEnemyHitPlayer(enemy, player) {
        if (!enemy.active) return;

        enemy.setActive(false).setVisible(false);
        enemy.body.stop();
        this.explosionEmitter.emitParticleAt(enemy.x, enemy.y, 10);
        this.shockwaveEmitter.emitParticleAt(enemy.x, enemy.y, 1);
        this.audio.playExplosion();

        if (player.invulnUntil > this.time.now) return;

        this.takeDamage(player);
    }

    // ---------------- lives & damage ----------------

    takeDamage(player) {
        if (this.gameOver) return;

        this.lives--;
        this.updateHud();

        this.cameras.main.flash(160, 255, 60, 60);
        this.cameras.main.shake(120, 0.006);
        this.audio.playHit();

        if (player) {
            player.invulnUntil = this.time.now + INVULN_MS;
            this.tweens.add({
                targets: player,
                alpha: 0.25,
                duration: 100,
                yoyo: true,
                repeat: 7,
                onComplete: () => player.setAlpha(1)
            });
        }

        if (this.lives <= 0) {
            this.triggerGameOver();
        }
    }

    updateHud() {
        const hearts = '♥'.repeat(Math.max(0, this.lives));
        this.livesText.setText(`LIVES: ${hearts}`);

        if (this.lives <= 2) this.livesText.setColor('#ff4444');
        else if (this.lives <= 4) this.livesText.setColor('#ffaa44');
        else this.livesText.setColor('#88ff88');

        this.scoreText.setText(`SCORE: ${this.score}`);
    }

    triggerGameOver() {
        this.gameOver = true;
        this.spawnTimer.remove();
        this.physics.pause();
        this.audio.playGameOver();

        this.add
            .rectangle(640, 360, 1280, 720, 0x000000, 0.72)
            .setDepth(200);

        this.add
            .text(640, 280, 'GAME OVER', {
                fontSize: '72px',
                color: '#ff4444',
                fontStyle: 'bold'
            })
            .setOrigin(0.5)
            .setDepth(201);

        this.add
            .text(640, 380, `FINAL SCORE: ${this.score}`, {
                fontSize: '32px',
                color: '#ffffff',
                fontStyle: 'bold'
            })
            .setOrigin(0.5)
            .setDepth(201);

        this.add
            .text(640, 470, 'Press  R  to restart', {
                fontSize: '22px',
                color: '#88ddff'
            })
            .setOrigin(0.5)
            .setDepth(201);
    }
}