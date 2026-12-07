importScripts('common.js');
const ALARM='next-reminder',BADGE_ALARM='pomodoro-badge-tick',NOTICE='reminder';
let queue=Promise.resolve(),audioCreation=null;
function serial(fn){const task=queue.then(fn);queue=task.catch(e=>console.error(e));return task;}
async function settings(){const raw=(await chrome.storage.local.get('settings')).settings||{},s=Reminder.validate(raw);
 // Aplica a separação de som uma única vez às instalações anteriores.
 if(Reminder.soundKeys.some(key=>!Object.prototype.hasOwnProperty.call(raw,key)))await chrome.storage.local.set({settings:s});return s;}
function friendly(error){const text=error?.message||String(error);if(/Cannot access|chrome:\/\/|extensions gallery|Receiving end|No tab|No window/i.test(text))return 'Esta página não permite o aviso. Use um site HTTP/HTTPS e confira o acesso da extensão ao site. A notificação e o indicador na barra continuam disponíveis.';return text;}
function fresh(s){return{phase:'focus',completed:0,remainingMs:s.focusMinutes*60000};}
function accrue(p,stats,now=Date.now()){
 p={...p};stats=structuredClone(stats||{});
 if(p.phase==='focus'&&Number.isFinite(p.segmentStarted)&&p.due){
  const end=Math.min(now,p.due);
  for(const[day,ms]of Object.entries(Reminder.splitFocus(p.segmentStarted,end))){stats[day]||={focusMs:0,completed:0};stats[day].focusMs+=ms;}
  p.segmentStarted=Math.max(p.segmentStarted,end);
 }
 return{p,stats};
}
function trimStats(stats){const keys=Object.keys(stats).sort();for(const key of keys.slice(0,-90))delete stats[key];return stats;}
async function schedule(s,forced){
 await chrome.alarms.clear(ALARM);
 if(s.mode==='pomodoro'){
  const data=await chrome.storage.local.get(['pomodoro','statsByDay']);let p=data.pomodoro||fresh(s),stats=data.statsByDay||{};
  if(p.stopped||p.waiting){await chrome.storage.local.set({pomodoro:p,next:null});return;}
  if(!s.enabled){
   ({p,stats}=accrue(p,stats));if(p.due)p.remainingMs=Math.max(0,p.due-Date.now());delete p.due;delete p.segmentStarted;
   await chrome.storage.local.set({pomodoro:p,statsByDay:trimStats(stats),next:null});return;
  }
  if(forced){({p,stats}=accrue(p,stats));p.due=Math.max(p.due||Date.now()+(p.remainingMs||0),Date.now())+forced*60000;if(p.phase==='focus')p.segmentStarted=Date.now();}
  if(!p.due)p.due=Date.now()+(p.remainingMs??Reminder.phaseMinutes(p,s)*60000);
  if(p.phase==='focus'&&!Number.isFinite(p.segmentStarted))p.segmentStarted=Date.now();
  delete p.remainingMs;const next={when:p.due,kind:'pomodoro'};
  await chrome.storage.local.set({pomodoro:p,statsByDay:trimStats(stats),next});await chrome.alarms.create(ALARM,{when:Math.max(Date.now()+1000,next.when)});return;
 }
 if(!s.enabled){await chrome.storage.local.set({next:null});return;}
 let next=forced?{when:Date.now()+forced*60000,kind:'reminder'}:Reminder.next(s);
 if(!Reminder.allowed(s,new Date(next.when)))next={when:Reminder.nextOpening(s,new Date(next.when)),kind:'reminder'};
 await chrome.storage.local.set({next});await chrome.alarms.create(ALARM,{when:next.when});
}
async function ensure(){
 const s=await settings();
 const{bottomRightDefaultApplied}=await chrome.storage.local.get('bottomRightDefaultApplied');
 if(!bottomRightDefaultApplied){if(s.timerPosition==='top-right')s.timerPosition='bottom-right';await chrome.storage.local.set({settings:s,bottomRightDefaultApplied:true});}
 const {alertTitlesApplied}=await chrome.storage.local.get('alertTitlesApplied');
 if(!alertTitlesApplied){s.title='Larga esse youtube!';await chrome.storage.local.set({settings:s,alertTitlesApplied:true});}
 const {timerCloseFixApplied}=await chrome.storage.local.get('timerCloseFixApplied');
 if(!timerCloseFixApplied){const changes={timerCloseFixApplied:true};if(!s.showTimer){s.showTimer=true;changes.settings=s;}await chrome.storage.local.set(changes);}
 if(s.mode==='pomodoro'){
  const{pomodoro:p}=await chrome.storage.local.get('pomodoro');
  if(!s.enabled||!p?.due||p.waiting||p.stopped||!await chrome.alarms.get(ALARM))await schedule(s);
 }else if(!s.enabled)await schedule(s);
 else if(!await chrome.alarms.get(ALARM)){
  const{next}=await chrome.storage.local.get('next');
  if(next?.when>Date.now()&&next.kind!=='pomodoro')await chrome.alarms.create(ALARM,{when:next.when});else await schedule(s);
 }
}
async function finishPhase(s){
 const data=await chrome.storage.local.get(['pomodoro','statsByDay']);let p=data.pomodoro;
 if(!p||p.stopped||p.waiting||!p.due||p.due>Date.now()+1000)return;
 let stats;({p,stats}=accrue(p,data.statsByDay));
 if(p.phase==='focus'){const day=Reminder.dayKey(new Date(p.due));stats[day]||={focusMs:0,completed:0};stats[day].completed++;}
 const next=Reminder.advancePomodoro(p,s);next.remainingMs=Reminder.phaseMinutes(next,s)*60000;
 if(s.manualAdvance)next.waiting=true;
 await chrome.storage.local.set({pomodoro:next,statsByDay:trimStats(stats)});await schedule(s);
 const focus=next.phase==='focus',name=Reminder.phaseName(next),duration=Reminder.phaseMinutes(next,s);
 const title=focus?'A pausa acabou':name;
 const intro=next.waiting?`Etapa concluída! Abra o Sapobobo para começar ${duration} minutos de ${focus?'foco':'descanso'}.`:focus?`Comece ${duration} minutos de foco. Uma tarefa de cada vez.`:`Descanse por ${duration} minutos.`;
 await deliver(s,{title,intro,isFocus:focus});
}
async function updateTimerBadge(){
 const s=await settings(),{pomodoro:p}=await chrome.storage.local.get('pomodoro');
 if(s.mode!=='pomodoro'||!p||p.stopped){
  await chrome.alarms.clear(BADGE_ALARM);const previous=await chrome.action.getBadgeText({});
  if(s.mode==='pomodoro'||/^\d+m$/.test(previous)||['II','GO'].includes(previous))await chrome.action.setBadgeText({text:''});
  await chrome.action.setTitle({title:chrome.runtime.getManifest().action.default_title||'Sapobobo'});return;
 }
 const ms=p.waiting||!s.enabled?(p.remainingMs||0):Math.max(0,(p.due||Date.now())-Date.now());
 await chrome.action.setBadgeBackgroundColor({color:!s.enabled||p.waiting?'#777265':p.phase==='focus'?'#8a6b38':'#59724d'});
 await chrome.action.setBadgeText({text:p.waiting?'GO':s.enabled?Math.ceil(ms/60000)+'m':'II'});
 await chrome.action.setTitle({title:`Sapobobo • ${p.waiting?'Aguardando início • ':s.enabled?'':'Pausado • '}${Reminder.phaseName(p)} • ${Reminder.clock(ms)}`});
 if(s.enabled&&!p.waiting){if(!await chrome.alarms.get(BADGE_ALARM))await chrome.alarms.create(BADGE_ALARM,{periodInMinutes:.5});}else await chrome.alarms.clear(BADGE_ALARM);
}
async function injectActiveTimer(){try{const s=await settings();if(s.mode!=='pomodoro')return;const[tab]=await chrome.tabs.query({active:true,lastFocusedWindow:true});if(tab?.id&&(!tab.url||/^https?:\/\//i.test(tab.url)))await chrome.scripting.executeScript({target:{tabId:tab.id},files:['pomodoro-timer.js']});}catch{}}
async function syncDisplay(){await updateTimerBadge();await injectActiveTimer();}
function actionsFor(s,p){
 if(s.mode!=='pomodoro')return[{type:'snooze',minutes:1,label:'Adiar 1 min'},{type:'snooze',minutes:5,label:'Adiar 5 min'}];
 if(p?.stopped)return[{type:'restartPomodoro',label:'Iniciar'}];
 if(p?.waiting)return[{type:'startNext',label:'Começar'},{type:'stopPomodoro',label:'Parar'}];
 return[{type:'togglePomodoroPause',label:s.enabled?'Pausar':'Continuar'},{type:'stopPomodoro',label:'Parar'}];
}
async function showOverlay(s,notice){
 try{
  const win=await chrome.windows.getLastFocused({windowTypes:['normal']}),[tab]=await chrome.tabs.query({active:true,windowId:win.id});
  if(!tab?.id||tab.url&&!/^https?:\/\//i.test(tab.url))throw Error('Esta página é interna ou protegida. Use um site comum HTTP/HTTPS.');
  const{pomodoro:p}=await chrome.storage.local.get('pomodoro');
  const payload={...notice,title:['short','long'].includes(notice.phase)?Reminder.phaseName({phase:notice.phase}):notice.title,waiting:Boolean(p?.waiting),image:chrome.runtime.getURL(notice.phase==='focus'?'frog-reader.png':['short','long'].includes(notice.phase)?'frog-rest.png':'frog-overlay.png')};
  await chrome.scripting.executeScript({target:{tabId:tab.id},files:['content.js']});
  const results=await chrome.scripting.executeScript({target:{tabId:tab.id},func:async payload=>{try{return await globalThis.__umaPausaShow(payload);}catch(e){return{ok:false,error:e.message};}},args:[payload]});
  if(!results[0]?.result?.ok)throw Error(results[0]?.result?.error||'A página não confirmou a exibição do sapo.');
  await chrome.storage.local.set({panelNote:''});return true;
 }catch(e){await chrome.storage.local.set({panelNote:friendly(e)});return false;}
}
async function playSound(s){
 if(!s.soundEnabled||s.volume===0)return;
 try{
  const contexts=await chrome.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT'],documentUrls:[chrome.runtime.getURL('offscreen.html')]});
  if(!contexts.length){audioCreation||=chrome.offscreen.createDocument({url:'offscreen.html',reasons:['AUDIO_PLAYBACK'],justification:'Reproduzir o som opcional dos lembretes do Sapobobo.'});try{await audioCreation;}finally{audioCreation=null;}}
  const result=await chrome.runtime.sendMessage({target:'offscreen',type:'playSound',volume:s.volume});
  if(!result?.ok)throw Error(result?.error||'Não foi possível tocar o som.');await chrome.storage.local.set({lastSoundError:''});
 }catch{await chrome.storage.local.set({lastSoundError:'O som não pôde ser reproduzido. Confira o volume do navegador/sistema ou use Ouvir teste.'});}
}
async function deliver(s,phase){
 const{lastReminder,pomodoro:p}=await chrome.storage.local.get(['lastReminder','pomodoro']);
 const previous=lastReminder?.phrase||lastReminder?.message;
 const phrase=s.mode==='pomodoro'?Reminder.pickPomodoroMessage(p?.phase,previous):Reminder.pickMessage(s,previous);
 const notice={title:phase?.title||(s.mode==='pomodoro'?(p?.phase==='focus'?'A pausa acabou':Reminder.phaseName(p)):s.title),message:phase?phase.intro+' '+phrase:phrase,phrase,phase:s.mode==='pomodoro'?p?.phase:null};
 await chrome.storage.local.set({lastShown:Date.now(),lastError:'',lastReminder:notice});
 if(s.mode==='pomodoro')await updateTimerBadge();else{await chrome.action.setBadgeBackgroundColor({color:'#8a6b38'});await chrome.action.setBadgeText({text:'!'});}
 try{
  if(await chrome.notifications.getPermissionLevel()!=='granted')throw Error('As notificações estão bloqueadas no navegador ou no sistema.');
  await chrome.notifications.clear(NOTICE);await chrome.notifications.create(NOTICE,{type:'basic',iconUrl:'icons/128.png',title:notice.title,message:notice.message,contextMessage:'Sapobobo • Lembretes e foco',priority:1,silent:true,buttons:actionsFor(s,p).slice(0,2).map(a=>({title:a.label}))});
 }catch(e){await chrome.storage.local.set({lastError:friendly(e)});}
 await playSound(s);if(s.mode==='pomodoro'||s.autoOpen)await showOverlay(s,notice);
}
async function summary(){
 const{pomodoro,statsByDay}=await chrome.storage.local.get(['pomodoro','statsByDay']);const s=await settings();
 const stats=s.mode==='pomodoro'&&s.enabled&&!pomodoro?.waiting&&!pomodoro?.stopped?accrue(pomodoro||{},statsByDay).stats:statsByDay||{};
 const today=Reminder.dayKey(),days=[];let weekMs=0,weekCompleted=0;
 for(let i=0;i<7;i++){const date=new Date();date.setDate(date.getDate()-i);const key=Reminder.dayKey(date),row=stats[key]||{focusMs:0,completed:0};weekMs+=row.focusMs;weekCompleted+=row.completed;days.push({day:key,...row});}
 return{today:{day:today,...(stats[today]||{focusMs:0,completed:0})},weekMs,weekCompleted,days};
}
async function command(msg){
 const s=await settings();
 switch(msg.type){
 case'state':await ensure();return{...await chrome.storage.local.get(['settings','pomodoro','next','lastReminder','lastError','panelNote','lastSoundError']),summary:await summary(),alarm:await chrome.alarms.get(ALARM)};
 case'save':{
  const next=Reminder.validate(msg.settings),reset=next.mode!==s.mode||['focusMinutes','shortBreak','longBreak','cycles'].some(k=>next[k]!==s[k]);
  if(reset&&s.mode==='pomodoro'){
   const data=await chrome.storage.local.get(['pomodoro','statsByDay']),result=accrue(data.pomodoro||{},data.statsByDay);
   await chrome.storage.local.set({statsByDay:trimStats(result.stats),pomodoro:null});
  }else if(reset)await chrome.storage.local.set({pomodoro:null});
  await chrome.storage.local.set({settings:next,lastError:'',panelNote:''});await schedule(next);return{};
 }
 case'togglePomodoroPause':{
  const{pomodoro:p}=await chrome.storage.local.get('pomodoro');if(s.mode!=='pomodoro'||!p||p.stopped||p.waiting)throw Error('Inicie uma etapa do Pomodoro antes de pausar ou continuar.');
  s.enabled=!s.enabled;await chrome.storage.local.set({settings:s});await schedule(s);return{};
 }
 case'stopPomodoro':case'restartPomodoro':{
  if(s.mode!=='pomodoro')throw Error('Selecione e salve o modo Pomodoro primeiro.');
  const data=await chrome.storage.local.get(['pomodoro','statsByDay']),result=accrue(data.pomodoro||{},data.statsByDay),p=fresh(s);
  if(msg.type==='stopPomodoro')p.stopped=true;else s.enabled=true;
  await chrome.storage.local.set({pomodoro:p,statsByDay:trimStats(result.stats),settings:s});await schedule(s);await chrome.notifications.clear(NOTICE);return{};
 }
 case'startNext':{
  const{pomodoro:p}=await chrome.storage.local.get('pomodoro');if(s.mode!=='pomodoro'||!p?.waiting)throw Error('Não há uma próxima etapa aguardando início.');
  p.waiting=false;s.enabled=true;await chrome.storage.local.set({pomodoro:p,settings:s});await schedule(s);await chrome.notifications.clear(NOTICE);return{};
 }
 case'snooze':{
  if(![1,5].includes(msg.minutes))throw Error('Escolha adiar por 1 ou 5 minutos.');
  const{pomodoro:p}=await chrome.storage.local.get('pomodoro');if(s.mode==='pomodoro'&&(p?.stopped||p?.waiting))throw Error('Inicie a etapa antes de acrescentar tempo.');
  s.enabled=true;await chrome.storage.local.set({settings:s});await schedule(s,msg.minutes);await chrome.notifications.clear(NOTICE);return{};
 }
 case'setTimerVisibility':s.showTimer=Boolean(msg.visible);await chrome.storage.local.set({settings:s});return{};
 case'dismiss':await chrome.notifications.clear(NOTICE);return{};
 case'test':{
  const preview=msg.settings?Reminder.validate(msg.settings):s;
  const{pomodoro:p}=await chrome.storage.local.get('pomodoro');
  const phase=preview.mode==='pomodoro'?(s.mode==='pomodoro'&&!p?.stopped?p?.phase||'focus':'focus'):null;
  const notice = {
   title: phase === 'focus'
    ? 'A pausa acabou'
    : phase
     ? Reminder.phaseName({ phase })
     : preview.title,
   message: phase ? Reminder.pickPomodoroMessage(phase) : Reminder.pickMessage(preview),
   phase
  };
  await playSound(preview);
  if(!await showOverlay(preview,notice)){const{panelNote}=await chrome.storage.local.get('panelNote');throw Error(panelNote||'Não foi possível mostrar o teste.');}
  return{overlayShown:true};
 }
 case'soundTest':{const volume=Number(msg.volume);if(!Number.isFinite(volume)||volume<0||volume>100)throw Error('Escolha um volume de 0 a 100.');await chrome.storage.local.set({lastSoundError:''});await playSound({...s,soundEnabled:true,volume});const{lastSoundError}=await chrome.storage.local.get('lastSoundError');if(lastSoundError)throw Error(lastSoundError);return{};}
 case'ack':if(s.mode==='pomodoro')await updateTimerBadge();else await chrome.action.setBadgeText({text:''});return{};
 default:throw Error('Ação não reconhecida. Recarregue a extensão e a página.');
 }
}
chrome.runtime.onMessage.addListener((msg,sender,respond)=>{
 if(sender.id!==chrome.runtime.id||msg?.target==='offscreen')return;
 serial(async()=>{try{return{ok:true,value:await command(msg)};}catch(e){return{ok:false,error:friendly(e)};}}).then(respond);return true;
});
chrome.alarms.onAlarm.addListener(alarm=>{
 if(alarm.name===BADGE_ALARM){serial(updateTimerBadge);return;}if(alarm.name!==ALARM)return;
 serial(async()=>{
  const s=await settings(),{next}=await chrome.storage.local.get('next');if(!s.enabled){await schedule(s);return;}
  if(s.mode==='pomodoro'){await finishPhase(s);return;}
  if(next?.when>Date.now()+1000)return;
  try{if(!['boundary','window'].includes(next?.kind)&&Reminder.allowed(s,new Date()))await deliver(s);}finally{await schedule(s);}
 });
});
chrome.notifications.onClicked.addListener(id=>{if(id===NOTICE)serial(async()=>{const s=await settings(),{lastReminder}=await chrome.storage.local.get('lastReminder');if(lastReminder)await showOverlay(s,lastReminder);});});
chrome.notifications.onButtonClicked.addListener((id,index)=>{if(id===NOTICE)serial(async()=>{const s=await settings(),{pomodoro:p}=await chrome.storage.local.get('pomodoro'),action=actionsFor(s,p)[index];if(action)await command(action);await chrome.notifications.clear(NOTICE);});});
chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&(changes.settings||changes.pomodoro))serial(syncDisplay);});
chrome.tabs.onActivated.addListener(()=>serial(injectActiveTimer));
chrome.tabs.onUpdated.addListener((id,change,tab)=>{if(change.status==='complete'&&tab.active)serial(injectActiveTimer);});
chrome.runtime.onInstalled.addListener(()=>serial(async()=>{await ensure();await syncDisplay();}));
chrome.runtime.onStartup.addListener(()=>serial(async()=>{await ensure();await syncDisplay();}));
serial(async()=>{await ensure();await syncDisplay();});
