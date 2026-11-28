/* First-run welcome
 *
 * A one-time modal: what tldream is and how to use it on the left, a living
 * manuscript page on the right, and a way straight into adding an API key.
 * script.js decides when to show it and hands over the key-setup actions.
 */
;(function () {
"use strict";

const SEEN_KEY = 'tldream.welcomeSeen';

function hasSeen() {
    try { return localStorage.getItem(SEEN_KEY) === '1'; } catch (e) { return false; }
}

function markSeen() {
    try { localStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* private mode: it just shows again */ }
}

let options = null;
let isOpen = false;

/**
 * @param {object} opts
 * @param {boolean} opts.hasKeys          whether any API key is already saved
 * @param {boolean} [opts.allowClose]     allow dismissing via overlay click / Escape
 * @param {Function} opts.onSetupKey      opens the first-key setup modal
 * @param {Function} opts.onOpenKeySettings opens Settings at the API Keys tab
 */
function show(opts) {
    options = opts;
    const overlay = document.getElementById('welcome-overlay');
    const primary = document.getElementById('welcome-primary');
    const primaryLabel = document.getElementById('welcome-primary-label');
    const secondary = document.getElementById('welcome-secondary');

    const oldIcon = primary.querySelector('[data-lucide], svg');
    if (oldIcon) {
        const nextIcon = document.createElement('i');
        nextIcon.setAttribute('data-lucide', opts.hasKeys ? 'wand-sparkles' : 'key-round');
        oldIcon.replaceWith(nextIcon);
        if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    primaryLabel.textContent = opts.hasKeys ? 'Start chatting' : 'Add your first API key';
    secondary.textContent = opts.hasKeys ? 'Manage API keys' : 'Open API key settings';

    overlay.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => overlay.classList.add('open')));
    isOpen = true;
    primary.focus({ preventScroll: true });
}

function close(then) {
    if (!isOpen) return;
    isOpen = false;
    markSeen();
    const overlay = document.getElementById('welcome-overlay');
    overlay.classList.remove('open');
    setTimeout(() => { overlay.hidden = true; }, 280);
    if (then) then();
}

function dismiss() {
    if (options && options.allowClose === false) return;
    close();
}

function trapFocus(event) {
    const focusable = [...document.querySelectorAll('#welcome-overlay button:not([disabled])')];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
    }
}

function bind() {
    const overlay = document.getElementById('welcome-overlay');
    if (!overlay) return;

    document.getElementById('welcome-primary').addEventListener('click', () => {
        close(options && !options.hasKeys ? options.onSetupKey : null);
    });
    document.getElementById('welcome-secondary').addEventListener('click', () => {
        close(options && options.onOpenKeySettings);
    });
    overlay.addEventListener('mousedown', (event) => {
        if (event.target === overlay) dismiss();
    });
    document.addEventListener('keydown', (event) => {
        if (!isOpen) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            dismiss();
        } else if (event.key === 'Tab') {
            trapFocus(event);
        }
    });
}

bind();

window.Welcome = { hasSeen, show };
})();
