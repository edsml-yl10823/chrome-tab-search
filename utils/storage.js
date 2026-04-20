const SessionStorage = {
  STORAGE_KEY: 'saved_sessions',

  async getSessions() {
    const result = await chrome.storage.local.get(this.STORAGE_KEY);
    return result[this.STORAGE_KEY] || [];
  },

  async saveSession(name, tabs) {
    const sessions = await this.getSessions();
    const session = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name,
      tabs: tabs.map(t => ({
        title: t.title,
        url: t.url,
        groupName: t.groupName,
      })),
      createdAt: Date.now(),
    };
    sessions.unshift(session);
    await chrome.storage.local.set({ [this.STORAGE_KEY]: sessions });
    return session;
  },

  async deleteSession(sessionId) {
    const sessions = await this.getSessions();
    const filtered = sessions.filter(s => s.id !== sessionId);
    await chrome.storage.local.set({ [this.STORAGE_KEY]: filtered });
  },

  async restoreSession(sessionId) {
    const sessions = await this.getSessions();
    const session = sessions.find(s => s.id === sessionId);
    if (!session) return;

    const newWindow = await chrome.windows.create({ url: session.tabs[0]?.url });
    const additionalUrls = session.tabs.slice(1).map(t => t.url);
    for (const url of additionalUrls) {
      await chrome.tabs.create({ windowId: newWindow.id, url });
    }
  },
};
