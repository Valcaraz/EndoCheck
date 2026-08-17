
import './styles.css';
import { Capacitor } from '@capacitor/core';
import { CapacitorBarcodeScanner, CapacitorBarcodeScannerTypeHintALLOption, CapacitorBarcodeScannerCameraDirection, CapacitorBarcodeScannerScanOrientation, CapacitorBarcodeScannerAndroidScanningLibrary } from '@capacitor/barcode-scanner';
import { Camera, CameraDirection, EncodingType } from '@capacitor/camera';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { createWorker } from 'tesseract.js';
import { analyzeIngredients } from './engine.js';
import { CATEGORY_META, DEFAULT_FILTERS, SCORE_INFO } from './data.js';

const $ = (q, el=document) => el.querySelector(q);
const $$ = (q, el=document) => [...el.querySelectorAll(q)];
const state = {
  filters: loadJSON('endocheckFilters', DEFAULT_FILTERS),
  history: loadJSON('endocheckHistory', []),
  currentResult: null,
  ocrWorker: null
};

document.querySelector('#app').innerHTML = `
<div class="app">
  <header class="topbar">
    <div class="logo"><div class="logoMark">E</div><div>EndoCheck</div></div>
    <button class="iconButton" id="settingsBtn" aria-label="Filtros">⚙</button>
  </header>

  <main>
    <section id="viewAnalyze" class="view active">
      <div class="hero">
        <div class="eyebrow">Analiza · entiende · decide</div>
        <h1>Qué hay realmente en la etiqueta.</h1>
        <p>Cosmética, detergentes, higiene y productos del hogar. EndoCheck busca sustancias de interés y te explica por qué aparecen.</p>
        <div class="heroPills"><span class="heroPill">Endocrinos</span><span class="heroPill">Alérgenos</span><span class="heroPill">CMR</span><span class="heroPill">Medioambiente</span></div>
      </div>

      <div class="sectionTitle"><h2>Analizar un producto</h2><span>3 métodos</span></div>
      <div class="methodGrid">
        <button class="method" id="scanBarcode">
          <div class="methodIcon">▥</div><strong>Escanear código</strong><small>Cámara nativa en Android. Busca la ficha del producto.</small>
        </button>
        <button class="method" id="photoIngredients">
          <div class="methodIcon">⌗</div><strong>Foto de ingredientes</strong><small>Lee la composición mediante OCR.</small>
        </button>
        <button class="method" id="pasteIngredients">
          <div class="methodIcon">Aa</div><strong>Pegar composición</strong><small>Para webs, fichas técnicas o etiquetas copiadas.</small>
        </button>
      </div>

      <div class="card">
        <h3>Producto / contexto</h3>
        <p>Opcional. Nos ayuda a guardar mejor el historial.</p>
        <div class="row" style="margin-top:12px">
          <input id="productName" class="field" placeholder="Nombre del producto">
          <select id="productType" class="field">
            <option value="cosmetica">Cosmética</option>
            <option value="detergente">Detergente / limpieza</option>
            <option value="higiene">Higiene personal</option>
            <option value="infantil">Infantil</option>
            <option value="otro">Otro</option>
          </select>
        </div>
      </div>

      <div class="card">
        <h3>¿El escáner no puede leerlo?</h3>
        <p>Introduce el EAN/UPC manualmente. Es también útil para probar la búsqueda de producto.</p>
        <div class="row" style="margin-top:10px">
          <input id="manualBarcode" class="field" inputmode="numeric" placeholder="Ej. 8410000000000">
          <button id="lookupManualBarcode" class="btn btnSoft" style="flex:0 0 120px">Buscar</button>
        </div>
      </div>

      <div id="productBox" class="card productBox"></div>

      <div id="manualCard" class="card hidden">
        <h3>Composición / INCI</h3>
        <p>Pega el texto exactamente como aparece.</p>
        <textarea id="manualText" class="field" style="margin-top:12px" placeholder="Aqua, Glycerin, Parfum, Limonene..."></textarea>
        <div class="row" style="margin-top:10px"><button class="btn btnPrimary" id="analyzeManual">Analizar</button><button class="btn btnGhost" id="closeManual">Cerrar</button></div>
      </div>

      <div id="progressCard" class="card progressCard">
        <h3 id="progressTitle">Procesando…</h3>
        <p id="progressText">Preparando análisis.</p>
        <div class="progressTrack"><div id="progressBar" class="progressBar"></div></div>
        <img id="photoPreview" class="preview" alt="Imagen analizada">
      </div>

      <section id="resultWrap" class="resultWrap">
        <div class="sectionTitle"><h2>Resultado</h2><span id="resultDate"></span></div>
        <div id="scoreCard" class="scoreCard green"></div>
        <div id="categoryCard" class="card"></div>
        <div id="findingsCard" class="card"></div>
      </section>
    </section>

    <section id="viewHistory" class="view">
      <div class="sectionTitle" style="margin-top:4px"><h2>Historial</h2><span>Guardado en el dispositivo</span></div>
      <div class="card"><div id="historyList"></div><button id="clearHistory" class="btn btnGhost" style="width:100%;margin-top:10px">Borrar historial</button></div>
    </section>

    <section id="viewGuide" class="view">
      <div class="sectionTitle" style="margin-top:4px"><h2>Cómo interpretar EndoCheck</h2></div>
      <div class="card">
        <h3>${SCORE_INFO.title}</h3>
        <p>${SCORE_INFO.disclaimer}</p>
        <div class="notice">La presencia de una sustancia no equivale automáticamente a daño: importan concentración, vía de exposición, frecuencia, formulación y regulación aplicable. EndoCheck sirve para priorizar qué revisar.</div>
      </div>
      <div class="card">
        <h3>Colores</h3>
        <p><strong>88–100:</strong> pocas coincidencias · <strong>74–87:</strong> bien con matices · <strong>55–73:</strong> precaución · <strong>0–54:</strong> alta carga de avisos.</p>
      </div>
      <div class="card">
        <h3>Polímeros y “microplásticos”</h3>
        <p>La app marca algunos polímeros sintéticos como candidatos a revisar. El nombre INCI, por sí solo, no permite decidir si una sustancia cumple la definición legal de microplástico.</p>
      </div>
      <div class="card">
        <h3>Privacidad</h3>
        <p>El análisis de texto y el historial se hacen en el dispositivo. Las fotos se procesan localmente por OCR. Al escanear un código se consulta una base pública de productos para intentar recuperar la composición.</p>
      </div>
    </section>
  </main>

  <nav class="bottomNav">
    <button class="navBtn active" data-view="Analyze"><span>⌕</span>Analizar</button>
    <button class="navBtn" data-view="History"><span>◷</span>Historial</button>
    <button class="navBtn" data-view="Guide"><span>i</span>Guía</button>
  </nav>
</div>

<div id="settingsModal" class="modal">
  <div class="sheet">
    <div class="sheetHandle"></div>
    <h2 style="margin:0">Qué quieres vigilar</h2>
    <p style="color:#687a73;margin:5px 0 0;font-size:.86rem">Puedes personalizar el índice. Los filtros activos son los que descuentan puntos.</p>
    <div id="settingsGrid" class="settingsGrid"></div>
    <div class="notice">El índice es una ayuda para comparar composiciones según tus preferencias. No clasifica un producto como “seguro” o “tóxico”.</div>
    <button id="closeSettings" class="btn btnPrimary" style="width:100%;margin-top:12px">Guardar filtros</button>
  </div>
</div>
`;

