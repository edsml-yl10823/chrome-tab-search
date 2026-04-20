# Chrome Tab Search — 设计文档

## 概述

一个 Chrome 扩展，通过 Side Panel 提供极简风格的标签页搜索和管理面板。解决标签页过多时难以查找和批量管理的痛点。

## 产品形态

- Chrome Extension + Side Panel API (Manifest V3)
- 技术栈：原生 HTML/CSS/JS，零依赖

## 架构

```
Chrome Extension (Manifest V3)
├── Service Worker (background.js)
│   ├── 监听 tab/tabGroup 事件
│   └── 通过 runtime.sendMessage 通知 Side Panel
├── Side Panel (sidepanel.html/js/css)
│   ├── 搜索 UI
│   ├── 标签列表渲染
│   └── 操作交互
├── chrome.storage.local
│   └── Session 持久化数据
└── utils/
    ├── tab-manager.js  — 标签页操作封装
    ├── search.js       — 搜索逻辑
    └── storage.js      — Session 存储逻辑
```

### 文件结构

```
chrome_tab_search/
├── manifest.json
├── background.js
├── sidepanel/
│   ├── sidepanel.html
│   ├── sidepanel.js
│   └── sidepanel.css
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── utils/
    ├── tab-manager.js
    ├── search.js
    └── storage.js
```

### 数据流

1. Side Panel 打开时，通过 `chrome.tabs.query` 和 `chrome.tabGroups.query` 获取全量数据
2. Service Worker 监听 `tabs.onCreated/onRemoved/onUpdated/onMoved` 和 `tabGroups.onCreated/onRemoved/onUpdated`
3. 事件触发后，Service Worker 通过 `chrome.runtime.sendMessage` 通知 Side Panel
4. Side Panel 收到通知后增量更新内存中的标签列表并重新渲染

## UI 设计

### 布局（极简风格）

三个区域，从上到下：

1. **顶部搜索区**：搜索输入框（常驻）+ 视图切换标签 [全部] [分组] [重复] + Session 管理入口图标
2. **中部列表区**：标签页列表，每行包含勾选框、favicon、标题（可点击跳转）、URL 小字、关闭按钮
3. **底部操作栏**：选中标签后滑入，显示已选数量 + "关闭选中" / "保存为 Session" 按钮

### 三种视图模式

- **全部视图**（默认）：平铺所有标签页，多窗口时用分隔线区分
- **分组视图**：按 Chrome Tab Group 组织，显示组名和颜色标识，可折叠/展开
- **重复视图**：只显示重复标签，方便一键清理

## 核心功能

### 1. 搜索

- 输入即过滤（debounce 150ms）
- 搜索范围：`tab.title`、`tab.url`、`tabGroup.title`
- 多关键词 AND 匹配：输入 "github react" 匹配同时包含两个词的标签
- 搜索结果高亮匹配文本（`<mark>` 标签）
- 输入为空时显示全部

### 2. 快速跳转

- 点击标签行的标题区域，调用 `chrome.tabs.update(tabId, {active: true})` 和 `chrome.windows.update(windowId, {focused: true})`

### 3. 批量关闭

- 点击勾选框选中标签
- 底部操作栏出现，显示已选数量
- 点击"关闭选中"调用 `chrome.tabs.remove(tabIds)`
- 支持"全选当前视图"

### 4. 分组管理

- 读取 `chrome.tabGroups` 获取组信息（名称、颜色）
- 分组视图下按组展示，组标题带颜色标识
- 组可折叠/展开

### 5. 重复检测

- 重复判定：相同 origin + pathname（忽略 query string 和 hash）
- 重复组内保留最近访问的标签，其余标记为"建议关闭"（预选勾选框）
- 用户可手动取消勾选

### 6. Session 管理

- **保存**：选中标签（或全部）→ 输入名称 → 存入 `chrome.storage.local`
- **恢复**：从 session 列表选择 → 一键在新窗口恢复所有标签
- **删除**：支持删除不需要的 session
- 存储格式：`{ name: string, tabs: [{title, url, groupName}], createdAt: number }`
- 入口：顶部搜索栏旁的图标，点击弹出 session 列表

## 样式

### 配色

- 跟随系统主题（`prefers-color-scheme`），自动亮色/暗色切换
- 亮色：白色背景，灰色文字层级，蓝色强调色
- 暗色：深灰背景（#1e1e1e），浅色文字，蓝色强调色

### 字体与间距

- 系统字体栈：`-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
- 标签行高约 48px，紧凑但留出足够点击区域

### 动效

- 底部操作栏：CSS transition 滑入/滑出
- 列表项出现/消失：fade 过渡

## 键盘快捷键

- `Ctrl/Cmd + Shift + F`：聚焦搜索框（manifest command）
- `Escape`：清空搜索 / 取消选择
- `Enter`：跳转到第一个匹配项
- 上下箭头：在列表中导航

## 权限

```json
{
  "permissions": ["tabs", "tabGroups", "storage", "sidePanel"],
  "host_permissions": []
}
```

- `tabs`：读取标签页信息
- `tabGroups`：读取和管理标签分组
- `storage`：持久化 session 数据
- `sidePanel`：使用 Side Panel API
- 不需要 host_permissions，不访问网页内容

## 错误处理

- Service Worker 休眠后重新唤醒：Side Panel 自动重新 query 全量数据
- 关闭不存在的标签页：静默忽略（tab 可能已被手动关闭）
- storage 写入失败：提示用户

## 不做的事情（YAGNI）

- 不做页面内容全文检索
- 不做标签页排序功能
- 不做收藏/置顶功能
- 不做跨设备同步
- 不做标签页预览/缩略图
