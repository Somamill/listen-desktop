"""Settings changes must invalidate the real local-library scan and action snapshot."""
import threading
import time
from unittest.mock import patch
from listen_app import settings, library
from listen_app.server import create_app

def fixture(monkeypatch,tmp_path):
    monkeypatch.setenv('LISTEN_DATA_DIR',str(tmp_path))
    monkeypatch.setenv('LISTEN_DISABLE_UPDATE_CHECK','1')
    settings.atomic_json(tmp_path/'settings.json',{'ui_language':'en','downloads_folder':str(tmp_path/'old'),'completed_folder':str(tmp_path/'library')})
    app=create_app()
    app.config['BOUND_PORT']=58125
    client=app.test_client()
    base='http://127.0.0.1:58125'
    headers={'X-Listen-Token':app.config['SERVICE_TOKEN']}
    def get():
        r=client.get('/api/library',base_url=base,headers=headers)
        assert r.status_code==200
        return r.json
    def post(path,data):
        return client.post(path,json=data,base_url=base,headers=headers)
    def latest():
        for _ in range(100):
            result=get()
            if not result['scanning']:return result
            time.sleep(0.01)
        raise AssertionError('Scan did not finish')
    return get,post,latest

def rows(name):
    return [{'name':name,'relative':name,'ready':True,'status':'Local item'}]

def test_folder_pick_invalidates_cache_and_stale_move(monkeypatch,tmp_path):
    get,post,latest=fixture(monkeypatch,tmp_path)
    with patch.object(library,'items',side_effect=[(rows('Old.wav'),None),(rows('New.wav'),None)]) as scan:
        original=latest()
        assert original['items']==rows('Old.wav')
        assert post('/api/folder',{'kind':'downloads_folder','path':str(tmp_path/'new')}).status_code==200
        # Old folder rows may not survive a successful folder picker.
        current=latest()
        assert current['items']==rows('New.wav')
        assert scan.call_count==2
        assert current['revision']!=original['revision']
        with patch.object(library,'transfer') as move:
            stale=post('/library/transfer',{'relative':'Old.wav','revision':original['revision']})
            assert stale.status_code==409
            move.assert_not_called()
            # A non-integer/bool or a missing snapshot cannot masquerade
            # as a currently selected browser row.
            assert post('/library/transfer',{'relative':'New.wav','revision':True}).status_code==409
            move.assert_not_called()
    # Unrelated appearance setting must not trigger new library scan.
    with patch.object(library,'items') as scan:
        assert post('/api/settings',{'theme':'dark'}).status_code==200
        assert latest()['items']==rows('New.wav')
        scan.assert_not_called()

def test_client_setting_rejects_inflight_old_scan(monkeypatch,tmp_path):
    get,post,latest=fixture(monkeypatch,tmp_path)
    reading,release=threading.Event(),threading.Event()
    def items():
        if reading.is_set():return rows('New.wav'),None
        reading.set()
        release.wait(5)
        return rows('Old.wav'),None
    with patch.object(library,'items',side_effect=items) as scan:
        assert get()['scanning']
        try:
            assert reading.wait(5)
            assert post('/api/settings',{'client':{'type':'magnet','url':'http://127.0.0.1:8081'}}).status_code==200
        finally:
            release.set()
        assert latest()['items']==rows('New.wav')
        assert scan.call_count==2

def test_current_snapshot_move_uses_exact_configuration(monkeypatch,tmp_path):
    get,post,latest=fixture(monkeypatch,tmp_path)
    with patch.object(library,'items',return_value=(rows('Local.wav'),None)):
        current=latest()
        with patch.object(library,'transfer',return_value={'moved':True}) as move:
            assert post('/library/transfer',{'relative':'Local.wav','revision':current['revision']}).status_code==200
            args=move.call_args.args
            assert args[0]=='Local.wav'
            assert args[1]['downloads_folder']==str(tmp_path/'old')
            assert args[1]['completed_folder']==str(tmp_path/'library')
            assert post('/library/transfer',{'relative':'Local.wav','revision':current['revision']}).status_code==409
            move.assert_called_once()

def test_local_library_frontend_snapshot():
    import subprocess
    from pathlib import Path
    subprocess.run(['node',str(Path(__file__).with_name('library_snapshot_harness.cjs'))],check=True)

def test_missing_download_folder_is_error_not_empty_library(monkeypatch,tmp_path):
    get,post,latest=fixture(monkeypatch,tmp_path)
    # A disconnected volume or removed folder must not look like an empty library.
    with patch.object(library.clients,'is_local',return_value=True), patch.object(library.clients,'torrents',return_value=[]) as client:
        unavailable=latest()
        assert unavailable['items']==[]
        assert unavailable['error']=='The downloads folder could not be read. Check its access in Settings.'
        client.assert_not_called()
        assert post('/api/settings',{'ui_language':'de'}).status_code==200
        assert get()['error']=='Der Downloadordner konnte nicht gelesen werden. Prüfe den Zugriff in den Einstellungen.'
        assert post('/api/settings',{'ui_language':'ja'}).status_code==200
        assert get()['error']=='ダウンロードフォルダを読み込めませんでした。設定でアクセス権を確認してください。'
        assert post('/api/settings',{'ui_language':'en'}).status_code==200
        client.assert_not_called()
        with patch.object(library,'transfer') as move:
            assert post('/library/transfer',{'relative':'Local.wav','revision':unavailable['revision']}).status_code==409
            move.assert_not_called()
        # An actual empty folder is not an error.
        available=tmp_path/'available'
        available.mkdir()
        assert post('/api/folder',{'kind':'downloads_folder','path':str(available)}).status_code==200
        current=latest()
        assert current['items']==[] and current['error'] is None
        client.assert_called_once()
