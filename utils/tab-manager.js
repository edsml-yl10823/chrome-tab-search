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

  groupByDomain(tabs) {
    const SITE_ALIASES = {
      'www.youtube.com': 'YouTube',
      'm.youtube.com': 'YouTube',
      'youtube.com': 'YouTube',
      'www.google.com': 'Google',
      'mail.google.com': 'Gmail',
      'docs.google.com': 'Google Docs',
      'drive.google.com': 'Google Drive',
      'calendar.google.com': 'Google Calendar',
      'www.github.com': 'GitHub',
      'github.com': 'GitHub',
      'www.reddit.com': 'Reddit',
      'old.reddit.com': 'Reddit',
      'www.twitter.com': 'Twitter / X',
      'twitter.com': 'Twitter / X',
      'x.com': 'Twitter / X',
      'www.bilibili.com': 'Bilibili',
      'www.zhihu.com': '知乎',
      'zhuanlan.zhihu.com': '知乎',
      'www.notion.so': 'Notion',
      'notion.so': 'Notion',
      'www.figma.com': 'Figma',
      'figma.com': 'Figma',
      'chat.openai.com': 'ChatGPT',
      'chatgpt.com': 'ChatGPT',
      'www.amazon.com': 'Amazon',
      'www.amazon.cn': 'Amazon',
      'www.wikipedia.org': 'Wikipedia',
      'en.wikipedia.org': 'Wikipedia',
      'zh.wikipedia.org': 'Wikipedia',
      'www.stackoverflow.com': 'Stack Overflow',
      'stackoverflow.com': 'Stack Overflow',
    };

    const groups = new Map();

    for (const tab of tabs) {
      let siteName;
      try {
        const parsed = new URL(tab.url);
        const hostname = parsed.hostname;

        if (SITE_ALIASES[hostname]) {
          siteName = SITE_ALIASES[hostname];
        } else {
          const parts = hostname.split('.');
          if (parts.length >= 2) {
            siteName = parts[parts.length - 2];
            siteName = siteName.charAt(0).toUpperCase() + siteName.slice(1);
          } else {
            siteName = hostname;
          }
        }
      } catch {
        siteName = '其他';
      }

      if (!groups.has(siteName)) {
        const favicon = tab.favIconUrl || '';
        groups.set(siteName, { name: siteName, favicon, tabs: [] });
      }
      groups.get(siteName).tabs.push(tab);
    }

    const sorted = [...groups.entries()].sort((a, b) => b[1].tabs.length - a[1].tabs.length);
    return new Map(sorted);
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
