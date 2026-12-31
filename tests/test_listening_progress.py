"""Concurrent requests against the real authenticated Flask progress route."""
import json
from concurrent.futures import ThreadPoolExecutor
from threading import Event

from flask import request


def test_overlapping_progress_updates_keep_both_books(monkeypatch, tmp_path):
    monkeypatch.setenv("LISTEN_DATA_DIR", str(tmp_path))
    monkeypatch.setenv("LISTEN_DISABLE_TRANSFER_MONITOR", "1")
    monkeypatch.setenv("LISTEN_DISABLE_UPDATE_CHECK", "1")
    from listen_app import goodreads_sync
    from listen_app.server import create_app

    tracking = tmp_path / "listening-progress.json"
    monkeypatch.setattr(goodreads_sync, "TRACKING", tracking)
    goodreads_sync.save(tracking, {"previous": {"state": "finished", "updated_at": 1}})
    app = create_app()
    app.config.update(BOUND_PORT=58432, TESTING=True)
    headers = {"X-Listen-Token": app.config["SERVICE_TOKEN"]}
    first_read, second_read, second_started, release_first = (Event() for _ in range(4))
    original_read = goodreads_sync.read

    def coordinated_read(path, default):
        snapshot = original_read(path, default)
        if path == tracking and request.path == "/reading/track":
            if request.get_json()["key"] == "alpha":
                first_read.set()
                assert release_first.wait(5), "Timed out waiting for the other request"
            else:
                second_read.set()
        return snapshot

    monkeypatch.setattr(goodreads_sync, "read", coordinated_read)

    def post(key, state):
        if key == "beta":
            second_started.set()
        # Flask clients and request contexts are independent per thread.
        with app.test_client(use_cookies=False) as client:
            response = client.post("/reading/track", base_url="http://127.0.0.1:58432",
                                   headers=headers, json={"key": key, "value": state})
            return response.status_code, response.json

    with ThreadPoolExecutor(max_workers=2) as pool:
        first = pool.submit(post, "alpha", "listening")
        try:
            assert first_read.wait(5)
            second = pool.submit(post, "beta", "finished")
            assert second_started.wait(5)
            # Without transaction serialization, beta can read and commit while
            # alpha holds an obsolete snapshot. Make that ordering deterministic.
            if second_read.wait(1):
                assert second.result(timeout=5) == (200, {"ok": True})
        finally:
            release_first.set()
        assert first.result(timeout=5) == (200, {"ok": True})
        assert second.result(timeout=5) == (200, {"ok": True})

    stored = json.loads(tracking.read_text())
    assert {key: row["state"] for key, row in stored.items()} == {
        "previous": "finished", "alpha": "listening", "beta": "finished"
    }
