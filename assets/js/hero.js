/**
 * Blow — Hero story sequencer
 * Rotates through 3 video/text slides that tell one story:
 * crave it -> order it easily -> it arrives. Each slide holds for
 * SLIDE_DURATION ms, then crossfades to the next and loops.
 *
 * Each <video> has an onerror fallback: if the source file isn't present
 * yet (e.g. herovideo1.mp4 hasn't been dropped into assets/videos/), the
 * slide shows its fallback photo instead, so the hero never breaks.
 */
(function () {
  const SLIDE_DURATION = 6000; // ms per slide, matches the progress bar animation

  const slides = document.querySelectorAll('.hero-slide');
  const copies = document.querySelectorAll('.hero-copy');
  const indicators = document.querySelectorAll('.hero-indicators button');

  if (!slides.length) return;

  let current = 0;
  let timer = null;

  function goTo(index) {
    if (slides[current]) slides[current].classList.remove('is-active');
    if (copies[current]) copies[current].classList.remove('is-active');
    if (indicators[current]) indicators[current].classList.remove('is-active');

    current = index % slides.length;

    if (slides[current]) slides[current].classList.add('is-active');
    if (copies[current]) copies[current].classList.add('is-active');
    if (indicators[current]) indicators[current].classList.add('is-active');

    const video = slides[current] ? slides[current].querySelector('video') : null;
    if (video) {
      video.currentTime = 0;
      video.play().catch(() => {
        /* Autoplay might be blocked; the poster/fallback image still shows. */
      });
    }
  }

  function nextSlide() {
    goTo(current + 1);
  }

  function startCycle() {
    clearInterval(timer);
    timer = setInterval(nextSlide, SLIDE_DURATION);
  }

  // Fallback handling: if a video 404s or can't decode, swap to its image.
  slides.forEach((slide) => {
    const video = slide.querySelector('video');
    const fallback = slide.querySelector('.hero-fallback-img');
    if (!video || !fallback) return;

    video.addEventListener('error', () => {
      video.style.display = 'none';
      fallback.style.display = 'block';
    });
  });

  // Manual navigation via indicators.
  indicators.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      goTo(i);
      startCycle();
    });
  });

  goTo(0);
  startCycle();
})();
