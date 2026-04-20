# Chrome Tab Search 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个 Chrome 扩展，通过 Side Panel 提供极简风格的标签页搜索和管理面板。

**Architecture:** Manifest V3 Chrome 扩展，Service Worker 监听标签事件并通知 Side Panel，Side Panel 用原生 HTML/CSS/JS 渲染搜索框 + 标签列表 + 操作栏。Session 数据存入 chrome.storage.local。

**Tech Stack:** 原生 HTML/CSS/JS, Chrome Extension Manifest V3, Chrome Side Panel API, chrome.tabs/tabGroups/storage API

---

## 文件结构

```
chrome_tab_search/
├── manifest.json                 # 扩展清单
├── background.js                 # Service Worker：事件监听 + 消息通知
├── sidepanel/
│   ├── sidepanel.html            # Side Panel 页面骨架
│   ├── sidepanel.css             # 所有样式（亮色/暗色主题）
│   └── sidepanel.js              # UI 入口：初始化、事件绑定、渲染调度
├── utils/
│   ├── tab-manager.js            # 标签页 CRUD 操作封装
│   ├── search.js                 # 搜索逻辑：多关键词 AND 匹配 + 高亮
│   └── storage.js                # Session 存储 CRUD 封装
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

**职责边界：**

- `background.js`：只做事件监听和消息转发，不做 UI 相关逻辑
- `sidepanel.js`：只做 DOM 操作和事件绑定，业务逻辑委托给 utils
- `tab-manager.js`：封装 chrome.tabs 和 chrome.tabGroups API，返回标准化数据结构
- `search.js`：纯函数，输入标签数组 + 搜索词，输出过滤后的标签数组
- `storage.js`：封装 chrome.storage.local，提供 session 的 save/load/delete/list

---

### Task 1: 项目骨架 — manifest.json + 空 Side Panel

**Files:**
- Create: `manifest.json`
- Create: `sidepanel/sidepanel.html`
- Create: `sidepanel/sidepanel.css`
- Create: `sidepanel/sidepanel.js`
- Create: `background.js`
- Create: `icons/icon16.png`, `icons/icon48.png`, `icons/icon128.png`

- [ ] **Step 1: 创建 manifest.json**

```json
{
  "manifest_version": 3,
  "name": "Tab Search",
  "version": "1.0.0",
  "description": "搜索和管理你的 Chrome 标签页",
  "permissions": ["tabs", "tabGroups", "storage", "sidePanel"],
  "background": {
    "service_worker": "background.js"
  },
  "side_panel": {
    "default_path": "sidepanel/sidepanel.html"
  },
  "action": {
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    },
    "default_title": "Tab Search"
  },
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  },
  "commands": {
    "_execute_action": {
      "suggested_key": {
        "default": "Ctrl+Shift+F",
        "mac": "Command+Shift+F"
      },
      "description": "打开 Tab Search 面板"
    }
  }
}
```

- [ ] **Step 2: 创建 background.js — 点击图标打开 Side Panel**

```js
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
```

- [ ] **Step 3: 创建 sidepanel.html — 页面骨架**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tab Search</title>
  <link rel="stylesheet" href="sidepanel.css">
</head>
<body>
  <div id="app">
    <header id="search-header">
      <div class="search-row">
        <input type="text" id="search-input" placeholder="搜索标签页..." autocomplete="off" />
        <button id="session-btn" title="Session 管理">⏱</button>
      </div>
      <nav class="view-tabs">
        <button class="view-tab active" data-view="all">全部</button>
        <button class="view-tab" data-view="groups">分组</button>
        <button class="view-tab" data-view="duplicates">重复</button>
      </nav>
    </header>
    <main id="tab-list"></main>
    <footer id="action-bar" class="hidden">
      <span id="selected-count">已选 0 个</span>
      <div class="action-buttons">
        <button id="close-selected-btn">关闭选中</button>
        <button id="save-session-btn">保存为 Session</button>
      </div>
    </footer>
  </div>

  <div id="session-panel" class="hidden">
    <div class="session-header">
      <h3>已保存的 Session</h3>
      <button id="session-close-btn">✕</button>
    </div>
    <div id="session-list"></div>
  </div>

  <script src="../utils/search.js"></script>
  <script src="../utils/tab-manager.js"></script>
  <script src="../utils/storage.js"></script>
  <script src="sidepanel.js"></script>
</body>
</html>
```

