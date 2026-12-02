(() => {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  let deferredPrompt = null;
  const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIosSafari = () => {
    const ua = navigator.userAgent;
    return /iPad|iPhone|iPod/.test(ua) && !window.MSStream && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
  };

  let pillEl = null;
  let modalEl = null;

  function ensureStyles() {
    if (document.getElementById('bt-pwa-styles')) return;
    const style = document.createElement('style');
    style.id = 'bt-pwa-styles';
    style.textContent = `
      .bt-pwa-pill {
        position: fixed;
        right: 18px;
        bottom: 18px;
        z-index: 9999;
        display: none;
        align-items: center;
        gap: 8px;
        padding: 10px 16px;
        border-radius: 9999px;
        background: linear-gradient(135deg, #111214 0%, #1d1b2e 100%);
        color: #f4f4f6;
        border: 1px solid rgba(139, 92, 246, 0.55);
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45), 0 0 16px rgba(124, 58, 237, 0.25);
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.18s ease, box-shadow 0.18s ease;
      }
      .bt-pwa-pill:hover {
        transform: translateY(-2px);
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.55), 0 0 22px rgba(139, 92, 246, 0.4);
      }
      .bt-pwa-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #8b5cf6;
        box-shadow: 0 0 8px #8b5cf6;
      }
      .bt-pwa-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 10000;
        background: rgba(10, 10, 14, 0.72);
        backdrop-filter: blur(4px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .bt-pwa-modal {
        width: 100%;
        max-width: 360px;
        background: #16171b;
        color: #f4f4f6;
        border: 1px solid rgba(139, 92, 246, 0.45);
        border-radius: 16px;
        padding: 20px;
        font-family: system-ui, -apple-system, sans-serif;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
      }
      .bt-pwa-modal h3 {
        margin: 0 0 10px;
        font-size: 17px;
        color: #fff;
      }
      .bt-pwa-modal p {
        margin: 0 0 12px;
        font-size: 14px;
        line-height: 1.5;
        color: #c9cad1;
      }
      .bt-pwa-modal-close {
        width: 100%;
        padding: 10px 14px;
        border: none;
        border-radius: 10px;
        background: #7c3aed;
        color: #fff;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }

  function createUI() {
    if (pillEl) return;
    ensureStyles();

    pillEl = document.createElement('button');
    pillEl.type = 'button';
    pillEl.className = 'bt-pwa-pill';
    pillEl.setAttribute('aria-label', 'Install Buildtech App');
    pillEl.innerHTML = '<span class="bt-pwa-dot"></span><span>Buildtech App &middot; Install</span>';
    pillEl.addEventListener('click', handleInstallClick);
    document.body.appendChild(pillEl);

    modalEl = document.createElement('div');
    modalEl.className = 'bt-pwa-modal-backdrop';
    modalEl.innerHTML = `
      <div class="bt-pwa-modal" role="dialog" aria-modal="true" aria-labelledby="bt-ios-title">
        <h3 id="bt-ios-title">Install Buildtech App</h3>
        <p>On iOS Safari, tap the <strong>Share</strong> button in the browser toolbar, then tap <strong>Add to Home Screen</strong>.</p>
        <button type="button" class="bt-pwa-modal-close">Got it</button>
      </div>
    `;
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl || e.target.classList.contains('bt-pwa-modal-close')) {
        modalEl.style.display = 'none';
      }
    });
    document.body.appendChild(modalEl);
  }

  function showPill() {
    if (isStandalone()) return;
    createUI();
    if (pillEl) pillEl.style.display = 'inline-flex';
  }

  function hidePill() {
    if (pillEl) pillEl.style.display = 'none';
    if (modalEl) modalEl.style.display = 'none';
  }

  async function handleInstallClick() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice.catch(() => null);
      deferredPrompt = null;
      if (choice && choice.outcome === 'accepted') hidePill();
      return;
    }
    if (isIosSafari()) {
      createUI();
      if (modalEl) modalEl.style.display = 'flex';
    }
  }

  function bindButtons() {
    document.querySelectorAll('[data-pwa-install]').forEach((btn) => {
      if (btn.dataset.pwaBound) return;
      btn.dataset.pwaBound = '1';
      btn.addEventListener('click', handleInstallClick);
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    showPill();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    hidePill();
  });

  document.addEventListener('DOMContentLoaded', () => {
    bindButtons();
    if (!isStandalone() && isIosSafari()) {
      showPill();
    }
  });
})();
