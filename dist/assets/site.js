const menu = document.querySelector('.toggle');
const nav = document.querySelector('#navigation');
const dialog = document.querySelector('dialog');
const heading = dialog.querySelector('h2');
const field = dialog.querySelector('.field');
const input = field.querySelector('input');
const results = dialog.querySelector('.results');
const notice = dialog.querySelector('[role=status]');
const search = document.querySelector('.search');
const dismiss = dialog.querySelector('.dismiss');
const courses = new Map();

// The exam courses also appear in their respective grades.
for (const link of document.querySelectorAll('.course, .extra')) {
  if (!courses.has(link.href)) courses.set(link.href, link);
}

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}

menu.hidden = false;
menu.addEventListener('click', event => {
  const opening = !nav.classList.contains('open');
  setMenu(opening);
  if (opening && !event.detail) nav.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
});

function normalize(value) {
  return value.toLowerCase().replaceAll('ё', 'е');
}

function showResults() {
  const words = normalize(input.value).trim().split(/\s+/);
  const items = [];
  for (const link of courses.values()) {
    const groups = link.closest('.grade')?.querySelector('.label').textContent || '';
    const text = normalize(groups + ' ' + link.textContent);
    if (words.every(word => text.includes(word))) items.push(link.cloneNode(true));
  }
  results.replaceChildren(...items);
  notice.textContent = items.length ? '' : 'Курсов не найдено. Попробуйте другое название или номер класса.';
}

function openCourses(grade) {
  setMenu(false);
  field.hidden = Boolean(grade);
  notice.textContent = '';
  if (grade) {
    heading.textContent = grade.querySelector('.label').textContent;
    results.replaceChildren(...Array.from(grade.querySelectorAll('.course'), a => a.cloneNode(true)));
  } else {
    heading.textContent = 'Поиск по курсам';
    input.value = '';
    showResults();
  }
  dialog.showModal();
  dialog.scrollTop = 0;
  (grade ? dismiss : input).focus({preventScroll: true});
}

if (typeof dialog.showModal === 'function') {
  search.hidden = false;
  search.addEventListener('click', () => openCourses());
  input.addEventListener('input', showResults);
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
    }
  });
  for (const grade of document.querySelectorAll('.grade')) {
    const trigger = grade.querySelector('summary');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', event => {
      event.preventDefault();
      openCourses(grade);
    });
  }
  dismiss.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
    if (event.key !== '/' || event.altKey || event.ctrlKey || event.metaKey ||
        event.defaultPrevented || dialog.open || event.target.isContentEditable ||
        event.target.matches('input,textarea,select')) return;
    event.preventDefault();
    openCourses();
  });
}

// Start only once the photo is ready. Replay from the current end of the zoom.
const view = document.querySelector('.campus-view');
const photo = view.querySelector('.building');
const shot = view.querySelector('.shot');
const replay = document.querySelector('.replay');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

function updateMotion() {
  const enabled = motion.matches && photo.naturalWidth > 0;
  replay.hidden = !enabled;
  view.classList.toggle('playing', enabled);
  if (!enabled) view.classList.remove('pull-back');
}

photo.addEventListener('load', updateMotion, {once:true});
motion.addEventListener('change', updateMotion);
updateMotion();

replay.addEventListener('click', () => {
  const animations = shot.getAnimations({subtree:true});
  const zoom = animations.find(a => a.animationName === 'approach');
  if (zoom) {
    // Change direction without jumping if replay is pressed mid-shot.
    const duration = zoom.effect.getTiming().duration;
    const time = Math.min(duration, zoom.currentTime);
    view.classList.toggle('pull-back');
    zoom.currentTime = duration - time;
  }
  for (const animation of animations) {
    if (animation !== zoom) animation.currentTime = 0;
    animation.play();
  }
});
