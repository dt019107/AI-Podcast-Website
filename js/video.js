/**
 * ==========================================================================
 * VIDEO.JS - Framer Studio Demo Audio/Video Player & Real Voice Audition Deck
 * ==========================================================================
 */

(() => {
  'use strict';

  function initDemoPlayer() {
    const playBtns = document.querySelectorAll('.js-audio-play');
    const playerStage = document.querySelector('.demo__player-stage');
    const visualizer = document.querySelector('.js-visualizer');
    const voiceButtons = document.querySelectorAll('.js-voice-btn');
    const timeDisplay = document.querySelector('.js-audio-time');
    const titleDisplay = document.querySelector('#demo-track-title');
    const speakerBadge = document.querySelector('#demo-speaker-badge');

    if (!playerStage) return;

    let isPlaying = false;
    let animationInterval = null;
    let currentAudio = null;
    let currentSeconds = 0;
    let totalDuration = 10; // Default voice clip duration

    // Setup Audio Object
    currentAudio = new Audio('assets/audio/demo-alex.wav');

    // Generate 44 Waveform Bars
    const bars = [];
    if (visualizer) {
      visualizer.innerHTML = '';
      const barCount = 44;

      for (let i = 0; i < barCount; i++) {
        const bar = document.createElement('span');
        bar.className = 'demo__waveform-bar';
        const initialHeight = Math.floor(Math.random() * 30) + 15;
        bar.style.height = `${initialHeight}%`;
        visualizer.appendChild(bar);
        bars.push(bar);
      }
    }

    function updateVisualizer() {
      bars.forEach((bar, index) => {
        if (isPlaying) {
          const dynamicHeight = Math.floor(Math.sin(Date.now() / 150 + index * 0.45) * 40) + 50;
          bar.style.height = `${Math.max(12, Math.min(95, dynamicHeight))}%`;
          bar.classList.add('is-active');
        } else {
          bar.classList.remove('is-active');
          bar.style.height = `${Math.floor(Math.random() * 25) + 15}%`;
        }
      });
    }

    function formatTime(sec) {
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${s < 10 ? '0' : ''}${s}`;
    }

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
        animationInterval = setInterval(() => {
          updateVisualizer();
        }, 120);
      } else {
        if (animationInterval) clearInterval(animationInterval);
        updateVisualizer();
      }
    }

    function togglePlayback() {
      if (!currentAudio) return;

      if (isPlaying) {
        currentAudio.pause();
        setPlayState(false);
      } else {
        currentAudio.play().then(() => {
          setPlayState(true);
        }).catch(() => {
          // Fallback if browser requires gesture
          setPlayState(true);
        });
      }
    }

    playBtns.forEach((btn) => {
      btn.addEventListener('click', togglePlayback);
    });

    if (currentAudio) {
      currentAudio.addEventListener('timeupdate', () => {
        if (timeDisplay && currentAudio.duration) {
          timeDisplay.textContent = `${formatTime(currentAudio.currentTime)} / ${formatTime(currentAudio.duration)}`;
          const progressEl = document.querySelector('.demo__scrub-progress');
          if (progressEl) {
            const pct = (currentAudio.currentTime / currentAudio.duration) * 100;
            progressEl.style.width = `${pct}%`;
          }
        }
      });

      currentAudio.addEventListener('ended', () => {
        setPlayState(false);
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
          if (currentAudio) {
            currentAudio.pause();
          }
          currentAudio = new Audio(audioSrc);
          currentAudio.addEventListener('timeupdate', () => {
            if (timeDisplay && currentAudio.duration) {
              timeDisplay.textContent = `${formatTime(currentAudio.currentTime)} / ${formatTime(currentAudio.duration)}`;
              const progressEl = document.querySelector('.demo__scrub-progress');
              if (progressEl) {
                const pct = (currentAudio.currentTime / currentAudio.duration) * 100;
                progressEl.style.width = `${pct}%`;
              }
            }
          });
          currentAudio.addEventListener('ended', () => {
            setPlayState(false);
          });

          // Play the selected track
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

    testimonialBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const audioSrc = btn.getAttribute('data-audio');
        if (!audioSrc) return;

        if (activeTestimonialAudio && !activeTestimonialAudio.paused) {
          activeTestimonialAudio.pause();
          btn.innerHTML = `<svg viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg><span>Clip</span>`;
          return;
        }

        testimonialBtns.forEach((b) => {
          b.innerHTML = `<svg viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg><span>Clip</span>`;
        });

        activeTestimonialAudio = new Audio(audioSrc);
        activeTestimonialAudio.play();
        btn.innerHTML = `<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg><span>Playing</span>`;

        activeTestimonialAudio.addEventListener('ended', () => {
          btn.innerHTML = `<svg viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg><span>Clip</span>`;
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
