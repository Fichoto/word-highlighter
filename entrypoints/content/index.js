import './style.css';

const COLORS = ['yellow', 'green', 'pink', 'blue'];
const SKIP_TAGS = ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA'];

function clearHighlights() {
  for (const color of COLORS) {
    CSS.highlights.delete('word-highlighter-' + color);
  }
}

// finds the words in all text on the page and returns how many it found
function highlightWords(words, color) {
  // put \ before special characters so they are searched as normal text
  const escaped = words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(escaped.join('|'), 'gi');
  const highlight = new Highlight();

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    if (!SKIP_TAGS.includes(node.parentElement.tagName)) {
      for (const match of node.textContent.matchAll(regex)) {
        const range = new Range();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        highlight.add(range);
      }
    }
    node = walker.nextNode();
  }

  CSS.highlights.set('word-highlighter-' + color, highlight);
  return highlight.size;
}

export default defineContentScript({
  matches: ['http://*/*', 'https://*/*'],

  main(ctx) {
    // older browsers don't have the highlight API, pages like images don't have text
    if (!CSS.highlights || !document.body) return;

    async function update() {
      const data = await browser.storage.local.get(['words', 'color', 'enabled']);
      const words = Array.isArray(data.words) ? data.words : [];
      const color = COLORS.includes(data.color) ? data.color : 'yellow';
      const enabled = data.enabled !== false;

      clearHighlights();
      let count = 0;
      if (enabled && words.length > 0) {
        count = highlightWords(words, color);
      }
      browser.runtime.sendMessage({ type: 'count', count: count });
    }

    update();

    // runs when something is changed from the popup
    browser.storage.onChanged.addListener(update);

    // a lot of pages load more content later, so search again when the page changes
    let timer;
    const observer = new MutationObserver(() => {
      clearTimeout(timer);
      timer = ctx.setTimeout(update, 500);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  },
});
