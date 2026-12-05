/* Three-way merge of a note, line by line (the same idea git uses).
   Given the last synced version (base) and two edited versions, it combines the edits when
   they touch different lines. Returns the merged text, or null if both versions changed the
   same lines differently (the caller then keeps both versions instead).
   Loaded by the page and the service worker. */
(function (root) {
  'use strict';

  const MAX_CELLS = 4e6; // keeps the comparison fast; very long notes fall back to "keep both"

  /* Line ranges of base that `other` replaced: [{ start, end, lines }], in order. */
  function changes(base, other) {
    const n = base.length;
    const m = other.length;
    if ((n + 1) * (m + 1) > MAX_CELLS) return null;
    // Longest common subsequence table, filled from the end.
    const width = m + 1;
    const lcs = new Uint32Array((n + 1) * width);
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        lcs[i * width + j] = base[i] === other[j]
          ? lcs[(i + 1) * width + j + 1] + 1
          : Math.max(lcs[(i + 1) * width + j], lcs[i * width + j + 1]);
      }
    }
    const out = [];
    let i = 0;
    let j = 0;
    let start = 0;
    let from = 0;
    const flush = () => {
      if (i > start || j > from) out.push({ start, end: i, lines: other.slice(from, j) });
    };
    while (i < n && j < m) {
      if (base[i] === other[j]) {
        flush();
        i++;
        j++;
        start = i;
        from = j;
      } else if (lcs[(i + 1) * width + j] >= lcs[i * width + j + 1]) {
        i++;
      } else {
        j++;
      }
    }
    i = n;
    j = m;
    flush();
    return out;
  }

  const same = (a, b) => a.length === b.length && a.every((line, k) => line === b[k]);

  function merge3(baseText, mineText, theirsText) {
    if (mineText === theirsText) return mineText;
    if (baseText === mineText) return theirsText;
    if (baseText === theirsText) return mineText;
    const base = baseText.split('\n');
    const a = changes(base, mineText.split('\n'));
    const b = changes(base, theirsText.split('\n'));
    if (!a || !b) return null;

    const out = [];
    let pos = 0; // next base line to copy
    let x = 0;
    let y = 0;
    while (x < a.length || y < b.length) {
      const ha = a[x];
      const hb = b[y];
      let take;
      if (ha && hb && ha.start <= hb.end && hb.start <= ha.end) {
        // Both sides changed the same (or touching) lines.
        if (ha.start === hb.start && ha.end === hb.end && same(ha.lines, hb.lines)) {
          take = ha; // the same change on both sides
          x++;
          y++;
        } else {
          return null; // a real conflict
        }
      } else if (!hb || (ha && ha.start < hb.start)) {
        take = ha;
        x++;
      } else {
        take = hb;
        y++;
      }
      while (pos < take.start) out.push(base[pos++]);
      out.push(...take.lines);
      pos = take.end;
    }
    while (pos < base.length) out.push(base[pos++]);
    return out.join('\n');
  }

  root.merge3 = merge3;
})(self);
