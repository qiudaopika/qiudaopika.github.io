'use strict';

const root = document.documentElement;
const theme = document.querySelector('#theme');
theme.hidden = false;
theme.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
theme.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
  try { localStorage.setItem('site-theme', root.dataset.theme); } catch {}
});

const nav = document.querySelector('nav');
const menu = document.querySelector('#menu-toggle');
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
menu.hidden = false;
root.classList.add('interactive');

function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && nav.classList.contains('open')) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});

// Keep the location marker in sync when visitors scroll without using the menu.
let active = 0;
function markLocation() {
  let current = 0;
  const line = Math.min(window.innerHeight * .32, 220);
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= line) current = i;
  });
  if (window.scrollY > 0 && Math.ceil(window.innerHeight + window.scrollY) >= root.scrollHeight - 1) {
    const anchor = links.findIndex(link => link.hash === location.hash);
    current = anchor >= 0 && sections[anchor].getBoundingClientRect().top >= 0 ? anchor : links.length - 1;
  }
  if (active !== current) {
    links[active].removeAttribute('aria-current');
    links[current].setAttribute('aria-current', 'location');
    active = current;
  }
}
window.addEventListener('scroll', markLocation, { passive: true });
window.addEventListener('resize', markLocation);

const list = document.querySelector('#papers');
const papers = [...list.querySelectorAll('article')];
const groups = [...list.children];
const views = document.querySelectorAll('[data-view]');
const more = document.querySelector('.more');
const search = document.querySelector('#search-toggle');
const searchRow = document.querySelector('#search-row');
const query = document.querySelector('#query');
const noResults = document.querySelector('#no-results');
const note = document.querySelector('#publications .note');
const normalize = text => text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim();
const terms = papers.map(paper => normalize([
  paper.parentElement.querySelector('h3').textContent, paper.textContent,
  paper.dataset.venue, paper.dataset.keywords
].join(' ')));
document.querySelector('.tools').hidden = false;

function showPapers(selected, searching = false) {
  const words = searching ? normalize(query.value).split(' ') : [];
  let count = 0;
  let hasEqualAuthors = false;
  papers.forEach((paper, i) => {
    paper.hidden = (selected && !paper.classList.contains('selected')) ||
      words.some(word => !terms[i].includes(word));
    if (!paper.hidden) {
      count++;
      if (paper.querySelector('sup')) hasEqualAuthors = true;
    }
  });
  groups.forEach(group => { group.hidden = !group.querySelector('article:not([hidden])'); });
  views.forEach(button => button.setAttribute('aria-pressed', String((button.dataset.view === 'selected') === selected)));
  more.hidden = !selected;
  note.hidden = !hasEqualAuthors;
  searchRow.hidden = !searching;
  search.setAttribute('aria-expanded', String(searching));
  search.querySelector('use').setAttribute('href', searching ? '#close' : '#search');
  search.setAttribute('aria-label', searching ? 'Close search' : 'Search all papers');
  document.querySelector('#result-count').textContent = count + ' of ' + papers.length;
  noResults.hidden = count !== 0;
  if (!searching) query.value = '';
}
views.forEach(button => button.addEventListener('click', () => showPapers(button.dataset.view === 'selected')));
more.addEventListener('click', () => {
  showPapers(false);
  document.querySelector('[data-view="all"]').focus({preventScroll: true});
  document.querySelector('#publications').scrollIntoView();
});
search.addEventListener('click', () => {
  showPapers(false, searchRow.hidden);
  if (!searchRow.hidden) query.focus({preventScroll: true});
});
query.addEventListener('input', () => showPapers(false, true));
query.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !query.value) {
    showPapers(false);
    search.focus();
  }
});
noResults.querySelector('button').addEventListener('click', () => {
  query.value = '';
  showPapers(false, true);
  query.focus();
});
// A link to a topic or paper should work even if a filter hid its destination.
function revealTarget() {
  const target = document.getElementById(location.hash.slice(1));
  if (!groups.includes(target) && !papers.includes(target)) return;
  showPapers(false);
  target.scrollIntoView();
}
// Following the same topic link twice doesn't trigger a second hashchange.
document.querySelector('.intro').addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link && link.hash === location.hash) revealTarget();
});
showPapers(false);
window.addEventListener('hashchange', () => {
  revealTarget();
  markLocation();
});
markLocation();

// The visible entry is the source of each citation, including the author order.
function citationFor(paper) {
  const {venue, pages, volume, number} = paper.dataset;
  const url = paper.querySelector('h4 a').href;
  const arxiv = paper.querySelector('.resources a[href^="https://arxiv.org/abs/"]');
  const year = paper.querySelector('time').textContent;
  const names = paper.querySelector('.authors').textContent.replaceAll('*', '').split(', ');
  const title = paper.querySelector('h4').textContent.replace('²', '$^2$');
  const type = volume ? 'article' : venue ? 'inproceedings' : 'misc';
  const key = names[0].split(' ').pop().toLowerCase() + year + paper.id.replaceAll('-', '');
  const fields = {title: '{' + title + '}', author: names.join(' and '), year};
  if (venue) fields[volume ? 'journal' : 'booktitle'] = venue;
  if (volume) Object.assign(fields, {volume, number});
  if (pages) fields.pages = pages;
  if (url.startsWith('https://doi.org/')) fields.doi = url.split('doi.org/')[1];
  if (arxiv) Object.assign(fields, {archivePrefix: 'arXiv', eprint: arxiv.href.split('/').pop()});
  fields.url = url;
  return '@' + type + '{' + key + ',\n' +
    Object.entries(fields).map(([label, value]) => '  ' + label + ' = {' + value + '}').join(',\n') + '\n}';
}

const dialog = document.querySelector('#citation');
const code = dialog.querySelector('pre');
const copied = dialog.querySelector('[role="status"]');
if (dialog.showModal) {
  papers.filter(paper => paper.querySelector('.authors')).forEach(paper => {
    const cite = document.createElement('button');
    cite.type = 'button';
    cite.textContent = 'BibTeX';
    cite.setAttribute('aria-haspopup', 'dialog');
    cite.addEventListener('click', () => {
      code.textContent = citationFor(paper);
      copied.textContent = '';
      dialog.showModal();
    });
    paper.querySelector('.resources').append(cite);
  });
}
dialog.querySelector('.icon-button').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const {left, right, top, bottom} = dialog.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
});
document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(code.textContent);
    copied.textContent = 'Copied';
  } catch {
    window.getSelection().selectAllChildren(code);
    copied.textContent = 'Selected. Use Ctrl+C or ⌘C to copy.';
  }
});
