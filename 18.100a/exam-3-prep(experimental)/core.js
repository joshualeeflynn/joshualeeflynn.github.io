(function (root) {
  'use strict';
  const kinds = {
    definition: { symbol: '◇', label: 'Definition' },
    theorem: { symbol: '○', label: 'Theorem' },
    example: { symbol: '△', label: 'Example' }
  };
  const scopeLabels = {
    excluded: 'Not covered on Exam 3',
    optional: 'Optional',
    background: 'Prerequisite',
    covered: 'Covered on Exam 3'
  };
  function getScopeLabel(item) {
    return item.scopeLabel || scopeLabels[item.examScope] || '';
  }
  function isReviewTopic(node) {
    return node.examScope !== 'excluded' && node.examScope !== 'optional';
  }
  function appendScopeLabel(container, item, className = 'scope-label') {
    const text = getScopeLabel(item);
    if (!text) return;
    const label = document.createElement('span');
    label.className = className;
    label.textContent = text;
    if (item.examScope) label.dataset.scope = item.examScope;
    if (item.scopeNote) label.title = item.scopeNote;
    container.append(label);
  }
  function showScope(container, node) {
    container.replaceChildren();
    container.hidden = !getScopeLabel(node);
    appendScopeLabel(container, node);
    if (node.scopeNote) container.append(document.createTextNode(' ' + node.scopeNote));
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
        const text = normalize([node.title, groupById.get(node.group).label, plain(node.statement), getScopeLabel(node)].join(' '));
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
  const api = { createModel, getScopeLabel, isReviewTopic, appendScopeLabel, showScope };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Exam3Core = api;
})(typeof window !== 'undefined' ? window : globalThis);