- [ ] **Step 4: 创建空的 JS 文件**

创建空的占位文件，后续 Task 会填充内容：

`sidepanel/sidepanel.js`:
```js
// 入口文件，后续 Task 填充
```

`utils/tab-manager.js`:
```js
// 标签页操作封装，后续 Task 填充
```

`utils/search.js`:
```js
// 搜索逻辑，后续 Task 填充
```

`utils/storage.js`:
```js
// Session 存储逻辑，后续 Task 填充
```

- [ ] **Step 5: 创建占位图标**

使用 canvas 生成简单的纯色 SVG 占位图标（蓝色圆形带 "T" 字母），保存为 PNG。可以用任何方式生成 16x16、48x48、128x128 三个尺寸。最简单的方式是用 ImageMagick 命令行或直接创建 SVG 然后转换。

如果没有 ImageMagick，创建一个简单的 HTML 页面用 canvas 导出 PNG 也可以，或者先用任何 PNG 图片作为占位符。

- [ ] **Step 6: 在 Chrome 中验证骨架加载**

1. 打开 `chrome://extensions/`
2. 开启"开发者模式"
3. 点击"加载已解压的扩展程序"，选择 `chrome_tab_search/` 目录
4. 点击扩展图标，应看到 Side Panel 打开并显示空白页面（含搜索框和视图切换按钮）

- [ ] **Step 7: 提交**

```bash
git init
git add -A
git commit -m "feat: project skeleton with manifest, side panel HTML, and placeholder files"
```

---

### Task 2: 基础样式 — 极简主题

**Files:**
- Modify: `sidepanel/sidepanel.css`

- [ ] **Step 1: 编写完整 CSS**

`sidepanel/sidepanel.css`:

