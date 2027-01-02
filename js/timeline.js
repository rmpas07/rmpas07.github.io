// Makes the mouse wheel move the project timeline sideways.
// Touch swipes, trackpad sideways swipes and arrow keys already work without this.
const track = document.querySelector('.htl');

if (track) {
  window.addEventListener('wheel', (event) => {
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
