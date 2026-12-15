"""Check the paired public map labels. Geometry rebuilds keep these reviewed pairs."""
from hashlib import sha256
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LAYERS = ('sea', 'geo', 'places', 'areas', 'waters')
# An upstream rename or ID change requires explicit reconciliation before rebuilding.
INPUT_IDS = "be95a7cbbea486119d3d19104c4e82eb289797a0e3932b05db2913fa0a4ad287"
PUBLIC_PAIRS = "096d7643caffac1e30f128624f067e4f1ef6748c3dec6c4a819aaccb96b2fb99"


def digest(data):
    return sha256(json.dumps(data, ensure_ascii=False, separators=(',', ':')).encode()).hexdigest()


def read_data(path, name):
    data = path.read_text(encoding='utf-8').split('\n', 1)[1].strip()
    prefix = f'const {name} = '
    if not data.startswith(prefix) or not data.endswith(';'):
        raise ValueError(f'Unexpected JS format in {path.name}')
    return json.loads(data[len(prefix):-1])


def checked_pairs():
    atlas = read_data(ROOT / 'src/atlas.js', 'GEO_DATA')
    names = read_data(ROOT / 'src/placenames.js', 'PLACE_NAMES')
    labels = {k: atlas[k][1] for k in LAYERS}
    for k, table in labels.items():
        if len(table) != len(names[k]):
            raise ValueError(f'ID count mismatch in {k}')
        for i, row in enumerate(table[1:], 1):
            cn = row[0]
            if k == 'areas' and len(row) > 2:
                if not names['cores'].get(row[2]):
                    raise ValueError(f'Unknown region in {k} {i}')
                cn = cn or row[2]
            if bool(cn) != bool(names[k][i]):
                raise ValueError(f'Unpaired name in {k} {i}')
    if digest([labels, names]) != PUBLIC_PAIRS:
        raise ValueError('Map labels changed. Review both languages and update PUBLIC_PAIRS.')
    return labels


def preserve_labels(data):
    if digest({k: data[k][1] for k in LAYERS}) != INPUT_IDS:
        raise ValueError('Map inputs changed. Reconcile feature IDs before rebuilding.')
    labels = checked_pairs()
    for k in LAYERS:
        data[k][1] = labels[k]


if __name__ == '__main__':
    print('PASS', sum(len(v) - 1 for v in checked_pairs().values()), 'paired map slots')
