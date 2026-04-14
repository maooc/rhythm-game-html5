class Note {
    constructor(lane, time, type) {
        this.lane = lane;
        this.time = time;
        this.type = type;
        this.hit = false;
        this.missed = false;
        
        this.y = -50;
        this.speed = 5;
        
        this.color = this.getLaneColor(lane);
    }

    getLaneColor(lane) {
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4'];
        return colors[lane];
    }

    update(speed) {
        this.y += speed;
    }

    draw(ctx, hitLineY) {
        if (this.hit) return;

        const laneWidth = 120;
        const startX = (600 - 4 * laneWidth) / 2;
        const x = startX + this.lane * laneWidth + laneWidth / 2;

        ctx.save();
        
        if (this.missed) {
            ctx.globalAlpha = 0.5;
            ctx.fillStyle = '#888';
        } else {
            ctx.fillStyle = this.color;
        }
        
        const radius = 25;
        ctx.beginPath();
        ctx.arc(x, this.y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        const keys = ['D', 'F', 'J', 'K'];
        ctx.fillText(keys[this.lane], x, this.y);
        
        ctx.restore();
    }

    checkHit(lane, hitLineY) {
        if (this.lane !== lane || this.hit || this.missed) return null;
        
        const distance = Math.abs(this.y - hitLineY);
        
        if (distance < 40) {
            this.hit = true;
            return 'perfect';
        } else if (distance < 60) {
            this.hit = true;
            return 'good';
        } else if (distance < 80) {
            this.hit = true;
            return 'bad';
        }
        
        return null;
    }

    checkMiss(hitLineY) {
        if (!this.hit && !this.missed && this.y > hitLineY + 80) {
            this.missed = true;
            return true;
        }
        return false;
    }
}

class NoteManager {
    constructor(bpm) {
        this.bpm = bpm;
        this.notes = [];
        this.spawnTimer = 0;
        this.noteInterval = (60 / bpm * 1000 / 4) / 16.67;
        this.patternIndex = 0;
        this.currentPattern = [];
        this.noteInPatternIndex = 0;
    }

    generatePattern() {
        const patterns = [
            [0, 1, 2, 3],
            [0, 2, 1, 3],
            [1, 2, 0, 3],
            [0, 1, 0, 2],
            [1, 2, 1, 3],
            [0, 3, 1, 2],
            [0, 1, 2, 1],
            [2, 3, 2, 1],
            [0, 2, 0, 2],
            [1, 3, 1, 3]
        ];
        
        return patterns[this.patternIndex++ % patterns.length];
    }

    update() {
        this.spawnTimer++;
        
        if (this.spawnTimer >= this.noteInterval) {
            this.spawnTimer = 0;
            
            if (this.noteInPatternIndex >= this.currentPattern.length) {
                this.currentPattern = this.generatePattern();
                this.noteInPatternIndex = 0;
            }
            
            const lane = this.currentPattern[this.noteInPatternIndex++];
            const time = Date.now();
            this.notes.push(new Note(lane, time, 'tap'));
        }

        const speed = 6;
        for (const note of this.notes) {
            note.update(speed);
        }

        this.notes = this.notes.filter(note => 
            !note.hit && !note.missed && note.y < 800
        );
    }

    draw(ctx, hitLineY) {
        for (const note of this.notes) {
            note.draw(ctx, hitLineY);
        }
    }

    checkHit(lane, hitLineY) {
        for (const note of this.notes) {
            const result = note.checkHit(lane, hitLineY);
            if (result) {
                return result;
            }
        }
        return null;
    }

    checkMiss(hitLineY) {
        let missed = 0;
        for (const note of this.notes) {
            if (note.checkMiss(hitLineY)) {
                missed++;
            }
        }
        return missed;
    }

    getActiveNotes() {
        return this.notes.filter(n => !n.hit && !n.missed);
    }
}

class HitEffect {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.life = 20;
        this.maxLife = 20;
    }

    update() {
        this.life--;
    }

    draw(ctx) {
        const alpha = this.life / this.maxLife;
        const radius = 40 * (1 - alpha);
        
        ctx.save();
        ctx.globalAlpha = alpha;
        
        if (this.type === 'perfect') {
            ctx.fillStyle = '#ffd700';
        } else if (this.type === 'good') {
            ctx.fillStyle = '#4ecdc4';
        } else if (this.type === 'bad') {
            ctx.fillStyle = '#ff6b6b';
        } else {
            ctx.fillStyle = '#888';
        }
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
}