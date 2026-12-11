#!/usr/bin/env python3
"""Import individually licensed browser games into GC's local arcade."""
import json, re, shutil, subprocess, tempfile, urllib.request
from pathlib import Path

GAMES = [
("hextris-lite","Hextris","Puzzle · rotate falling hexagon tiles","🔶","GPL-3.0","https://github.com/attogram/hextris-lite.git","index.html"),
("tower","Tower Stack","Arcade · stack blocks with perfect timing","🗼","MIT","https://github.com/iamkun/tower_game.git","index.html"),
("clumsy-bird","Clumsy Bird","Arcade · flap through obstacles","🐤","GPL-3.0","https://github.com/ellisonleao/clumsy-bird.git","index.html"),
("fire-n-ice","Fire and Ice","Platformer · classic pixel adventure","🔥","MIT","https://github.com/eugenioenko/fire-n-ice.git","index.html"),
("hyperspace-garbage-collection","Hyperspace Cleanup","Arcade · collect space junk","🛰️","MIT","https://github.com/razh/game-off-2013","index.html"),
("pacman-lite","Pac-Man","Maze · collect dots and avoid ghosts","👻","GPL-3.0","https://github.com/attogram/pacman-lite.git","index.html"),
("twisty-polyhedra","Twisty Polyhedra","Puzzle · rotate 3D shapes","🔷","GPL-3.0","https://github.com/aditya-r-m/twisty-polyhedra.git","index.html"),
("html5-hearts","Hearts","Cards · win tricks and avoid hearts","♥️","BSD-3-Clause","https://github.com/yyjhao/html5-hearts.git","index.html"),
("EightQueens","Eight Queens","Logic · place queens safely","♛","MIT","https://github.com/attogram/EightQueens.git","public/index.html"),
("chess","Chess","Board · challenge the computer","♟️","MIT","https://github.com/attogram/chess.git","index.html"),
("html5-asteroids","Asteroids","Arcade · survive the asteroid field","☄️","MIT","https://github.com/dmcinnes/HTML5-Asteroids.git","index.html"),
("missile-game","Missile Command","Arcade · defend your cities","🚀","AGPL-3.0","https://github.com/bwhmather/missile-game.git","index.html"),
("ns-shaft","NS-Shaft","Arcade · descend without falling","🕳️","Apache-2.0","https://github.com/iPel/NS-SHAFT.git","index.html"),
("colorful-life","Colorful Life","Simulation · create living patterns","🌈","GPL-3.0","https://github.com/jaxry/colorful-life.git","index.html"),
("life","Conway’s Life","Simulation · build cellular automata","🧫","BSD-2-Clause","https://github.com/copy/life.git","index.html"),
("javascript-piano","Browser Piano","Music · play notes on a virtual piano","🎹","MIT","https://github.com/mrcoles/javascript-piano.git","index.html"),
("chordomatic","Chordomatic","Music · explore chords and progressions","🎼","GPL-3.0","https://github.com/kiprobinson/chordomatic.git","app/index.html"),
("classic-pool","Classic Pool","Sports · line up your shots","🎱","MIT","https://github.com/henshmi/Classic-Pool-Game.git","index.html"),
("hexgl-lite","HexGL","Racing · high-speed futuristic racing","🏁","MIT","https://github.com/attogram/HexGL-lite.git","index.html"),
]

def run(args, cwd=None):
    return subprocess.check_output(args, cwd=cwd, text=True).strip()

def patch_file(path, slug):
    try:
        text = path.read_text(encoding="utf-8")
    except (UnicodeDecodeError, OSError):
        return
    if slug == "tower":
        text = re.sub(r'<script async src="https://www\.googletagmanager\.com/gtag/js[^"]*"></script><script>.*?</script>', "", text, flags=re.S)
    if slug == "fire-n-ice":
        text = re.sub(r'<link[^>]+(?:fonts\.googleapis\.com|fonts\.gstatic\.com)[^>]*>', "", text, flags=re.I)
    if slug == "html5-hearts":
        text = re.sub(r'<script>\s*\(function\(i,s,o,g,r,a,m\).*?</script>', "", text, flags=re.S)
        text = re.sub(r'<img[^>]+s3\.amazonaws\.com/github/ribbons[^>]*>', "", text, flags=re.I)
    if slug == "ns-shaft":
        text = re.sub(r'<script>\s*~function\(\)\{.*?var Game = window\.Game;.*?</script>', "", text, flags=re.S)
        text = re.sub(r'<img[^>]+static\.fouryes\.com/smile\.gif[^>]*>', "", text, flags=re.I)
    if slug == "javascript-piano":
        text = re.sub(r'<a href="https://twitter\.com/share"[^>]*>.*?</a>\s*<script>!function\(d,s,id\).*?</script>', "", text, flags=re.S)
    if slug == "chordomatic":
        text = text.replace("https://ajax.googleapis.com/ajax/libs/jquery/3.2.1/jquery.min.js", "vendor/jquery-3.2.1.min.js")
        text = re.sub(r'<link[^>]+(?:fonts\.googleapis\.com|fonts\.gstatic\.com)[^>]*>', "", text, flags=re.I)
    if slug == "classic-pool":
        text = text.replace(".script('script/", ".script('/games/classic-pool/script/")
    path.write_text(text, encoding="utf-8")

