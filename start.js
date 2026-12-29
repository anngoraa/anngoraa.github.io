const GODOT_CONFIG = {"args":[],"canvasResizePolicy":0,"emscriptenPoolSize":8,"ensureCrossOriginIsolationHeaders":true,"executable":"index","experimentalVK":false,"fileSizes":{"index.pck":16816052,"index.wasm":32012415},"focusCanvas":true,"gdextensionLibs":[],"godotPoolSize":4};
const canvas = document.querySelector('canvas');
const overlay = document.querySelector('aside');
const label = overlay.querySelector('p');
const bar = overlay.querySelector('progress');
const area = canvas.parentElement;

function fit() {
  const scale = Math.min(area.clientWidth / 1892, area.clientHeight / 4096);
  const density = Math.min(window.devicePixelRatio || 1, 2.5, 1 / scale);
  canvas.style.width = (1892 * scale) + "px";
  canvas.style.height = (4096 * scale) + "px";
  const w = Math.round(1892 * scale * density), h = Math.round(4096 * scale * density);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
}
fit();
new ResizeObserver(fit).observe(area);
async function run(){
  if(location.protocol === 'file:') throw Error('Для запуска откройте ссылку на опубликованную игру или запустите локальный сервер.');
  if(typeof Engine==='undefined') throw Error('Не удалось загрузить игру. Проверьте подключение к интернету.');
  const missing = Engine.getMissingFeatures({threads:false});
  if(missing.length || !window.DecompressionStream) throw Error('Откройте игру в актуальной версии браузера с поддержкой WebGL 2.');
  const engine=new Engine({...GODOT_CONFIG,canvas});
  await engine.startGame({onProgress:(now,total)=>{
    if(!total) return;
    const value = Math.min(100,Math.floor(now*100/total));
    bar.value = value;
    label.textContent = value < 100 ? 'Загрузка игры · '+value+'%' : 'Зажигаем свечи…';
  }});
  fit();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    overlay.style.opacity='0';
    overlay.style.pointerEvents='none';
    setTimeout(()=>overlay.remove(),400);
    canvas.focus();
  }));
}
run().catch(e=>{
  console.error(e);
  label.textContent=e.message && /[А-Яа-я]/.test(e.message)?e.message:'Загрузка прервалась. Проверьте подключение и попробуйте ещё раз.';
  bar.hidden=true;
  overlay.querySelector('div').hidden=false;
});
