(() => {
  'use strict';
  const base = new URL('./', document.currentScript.src);
  const payloadUrl = new URL('portfolio-9a4cbb2aeae94fd2.bin', base);
  const $ = id => document.getElementById(id);
  const form = $('unlock'), pass = $('pass'), toggle = $('reveal'), submit = $('open'), message = $('gate-message');
  const locked = document.body.cloneNode(true);
  const label = document.title;
  let opened = null, displayed = null;
  const say = text => { message.textContent = text; };
  const hide = () => { pass.type = 'password'; toggle.textContent = 'Show'; toggle.setAttribute('aria-label','Show password'); };
  const close = () => {
    opened = null;
    displayed = null;
    pass.value = '';
    document.body.replaceWith(locked.cloneNode(true));
    document.getElementById('protected-styles')?.remove();
    document.title = label;
    location.reload();
  };

  // Never save the password, decrypted content or a key to browser storage.
  async function unlock(bytes, password) {
    const header = new TextEncoder().encode('Portfolio-v1');
    const input = new Uint8Array(bytes);
    if (input.length < header.length + 44 || !header.every((b,i) => b === input[i])) throw new Error('Incomplete file');
    const salt = input.slice(header.length, header.length + 16);
    const iv = input.slice(header.length + 16, header.length + 28);
    const cipher = input.slice(header.length + 28);
    const encoded = new TextEncoder().encode(password);
    const material = await crypto.subtle.importKey('raw',encoded,'PBKDF2',false,['deriveKey']);
    encoded.fill(0);
    const key = await crypto.subtle.deriveKey(
      {name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'}, material,
      {name:'AES-GCM',length:256},false,['decrypt']
    );
    const plain = new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:header,tagLength:128},key,cipher));
    try { return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plain)); }
    finally { plain.fill(0); }
  }

  function resolvePage(url) {
    if (!opened || url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return null;
    let relative = url.pathname.slice(base.pathname.length);
    if (relative === '') relative = 'index.html';
    if (Object.hasOwn(opened.pages,relative)) return relative;
    const alias = relative.replace(/\/(?:index\.html)?$/,'');
    return Object.hasOwn(opened.aliases,alias) ? opened.aliases[alias] : null;
  }

  function position(url) {
    if (url.hash) {
      let id = url.hash.slice(1);
      try { id = decodeURIComponent(id); } catch {}
      const target = document.getElementById(id);
      if (target) {
        if (target.matches('details')) target.open = true;
        const parent = target.closest('details');
        if (parent) parent.open = true;
        target.scrollIntoView();
        if (target.matches('main')) {
          target.tabIndex = -1;
          target.focus({preventScroll:true});
        }
        return;
      }
    }
    window.scrollTo(0,0);
  }

  function render() {
    const url = new URL(location.href);
    const route = resolvePage(url);
    if (!route) { close(); return; }
    // The original pages use relative links from the site's root.
    if (url.pathname.slice(base.pathname.length).includes('/')) {
      url.pathname = base.pathname + route;
      history.replaceState(null,'',url);
    }
    if (route !== displayed) {
      const current = opened.pages[route];
      const template = document.createElement('template');
      template.innerHTML = current.body;
      document.body.replaceChildren(template.content);
      document.body.removeAttribute('class');
      document.title = current.title;
      displayed = route;
      const brand = document.querySelector('.site-header .brand');
      const row = document.createElement('div');
      row.className = 'protected-top';
      brand.before(row);
      const lock = document.createElement('button');
      lock.type = 'button';
      lock.id = 'portfolio-lock';
      lock.textContent = 'Lock';
      lock.setAttribute('aria-label','Lock portfolio');
      lock.addEventListener('click',close);
      row.append(brand,lock);
      if (route === 'profile.html') {
        const script = document.createElement('script');
        script.textContent = opened.map;
        document.body.append(script);
        script.remove();
      }
      const main = document.querySelector('main');
      main.tabIndex = -1;
      main.focus({preventScroll:true});
    }
    position(url);
  }

  toggle.addEventListener('click', () => {
    if (pass.type === 'password') {
      pass.type = 'text';
      toggle.textContent = 'Hide';
      toggle.setAttribute('aria-label','Hide password');
    } else hide();
    pass.focus();
  });
  pass.addEventListener('input', () => { say(''); pass.removeAttribute('aria-invalid'); });
  document.addEventListener('click', e => {
    if (!opened || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
    const url = new URL(a.href,location.href);
    if (!resolvePage(url)) return;
    e.preventDefault();
    if (location.href !== url.href) history.pushState(null,'',url);
    render();
  });
  window.addEventListener('popstate', () => { if (opened) render(); });
  window.addEventListener('pagehide', () => {
    pass.value = '';
    if (!opened) return;
    opened = null;
    displayed = null;
    document.body.replaceWith(locked.cloneNode(true));
    document.getElementById('protected-styles')?.remove();
    document.title = label;
  });
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (submit.disabled || !pass.value) return;
    submit.disabled = true;
    toggle.disabled = true;
    submit.textContent = 'Unlocking…';
    hide();
    say('');
    let secret = pass.value;
    pass.value = '';
    pass.disabled = true;
    let loading = true;
    try {
      const response = await fetch(payloadUrl,{credentials:'omit',cache:'no-store',redirect:'error'});
      if (!response.ok) throw new Error('Unavailable release');
      const binary = await response.arrayBuffer();
      loading = false;
      const content = await unlock(binary,secret);
      secret = '';
      opened = content;
      const style = document.createElement('style');
      style.id = 'protected-styles';
      style.textContent = opened.style;
      document.head.appendChild(style);
      render();
    } catch {
      if (opened) { close(); return; }
      pass.disabled = false;
      pass.setAttribute('aria-invalid', 'true');
      say(loading ? 'Unable to load the portfolio. Please reload and try again.' : 'Unable to unlock. Check your password and try again.');
      pass.focus();
    } finally {
      secret = '';
      submit.textContent = 'Unlock portfolio';
      submit.disabled = false;
      toggle.disabled = false;
    }
  });
  if (!window.isSecureContext || !globalThis.crypto?.subtle || location.protocol === 'file:') {
    say('Open this portfolio at its secure HTTPS address.');
    return;
  }
  say('');
  submit.disabled = false;
})();
