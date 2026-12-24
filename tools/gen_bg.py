"""코드숲 꽃밭 배경 5장을 색연필 느낌 SVG로 그린다.

사용: python tools/gen_bg.py <출력폴더>
그 다음 tools/render_bg.sh 로 JPG 로 굽는다 (필터가 무거워 화면에는 JPG 를 쓴다).
"""
import math, random, sys
from pathlib import Path

W, H = 900, 1200

def n(v): return f"{v:.1f}"

# ---------- 기본 도형 ----------
def petal_d(l, w):  # 끝이 둥근 꽃잎, (0,0)에서 위(-y)로 자람
    return f"M0,0 C{n(-w)},{n(-l*.25)} {n(-w*1.05)},{n(-l)} 0,{n(-l)} C{n(w*1.05)},{n(-l)} {n(w)},{n(-l*.25)} 0,0Z"

def leaf_d(l, w):  # 끝이 뾰족한 잎
    return f"M0,0 C{n(-w)},{n(-l*.3)} {n(-w*.75)},{n(-l*.8)} 0,{n(-l)} C{n(w*.75)},{n(-l*.8)} {n(w)},{n(-l*.3)} 0,0Z"

def petal(x, y, a, l, w, fill, line, hl=None, inner=None, sw=2.4):
    d = petal_d(l, w)
    s = f'<g transform="translate({n(x)},{n(y)}) rotate({n(a)})"><path d="{d}" fill="{fill}" stroke="{line}" stroke-width="{sw}"/>'
    if inner: s += f'<path d="{petal_d(l*.38, w*.6)}" fill="{inner}" opacity=".55"/>'
    if hl: s += f'<path d="{petal_d(l*.5, w*.45)}" transform="translate({n(-w*.12)},{n(-l*.42)})" fill="{hl}" opacity=".7"/>'
    s += f'<path d="{d}" transform="rotate(3) scale(1.03)" fill="none" stroke="{line}" stroke-width="{n(sw*.45)}" opacity=".45"/></g>'
    return s

def leaf(x, y, a, l, w, fill="#6DBA4E", line="#2F7A2E", hl="#A6DB7E"):
    d = leaf_d(l, w)
    veins = "".join(f'<path d="M0,{n(-l*t)} l{n(sg*w*.45)},{n(-l*.12)}" stroke="{line}" stroke-width="1.4" fill="none" opacity=".5"/>'
                    for t in (.3, .5, .68) for sg in (-1, 1))
    return (f'<g transform="translate({n(x)},{n(y)}) rotate({n(a)})"><path d="{d}" fill="{fill}" stroke="{line}" stroke-width="2.4"/>'
            f'<path d="M0,0 C{n(-w)},{n(-l*.3)} {n(-w*.75)},{n(-l*.8)} 0,{n(-l)}Z" fill="{hl}" opacity=".4"/>'
            f'<path d="M0,0 Q{n(w*.08)},{n(-l*.5)} 0,{n(-l*.92)}" stroke="{line}" stroke-width="1.8" fill="none" opacity=".7"/>{veins}</g>')

def stem(x, y, length, col="#4F9C3A", w=5, bend=None):
    b = random.uniform(-25, 25) if bend is None else bend
    return f'<path d="M{n(x)},{n(y)} q{n(b)},{n(length/2)} {n(b*.4)},{n(length)}" stroke="{col}" stroke-width="{n(w)}" fill="none" stroke-linecap="round"/>'

def circle(x, y, r, fill, line=None, sw=2, op=1):
    st = f' stroke="{line}" stroke-width="{sw}"' if line else ""
    return f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{fill}"{st} opacity="{op}"/>'

