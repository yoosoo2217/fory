"""화면 시안(정적 HTML)을 data/stages.json(꽃 정보 missions, 단계 stages)에 맞춰 다시 만든다.

다시 만드는 것: stages-01~11.html(stages-02.html 모양을 본뜸), map.html의 꽃 자리와 길,
collection.html의 꽃 카드, complete.html의 스티커 줄, stage-sheet.html(전체 단계 설계도).
꽃이나 단계를 바꾼 뒤 `python tools/build_mockups.py` 를 실행하면 된다.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from build_stages import paths  # 같은 풀이기를 써서 설계도의 정답 줄을 만든다

# 그림 기호(index.html)와 숲 지도 자리(src/screens/map.js)는 게임 코드에서 읽는다
APP = "".join(f.read_text(encoding="utf-8") for f in [ROOT / "index.html", *sorted((ROOT / "src").rglob("*.js"))])
MAPJS = (ROOT / "src/screens/map.js").read_text(encoding="utf-8")  # 숲 지도 자리·포리·버튼 위치
DATA = json.loads((ROOT / "data/stages.json").read_text(encoding="utf-8"))
STAGES = DATA["stages"]
K = {s["id"]: s["intro"] for s in STAGES}
SYM = dict(re.findall(r'<symbol id="(\w+)" viewBox="0 0 64 64">(.*?)</symbol>', APP))
M = {int(k): v for k, v in DATA["missions"].items()}
N = len(M)
assert N >= 2 and len(STAGES) == 4 * N, (N, len(STAGES))

DESIGN = ROOT / "public/design"
def read(name): return (DESIGN / name).read_text(encoding="utf-8")
def write(name, s): (DESIGN / name).write_text(s, encoding="utf-8"); print("  ", name)
def pad(m): return f"{m:02d}"
def sub1(pat, rep, s, flags=0):
    out, n = re.subn(pat, rep, s, count=1, flags=flags)
    assert n == 1, f"못 찾음: {pat[:60]}"
    return out

def batchim(word):
    c = word.strip()[-1]
    if c.isdigit(): return c in "013678"  # 영 일 삼 육 칠 팔
    return 0xAC00 <= ord(c) <= 0xD7A3 and (ord(c) - 0xAC00) % 28 != 0
def ga(w): return w + ("이" if batchim(w) else "가")
def eul(w): return w + ("을" if batchim(w) else "를")

def tint(hexc, k=0.78):
    r, g, b = (int(hexc[i:i + 2], 16) for i in (1, 3, 5))
    return "#%02X%02X%02X" % tuple(round(v + (255 - v) * k) for v in (r, g, b))

def symbol(sid, as_id=None):
    return f'<symbol id="{as_id or sid}" viewBox="0 0 64 64">{SYM[sid]}</symbol>'

def put_symbols(html, ids):
    """defs 안의 꽃 기호를 게임(index.html) 것으로 바꾸거나 넣는다."""
    for sid in ids:
        html = re.sub(rf'<symbol id="{sid}" viewBox="[^"]*">.*?</symbol>\n?', "", html, flags=re.S)
    return html.replace("<defs>\n", "<defs>\n" + "\n".join(symbol(s) for s in ids) + "\n", 1)

def petalflower(done, petal, line):
    c = "".join(f'<circle cx="{x}" cy="{y}" r="21" fill="{petal}" stroke="{line}" stroke-width="3"/>' if i < done else
                f'<circle cx="{x}" cy="{y}" r="21" fill="none" stroke="#9AAFD2" stroke-width="3" stroke-dasharray="6 6"/>'
                for i, (x, y) in enumerate([(48, 22), (74, 48), (48, 74), (22, 48)]))
    return (f'<symbol id="petalflower" viewBox="0 0 96 96"><g filter="url(#crayon)">{c}<circle cx="48" cy="48" r="14" '
            f'fill="#FFFFFF" stroke="#1F3E8C" stroke-width="3"/><circle cx="48" cy="48" r="8" fill="#F2C230"/></g></symbol>')

# ---------- 단계 고르기 (미션마다 한 장) ----------
DEMO = {m: [1, 2, 3, 0][(m - 1) % 4] for m in M}  # 시안마다 보여 줄 '마친 단계 수'
DEMO[1] = 1  # 숲 지도 시안과 맞춤

def stages_page(tpl, m):
    d, done = M[m], DEMO[m]
    s = sub1(r'<img src="../assets/[a-z]+\.jpg" alt="[^"]*" style="([^"]*?)object-position: [^;]*;',
             f'<img src="../assets/{d["img"]}" alt="{d["name"]} 꽃밭" style="\\1object-position: {d["pos"]};', tpl)
    s = sub1(r'(color: #34507A">)미션 \d+ · [^<]*', rf"\g<1>미션 {pad(m)} · {d['season']}", s)
    s = sub1(r"(font-size: 30px; line-height: 1.1; color: )#\w+\">[^<]*", f'\\g<1>{d["color"]}">{d["title"]}', s)
    s = sub1(r'<symbol id="petalflower".*?</symbol>', petalflower(done, d["petal"], d["line"]), s, re.S)
    s = sub1(r'aria-label="꽃잎 4장 중 \d장을 모았어요"', f'aria-label="꽃잎 4장 중 {done}장을 모았어요"', s)
    s = sub1(r"꽃잎 \d / 4", f"꽃잎 {done} / 4", s)
    left = "네 단계를 모두 마치면" if done == 0 else f"{'한두세'[3 - done]} 단계만 더 가면"
    s = sub1(r'(word-break: keep-all">)[^<]*<br>[^<]*(피어나요</div>)', f"\\g<1>{left}<br>{ga(d['name'])} \\2", s)
    s = sub1(r'(<use href="#rabbit" width="60" height="60"/></svg>\n<div [^>]*>)[^<]*', f"\\g<1>{d['say']}", s)
    cards = re.findall(r'<div class="stage(?: lockcard)?">.*?\n</div>\n</div>\n', s, re.S)
    assert len(cards) == 4
    done_t, cur_t, lock_t = cards[0], next(c for c in cards if "지금 도전" in c), cards[-1]
    new = []
    for k, st in enumerate([x for x in STAGES if x["mission"] == m]):
        t = done_t if k < done else cur_t if k == done else lock_t
        t = re.sub(r'(class="no"[^>]*>)[^<]*', rf"\g<1>{st['id']}", t, 1)
        t = re.sub(r"(font-size: 26px; color: #\w+\">)[^<]*", rf"\g<1>{st['name']}", t, 1)
        t = re.sub(r"(font-size: 19px; font-weight: 500;[^>]*>)[^<]*", rf"\g<1>{K[st['id']]}", t, 1)
        t = re.sub(r">[^<>]*마치면 열려요<", f">{eul(f'{m}-{k}')} 마치면 열려요<", t)
        new.append(t)
    i, j = s.index(cards[0]), s.index(cards[-1]) + len(cards[-1])
    return s[:i] + "\n".join(new) + s[j:]

# ---------- 숲 지도 ----------
SPOTS = {int(k): (int(x), int(y)) for k, x, y in re.findall(r"(\d+):\[(\d+),(\d+)\]", re.search(r"const SPOTS = \{(.*?)\};", MAPJS)[1])}
assert sorted(SPOTS) == list(M), "src/screens/map.js 의 SPOTS 와 stages.json 의 꽃 수가 다름"
MAP_START = tuple(int(v) for v in re.search(r"const MAP_START = \[(\d+), (\d+)\]", MAPJS).groups())
# 게임 코드의 숲 지도 그림 위치(포리, 토끼, 모험 시작 버튼)를 읽어 시안에도 똑같이 둔다
MAP_GIRL = re.search(r"left:(\d+)px;top:(\d+)px\">\$\{pori\(84", MAPJS).groups()
MAP_RABBIT = re.search(r"left:(\d+)px;top:(\d+)px;transform:scaleX\(-1\)\">\$\{bunny\(58", MAPJS).groups()
MAP_BTN = re.search(r'class="btn" style="position:absolute;left:(\d+)px;top:(\d+)px;width:(\d+)px;height:(\d+)px;font-size:(\d+)px', MAPJS).groups()
DECOR = [(1110, 250, 34), (60, 330, 30), (410, 425, 28), (700, 200, 30)]  # 시안의 꽃 장식: 길·이름표와 안 겹치는 자리

def smooth_path(pts):
    """src/screens/map.js smoothPath()와 같은 캣멀-롬 곡선."""
    d = f"M{pts[0][0]} {pts[0][1]}"
    f = lambda v: f"{v:g}"
    for i in range(len(pts) - 1):
        p0, p1, p2 = pts[max(i - 1, 0)], pts[i], pts[i + 1]
        p3 = pts[i + 2] if i + 2 < len(pts) else p2
        d += (f" C{f(p1[0] + (p2[0] - p0[0]) / 6)} {f(p1[1] + (p2[1] - p0[1]) / 6)}, "
              f"{f(p2[0] - (p3[0] - p1[0]) / 6)} {f(p2[1] - (p3[1] - p1[1]) / 6)}, {p2[0]} {p2[1]}")
    return d

def map_page(s):
    d = smooth_path([MAP_START] + [SPOTS[m] for m in M])  # src/screens/map.js go.map()과 같은 길
    s = re.sub(r'(<svg width="1200" height="646"[^>]*><g filter="url\(#crayon\)">.*?)</g></svg>',
               lambda mm: re.sub(r' d="[^"]*"', f' d="{d}"', mm[1]) + "</g></svg>", s, count=1, flags=re.S)
    spots = []
    for m, (cx, cy) in SPOTS.items():
        cur, size = m == 1, 112 if m == 1 else 96
        on = DEMO[1] if cur else 0
        ring = (f'<div style="position: absolute; left: -10px; top: -10px; width: {size + 20}px; height: {size + 20}px; box-sizing: border-box; '
                f'border: 5px dashed #F2C230; border-radius: 50%; filter: url(#crayon)"></div>\n') if cur else ""
        dots = "".join(f'<i style="background: {M[m]["petal"]}"></i>' if i < on else '<i class="off"></i>' for i in range(4))
        no_style = ' style="background: #F7D44C"' if cur else ""
        tag_bg = "; background: #F7D44C" if cur else ""
        spots.append(
            f'<a href="stages-{pad(m)}.html" class="spot" aria-label="미션 {pad(m)} {M[m]["title"]}, 단계 고르기" '
            f'style="left: {cx - size // 2}px; top: {cy - size // 2}px; width: {size}px; height: {size}px">\n{ring}'
            f'<img src="../assets/{M[m]["img"]}" alt="{M[m]["name"]} 꽃밭" style="object-position: {M[m]["pos"]}">\n<div class="ring"></div>\n'
            f'<div class="no"{no_style}>{m}</div>\n</a>\n'
            f'<div class="tag" style="left: {cx}px; top: {cy + 60}px; transform: translateX(-50%){tag_bg}">'
            f'{M[m]["name"]}<span class="petals" role="img" aria-label="꽃잎 4장 중 {on}장">{dots}</span></div>\n')
    # 꼬리표의 동그라미 → 게임과 같은 꽃잎 모양
    s = re.sub(r'\.petals\{[^\n]*\n\.petals i\{[^\n]*\n(?:\.petals i:nth[^\n]*\n)?',
               '.petals{display:flex;gap:1px;align-items:flex-end}\n'
               '.petals i{width:11px;height:17px;box-sizing:border-box;border-radius:50% 50% 50% 50%/62% 62% 38% 38%;border:2px solid #1F3E8C;display:block;transform-origin:50% 100%}\n'
               '.petals i:nth-child(1){transform:rotate(-22deg)}.petals i:nth-child(2){transform:rotate(-7deg)}.petals i:nth-child(3){transform:rotate(7deg)}.petals i:nth-child(4){transform:rotate(22deg)}\n', s, 1)
    i = s.index('<a href="stages-01.html" class="spot"')
    j = s.index('<a href="stages-01.html" class="btn"')
    s = s[:i] + "\n".join(spots) + "\n" + s[j:]
    s = re.sub(r'(style="position: absolute; left: )\d+px; top: \d+px(" role="img" aria-label="포리"><use href="#girl")', rf"\g<1>{MAP_GIRL[0]}px; top: {MAP_GIRL[1]}px\2", s, 1)
    s = re.sub(r'(style="position: absolute; left: )\d+px; top: \d+px(?:; transform: scaleX\(-1\))?(" role="img" aria-label="토끼 친구"><use href="#rabbit")', rf"\g<1>{MAP_RABBIT[0]}px; top: {MAP_RABBIT[1]}px; transform: scaleX(-1)\2", s, 1)
    s = re.sub(r'(class="btn" style="position: absolute; left: )\d+px; top: \d+px; width: \d+px; height: \d+px; font-size: \d+px', rf"\g<1>{MAP_BTN[0]}px; top: {MAP_BTN[1]}px; width: {MAP_BTN[2]}px; height: {MAP_BTN[3]}px; font-size: {MAP_BTN[4]}px", s, 1)
    deco = re.findall(r'<svg width="\d+" height="\d+" style="position: absolute; left: \d+px; top: \d+px" aria-hidden="true"><use href="#flower"[^\n]*\n', s)
    assert len(deco) == len(DECOR), len(deco)
    new = "".join(f'<svg width="{w}" height="{w}" style="position: absolute; left: {x}px; top: {y}px" aria-hidden="true"><use href="#flower" width="{w}" height="{w}"/></svg>\n' for x, y, w in DECOR)
    i = s.index(deco[0]); j = s.index(deco[-1]) + len(deco[-1])
    s = s[:i] + new + s[j:]
    return re.sub(r">1 / \d+<", f">1 / {N}<", s)

# ---------- 꽃 도감 ----------
def collection_page(s):
    cards = []
    for m, d in M.items():
        got = m == 1
        head = (f'<div style="display: flex; align-items: center; justify-content: space-between">\n'
                f'<div style="font-size: 16px; font-weight: 700; color: #34507A">미션 {pad(m)} · {d["season"]}</div>\n'
                + ('<svg width="24" height="24" viewBox="0 0 28 28" aria-label="모았어요" role="img"><circle cx="14" cy="14" r="12" fill="#2A7D3A"/>'
                   '<path d="M8 14.5 L12.5 19 L20 10" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
                   if got else '<svg width="24" height="24" viewBox="0 0 64 64" aria-label="아직 못 모았어요" role="img"><use href="#lock" width="64" height="64"/></svg>')
                + "\n</div>\n")
        stamp = (f'<div class="stamp">\n<div class="{"ring" if got else "lock"}"></div>\n'
                 f'<svg width="64" height="64" viewBox="0 0 64 64" style="position: absolute; left: 18px; top: 18px{"" if got else "; opacity: 0.3"}" '
                 + (f'role="img" aria-label="{d["name"]} 스티커"' if got else 'aria-hidden="true"')
                 + f'><use href="#{d["flower"]}" width="64" height="64"/></svg>\n</div>\n')
        name = (f'<div style="font-family: \'Jua\', sans-serif; font-size: 24px; color: {"#1F3E8C" if got else "#6C80A8"}; line-height: 1.1; text-align: center">{d["name"]}</div>\n'
                f'<div style="font-size: 16px; font-weight: 700; line-height: 1.35; text-align: center; word-break: keep-all{"" if got else "; color: #4A5C7A"}">{d["title"]}</div>\n')
        btn = ('<a href="story.html" style="margin-top: auto; display: flex; align-items: center; justify-content: center; height: 44px; background: #2A7D3A; '
               'border: 3px solid #1D4D27; border-radius: 999px; color: #FFFFFF; font-size: 17px; font-weight: 700">이야기 다시 보기</a>' if got else
               '<div style="margin-top: auto; display: flex; align-items: center; justify-content: center; height: 44px; border: 3px dashed #9AAFD2; '
               'border-radius: 999px; color: #4A5C7A; font-size: 17px; font-weight: 700">아직 잠겨 있어</div>')
        cards.append(f'<div class="card{"" if got else " locked"}">\n<div class="bg"></div>\n<div class="in">\n{head}{stamp}{name}{btn}\n</div>\n</div>\n')
    i = s.index('<div class="card')
    j = s.index('<div class="paper" style="height: 110px')
    s = s[:i] + "".join(cards) + "</div>\n" + s[j:]
    s = sub1(r'<div style="display: (?:flex|grid);[^"]*">\n+(?=<div class="card)',
             '<div style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 14px; flex: 1; min-height: 0">\n', s)
    s = sub1(r"\.stamp\{[^}]*\}", ".stamp{position:relative;width:100px;height:100px;align-self:center;flex-shrink:0}", s)
    s = re.sub(r">1 / \d+( 송이)?<", lambda mm: f">1 / {N}{mm[1] or ''}<", s)
    s = sub1(r'(<div style="width: )\d+(px; height: 100%; background: #2A7D3A">)', rf"\g<1>{round(220 / N)}\2", s)
    return put_symbols(s, sorted({d["flower"] for d in M.values()}))

# ---------- 모험 완료: 스티커 줄 ----------
def complete_page(s):
    row = [f'<div style="width: 32px; height: 32px; border-radius: 50%; background: #FFFFFF; border: 3px solid #1F3E8C; display: flex; align-items: center; '
           f'justify-content: center"><svg width="22" height="22" viewBox="0 0 64 64" aria-label="{M[1]["name"]}" role="img"><use href="#flower" width="64" height="64"/></svg></div>']
    row += [f'<div style="width: 32px; height: 32px; box-sizing: border-box; border-radius: 50%; border: 3px dashed #7C93C4" '
            f'aria-label="{M[m]["name"]} (아직 못 모았어요)" role="img"></div>' for m in list(M)[1:]]
    s = sub1(r'(포리의 꽃 도감 · 1 / )\d+(</div>\n<div style="display: flex; align-items: center; gap: )\d+px">\n.*?\n</div>\n',
             lambda mm: f"{mm[1]}{N}{mm[2]}5px\">\n" + "\n".join(row) + "\n</div>\n", s, re.S)
    return s

# ---------- 전체 단계 설계도 ----------
STEP = [(0, -1), (1, 0), (0, 1), (-1, 0)]
WORD = {"F": "앞으로", "L": "왼쪽", "R": "오른쪽"}
NEWB = {"R": "오른쪽으로 돌기", "L": "왼쪽으로 돌기", "REP": "반복"}

def pack_text(seq):
    """build_stages.packed()와 같은 셈으로, 가장 적은 블록이 되게 반복으로 묶은 글."""
    n = len(seq); best = [(0, "")] + [(99, "")] * n
    for i in range(1, n + 1):
        for j in range(i):
            seg = seq[j:i]
            cand = [(best[j][0] + len(seg), " ".join(WORD[c] for c in seg))]
            for b in range(1, len(seg) // 2 + 1):
                body, k = seg[:b], -(-len(seg) // b)
                if 2 <= k <= 9 and (body * k)[:len(seg)] == seg and (i == n or len(seg) % b == 0):
                    cand.append((best[j][0] + 1 + b, f"반복{k}({' '.join(WORD[c] for c in body)})"))
            c, t = min(cand)
            if c < best[i][0]: best[i] = (c, (best[j][1] + " " + t).strip())
    return best[n]

def walk(st, seq):
    (x, y), d, out = st["start"], st["dir"], []
    for c in seq:
        if c == "F":
            x, y = x + STEP[d][0], y + STEP[d][1]
            if [x, y] == st["goal"]: break
            out.append((x, y))
        else: d = (d + (1 if c == "R" else -1)) % 4
    return out

def sheet_cell(st, d):
    g = st["grid"]; c = 200 / g
    ps = paths(st)
    if "REP" in st["blocks"]: n, sol = min(pack_text(p) for p in ps)
    else: p = min(ps, key=len); n, sol = len(p), " ".join(WORD[x] for x in p)
    assert n == st["solutionBlocks"], (st["id"], n, st["solutionBlocks"])
    seq = next(p for p in ps if (pack_text(p)[0] if "REP" in st["blocks"] else len(p)) == n)
    a, b = d["board"]
    box = lambda x, y, k, o: f"left: {x * c + o * c:.1f}px; top: {y * c + o * c:.1f}px; width: {k * c:.1f}px; height: {k * c:.1f}px"
    h = [f'<div style="position: absolute; {box(x, y, .18, .41)}; border-radius: 50%; background: rgba(255,255,255,0.9)"></div>' for x, y in walk(st, seq)]
    h += [f'<div style="position: absolute; {box(x, y, .54, .23)}; border-radius: 50%; background: #5FAF55; border: 2px solid #1D4D27; box-sizing: border-box"></div>' for x, y in st["trees"]]
    gx, gy = st["goal"]; sx, sy = st["start"]
    h.append(f'<div style="position: absolute; {box(gx, gy, .84, .08)}; box-sizing: border-box; border: 3px solid #F2C230; border-radius: 7px"></div>')
    h.append(f'<div style="position: absolute; {box(gx, gy, .46, .27)}; border-radius: 50%; background: {d["petal"]}; border: 2px solid {d["line"]}; box-sizing: border-box"></div>')
    h.append(f'<div style="position: absolute; {box(sx, sy, .6, .2)}; box-sizing: border-box; border: 3px dashed #1F3E8C; border-radius: 50%; background: #FFFFFF"></div>')
    h.append(f'<svg width="{.39 * c:.1f}" height="{.39 * c:.1f}" viewBox="0 0 20 20" style="position: absolute; left: {sx * c + .305 * c:.1f}px; top: {sy * c + .305 * c:.1f}px; '
             f'transform: rotate({st["dir"] * 90}deg)" aria-hidden="true"><path d="M10 16 V5 M5 9 L10 4 L15 9" fill="none" stroke="#1F3E8C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>')
    badge = (f'<span style="background: #F7D44C; border: 2px solid #1F3E8C; border-radius: 999px; padding: 0 8px; font-size: 13px; white-space: nowrap">새 {NEWB[st["newBlock"]]}</span>'
             if st.get("newBlock") in NEWB else "")
    limit = f' · <span style="color: #8A4208">제한 {st["blockLimit"]}</span>' if st["blockLimit"] else ""
    return (f'<div style="display: flex; flex-direction: column; gap: 7px; width: 236px; flex-shrink: 0">'
            f'<div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap; row-gap: 3px">'
            f'<span style="background: {tint(d["petal"])}; border: 2.5px solid #1F3E8C; border-radius: 999px; padding: 1px 9px; font-family: \'Jua\', sans-serif; font-size: 16px; white-space: nowrap">{st["id"]}</span>'
            f'<span style="font-size: 18px; font-weight: 700; color: {d["color"]}; white-space: nowrap">{st["name"]}</span>{badge}</div>'
            f'<div style="position: relative; width: 200px; height: 200px; box-sizing: border-box; border: 3px solid #1F3E8C; border-radius: 12px; overflow: hidden; '
            f'background: conic-gradient({a} 25%, {b} 0 50%, {a} 0 75%, {b} 0); background-size: {2 * c:.1f}px {2 * c:.1f}px">{"".join(h)}</div>'
            f'<div style="font-size: 14px; font-weight: 500; color: #34507A; line-height: 1.45; word-break: keep-all">{g}×{g} · 걸음 {st["steps"]} · 블록 {n}{limit}<br>'
            f'<span style="color: #1E2B3C">{sol}</span></div></div>')

TOPIC = {1: "앞으로", 2: "오른쪽 돌기", 3: "왼쪽 돌기", 4: "길 찾기", 5: "반복", 6: "묶어서 반복", 7: "짧은 길", 8: "블록 아끼기", 9: "종합", 10: "긴 길", 11: "마지막"}

def sheet_page(s):
    rows = []
    for m, d in M.items():
        cells = "".join(sheet_cell(st, d) for st in STAGES if st["mission"] == m)
        rows.append(f'<div style="display: flex; gap: 18px; border-top: 4px solid #1F3E8C; padding-top: 12px">'
                    f'<div style="display: flex; flex-direction: column; gap: 2px; width: 196px; flex-shrink: 0">'
                    f'<div style="font-size: 15px; font-weight: 700; color: #34507A">미션 {pad(m)} · {d["season"]} · {TOPIC.get(m, "")}</div>'
                    f'<div style="font-family: \'Jua\', sans-serif; font-size: 22px; line-height: 1.15; color: {d["color"]}; word-break: keep-all">{d["title"]}</div></div>{cells}</div>')
    i = re.search(r'<div style="display: flex; (?:gap: 18px; flex: 1; min-height: 0|flex-direction: column; gap: 16px)">\n?<div style="display: flex', s).start()
    j = s.rindex("\n</div>\n</body>")
    s = s[:i] + '<div style="display: flex; flex-direction: column; gap: 16px">\n' + "\n".join(rows) + "\n</div>\n" + s[j:]
    height = 34 * 2 + 90 + N * 348
    s = re.sub(r"(width: 1320px; height: )\d+px", rf"\g<1>{height}px", s, 1)
    s = re.sub(r"포리 \d+단계 설계도", f"포리 {len(STAGES)}단계 설계도", s)
    return re.sub(r"미션 \d+개 × 단계 4개", f"미션 {N}개 × 단계 4개", s)

if __name__ == "__main__":
    tpl = read("stages-02.html")
    for m in M: write(f"stages-{pad(m)}.html", stages_page(tpl, m))
    write("map.html", map_page(read("map.html")))
    write("collection.html", collection_page(read("collection.html")))
    write("complete.html", complete_page(read("complete.html")))
    write("stage-sheet.html", sheet_page(read("stage-sheet.html")))
