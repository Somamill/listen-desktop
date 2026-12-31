"""Isolated real Flask fixture; never reads the owner's library or runs a client."""
import json
import os
import sys
import tempfile
from pathlib import Path
from unittest.mock import patch
from werkzeug.serving import make_server

root = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(root))
fixture = json.loads((Path(__file__).parent / "discovery_glance.json").read_text())
with tempfile.TemporaryDirectory() as directory:
    os.environ.update(LISTEN_DATA_DIR=directory, LISTEN_DISABLE_TRANSFER_MONITOR="1",
                      LISTEN_DISABLE_UPDATE_CHECK="1")
    from listen_app import clients, settings
    from listen_app.server import create_app
    from listen_app.discovery import STORE
    from listen_app.goodreads_sync import TRACKING, book_key, save
    entries = [dict(row, color="moss", goodreads="https://example.invalid/") for row in fixture["books"]]
    save(STORE, entries)
    save(TRACKING, {book_key(row): {"state": row["state"]} for row in entries})
    settings.atomic_json(Path(directory) / "settings.json", {"welcomed": True})
    with patch.object(clients, "torrents", return_value=[]), patch.object(
        clients, "test", return_value={"connected": True, "handoff": True, "count": 0}
    ), patch.object(clients, "add", side_effect=AssertionError("unexpected client add")):
        app = create_app()
        server = make_server("127.0.0.1", 0, app, threaded=True)
        app.config["BOUND_PORT"] = server.server_port
        # Local, ephemeral synthetic fixture secret. Browser blocks non-loopback traffic.
        print(json.dumps({"base": f"http://127.0.0.1:{server.server_port}",
                          "token": app.config["SERVICE_TOKEN"]}), flush=True)
        server.serve_forever()
