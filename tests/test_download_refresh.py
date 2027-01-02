"""Actual authenticated Flask-rendered Downloads script and deterministic JS execution."""
import json
import os
import subprocess
import tempfile
from pathlib import Path
from unittest.mock import patch
from bs4 import BeautifulSoup
from listen_app import clients, settings
from listen_app.server import create_app

ROOT=Path(__file__).resolve().parents[1]
SYNTHETIC=dict(id='test-1',name='Synthetic local audio',progress=1,state='stoppedUP',size=32,
    download_speed=0,upload_speed=0,seeds=None,peers=None,availability=None,save_path='',content_path='',
    in_library=False,health={'kind':'complete','label':'Ready to listen','detail':'Synthetic data'},
    progress_percent=100,size_label='32 B',speed_label='0 B/s')

def run(tmp_path,measure_only=False):
    with patch.dict(os.environ,{'LISTEN_DATA_DIR':str(tmp_path),'LISTEN_DISABLE_UPDATE_CHECK':'1'}):
        settings.atomic_json(tmp_path/'settings.json',{'ui_language':'en','completed_folder':str(tmp_path/'library')})
        app=create_app();app.config['BOUND_PORT']=58124
        c=app.test_client();base='http://127.0.0.1:58124';headers={'X-Listen-Token':app.config['SERVICE_TOKEN']}
        with patch.object(clients,'torrents',return_value=[SYNTHETIC]) as provider:
            data=c.get('/status',base_url=base,headers=headers)
            assert data.status_code==200
            provider.assert_not_called() # initial shell does not query a provider
            assert c.get('/api/torrents',base_url=base,headers=headers).json['torrents']==[SYNTHETIC]
            provider.assert_called_once()
        soup=BeautifulSoup(data.data,'html.parser')
        script=next(s.get_text() for s in soup.select('script:not([src])') if 'const libraryConfigured' in s.get_text())
        src=soup.select_one('script[src="/static/js/download-refresh.js"]')
        scheduler=(ROOT/'listen_app/static/js/download-refresh.js').read_text() if src else ""
        fixture=tmp_path/'fixture.json'
        fixture.write_text(json.dumps({'script':script,'scheduler':scheduler,'row':SYNTHETIC}))
        command=['node',str(ROOT/'tests/download_refresh_harness.cjs'),str(fixture)]
        if measure_only:command.append('--measure-only')
        subprocess.run(command,check=True)

def test_download_refresh(tmp_path):
    run(tmp_path)

def test_connection_badge():
    subprocess.run(['node',str(ROOT/'tests/connection_badge_harness.cjs')],check=True)

if __name__=='__main__':
    import sys
    with tempfile.TemporaryDirectory() as temp:
        run(Path(temp),'--measure-only' in sys.argv)
