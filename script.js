const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const items = document.querySelectorAll('.reveal');

items.forEach((item, index) => {
  if (item.closest('.hero')) return;
  const direction = index % 3 === 1 ? 'left' : index % 3 === 2 ? 'right' : 'up';
  item.dataset.reveal = direction;
});

document.body.classList.add('invitation-locked');

const opening = document.getElementById('opening');
const openButton = document.getElementById('openInvitation');
const musicButton = document.getElementById('musicControl');
const autoScrollButton = document.getElementById('autoScrollControl');
const autoScrollLabel = document.getElementById('autoScrollLabel');
const backgroundMusic = document.getElementById('backgroundMusic');
let musicStarted = false;
let musicMuted = false;
let autoScrollEnabled = true;
let autoScrollStarted = false;
let autoScrollFrame = 0;
let previousScrollFrame = 0;
const autoScrollSpeed = 24; // gentle pace in pixels per second
backgroundMusic.volume = .58;

function startMusic() {
  musicStarted = true;
  musicMuted = false;
  backgroundMusic.muted = false;
  backgroundMusic.play().catch(() => {
    musicStarted = false;
    document.getElementById('musicLabel').textContent = 'Play BGM';
  });
  musicButton.setAttribute('aria-pressed', 'false');
  musicButton.setAttribute('aria-label', 'Mute Saiyaara Peaceful BGM');
  document.getElementById('musicIcon').textContent = '♫';
  document.getElementById('musicLabel').textContent = 'Mute BGM';
}

function toggleMute() {
  if (!musicStarted) {
    startMusic();
    return;
  }
  musicMuted = !musicMuted;
  backgroundMusic.muted = musicMuted;
  musicButton.setAttribute('aria-pressed', String(musicMuted));
  musicButton.setAttribute('aria-label', musicMuted ? 'Unmute Saiyaara Peaceful BGM' : 'Mute Saiyaara Peaceful BGM');
  document.getElementById('musicIcon').textContent = musicMuted ? '♪' : '♫';
  document.getElementById('musicLabel').textContent = musicMuted ? 'Unmute' : 'Mute BGM';
}

openButton.addEventListener('click', () => {
  opening.classList.add('opened');
  document.body.classList.remove('invitation-locked');
  startMusic();
  window.setTimeout(() => {
    if (autoScrollEnabled) startAutoScroll();
  }, 2200);
});

musicButton.addEventListener('click', toggleMute);

function updateAutoScrollControl() {
  autoScrollButton.setAttribute('aria-pressed', String(autoScrollEnabled));
  autoScrollButton.setAttribute('aria-label', autoScrollEnabled ? 'Pause automatic scrolling' : 'Start automatic scrolling');
  autoScrollLabel.textContent = autoScrollEnabled ? 'Auto Scroll: On' : 'Auto Scroll: Off';
}

function stopAutoScroll() {
  autoScrollEnabled = false;
  autoScrollStarted = false;
  if (autoScrollFrame) cancelAnimationFrame(autoScrollFrame);
  autoScrollFrame = 0;
  previousScrollFrame = 0;
  updateAutoScrollControl();
}

function autoScrollStep(timestamp) {
  if (!autoScrollEnabled || !autoScrollStarted) return;
  if (!previousScrollFrame) previousScrollFrame = timestamp;
  const elapsed = Math.min((timestamp - previousScrollFrame) / 1000, 0.05);
  previousScrollFrame = timestamp;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  if (window.scrollY >= maxScroll - 2) {
    stopAutoScroll();
    return;
  }
  window.scrollBy(0, autoScrollSpeed * elapsed);
  autoScrollFrame = requestAnimationFrame(autoScrollStep);
}

function startAutoScroll() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  autoScrollEnabled = true;
  autoScrollStarted = true;
  previousScrollFrame = 0;
  updateAutoScrollControl();
  if (autoScrollFrame) cancelAnimationFrame(autoScrollFrame);
  autoScrollFrame = requestAnimationFrame(autoScrollStep);
}

autoScrollButton.addEventListener('click', () => {
  if (autoScrollEnabled && autoScrollStarted) {
    stopAutoScroll();
  } else {
    autoScrollEnabled = true;
    startAutoScroll();
  }
});

// Pause immediately when the visitor takes control of the page.
['wheel', 'touchstart', 'pointerdown'].forEach((eventName) => {
  window.addEventListener(eventName, (event) => {
    if (event.target === autoScrollButton || autoScrollButton.contains(event.target)) return;
    if (autoScrollEnabled && autoScrollStarted) stopAutoScroll();
  }, { passive: true });
});
window.addEventListener('keydown', (event) => {
  if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) {
    if (autoScrollEnabled && autoScrollStarted) stopAutoScroll();
  }
});
updateAutoScrollControl();

const targetDate = new Date('2027-01-10T16:00:00+03:00').getTime();
const countdownParts = {
  days: document.getElementById('days'),
  hours: document.getElementById('hours'),
  minutes: document.getElementById('minutes'),
  seconds: document.getElementById('seconds')
};

function updateCountdown() {
  const distance = Math.max(0, targetDate - Date.now());
  const days = Math.floor(distance / 86400000);
  const hours = Math.floor((distance % 86400000) / 3600000);
  const minutes = Math.floor((distance % 3600000) / 60000);
  const seconds = Math.floor((distance % 60000) / 1000);
  countdownParts.days.textContent = String(days).padStart(2, '0');
  countdownParts.hours.textContent = String(hours).padStart(2, '0');
  countdownParts.minutes.textContent = String(minutes).padStart(2, '0');
  countdownParts.seconds.textContent = String(seconds).padStart(2, '0');
}

updateCountdown();
setInterval(updateCountdown, 1000);

if (reducedMotion || !('IntersectionObserver' in window)) {
  items.forEach((item) => item.classList.add('visible'));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16 });

  items.forEach((item) => observer.observe(item));
}
