/**
 * dfws-bridge.js — DFWS-Core Integration Bridge for DFWProfiler
 */

const CDN_BASE = (typeof window !== 'undefined' && window.__DFWS_CDN_BASE__)
  ? String(window.__DFWS_CDN_BASE__).replace(/\/+$/, '')
  : 'https://ui.dualsfwshield.be/DFWS-Core';

const [{ DFWSEngine }, { DFWSShell }] = await Promise.all([
  import(`${CDN_BASE}/js/dfws-engine.js`),
  import(`${CDN_BASE}/js/dfws-shell.js`)
]);

function syncProfilerTheme(state) {
  if (!state) return;
  document.body?.classList.toggle('light-theme', state.scheme === 'light');
}

const initialState = DFWSEngine.init({
  appId: 'dfwprofiler',
  defaultStyle: 'nothing',
  defaultPreset: 'nothing',
  accentColor: '#EF4444',
  syncHubUrl: `${CDN_BASE}/sync-hub.html`
});

syncProfilerTheme(initialState);

DFWSShell.init({
  appId: 'dfwprofiler',
  registryUrl: `${CDN_BASE}/apps-registry.json`
});

DFWSEngine.registerGlassTargets([
  { selector: 'header', kind: 'topbar', depth: 10, strength: 48, chromaticAberration: 2, blur: 2.5, saturate: 1.74, brightness: 1.05 }
]);

const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
  themeToggle.addEventListener('click', (e) => {
    e.stopImmediatePropagation();
    const cur = DFWSEngine.getState();
    DFWSEngine.setPreset(cur.scheme === 'light' ? 'nothing' : 'light');
  }, true);
}

DFWSEngine.onChange(syncProfilerTheme);

document.getElementById('btn-dfwprofiler-switcher')?.addEventListener('click', () => {
  DFWSShell.openAppSwitcher();
});

document.getElementById('btn-dfwprofiler-appearance')?.addEventListener('click', () => {
  const overlay = DFWSShell.openModal({
    title: 'Apparence & Thème DFWProfiler',
    content: '<div id="dfwprofiler-dfws-panel"></div>',
    footer: '<button type="button" class="dfws-btn dfws-btn--primary dfws-btn--sm" data-dfws-modal-close>Fermer</button>',
    size: 'lg'
  });
  const mount = overlay?.querySelector('#dfwprofiler-dfws-panel');
  if (mount) {
    DFWSEngine.renderSettingsPanel(mount, {
      onToast: (msg, type) => DFWSShell.toast(msg, { type })
    });
  }
});
