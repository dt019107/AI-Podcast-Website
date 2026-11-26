/**
 * ==========================================================================
 * VIDEO.JS - Framer Studio Demo Audio/Video Player & Real Voice Audition Deck
 * ==========================================================================
 */

(() => {
  'use strict';

  function initDemoPlayer() {
    const playBtns = document.querySelectorAll('.js-audio-play');
    const playerStage = document.querySelector('.demo__player-box');
    const visualizer = document.querySelector('.js-visualizer');
    const voiceButtons = document.querySelectorAll('.js-voice-btn');
    const timeDisplay = document.querySelector('.js-audio-time');
    const titleDisplay = document.querySelector('#demo-track-title');
    const speakerBadge = document.querySelector('#demo-speaker-badge');
    const scrubWrap = document.querySelector('.demo__scrub-wrap');
    const scrubProgress = document.querySelector('.demo__scrub-progress');
    const speedBtn = document.querySelector('.js-speed-toggle');

    if (!playerStage) return;

    let isPlaying = false;
    let animationInterval = null;
    let currentAudio = null;
    let playbackSpeed = 1.0;
    const speeds = [1.0, 1.25, 1.5];

    // Generate 44 Waveform Bars with natural studio envelope
    const bars = [];
    if (visualizer) {
      visualizer.innerHTML = '';
      const barCount = 44;

      for (let i = 0; i < barCount; i++) {
        const bar = document.createElement('span');
        bar.className = 'demo__waveform-bar';
        const dist = Math.abs(i - barCount / 2) / (barCount / 2);
        const envelope = Math.cos(dist * (Math.PI / 2.3));
        const initialHeight = Math.round(16 + envelope * 36 + (i % 3) * 6);
        bar.style.height = `${initialHeight}%`;
        visualizer.appendChild(bar);
        bars.push(bar);
      }
    }

    function updateVisualizer() {
      bars.forEach((bar, index) => {
        if (isPlaying) {
          const dist = Math.abs(index - bars.length / 2) / (bars.length / 2);
          const envelope = Math.cos(dist * (Math.PI / 2.3));
          const dynamicHeight = Math.floor((Math.sin(Date.now() / 130 + index * 0.48) * 34 + 52) * Math.max(0.35, envelope));
          bar.style.height = `${Math.max(14, Math.min(96, dynamicHeight))}%`;
          bar.classList.add('is-active');
        } else {
          bar.classList.remove('is-active');
          const dist = Math.abs(index - bars.length / 2) / (bars.length / 2);
          const envelope = Math.cos(dist * (Math.PI / 2.3));
          bar.style.height = `${Math.round(16 + envelope * 36 + (index % 3) * 6)}%`;
        }
      });
    }

    function formatTime(sec) {
      if (!Number.isFinite(sec)) return '0:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${s < 10 ? '0' : ''}${s}`;
    }

    function syncProgress() {
      if (!currentAudio) return;
      const dur = Number.isFinite(currentAudio.duration) ? currentAudio.duration : 0;
      const cur = currentAudio.currentTime || 0;
      if (timeDisplay) {
        timeDisplay.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
      }
      const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
      if (scrubProgress) {
        scrubProgress.style.width = `${pct}%`;
      }
      if (scrubWrap) {
        scrubWrap.setAttribute('aria-valuenow', String(Math.round(pct)));
      }
    }

    function attachAudioEvents(audio) {
      audio.playbackRate = playbackSpeed;
      audio.addEventListener('loadedmetadata', syncProgress);
      audio.addEventListener('timeupdate', syncProgress);
      audio.addEventListener('ended', () => {
        setPlayState(false);
        syncProgress();
      });
    }

    currentAudio = new Audio('assets/audio/demo-alex.wav');
    attachAudioEvents(currentAudio);

    function setPlayState(playing) {
      isPlaying = playing;
      playBtns.forEach((btn) => {
        if (playing) {
          btn.setAttribute('aria-label', 'Pause playback');
          btn.innerHTML = `<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>`;
        } else {
          btn.setAttribute('aria-label', 'Play sample');
          btn.innerHTML = `<svg viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg>`;
        }
      });

      if (playing) {
        if (animationInterval) clearInterval(animationInterval);
        animationInterval = setInterval(updateVisualizer, 100);
      } else {
        if (animationInterval) clearInterval(animationInterval);
        updateVisualizer();
      }
    }

    function stopTestimonialAudio() {
      if (activeTestimonialAudio && !activeTestimonialAudio.paused) {
        activeTestimonialAudio.pause();
      }
      document.querySelectorAll('.testimonials__card.is-playing').forEach((c) => c.classList.remove('is-playing'));
      document.querySelectorAll('.js-testimonial-play').forEach((b) => {
        b.innerHTML = `<svg viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg><span>Clip</span>`;
      });
    }

    function togglePlayback() {
      if (!currentAudio) return;
      if (isPlaying) {
        currentAudio.pause();
        setPlayState(false);
      } else {
        stopTestimonialAudio();
        currentAudio.play().then(() => {
          setPlayState(true);
        }).catch(() => {
          setPlayState(false);
        });
      }
    }

    playBtns.forEach((btn) => {
      btn.addEventListener('click', togglePlayback);
    });

    // Click-to-scrub & Keyboard scrubbing
    if (scrubWrap) {
      scrubWrap.addEventListener('click', (e) => {
        if (!currentAudio || !Number.isFinite(currentAudio.duration)) return;
        const rect = scrubWrap.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        currentAudio.currentTime = ratio * currentAudio.duration;
        syncProgress();
      });

      scrubWrap.addEventListener('keydown', (e) => {
        if (!currentAudio || !Number.isFinite(currentAudio.duration)) return;
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          currentAudio.currentTime = Math.min(currentAudio.duration, currentAudio.currentTime + 2);
          syncProgress();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          currentAudio.currentTime = Math.max(0, currentAudio.currentTime - 2);
          syncProgress();
        }
      });
    }

    // Playback speed toggle
    if (speedBtn) {
      speedBtn.addEventListener('click', () => {
        const nextIdx = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
        playbackSpeed = speeds[nextIdx];
        speedBtn.textContent = `${playbackSpeed.toFixed(playbackSpeed === 1.25 ? 2 : 1)}x`;
        if (currentAudio) currentAudio.playbackRate = playbackSpeed;
      });
    }

    // Voice Selector Tabs (Segmented control)
    voiceButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        voiceButtons.forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');

        const audioSrc = btn.getAttribute('data-audio');
        const trackTitle = btn.getAttribute('data-title');
        const voiceType = btn.getAttribute('data-voice');

        if (titleDisplay && trackTitle) {
          titleDisplay.textContent = `AIPodcasts Master Console — ${trackTitle}`;
        }

        if (speakerBadge) {
          if (voiceType === 'alex') speakerBadge.textContent = 'Alex Rivera';
          else if (voiceType === 'evelyn') speakerBadge.textContent = 'Dr. Evelyn Vance';
          else if (voiceType === 'dialogue') speakerBadge.textContent = 'Alex & Evelyn';
        }

        if (audioSrc) {
          stopTestimonialAudio();
          if (currentAudio) {
            currentAudio.pause();
          }
          currentAudio = new Audio(audioSrc);
          attachAudioEvents(currentAudio);
          syncProgress();

          currentAudio.play().then(() => {
            setPlayState(true);
          }).catch(() => {
            setPlayState(false);
          });
        }
      });
    });

    // Testimonial Clip Audition Buttons
    const testimonialBtns = document.querySelectorAll('.js-testimonial-play');
    let activeTestimonialAudio = null;
    let activeTestimonialBtn = null;

    testimonialBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const audioSrc = btn.getAttribute('data-audio');
        if (!audioSrc) return;
        const card = btn.closest('.testimonials__card');

        if (activeTestimonialBtn === btn && activeTestimonialAudio && !activeTestimonialAudio.paused) {
          stopTestimonialAudio();
          return;
        }

        if (currentAudio && isPlaying) {
          currentAudio.pause();
          setPlayState(false);
        }
        stopTestimonialAudio();

        activeTestimonialAudio = new Audio(audioSrc);
        activeTestimonialBtn = btn;
        if (card) card.classList.add('is-playing');
        activeTestimonialAudio.play().catch(() => {});
        btn.innerHTML = `<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg><span>Playing</span>`;

        activeTestimonialAudio.addEventListener('ended', () => {
          stopTestimonialAudio();
        });
      });
    });
  }

  // Initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDemoPlayer);
  } else {
    initDemoPlayer();
  }
})();
