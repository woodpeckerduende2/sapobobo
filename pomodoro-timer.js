/* Contador do Pomodoro com controles; não lê conteúdo das páginas. */
(()=>{
 if(globalThis.__sapoboboTimerLoaded)return;globalThis.__sapoboboTimerLoaded=true;
 let host=null,label=null,clock=null,status=null,pause=null,stop=null,error=null,interval=null,state=null,busy=false,dismissedKey=null;
 const names={focus:'Foco',short:'Pausa curta',long:'Pausa longa'};
 function remove(){host?.remove();host=null;if(interval){clearInterval(interval);interval=null;}}
 async function request(msg){const result=await chrome.runtime.sendMessage(msg);if(!result?.ok)throw Error(result?.error||'Abra o painel da extensão para tentar novamente.');return result.value;}
 async function act(msg){if(busy)return;busy=true;if(pause)pause.disabled=true;if(stop)stop.disabled=true;try{await request(msg);await refresh();}catch(e){if(error)error.textContent=e.message;}finally{busy=false;if(pause)pause.disabled=false;if(stop)stop.disabled=false;}}
 function button(text,title,onClick){const el=document.createElement('button');el.type='button';el.textContent=text;el.title=title;el.onclick=onClick;return el;}
 function timerKey(){const s=state?.settings,p=state?.pomodoro;return JSON.stringify([s?.mode,s?.enabled,p?.phase,p?.completed,p?.waiting,p?.stopped,p?.due,p?.remainingMs]);}
 function paint(){
  const s=state?.settings,p=state?.pomodoro;
  if(dismissedKey!==null&&dismissedKey!==timerKey())dismissedKey=null;
  if(dismissedKey!==null){remove();return;}
  if(s?.mode!=='pomodoro'||s.showTimer===false||!p||p.stopped){remove();return;}
  if(!host){
   host=document.createElement('div');host.style.cssText='all:initial!important;position:fixed!important;width:auto!important;height:auto!important;z-index:2147483646!important;display:block!important;pointer-events:auto!important;';
   const root=host.attachShadow({mode:'closed'}),style=document.createElement('style');
   style.textContent=':host{color-scheme:light}*{box-sizing:border-box}.timer{position:relative;width:184px;max-width:calc(100vw - 24px);padding:10px 11px;border:1px solid #b5b79d;border-radius:12px;background:#fff7e6;color:#423d32;box-shadow:0 3px 14px #0002;font:11px/1.35 system-ui,sans-serif}.row{margin-right:20px;display:flex;align-items:center;justify-content:space-between;gap:8px}.label{font-weight:600}.clock{font:600 18px/1.2 ui-monospace,monospace;font-variant-numeric:tabular-nums}.status{color:#686352;font-size:10px;margin:3px 0}.controls{display:flex;gap:5px;margin-top:6px}button{border:1px solid #b5b79d;border-radius:6px;background:#e5ead6;color:#455641;font:600 10px system-ui;padding:5px 7px;cursor:pointer}.hide{padding:5px 7px}.options summary{position:absolute;right:7px;top:7px;list-style:none;cursor:pointer;color:#686352;font-size:18px;padding:0 4px}.options summary::-webkit-details-marker{display:none}.options[open]{margin-top:8px}.options summary:focus-visible{outline:2px solid #65754e;outline-offset:2px}button:focus-visible{outline:2px solid #65754e;outline-offset:2px}.error{font-size:10px;color:#8c4638}';
   const pill=document.createElement('section');pill.className='timer';pill.setAttribute('aria-label','Temporizador Pomodoro do Sapobobo');
   const hide=button('×','Ocultar até a próxima mudança do Pomodoro',()=>{dismissedKey=timerKey();remove();});hide.className='hide';hide.setAttribute('aria-label','Ocultar contador');
   const options=document.createElement('details');options.className='options';const toggle=document.createElement('summary');toggle.textContent='⋯';toggle.title='Mostrar controles';toggle.setAttribute('aria-label','Mostrar controles');
   const row=document.createElement('div');row.className='row';label=document.createElement('span');label.className='label';clock=document.createElement('span');clock.className='clock';clock.setAttribute('role','timer');clock.setAttribute('aria-live','off');row.append(label,clock);
   status=document.createElement('div');status.className='status';const controls=document.createElement('div');controls.className='controls';
   pause=button('Pausar','Pausar ou continuar etapa',()=>act({type:state?.pomodoro?.waiting?'startNext':'togglePomodoroPause'}));stop=button('Parar','Encerrar e zerar o ciclo',()=>act({type:'stopPomodoro'}));controls.append(pause,stop,hide);
   error=document.createElement('div');error.className='error';error.setAttribute('role','alert');options.append(toggle,status,controls);pill.append(row,options,error);root.append(style,pill);
  }
  const position=s.timerPosition||'bottom-right';for(const edge of ['top','right','bottom','left'])host.style.setProperty(edge,position.includes(edge)?'12px':'auto','important');
  if(!host.isConnected)document.documentElement.append(host);
  const running=s.enabled!==false&&!p.waiting,ms=running?Math.max(0,(p.due||Date.now())-Date.now()):Math.max(0,p.remainingMs||0),seconds=Math.ceil(ms/1000);
  label.textContent=p.waiting?'Aguardando':s.enabled===false?'Pausado':names[p.phase]||'Pomodoro';clock.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  status.textContent=p.waiting?'Aguardando você começar':running?`${p.completed||0} foco(s) concluído(s)`:'Pausado — tempo preservado';
  pause.textContent=p.waiting?'Começar':running?'Pausar':'Continuar';
  if(running&&!interval)interval=setInterval(()=>{if(document.visibilityState!=='hidden')paint();},1000);
  if(!running&&interval){clearInterval(interval);interval=null;}
 }
 async function refresh(){try{state=await chrome.storage.local.get(['settings','pomodoro']);paint();}catch{remove();}}
 chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&(changes.settings||changes.pomodoro))refresh();});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='hidden')refresh();});refresh();
})();
