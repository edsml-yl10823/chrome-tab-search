(function () {
  let allTabs = [];
  let selectedIds = new Set();
  let currentView = 'all';
  let searchQuery = '';
  let collapsedGroups = new Set();
  let debounceTimer = null;

  const dom = {
    searchInput: document.getElementById('search-input'),
    tabList: document.getElementById('tab-list'),
    actionBar: document.getElementById('action-bar'),
    selectedCount: document.getElementById('selected-count'),
    closeSelectedBtn: document.getElementById('close-selected-btn'),
    saveSessionBtn: document.getElementById('save-session-btn'),
    sessionBtn: document.getElementById('session-btn'),
    sessionPanel: document.getElementById('session-panel'),
    sessionCloseBtn: document.getElementById('session-close-btn'),
    sessionList: document.getElementById('session-list'),
    viewTabs: document.querySelectorAll('.view-tab'),
  };

  async function init() {
    await refreshTabs();
    bindEvents();
    render();
  }

  async function refreshTabs() {
    allTabs = await TabManager.getAllTabs();
  }

  function bindEvents() {
    dom.searchInput.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        searchQuery = dom.searchInput.value;
        render();
      }, 150);
    });

    dom.viewTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        currentView = tab.dataset.view;
        dom.viewTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        selectedIds.clear();
        render();
      });
    });

    dom.closeSelectedBtn.addEventListener('click', async () => {
      await TabManager.closeTabs([...selectedIds]);
      selectedIds.clear();
      await refreshTabs();
      render();
    });

    dom.saveSessionBtn.addEventListener('click', () => {
      showSaveDialog();
    });

    dom.sessionBtn.addEventListener('click', () => {
      showSessionPanel();
    });

    dom.sessionCloseBtn.addEventListener('click', () => {
      dom.sessionPanel.classList.add('hidden');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!dom.sessionPanel.classList.contains('hidden')) {
          dom.sessionPanel.classList.add('hidden');
          return;
        }
        if (searchQuery) {
          dom.searchInput.value = '';
          searchQuery = '';
          render();
          return;
        }
        if (selectedIds.size > 0) {
          selectedIds.clear();
          render();
        }
      }
    });

    chrome.runtime.onMessage.addListener((message) => {
      if (message.type) {
        refreshTabs().then(() => render());
      }
    });
  }

  function getVisibleTabs() {
    const filtered = SearchEngine.search(allTabs, searchQuery);

    if (currentView === 'duplicates') {
      const dupGroups = TabManager.findDuplicates(filtered);
      return { type: 'duplicates', groups: dupGroups };
    }

    if (currentView === 'groups') {
      const grouped = new Map();
      const ungrouped = [];
      for (const tab of filtered) {
        if (tab.groupId && tab.groupId !== -1) {
          const key = tab.groupId;
          if (!grouped.has(key)) {
            grouped.set(key, { name: tab.groupName, color: tab.groupColor, tabs: [] });
          }
          grouped.get(key).tabs.push(tab);
        } else {
          ungrouped.push(tab);
        }
      }
      return { type: 'groups', grouped, ungrouped };
    }

    const byWindow = new Map();
    for (const tab of filtered) {
      if (!byWindow.has(tab.windowId)) {
        byWindow.set(tab.windowId, []);
      }
      byWindow.get(tab.windowId).push(tab);
    }
    return { type: 'all', windows: byWindow };
  }

  function render() {
    const data = getVisibleTabs();
    dom.tabList.innerHTML = '';

    let totalTabs = 0;

    if (data.type === 'all') {
      const windowEntries = [...data.windows.entries()];
      windowEntries.forEach(([windowId, tabs], idx) => {
        if (windowEntries.length > 1) {
          dom.tabList.appendChild(createWindowDivider(windowId, idx));
        }
        tabs.forEach(tab => {
          dom.tabList.appendChild(createTabItem(tab));
          totalTabs++;
        });
      });
    } else if (data.type === 'groups') {
      for (const [groupId, group] of data.grouped) {
        dom.tabList.appendChild(createGroupHeader(groupId, group));
        if (!collapsedGroups.has(groupId)) {
          group.tabs.forEach(tab => {
            dom.tabList.appendChild(createTabItem(tab));
            totalTabs++;
          });
        }
      }
      if (data.ungrouped.length > 0) {
        dom.tabList.appendChild(createWindowDivider(0, -1, '未分组'));
        data.ungrouped.forEach(tab => {
          dom.tabList.appendChild(createTabItem(tab));
          totalTabs++;
        });
      }
    } else if (data.type === 'duplicates') {
      if (data.groups.length === 0) {
        dom.tabList.appendChild(createEmptyState('没有发现重复标签'));
        updateActionBar();
        return;
      }
      data.groups.forEach((group, idx) => {
        dom.tabList.appendChild(createWindowDivider(0, idx, `重复组 ${idx + 1}（${group.length} 个）`));
        group.forEach((tab, tabIdx) => {
          const item = createTabItem(tab);
          if (tabIdx > 0) {
            const checkbox = item.querySelector('.tab-checkbox');
            checkbox.checked = selectedIds.has(tab.id);
            if (!selectedIds.has(tab.id) && tabIdx > 0) {
              selectedIds.add(tab.id);
              checkbox.checked = true;
            }
          }
          dom.tabList.appendChild(item);
          totalTabs++;
        });
      });
    }

    if (totalTabs === 0 && data.type !== 'duplicates') {
      dom.tabList.appendChild(createEmptyState(searchQuery ? '没有匹配的标签页' : '没有打开的标签页'));
    }

    updateActionBar();
  }

  function createTabItem(tab) {
    const div = document.createElement('div');
    div.className = 'tab-item' + (tab.active ? ' active-tab' : '');
    div.dataset.tabId = tab.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'tab-checkbox';
    checkbox.checked = selectedIds.has(tab.id);
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) {
        selectedIds.add(tab.id);
      } else {
        selectedIds.delete(tab.id);
      }
      updateActionBar();
    });

    const favicon = document.createElement('img');
    favicon.className = 'tab-favicon';
    favicon.src = tab.favIconUrl || `chrome://favicon/${tab.url}`;
    favicon.onerror = () => { favicon.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" rx="2" fill="%23ddd"/></svg>'; };

    const info = document.createElement('div');
    info.className = 'tab-info';
    info.addEventListener('click', () => {
      TabManager.activateTab(tab.id, tab.windowId);
    });

    const title = document.createElement('div');
    title.className = 'tab-title';
    title.innerHTML = SearchEngine.highlightText(tab.title, searchQuery);

    const url = document.createElement('div');
    url.className = 'tab-url';
    url.innerHTML = SearchEngine.highlightText(tab.url, searchQuery);

    info.appendChild(title);
    info.appendChild(url);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'tab-close';
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await TabManager.closeTab(tab.id);
      selectedIds.delete(tab.id);
      await refreshTabs();
      render();
    });

    div.appendChild(checkbox);
    div.appendChild(favicon);
    div.appendChild(info);
    div.appendChild(closeBtn);

    return div;
  }

  function createGroupHeader(groupId, group) {
    const div = document.createElement('div');
    div.className = 'group-header' + (collapsedGroups.has(groupId) ? ' collapsed' : '');

    const colorDot = document.createElement('span');
    colorDot.className = 'group-color';
    const colorMap = { grey: '#5f6368', blue: '#1a73e8', red: '#d93025', yellow: '#f9ab00', green: '#188038', pink: '#d01884', purple: '#a142f4', cyan: '#007b83', orange: '#fa903e' };
    colorDot.style.background = colorMap[group.color] || '#5f6368';

    const name = document.createElement('span');
    name.className = 'group-name';
    name.textContent = group.name || '未命名分组';

    const count = document.createElement('span');
    count.className = 'group-count';
    count.textContent = `${group.tabs.length} 个标签`;

    const chevron = document.createElement('span');
    chevron.className = 'group-chevron';
    chevron.textContent = '▼';

    div.appendChild(colorDot);
    div.appendChild(name);
    div.appendChild(count);
    div.appendChild(chevron);

    div.addEventListener('click', () => {
      if (collapsedGroups.has(groupId)) {
        collapsedGroups.delete(groupId);
      } else {
        collapsedGroups.add(groupId);
      }
      render();
    });

    return div;
  }

  function createWindowDivider(windowId, index, label) {
    const div = document.createElement('div');
    div.className = 'window-divider';
    div.textContent = label || `窗口 ${index + 1}`;
    return div;
  }

  function createEmptyState(message) {
    const div = document.createElement('div');
    div.className = 'empty-state';
    div.textContent = message;
    return div;
  }

  function updateActionBar() {
    if (selectedIds.size > 0) {
      dom.actionBar.classList.remove('hidden');
      dom.selectedCount.textContent = `已选 ${selectedIds.size} 个`;
    } else {
      dom.actionBar.classList.add('hidden');
    }
  }

  function showSaveDialog() {
    const overlay = document.createElement('div');
    overlay.className = 'save-dialog-overlay';

    const dialog = document.createElement('div');
    dialog.className = 'save-dialog';

    const tabsToSave = allTabs.filter(t => selectedIds.has(t.id));

    dialog.innerHTML = `
      <h4>保存 Session（${tabsToSave.length} 个标签）</h4>
      <input type="text" id="session-name-input" placeholder="输入 Session 名称..." autofocus />
      <div class="save-dialog-actions">
        <button class="cancel-btn">取消</button>
        <button class="confirm-btn">保存</button>
      </div>
    `;

    overlay.appendChild(dialog);
    document.body.appendChild(overlay);

    const input = dialog.querySelector('#session-name-input');
    const cancelBtn = dialog.querySelector('.cancel-btn');
    const confirmBtn = dialog.querySelector('.confirm-btn');

    input.focus();

    async function doSave() {
      const name = input.value.trim();
      if (!name) return;
      await SessionStorage.saveSession(name, tabsToSave);
      overlay.remove();
    }

    cancelBtn.addEventListener('click', () => overlay.remove());
    confirmBtn.addEventListener('click', doSave);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') doSave();
      if (e.key === 'Escape') overlay.remove();
    });
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });
  }

  async function showSessionPanel() {
    dom.sessionPanel.classList.remove('hidden');
    const sessions = await SessionStorage.getSessions();
    dom.sessionList.innerHTML = '';

    if (sessions.length === 0) {
      dom.sessionList.appendChild(createEmptyState('还没有保存的 Session'));
      return;
    }

    sessions.forEach(session => {
      const item = document.createElement('div');
      item.className = 'session-item';

      const info = document.createElement('div');
      info.className = 'session-item-info';

      const name = document.createElement('div');
      name.className = 'session-item-name';
      name.textContent = session.name;

      const meta = document.createElement('div');
      meta.className = 'session-item-meta';
      const date = new Date(session.createdAt);
      meta.textContent = `${session.tabs.length} 个标签 · ${date.toLocaleDateString()}`;

      info.appendChild(name);
      info.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'session-item-actions';

      const restoreBtn = document.createElement('button');
      restoreBtn.textContent = '恢复';
      restoreBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await SessionStorage.restoreSession(session.id);
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-session';
      deleteBtn.textContent = '删除';
      deleteBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await SessionStorage.deleteSession(session.id);
        showSessionPanel();
      });

      actions.appendChild(restoreBtn);
      actions.appendChild(deleteBtn);

      item.appendChild(info);
      item.appendChild(actions);
      dom.sessionList.appendChild(item);
    });
  }

  init();
})();
