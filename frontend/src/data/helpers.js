export const STRIVER_A2Z_PLAYLIST =
  'https://www.youtube.com/playlist?list=PLgUwDviBIf0oF6QL8m22w1hIDC1vJ_BHz';

export const yt = (query) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `Striver A2Z ${query}`
  )}`;

export const lc = (slug) => `https://leetcode.com/problems/${slug}/`;
export const gfg = (slug) => `https://www.geeksforgeeks.org/problems/${slug}/1`;
export const tuf = (slug) => `https://takeuforward.org/${slug}`;
export const tufSearch = (query) =>
  `https://takeuforward.org/?s=${encodeURIComponent(query)}`;