function loadJSON(key, fallback){
  try { return JSON.parse(localStorage.getItem(key)) ?? structuredClone(fallback); }
  catch { return structuredClone(fallback); }
}
function saveJSON(key, value){ localStorage.setItem(key, JSON.stringify(value)); }

function escapeHTML(s=''){ return String(s).replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m])); }

function safeVibrate(){
  if (Capacitor.isNativePlatform()) Haptics.impact({style: ImpactStyle.Light}).catch(()=>{});
  else navigator.vibrate?.(20);
}

function buildSettings(){
  const grid = $('#settingsGrid');
  grid.innerHTML = Object.entries(CATEGORY_META).map(([key,meta])=>`
    <label class="toggle"><span>${meta.icon} ${meta.label}</span>
      <input class="switch" type="checkbox" data-filter="${key}" ${state.filters[key] ? 'checked':''}>
    </label>`).join('');
  $$('[data-filter]',grid).forEach(el=>el.addEventListener('change',e=>{
    state.filters[e.target.dataset.filter] = e.target.checked;
    saveJSON('endocheckFilters',state.filters);
  }));
}
buildSettings();

$('#settingsBtn').onclick = ()=>$('#settingsModal').classList.add('show');
$('#closeSettings').onclick = ()=>$('#settingsModal').classList.remove('show');
$('#settingsModal').onclick = e=>{ if(e.target.id==='settingsModal') $('#settingsModal').classList.remove('show'); };

