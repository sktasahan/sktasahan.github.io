/**
 * PARTITUR AUDIO SATB PS 442
 * Pasang di template Blogspot tepat sebelum tag </body>
 */
(function () {
  "use strict";

  let audioCtx = null;
  let isPlaying = false;
  let scheduledTimers = [];

  const DO_D4 = 293.6648;
  function semiToHz(semi) {
    return DO_D4 * Math.pow(2, semi / 12);
  }

  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function triggerPiano(ctx, freq, dur, vol) {
    const t = ctx.currentTime;
    const gain = ctx.createGain();
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.35);
  }

  function triggerViolin(ctx, freq, dur, vol) {
    const t = ctx.currentTime;
    const gain = ctx.createGain();
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(3200, t);
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol * 0.85, t + 0.06);
    gain.gain.setValueAtTime(vol * 0.8, t + Math.max(0.08, dur - 0.04));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.2);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.25);
  }

  function triggerPipeOrgan(ctx, freq, dur, vol) {
    const t = ctx.currentTime;
    const gain = ctx.createGain();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = "sine";
    osc2.type = "triangle";
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq * 2, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol * 0.7, t + 0.04);
    gain.gain.setValueAtTime(vol * 0.65, t + Math.max(0.06, dur - 0.03));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.2);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + dur + 0.22);
    osc2.stop(t + dur + 0.22);
  }

  function playTone(semi, dur, vol, instrument) {
    const ctx = getAudioContext();
    const freq = semiToHz(semi);
    if (instrument === "PIANO") {
      triggerPiano(ctx, freq, dur, vol);
    } else if (instrument === "VIOLIN") {
      triggerViolin(ctx, freq, dur, vol);
    } else {
      triggerPipeOrgan(ctx, freq, dur, vol);
    }
  }

  function stopAudio() {
    isPlaying = false;
    scheduledTimers.forEach(clearTimeout);
    scheduledTimers = [];
    document.querySelectorAll(".ps442-note.is-playing").forEach(el => el.classList.remove("is-playing"));
    const pIcon = document.getElementById("ps442PlayIcon");
    const pText = document.getElementById("ps442PlayText");
    if (pIcon) pIcon.textContent = "&#9654;";
    if (pText) pText.textContent = "Putar";
  }

  window.initPS442 = function () {
    const playBtn = document.getElementById("ps442BtnPlay");
    const stopBtn = document.getElementById("ps442BtnStop");
    const tempoRange = document.getElementById("ps442TempoRange");
    const tempoVal = document.getElementById("ps442TempoVal");

    if (tempoRange && tempoVal) {
      tempoRange.addEventListener("input", function (e) {
        tempoVal.textContent = e.target.value;
      });
    }

    if (stopBtn) {
      stopBtn.addEventListener("click", stopAudio);
    }

    if (playBtn) {
      playBtn.addEventListener("click", function () {
        if (isPlaying) {
          stopAudio();
          return;
        }
        getAudioContext();
        isPlaying = true;
        document.getElementById("ps442PlayIcon").textContent = "&#10074;&#10074;";
        document.getElementById("ps442PlayText").textContent = "Jeda";

        const bpm = parseInt(document.getElementById("ps442TempoRange").value, 10) || 114;
        const beatSec = 60 / bpm;
        const inst = document.getElementById("ps442InstrumentSelect").value;
        const voice = document.getElementById("ps442VoiceSelect").value;

        // Contoh urutan ketukan not lagu PS 442
        const melody = [
          { semi: 7, dur: 1 }, { semi: 7, dur: 2 }, { semi: 4, dur: 1 }, { semi: 5, dur: 2 },
          { semi: 7, dur: 1 }, { semi: 4, dur: 2 }, { semi: 5, dur: 1 }, { semi: 7, dur: 2 },
          { semi: 5, dur: 1 }, { semi: 4, dur: 3 }
        ];

        let offset = 0;
        melody.forEach(step => {
          const tId = setTimeout(() => {
            if (!isPlaying) return;
            playTone(step.semi, step.dur * beatSec, 0.25, inst);
          }, offset * 1000);
          scheduledTimers.push(tId);
          offset += step.dur * beatSec;
        });

        const endId = setTimeout(stopAudio, offset * 1000);
        scheduledTimers.push(endId);
      });
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", window.initPS442);
  } else {
    window.initPS442();
  }
})();
