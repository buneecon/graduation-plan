
(() => {
  const {kind,total} = window.readerConfig;
  const image = document.getElementById('document-image');
  const input = document.getElementById('page-number');
  const status = document.getElementById('image-status');
  let current = 1;
  function show(n, changeHash=true) {
    if(!Number.isFinite(n) || !Number.isInteger(n) || n<1 || n>total) {
      input.setCustomValidity('请输入1至'+total+'之间的整数'); input.reportValidity(); return;
    }
    input.setCustomValidity(''); current = n;
    status.textContent = '正在加载…';
    image.alt = kind === 'thesis' ? '学长论文第'+n+'页' : '平面图'+n;
    image.src = kind === 'thesis' ? 'assets/thesis-pages/page-'+String(n).padStart(2,'0')+'.webp' : 'assets/site-plans/plan-'+n+'.png';
    input.value = n;
    document.getElementById('page-count').textContent = n+' / '+total;
    document.getElementById('previous').disabled = n===1;
    document.getElementById('next').disabled = n===total;
    document.querySelector('.image-stage').scrollTo(0,0);
    if(kind === 'plan') {
      const download = document.getElementById('download-plan');
      download.href = 'assets/site-plans/plan-'+n+'.png'; download.download = '平面图'+n+'.png';
      document.querySelectorAll('[data-plan]').forEach(a => a.setAttribute('aria-current',String(Number(a.dataset.plan)===n)));
    }
    if(changeHash) history.replaceState(null,'','#'+(kind==='thesis'?'page':'plan')+'='+n);
  }
  image.addEventListener('load',()=> {status.textContent = kind==='thesis'?'第'+current+'页，共'+total+'页。':'正在查看平面图'+current+'。';});
  image.addEventListener('error',()=> {status.textContent = '图片加载失败，请刷新或下载原文件查看。';});
  document.getElementById('previous').addEventListener('click',()=>show(current-1));
  document.getElementById('next').addEventListener('click',()=>show(current+1));
  document.getElementById('go').addEventListener('click',()=>show(Number(input.value)));
  input.addEventListener('input',()=>input.setCustomValidity(''));
  input.addEventListener('keydown',e=> {if(e.key==='Enter') show(Number(input.value));});
  document.getElementById('zoom').addEventListener('change',e=>{ image.style.width=Number(e.target.value)*100+'%'; });
  document.querySelectorAll('[data-plan]').forEach(a=>a.addEventListener('click',e=> {e.preventDefault();show(Number(a.dataset.plan));}));
  function restore() { const match=location.hash.match(/=(\d+)$/); const n=match?Number(match[1]):1; show(n>=1&&n<=total?n:1,false); }
  window.addEventListener('hashchange',restore); restore();
})();
