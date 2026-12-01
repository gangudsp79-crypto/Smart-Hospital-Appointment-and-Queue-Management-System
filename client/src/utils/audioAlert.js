/**
 * ==============================================================================
 * AUDIO ALERT UTILITY (Synthesized Hospital Chime)
 * ==============================================================================
 * Purpose: Plays a soft, gentle notification chime using the native Web Audio API.
 * - Requires zero external audio files, works offline.
 * - Respects modern browser autoplay policies (only plays after user interaction).
 * - Volume is intentionally low — a subtle cue, NOT an alarm.
 * - Called at most ONCE per alert event (guard managed in PatientDashboard.jsx).
 */

class AudioAlertSystem {
    constructor() {
        this.audioCtx = null;
    }

    getAudioContext() {
        if (!this.audioCtx) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) {
                this.audioCtx = new AudioContextClass();
            }
        }
        if (this.audioCtx && this.audioCtx.state === "suspended") {
            this.audioCtx.resume();
        }
        return this.audioCtx;
    }

    /**
     * Plays a soft two-tone notification chime for the 10-minute queue alert.
     * Volume is gentle (~0.12 peak) — a calm heads-up, not an alarm.
     * Plays only ONCE per alert event (caller is responsible for not repeating).
     */
    playTenMinuteChime() {
        try {
            const ctx = this.getAudioContext();
            if (!ctx) return;

            const now = ctx.currentTime;

            // Gentle rising two-note chime: G5 → B5
            // Low peak gain (0.12) so it feels like a soft notification ping
            const notes = [
                { freq: 783.99, time: 0.0,  dur: 0.5 },  // G5
                { freq: 987.77, time: 0.28, dur: 0.75 }   // B5
            ];

            notes.forEach(n => {
                const osc  = ctx.createOscillator();
                const gain = ctx.createGain();

                osc.type = "sine";
                osc.frequency.setValueAtTime(n.freq, now + n.time);

                // Soft attack, natural decay — no jarring onset
                gain.gain.setValueAtTime(0.0001, now + n.time);
                gain.gain.linearRampToValueAtTime(0.12, now + n.time + 0.06);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + n.time + n.dur);

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.start(now + n.time);
                osc.stop(now + n.time + n.dur + 0.05);
            });
        } catch (e) {
            console.warn("Audio chime could not play (browser policy):", e);
        }
    }

    /**
     * Plays a gentle confirmation ping for the Pharmacy Ready notification.
     * Also plays only ONCE per event (guard in PatientDashboard.jsx).
     */
    playPharmacyReadyChime() {
        try {
            const ctx = this.getAudioContext();
            if (!ctx) return;

            const now = ctx.currentTime;

            // Three-note rising arpeggio: A4 → C#5 → E5
            const notes = [
                { freq: 440.0,  time: 0.0,  dur: 0.3  }, // A4
                { freq: 554.37, time: 0.18, dur: 0.3  }, // C#5
                { freq: 659.25, time: 0.36, dur: 0.55 }  // E5
            ];

            notes.forEach(n => {
                const osc  = ctx.createOscillator();
                const gain = ctx.createGain();

                osc.type = "triangle";
                osc.frequency.setValueAtTime(n.freq, now + n.time);

                gain.gain.setValueAtTime(0.0001, now + n.time);
                gain.gain.linearRampToValueAtTime(0.1, now + n.time + 0.04);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + n.time + n.dur);

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.start(now + n.time);
                osc.stop(now + n.time + n.dur + 0.05);
            });
        } catch (e) {
            console.warn("Audio chime error:", e);
        }
    }
}

export const audioAlert = new AudioAlertSystem();
export default audioAlert;
