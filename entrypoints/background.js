export default defineBackground(() => {
  // the content script sends how many matches it found on its page
  browser.runtime.onMessage.addListener((message, sender) => {
    if (message.type !== 'count' || !sender.tab) return;

    let text = '';
    if (message.count > 99) {
      text = '99+';
    } else if (message.count > 0) {
      text = String(message.count);
    }

    // tabId makes the badge different for every tab
    browser.action.setBadgeBackgroundColor({ color: '#d93025', tabId: sender.tab.id });
    browser.action.setBadgeText({ text: text, tabId: sender.tab.id });
  });
});