def glow(x, y, r, col, op=.8):
    return f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{col}" opacity="{op}" filter="url(#blur)"/>'

def sparkle(x, y, s, col="#FFFFFF", op=.95):
    return f'<path d="M{n(x)},{n(y-s)} Q{n(x)},{n(y)} {n(x+s)},{n(y)} Q{n(x)},{n(y)} {n(x)},{n(y+s)} Q{n(x)},{n(y)} {n(x-s)},{n(y)} Q{n(x)},{n(y)} {n(x)},{n(y-s)}Z" fill="{col}" opacity="{op}"/>'

def tuft(x, y, s, cols=("#4E9A38", "#79C458", "#5FAE45")):
    return "".join(f'<path d="M{n(x+i*s*.18)},{n(y)} q{n(i*s*.15)},{n(-s*.5)} {n(i*s*.35+random.uniform(-4,4))},{n(-s*random.uniform(.7,1))}" stroke="{random.choice(cols)}" stroke-width="3" fill="none" stroke-linecap="round"/>'
                   for i in (-2, -1, 0, 1, 2))

# ---------- 꽃 ----------
def forget(x, y, r, pal):
    fill, line, hl, inner = pal
    rot = random.uniform(0, 72)
    s = "".join(petal(x, y, rot + i*72, r, r*.6, fill, line, hl, inner) for i in range(5))
    s += "".join(petal(x, y, rot + 36 + i*72, r*.36, r*.15, "#FFFFFF", "#FFFFFF", sw=.5) for i in range(5))
    s += circle(x, y, r*.17, "#F6C945", "#D9962A", 2) + circle(x - r*.05, y - r*.05, r*.06, "#FFF4B8")
    return s

def daisy(x, y, r, petal_col="#FFFFFF", line="#C9B8B0", core="#F6C945"):
    rot = random.uniform(0, 30)
    s = "".join(petal(x, y, rot + i*30, r, r*.2, petal_col, line, sw=1.6) for i in range(12))
    return s + circle(x, y, r*.3, core, "#D9962A", 2) + circle(x - r*.08, y - r*.08, r*.1, "#FFF4B8", op=.8)

def berry_flower(x, y, r):
    rot = random.uniform(0, 72)
    s = "".join(petal(x, y, rot + i*72, r, r*.62, "#FFFFFF", "#CDBDB4", None, "#F4EEDF", 2) for i in range(5))
    s += circle(x, y, r*.3, "#F4D03F", "#D9A72A", 2)
    s += "".join(circle(x + r*.2*math.cos(k), y + r*.2*math.sin(k), r*.05, "#C98A1A") for k in [i*0.9 for i in range(7)])
    return s + circle(x, y, r*.12, "#C9DB5A")

def sunflower(x, y, r):
    rot = random.uniform(0, 17)
    s = "".join(petal(x, y, rot + i*360/21, r, r*.2, "#F4AE1E", "#C97A0E", "#FFD86A", sw=2) for i in range(21))
    s += "".join(petal(x, y, rot + 8.5 + i*360/21, r*.82, r*.19, "#FFD43A", "#D99012", "#FFF2A8", sw=2) for i in range(21))
    s += circle(x, y, r*.42, "#9C6A24") + circle(x, y, r*.38, "#7A4A1C", "#4E2E0E", 2.5)
    N = int(30 + r*.9)
    for i in range(N):
        rr, t = r*.35*math.sqrt(i/N), i*2.39996
        s += circle(x + rr*math.cos(t), y + rr*math.sin(t), r*.026, "#4E2E0E" if i % 2 else "#B07A34")
    return s + f'<ellipse cx="{n(x-r*.13)}" cy="{n(y-r*.15)}" rx="{n(r*.18)}" ry="{n(r*.1)}" fill="#FFE2A0" opacity=".3" transform="rotate(-30 {n(x)} {n(y)})"/>'

def strawberry(x, y, s, a=0):
    body = f"M0,{n(-s*.45)} C{n(s*.8)},{n(-s*.6)} {n(s*.72)},{n(s*.35)} 0,{n(s*.8)} C{n(-s*.72)},{n(s*.35)} {n(-s*.8)},{n(-s*.6)} 0,{n(-s*.45)}Z"
    seeds = "".join(f'<ellipse cx="{n(sx*s)}" cy="{n(sy*s)}" rx="{n(s*.03)}" ry="{n(s*.05)}" fill="#FFE08A" stroke="#C98A2A" stroke-width="1"/>'
                    for sx, sy in [(-.3,-.22),(0,-.18),(.3,-.22),(-.45,.04),(-.15,.05),(.15,.05),(.45,.04),(-.3,.28),(0,.3),(.3,.28),(-.14,.52),(.14,.52)])
    cal = "".join(f'<g transform="translate(0,{n(-s*.45)}) rotate({k})"><path d="{leaf_d(s*.32, s*.1)}" fill="#6DBA4E" stroke="#2F7A2E" stroke-width="1.8"/></g>'
                  for k in (-110, -70, -35, 0, 35, 70, 110))
    return (f'<g transform="translate({n(x)},{n(y)}) rotate({n(a)})">'
            f'<path d="M0,{n(-s*.45)} Q{n(s*.12)},{n(-s*.9)} {n(s*.04)},{n(-s*1.25)}" stroke="#5DA544" stroke-width="{n(max(3, s*.06))}" fill="none" stroke-linecap="round"/>'
            f'<path d="{body}" fill="#F0606F" stroke="#B83A4E" stroke-width="2.6"/>'
            f'<ellipse cx="{n(s*.25)}" cy="{n(s*.2)}" rx="{n(s*.3)}" ry="{n(s*.4)}" fill="#C93A50" opacity=".35"/>'
            f'<ellipse cx="{n(-s*.25)}" cy="{n(-s*.15)}" rx="{n(s*.18)}" ry="{n(s*.26)}" fill="#FFA3AE" opacity=".75"/>'
            f'{seeds}{cal}</g>')

def tri_leaf(x, y, s, a=0):
    cols = random.choice([("#6DBA4E", "#2F7A2E", "#A6DB7E"), ("#7EC65A", "#3B8A35", "#B8E58F"), ("#5AA845", "#2A6E2A", "#94CF72")])
    return "".join(leaf(x, y, a + k, s, s*.42, *cols) for k in (-48, 0, 48))

def osm_floret(x, y, s, col):
    rot = random.uniform(0, 90)
    return ("".join(petal(x, y, rot + i*90, s, s*.62, col, "#C46A12", "#FFE7A6", sw=1.6) for i in range(4))
            + circle(x, y, s*.22, "#D9771A"))

def osm_cluster(x, y, R, k=34):
    pts = []
    for _ in range(k):
        a, d = random.uniform(0, 6.283), R*math.sqrt(random.random())
        pts.append((x + d*math.cos(a), y + d*math.sin(a)*.8))
    pts.sort(key=lambda p: p[1])
    return "".join(osm_floret(px, py, random.uniform(R*.15, R*.21), random.choice(["#FFB938", "#FFC955", "#F7A52A", "#FFD777"])) for px, py in pts)

def night_flower(x, y, r):
    fill, line, hl, inner = random.choice([("#6E92E8", "#26388E", "#B4CCFA", "#3F5CC4"), ("#5A74D6", "#1F2D80", "#A2B4F2", "#3447B0"),
                                            ("#9A8CE6", "#3A2F8E", "#D2C8FA", "#6556C4"), ("#7EB0F2", "#2A4BA0", "#C8E0FF", "#4A7AD0")])
    rot = random.uniform(0, 72)
    s = glow(x, y, r*1.05, "#8FB4FF", .25)
    s += "".join(petal(x, y, rot + i*72, r, r*.62, fill, line, hl, inner) for i in range(5))
    s += "".join(f'<path d="M0,{n(-r*.2)} L0,{n(-r*.55)}" stroke="{line}" stroke-width="1.8" opacity=".5" transform="translate({n(x)},{n(y)}) rotate({n(rot+i*72+k)})"/>' for i in range(5) for k in (-8, 8))
    return s + glow(x, y, r*.28, "#FFFFFF", .7) + circle(x, y, r*.13, "#F6D85A", "#D9A72A", 1.5)

# ---------- 친구들 ----------
def butterfly(x, y, s, c1, c2, a=0):
    line = "#3A2A5A"
    w = ""
    for sg in (-1, 1):
        w += f'<ellipse cx="{n(sg*s*.42)}" cy="{n(-s*.18)}" rx="{n(s*.46)}" ry="{n(s*.36)}" transform="rotate({sg*28} {n(sg*s*.42)} {n(-s*.18)})" fill="{c1}" stroke="{line}" stroke-width="2.2"/>'
        w += f'<ellipse cx="{n(sg*s*.3)}" cy="{n(s*.3)}" rx="{n(s*.3)}" ry="{n(s*.25)}" transform="rotate({-sg*20} {n(sg*s*.3)} {n(s*.3)})" fill="{c1}" stroke="{line}" stroke-width="2.2"/>'
        w += circle(sg*s*.5, -s*.22, s*.14, c2) + circle(sg*s*.32, s*.32, s*.09, c2) + circle(sg*s*.62, -s*.32, s*.05, "#FFFFFF")
    body = (f'<ellipse cx="0" cy="{n(s*.05)}" rx="{n(s*.08)}" ry="{n(s*.4)}" fill="{line}"/>'
            f'<path d="M0,{n(-s*.3)} q{n(-s*.1)},{n(-s*.3)} {n(-s*.28)},{n(-s*.42)} M0,{n(-s*.3)} q{n(s*.1)},{n(-s*.3)} {n(s*.28)},{n(-s*.42)}" stroke="{line}" stroke-width="2" fill="none"/>'
            + circle(-s*.28, -s*.72, s*.05, line) + circle(s*.28, -s*.72, s*.05, line))
    return f'<g transform="translate({n(x)},{n(y)}) rotate({n(a)})">{w}{body}</g>'

def bee(x, y, s, a=0):
    return (f'<g transform="translate({n(x)},{n(y)}) rotate({n(a)})">'
            f'<ellipse cx="{n(-s*.12)}" cy="{n(-s*.38)}" rx="{n(s*.22)}" ry="{n(s*.3)}" transform="rotate(-25 {n(-s*.12)} {n(-s*.38)})" fill="#FFFFFF" stroke="#8FAAD6" stroke-width="2" opacity=".9"/>'
            f'<ellipse cx="{n(s*.14)}" cy="{n(-s*.36)}" rx="{n(s*.2)}" ry="{n(s*.28)}" transform="rotate(25 {n(s*.14)} {n(-s*.36)})" fill="#FFFFFF" stroke="#8FAAD6" stroke-width="2" opacity=".9"/>'
            f'<ellipse cx="0" cy="0" rx="{n(s*.5)}" ry="{n(s*.36)}" fill="#FFD23F" stroke="#6B4A14" stroke-width="2.4"/>'
            f'<path d="M{n(-s*.05)},{n(-s*.33)} v{n(s*.66)} M{n(s*.2)},{n(-s*.29)} v{n(s*.58)}" stroke="#3A2A1A" stroke-width="{n(s*.12)}" stroke-linecap="round"/>'
            f'<path d="M{n(s*.5)},0 l{n(s*.14)},0" stroke="#3A2A1A" stroke-width="3" stroke-linecap="round"/>'
            + circle(-s*.3, -s*.06, s*.055, "#2B2220") + circle(-s*.38, s*.1, s*.06, "#F29C98", op=.8)
            + f'<path d="M{n(-s*.38)},{n(s*.08)} q{n(s*.08)},{n(s*.07)} {n(s*.14)},0" stroke="#2B2220" stroke-width="1.6" fill="none"/></g>')

def ladybug(x, y, s, a=0):
    return (f'<g transform="translate({n(x)},{n(y)}) rotate({n(a)})">' + circle(0, -s*.42, s*.24, "#2B2220")
            + f'<ellipse cx="0" cy="0" rx="{n(s*.45)}" ry="{n(s*.5)}" fill="#E8403E" stroke="#8A1E1E" stroke-width="2"/>'
            + f'<path d="M0,{n(-s*.48)} V{n(s*.5)}" stroke="#2B2220" stroke-width="2"/>'
            + "".join(circle(sx*s, sy*s, s*.09, "#2B2220") for sx, sy in [(-.22,-.15),(.22,-.15),(-.25,.2),(.25,.2)])
            + circle(-s*.15, -s*.28, s*.08, "#FFFFFF", op=.7) + "</g>")

def cloud(x, y, s, line="#A9C3E8", fill="#FFFFFF"):
    parts = [(0, 0, .5), (-.5, .12, .36), (.5, .12, .38), (-.22, -.22, .38), (.25, -.18, .34)]
    return ("".join(circle(x + dx*s, y + dy*s, r*s + 3, line) for dx, dy, r in parts)
            + "".join(circle(x + dx*s, y + dy*s, r*s, fill) for dx, dy, r in parts)
            + f'<ellipse cx="{n(x-s*.15)}" cy="{n(y-s*.25)}" rx="{n(s*.25)}" ry="{n(s*.1)}" fill="#FFFFFF" opacity=".8"/>')

def sun(x, y, r):
    rays = "".join(f'<path d="M0,{n(-r*1.2)} L0,{n(-r*1.55)}" stroke="#F7B526" stroke-width="9" stroke-linecap="round" transform="translate({n(x)},{n(y)}) rotate({i*30})"/>' for i in range(12))
    return (glow(x, y, r*1.6, "#FFF1A8", .7) + rays + circle(x, y, r, "#FFD23F", "#E59A12", 3)
            + circle(x - r*.3, y - r*.05, r*.08, "#6B4A14") + circle(x + r*.3, y - r*.05, r*.08, "#6B4A14")
            + circle(x - r*.48, y + r*.2, r*.14, "#F7928A", op=.8) + circle(x + r*.48, y + r*.2, r*.14, "#F7928A", op=.8)
            + f'<path d="M{n(x-r*.22)},{n(y+r*.18)} q{n(r*.22)},{n(r*.22)} {n(r*.44)},0" stroke="#6B4A14" stroke-width="4" fill="none" stroke-linecap="round"/>')

def moon(x, y, r):
    mask = (f'<defs><mask id="moon">{circle(x, y, r + 4, "#FFFFFF")}{circle(x + r*.42, y - r*.28, r*.86, "#000000")}</mask></defs>')
    return (mask + glow(x, y, r*1.15, "#FFF3C0", .1)
            + f'<g mask="url(#moon)">{circle(x, y, r, "#FFF1B0", "#E9C860", 3)}{circle(x - r*.55, y + r*.2, r*.08, "#E9C860", op=.7)}</g>')

# ---------- 장면 ----------
def doc(bg_stops, body, paper="#FFFBF0"):
    stops = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in bg_stops)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">{stops}</linearGradient>
