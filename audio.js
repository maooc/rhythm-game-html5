class AudioManager {
    constructor() {
        this.context = null;
        this.initialized = false;
        this.beatInterval = 500;
        this.lastBeat = 0;
    }

    init() {
        if (this.initialized) return;
        
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {
            console.log('Audio not supported');
        }
    }

    playHitSound(type) {
        if (!this.initialized || !this.context) return;

        const oscillator = this.context.createOscillator();
        const gainNode = this.context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.context.destination);

        if (type === 'perfect') {
            oscillator.frequency.setValueAtTime(880, this.context.currentTime);
            oscillator.type = 'sine';
            gainNode.gain.setValueAtTime(0.3, this.context.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1);
        } else if (type === 'good') {
            oscillator.frequency.setValueAtTime(660, this.context.currentTime);
            oscillator.type = 'sine';
            gainNode.gain.setValueAtTime(0.2, this.context.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1);
        } else if (type === 'bad') {
            oscillator.frequency.setValueAtTime(440, this.context.currentTime);
            oscillator.type = 'triangle';
            gainNode.gain.setValueAtTime(0.15, this.context.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1);
        }

        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + 0.1);
    }

    playMissSound() {
        if (!this.initialized || !this.context) return;

        const oscillator = this.context.createOscillator();
        const gainNode = this.context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.context.destination);
        
        oscillator.frequency.setValueAtTime(200, this.context.currentTime);
        oscillator.type = 'sawtooth';
        gainNode.gain.setValueAtTime(0.1, this.context.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.2);
        
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + 0.2);
    }

    playBGM() {
        if (!this.initialized || !this.context) return;

        const bpm = 120;
        this.beatInterval = 60000 / bpm;

        const playBeat = () => {
            if (!this.initialized) return;

            const oscillator = this.context.createOscillator();
            const gainNode = this.context.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.context.destination);
            
            oscillator.frequency.setValueAtTime(100, this.context.currentTime);
            oscillator.type = 'sine';
            gainNode.gain.setValueAtTime(0.05, this.context.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.1);
            
            oscillator.start(this.context.currentTime);
            oscillator.stop(this.context.currentTime + 0.1);

            setTimeout(playBeat, this.beatInterval);
        };

        playBeat();
    }

    stopBGM() {
        this.initialized = false;
    }
}