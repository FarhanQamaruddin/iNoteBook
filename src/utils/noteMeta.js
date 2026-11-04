import { useEffect, useState } from 'react';

const META_KEY = 'inotebook_note_meta_v1';
const PENDING_KEY = 'inotebook_pending_meta_v1';
const THEME_KEY = 'inotebook_theme';

/* ---------- Backgrounds ---------- */
export const BACKGROUNDS = [
  { id: 'none', label: 'Default', css: '', tone: 'auto' },
  { id: 'aurora', label: 'Aurora', css: 'linear-gradient(135deg,#8b5cf6 0%,#6366f1 50%,#22d3ee 100%)', tone: 'light' },
  { id: 'sunset', label: 'Sunset', css: 'linear-gradient(135deg,#f43f5e 0%,#f97316 55%,#fbbf24 100%)', tone: 'light' },
  { id: 'ocean', label: 'Ocean', css: 'linear-gradient(135deg,#0ea5e9 0%,#2563eb 100%)', tone: 'light' },
  { id: 'forest', label: 'Forest', css: 'linear-gradient(135deg,#10b981 0%,#047857 100%)', tone: 'light' },
  { id: 'midnight', label: 'Midnight', css: 'linear-gradient(135deg,#1e293b 0%,#020617 100%)', tone: 'light' },
  { id: 'peach', label: 'Peach', css: 'linear-gradient(135deg,#ffe4e6 0%,#fde68a 100%)', tone: 'dark' },
  { id: 'mint', label: 'Mint', css: 'linear-gradient(135deg,#d1fae5 0%,#cffafe 100%)', tone: 'dark' },
  { id: 'lavender', label: 'Lavender', css: 'linear-gradient(135deg,#ede9fe 0%,#e0e7ff 100%)', tone: 'dark' },
  { id: 'dots', label: 'Dots', css: 'radial-gradient(rgba(99,102,241,.3) 1.6px, transparent 1.6px) 0 0/16px 16px, #f8fafc', tone: 'dark' },
  { id: 'grid', label: 'Grid paper', css: 'linear-gradient(rgba(100,116,139,.2) 1px, transparent 1px) 0 0/22px 22px, linear-gradient(90deg, rgba(100,116,139,.2) 1px, transparent 1px) 0 0/22px 22px, #fefefe', tone: 'dark' },
];

const safeUrl = (u) => {
  const t = (u || '').trim();
  if (!/^https?:\/\//i.test(t)) return '';
  return t.replace(/["'()\s\\]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0'));
};

export const resolveBackground = (meta = {}) => {
  if (meta.bg === 'custom' && meta.img) {
    const url = safeUrl(meta.img);
    if (url) {
      return {
        css: `linear-gradient(rgba(15,23,42,.55), rgba(15,23,42,.55)), url("${url}") center/cover no-repeat`,
        tone: 'light',
      };
    }
  }
  const preset = BACKGROUNDS.find((b) => b.id === meta.bg);
  return preset && preset.id !== 'none' ? { css: preset.css, tone: preset.tone } : { css: '', tone: 'auto' };
};

/* ---------- Small formatters ---------- */
export const tagAccent = (tag) => {
  if (!tag) return '#6366f1';
  let h = 0;
  for (const c of tag.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `hsl(${h} 70% 52%)`;
};

export const formatDate = (d) => {
  if (!d) return '';
  const dt = new Date(d);
  return isNaN(dt) ? '' : dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

export const wordCount = (s = '') => (s.trim() ? s.trim().split(/\s+/).length : 0);

/* ---------- Theme (light / dark) ---------- */
export const getTheme = () => document.documentElement.getAttribute('data-theme') || 'light';

export const applyTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* ignore */ }
};

const initTheme = () => {
  let theme = null;
  try { theme = localStorage.getItem(THEME_KEY); } catch (e) { /* ignore */ }
  if (!theme) {
    theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.setAttribute('data-theme', theme);
};
initTheme();

/* ---------- Per-note metadata store ---------- */
const listeners = new Set();
let cache = null;

const read = () => {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(META_KEY)) || {}; } catch (e) { cache = {}; }
  return cache;
};

const write = (next) => {
  cache = next;
  try { localStorage.setItem(META_KEY, JSON.stringify(next)); } catch (e) { /* ignore */ }
  listeners.forEach((l) => l());
};

export const useNoteMeta = () => {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);

  const meta = read();
  const getMeta = (id) => read()[id] || {};
  const setMeta = (id, patch) => {
    const cur = read();
    write({ ...cur, [id]: { ...(cur[id] || {}), ...patch } });
  };
  const removeMeta = (id) => {
    const cur = { ...read() };
    delete cur[id];
    write(cur);
  };
  return { meta, getMeta, setMeta, removeMeta };
};

/* A brand-new note has no id until the server answers, so AddNote queues its
   design choices and Notes attaches them to the matching note once it appears. */
export const queuePendingMeta = (match, meta) => {
  try { sessionStorage.setItem(PENDING_KEY, JSON.stringify({ ...match, meta, ts: Date.now() })); } catch (e) { /* ignore */ }
};

export const claimPending = (notes = []) => {
  let p = null;
  try { p = JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null'); } catch (e) { p = null; }
  if (!p) return;
  if (Date.now() - p.ts > 120000) { sessionStorage.removeItem(PENDING_KEY); return; }
  const cur = read();
  const found = [...notes].reverse().find((n) => n.title === p.title && n.description === p.description && !cur[n._id]);
  if (found) {
    write({ ...cur, [found._id]: p.meta });
    sessionStorage.removeItem(PENDING_KEY);
  }
};
