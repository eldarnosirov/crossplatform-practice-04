const note = document.querySelector('#note');
const saved = document.querySelector('#saved');
const network = document.querySelector('#network');
const result = document.querySelector('#result');
const number = document.querySelector('#number');

note.value = localStorage.getItem('note') ?? '';
note.addEventListener('input', () => {
  localStorage.setItem('note', note.value);
  saved.textContent = 'Сохранено в этом браузере';
});

function showStatus() {
  network.textContent = navigator.onLine ? 'Онлайн' : 'Без сети';
  network.classList.toggle('offline', !navigator.onLine);
}
showStatus();
window.addEventListener('online', showStatus);
window.addEventListener('offline', showStatus);

const standalone = matchMedia('(display-mode: standalone)').matches;
document.querySelector('#origin').textContent = standalone ? 'Отдельное окно' : location.origin;

async function loadWasm() {
  const response = await fetch('./function.wasm');
  const bytes = await response.arrayBuffer();
  const { instance } = await WebAssembly.instantiate(bytes);
  document.querySelector('button').disabled = false;
  number.addEventListener('input', () => { result.textContent = ''; });
  document.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const n = number.valueAsNumber;
    result.textContent = n + ' × ' + n + ' = ' + instance.exports.square(n);
  });
}
loadWasm().catch(() => { result.textContent = 'Модуль недоступен'; });

if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker;
  let controlled = Boolean(sw.controller);
  sw.addEventListener('controllerchange', () => {
    if (controlled) location.reload();
    controlled = true;
  });
  sw.addEventListener('message', event => {
    document.querySelector('#version').textContent = event.data;
  });
  sw.register('./service-worker.js').then(() => sw.ready)
    .then(registration => registration.active.postMessage('version'))
    .catch(() => { saved.textContent = 'Офлайн-режим недоступен'; });
}
