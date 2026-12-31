"""Measure Discover's local matching and Flask response with synthetic data only."""
import argparse
import os
from pathlib import Path
from statistics import median
import sys
import tempfile
from time import perf_counter
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))


def run(rounds):
    with tempfile.TemporaryDirectory(prefix='listen-discover-qa-') as folder:
        os.environ.update(LISTEN_DATA_DIR=folder, LISTEN_DISABLE_TRANSFER_MONITOR='1',
                          LISTEN_DISABLE_UPDATE_CHECK='1')
        from listen_app import clients, settings
        from listen_app.discovery import STORE
        from listen_app.goodreads_sync import library_tracking
        from listen_app.server import create_app

        books = [dict(title=f'Synthetic Volume {i}', author='Fixture Writer',
                      shelf='to-read', color='moss', goodreads='', cover='', rating='')
                 for i in range(500)]
        # Half of the books have a matching provider row. Every match is after
        # a number of unrelated names, so the old nested scan has meaningful work.
        rows = [dict(name=f'Unrelated Fixture {i}', progress=0.5) for i in range(750)]
        rows += [dict(name=f'SYNTHETIC Volume {i} audio', progress=0.5) for i in range(250)]
        settings.atomic_json(STORE, books)
        app = create_app()
        app.config['BOUND_PORT'] = 58432
        client = app.test_client()
        headers = {'X-Listen-Token': app.config['SERVICE_TOKEN']}
        core, route = [], []
        with patch.object(clients, 'torrents', return_value=rows) as provider:
            for iteration in range(rounds + 1):
                fixture = [dict(book) for book in books]
                start = perf_counter()
                result = library_tracking(fixture)
                core_elapsed = perf_counter() - start
                assert sum(bool(book['audio_status']) for book in result) == 250
                start = perf_counter()
                response = client.get('/discover', base_url='http://127.0.0.1:58432',
                                      headers=headers)
                route_elapsed = perf_counter() - start
                assert response.status_code == 200
                assert response.data.count(b'class="audio-match"') == 250
                if iteration:
                    core.append(core_elapsed * 1000)
                    route.append(route_elapsed * 1000)
        assert provider.call_count == 2 * (rounds + 1)
        print(f'500 books, 1,000 synthetic rows, {rounds} measured iterations after warm-up')
        print(f'library_tracking median: {median(core):.3f} ms')
        print(f'/discover render median: {median(route):.3f} ms')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--rounds', type=int, default=5)
    args = parser.parse_args()
    if args.rounds < 1:
        parser.error('rounds must be positive')
    run(args.rounds)
