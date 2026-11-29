
(() => {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const select = tab => {
    tabs.forEach(t => {
      const active = t === tab;
      t.classList.toggle('active', active); t.setAttribute('aria-selected', active);
      t.tabIndex = active ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !active;
    });
  };
  function restoreTab() { select(tabs.find(t => '#'+t.id === location.hash) || tabs[0]); }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => { select(tab); history.replaceState(null, '', '#'+tab.id); });
    tab.addEventListener('keydown', e => {
      let next = null;
      if(e.key === 'ArrowRight') next = (index+1)%tabs.length;
      if(e.key === 'ArrowLeft') next = (index+tabs.length-1)%tabs.length;
      if(e.key === 'Home') next = 0;
      if(e.key === 'End') next = tabs.length-1;
      if(next !== null) { e.preventDefault(); tabs[next].click(); tabs[next].focus(); }
    });
  });
  restoreTab(); window.addEventListener('hashchange', restoreTab);
  // Retain the old wrapper's exact key and object structure, including unchecked states.
  const key = 'codex:visualization-widget-state-v2:' + JSON.stringify([location.pathname, location.search]);
  const checks = [...document.querySelectorAll('.milestone-check')];
  const status = document.getElementById('save-status');
  let state = {};
  let writable = true;
  try {
    state = JSON.parse(localStorage.getItem(key) || '{}') || {};
    const probe = key+':probe'; localStorage.setItem(probe,'1'); localStorage.removeItem(probe);
  } catch { writable = false; }
  const saved = state.modelContent?.milestones || {};
  checks.forEach(c => { c.checked = saved[c.dataset.key] === true; });
  function update(save) {
    const completed = checks.filter(c => c.checked).length;
    const percent = Math.round(completed/checks.length*100);
    document.getElementById('milestone-count').textContent = completed+' / '+checks.length;
    const bar = document.getElementById('milestone-progress');
    bar.style.width = percent+'%'; bar.parentElement.setAttribute('aria-valuenow',percent);
    if(save) {
      state.modelContent = {...state.modelContent, milestones:Object.fromEntries(checks.map(c=>[c.dataset.key,c.checked])), completed, total:checks.length};
      try { localStorage.setItem(key,JSON.stringify(state)); writable = true; } catch { writable = false; }
    }
    status.textContent = writable ? (save ? '已保存到当前浏览器。' : '打卡记录保存在当前浏览器，刷新后仍会保留。') : '当前浏览器无法保存记录，关闭页面后可能丢失。';
  }
  checks.forEach(c => c.addEventListener('change',()=>update(true))); update(false);
})();
