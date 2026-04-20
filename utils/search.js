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
