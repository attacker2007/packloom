(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const icons = {
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.7 2.7 0 1 1 4 2.3c-1.2.7-1.5 1.2-1.5 2.7m0 3h.01"/>',
    sliders:'<path d="M4 7h10m4 0h2M4 17h2m4 0h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    box:'<path d="m3 7 9-4 9 4v10l-9 4-9-4Z M3 7l9 4 9-4m-9 4v10"/>',
    plus:'<path d="M12 5v14M5 12h14"/>', move:'<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3m12-6 3 3-3 3"/>',
    spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>',
    undo:'<path d="M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12"/>',
    clear:'<path d="M4 8h16m-13 0 1 12h8l1-12M9 8V4h6v4"/>',
    bulb:'<path d="M9 18h6m-5 3h4M8 14a7 7 0 1 1 8 0c-1 .8-1.5 1.7-1.5 3h-5c0-1.3-.5-2.2-1.5-3Z"/>',
    upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
    download:'<path d="M12 4v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
    print:'<path d="M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7Z"/>',
    rotate:'<path d="M4 11a8 8 0 1 1 2 6M4 5v6h6"/>',
    back:'<path d="M10 5 3 12l7 7M3 12h18"/>'
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">'+(icons[name] || '')+'</svg>';
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  const palette = {
    books:['#d89562','#f4d4a4'], clothes:['#89a287','#dce5c4'],
    mug:['#d8aa64','#f7d998'], tech:['#849ba4','#cbdde0'],
    fragile:['#bb8990','#efd0c5'], other:['#a49b76','#e9dfb2']
  };
  const drawings = {
    books:'<rect x="15" y="19" width="68" height="58" rx="4"/><path d="M22 19v58m7-45h43m-43 8h31M22 69h61"/>',
    clothes:'<path d="m34 18 16 7 16-7 23 15-12 18-10-6v34H33V45l-10 6-12-18Z"/><path d="M34 18q16 23 32 0M35 67h30"/>',
    mug:'<path d="M23 31h48v35q0 12-12 12H35q-12 0-12-12Z M71 38h8q12 0 12 12T71 62"/><ellipse cx="47" cy="31" rx="24" ry="6"/>',
    tech:'<rect x="12" y="18" width="76" height="48" rx="5"/><path d="M19 25h62v34H19Z M12 66l-6 12h88l-6-12M37 71h26"/>',
    fragile:'<path d="M28 17h44l-4 26q-2 13-18 15-16-2-18-15ZM50 58v19m-15 4h30M34 32h34"/>',
    other:'<path d="m17 33 33-16 33 16v36L50 85 17 69Z M17 33l33 16 33-16M50 49v36M33 25l33 16v15"/>'
  };
  const art = type => drawings[type] || drawings.other;
  const escape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2);
  const seed = () => ({
    version:1, active:'box1', boxes:[{id:'box1',name:'Box 01',w:60,h:40}],
    items:[
      {id:'i1',name:'Books',type:'books',w:28,h:17,boxId:'box1',x:2,y:2,rot:false},
      {id:'i2',name:'Folded clothes',type:'clothes',w:25,h:17,boxId:'box1',x:33,y:2,rot:false},
      {id:'i3',name:'Mug',type:'mug',w:12,h:12,boxId:'box1',x:2,y:24,rot:false},
      {id:'i4',name:'Laptop',type:'tech',w:23,h:14,boxId:'box1',x:19,y:23,rot:false},
      {id:'i5',name:'Small vase',type:'fragile',w:10,h:10,boxId:null,x:0,y:0,rot:false},
      {id:'i6',name:'Notebook',type:'books',w:14,h:10,boxId:null,x:0,y:0,rot:false},
      {id:'i7',name:'T-shirt',type:'clothes',w:16,h:12,boxId:null,x:0,y:0,rot:false}
    ]
  });
  const key = 'packloom.plan.v1';
  const {dims,fits,findSpot} = PackloomPacking;
  const box = () => state.boxes.find(b => b.id === state.active);
  const inBox = () => state.items.filter(i => i.boxId === state.active);
  const item = id => state.items.find(i => i.id === id);
  function validPlan(p) {
    if (!p || p.version!==1 || !Array.isArray(p.boxes) || !p.boxes.length || p.boxes.length>50 || !Array.isArray(p.items) || p.items.length>300) return false;
    const dim = n => Number.isInteger(n) && n>=1 && n<=150;
    const name = s => typeof s==='string' && s.length>0 && s.length<=60;
    const id = s => typeof s==='string' && /^[a-zA-Z0-9_-]{1,80}$/.test(s);
    if (!p.boxes.every(b=>b && id(b.id) && name(b.name) && dim(b.w) && dim(b.h) && b.w>=5 && b.h>=5) || new Set(p.boxes.map(b=>b.id)).size!==p.boxes.length || !p.boxes.some(b=>b.id===p.active)) return false;
    if (!p.items.every(i=>i && id(i.id) && name(i.name) && Object.hasOwn(palette,i.type) && dim(i.w) && dim(i.h) && typeof i.rot==='boolean' && Number.isInteger(i.x) && Number.isInteger(i.y) && (i.boxId===null || p.boxes.some(b=>b.id===i.boxId))) || new Set(p.items.map(i=>i.id)).size!==p.items.length) return false;
    return p.boxes.every(b=>{const list=p.items.filter(i=>i.boxId===b.id);return list.every(i=>fits(i,b,list));});
  }
  let state=seed(), selected=null, history=[], drag=null, toastTimer, modalAction=null;
  try {const saved=JSON.parse(localStorage.getItem(key)); if(validPlan(saved)) state=saved;} catch {}
  const clone = x => JSON.parse(JSON.stringify(x));
  function notify(message) {
    $('toast').textContent=message; $('toast').classList.add('show');
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2800);
  }
  function save() {
    try {localStorage.setItem(key,JSON.stringify(state)); $('save-status').textContent='Saved locally';}
    catch {$('save-status').textContent='Storage unavailable';}
  }
  function remember() {history.push(clone(state)); if(history.length>30) history.shift();}
  function commit() {save(); render();}
  function renderCanvas(preview=null) {
    const b=box(), svg=$('packing-canvas'), list=inBox();
    svg.setAttribute('viewBox',`-3 -3 ${b.w+6} ${b.h+6}`);
    svg.innerHTML=`<defs><pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M5 0H0V5" fill="none" stroke="#b9a47e" stroke-width=".18"/></pattern></defs>
      <rect x=".5" y="1" width="${b.w}" height="${b.h}" rx="1.4" fill="#a98d64" opacity=".5"/>
      <rect x="0" y="0" width="${b.w}" height="${b.h}" rx="1.4" fill="#eedbb6" stroke="#8d7653" stroke-width=".7"/>
      <rect x="1" y="1" width="${b.w-2}" height="${b.h-2}" rx=".7" fill="url(#grid)" stroke="#b8a27d" stroke-width=".3"/>
      `+list.map(original=>{
        const i=preview && preview.id===original.id ? preview : original;
        const [w,h]=dims(i), [edge,fill]=palette[i.type];
        const invalid=preview && preview.id===i.id && !fits(i,b,list);
        const artSize=Math.min(w*.65,h*.72);
        const labelSize=Math.min(2.1,w/Math.max(i.name.length*.56,1));
        return `<g class="piece" data-id="${i.id}" tabindex="0" role="button" aria-label="${escape(i.name)}, ${w} by ${h} centimeters. Select to edit." transform="translate(${i.x} ${i.y})">
          <rect x=".35" y=".65" width="${w-.3}" height="${h-.3}" rx=".9" fill="#766345" opacity=".24"/>
          <rect class="piece-edge" x=".15" y=".15" width="${w-.3}" height="${h-.3}" rx=".9" fill="${fill}" stroke="${invalid?'#b73524':selected===i.id?'#254b40':edge}" stroke-width="${invalid||selected===i.id?'.9':'.45'}"/>
          <svg x="${(w-artSize)/2}" y=".5" width="${artSize}" height="${artSize}" viewBox="0 0 100 100" fill="${edge}" stroke="#594f3c" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">${art(i.type)}</svg>
          <text x="${w/2}" y="${h-1.1}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700" font-size="${labelSize}" fill="#443e30">${escape(i.name)}</text></g>`;
      }).join('');
  }
  function render() {
    const b=box(), placed=inBox(), tray=state.items.filter(i=>i.boxId===null);
    $('box-select').innerHTML=state.boxes.map(x=>`<option value="${x.id}" ${x.id===b.id?'selected':''}>${escape(x.name)}</option>`).join('');
    $('dimension-label').textContent=`${b.w} × ${b.h} cm`;
    const used=placed.reduce((n,i)=>n+i.w*i.h,0), total=b.w*b.h, percent=Math.round(100*used/total);
    $('coverage').textContent=percent+'%'; $('placed-count').textContent=placed.length;
    $('free-area').textContent=(total-used).toLocaleString()+' cm²'; $('meter-fill').style.width=percent+'%';
    $('tray-count').textContent=tray.length;
    $('tray').innerHTML=tray.length ? tray.map(i=>`<div class="tray-item"><div class="swatch" style="background:${palette[i.type][1]}"><svg viewBox="0 0 100 100" fill="${palette[i.type][0]}" stroke="#594f3c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${art(i.type)}</svg></div><div class="item-info"><button class="item-name" data-edit="${i.id}" title="Edit item">${escape(i.name)}</button><small>${i.w} × ${i.h} cm</small></div><button data-add="${i.id}" aria-label="Place ${escape(i.name)} in box" title="Place in box">${icon('plus')}</button></div>`).join('') : '<p class="subtle">Tray is empty. Add a custom item to continue.</p>';
    const s=item(selected);
    $('selection-tools').hidden=!(s && s.boxId===b.id);
    if(s && s.boxId===b.id) $('selection-tools').innerHTML=`<strong>${escape(s.name)}</strong><button class="outline" data-action="rotate">${icon('rotate')} Rotate</button><button class="outline" data-action="edit">Edit</button><button class="outline" data-action="remove">${icon('back')} To tray</button><button class="quiet" data-action="deselect">Done</button>`;
    $('undo').disabled=!history.length; $('clear-box').disabled=!placed.length;
    renderCanvas();
  }
  function place(id) {
    const i=item(id); if(!i || i.boxId!==null) return;
    const spot=findSpot(i,box(),inBox());
    if(!spot) {notify('This item does not fit in the current box.');return;}
    remember(); Object.assign(i,spot,{boxId:state.active}); selected=id; commit(); notify(i.name+' placed.');
  }
  function rotateSelected() {
    const i=item(selected); if(!i || i.boxId!==state.active) return;
    const candidate={...i,rot:!i.rot};
    if(!fits(candidate,box(),inBox())) {notify('Not enough room to rotate here.');return;}
    remember(); i.rot=!i.rot; commit();
  }
  function removeSelected() {
    const i=item(selected); if(!i || i.boxId!==state.active) return;
    remember(); i.boxId=null; i.x=0; i.y=0; selected=null; commit(); notify('Returned to tray.');
  }
  $('tray').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b) place(b.dataset.add);});
  $('selection-tools').addEventListener('click',e=>{
    const a=e.target.closest('[data-action]')?.dataset.action;
    if(a==='rotate') rotateSelected(); if(a==='remove') removeSelected(); if(a==='deselect'){selected=null;render();}
  });
  const canvas=$('packing-canvas');
  function point(e) {const p=canvas.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(canvas.getScreenCTM().inverse());}
  canvas.addEventListener('pointerdown',e=>{
    const g=e.target.closest('[data-id]'); if(!g || e.button!==0) return;
    e.preventDefault(); const i=item(g.dataset.id), p=point(e); selected=i.id;
    drag={id:i.id,pointer:e.pointerId,dx:p.x-i.x,dy:p.y-i.y,original:clone(i),preview:clone(i)};
    canvas.setPointerCapture(e.pointerId); render();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag || drag.pointer!==e.pointerId) return;
    const p=point(e), [w,h]=dims(drag.original), b=box();
    drag.preview={...drag.original,x:Math.max(0,Math.min(b.w-w,Math.round(p.x-drag.dx))),y:Math.max(0,Math.min(b.h-h,Math.round(p.y-drag.dy)))};
    renderCanvas(drag.preview);
  });
  function finishDrag(e,cancel=false) {
    if(!drag || drag.pointer!==e.pointerId) return;
    const d=drag; drag=null;
    if(!cancel && fits(d.preview,box(),inBox()) && (d.preview.x!==d.original.x || d.preview.y!==d.original.y)) {
      remember(); Object.assign(item(d.id),d.preview); commit();
    } else {render(); if(!cancel && !fits(d.preview,box(),inBox())) notify('Items cannot overlap. Position restored.');}
  }
  canvas.addEventListener('pointerup',e=>finishDrag(e));
  canvas.addEventListener('pointercancel',e=>finishDrag(e,true));
  canvas.addEventListener('lostpointercapture',e=>finishDrag(e,true));
  canvas.addEventListener('keydown',e=>{
    const g=e.target.closest('[data-id]'); if(!g) return;
    const i=item(g.dataset.id); selected=i.id;
    if(e.key==='Enter' || e.key===' ') {e.preventDefault();render();canvas.querySelector(`[data-id="${i.id}"]`)?.focus();return;}
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(delta) {e.preventDefault();const n={...i,x:i.x+delta[0],y:i.y+delta[1]};if(fits(n,box(),inBox())){remember();Object.assign(i,n);commit();canvas.querySelector(`[data-id="${i.id}"]`)?.focus();}}
  });
  $('box-select').addEventListener('change',e=>{state.active=e.target.value;selected=null;commit();});
  $('undo').onclick=()=>{if(!history.length)return;state=history.pop();selected=null;commit();notify('Last change undone.');};
  $('auto-pack').onclick=()=>{
    const candidates=state.items.filter(i=>i.boxId===state.active || i.boxId===null).sort((a,b)=>b.w*b.h-a.w*a.h);
    if(!candidates.length){notify('Add items to the tray first.');return;}
    const placed=[]; const updates=[];
    for(const i of candidates){const spot=findSpot(i,box(),placed);if(spot){spot.boxId=state.active;placed.push(spot);updates.push(spot);}else updates.push({...i,boxId:null,x:0,y:0});}
    remember(); updates.forEach(u=>Object.assign(item(u.id),u)); selected=null;commit();
    notify(`Arranged ${placed.length} of ${candidates.length} items.`);
  };
  const modal=$('modal'), form=$('modal-form');
  function dialog(title,content,submitLabel,action,extra='') {
    $('modal-content').innerHTML=`<h2 id="dialog-title">${escape(title)}</h2>`+content+'<div class="error" id="form-error" role="alert"></div>';
    modal.setAttribute('aria-labelledby','dialog-title');
    $('modal-actions').innerHTML=extra+`<button type="button" class="outline" id="cancel-modal">${submitLabel?'Cancel':'Close'}</button>`+(submitLabel?`<button class="primary" type="submit">${escape(submitLabel)}</button>`:'');
    modalAction=action;
    $('cancel-modal').onclick=()=>modal.close();
    if(!modal.open) modal.showModal();
  }
  form.addEventListener('submit',e=>{
    e.preventDefault(); if(!modalAction) return;
    const error=modalAction(new FormData(form));
    if(typeof error==='string') $('form-error').textContent=error;
    else modal.close();
  });
  modal.addEventListener('close',()=>{modalAction=null;});
  const dimensionFields=(w,h,min=1)=>`<div class="fields"><div><label for="field-w">Width (cm)</label><input id="field-w" name="w" type="number" min="${min}" max="150" step="1" value="${w}" required></div><div><label for="field-h">Depth (cm)</label><input id="field-h" name="h" type="number" min="${min}" max="150" step="1" value="${h}" required></div></div>`;
  const nameField=(name,label)=>`<label for="field-name">${label}</label><input id="field-name" name="name" maxlength="60" value="${escape(name)}" required>`;
  function values(data,min=1) {
    const name=String(data.get('name')).trim(), w=Number(data.get('w')), h=Number(data.get('h'));
    if(!name || !Number.isInteger(w) || !Number.isInteger(h) || w<min || h<min || w>150 || h>150) return null;
    return {name,w,h};
  }
  $('box-settings').onclick=()=>{
    const b=box();
    dialog('Box size','<p>Enter the usable inside dimensions of your box.</p>'+nameField(b.name,'Box name')+dimensionFields(b.w,b.h,5),'Save box',data=>{
      const v=values(data,5); if(!v)return 'Enter a name and dimensions from 5 to 150 cm.';
      if(!inBox().every(i=>fits(i,{...b,...v},inBox())))return 'Some items would fall outside the new box. Move them first.';
      remember();Object.assign(b,v);commit();notify('Box updated.');
    });
  };
  $('new-box').onclick=()=>{
    if(state.boxes.length>=50){notify('This plan has reached the 50 box limit.');return;}
    const name='Box '+String(state.boxes.length+1).padStart(2,'0');
    dialog('New box',nameField(name,'Box name')+dimensionFields(60,40,5),'Create box',data=>{
      const v=values(data,5);if(!v)return 'Enter a name and valid dimensions.';
      remember();const b={id:uid(),...v};state.boxes.push(b);state.active=b.id;selected=null;commit();notify('New box created.');
    });
  };
  function itemDialog(id=null) {
    const i=id?item(id):null, type=i?.type||'other';
    const types=Object.keys(palette).map(t=>`<option value="${t}" ${t===type?'selected':''}>${t[0].toUpperCase()+t.slice(1)}</option>`).join('');
    dialog(i?'Edit item':'Add custom item',nameField(i?.name||'','Item name')+dimensionFields(i?.w||20,i?.h||12)+`<label for="field-type">Illustration</label><select name="type" id="field-type">${types}</select>`,i?'Save item':'Add to tray',data=>{
      const v=values(data);if(!v)return 'Enter a name and valid dimensions.';
      v.type=String(data.get('type'));if(!Object.hasOwn(palette,v.type))return 'Choose an illustration.';
      if(i && i.boxId!==null) {
        const b=state.boxes.find(b=>b.id===i.boxId);
        if(!fits({...i,...v},b,state.items.filter(x=>x.boxId===i.boxId)))return 'The resized item would overlap or extend outside its box.';
      }
      remember();
      if(i) Object.assign(i,v); else {
        if(state.items.length>=300){history.pop();return 'This plan has reached the 300 item limit.';}
        state.items.push({id:uid(),...v,boxId:null,x:0,y:0,rot:false});
      }
      commit();notify(i?'Item updated.':'Item added to tray.');
    },i?'<button type="button" class="quiet danger" id="delete-item">Delete</button>':'');
    if(i) $('delete-item').onclick=()=>dialog('Delete item?',`<p>Remove ${escape(i.name)} from this plan?</p>`,'Delete item',()=>{
      remember();state.items=state.items.filter(x=>x.id!==i.id);selected=null;commit();notify('Item deleted.');
    });
  }
  $('add-item').onclick=()=>itemDialog();
  $('tray').addEventListener('click',e=>{const b=e.target.closest('[data-edit]');if(b)itemDialog(b.dataset.edit);});
  $('selection-tools').addEventListener('click',e=>{if(e.target.closest('[data-action="edit"]'))itemDialog(selected);});
  $('clear-box').onclick=()=>dialog('Empty this box?',`<p>Move all items in ${escape(box().name)} back to the tray?</p>`,'Empty box',()=>{
    remember();inBox().forEach(i=>Object.assign(i,{boxId:null,x:0,y:0}));selected=null;commit();notify('Box emptied.');
  });
  $('guide-btn').onclick=()=>dialog('How Packloom works',`<p>Plan the floor of a box using real measurements.</p><ol class="guide-list"><li>Set the inside size with <strong>Box size</strong>.</li><li>Add your belongings to the tray and place them with the plus button.</li><li>Drag pieces to move them. Select a piece to rotate, edit, or return it to the tray.</li><li>Use <strong>Auto arrange</strong> to try a layout for this box and the tray.</li><li>Create more boxes as needed. Export a JSON backup to share or restore your plan.</li></ol><p>Use Tab to focus a piece and arrow keys to move it. This is a 2D floor plan. Allow extra room for padding and height.</p>`,'',null);
  $('export-btn').onclick=()=>{
    const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob), a=document.createElement('a');a.href=url;a.download='packloom-plan.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Plan exported.');
  };
  $('import-btn').onclick=()=>$('import-file').click();
  $('import-file').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;
    try {
      if(file.size>500000)throw Error('size');
      const p=JSON.parse(await file.text());if(!validPlan(p))throw Error('invalid');
      dialog('Import plan?',`<p>This will replace the current plan with ${p.boxes.length} box(es) and ${p.items.length} item(s). You can undo this change.</p>`,'Import plan',()=>{
        remember();state=p;selected=null;commit();notify('Plan imported.');
      });
    } catch {notify('Could not read a valid Packloom plan.');}
  };
  $('print-btn').onclick=()=>window.print();
  save();render();
})();
