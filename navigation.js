const links = [...document.querySelectorAll('.sidebar nav a')];
const chapters = links.map(link => document.getElementById(link.hash.slice(1)));

let picker;
function updateCurrentChapter() {
  const readingLine = Math.min(window.innerHeight * 0.3, 175);
  const lastVisible = chapters.findLastIndex(chapter => chapter.getBoundingClientRect().top <= readingLine);
  const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
  const current = nearBottom ? links.length - 1 : Math.max(0, lastVisible);
  if (picker) {
    const selected = window.scrollY < 10 ? links.length : current;
    if (picker.selectedIndex !== selected) picker.selectedIndex = selected;
  }
  links.forEach((link, index) => {
    if (index === current) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

let pendingUpdate = false;
function scheduleUpdate() {
  if (pendingUpdate) return;
  pendingUpdate = true;
  requestAnimationFrame(() => {
    pendingUpdate = false;
    updateCurrentChapter();
  });
}

window.addEventListener('load', scheduleUpdate);
window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);

// A native picker keeps the full contents reachable on narrow screens.
if (links.length) {
  picker = document.createElement('select');
  picker.className = 'mobile-contents';
  picker.setAttribute('aria-label', '目录，跳转到小节');
  links.forEach(link => picker.add(new Option('目录 · ' + link.textContent.trim(), link.hash)));
  picker.add(new Option('目录 · 返回页首', '#top'));
  picker.addEventListener('change', () => {
    const target = document.getElementById(picker.value.slice(1));
    if (target) {
      location.hash = picker.value;
      target.scrollIntoView();
      picker.blur();
      scheduleUpdate();
    }
  });
  document.querySelector('.sidebar').prepend(picker);
  scheduleUpdate();
}

if ('ResizeObserver' in window) {
  const widths = new ResizeObserver(entries => {
    for (const {target} of entries) {
      target.classList.toggle('wide-math', target.scrollWidth > target.clientWidth + 2);
    }
  });
  document.querySelectorAll('.equation, .occupation-table, .table-wrap').forEach(el => widths.observe(el));
}