```css
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f5f5f5;
  --bg-hover: #eaeaea;
  --text-primary: #1a1a1a;
  --text-secondary: #666666;
  --text-tertiary: #999999;
  --accent: #2563eb;
  --accent-hover: #1d4ed8;
  --border: #e5e5e5;
  --danger: #dc2626;
  --danger-hover: #b91c1c;
  --mark-bg: #fef08a;
  --shadow: 0 -2px 8px rgba(0,0,0,0.08);
  --radius: 6px;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg-primary: #1e1e1e;
    --bg-secondary: #2a2a2a;
    --bg-hover: #333333;
    --text-primary: #e0e0e0;
    --text-secondary: #a0a0a0;
    --text-tertiary: #707070;
    --accent: #3b82f6;
    --accent-hover: #2563eb;
    --border: #3a3a3a;
    --danger: #ef4444;
    --danger-hover: #dc2626;
    --mark-bg: #854d0e;
    --shadow: 0 -2px 8px rgba(0,0,0,0.3);
  }
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 13px;
  color: var(--text-primary);
  background: var(--bg-primary);
  height: 100vh;
  overflow: hidden;
}

#app {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

/* --- 搜索区 --- */

#search-header {
  padding: 12px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.search-row {
  display: flex;
  gap: 8px;
  align-items: center;
}

#search-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 13px;
  outline: none;
  transition: border-color 0.15s;
}

#search-input:focus {
  border-color: var(--accent);
}

#search-input::placeholder {
  color: var(--text-tertiary);
}

#session-btn {
  width: 34px;
  height: 34px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg-secondary);
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}

#session-btn:hover {
  background: var(--bg-hover);
}

.view-tabs {
  display: flex;
  gap: 4px;
  margin-top: 8px;
}

.view-tab {
  flex: 1;
  padding: 6px 0;
  border: none;
  border-radius: var(--radius);
  background: transparent;
  color: var(--text-secondary);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s;
}

.view-tab:hover {
  background: var(--bg-hover);
}

.view-tab.active {
  background: var(--accent);
  color: #ffffff;
}

/* --- 标签列表 --- */

#tab-list {
  flex: 1;
  overflow-y: auto;
  padding: 4px 0;
}

.tab-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  gap: 8px;
  cursor: default;
  transition: background 0.1s;
}

.tab-item:hover {
  background: var(--bg-hover);
}

.tab-item.active-tab {
  background: var(--bg-secondary);
}

.tab-checkbox {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  accent-color: var(--accent);
  cursor: pointer;
}

.tab-favicon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  border-radius: 2px;
}

.tab-info {
  flex: 1;
  min-width: 0;
  cursor: pointer;
}

.tab-title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 13px;
  line-height: 1.4;
}

.tab-url {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 11px;
  color: var(--text-tertiary);
  line-height: 1.3;
}

.tab-close {
  width: 20px;
  height: 20px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--text-tertiary);
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  opacity: 0;
  transition: opacity 0.1s, background 0.1s;
}

.tab-item:hover .tab-close {
  opacity: 1;
}

.tab-close:hover {
  background: var(--danger);
  color: #ffffff;
}

/* --- 分组标题 --- */

.group-header {
  display: flex;
  align-items: center;
  padding: 6px 12px;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}

.group-header:hover {
  background: var(--bg-hover);
}

.group-color {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.group-name {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
}

.group-count {
  font-size: 11px;
  color: var(--text-tertiary);
  margin-left: auto;
}

.group-chevron {
  font-size: 10px;
  color: var(--text-tertiary);
  transition: transform 0.15s;
}

.group-header.collapsed .group-chevron {
  transform: rotate(-90deg);
}

/* --- 窗口分隔线 --- */

.window-divider {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  gap: 8px;
  font-size: 11px;
  color: var(--text-tertiary);
}

.window-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border);
}

/* --- 底部操作栏 --- */

#action-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-top: 1px solid var(--border);
  background: var(--bg-primary);
  box-shadow: var(--shadow);
  flex-shrink: 0;
  transition: transform 0.2s, opacity 0.2s;
}

#action-bar.hidden {
  transform: translateY(100%);
  opacity: 0;
  pointer-events: none;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}

#selected-count {
  font-size: 12px;
  color: var(--text-secondary);
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.action-buttons button {
  padding: 6px 12px;
  border: none;
  border-radius: var(--radius);
  font-size: 12px;
  cursor: pointer;
  transition: background 0.15s;
}

#close-selected-btn {
  background: var(--danger);
  color: #ffffff;
}

#close-selected-btn:hover {
  background: var(--danger-hover);
}

#save-session-btn {
  background: var(--accent);
  color: #ffffff;
}

#save-session-btn:hover {
  background: var(--accent-hover);
}

/* --- Session 面板 --- */

#session-panel {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--bg-primary);
  z-index: 10;
  display: flex;
  flex-direction: column;
}

#session-panel.hidden {
  display: none;
}

.session-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  border-bottom: 1px solid var(--border);
}

.session-header h3 {
  font-size: 14px;
  font-weight: 600;
}

#session-close-btn {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: var(--radius);
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

#session-close-btn:hover {
  background: var(--bg-hover);
}

#session-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.session-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  cursor: pointer;
  transition: background 0.1s;
}

.session-item:hover {
  background: var(--bg-hover);
}

.session-item-info {
  min-width: 0;
}

.session-item-name {
  font-size: 13px;
  font-weight: 500;
}

.session-item-meta {
  font-size: 11px;
  color: var(--text-tertiary);
  margin-top: 2px;
}

.session-item-actions {
  display: flex;
  gap: 4px;
}

.session-item-actions button {
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  font-size: 11px;
  cursor: pointer;
  background: var(--bg-secondary);
  color: var(--text-secondary);
  transition: background 0.15s;
}

.session-item-actions button:hover {
  background: var(--accent);
  color: #ffffff;
}

.session-item-actions .delete-session:hover {
  background: var(--danger);
}

/* --- 空状态 --- */

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: var(--text-tertiary);
  font-size: 13px;
  text-align: center;
}

/* --- 高亮 --- */

mark {
  background: var(--mark-bg);
  color: inherit;
  border-radius: 2px;
  padding: 0 1px;
}

/* --- 全选 --- */

.select-all-row {
  display: flex;
  align-items: center;
  padding: 6px 12px;
  gap: 8px;
  border-bottom: 1px solid var(--border);
  font-size: 12px;
  color: var(--text-secondary);
}

/* --- Session 保存对话框 --- */

.save-dialog-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 20;
}

.save-dialog {
  background: var(--bg-primary);
  border-radius: 8px;
  padding: 16px;
  width: 260px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
}

.save-dialog h4 {
  font-size: 14px;
  margin-bottom: 12px;
}

.save-dialog input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 13px;
  outline: none;
  margin-bottom: 12px;
}

.save-dialog input:focus {
  border-color: var(--accent);
}

.save-dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.save-dialog-actions button {
  padding: 6px 14px;
  border: none;
  border-radius: var(--radius);
  font-size: 12px;
  cursor: pointer;
}

.save-dialog .cancel-btn {
  background: var(--bg-secondary);
  color: var(--text-secondary);
}

.save-dialog .confirm-btn {
  background: var(--accent);
  color: #ffffff;
}
```

