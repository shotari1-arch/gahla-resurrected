import {normalizeUI147} from './ui147.mjs';

/** View state only: no document values or roll mechanics. */
const SCROLL_SELECTOR = [
  '.window-content',
  '[data-gahla-scroll]',
  '[data-application-part]',
  '.gahla-sheet',
  '.gahla-item-sheet',
  '.gahla-creator-form',
  '.gahla-encounter-form',
  '.gahla-tracker-form',
  '.gahla-ability-builder-form',
  '.gahla-tree-scroll',
  '.gahla-tool-layout',
  '.gahla-custom137-body',
  '.gahla-session-content',
  '.gahla-setup-form',
  '.gahla-builder-preview-panel',
  '.gahla-xp-table-scroll'
].join(', ');

function rootElement(app) {
  const e = app?.element;
  return e?.[0] ?? e;
}

function windowContent(root) {
  return root?.matches?.('.window-content')
    ? root
    : root?.querySelector?.('.window-content') ?? root?.closest?.('.window-content');
}

function elementKey(root, el) {
  if (el === root) return '$root';
  if (el?.classList?.contains?.('window-content')) return '$window-content';
  for (const attr of ['data-gahla-scroll', 'id', 'data-application-part', 'data-extra-aspect', 'data-tab']) {
    const val = el?.getAttribute?.(attr);
    if (val) return `${attr}:${val}`;
  }
  const name = el?.getAttribute?.('name');
  if (name) {
    const same = root?.querySelectorAll?.(`[name="${CSS?.escape ? CSS.escape(name) : name}"]`);
    if (same && same.length > 1) {
      const idx = Array.from(same).indexOf(el);
      return `name:${name}#${idx}`;
    }
    return `name:${name}`;
  }
  let p = el;
  const parts = [];
  while (p && p !== root) {
    parts.unshift(Array.from(p.parentElement?.children ?? []).indexOf(p));
    p = p.parentElement;
  }
  return `path:${parts.join('/')}`;
}

function scrollTargets(root) {
  const set = new Set();
  if (root) set.add(root);
  const wc = windowContent(root);
  if (wc) set.add(wc);
  for (const el of root?.querySelectorAll?.(SCROLL_SELECTOR) ?? []) set.add(el);
  return Array.from(set);
}

export function captureApplicationScroll(app) {
  if (!app || app._gahlaRendering || app._gahlaRestoring) return;
  const root = rootElement(app);
  if (!root?.querySelectorAll || root.isConnected === false) return;
  const wc = windowContent(root);
  const active = root.ownerDocument?.activeElement;
  const scroll = {};
  for (const el of scrollTargets(root)) {
    if (el === root || el === wc || el.hasAttribute?.('data-gahla-scroll') || el.scrollTop > 0 || el.scrollLeft > 0 || el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth) {
      scroll[elementKey(root, el)] = { top: el.scrollTop || 0, left: el.scrollLeft || 0 };
    }
  }
  const focus = active && (active === root || root.contains?.(active))
    ? {
        key: elementKey(root, active),
        tag: active.tagName,
        type: active.type || '',
        start: active.selectionStart,
        end: active.selectionEnd,
        direction: active.selectionDirection
      }
    : null;
  const details = {};
  for (const el of root.querySelectorAll?.('details') ?? []) details[elementKey(root, el)] = el.open;
  app._gahlaScrollState = {
    scroll,
    windowTop: wc?.scrollTop || 0,
    windowLeft: wc?.scrollLeft || 0,
    focus,
    details,
    tabGroups: app.tabGroups ? { ...app.tabGroups } : undefined
  };
}

function scheduleCapture(app) {
  if (!app || app._gahlaRendering || app._gahlaRestoring) return;
  if (typeof requestAnimationFrame !== 'function') {
    captureApplicationScroll(app);
    return;
  }
  if (app._gahlaCaptureRaf) return;
  app._gahlaCaptureRaf = requestAnimationFrame(() => {
    app._gahlaCaptureRaf = 0;
    captureApplicationScroll(app);
  });
}

function bind(app, root) {
  const wc = windowContent(root);
  if (wc && !wc._gahlaStateBound) {
    wc._gahlaStateBound = true;
    wc.addEventListener?.("scroll", () => scheduleCapture(app), { passive: true });
  }
  if (!root._gahlaStateBound) {
    root._gahlaStateBound = true;
    root.addEventListener?.('scroll', () => scheduleCapture(app), { capture: true, passive: true });
    for (const event of ['keyup', 'input']) {
      root.addEventListener?.(event, () => scheduleCapture(app), { capture: true, passive: true });
    }
    for (const event of ['change', 'focusin', 'click', 'toggle']) {
      root.addEventListener?.(event, () => captureApplicationScroll(app), { capture: true, passive: true });
    }
  }
  // Capture before Foundry submits (submitOnChange) or replaces parts.
  if (!app._gahlaSubmitWrapped && typeof app.submit === 'function') {
    app._gahlaSubmitWrapped = true;
    const submit = app.submit;
    app.submit = function (...args) {
      captureApplicationScroll(this);
      return submit.apply(this, args);
    };
  }
  if (!app._gahlaRenderWrapped && typeof app.render === 'function') {
    app._gahlaRenderWrapped = true;
    const render = app.render;
    app.render = function (...args) {
      if (!this._gahlaRendering) captureApplicationScroll(this);
      this._gahlaRendering = (this._gahlaRendering || 0) + 1;
      const done = () => {
        this._gahlaRendering = Math.max(0, (this._gahlaRendering || 1) - 1);
        if (!this._gahlaRendering) restoreApplicationScroll(this);
      };
      let result;
      try {
        result = render.apply(this, args);
      } catch (error) {
        done();
        throw error;
      }
      if (result?.then) return Promise.resolve(result).finally(done);
      done();
      return result;
    };
  }
}