<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="pencil" filterUnits="userSpaceOnUse" x="-1200" y="-1200" width="3600" height="3600">
 <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="4" result="warp"/>
 <feDisplacementMap in="SourceGraphic" in2="warp" scale="6" xChannelSelector="R" yChannelSelector="G" result="d"/>
 <feTurbulence type="fractalNoise" baseFrequency="0.95 0.18" numOctaves="3" seed="8" result="grain"/>
 <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.4 0 0 0 -0.82" result="gm"/>
 <feComposite in="d" in2="gm" operator="in"/>
</filter>
<filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" seed="2"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .9  0 0 0 -.9 .55"/></filter>
</defs>
<rect width="{W}" height="{H}" fill="{paper}"/>
<g transform="rotate(-32 450 600)" filter="url(#pencil)"><g transform="rotate(32 450 600)">
<rect width="{W}" height="{H}" fill="url(#bg)"/>
{body}
</g></g>
<rect width="{W}" height="{H}" filter="url(#paper)" opacity=".35"/>
</svg>
'''

FORGET = [("#7FAEF0", "#2D5CB5", "#C4DCFF", "#4F7FD8"), ("#6A9BE8", "#24509E", "#B4D0FA", "#4470C8"), ("#93BDF5", "#3566BE", "#D6E7FF", "#6A95E0")]

def spread(n, rfn, ok=lambda x, y: True, gap=.85, box=(-60, -60, W + 60, H + 60), tries=6000):
    """서로 겹치지 않게 띄엄띄엄 놓는다 (gap<1 이면 살짝 겹침 허용)."""
    pts = []
    for _ in range(tries):
        if len(pts) >= n: break
        x, y = random.uniform(box[0], box[2]), random.uniform(box[1], box[3])
        if not ok(x, y): continue
        r = rfn(x, y)
        if all(math.hypot(x - px, y - py) > (r + pr) * gap for px, py, pr in pts):
            pts.append((x, y, r))
    return pts

# 1. 물망초 — 위에서 내려다본 꽃밭 속 빈터. 큰 꽃이 빈터를 빙 둘러싼다.
def scene_forget():
    cx, cy, rx, ry = 440, 640, 230, 190
    edge = lambda x, y: math.sqrt(((x-cx)/rx)**2 + ((y-cy)/ry)**2)
    b = [f'<ellipse cx="{cx}" cy="{cy}" rx="{rx+30}" ry="{ry+30}" fill="#B9E38E" opacity=".8" filter="url(#blur)"/>']
    b += [tuft(random.uniform(0, W), random.uniform(0, H), random.uniform(22, 38)) for _ in range(70)]
    pts = spread(30, lambda x, y: min(200, 50 + 55 * (edge(x, y) - 1)), ok=lambda x, y: edge(x, y) > 1.15)
    pts.sort(key=lambda p: p[2])
    for x, y, r in pts:
        for _ in range(2):
            b.append(leaf(x, y, random.uniform(0, 360), r * 1.5, r * .4))
    for x, y, r in pts:
        if random.random() < .35:
            a = random.uniform(0, 6.28)
            bx, by = x + math.cos(a) * r * 1.05, y + math.sin(a) * r * 1.05
            b.append("".join(circle(bx + dx * r, by + dy * r, r * .15, "#E29BC8", "#A0508E", 1.6) for dx, dy in [(0, 0), (.2, .1), (-.05, .22)]))
        b.append(forget(x, y, r, random.choice(FORGET)))
    b += [daisy(330, 700, 22), daisy(560, 560, 18), daisy(500, 760, 16)]
    b += [butterfly(610, 470, 64, "#FFD54A", "#F59A3A", 20), butterfly(260, 560, 46, "#F7A8C8", "#FFFFFF", -18),
          ladybug(420, 660, 30, 25), bee(200, 330, 50, -12)]
    b += [sparkle(*p) for p in [(380, 520, 12), (520, 700, 10), (300, 640, 9), (470, 590, 8), (650, 650, 11)]]
    return doc([(0, "#9DD474"), (1, "#7CC35C")], "".join(b))

# 2. 딸기 꽃 — 양옆 덩굴이 액자처럼 늘어지고 가운데는 트인 분홍 하늘.
def scene_berry():
    b = [sun(450, 150, 60), cloud(250, 300, 70), cloud(650, 330, 56)]
    b.append('<path d="M0,930 Q220,880 450,910 T900,900 L900,1200 L0,1200Z" fill="#A6D97C" stroke="#6FB04E" stroke-width="4"/>')
    b += [tuft(random.uniform(0, W), random.uniform(950, 1200), random.uniform(22, 36)) for _ in range(40)]
    for x0, sg in ((0, 1), (W, -1)):
        b.append(f'<path d="M{x0},-20 C{x0 + sg*260},180 {x0 + sg*90},460 {x0 + sg*230},760" stroke="#5DA544" stroke-width="9" fill="none" stroke-linecap="round"/>')
        for t in [i / 7 for i in range(8)]:  # 덩굴을 따라 잎
            x = x0 + sg * (260*3*t*(1-t)**2 + 90*3*t*t*(1-t) + 230*t**3)
            y = -20 + 180*3*t*(1-t)**2 + 460*3*t*t*(1-t) + 780*t**3
            b.append(tri_leaf(x, y, random.uniform(80, 105), sg * random.uniform(60, 110)))
        for x, y, s in [(110, 300, 120), (210, 520, 100), (70, 620, 110), (230, 160, 90)]:
            b.append(strawberry(x0 + sg*x, y, s, random.uniform(-10, 10)))
        for x, y, r in [(150, 70, 50), (270, 390, 44), (60, 450, 46)]:
            b.append(berry_flower(x0 + sg*x, y, r))
        for x, y, r in [(60, 900, 46), (170, 980, 40), (250, 860, 34)]:  # 땅에서 올라온 꽃
            b.append(stem(x0 + sg*x, y, 400, "#5DA544", 4, bend=0))
            b.append(leaf(x0 + sg*x, y + 120, sg * 50, 70, 26))
            b.append(berry_flower(x0 + sg*x, y, r))
    b += [strawberry(150, 1110, 150, -14), strawberry(760, 1120, 140, 12), strawberry(430, 1150, 80, 4)]
    b += [bee(450, 500, 66, -6), butterfly(330, 720, 52, "#FFD54A", "#F59A3A", -14), butterfly(590, 640, 44, "#FFFFFF", "#F48A96", 16), ladybug(560, 1000, 30, -20)]
    b += [sparkle(*p, "#FFFFFF") for p in [(330, 450, 12), (590, 420, 10), (450, 800, 11), (380, 600, 8), (520, 260, 9)]]
    return doc([(0, "#FFE6E9"), (.7, "#FAC9D2"), (1, "#F5BCC6")], "".join(b))

# 3. 해바라기 — 아래에서 올려다본 키 큰 해바라기와 파란 하늘.
def scene_sun():
    b = [sun(130, 140, 70), cloud(470, 120, 80), cloud(700, 380, 56)]
    heads = [(150, 470, 150), (420, 300, 115), (760, 190, 165), (620, 600, 135), (290, 760, 120), (860, 700, 105)]
    for x, y, r in sorted(heads, key=lambda h: h[2]):
        b.append(stem(x, y, H - y + 40, "#4F9C3A", r * .13, bend=random.uniform(-25, 25)))
        for k, sg in enumerate((-1, 1, -1)):
            b.append(leaf(x + sg * 6, y + r * 1.3 + k * 150, sg * random.uniform(55, 75), r * .95, r * .55))
    b.append('<path d="M0,1080 Q250,1040 450,1070 T900,1060 L900,1200 L0,1200Z" fill="#8CCB5E" stroke="#5FA544" stroke-width="4"/>')
    b += [tuft(random.uniform(0, W), random.uniform(1080, 1200), random.uniform(24, 40)) for _ in range(30)]
    for x, y, r in sorted(heads, key=lambda h: h[2]):
        b.append(sunflower(x, y, r))
    b += [butterfly(470, 560, 60, "#F7A8C8", "#FFFFFF", -12), butterfly(560, 860, 46, "#9CC2F5", "#FFFFFF", 18),
          bee(300, 180, 56, 10), bee(700, 470, 46, -14)]
    b += [sparkle(*p, "#FFFFFF") for p in [(560, 260, 12), (240, 330, 9), (470, 760, 10), (760, 940, 9)]]
    return doc([(0, "#9FD4F2"), (.7, "#D9F0F4"), (1, "#EAF6E6")], "".join(b))

# 4. 금목서 — 언덕 위 커다란 나무 한 그루, 오른쪽 위에서 늘어진 가지, 흩날리는 꽃.
def scene_osm():
    b = ['<path d="M0,800 Q260,730 520,770 T900,760 L900,1200 L0,1200Z" fill="#BFE08E" stroke="#8CC462" stroke-width="4"/>']
    b += [tuft(random.uniform(0, W), random.uniform(800, 1200), random.uniform(22, 36)) for _ in range(45)]
    b.append('<path d="M300,1010 C320,880 280,700 310,520 M305,700 C360,640 430,600 520,560 M300,620 C250,560 200,520 140,500" stroke="#8A5A30" stroke-width="34" fill="none" stroke-linecap="round"/>')
    b.append('<path d="M300,1010 C320,880 280,700 310,520" stroke="#B58450" stroke-width="10" fill="none" opacity=".6"/>')
    b.append('<path d="M920,40 Q760,120 600,170" stroke="#8A5A30" stroke-width="14" fill="none" stroke-linecap="round"/>')
    canopy = lambda x, y: ((x-320)/320)**2 + ((y-380)/250)**2 < 1
    for x, y, _ in spread(60, lambda x, y: 50, ok=canopy, gap=.45):
        l = random.uniform(100, 150)
        b.append(leaf(x, y, random.uniform(0, 360), l, l*.24, *random.choice([("#4C9A48", "#1F5A2A", "#8BCB6A"), ("#5FAE50", "#245F2C", "#A2D87C"), ("#3F8A43", "#1A4E26", "#7FBF62")])))
    for x, y, r in spread(10, lambda x, y: 55, ok=canopy, gap=1.1):
        b.append(osm_cluster(x, y, r, 12))
    for x, y in [(860, 70), (780, 120), (700, 150), (640, 180), (820, 140)]:
        b.append(leaf(x, y, random.uniform(150, 210), random.uniform(110, 150), 30))
    b += [osm_cluster(760, 150, 50, 12), osm_cluster(640, 220, 44, 10)]
    for _ in range(18):  # 바람에 흩날리는 꽃
        b.append(osm_floret(random.uniform(420, 880), random.uniform(250, 760), random.uniform(9, 14), random.choice(["#FFC955", "#FFB938"])))
    for _ in range(26):  # 나무 밑에 떨어진 꽃
        b.append(osm_floret(random.gauss(330, 170), random.uniform(1000, 1100), random.uniform(8, 11), "#FFC955"))
    b += [daisy(640, 960, 26), daisy(760, 1060, 22), daisy(120, 1100, 24)]
    b += [butterfly(600, 430, 58, "#FFFFFF", "#FFB938", 12), butterfly(720, 700, 44, "#9CC2F5", "#FFFFFF", -16), ladybug(560, 1020, 30, 30)]
    b += [sparkle(*p, "#FFFFFF") for p in [(520, 320, 11), (700, 560, 9), (820, 400, 10)]]
    return doc([(0, "#FFF6D6"), (.65, "#FBE9B4"), (1, "#F2E2A2")], "".join(b))

# 5. 푸른 꽃의 밤 — 큰 달 아래 언덕에 줄기 긴 꽃 몇 송이, 반딧불.
def scene_night():
    b = [moon(680, 210, 95)]
    b += [sparkle(*p, "#FFF6C8") for p in [(120, 90, 12), (300, 180, 8), (470, 80, 10), (850, 420, 9), (90, 330, 8), (400, 330, 7), (560, 420, 9), (230, 470, 7)]]
    b += [circle(random.uniform(0, W), random.uniform(0, 600), random.uniform(1.5, 2.8), "#FFFFFF", op=.7) for _ in range(40)]
    b.append('<path d="M0,820 Q300,740 620,800 T900,780 L900,1200 L0,1200Z" fill="#2E52B8" stroke="#4A72D6" stroke-width="4"/>')
    b.append('<path d="M0,960 Q260,910 520,950 T900,930 L900,1200 L0,1200Z" fill="#284AA8" stroke="#4068CC" stroke-width="4"/>')
    b += [tuft(random.uniform(0, W), random.uniform(820, 1200), random.uniform(26, 44), ("#4A72D6", "#5A86D8", "#3557B4")) for _ in range(40)]
    flowers = [(90, 560, 80), (230, 700, 62), (360, 520, 95), (520, 650, 70), (650, 560, 58), (790, 680, 88), (450, 860, 50), (150, 900, 70), (760, 960, 76)]
    for x, y, r in flowers:
        b.append(stem(x, y, H - y + 40, "#7FA9E0", max(3, r*.07), bend=random.uniform(-20, 20)))
        b.append(leaf(x, y + r*1.8, random.choice([-50, 50]), r*1.1, r*.3, "#4A78CC", "#1F3A80", "#8FB4EE"))
    for x, y, r in sorted(flowers, key=lambda f: f[1]):
        b.append(night_flower(x, y, r))
    for _ in range(22):
        x, y = random.uniform(40, W - 40), random.uniform(420, 1120)
        b.append(glow(x, y, 15, "#FFF27A", .55) + circle(x, y, 4, "#FFFBD0"))
    b += [butterfly(520, 420, 54, "#FFE58A", "#FFFFFF", 12)]
    return doc([(0, "#0F1C55"), (.55, "#1C3080"), (1, "#2A4BAE")], "".join(b), paper="#3A4F9A")

if __name__ == "__main__":
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    for name, fn, seed in [("forget", scene_forget, 1), ("strawberry", scene_berry, 2), ("sunflower", scene_sun, 3), ("osmanthus", scene_osm, 4), ("nightblue", scene_night, 5)]:
        random.seed(seed)
        (out / f"{name}.svg").write_text(fn(), encoding="utf-8")
        print(name)
