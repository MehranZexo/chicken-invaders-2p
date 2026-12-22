// src/audio/AudioManager.js
// صدای پروسیجرال با Web Audio API - بدون هیچ فایل صوتی خارجی

let _instance = null;

export function getAudio() {
    if (!_instance) _instance = new AudioManager();
    return _instance;
}

class AudioManager {
    constructor() {
        this.ctx = null;
        this.master = null;
    }

    /** باید در اولین تعامل کاربر صدا زده شود */
    init() {
        if (this.ctx) {
            if (this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => { });
            }
            return;
        }
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) { console.warn('Web Audio API not supported'); return; }
            this.ctx = new AC();
            this.master = this.ctx.createGain();
            this.master.gain.value = 0.35;
            this.master.connect(this.ctx.destination);
        } catch (e) {
            console.warn('Audio init failed:', e);
        }
    }

    /** شلیک لیزری */
    playLaser() {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(880, t);
        osc.frequency.exponentialRampToValueAtTime(220, t + 0.12);
        gain.gain.setValueAtTime(0.15, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(gain).connect(this.master);
        osc.start(t);
        osc.stop(t + 0.13);
    }

    /** انفجار: نویز سفید + فیلتر پایین‌گذر */
    playExplosion() {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const sr = this.ctx.sampleRate;
        const duration = 0.4;
        const bufferSize = Math.floor(sr * duration);
        const buffer = this.ctx.createBuffer(1, bufferSize, sr);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1200, t);
        filter.frequency.exponentialRampToValueAtTime(80, t + duration);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        noise.connect(filter).connect(gain).connect(this.master);
        noise.start(t);
        noise.stop(t + duration);
    }

    /** آسیب دیدن بازیکن */
    playHit() {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(180, t);
        osc.frequency.exponentialRampToValueAtTime(70, t + 0.15);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        osc.connect(gain).connect(this.master);
        osc.start(t);
        osc.stop(t + 0.16);
    }

    /** Game Over: آرپژ نزولی */
    playGameOver() {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const notes = [440, 392, 349.23, 329.63, 261.63];
        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const start = t + i * 0.13;
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.18, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
            osc.connect(gain).connect(this.master);
            osc.start(start);
            osc.stop(start + 0.35);
        });
    }
}