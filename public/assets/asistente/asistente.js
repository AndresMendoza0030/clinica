(()=>{
// La voz solo puede rellenar la pregunta visible. El chat conserva el envío
// manual y no recibe ni guarda audio o transcripciones parciales.
function questionDictation(dialog,form,ask,send,fold,enabled) {
  const element=id=>dialog.querySelector('#'+id);
  const mic=element('av-mic'), panel=element('av-voice'), note=element('av-note');
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!enabled||!mic||!panel||!Recognition||!window.isSecureContext)return;
  const start=element('av-voice-start'), cancel=element('av-voice-cancel'), message=element('av-voice-note');
  const original=note.textContent;
  const privacy='El servicio de voz de su navegador puede procesar el audio en línea. Evite datos personales o médicos. Revise su pregunta antes de enviarla.';
  element('av-privacy').textContent+=' '+privacy;
  note.setAttribute('role','status');
  let current=null;
  const eligible=()=>dialog.open&&!document.hidden&&ask.isConnected&&ask.form===form&&
    ask.tagName==='TEXTAREA'&&!ask.disabled&&!ask.readOnly&&!ask.closest('[hidden],[inert]')&&
    !/^\/portal-pacientes(?:\.html)?\/?$/i.test(location.pathname);
  const sensitive=value=>/(?:\b(?:dui|expediente|contrase[nñ]a|clave|pin|mi nombre es|me llamo|mi (?:diagn[oó]stico|correo|tel[eé]fono|direcci[oó]n|resultado) es)\b|@|(?:\d[\s.-]*){8})/iu.test(value);
  function end(text=''){
    const session=current;
    current=null;
    if(session){
      clearTimeout(session.timer);
      const rec=session.rec;
      rec.onresult=rec.onend=rec.onstart=rec.onerror=null;
      try{rec.abort()}catch{}
    }
    if(!panel.hidden)send.disabled=false;
    panel.hidden=true;
    mic.setAttribute('aria-expanded','false');
    mic.title='Dictar pregunta';
    mic.setAttribute('aria-label',mic.title);
    note.textContent=text||original;
  }
  function finish(session){
    if(session!==current)return;
    if(!eligible()||ask.value!==session.before)return end();
    if(!session.phrase)return end('No se detectó voz. Intente de nuevo o escriba su pregunta.');
    const next=[session.before.trimEnd(),session.phrase].filter(Boolean).join(' ');
    if(next.length>ask.maxLength)return end('La pregunta supera los 400 caracteres. Dicte una frase más corta.');
    if(sensitive(next))return end('Por privacidad, repita la pregunta sin datos personales o médicos.');
    end('Revise el texto y pulse Enviar cuando esté listo.');
    ask.value=next;
    ask.dispatchEvent(new Event('input',{bubbles:true}));
    ask.scrollTop=ask.scrollHeight;
    ask.focus({preventScroll:true});
  }
  function listen(){
    if(panel.hidden||current||!eligible())return;
    const unavailable='No se pudo dictar. Escriba o use el micrófono del teclado.';
    try{
      const rec=new Recognition();
      const session=current={rec,before:ask.value,phrase:''};
      rec.lang='es-SV';
      rec.continuous=false;
      rec.interimResults=false;
      rec.onstart=()=>{
        if(current===session&&!session.stopping)message.textContent='Escuchando… Dicte su pregunta sin datos personales o médicos.';
      };
      rec.onresult=event=>{
        if(current!==session)return;
        // Cada evento contiene el resultado acumulado, incluso frases previas.
        const final=Array.from(event.results).filter(r=>r.isFinal).map(r=>r[0]?.transcript).join(' ')
          .normalize('NFC').replace(/[\p{Cc}\p{Cf}\s]+/gu,' ').trim();
        if(final)session.phrase=final;
      };
      rec.onend=()=>finish(session);
      rec.onerror=event=>{
        if(current!==session)return;
        const errors={
          'not-allowed':'El micrófono no tiene permiso. Puede escribir su pregunta.',
          'no-speech':'No se detectó voz. Intente de nuevo o escriba su pregunta.',
          network:'Se perdió la conexión de voz. Puede escribir su pregunta.'
        };
        end(errors[event.error]||unavailable);
      };
      session.timer=setTimeout(()=>{if(current===session)end('El dictado terminó por tiempo. Intente una pregunta breve.')},45000);
      start.textContent='Detener';
      message.textContent='Activando el micrófono…';
      rec.start();
    }catch{end(unavailable)}
  }
  mic.hidden=false;
  mic.onclick=()=>{
    if(!panel.hidden)return end();
    if(!eligible()||send.disabled)return;
    if(sensitive(ask.value)){note.textContent='Quite los datos personales antes de dictar.';return}
    fold();
    note.textContent=original;
    message.textContent=privacy;
    panel.hidden=false;
    send.disabled=true;
    mic.setAttribute('aria-expanded','true');
    mic.title='Cancelar dictado';
    mic.setAttribute('aria-label',mic.title);
    start.disabled=false;
    start.textContent='Empezar a dictar';
    start.focus({preventScroll:true});
  };
  start.onclick=()=>{
    if(!current)return listen();
    if(current.stopping)return;
    const session=current;
    session.stopping=true;
    start.disabled=true;
    message.textContent='Terminando…';
    clearTimeout(session.timer);
    session.timer=setTimeout(()=>finish(session),5000);
    try{session.rec.stop()}catch{end('Dicte de nuevo su pregunta.')}
  };
  cancel.onclick=()=>{end('Dictado cancelado.');mic.focus({preventScroll:true})};
  dialog.addEventListener('keydown',e=>{
    if(!panel.hidden&&e.key==='Escape'){e.preventDefault();cancel.click()}
  });
  dialog.addEventListener('cancel',e=>{
    if(!panel.hidden){e.preventDefault();cancel.click()}
  });
  ask.addEventListener('input',()=>{if(!panel.hidden)end('Se conservó lo que escribió.')});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)end()});
  window.addEventListener('pagehide',()=>end());
  return {reset:end,blocked:()=>!panel.hidden,busy:value=>{mic.disabled=value;note.textContent=original}};
}
function setupAssistant(preview) {
  const byId = k => document.getElementById(k);
  const launch = byId('virtual'), dialog = byId('assistant');
  if (!launch || !dialog) return;
  const form = byId('av-form'), ask = byId('ask'), send = byId('av-send');
  const welcome = byId('av-intro'), log = byId('av-log'), status = byId('av-status'), scroll = byId('av-scroll');
  const clear = byId('av-clear'), quick = byId('av-quick'), info = byId('av-info');
  const base = 'https://www.clinicadrmendoza.com';
  const inDemo = !!preview;
  const enabled = inDemo || dialog.dataset.available === 'true';
  const contexts = ['estudio','sede','preparacion'];
  const sheetContext = /^fichas:[0-9a-z.,_-]{1,520}$/;
  const sheetPath = /^\/(?:estudios-(?:rm|tac|rayosx|us|mamografia|especiales)|laboratorio-(?:quimica|hematologia|inmunologia|coprologia|bacteriologia|uroanalisis|pruebas-especiales|perfiles))\.html$/;
  let active, followUp;
  const clinicLink = {label:'Sedes y horarios', href:'/#sedes'};
  const offline = {text:'Por ahora no puedo conectarme. Intente de nuevo en unos minutos o consulte con nuestro equipo.',links:[clinicLink]};
  const linkFor = href => {
    if (typeof href !== 'string') return;
    if (inDemo && /^#\/(estudios|laboratorio)(-[a-z-]+)?\.html\?ficha=\d+$/.test(href)) return href;
    let u;
    try { u = new URL(href,base); } catch { return; }
    if (u.username || u.password || u.search) return;
    if (u.origin === 'https://wa.me' && /^\/503(78205613|78195960|78448608)$/.test(u.pathname) && !u.hash) return u.href;
    if (u.origin !== base && u.origin !== 'https://clinicadrmendoza.com') return;
    if (u.pathname === '/' && /^#(sedes|sede-(matriz|farid|advanced))$/.test(u.hash)) return (inDemo?'':'/')+u.hash;
    if (u.hash) {
      if (sheetPath.test(u.pathname) && /^#ficha-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(u.hash)) return (inDemo?'#':'')+u.pathname+u.hash;
      return;
    }
    if (/^\/(estudios|laboratorio)(-[a-z-]+)?\.html$/.test(u.pathname)) return (inDemo?'#':'')+u.pathname;
  };
  const state = (toggle,open) => {
    toggle.setAttribute('aria-expanded', String(open));
    byId(toggle.getAttribute('aria-controls')).hidden = !open;
  };
  const fold = () => {state(quick,false);state(info,false)};
  for (const item of [quick,info]) item.onclick = () => {
    const show = item.getAttribute('aria-expanded') === 'false';
    fold(); state(item,show);
    if (show && item === quick) byId('av-shortcuts').querySelector('a')?.focus({preventScroll:true});
    if (!show && log.childElementCount) scroll.scrollTop = scroll.scrollHeight;
  };
  byId('av-mode').textContent = inDemo ? 'Vista previa local' : enabled ? 'Clínica Dr. Mendoza' : 'Chat no disponible';
  byId('av-privacy').textContent = (inDemo ? 'Esta vista previa responde con información guardada de la clínica. Sus mensajes permanecen en este dispositivo.' : 'La clínica puede enviar su pregunta a OpenAI para identificar el tema y seleccionar una respuesta verificada.') + ' La conversación se borra al cerrar. Esta orientación no sustituye una consulta médica.';
  byId('av-note').textContent = inDemo ? 'Evite compartir datos personales o médicos.' : 'Podemos usar OpenAI. Evite enviar datos personales.';
  const voice=questionDictation(dialog,form,ask,send,fold,enabled&&!inDemo);
  for (const link of byId('av-shortcuts').querySelectorAll('a')) link.setAttribute('href',linkFor(link.getAttribute('href')));
  const fit = () => {ask.style.height='auto';ask.style.height=Math.min(102,ask.scrollHeight)+'px'};
  function makeLink(link) {
    if (typeof link?.label !== 'string' || !link.label.trim()) return;
    const href=linkFor(link.href);
    if (!href) return;
    const a=document.createElement('a');
    a.href=href; a.textContent=link.label;
    const sheet=href.includes('#ficha-');
    if (sheet || href.startsWith('https://')) {
      a.target='_blank';a.rel='noopener noreferrer';
    }
    if (sheet) {
      a.title='Abrir ficha en una pestaña nueva';
      a.setAttribute('aria-label',link.label+'. '+a.title);
    }
    return a;
  }
  function add(text, user, {links,cards,intro}={}) {
    const item=document.createElement('div');
    item.className = user?'av-line av-me':'av-line';
    item.setAttribute('aria-label',user?'Usted':'Asistente virtual');
    const p = document.createElement('p'); p.textContent=text;
    item.append(p);
    const used = new Set();
    if (!user && Array.isArray(cards) && typeof intro==='string') {
      for (const card of cards) {
        const link=makeLink(card);
        if (!link?.hash.includes('#ficha-') || typeof card.detail!=='string') continue;
        // Dos variantes pueden compartir ficha. Conservar las dos descripciones.
        used.add(link.href);
        const sheet=document.createElement('div');
        sheet.className='av-sheet';
        sheet.append(link);
        if (card.detail.trim()) {
          const detail=document.createElement('p');
          detail.textContent=card.detail;
          sheet.append(detail);
        }
        item.append(sheet);
      }
      if (used.size) {
        item.classList.add('av-sheets');
        p.textContent=intro;
      }
    }
    for (const link of Array.isArray(links) ? links : []) {
      const a=makeLink(link);
      if (!a || used.has(a.href)) continue;
      used.add(a.href);
      item.append(a);
    }
    welcome.hidden=true; clear.hidden=false; log.append(item);
    while (log.childElementCount>8) log.firstElementChild.remove();
    scroll.scrollTop=scroll.scrollHeight;
    if (!user && item.offsetHeight>scroll.clientHeight-8) scroll.scrollTop+=item.getBoundingClientRect().top-scroll.getBoundingClientRect().top-8;
  }
  const reset = () => {
    voice?.reset();
    voice?.busy(false);
    const last=active;active=null;last?.abort();followUp=null;
    ask.value='';fold();log.replaceChildren();welcome.hidden=false;clear.hidden=true;
    send.disabled=false;status.textContent='';ask.style.height='';scroll.scrollTop=0;
    if(!enabled){byId('av-compose').hidden=true;welcome.querySelector('h2').textContent='El chat no está disponible en este momento.';state(quick,true)}
  };
  const focusInput=()=>{if(enabled)ask.focus({preventScroll:true})};
  const fitScreen=()=>{
    if(!dialog.open)return;
    const vv=window.visualViewport;
    if(!vv || vv.scale!==1 || vv.height>=innerHeight-90) {
      dialog.style.removeProperty('height');dialog.style.removeProperty('bottom');dialog.classList.remove('av-keyboard');return;
    }
    dialog.style.height=Math.min(556,vv.height-16)+'px';
    dialog.style.bottom=Math.max(8,innerHeight-vv.offsetTop-vv.height+8)+'px';
    dialog.classList.add('av-keyboard');
    scroll.scrollTop=scroll.scrollHeight;
  };
  window.visualViewport?.addEventListener('resize',fitScreen);
  window.visualViewport?.addEventListener('scroll',fitScreen);
  launch.onclick=()=>{
    if(dialog.open)return;
    reset();dialog.showModal();fitScreen();
    if(enabled){fit();if(!matchMedia('(pointer:coarse)').matches)focusInput()}
  };
  byId('dismiss').onclick=()=>dialog.close();
  clear.onclick=()=>{reset();focusInput()};
  dialog.addEventListener('close',()=>{if(!dialog.open)reset()});
  dialog.addEventListener('cancel',e=>{
    if ([quick,info].some(b=>b.getAttribute('aria-expanded')==='true')){e.preventDefault();fold();focusInput()}
  });
  dialog.addEventListener('click',event=>{
    if(event.target===dialog){
      const r=dialog.getBoundingClientRect();
      if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close();
    }
    const link=event.target.closest('a');
    if(link && !link.target && !event.ctrlKey && !event.metaKey && !event.shiftKey)dialog.close();
  });
  ask.addEventListener('input',fit);
  ask.addEventListener('focus',fold);
  ask.addEventListener('keydown',e=>{
    if(e.key==='Enter' && !e.shiftKey && !e.isComposing){e.preventDefault();form.requestSubmit()}
  });
  form.onsubmit=async e=>{
    e.preventDefault();
    if (!enabled || active || !dialog.open || voice?.blocked()) return;
    voice?.busy(true);
    const message=ask.value.normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu,' ').trim();
    if(!message || message.length>400){voice?.busy(false);focusInput();return}
    const payload={message};
    if(followUp && Date.now()<followUp.expires)payload.context=followUp.id;
    followUp=null;
    const task=new AbortController();
    active=task;send.disabled=true;ask.value='';fit();fold();
    status.textContent='Consultando…';add(message,true);focusInput();
    const timer=setTimeout(()=>task.abort(),12000);
    try {
      let data;
      if(inDemo) data=preview(message,payload.context);
      else {
        const response=await fetch('/api/luna-pacientes',{method:'POST',mode:'same-origin',redirect:'error',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:task.signal});
        if(!response.ok && response.status!==429)throw new Error('Servicio no disponible');
        data=await response.json();
        if (!response.ok) data={text:'Hemos alcanzado el límite temporal de consultas. Inténtelo de nuevo más tarde.',links:[clinicLink]};
      }
      if (active!==task || !dialog.open) return;
      if (typeof data?.text!=='string' || !data.text.trim()) throw new Error('Respuesta vacía');
      if(contexts.includes(data.context) || (typeof data.context==='string' && sheetContext.test(data.context))) {
        followUp={id:data.context,expires:Date.now()+300000};
      }
      status.textContent='';
      add(data.text,false,data);
    } catch {
      if(active===task && dialog.open){status.textContent='';add(offline.text,false,offline)}
    } finally {
      clearTimeout(timer);
      if(active===task){active=null;send.disabled=false;voice?.busy(false);status.textContent=''}
    }
  };
  function place() {
    const hero=document.getElementById('inicio');
    const mobile=innerWidth<=760;
    const box=hero?.getBoundingClientRect();
    const atStart=box?.height>0 && scrollY<35;
    let compact=!atStart;
    let shift='',size='',top='';
    if(mobile && atStart){
      const area=hero.querySelector('.hc-carousel')?.getBoundingClientRect();
      const caption=hero.querySelector('.hc-caption')?.getBoundingClientRect();
      if(area && caption){
        const bottom=Math.min(innerHeight-14,caption.top-11);
        const free=bottom-area.top-7;
        if(free>=107) {
          shift=Math.ceil(innerHeight-bottom)+'px';size=Math.floor(Math.min(119,free-23))+'px';
        } else if(free>=79) {
          compact=true;shift=Math.ceil(innerHeight-bottom)+'px';size=Math.floor(Math.min(102,free-4))+'px';
        } else {
          compact=true;
          const edge=hero.querySelector('.th-location')?.getBoundingClientRect().right || 250;
          size=Math.min(62,Math.max(44,innerWidth-edge-11))+'px';top=(box.top+6)+'px';
        }
      }else compact=true;
    }
    if (!mobile && atStart) {
      const arrow=hero.querySelector('[data-hc-next]')?.getBoundingClientRect();
      const label=hero.querySelector('.hc-caption')?.getBoundingClientRect();
      if(arrow && arrow.right>innerWidth-195 && arrow.top<innerHeight && arrow.bottom>innerHeight-205) {
        shift=(innerHeight-(label?.top || arrow.top)+12)+'px';
      }
    }
    launch.classList.toggle('av-compact',compact);
    launch.classList.toggle('av-corner',!!top);
    launch.style.bottom=shift;launch.style.top=top;
    if(top)launch.style.bottom='auto';
    if(size)launch.style.setProperty('--av-mascot',size);else launch.style.removeProperty('--av-mascot');
  }
  let frame;
  function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(place)}
  addEventListener('resize',schedule);addEventListener('scroll',schedule,{passive:true});
  addEventListener('hashchange',schedule);addEventListener('load',schedule);
  if (window.ResizeObserver && byId('inicio'))new ResizeObserver(schedule).observe(byId('inicio'));
  document.fonts?.ready.then(schedule);place();
}

setupAssistant();
})();
