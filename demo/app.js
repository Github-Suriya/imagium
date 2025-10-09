import { Imagium } from '../src/index.js';

const container = document.getElementById('myCarousel');

const carousel = new Imagium(container, {
  autoPlay: true,
  autoPlayDelay: 2000,
  showDots: true,
  showArrows: true,
  dragEnabled: true,
  loop: true
});

// Listen to slide changes
container.addEventListener('slideChange', (event) => {
  console.log('Slide changed to:', event.detail.currentIndex);
});

// Make carousel globally available for demo buttons
window.carousel = carousel;