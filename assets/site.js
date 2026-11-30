const search = document.querySelector('#course-search');
const courses = [...document.querySelectorAll('.course-card')];
const filters = [...document.querySelectorAll('[data-filter]')];
const count = document.querySelector('.result-count');
const empty = document.querySelector('.empty');
const reset = document.querySelector('#reset-catalog');
const plural = new Intl.PluralRules('ru');
const countLabels = { one: 'курс', few: 'курса', many: 'курсов', other: 'курса' };
let activeFilter = 'all';

function normalize(text) {
  return text.toLocaleLowerCase('ru').replaceAll('ё', 'е');
}

function updateCatalog() {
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
  filter.addEventListener('click', () => {
    activeFilter = filter.dataset.filter;
    updateCatalog();
  });
}

search.addEventListener('input', updateCatalog);
reset.addEventListener('click', () => {
  search.value = '';
  activeFilter = 'all';
  updateCatalog();
  search.focus();
});

const navigation = [...document.querySelectorAll('.primary-nav a')];
function updateNavigation() {
  const current = navigation.find(link => link.hash === location.hash) || navigation[0];
  for (const link of navigation) link.removeAttribute('aria-current');
  current.setAttribute('aria-current', 'location');
}

window.addEventListener('hashchange', updateNavigation);
updateNavigation();
for (const control of document.querySelectorAll('[data-enhancement]')) control.hidden = false;
