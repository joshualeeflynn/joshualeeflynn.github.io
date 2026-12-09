/* Review navigation uses the same unit and topic order as the Topics sidebar. */
(function (root) {
  'use strict';
  const { isReviewTopic } = typeof module !== 'undefined' && module.exports ? require('./core.js') : root.Exam3Core;
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

  function createNavigation(data, ratings = {}, currentId = null) {
    const ordered = data.groups.flatMap(group => data.nodes.filter(node => node.group === group.id));
    const needsReview = node => isReviewTopic(node) && !(ratings && own(ratings, node.id) && ratings[node.id] === 'confident');
    const pending = ordered.filter(needsReview);
    const current = ordered.findIndex(node => node.id === currentId);
    let previous = null, next = null;
    if (current >= 0) {
      for (let index = current - 1; index >= 0; index--) {
        if (needsReview(ordered[index])) { previous = ordered[index].id; break; }
      }
      for (let index = current + 1; index < ordered.length; index++) {
        if (needsReview(ordered[index])) { next = ordered[index].id; break; }
      }
    }
    return { first: pending[0]?.id || null, previous, next, remaining: pending.length };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { createNavigation };
  else root.Exam3StudyNavigation = { createNavigation };
})(typeof window !== 'undefined' ? window : globalThis);
