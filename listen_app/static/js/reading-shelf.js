/* Local shelf view only: no provider lookup, playback, or transfer starts here. */
function shelfTabs(){return [...document.querySelectorAll('[data-shelf-tab]')]}
function listeningCards(){return [...document.querySelectorAll('[data-listening-state]')].filter(card=>card.dataset.listeningState==='listening')}
function updateListeningGlance(){
  const count=listeningCards().length;
  document.getElementById('glance-count').textContent=String(count);
  document.getElementById('glance-listening').disabled=count===0;
  const tab=shelfTabs().find(b=>b.dataset.shelfTab==='listening');
  if(tab){tab.disabled=count===0;document.getElementById('listening-tab-count').textContent=String(count)}
  return count;
}
function showReadingShelf(key,button){
  const tabs=shelfTabs();
  if(key==='listening'&&!listeningCards().length){key='all';button=tabs.find(b=>b.dataset.shelfTab==='all')}
  if(!button)return;
  sessionStorage.setItem('listen.readingShelf',key);
  tabs.forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});
  document.querySelectorAll('[data-reading-shelf]').forEach(section=>{
    const cards=[...section.querySelectorAll('[data-listening-state]')];
    cards.forEach(card=>{card.hidden=key==='listening'&&card.dataset.listeningState!=='listening'});
    const visible=cards.filter(card=>!card.hidden).length;
    section.querySelector('[data-shelf-count]').textContent=String(visible);
    section.hidden=key==='listening'?visible===0:key!=='all'&&section.dataset.readingShelf!==key;
  });
}
function openListeningGlance(){
  const tab=shelfTabs().find(b=>b.dataset.shelfTab==='listening');
  if(!tab||tab.disabled)return;
  showReadingShelf('listening',tab);
  tab.scrollIntoView({block:'nearest'});
  tab.focus({preventScroll:true});
}
function initializeReadingShelf(){
  updateListeningGlance();
  const tabs=shelfTabs();
  const saved=sessionStorage.getItem('listen.readingShelf');
  const tab=tabs.find(b=>b.dataset.shelfTab===saved&&!b.disabled)||tabs.find(b=>b.classList.contains('active'));
  if(tab)showReadingShelf(tab.dataset.shelfTab,tab);
}
async function saveListening(select){
  const card=select.closest('[data-listening-state]');
  if(!card||select.disabled)return;
  const previous=card.dataset.listeningState;
  const value=select.value;
  select.disabled=true;
  try{
    const response=await fetch('/reading/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:select.dataset.key,value})});
    if(!response.ok)throw Error();
    card.dataset.listeningState=value;
    updateListeningGlance();
    const tab=shelfTabs().find(b=>b.classList.contains('active'));
    if(tab?.dataset.shelfTab==='listening'){
      showReadingShelf('listening',tab);
      if(card.hidden||card.closest('[data-reading-shelf]').hidden)shelfTabs().find(b=>b.classList.contains('active'))?.focus();
    }
    notify(L("Listening progress saved on this Mac."));
  }catch(e){
    select.value=previous;
    notify(L("Could not save progress. Please try again."));
  }finally{select.disabled=false}
}
