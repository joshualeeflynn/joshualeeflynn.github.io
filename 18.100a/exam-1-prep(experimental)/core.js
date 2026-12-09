(function (root) {
  'use strict';
  const kinds = {
    definition: { symbol: '◇', label: 'Definition' },
    theorem: { symbol: '○', label: 'Theorem' },
    example: { symbol: '△', label: 'Example' }
  };
  const scopeLabel = 'Not covered on Exam 1';
  function appendScopeLabel(container, item) {
    if (!item.scopeNote) return;
    const label = document.createElement('span');
    label.className = 'scope-label';
    label.textContent = scopeLabel;
    label.title = item.scopeNote;
    container.append(label);
  }
  function showScope(container, item) {
    container.replaceChildren();
    container.hidden = !item.scopeNote;
    if (item.scopeNote) {
      appendScopeLabel(container, item);
      container.append(document.createTextNode(item.scopeNote));
    }
  }
  function createModel(data) {
    const byId = new Map(data.nodes.map(node => [node.id, node]));
    const groupById = new Map(data.groups.map(group => [group.id, group]));
    const edges = data.nodes.flatMap(node => node.dependencies.map(dep => ({
      from: dep.id, to: node.id, kind: dep.kind, why: dep.why, key: `${dep.id}--${node.id}`
    })));
    const plain = value => value.replace(/<[^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    function search(query) {
      const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
      return data.nodes.filter(node => {
        const text = normalize([node.title, groupById.get(node.group).label, plain(node.statement), node.scopeNote ? scopeLabel : ''].join(' '));
        return terms.every(term => text.includes(term));
      });
    }
    function neighborhood(id) {
      return { incoming: edges.filter(edge => edge.to === id), outgoing: edges.filter(edge => edge.from === id) };
    }
    function fromHash(hash) {
      try {
        const id = decodeURIComponent(hash.replace(/^#/, ''));
        return byId.has(id) ? id : data.defaultNode;
      } catch { return data.defaultNode; }
    }
    return { byId, groupById, edges, search, neighborhood, fromHash, plain, kinds };
  }
  const api = { createModel, scopeLabel, appendScopeLabel, showScope };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Exam1Core = api;
})(typeof window !== 'undefined' ? window : globalThis);
