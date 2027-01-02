from pathlib import Path
from tempfile import TemporaryDirectory
from listen_app.library import has_audio

def test_audio_presence_does_not_follow_untrusted_links():
    with TemporaryDirectory() as td:
        root=Path(td)
        outside=root/'outside.mp3'; outside.write_bytes(b'original')
        folder=root/'book'; folder.mkdir()
        link=folder/'link.mp3'; link.symlink_to(outside)
        broken=folder/'missing.m4b'; broken.symlink_to(root/'missing.m4b')
        assert not has_audio(link)
        assert not has_audio(folder)
        real=folder/'real.m4b'; real.write_bytes(b'fixture')
        assert has_audio(real)
        assert has_audio(folder)
        assert outside.read_bytes()==b'original'
