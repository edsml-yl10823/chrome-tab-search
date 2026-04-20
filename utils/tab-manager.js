const TabManager = {
  async getAllTabs() {
    const tabs = await chrome.tabs.query({});
    const groups = await this.getAllGroups();
    const groupMap = new Map(groups.map(g => [g.id, g]));

    return tabs.map(tab => ({
      id: tab.id,
      windowId: tab.windowId,
      title: tab.title || '',
      url: tab.url || '',
      favIconUrl: tab.favIconUrl || '',
      active: tab.active,
      pinned: tab.pinned,
      groupId: tab.groupId,
      groupName: groupMap.get(tab.groupId)?.title || '',
      groupColor: groupMap.get(tab.groupId)?.color || '',
    }));
  },

  async getAllGroups() {
    try {
      return await chrome.tabGroups.query({});
    } catch {
      return [];
    }
  },

  async activateTab(tabId, windowId) {
    try {
      await chrome.tabs.update(tabId, { active: true });
      await chrome.windows.update(windowId, { focused: true });
    } catch {
      // tab may have been closed already
    }
  },

  async closeTabs(tabIds) {
    try {
      await chrome.tabs.remove(tabIds);
    } catch {
      // silently ignore
    }
  },

  async closeTab(tabId) {
    return this.closeTabs([tabId]);
  },

  findDuplicates(tabs) {
    const urlMap = new Map();

    for (const tab of tabs) {
      try {
        const parsed = new URL(tab.url);
        const key = parsed.origin + parsed.pathname;
        if (!urlMap.has(key)) {
          urlMap.set(key, []);
        }
        urlMap.get(key).push(tab);
      } catch {
        // invalid URL (e.g. chrome:// pages), skip
      }
    }

    const duplicateGroups = [];
    for (const [, group] of urlMap) {
      if (group.length > 1) {
        duplicateGroups.push(group);
      }
    }

    return duplicateGroups;
  },
};
