// ==========================================
// 35 ФОТО — группы по 2 штуки
// ==========================================

// ВАРИАНТ А: Переименованные файлы (1.jpg, 2.jpg ... 35.jpg)
const photos = Array.from({ length: 35 }, (_, i) => `${i + 1}.jpg`);

// ВАРИАНТ Б (если файлы IMG_...): удали строку выше, раскомментируй эту и впиши названия
/*
const photos = [
  "IMG_2043.JPG", "IMG_2052.JPG", "IMG_2073.JPG", "IMG_2106.JPG", "IMG_2215.JPG",
  "IMG_2223.JPG", "IMG_2258.JPG", "IMG_2259.JPG", "IMG_2308.JPG", "IMG_2373.JPG",
  // ... остальные
];
*/

const wishes = [
  "Ты мой самый светлый человек",
  "Спасибо за твою заботу и безмерную любовь",
  "Твоя похвала - лучший мотиватор :)",
  "Я тебя очень сильно люблю",
  "Ты лучшая мама на свете"
];

const gallery = document.getElementById('gallery');

// Разбиваем 35 фото на группы по 2 штуки
const chunks = [];
for (let i = 0; i < photos.length; i += 2) {
  chunks.push(photos.slice(i, i + 2));
}

// Последовательность: Лево, Право, Лево -> Пожелание -> Право, Лево, Право -> Пожелание...
const sequence = ['L', 'R', 'L', 'WISH', 'R', 'L', 'R', 'WISH', 'L', 'R', 'L', 'WISH', 'R', 'L', 'R', 'WISH', 'L', 'R', 'L', 'WISH', 'R', 'L', 'R'];

let html = '';
let chunkIdx = 0;
let wishIdx = 0;
let seqIdx = 0;

// Функция для отрисовки изогнутой линии
function getConnector(type) {
  let path = '';
  // Координаты центров: Лево (27.5), Центр (50), Право (72.5)
  if (type === 'L2R') path = "M 27.5,0 C 27.5,50 72.5,50 72.5,100";
  if (type === 'R2L') path = "M 72.5,0 C 72.5,50 27.5,50 27.5,100";
  if (type === 'L2C') path = "M 27.5,0 C 27.5,50 50,50 50,100";
  if (type === 'C2R') path = "M 50,0 C 50,50 72.5,50 72.5,100";
  if (type === 'R2C') path = "M 72.5,0 C 72.5,50 50,50 50,100";
  if (type === 'C2L') path = "M 50,0 C 50,50 27.5,50 27.5,100";

  return `
    <div class="connector">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="${path}" fill="none" stroke="#d35d6e" stroke-width="3" stroke-dasharray="6,6" vector-effect="non-scaling-stroke" />
      </svg>
    </div>`;
}

// Генерация HTML
while (seqIdx < sequence.length && chunkIdx < chunks.length) {
  const pos = sequence[seqIdx];

  // Если позиция - пожелание
  if (pos === 'WISH') {
    html += `
      <div class="wish-section">
        <div class="wish-text">${wishes[wishIdx % wishes.length]}</div>
        <div class="wish-heart">❤️</div>
      </div>`;
    wishIdx++;
    seqIdx++;

    // Добавляем линию ПОСЛЕ пожелания, ведущую к следующей группе
    if (seqIdx < sequence.length && chunkIdx < chunks.length) {
      const nextPos = sequence[seqIdx];
      html += getConnector(nextPos === 'L' ? 'C2L' : 'C2R');
    }
    continue;
  }

  // Рендерим группу из 2 фото
  const photosInChunk = chunks[chunkIdx];
  const groupClass = pos === 'L' ? 'group left' : 'group right';
  let groupHtml = `<div class="${groupClass}">`;
  photosInChunk.forEach(file => {
    groupHtml += `<div class="photo"><img src="photos/${file}" data-src="photos/${file}" alt="" loading="lazy"></div>`;
  });
  groupHtml += `</div>`;
  html += groupHtml;

  // Добавляем линию между группами
  if (seqIdx < sequence.length - 1 && chunkIdx < chunks.length - 1) {
    const nextPos = sequence[seqIdx + 1];
    if (nextPos === 'WISH') {
      html += getConnector(pos === 'L' ? 'L2C' : 'R2C');
    } else if (pos === 'L' && nextPos === 'R') {
      html += getConnector('L2R');
    } else if (pos === 'R' && nextPos === 'L') {
      html += getConnector('R2L');
    }
  }

  chunkIdx++;
  seqIdx++;
}

gallery.innerHTML = html;

// ==========================================
// Появление при скролле
// ==========================================
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
);

document.querySelectorAll('.photo').forEach((el) => observer.observe(el));

// ==========================================
// ЛАЙТБОКС (Открытие фото)
// ==========================================
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxClose = document.querySelector('.lightbox-close');

document.querySelectorAll('.photo img').forEach(img => {
  img.addEventListener('click', (e) => {
    lightboxImg.src = e.target.dataset.src;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  });
});

function closeLightbox() {
  lightbox.classList.remove('active');
  document.body.style.overflow = '';
}

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox || e.target === lightboxClose) closeLightbox();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightbox.classList.contains('active')) closeLightbox();
});

// ==========================================
// Прогресс-бар и параллакс
// ==========================================
const progressBar = document.getElementById('progressBar');
const heroContent = document.querySelector('.hero-content');

window.addEventListener('scroll', () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = (scrollTop / docHeight) * 100 + '%';

  if (scrollTop < window.innerHeight && heroContent) {
    heroContent.style.transform = `translateY(${scrollTop * 0.3}px)`;
    heroContent.style.opacity = Math.max(0, 1 - scrollTop / (window.innerHeight * 0.7));
  }
}, { passive: true });
