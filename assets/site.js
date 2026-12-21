const search = document.querySelector('#course-search');
const courses = [...document.querySelectorAll('.course-card')];
const filters = [...document.querySelectorAll('[data-filter]')];
const count = document.querySelector('.result-count');
const empty = document.querySelector('.empty');
const reset = document.querySelector('#reset-catalog');
const list = document.querySelector('.course-list');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const plural = new Intl.PluralRules('ru');
const countLabels = { one: 'курс', few: 'курса', many: 'курсов', other: 'курса' };
let activeFilter = 'all';
let catalogAnimation;

function normalize(text) {
  return text.toLocaleLowerCase('ru').replaceAll('ё', 'е');
}

function updateCatalog() {
  catalogAnimation?.cancel();
  const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  let visible = 0;

  for (const course of courses) {
    const groups = course.dataset.groups.split(' ');
    const matchesFilter = activeFilter === 'all' || groups.includes(activeFilter);
    const searchableText = normalize(course.querySelector('.course-copy').textContent);
    course.hidden = !(matchesFilter && terms.every(term => searchableText.includes(term)));
    if (!course.hidden) visible++;
  }

  for (const filter of filters) {
    filter.setAttribute('aria-pressed', String(filter.dataset.filter === activeFilter));
  }
  count.textContent = visible + ' ' + countLabels[plural.select(visible)];
  empty.hidden = visible !== 0;
}

for (const filter of filters) {
  filter.addEventListener('click', event => {
    if (activeFilter === filter.dataset.filter) return;
    activeFilter = filter.dataset.filter;
    updateCatalog();
    if (event.detail && !reducedMotion.matches) {
      catalogAnimation = list.animate(
        [{ opacity: .48, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
        { duration: 230, easing: 'cubic-bezier(.23, 1, .32, 1)' }
      );
    }
  });
}

search.addEventListener('input', updateCatalog);
document.addEventListener('keydown', event => {
  if (event.key !== '/' || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
  if (event.target.isContentEditable || event.target.matches('input, textarea, select')) return;

  event.preventDefault();
  search.focus();
});
reset.addEventListener('click', () => {
  search.value = '';
  activeFilter = 'all';
  updateCatalog();
  search.focus();
});

const navigation = [...document.querySelectorAll('.primary-nav a')];
function updateNavigation() {
  const current = navigation.find(link => link.hash === location.hash);
  for (const link of navigation) link.removeAttribute('aria-current');
  current?.setAttribute('aria-current', 'location');
}

window.addEventListener('hashchange', updateNavigation);
updateNavigation();
for (const control of document.querySelectorAll('[data-enhancement]')) control.hidden = false;

// Keep the screen, keyboard and computer on one plane as the hero moves.
const hero = document.querySelector('.hero');
const machine = hero.querySelector('.machine');
const pointer = hero.querySelector('.pointer');
const spark = hero.querySelector('.spark-left');
let pendingFrame = 0;

function updateArtwork() {
  pendingFrame = 0;
  const bounds = hero.getBoundingClientRect();
  const progress = Math.min(1, Math.max(0, -bounds.top / bounds.height));
  machine.style.transform = 'translateY(' + 22 * progress + 'px)';
  pointer.style.transform = 'translateY(' + -40 * progress + 'px) rotate(' + (-13 + 19 * progress) + 'deg)';
  spark.style.transform = 'translateY(' + -20 * progress + 'px)';
}

function scheduleArtwork() {
  if (!pendingFrame) pendingFrame = requestAnimationFrame(updateArtwork);
}

function configureMotion() {
  if (reducedMotion.matches) {
    catalogAnimation?.cancel();
    window.removeEventListener('scroll', scheduleArtwork);
    cancelAnimationFrame(pendingFrame);
    pendingFrame = 0;
    for (const layer of [machine, pointer, spark]) layer.style.removeProperty('transform');
  } else {
    window.addEventListener('scroll', scheduleArtwork, { passive: true });
    scheduleArtwork();
  }
}

reducedMotion.addEventListener('change', configureMotion);
configureMotion();