$$('.navBtn').forEach(btn=>btn.addEventListener('click',()=>{
  $$('.navBtn').forEach(b=>b.classList.remove('active')); btn.classList.add('active');
  $$('.view').forEach(v=>v.classList.remove('active')); $('#view'+btn.dataset.view).classList.add('active');
  if(btn.dataset.view==='History') renderHistory();
  window.scrollTo({top:0,behavior:'smooth'});
}));

$('#pasteIngredients').onclick=()=>{ $('#manualCard').classList.remove('hidden'); $('#manualText').focus(); };
$('#closeManual').onclick=()=>$('#manualCard').classList.add('hidden');
$('#analyzeManual').onclick=()=>{
  const text=$('#manualText').value.trim();
  if(!text){ alert('Pega primero la composición.'); return; }
  runAnalysis(text,{source:'Texto manual'});
};

$('#photoIngredients').onclick = captureIngredientsPhoto;
$('#scanBarcode').onclick = scanBarcode;
$('#lookupManualBarcode').onclick = async ()=>{
  const code=$('#manualBarcode').value.replace(/\D/g,'');
  if(code.length < 6){ alert('Introduce un código válido.'); return; }
  showProgress('Buscando producto',`Consultando el código ${code}…`,20);
  await lookupProduct(code);
};
$('#manualBarcode').addEventListener('keydown',e=>{ if(e.key==='Enter') $('#lookupManualBarcode').click(); });

function showProgress(title,text,percent=4){
  $('#progressCard').classList.add('show'); $('#progressTitle').textContent=title; $('#progressText').textContent=text; $('#progressBar').style.width=percent+'%';
}
function setProgress(text,percent){ $('#progressText').textContent=text; $('#progressBar').style.width=Math.max(2,Math.min(100,percent))+'%'; }
function hideProgress(){ setTimeout(()=>$('#progressCard').classList.remove('show'),450); }

async function captureIngredientsPhoto(){
  try{
    showProgress('Abriendo cámara','Fotografía de cerca el listado de ingredientes.',5);
    const photo = await Camera.takePhoto({
      quality: 92,
      targetWidth: 2200,
      targetHeight: 2200,
      correctOrientation: true,
      encodingType: EncodingType.JPEG,
      saveToGallery: false,
      cameraDirection: CameraDirection.Rear,
      includeMetadata: false
    });
    const image = photo.webPath || (photo.thumbnail ? `data:image/jpeg;base64,${photo.thumbnail}` : null);
    if(!image) throw new Error('No se pudo obtener la imagen.');
    $('#photoPreview').src=image; $('#photoPreview').classList.add('show');
    await recognizeIngredients(image);
  }catch(err){
    hideProgress();
    if(!String(err?.message||err).toLowerCase().includes('cancel')) alert('No se pudo usar la cámara: '+(err.message||err));
  }
}

