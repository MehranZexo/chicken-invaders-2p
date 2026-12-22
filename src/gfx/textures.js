import Phaser from 'phaser';

function makePlayerShip(scene, key, bodyColor, deepColor) {
    const w = 64, h = 64;
    const canvas = scene.textures.createCanvas(key, w, h);
    const ctx = canvas.getContext();
    const cx = w / 2;

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, bodyColor);
    grad.addColorStop(0.55, deepColor);
    grad.addColorStop(1, '#001122');
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(cx, 4);
    ctx.lineTo(cx - 8, 22);
    ctx.lineTo(cx - 22, 56);
    ctx.lineTo(cx - 8, 52);
    ctx.lineTo(cx - 6, 60);
    ctx.lineTo(cx + 6, 60);
    ctx.lineTo(cx + 8, 52);
    ctx.lineTo(cx + 22, 56);
    ctx.lineTo(cx + 8, 22);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const cockpit = ctx.createRadialGradient(cx, 26, 2, cx, 28, 10);
    cockpit.addColorStop(0, '#ffffff');
    cockpit.addColorStop(0.45, '#88ddff');
    cockpit.addColorStop(1, '#003366');
    ctx.fillStyle = cockpit;
    ctx.beginPath();
    ctx.ellipse(cx, 28, 6, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 200, 80, 0.85)';
    ctx.beginPath();
    ctx.arc(cx - 4, 58, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 4, 58, 3, 0, Math.PI * 2);
    ctx.fill();

    canvas.refresh();
}

function makeChicken(scene, key, bodyColor, shadeColor, beakColor, scale) {
    const s = scale || 1;
    const w = Math.round(56 * s), h = Math.round(56 * s);
    const canvas = scene.textures.createCanvas(key, w, h);
    const ctx = canvas.getContext();
    const cx = w / 2, cy = h / 2;

    const grad = ctx.createRadialGradient(
        cx - 6 * s, cy - 6 * s, 3 * s,
        cx, cy, 26 * s
    );
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.5, bodyColor);
    grad.addColorStop(1, shadeColor);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 22 * s, 24 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = shadeColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#cc2222';
    for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        const offsetY = (i === 1) ? 3 * s : 0;
        ctx.ellipse(
            cx - 10 * s + i * 10 * s,
            cy - 20 * s - offsetY,
            4 * s, 8 * s, 0, 0, Math.PI * 2
        );
        ctx.fill();
    }

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 9 * s, cy - 4 * s, 7 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 9 * s, cy - 4 * s, 7 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#111111';
    ctx.beginPath();
    ctx.arc(cx - 9 * s, cy - 2 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 9 * s, cy - 2 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = beakColor || '#ff9900';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 6 * s);
    ctx.lineTo(cx - 7 * s, cy + 20 * s);
    ctx.lineTo(cx + 7 * s, cy + 20 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#aa5500';
    ctx.stroke();

    canvas.refresh();
}

function makeBullet(scene, key, coreColor, edgeColor, w, h) {
    const W = w || 12, H = h || 12;
    const canvas = scene.textures.createCanvas(key, W, H);
    const ctx = canvas.getContext();
    const cx = W / 2, cy = H / 2;
    const r = Math.min(W, H) / 2;

    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0, coreColor);
    grad.addColorStop(0.5, coreColor);
    grad.addColorStop(1, edgeColor);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    canvas.refresh();
}

function makeEgg(scene, key) {
    const w = 18, h = 22;
    const canvas = scene.textures.createCanvas(key, w, h);
    const ctx = canvas.getContext();

    const grad = ctx.createRadialGradient(
        w * 0.4, h * 0.3, 2,
        w / 2, h / 2, w * 0.7
    );
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, '#ffeecc');
    grad.addColorStop(1, '#bb7733');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, w * 0.45, h * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#aa6633';
    ctx.lineWidth = 1;
    ctx.stroke();

    canvas.refresh();
}

function makeParticle(scene, key, hexColor) {
    const size = 16;
    const canvas = scene.textures.createCanvas(key, size, size);
    const ctx = canvas.getContext();
    const c = size / 2;

    const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
    grad.addColorStop(0, hexColor);
    grad.addColorStop(0.4, hexColor);
    grad.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    canvas.refresh();
}

function makeStarfield(scene, key, w, h, count, brightness) {
    const canvas = scene.textures.createCanvas(key, w, h);
    const ctx = canvas.getContext();

    ctx.fillStyle = '#000308';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < count; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const r = Math.random() * 1.4 * brightness + 0.3;
        const a = Math.random() * brightness + 0.25;
        ctx.fillStyle = `rgba(255, 255, 255, ${a})`;

        const drawStar = (px, py) => {
            ctx.beginPath();
            ctx.arc(px, py, r, 0, Math.PI * 2);
            ctx.fill();
        };

        drawStar(x, y);
        if (x < 20) drawStar(x + w, y);
        if (x > w - 20) drawStar(x - w, y);
        if (y < 20) drawStar(x, y + h);
        if (y > h - 20) drawStar(x, y - h);
    }

    canvas.refresh();
}

function makeShockwave(scene, key) {
    const size = 96;
    const canvas = scene.textures.createCanvas(key, size, size);
    const ctx = canvas.getContext();
    const c = size / 2;

    const grad = ctx.createRadialGradient(c, c, c * 0.55, c, c, c * 0.95);
    grad.addColorStop(0, 'rgba(255, 180, 60, 0)');
    grad.addColorStop(0.75, 'rgba(255, 200, 100, 0.9)');
    grad.addColorStop(1, 'rgba(255, 100, 40, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(c, c, c * 0.95, 0, Math.PI * 2);
    ctx.fill();

    canvas.refresh();
}

export function generateAllTextures(scene) {
    makePlayerShip(scene, 'player1', '#55bbff', '#0044aa');
    makePlayerShip(scene, 'player2', '#55ff88', '#006622');

    makeChicken(scene, 'chicken1', '#ffeecc', '#cc9966', '#ffdd44', 1);
    makeChicken(scene, 'chicken2', '#ffddcc', '#cc6644', '#ff9944', 1);
    makeChicken(scene, 'chicken_big', '#ffccaa', '#884422', '#ffcc44', 1.6);

    makeBullet(scene, 'bullet_player1', '#aaffff', '#0088aa', 12, 12);
    makeBullet(scene, 'bullet_player2', '#aaffaa', '#008822', 12, 12);

    makeEgg(scene, 'egg');
    makeParticle(scene, 'particle', '#ffffff');
    makeStarfield(scene, 'starfield_far', 1280, 720, 100, 0.5);
    makeStarfield(scene, 'starfield_near', 1280, 720, 40, 1.0);
    makeShockwave(scene, 'shockwave');
}