(() => {
  'use strict';

  const frame = document.querySelector('.eagle-crew-new-film');
  if (!frame || frame.dataset.playerReady === 'true') return;

  const video = frame.querySelector('video');
  const centerButton = frame.querySelector('.eagle-crew-video-toggle');
  const controls = frame.querySelector('.eagle-crew-player-controls');
  if (!video || !centerButton || !controls) return;
  frame.dataset.playerReady = 'true';

  const playButton = controls.querySelector('[data-action="play"]');
  const muteButton = controls.querySelector('[data-action="mute"]');
  const volume = controls.querySelector('[data-control="volume"]');
  const seek = controls.querySelector('[data-control="seek"]');
  const currentTime = controls.querySelector('[data-time="current"]');
  const durationTime = controls.querySelector('[data-time="duration"]');
  const speed = controls.querySelector('[data-control="speed"]');
  const fullscreenButton = controls.querySelector('[data-action="fullscreen"]');
  const pipButton = controls.querySelector('[data-action="pip"]');
  const hint = frame.querySelector('.eagle-crew-video-hint');

  let hideTimer = 0;
  let seeking = false;
  const focusPlayer = () => {
    try { frame.focus({ preventScroll: true }); } catch (error) { frame.focus(); }
  };

  if (!document.pictureInPictureEnabled || typeof video.requestPictureInPicture !== 'function') {
    pipButton.hidden = true;
  }

  const formatTime = value => {
    if (!Number.isFinite(value)) return '0:00';
    const seconds = Math.max(0, Math.floor(value));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainder = String(seconds % 60).padStart(2, '0');
    return hours ? hours + ':' + String(minutes).padStart(2, '0') + ':' + remainder : minutes + ':' + remainder;
  };

  const hasFocusedControl = () => controls.contains(document.activeElement) || centerButton === document.activeElement;
  const showControls = () => {
    frame.classList.remove('eagle-crew-controls-hidden');
    window.clearTimeout(hideTimer);
    if (!video.paused && !video.ended && !hasFocusedControl()) {
      hideTimer = window.setTimeout(hideControls, 2200);
    }
  };

  const hideControls = () => {
    window.clearTimeout(hideTimer);
    if (!video.paused && !video.ended && !hasFocusedControl()) {
      frame.classList.add('eagle-crew-controls-hidden');
    }
  };

  const syncPlayback = () => {
    const playing = !video.paused && !video.ended;
    frame.classList.toggle('is-playing', playing);
    centerButton.classList.toggle('is-playing', playing);
    centerButton.setAttribute('aria-pressed', String(playing));
    centerButton.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
    playButton.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
    playButton.innerHTML = playing
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM14 5h4v14h-4z" fill="currentColor"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.8c0-.8.9-1.3 1.6-.9l10 6.2a1 1 0 0 1 0 1.7l-10 6.2c-.7.4-1.6-.1-1.6-.9V5.8Z" fill="currentColor"/></svg>';

    if (playing) {
      if (hint) hint.textContent = 'PLAYING';
      showControls();
    } else {
      window.clearTimeout(hideTimer);
      frame.classList.remove('eagle-crew-controls-hidden');
      if (hint) hint.textContent = video.ended ? 'PLAY AGAIN' : 'CLICK TO PLAY';
    }
  };

  const togglePlayback = async () => {
    if (video.paused || video.ended) {
      video.muted = false;
      if (video.volume === 0) video.volume = 1;
      try {
        await video.play();
      } catch (error) {
        syncPlayback();
        if (hint) hint.textContent = 'TAP TO PLAY VIDEO';
      }
    } else {
      video.pause();
    }
  };

  const updateProgress = () => {
    if (!seeking) {
      const progress = Number.isFinite(video.duration) && video.duration > 0
        ? (video.currentTime / video.duration) * 100
        : 0;
      seek.value = String(progress);
      seek.style.setProperty('--seek-progress', progress + '%');
      currentTime.textContent = formatTime(video.currentTime);
    }
    if (Number.isFinite(video.duration)) durationTime.textContent = formatTime(video.duration);
  };

  const updateVolume = () => {
    volume.value = String(video.muted ? 0 : video.volume);
    volume.style.setProperty('--volume-progress', (video.muted ? 0 : video.volume * 100) + '%');
    muteButton.setAttribute('aria-label', video.muted || video.volume === 0 ? 'Unmute video' : 'Mute video');
    muteButton.innerHTML = video.muted || video.volume === 0
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3 4 4m0-4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5-.5a5 5 0 0 1 0 7m2.5-9.5a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  };

  centerButton.addEventListener('click', event => {
    event.preventDefault();
    event.stopPropagation();
    togglePlayback();
    if (event.detail > 0) { centerButton.blur(); focusPlayer(); }
  });
  playButton.addEventListener('click', event => {
    togglePlayback();
    if (event.detail > 0) { playButton.blur(); focusPlayer(); }
  });
  video.addEventListener('click', () => { togglePlayback(); focusPlayer(); });
  controls.addEventListener('click', event => event.stopPropagation());

  video.addEventListener('play', syncPlayback);
  video.addEventListener('pause', syncPlayback);
  video.addEventListener('ended', syncPlayback);
  video.addEventListener('timeupdate', updateProgress);
  video.addEventListener('loadedmetadata', updateProgress);
  video.addEventListener('durationchange', updateProgress);
  video.addEventListener('volumechange', updateVolume);

  seek.addEventListener('input', () => {
    seeking = true;
    const percent = Number(seek.value);
    seek.style.setProperty('--seek-progress', percent + '%');
    currentTime.textContent = formatTime((video.duration || 0) * percent / 100);
  });
  seek.addEventListener('change', () => {
    if (Number.isFinite(video.duration)) video.currentTime = video.duration * Number(seek.value) / 100;
    seeking = false;
    updateProgress();
  });

  muteButton.addEventListener('click', event => {
    video.muted = !video.muted;
    if (!video.muted && video.volume === 0) video.volume = 0.7;
    updateVolume();
    if (event.detail > 0) muteButton.blur();
  });
  volume.addEventListener('input', () => {
    video.volume = Number(volume.value);
    video.muted = video.volume === 0;
    updateVolume();
  });

  speed.addEventListener('change', () => {
    video.playbackRate = Number(speed.value);
  });

  fullscreenButton.addEventListener('click', async event => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (frame.requestFullscreen) await frame.requestFullscreen();
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    } catch (error) {
      /* Fullscreen can be unavailable in embedded or restricted contexts. */
    }
    if (event.detail > 0) fullscreenButton.blur();
  });

  pipButton.addEventListener('click', async () => {
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else if (document.pictureInPictureEnabled && video.requestPictureInPicture) await video.requestPictureInPicture();
    } catch (error) {
      /* Picture-in-picture is optional and browser-dependent. */
    }
  });

  frame.addEventListener('pointermove', showControls, { passive: true });
  frame.addEventListener('pointerdown', showControls, { passive: true });
  frame.addEventListener('pointerleave', hideControls);
  frame.addEventListener('focusin', showControls);
  frame.addEventListener('focusout', event => {
    if (!frame.contains(event.relatedTarget)) hideControls();
  });
  frame.addEventListener('keydown', event => {
    if (event.target.matches('input,select,textarea') || (event.target.matches('button') && event.key !== ' ')) return;
    const key = event.key.toLowerCase();
    const shortcuts = {
      ' ': () => togglePlayback(),
      k: () => togglePlayback(),
      j: () => { video.currentTime = Math.max(0, video.currentTime - 10); },
      l: () => { video.currentTime = Math.min(video.duration || Infinity, video.currentTime + 10); },
      arrowleft: () => { video.currentTime = Math.max(0, video.currentTime - 5); },
      arrowright: () => { video.currentTime = Math.min(video.duration || Infinity, video.currentTime + 5); },
      arrowup: () => { video.muted = false; video.volume = Math.min(1, video.volume + 0.05); },
      arrowdown: () => { video.volume = Math.max(0, video.volume - 0.05); },
      m: () => { video.muted = !video.muted; },
      f: () => fullscreenButton.click()
    };
    if (shortcuts[key]) {
      event.preventDefault();
      shortcuts[key]();
      showControls();
    } else if (/^[0-9]$/.test(key) && Number.isFinite(video.duration)) {
      event.preventDefault();
      video.currentTime = video.duration * Number(key) / 10;
      showControls();
    }
  });

  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.setActionHandler('play', () => video.play());
      navigator.mediaSession.setActionHandler('pause', () => video.pause());
      navigator.mediaSession.setActionHandler('seekbackward', details => { video.currentTime = Math.max(0, video.currentTime - (details.seekOffset || 10)); });
      navigator.mediaSession.setActionHandler('seekforward', details => { video.currentTime = Math.min(video.duration || Infinity, video.currentTime + (details.seekOffset || 10)); });
    } catch (error) {
      /* Media session actions vary by browser. */
    }
  }

  document.addEventListener('fullscreenchange', () => {
    fullscreenButton.setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen');
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !video.paused) video.pause();
  });

  updateProgress();
  updateVolume();
  syncPlayback();
})();