async function recognizeIngredients(image){
  try{
    showProgress('Leyendo la etiqueta','La primera lectura puede tardar más porque se carga el modelo OCR.',8);
    if(!state.ocrWorker){
      state.ocrWorker = await createWorker(['spa','eng'], 1, {
        logger: m=>{
          if(m.status==='recognizing text') setProgress(`Leyendo texto… ${Math.round((m.progress||0)*100)}%`,15+(m.progress||0)*70);
          else if(m.status) setProgress('Preparando OCR…',10);
        }
      });
    }
    const result = await state.ocrWorker.recognize(image, { rotateAuto: true });
    const text=(result?.data?.text||'').trim();
    if(text.length < 8) throw new Error('He leído muy poco texto. Prueba con una foto más cercana, enfocada y sin reflejos.');
    setProgress('Texto reconocido. Analizando ingredientes…',95);
    $('#manualText').value=text;
    runAnalysis(text,{source:'Foto OCR', ocrConfidence:result?.data?.confidence});
    setProgress('Análisis completado',100); hideProgress();
  }catch(err){
    hideProgress(); alert(err.message||String(err));
  }
}

async function scanBarcode(){
  try{
    safeVibrate();
    showProgress('Escáner de producto','Apunta la cámara al código EAN/UPC.',7);
    const result = await CapacitorBarcodeScanner.scanBarcode({
      hint: CapacitorBarcodeScannerTypeHintALLOption.ALL,
      scanInstructions: 'Centra el código de barras dentro del recuadro',
      scanButton: false,
      scanText: 'Escanear',
      cameraDirection: CapacitorBarcodeScannerCameraDirection.BACK,
      scanOrientation: CapacitorBarcodeScannerScanOrientation.ADAPTIVE,
      android: { scanningLibrary: CapacitorBarcodeScannerAndroidScanningLibrary.MLKIT },
      web: { showCameraSelection: false, scannerFPS: 16 }
    });
    const code=(result?.ScanResult||'').trim();
    if(!code) throw new Error('No se ha leído ningún código.');
    setProgress(`Código ${code} detectado. Buscando producto…`,35);
    await lookupProduct(code);
  }catch(err){
    hideProgress();
    const msg=String(err?.message||err);
    if(!/cancel|canceled|cancelled/i.test(msg)){
      alert('No se pudo completar el escaneo. En Android la app utiliza el lector nativo; en web la cámara requiere HTTPS o localhost.\n\n'+msg);
    }
  }
}

async function lookupProduct(code){
  const endpoints=[
    ['Open Beauty Facts',`https://world.openbeautyfacts.org/api/v2/product/${encodeURIComponent(code)}?fields=code,product_name,brands,ingredients_text,ingredients_text_es,ingredients_text_en,image_front_small_url,image_front_url`],
    ['Open Products Facts',`https://world.openproductsfacts.org/api/v2/product/${encodeURIComponent(code)}?fields=code,product_name,brands,ingredients_text,ingredients_text_es,ingredients_text_en,image_front_small_url,image_front_url`]
  ];
  for(const [source,url] of endpoints){
    try{
      const r=await fetch(url,{headers:{'Accept':'application/json'}});
      if(!r.ok) continue;
      const data=await r.json();
      if(data?.status===1 && data.product){
        const p=data.product;
        const name=p.product_name||'Producto encontrado';
        const ingredients=p.ingredients_text_es||p.ingredients_text||p.ingredients_text_en||'';
        $('#productName').value=[p.brands,name].filter(Boolean).join(' · ');
        showProduct({name,brands:p.brands,image:p.image_front_small_url||p.image_front_url,code,source});
        if(ingredients){
          setProgress('Composición encontrada. Analizando…',78);
          $('#manualText').value=ingredients;
          runAnalysis(ingredients,{source:`Código · ${source}`,barcode:code});
          setProgress('Análisis completado',100); hideProgress();
        }else{
          hideProgress();
          alert('He encontrado el producto, pero esa base no tiene su composición. Haz una foto de los ingredientes y la analizaré.');
        }
        return;
      }
    }catch{}
  }
  hideProgress();
  alert('El código se ha leído correctamente, pero no encuentro la composición en las bases públicas. Usa “Foto de ingredientes”; el escáner sí ha funcionado.');
}

function showProduct(p){
  const box=$('#productBox');
  box.innerHTML=`<div class="productLine">${p.image?`<img class="productThumb" src="${escapeHTML(p.image)}" alt="">`:''}<div><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.brands||'')} · ${escapeHTML(p.code)} · ${escapeHTML(p.source)}</p></div></div>`;
  box.classList.add('show');
}

