const countingDemo = document.querySelector('#counting-demo');
const controls = countingDemo.querySelector('form');
const states = controls.elements.states;
const particles = controls.elements.particles;
const feedback = countingDemo.querySelector('[data-count-feedback]');
const results = countingDemo.querySelector('.counting-results');
const formatInteger = new Intl.NumberFormat('zh-CN');

function choose(total, selected) {
  if (selected > total) return 0n;
  const terms = Math.min(selected, total - selected);
  let count = 1n;
  for (let i = 1; i <= terms; i += 1) {
    count = count * BigInt(total - terms + i) / BigInt(i);
  }
  return count;
}

function showArrangement(list, occupations) {
  list.replaceChildren(...occupations.map((occupation, index) => {
    const item = document.createElement('li');
    item.textContent = occupation;
    item.setAttribute('aria-label', `态 ${index + 1} 有 ${occupation} 个粒子`);
    item.classList.toggle('occupied', occupation > 0);
    return item;
  }));
}

// Count completions of each prefix to navigate without storing all configurations.
function browse(list, g, n, fermion) {
  const ways = (slots, left) => fermion ? choose(slots, left) : choose(slots + left - 1, left);
  const total = ways(g, n);
  let index = 0n;
  const nav = document.createElement('div');
  nav.className = 'qpages';
  nav.innerHTML = '<button type="button">上一种</button><button type="button">下一种</button><output></output>';
  if (total > 1n) list.after(nav);
  function draw() {
    let rank = index, left = n;
    const cells = [];
    for (let slots = g - 1; slots > 0; slots--) {
      let take = fermion ? Math.min(1, left) : left;
      while (take > 0) {
        const block = ways(slots, left - take);
        if (rank < block) break;
        rank -= block;
        take--;
      }
      cells.push(take);
      left -= take;
    }
    showArrangement(list, [...cells, left]);
    nav.lastElementChild.value = '第 ' + formatInteger.format(index + 1n) + ' 种';
  }
  nav.querySelectorAll('button').forEach((button, i) => {
    button.onclick = () => {
      index = (index + total + (i ? 1n : -1n)) % total;
      draw();
    };
  });
  draw();
}

function updateCounts() {
  results.querySelectorAll('.qpages').forEach(nav => nav.remove());
  const g = states.valueAsNumber;
  const n = particles.valueAsNumber;
  const valid = states.validity.valid && particles.validity.valid;
  results.hidden = !valid;
  feedback.textContent = valid ? '' : '请输入整数。单粒子态数为 1–100，粒子数为 0–100。';
  if (!valid) return;

  const canPlaceFermions = n <= g;
  const showCells = g <= 12;
  countingDemo.querySelector('[data-bose-count]').textContent = formatInteger.format(choose(n + g - 1, n));
  countingDemo.querySelector('[data-fermi-count]').textContent = formatInteger.format(choose(g, n));
  countingDemo.querySelector('[data-bose-formula]').textContent = `C(${n + g - 1}, ${n})`;
  countingDemo.querySelector('[data-fermi-formula]').textContent = canPlaceFermions ? `C(${g}, ${n})` : '粒子数超过态数，每态最多容纳一个费米子。';
  const boseCells = countingDemo.querySelector('[data-bose-cells]');
  const fermiCells = countingDemo.querySelector('[data-fermi-cells]');
  boseCells.hidden = !showCells;
  fermiCells.hidden = !showCells || !canPlaceFermions;
  countingDemo.querySelector('[data-count-note]').hidden = showCells;
  if (showCells) {
    browse(boseCells, g, n, false);
    if (canPlaceFermions) browse(fermiCells, g, n, true);
  }
}

controls.addEventListener('input', updateCounts);
controls.addEventListener('submit', event => {
  event.preventDefault();
  updateCounts();
});
updateCounts();
