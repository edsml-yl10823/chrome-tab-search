chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

function notifySidePanel(type, data) {
  chrome.runtime.sendMessage({ type, data }).catch(() => {
    // Side Panel not open, ignore
  });
}

chrome.tabs.onCreated.addListener(tab => {
  notifySidePanel('tab-created', { tabId: tab.id });
});

chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
  notifySidePanel('tab-removed', { tabId, windowId: removeInfo.windowId });
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.title || changeInfo.url || changeInfo.favIconUrl || changeInfo.groupId !== undefined) {
    notifySidePanel('tab-updated', { tabId });
  }
});

chrome.tabs.onMoved.addListener((tabId) => {
  notifySidePanel('tab-moved', { tabId });
});

chrome.tabs.onActivated.addListener((activeInfo) => {
  notifySidePanel('tab-activated', { tabId: activeInfo.tabId, windowId: activeInfo.windowId });
});

chrome.tabGroups.onCreated.addListener(() => {
  notifySidePanel('groups-changed', {});
});

chrome.tabGroups.onRemoved.addListener(() => {
  notifySidePanel('groups-changed', {});
});

chrome.tabGroups.onUpdated.addListener(() => {
  notifySidePanel('groups-changed', {});
});