- [ ] **Step 2: 在 Chrome 中验证样式**

重新加载扩展，打开 Side Panel，应看到搜索框、视图切换按钮有正确的样式，暗色模式下自动切换配色。

- [ ] **Step 3: 提交**

```bash
git add sidepanel/sidepanel.css
git commit -m "feat: add complete CSS with light/dark theme support"
```

---

### Task 3: tab-manager.js — 标签页数据获取与操作

**Files:**
- Modify: `utils/tab-manager.js`

- [ ] **Step 1: 实现 TabManager**

`utils/tab-manager.js`:

```js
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
      // tab 可能已关闭
    }
  },

  async closeTabs(tabIds) {
    try {
      await chrome.tabs.remove(tabIds);
    } catch {
      // 静默忽略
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
        // 无效 URL（如 chrome:// 页面）跳过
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
```

- [ ] **Step 2: 验证**

在 Chrome DevTools 的 Side Panel console 中运行：
```js
TabManager.getAllTabs().then(tabs => console.log(tabs));
```
应输出当前所有标签页的标准化数据。

- [ ] **Step 3: 提交**

```bash
git add utils/tab-manager.js
git commit -m "feat: implement TabManager with tab query, activate, close, and duplicate detection"
```

---

### Task 4: search.js — 搜索引擎

**Files:**
- Modify: `utils/search.js`

- [ ] **Step 1: 实现搜索逻辑**

`utils/search.js`:

```js
const SearchEngine = {
  search(tabs, query) {
    if (!query || !query.trim()) {
      return tabs;
    }

    const keywords = query.toLowerCase().trim().split(/\s+/);

    return tabs.filter(tab => {
      const searchText = `${tab.title} ${tab.url} ${tab.groupName}`.toLowerCase();
      return keywords.every(kw => searchText.includes(kw));
    });
  },

  highlightText(text, query) {
    if (!query || !query.trim()) {
      return this.escapeHtml(text);
    }

    const keywords = query.trim().split(/\s+/);
    let escaped = this.escapeHtml(text);

    for (const kw of keywords) {
      if (!kw) continue;
      const escapedKw = this.escapeHtml(kw);
      const regex = new RegExp(`(${this.escapeRegex(escapedKw)})`, 'gi');
      escaped = escaped.replace(regex, '<mark>$1</mark>');
    }

    return escaped;
  },

  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  },
};
```

- [ ] **Step 2: 验证**

在 Side Panel console 中测试：
```js
const testTabs = [{title: 'GitHub React', url: 'https://github.com/react', groupName: ''}];
SearchEngine.search(testTabs, 'github react');
// 应返回 1 个结果
SearchEngine.search(testTabs, 'vue');
// 应返回空数组
```

- [ ] **Step 3: 提交**

```bash
git add utils/search.js
git commit -m "feat: implement SearchEngine with multi-keyword AND matching and highlight"
```

---

### Task 5: storage.js — Session 存储

**Files:**
- Modify: `utils/storage.js`

- [ ] **Step 1: 实现 SessionStorage**

`utils/storage.js`:

```js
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
```

- [ ] **Step 2: 验证**

