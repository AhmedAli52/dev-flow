/* ===========================
   DEVFLOW — LANDING JS
   =========================== */

// Custom Cursor
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursor-follower');
let mx = 0, my = 0, fx = 0, fy = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cursor.style.left = mx + 'px';
  cursor.style.top = my + 'px';
});
function animateFollower() {
  fx += (mx - fx) * 0.12;
  fy += (my - fy) * 0.12;
  follower.style.left = fx + 'px';
  follower.style.top = fy + 'px';
  requestAnimationFrame(animateFollower);
}
animateFollower();

// Navbar scroll effect
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

// Scroll reveal
const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
reveals.forEach(el => observer.observe(el));

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Parallax on float cards
document.addEventListener('mousemove', e => {
  const cx = (e.clientX / window.innerWidth - .5);
  const cy = (e.clientY / window.innerHeight - .5);
  document.querySelectorAll('.float-card').forEach((card, i) => {
    const depth = parseFloat(card.dataset.float || 1);
    const tx = cx * depth * 18;
    const ty = cy * depth * 12;
    card.style.transform = `translate(${tx}px, ${ty}px)`;
  });
});

// Number counter animation for hero stats (if needed)
function animateCount(el, target, suffix = '') {
  let current = 0;
  const step = target / 40;
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = Math.round(current) + suffix;
    if (current >= target) clearInterval(timer);
  }, 30);
}

// Stagger hero title lines
document.querySelectorAll('.hero-title-line').forEach((line, i) => {
  line.style.animationDelay = (i * 0.1) + 's';
});