def main():
    root = Path("games")
    added = []
    with tempfile.TemporaryDirectory() as tmp:
        for slug, name, desc, icon, licence, url, entry in GAMES:
            out = root / slug
            if not out.exists() or (slug == "fire-n-ice" and not (out / "assets").exists()):
                if out.exists():
                    shutil.rmtree(out)
                repo = Path(tmp) / slug
                subprocess.run(["git", "clone", "--depth", "1", url, str(repo)], check=True)
                source_entry = repo / entry
                if not source_entry.is_file():
                    raise FileNotFoundError(source_entry)
                source_root = source_entry.parent
                if slug == "fire-n-ice":
                    subprocess.run(["npm", "install", "--ignore-scripts", "--no-audit", "--no-fund"], cwd=repo, check=True)
                    subprocess.run(["npm", "run", "build"], cwd=repo, check=True)
                    shutil.copytree(repo / "dist", out, ignore=shutil.ignore_patterns(".DS_Store"))
                    shutil.copy2(repo / "LICENSE", out / "LICENSE")
                    shutil.copytree(repo / "src", out / "source", ignore=shutil.ignore_patterns("__tests__"))
                else:
                    shutil.copytree(source_root, out, ignore=shutil.ignore_patterns(".git", ".github", "node_modules", ".DS_Store"))
                    if source_root != repo:
                        for item in repo.iterdir():
                            if item.is_file() and item.name.lower().startswith(("license", "copying")):
                                shutil.copy2(item, out / item.name)
                    if source_entry.name != "index.html":
                        (out / source_entry.name).rename(out / "index.html")
                commit = run(["git", "rev-parse", "HEAD"], repo)
                (out / "SOURCE.md").write_text(
                    f"# {name}\n\nUpstream: {url}\nPinned upstream commit: {commit}\n"
                    f"Declared licence: {licence}\nThe original licence/copyright file is retained here.\n"
                    "All playable files are hosted by GC.\n", encoding="utf-8")
                for file in out.rglob("*"):
                    if file.is_file() and file.suffix.lower() in (".html", ".htm", ".css"):
                        patch_file(file, slug)
                if slug == "chordomatic":
                    vendor = out / "vendor"
                    vendor.mkdir(exist_ok=True)
                    urllib.request.urlretrieve("https://code.jquery.com/jquery-3.2.1.min.js", vendor / "jquery-3.2.1.min.js")
            added.append((slug, name, desc, icon, licence, url))
    # Reapply compatibility patches even when game files already exist in the branch.
    for game_dir in root.iterdir():
        if not game_dir.is_dir() or game_dir.name == "vendor":
            continue
        for file in game_dir.rglob("*"):
            if file.is_file() and file.suffix.lower() in (".html", ".htm", ".css"):
                patch_file(file, game_dir.name)
    # Vercel cleanUrls removes /index.html; pin every game page's asset base.
    for game_dir in root.iterdir():
        if not game_dir.is_dir() or game_dir.name == "vendor":
            continue
        for page in list(game_dir.rglob("*.html")) + list(game_dir.rglob("*.htm")):
            try:
                page_text = page.read_text(encoding="utf-8")
            except (UnicodeDecodeError, OSError):
                continue
            base_tag = f'<base href="/games/{game_dir.name}/">'
            if re.search(r'<base\b', page_text, flags=re.I):
                page_text = re.sub(r'<base\b[^>]*>', base_tag, page_text, count=1, flags=re.I)
            else:
                page_text = re.sub(r'(<head\b[^>]*>)', r'\1\n    ' + base_tag, page_text, count=1, flags=re.I)
            page.write_text(page_text, encoding="utf-8")
    hub = root / "index.html"
    html = hub.read_text(encoding="utf-8")
    marker = '["word-game","Word Search","Words · find every word","🔤"]\n];'
    if marker in html:
        rows = ",\n".join(json.dumps([slug, name, desc, icon], ensure_ascii=False) for slug, name, desc, icon, _, _ in added)
        html = html.replace(marker, '["word-game","Word Search","Words · find every word","🔤"],\n' + rows + "\n];")
        hub.write_text(html, encoding="utf-8")
    elif not all(f'"{slug}"' in html for slug, *_ in added):
        raise RuntimeError("Expected game catalogue insertion point not found")
    readme = ["# GC local game library", "", "## GC local games plus Hypackel catalog", "",
        "GC hosts 43 local games and integrates the complete 357-title Hypackel classic catalogue via games/hypackel-catalog.json. Hypackel-hosted titles launch from the authorized upstream host; 19 additional independent open-source titles are locally hosted.", "", "## Additional imports", ""]
    for slug, name, desc, icon, licence, url in added:
        readme.append(f"- {name} ({slug}) — {licence} — {url.removesuffix('.git')}")
    readme += ["", "## Existing original games", "",
        "The original 24 titles are from bytenimble/free-html5-games under MIT. Their licence is retained in vendor/HTML5-Games-Studio-LICENSE.txt.", "",
        "## Licensing and hosting", "",
        "Each imported folder contains SOURCE.md with its upstream URL and pinned commit, plus the original licence/copyright file. GPL and AGPL source files and notices are retained. Optional analytics and remote decorative assets are removed where practical; gameplay assets are served locally.", "",
        "Hypackel permission was confirmed by the user. The complete 357-entry classic catalogue is integrated through games/hypackel-catalog.json and launches from Hypackel’s authorized hosted origin; the full upstream asset repository is not duplicated into Vercel because it is multi-gigabyte. The 19 independent open-source games above remain locally hosted by GC."]
    (root / "README.md").write_text("\n".join(readme) + "\n", encoding="utf-8")

if __name__ == "__main__":
    main()