在 Side Panel console 中测试：
```js
await SessionStorage.saveSession('Test Session', [{title:'Test', url:'https://example.com', groupName:''}]);
const sessions = await SessionStorage.getSessions();
console.log(sessions); // 应输出包含 1 个 session 的数组
```

- [ ] **Step 3: 提交**

```bash
git add utils/storage.js
git commit -m "feat: implement SessionStorage with save, list, delete, and restore"
```

---

### Task 6: background.js — 事件监听与消息通知

**Files:**
- Modify: `background.js`

- [ ] **Step 1: 实现完整的 Service Worker**

`background.js`:

```js
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

function notifySidePanel(type, data) {
  chrome.runtime.sendMessage({ type, data }).catch(() => {
    // Side Panel 未打开时忽略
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
```

- [ ] **Step 2: 验证**

重新加载扩展，打开 Service Worker DevTools（`chrome://extensions/` → 点击 "Service Worker"），打开/关闭标签页，应在 console 中看不到错误。

- [ ] **Step 3: 提交**

```bash
git add background.js
git commit -m "feat: implement service worker with tab/group event listeners and message notifications"
```

---

### Task 7: sidepanel.js — 核心 UI 逻辑（全部视图 + 搜索 + 跳转 + 单个关闭）

**Files:**
- Modify: `sidepanel/sidepanel.js`

- [ ] **Step 1: 实现核心渲染和交互**

`sidepanel/sidepanel.js`:

```js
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
```

- [ ] **Step 2: 完整验证**

重新加载扩展，打开 Side Panel：
1. 应看到所有标签页列表
2. 在搜索框输入关键词，列表应实时过滤
3. 点击标签标题应跳转到对应标签页
4. 点击 ✕ 应关闭对应标签页
5. 切换到"分组"视图应按 Tab Group 显示
6. 切换到"重复"视图应显示重复标签
7. 勾选标签后底部操作栏应出现
8. 点击"关闭选中"应批量关闭
9. 点击"保存为 Session"应弹出命名对话框
10. 点击 Session 图标应显示已保存的 Session 列表

- [ ] **Step 3: 提交**

```bash
git add sidepanel/sidepanel.js
git commit -m "feat: implement complete side panel UI with search, views, batch operations, and session management"
```

---

### Task 8: 图标生成 + 最终验证

**Files:**
- Modify: `icons/icon16.png`, `icons/icon48.png`, `icons/icon128.png`

- [ ] **Step 1: 生成图标**

创建一个临时 Node.js 脚本或使用 canvas 方法生成蓝色背景 + 白色放大镜图标的 PNG 文件。最简方法 — 创建 SVG 然后用工具转换：

创建 `icons/icon.svg`：
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <rect width="128" height="128" rx="24" fill="#2563eb"/>
  <circle cx="52" cy="52" r="24" stroke="white" stroke-width="8" fill="none"/>
  <line x1="70" y1="70" x2="96" y2="96" stroke="white" stroke-width="8" stroke-linecap="round"/>
</svg>
```

使用工具（如 Inkscape CLI 或在线转换器）将 SVG 导出为 16x16、48x48、128x128 的 PNG。如果没有工具可用，可以用 Chrome DevTools canvas API 生成。

- [ ] **Step 2: 端到端验证**

完整测试清单：
1. 扩展加载无报错
2. 点击图标打开 Side Panel
3. 搜索功能：输入关键词实时过滤，高亮匹配文本
4. 全部视图：标签正确显示，多窗口有分隔
5. 分组视图：Tab Group 正确显示颜色和名称，可折叠
6. 重复视图：重复标签正确检测，预选勾选框
7. 快速跳转：点击标签标题跳转成功
8. 单个关闭：点击 ✕ 关闭标签
9. 批量关闭：勾选多个后点击"关闭选中"
10. Session 保存：保存命名 session
11. Session 恢复：在新窗口恢复标签
12. Session 删除：删除不需要的 session
13. 实时同步：新建/关闭标签后 Side Panel 列表自动更新
14. 暗色模式：系统切换暗色模式后样式正确
15. 键盘快捷键：Escape 清空搜索/取消选择

- [ ] **Step 3: 最终提交**

```bash
git add -A
git commit -m "feat: add extension icons and complete v1.0"
```