function findByKey(root, targetKey) {
  if (!targetKey || !root) return null;
  if (targetKey === '$root') return root;
  if (targetKey === '$window-content') return windowContent(root);
  const sep = targetKey.indexOf(':');
  if (sep > 0) {
    const kind = targetKey.slice(0, sep);
    const val = targetKey.slice(sep + 1);
    if (kind === 'name') {
      const hash = val.lastIndexOf('#');
      if (hash > 0) {
        const base = val.slice(0, hash);
        const idx = Number(val.slice(hash + 1));
        const list = root.querySelectorAll?.(`[name="${CSS?.escape ? CSS.escape(base) : base}"]`);
        return list?.[idx] ?? null;
      }
      return root.querySelector?.(`[name="${CSS?.escape ? CSS.escape(val) : val}"]`) ?? null;
    }
    if (['data-gahla-scroll', 'id', 'data-application-part', 'data-extra-aspect', 'data-tab'].includes(kind)) {
      return root.querySelector?.(`[${kind}="${CSS?.escape ? CSS.escape(val) : val}"]`) ?? null;
    }
  }
  for (const el of root.querySelectorAll?.('*') ?? []) {
    if (elementKey(root, el) === targetKey) return el;
  }
  return null;
}

function applyScrollState(app, root, state, { restoreFocus = true } = {}) {
  if (!state || !root?.querySelectorAll) return;
  for (const [k, v] of Object.entries(state.details ?? {})) {
    const el = findByKey(root, k);
    if (el?.tagName === 'DETAILS') el.open = v;
  }
  if (state.tabGroups && app.tabGroups) Object.assign(app.tabGroups, state.tabGroups);

  const restorePositions = () => {
    for (const [k, v] of Object.entries(state.scroll ?? {})) {
      const el = findByKey(root, k);
      if (el) {
        el.scrollTop = v.top;
        el.scrollLeft = v.left;
      }
    }
    const wc = windowContent(root);
    if (wc) {
      wc.scrollTop = state.windowTop;
      wc.scrollLeft = state.windowLeft;
    }
  };

  restorePositions();

  if (restoreFocus && state.focus?.key) {
    const focused = findByKey(root, state.focus.key);
    const current = root.ownerDocument?.activeElement;
    if (focused && !focused.disabled && (!current || current === root.ownerDocument?.body || root.contains?.(current))) {
      focused.focus?.({ preventScroll: true });
      const textLike = focused.tagName === 'TEXTAREA' || (focused.tagName === 'INPUT' && ['text', 'search', 'url', 'tel', 'password', ''].includes(focused.type || ''));
      if (textLike && typeof state.focus.start === 'number') {
        try {
          focused.setSelectionRange(state.focus.start, state.focus.end, state.focus.direction);
        } catch (_e) {}
      }
      restorePositions();
    }
  }
}

export function restoreApplicationScroll(app) {
  normalizeUI147(rootElement(app));
  const root = rootElement(app);
  if (!root?.querySelectorAll) return;
  bind(app, root);
  const state = app._gahlaScrollState;
  if (app._gahlaRendering) {
    applyScrollState(app, root, state, { restoreFocus: false });
    return;
  }
  const generation = (app._gahlaStateGeneration ?? 0) + 1;
  app._gahlaStateGeneration = generation;
  app._gahlaRestoring = true;
  const apply = (restoreFocus = true) => {
    if (generation !== app._gahlaStateGeneration) return;
    const r = rootElement(app);
    if (!r?.querySelectorAll) {
      app._gahlaRestoring = false;
      return;
    }
    bind(app, r);
    applyScrollState(app, r, state, { restoreFocus });
  };
  apply(true);
  const finish = () => {
    apply(false);
    if (generation === app._gahlaStateGeneration) {
      app._gahlaRestoring = false;
      captureApplicationScroll(app);
    }
  };
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => {
      apply(false);
      requestAnimationFrame(() => {
        apply(false);
        setTimeout(finish, 80);
      });
    });
  } else {
    setTimeout(finish, 0);
  }
}

export function registerViewState130() {
  Hooks.on('renderApplicationV2', app => {
    const root = rootElement(app);
    if (!root) return;
    if (root.matches?.('.gahla') || root.querySelector?.('.gahla, .gahla-roll-dialog, .gahla-action-dialog, .gahla-tool120')) {
      restoreApplicationScroll(app);
    }
  });
}
