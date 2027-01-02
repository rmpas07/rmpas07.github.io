// Makes the mouse wheel move the project timeline sideways.
// Touch swipes, trackpad sideways swipes and arrow keys already work without this.
const track = document.querySelector('.htl');

if (track) {
  window.addEventListener('wheel', (event) => {
    // Don't scroll the timeline behind an enlarged picture
    if (document.querySelector('.zoom[open]')) return;

    // Leave zooming (Ctrl + wheel) and sideways swipes to the browser
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

    const forward = event.deltaY > 0;
    const end = track.scrollWidth - track.clientWidth;
    const atLimit = forward ? track.scrollLeft >= end - 1 : track.scrollLeft <= 0;

    // On short windows, scroll down/up until the timeline is in view first
    const box = track.getBoundingClientRect();
    const hidden = forward ? box.bottom > window.innerHeight + 1 : box.top < -1;

    // At either end, the page scrolls normally again (so the footer is reachable)
    if (atLimit || hidden) return;

    // Some browsers report lines or pages instead of pixels
    const unit = [1, 16, track.clientWidth][event.deltaMode];
    track.scrollLeft += event.deltaY * unit;
    event.preventDefault();
  }, { passive: false });
}

// Bundled pictures: turns each <div class="slides"> into a slot with arrows
document.querySelectorAll('.slides').forEach((slot) => {
  const pictures = [...slot.querySelectorAll('img')];
  const strip = document.createElement('div');
  strip.className = 'slides-track';
  strip.append(...pictures);
  slot.append(strip);
  slot.classList.add('is-ready');

  let current = 0;
  const makeButton = (name, symbol, label, step) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'slide-btn ' + name;
    button.textContent = symbol;
    button.setAttribute('aria-label', label);
    button.addEventListener('click', () => show(current + step));
    slot.append(button);
    return button;
  };

  const previous = makeButton('slide-prev', '\u2039', 'Previous picture', -1);
  const next = makeButton('slide-next', '\u203a', 'Next picture', 1);

  function show(index) {
    current = Math.max(0, Math.min(index, pictures.length - 1));
    strip.style.transform = `translateX(-${current * 100}%)`;
    pictures.forEach((picture, i) => picture.setAttribute('aria-hidden', i !== current));
    // Only the picture on screen can be reached with the Tab key
    pictures.forEach((picture, i) => { picture.tabIndex = i === current ? 0 : -1; });

    // Each arrow only shows when there is a picture in that direction
    const hadFocus = document.activeElement;
    previous.hidden = current === 0;
    next.hidden = current === pictures.length - 1;
    // Keep keyboard users on an arrow when the one they pressed disappears
    if (hadFocus === next && next.hidden) previous.focus({ preventScroll: true });
    if (hadFocus === previous && previous.hidden) next.focus({ preventScroll: true });
  }

  show(0);
});

// People who turn animations off get a paused video with play controls
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('.htl video').forEach((video) => {
    video.autoplay = false;
    video.pause();
    video.controls = true;
  });
}

// Click a picture to enlarge it. Click the dark background (or press Esc) to close.
const zoomable = document.querySelectorAll('.htl-step img:not([src$="placeholder.svg"]), .htl-step video');

if (zoomable.length) {
  const zoom = document.createElement('dialog');
  zoom.className = 'zoom';
  zoom.setAttribute('aria-label', 'Enlarged picture. Press Escape to close.');
  document.body.append(zoom);

  // A click on the picture itself does nothing; only the background closes it
  zoom.addEventListener('click', (event) => {
    if (event.target === zoom) zoom.close();
  });
  zoom.addEventListener('close', () => zoom.replaceChildren());

  const enlarge = (item) => {
    // Videos with play controls keep their normal click behaviour
    if (item.controls) return;
    const copy = item.cloneNode();
    ['loading', 'tabindex', 'role', 'aria-hidden', 'width', 'height'].forEach((name) => copy.removeAttribute(name));
    if (copy.tagName === 'VIDEO') copy.muted = true;
    zoom.append(copy);
    zoom.showModal();
  };

  zoomable.forEach((item) => {
    if (!item.hasAttribute('tabindex')) item.tabIndex = 0;
    item.setAttribute('role', 'button');
    item.addEventListener('click', () => enlarge(item));
    item.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      enlarge(item);
    });
  });
}
