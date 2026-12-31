import json,os,re,secrets,tempfile,time
from flask import Blueprint,request,jsonify
from .discovery import STORE
sync=Blueprint('goodreads_sync',__name__)
ROOT=STORE.parent
STATE=ROOT/'goodreads-sync-state.json'
TRACKING=ROOT/'listening-progress.json'
TOKEN=ROOT/'service.token'
ROOT.mkdir(parents=True,exist_ok=True)
if not TOKEN.exists():
    fd=os.open(TOKEN,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
    with os.fdopen(fd,'w') as f:f.write(secrets.token_urlsafe(32))

def read(path,default):
    try:return json.loads(path.read_text())
    except (OSError,ValueError):return default

def save(path,data):
    fd,tmp=tempfile.mkstemp(dir=path.parent,prefix='.library-')
    try:
        with os.fdopen(fd,'w') as f:json.dump(data,f)
        os.replace(tmp,path)
    finally:
        if os.path.exists(tmp):os.unlink(tmp)

def book_key(book):
    return re.sub(r'[^\w]+',' ',(book.get('title','')+' '+book.get('author','')).casefold()).strip()[:500]

@sync.get('/goodreads/state')
def state():
    data=read(STATE,{'state':'needs-signin','message':'Sign in to Goodreads to refresh your shelves.'})
    if data.get('state')=='connected' and time.time()-data.get('last_sync',0)>600:
        data['state']='stale';data['message']='Waiting for your Goodreads session to refresh.'
    return jsonify(data)

@sync.post('/reading/track')
def track():
    data=request.get_json(silent=True) or {};key=str(data.get('key',''))[:500];value=data.get('value')
    if not key or value not in ('want-to-listen','listening','finished'):return jsonify(error='Invalid progress'),400
    values=read(TRACKING,{});values[key]={'state':value,'updated_at':time.time()};save(TRACKING,values)
    return jsonify(ok=True)

def library_tracking(books):
    if not books:return []
    values=read(TRACKING,{})
    torrents=[]
    try:
        from . import clients
        torrents=clients.torrents()
    except clients.ClientError:pass
    # One local index per provider snapshot, built only for eligible titles.
    # Row numbers preserve the first matching result in provider order.
    token_rows=None
    for book in books:
        key=book_key(book);legacy=re.sub(r'[^a-z0-9]+',' ',(book.get('title','')+' '+book.get('author','')).casefold()).strip()[:500]
        book['track_key']=key;book['listening_state']=values.get(key,values.get(legacy,{})).get('state','want-to-listen');book['audio_status']=''
        title_tokens=re.findall(r'[a-z0-9]+',book['title'].casefold())
        if len(title_tokens)<2:continue
        if token_rows is None:
            token_rows={}
            for index,t in enumerate(torrents):
                for token in set(re.findall(r'[a-z0-9]+',t.get('name','').casefold())):
                    token_rows.setdefault(token,set()).add(index)
        # Start with the rarest token to bound the intermediate candidate set.
        postings=sorted((token_rows.get(token,()) for token in set(title_tokens)),key=len)
        if not postings[0]:continue
        matches=postings[0].intersection(*postings[1:])
        if matches:
            t=torrents[min(matches)]
            pct=round(t.get('progress',0)*100)
            from .i18n import translate
            book['audio_status']=(translate('Possible match · Ready to listen') if pct>=100 else translate('Possible download match · {percent}%').format(percent=pct))
    return books
