const MAX_WORDS = 30;

const enabledBox = document.querySelector('#enabled');
const form = document.querySelector('#add-form');
const input = document.querySelector('#word-input');
const errorText = document.querySelector('#error');
const list = document.querySelector('#word-list');
const emptyText = document.querySelector('#empty');
const colorSelect = document.querySelector('#color');

let words = [];

function showWords() {
  list.innerHTML = '';

  for (const word of words) {
    const item = document.createElement('li');
    const text = document.createElement('span');
    text.textContent = word;

    const removeButton = document.createElement('button');
    removeButton.textContent = 'x';
    removeButton.title = 'Remove';
    removeButton.addEventListener('click', () => removeWord(word));

    item.append(text, removeButton);
    list.append(item);
  }

  emptyText.hidden = words.length > 0;
}

async function saveWords() {
  await browser.storage.local.set({ words: words });
  showWords();
}

function removeWord(word) {
  words = words.filter((w) => w !== word);
  saveWords();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const word = input.value.trim().toLowerCase();

  if (word.length < 2) {
    errorText.textContent = 'Type at least 2 characters.';
    return;
  }
  if (words.includes(word)) {
    errorText.textContent = 'This word is already in the list.';
    return;
  }
  if (words.length >= MAX_WORDS) {
    errorText.textContent = 'The list is full (max ' + MAX_WORDS + ' words).';
    return;
  }

  errorText.textContent = '';
  input.value = '';
  words.push(word);
  saveWords();
});

enabledBox.addEventListener('change', () => {
  browser.storage.local.set({ enabled: enabledBox.checked });
});

colorSelect.addEventListener('change', () => {
  browser.storage.local.set({ color: colorSelect.value });
});

// load what was saved before
async function loadSettings() {
  const data = await browser.storage.local.get(['words', 'color', 'enabled']);

  if (Array.isArray(data.words)) {
    words = data.words;
  }
  if (data.color) {
    colorSelect.value = data.color;
  }
  enabledBox.checked = data.enabled !== false;

  showWords();
}

loadSettings();