function runAnalysis(text,meta={}){
  const result=analyzeIngredients(text,state.filters);
  state.currentResult={...result, meta, productName:$('#productName').value.trim(), productType:$('#productType').value, createdAt:new Date().toISOString()};
  renderResult(state.currentResult);
  saveHistory(state.currentResult);
  safeVibrate();
}

function renderResult(r){
  $('#resultWrap').classList.add('show');
  $('#resultDate').textContent=new Date(r.createdAt||Date.now()).toLocaleString('es-ES',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
  const score=$('#scoreCard'); score.className=`scoreCard ${r.tone}`;
  score.innerHTML=`<div class="scoreRow"><div class="scoreBubble">${r.score}</div><div class="scoreText"><h2>${escapeHTML(r.grade)}</h2><p>${escapeHTML(r.summary)}</p></div></div><div class="scoreNote">${escapeHTML(SCORE_INFO.disclaimer)}</div>`;

  $('#categoryCard').innerHTML=`<h3>De dónde sale la puntuación</h3><p>Cada categoría tiene un límite para que muchos alérgenos, por ejemplo, no oculten una única señal de prioridad alta.</p>
    <div class="categoryBars">${r.categories.length?r.categories.map(c=>`<div class="categoryBar"><div><strong>${c.icon} ${escapeHTML(c.label)}</strong><br><span>${c.count} coincidencia${c.count!==1?'s':''}</span></div><b>−${c.deduction}</b></div>`).join(''):'<div class="empty">No hay categorías con coincidencias.</div>'}</div>`;

  $('#findingsCard').innerHTML=`<h3>Ingredientes a revisar</h3><p>${r.findings.length?`${r.findings.length} coincidencia${r.findings.length!==1?'s':''} encontrada${r.findings.length!==1?'s':''}.`:'No se han detectado coincidencias en las listas activas.'}</p>
    ${r.findings.length?r.findings.map(f=>`<article class="finding"><div class="findingHead"><div><h4>${escapeHTML(f.name)}</h4><div class="meta"><span class="chip">${escapeHTML(CATEGORY_META[f.category].label)}</span><span class="chip">Evidencia: ${escapeHTML(f.evidence)}</span></div></div><span class="badge ${f.severity}">${f.severity==='high'?'Prioridad alta':f.severity==='medium'?'Revisar':'Aviso'}</span></div><p>${escapeHTML(f.note)}</p><a href="${escapeHTML(f.source)}" target="_blank" rel="noopener">Ver fuente ↗</a></article>`).join(''):'<div class="empty">✓ Ninguna coincidencia con la base activa. Esto no demuestra ausencia total de sustancias de preocupación.</div>'}
    <details style="margin-top:12px"><summary style="cursor:pointer;font-weight:800">Ver texto analizado</summary><pre style="white-space:pre-wrap;word-break:break-word;font-size:.75rem;background:#f6f8f7;border-radius:14px;padding:11px">${escapeHTML(r.text)}</pre></details>`;
  $('#resultWrap').scrollIntoView({behavior:'smooth',block:'start'});
}

function saveHistory(r){
  const compact={
    score:r.score,grade:r.grade,tone:r.tone,createdAt:r.createdAt,
    productName:r.productName||'Producto sin nombre', productType:r.productType,
    findingCount:r.findings.length, source:r.meta?.source||''
  };
  state.history=[compact,...state.history].slice(0,30);
  saveJSON('endocheckHistory',state.history);
}

function renderHistory(){
  const list=$('#historyList');
  if(!state.history.length){ list.innerHTML='<div class="empty">Todavía no has analizado productos.</div>'; return; }
  list.innerHTML=state.history.map(h=>`<div class="historyItem"><div><strong>${escapeHTML(h.productName)}</strong><small>${new Date(h.createdAt).toLocaleString('es-ES')} · ${escapeHTML(h.source||'Análisis')}</small></div><div class="historyScore">${h.score}</div></div>`).join('');
}
$('#clearHistory').onclick=()=>{ if(confirm('¿Borrar todo el historial local?')){state.history=[];saveJSON('endocheckHistory',[]);renderHistory();} };

if('serviceWorker' in navigator && location.protocol!=='file:'){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}
