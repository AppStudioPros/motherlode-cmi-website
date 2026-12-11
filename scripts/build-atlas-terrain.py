"""Rebuild local WGS84 terrain from public Mapzen Terrarium elevation tiles."""
import base64
import concurrent.futures
import json
import math
from pathlib import Path
import tempfile
import time
import urllib.request

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CACHE = Path(tempfile.gettempdir()) / "motherlode-terrarium"
SOURCE = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium"
LEGACY_SIZE = 55
DETAIL_SIZE = 193


def fetch_tile(key):
    zoom, x, y = key
    path = CACHE / f"{zoom}-{x}-{y}.png"
    for attempt in range(4):
        try:
            if not path.exists():
                with urllib.request.urlopen(f"{SOURCE}/{zoom}/{x}/{y}.png", timeout=30) as response:
                    data = response.read()
                with tempfile.NamedTemporaryFile(dir=CACHE, delete=False) as handle:
                    handle.write(data)
                Path(handle.name).replace(path)
            with Image.open(path) as image:
                if image.size != (256, 256):
                    raise ValueError(f"Unexpected tile dimensions for {key}")
                return key, image.convert("RGB")
        except (OSError, ValueError):
            if attempt == 3:
                raise
            path.unlink(missing_ok=True)
            time.sleep(1 + attempt)


def bounds_for(points, margin):
    west = min(lon for _, lon in points)
    east = max(lon for _, lon in points)
    south = min(lat for lat, _ in points)
    north = max(lat for lat, _ in points)
    cx, cy = (west + east) / 2, (south + north) / 2
    cos_lat = math.cos(math.radians(cy))
    span = 1.32 * max((east - west) * cos_lat, north - south, margin)
    return dict(w=cx - span/2/cos_lat, e=cx + span/2/cos_lat, s=cy - span/2, n=cy + span/2)


def grid_values(bounds, size, interpolate):
    west, east, north, south = (bounds[f] for f in ("w", "e", "n", "s"))
    zoom = max(1, min(13, math.ceil(math.log2(size * 360 / (256 * (east - west))))))
    extent = (2**zoom) * 256
    # Texels describe pixel centres. The old 55-point grid uses the original
    # nearest-pixel lookup to keep previous published point values reproducible.
    offset = 0.5 if interpolate else 0
    xs = [((west + (east-west)*c/(size-1) + 180) / 360) * extent - offset for c in range(size)]
    ys = []
    for r in range(size):
        lat = math.radians(north - (north-south)*r/(size-1))
        ys.append((1-math.asinh(math.tan(lat))/math.pi)/2 * extent - offset)
    apron = int(interpolate)
    tiles_x = range(math.floor(xs[0])//256, (math.floor(xs[-1])+apron)//256 + 1)
    tiles_y = range(math.floor(ys[0])//256, (math.floor(ys[-1])+apron)//256 + 1)
    keys = [(zoom, x, y) for x in tiles_x for y in tiles_y]
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        images = dict(pool.map(fetch_tile, keys))
    pixels = {(x, y): image.load() for (_, x, y), image in images.items()}

    def elevation(x, y):
        r, g, b = pixels[x//256, y//256][x%256, y%256]
        return r*256 + g + b/256 - 32768

    values = []
    for py in ys:
        y = math.floor(py)
        fy = py-y
        for px in xs:
            x = math.floor(px)
            value = elevation(x, y)
            if interpolate:
                fx = px-x
                upper = value + fx*(elevation(x+1, y)-value)
                bottom_left = elevation(x, y+1)
                lower = bottom_left + fx*(elevation(x+1, y+1)-bottom_left)
                value = upper + fy*(lower-upper)
            values.append(round(value))
    return values


def encode_detail(values, size):
    """Row-wise signed deltas, each written as a zigzag unsigned LEB128."""
    encoded = bytearray()
    for row in range(size):
        previous = 0
        for value in values[row*size:(row+1)*size]:
            delta = value - previous
            previous = value
            number = 2*delta if delta >= 0 else -2*delta-1
            while number >= 128:
                encoded.append((number & 127) | 128)
                number >>= 7
            encoded.append(number)
    return base64.b64encode(encoded).decode("ascii")


def write_grid(name, points, margin):
    bounds = bounds_for(points, margin)
    values = grid_values(bounds, LEGACY_SIZE, False)
    detail = grid_values(bounds, DETAIL_SIZE, True)
    payload = dict(**bounds, size=LEGACY_SIZE, values=values, detail={
        "size": DETAIL_SIZE, "encoding": "row-delta-zigzag-v1", "data": encode_detail(detail, DETAIL_SIZE),
    })
    path = ROOT / "public" / "atlas" / f"{name}.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, mode="w", delete=False) as handle:
        handle.write(json.dumps(payload, separators=(",", ":")) + "\n")
    Path(handle.name).replace(path)


def main():
    CACHE.mkdir(exist_ok=True)
    records = json.loads((ROOT / "src/app/demo/_data/mines-seed.json").read_text())
    for record in records:
        write_grid(record["id"], [(record["lat"], record["lng"])], .058)
    write_grid("overview", [(r["lat"], r["lng"]) for r in records], .20)


if __name__ == "__main__":
    main()
