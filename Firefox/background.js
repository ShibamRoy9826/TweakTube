const shorts = "https://youtube.com/shorts";

function insertCSSCompat(tabID, theme) {
  const filePath = `themes/${theme}.css`;
  if (chrome.scripting && chrome.scripting.insertCSS) {
    try {
      chrome.scripting.insertCSS({
        files: [filePath],
        target: { tabId: tabID },
      });
      return;
    } catch (e) {
      // fall through to other methods
    }
  }

  // Fallback for browsers (like Firefox) that don't support chrome.scripting
  if (chrome.tabs && chrome.tabs.insertCSS) {
    try {
      chrome.tabs.insertCSS(tabID, { file: filePath });
      return;
    } catch (e) {
      // fall through to messaging fallback
    }
  }

  // Last-resort: ask the content script to insert the stylesheet
  try {
    chrome.tabs.sendMessage(tabID, { action: "applyTheme", theme });
  } catch (e) {
    // nothing we can do
  }
}

function setTheme(theme, tabID) {
  insertCSSCompat(tabID, theme);
}

chrome.action.onClicked.addListener(async (tab) => {
    if (tab.url.startsWith(shorts)) {
        chrome.tabs.update(tab.id, { url: "https://www.youtube.com" });
    }
});


chrome.tabs.onActivated.addListener((currTab) => {
    chrome.tabs.get(currTab.tabId, (tab) => {
        if (tab.url && tab.url.includes("youtube.com")) {
          chrome.storage.local.get("theme", (data) => {
              if(data.theme==undefined){
                chrome.storage.local.set({theme:"default"});
                setTheme("default",tab.id);
              }else{
                setTheme(data.theme,tab.id);
              }
          });
        }
    });
});

chrome.tabs.onUpdated.addListener((tabId,currTabInfo,tab) => {
    chrome.tabs.get(tabId, (tab) => {
        if (tab.url && tab.url.includes("youtube.com")) {
          chrome.storage.local.get("theme", (data) => {
              if(data.theme==undefined){
                chrome.storage.local.set({theme:"default"});
                setTheme("default",tab.id);
              }else{
                setTheme(data.theme,tab.id);
              }
          });
        }
    });
});


chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if(message.theme!==undefined && message.tabID!==undefined){
    setTheme(message.theme,message.tabID);
}

});
