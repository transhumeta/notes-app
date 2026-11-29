/* A small Markdown renderer for the note preview.
   It builds DOM nodes directly (never HTML strings), so text in a note can't inject markup
   or scripts. Supports: headings, paragraphs (line breaks kept), bold, italic, strikethrough,
   inline code, code blocks, links (http, https, mailto only), bare URLs, bullet and numbered
   lists, task lists (- [ ] / - [x]), quotes, horizontal rules and #tags.
   renderMarkdown(text) returns a DocumentFragment. Task checkboxes carry data-line, the
   line number in the note, so the app can tick them. */
(function (root) {
  'use strict';

  const SAFE_URL = /^(https?:\/\/|mailto:)/i;

  function node(tag, className, children) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (children) n.append(...children);
    return n;
  }

  // Inline patterns, tried in this order. Each returns the element for a match.
  const INLINE = [
    { re: /`([^`\n]+)`/, make: (m) => node('code', null, [m[1]]) },
    {
      re: /\[([^\]\n]+)\]\(([^)\s]+)\)/,
      make: (m) => (SAFE_URL.test(m[2]) ? link(m[2], inline(m[1])) : document.createTextNode(m[0])),
    },
    { re: /\bhttps?:\/\/[^\s<>()]+[^\s<>().,;:!?'"]/, make: (m) => link(m[0], [m[0]]) },
    { re: /\*\*([^*\n]+)\*\*|__([^_\n]+)__/, make: (m) => node('strong', null, inline(m[1] || m[2])) },
    { re: /~~([^~\n]+)~~/, make: (m) => node('del', null, inline(m[1])) },
    { re: /(?:^|(?<=[\s(]))\*([^*\s][^*\n]*?)\*|(?:^|(?<=[\s(]))_([^_\s][^_\n]*?)_(?![\w])/, make: (m) => node('em', null, inline(m[1] || m[2])) },
    { re: /(?:^|(?<=\s))#([\p{L}\p{N}_-]*[\p{L}_-][\p{L}\p{N}_-]*)/u, make: (m) => node('span', 'md-tag', ['#' + m[1]]) },
  ];

  function link(href, children) {
    const a = node('a', null, children);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }

  function inline(text) {
    const out = [];
    let rest = text;
    while (rest) {
      let best = null;
      for (const p of INLINE) {
        const m = p.re.exec(rest);
        if (m && (!best || m.index < best.m.index)) best = { m, p };
      }
      if (!best) {
        out.push(rest);
        break;
      }
      if (best.m.index > 0) out.push(rest.slice(0, best.m.index));
      out.push(best.p.make(best.m));
      rest = rest.slice(best.m.index + best.m[0].length);
    }
    return out;
  }

  /* Lines of a paragraph, keeping line breaks as <br>. */
  function withBreaks(lines) {
    const out = [];
    lines.forEach((line, i) => {
      if (i) out.push(document.createElement('br'));
      out.push(...inline(line));
    });
    return out;
  }

  const LIST = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
  const TASK = /^\[([ xX])\]\s+(.*)$/;

  function renderMarkdown(text) {
    const lines = String(text || '').split('\n');
    const frag = document.createDocumentFragment();
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];

      if (!line.trim()) { i++; continue; }

      // Code block
      if (/^\s*```/.test(line)) {
        const code = [];
        i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i++]);
        i++; // closing fence
        frag.append(node('pre', null, [node('code', null, [code.join('\n')])]));
        continue;
      }

      // Heading
      let m = /^(#{1,6})\s+(.*)$/.exec(line);
      if (m) {
        frag.append(node('h' + m[1].length, null, inline(m[2].replace(/\s+#+\s*$/, ''))));
        i++;
        continue;
      }

      // Horizontal rule
      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
        frag.append(document.createElement('hr'));
        i++;
        continue;
      }

      // Quote
      if (/^\s*>/.test(line)) {
        const quote = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) quote.push(lines[i++].replace(/^\s*>\s?/, ''));
        frag.append(node('blockquote', null, [node('p', null, withBreaks(quote))]));
        continue;
      }

      // List (bullets, numbers, tasks); indentation shown as nesting depth
      if (LIST.test(line)) {
        const ordered = /\d/.test(LIST.exec(line)[2]);
        const list = node(ordered ? 'ol' : 'ul');
        while (i < lines.length && LIST.test(lines[i])) {
          const [, indent, marker, body] = LIST.exec(lines[i]);
          if (/\d/.test(marker) !== ordered) break;
          const item = node('li');
          const depth = Math.min(4, Math.floor(indent.replace(/\t/g, '  ').length / 2));
          if (depth) item.style.marginLeft = depth * 1.25 + 'em';
          const task = TASK.exec(body);
          if (task) {
            item.className = 'md-task';
            const box = document.createElement('input');
            box.type = 'checkbox';
            box.checked = task[1] !== ' ';
            box.dataset.line = String(i);
            box.setAttribute('aria-label', task[2]);
            item.append(box, ' ', ...inline(task[2]));
          } else {
            item.append(...inline(body));
          }
          list.append(item);
          i++;
        }
        frag.append(list);
        continue;
      }

      // Paragraph: consecutive plain lines
      const para = [];
      while (
        i < lines.length && lines[i].trim() &&
        !/^\s*```/.test(lines[i]) && !/^#{1,6}\s/.test(lines[i]) && !/^\s*>/.test(lines[i]) && !LIST.test(lines[i])
      ) {
        para.push(lines[i++]);
      }
      frag.append(node('p', null, withBreaks(para)));
    }
    return frag;
  }

  /* Tick or untick the task on `line` of the note text. */
  function toggleTask(text, line, checked) {
    const lines = String(text).split('\n');
    if (line < 0 || line >= lines.length) return text;
    lines[line] = lines[line].replace(/^(\s*(?:[-*+]|\d+[.)])\s+)\[[ xX]\]/, `$1[${checked ? 'x' : ' '}]`);
    return lines.join('\n');
  }

  /* #tags used in a note, lower-cased, without the #. Headings ("# Title") aren't tags. */
  function tagsOf(text) {
    const tags = new Set();
    const body = String(text || '').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
    for (const m of body.matchAll(/(?:^|\s)#([\p{L}\p{N}_-]*[\p{L}_-][\p{L}\p{N}_-]*)/gu)) tags.add(m[1].toLowerCase());
    return [...tags];
  }

  root.Markdown = { render: renderMarkdown, toggleTask, tagsOf };
})(self);
