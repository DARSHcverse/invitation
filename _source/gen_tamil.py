import math, random, re, urllib.parse, os, shutil

def q(s): return "data:image/svg+xml," + urllib.parse.quote(s)

# ---------- pattern tiles ----------
def sprig_tile(col, op):
    s = f'''<svg xmlns="http://www.w3.org/2000/svg" width="70" height="70" viewBox="0 0 70 70"><g fill="none" stroke="{col}" stroke-opacity="{op}" stroke-width="1.1" stroke-linecap="round"><path d="M10 34 Q16 22 26 14"/><path d="M15 26 l-6 -3M19 21 l6 1M22 17 l-5 -5"/><path d="M44 66 Q50 54 60 48"/><path d="M50 57 l-5 -4M54 52 l6 2"/></g><g fill="{col}" fill-opacity="{op}"><circle cx="26" cy="14" r="1.6"/><circle cx="9" cy="23" r="1.4"/><circle cx="25" cy="22" r="1.4"/><circle cx="17" cy="12" r="1.4"/><circle cx="60" cy="48" r="1.6"/><circle cx="45" cy="53" r="1.4"/><circle cx="60" cy="54" r="1.4"/><circle cx="52" cy="22" r="1.3"/><circle cx="56" cy="22" r="1.3"/><circle cx="54" cy="19" r="1.3"/><circle cx="54" cy="25" r="1.3"/><circle cx="18" cy="56" r="1.3"/><circle cx="22" cy="56" r="1.3"/><circle cx="20" cy="53" r="1.3"/><circle cx="20" cy="59" r="1.3"/></g></svg>'''
    return q(s)

OGEE = q('''<svg xmlns="http://www.w3.org/2000/svg" width="44" height="60" viewBox="0 0 44 60"><g fill="none" stroke="#c4a04e" stroke-opacity=".75" stroke-width="1" stroke-dasharray="1.2 2.2" stroke-linecap="round"><path d="M22 0C22 15 0 15 0 30S22 45 22 60"/><path d="M22 0C22 15 44 15 44 30S22 45 22 60"/></g></svg>''')

# ---------- flowers ----------
def rose(x, y, r, pal=("#f6d3dc", "#eaa9bb", "#d98aa2", "#c06582")):
    g = [f'<g transform="translate({x:.1f} {y:.1f})">']
    for i in range(5):
        a = i * 72 + 15
        g.append(f'<ellipse cx="0" cy="{-r*.55:.1f}" rx="{r*.55:.1f}" ry="{r*.5:.1f}" transform="rotate({a})" fill="{pal[0]}" stroke="{pal[2]}" stroke-opacity=".35" stroke-width=".6"/>')
    g.append(f'<circle r="{r*.72:.1f}" fill="{pal[1]}"/><circle r="{r*.5:.1f}" fill="{pal[2]}"/><circle r="{r*.28:.1f}" fill="{pal[3]}"/>')
    g.append(f'<path d="M{-r*.5:.1f} {r*.1:.1f}A{r*.5:.1f} {r*.5:.1f} 0 0 0 {r*.45:.1f} {r*.2:.1f}M{-r*.3:.1f} {-r*.25:.1f}A{r*.3:.1f} {r*.3:.1f} 0 0 1 {r*.3:.1f} {-r*.1:.1f}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="{max(.6,r*.06):.1f}"/>')
    g.append('</g>')
    return "".join(g)

def blossom(x, y, r, col="#f7dbe5", edge="#d58fab", ctr="#a3476d"):
    g = [f'<g transform="translate({x:.1f} {y:.1f})">']
    for i in range(5):
        g.append(f'<ellipse cx="0" cy="{-r*.5:.1f}" rx="{r*.36:.1f}" ry="{r*.55:.1f}" transform="rotate({i*72})" fill="{col}" stroke="{edge}" stroke-width=".7"/>')
    g.append(f'<circle r="{r*.18:.1f}" fill="{ctr}"/>')
    for i in range(6):
        a = math.radians(i * 60 + 10)
        g.append(f'<circle cx="{math.cos(a)*r*.32:.1f}" cy="{math.sin(a)*r*.32:.1f}" r="{max(.6,r*.05):.1f}" fill="#d8a64a"/>')
    g.append('</g>')
    return "".join(g)

def leaf(x, y, L, ang, col):
    W = L * .32
    return (f'<g transform="translate({x:.1f} {y:.1f}) rotate({ang:.0f})"><path d="M0 0Q{L*.5:.1f} {-W:.1f} {L:.1f} 0Q{L*.5:.1f} {W:.1f} 0 0Z" fill="{col}"/>'
            f'<path d="M1 0L{L*.9:.1f} 0" stroke="#fff" stroke-opacity=".35" stroke-width=".7"/></g>')

def garland(w=380, h=150, seed=4):
    rnd = random.Random(seed)
    P0, P1, P2 = (6, h - 8), (w / 2, -h * .55), (w - 6, h - 8)
    pts = []
    N = 19
    for i in range(N):
        t = i / (N - 1)
        x = (1-t)**2*P0[0] + 2*(1-t)*t*P1[0] + t**2*P2[0]
        y = (1-t)**2*P0[1] + 2*(1-t)*t*P1[1] + t**2*P2[1]
        pts.append((t, x, y))
    out = []
    greens = ["#5f8c55", "#7ea76c", "#4c7a4a", "#94b884"]
    for t, x, y in pts:
        for k in range(3):
            out.append(leaf(x, y, rnd.uniform(18, 30), rnd.uniform(0, 360), rnd.choice(greens)))
    for t, x, y in pts:
        d = abs(t - .5)
        if d < .03: out.append(rose(x, y + 4, 27))
        elif abs(d - .17) < .03: out.append(rose(x, y + 2, 20, ("#f3dbe6", "#dcb0d4", "#bf8bbd", "#9a6597")))
        elif abs(d - .3) < .03: out.append(rose(x, y, 17))
        elif int(t * 100) % 2 == 0: out.append(blossom(x + rnd.uniform(-3, 3), y + rnd.uniform(-3, 3), rnd.uniform(13, 18)))
        else: out.append(blossom(x, y, rnd.uniform(11, 15), "#e4d6f2", "#a98fcf", "#6a4c97"))
    # small buds
    for t, x, y in pts[::3]:
        out.append(f'<circle cx="{x+rnd.uniform(-10,10):.1f}" cy="{y-rnd.uniform(6,14):.1f}" r="2.4" fill="#d27a97"/>')
    return f'<svg class="garland" viewBox="0 -20 {w} {h+20}" aria-hidden="true">{"".join(out)}</svg>'

def corner_spray(seed=9, flip=False):
    rnd = random.Random(seed)
    out = []
    greens = ["#5f8c55", "#7ea76c", "#4c7a4a", "#94b884"]
    for i in range(14):
        out.append(leaf(rnd.uniform(40, 150), rnd.uniform(40, 130), rnd.uniform(14, 26), rnd.uniform(160, 300), rnd.choice(greens)))
    out.append(blossom(120, 100, 14)); out.append(blossom(80, 120, 10, "#e4d6f2", "#a98fcf", "#6a4c97"))
    out.append(rose(140, 128, 13)); out.append(blossom(150, 70, 9))
    tr = ' transform="scale(-1 1) translate(-160 0)"' if flip else ''
    return f'<svg class="spray" viewBox="0 0 160 150" aria-hidden="true"><g{tr}>{"".join(out)}</g></svg>'

GOLD_DEFS = '''<linearGradient id="gf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6a22"/><stop offset=".25" stop-color="#e9cf7d"/><stop offset=".42" stop-color="#fff3c1"/><stop offset=".58" stop-color="#c9a44e"/><stop offset=".8" stop-color="#8a6a22"/><stop offset="1" stop-color="#e1c272"/></linearGradient>'''

def frame(enamel):
    a, b = enamel
    scroll = "M110 20C98 2 74 4 78 20C81 32 97 28 93 18M110 20C122 2 146 4 142 20C139 32 123 28 127 18"
    return f'''<svg class="medal" viewBox="0 0 220 290" aria-hidden="true"><defs>{GOLD_DEFS}<radialGradient id="en" cx=".4" cy=".32" r=".8"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></radialGradient></defs>
<ellipse cx="110" cy="145" rx="104" ry="132" fill="none" stroke="url(#gf)" stroke-width="4" stroke-dasharray="0 10" stroke-linecap="round"/>
<ellipse cx="110" cy="145" rx="96" ry="124" fill="#f8f2e2" stroke="url(#gf)" stroke-width="3"/>
<ellipse cx="110" cy="145" rx="88" ry="116" fill="none" stroke="url(#gf)" stroke-width="1"/>
<g fill="none" stroke="url(#gf)" stroke-width="2.4" stroke-linecap="round"><path d="{scroll}"/><path d="{scroll}" transform="matrix(1 0 0 -1 0 290)"/>
<path d="M18 145C2 128 6 106 20 112C30 117 24 130 16 124M18 145C2 162 6 184 20 178C30 173 24 160 16 166"/><path d="M18 145C2 128 6 106 20 112C30 117 24 130 16 124M18 145C2 162 6 184 20 178C30 173 24 160 16 166" transform="matrix(-1 0 0 1 220 0)"/>
<path d="M40 52C52 40 70 38 80 44M180 52C168 40 150 38 140 44M40 238C52 250 70 252 80 246M180 238C168 250 150 252 140 246"/></g>
<ellipse cx="110" cy="145" rx="68" ry="90" fill="url(#gf)"/>
<ellipse cx="110" cy="145" rx="62" ry="84" fill="url(#en)"/>
<ellipse cx="96" cy="112" rx="26" ry="40" fill="#fff" opacity=".08" transform="rotate(-20 96 112)"/>
<text x="110" y="176" text-anchor="middle" font-family="Noto Sans Tamil,sans-serif" font-weight="800" font-size="96" fill="url(#gf)" stroke="#5a4110" stroke-width=".8">உ</text>
{rose(110, 30, 9)}{blossom(94, 34, 6)}{blossom(126, 34, 6)}{rose(110, 262, 9)}{blossom(94, 258, 6)}{blossom(126, 258, 6)}
</svg>'''

PLATE = f'''<svg class="plate" viewBox="0 0 320 130" aria-hidden="true"><defs>{GOLD_DEFS}</defs>
<g fill="none" stroke="url(#gf)" stroke-width="2.2" stroke-linecap="round">
<path d="M160 40C150 22 126 18 118 30C112 40 126 46 130 38M160 40C170 22 194 18 202 30C208 40 194 46 190 38"/>
<path d="M120 36C96 40 70 30 54 36C44 40 48 50 56 46M200 36C224 40 250 30 266 36C276 40 272 50 264 46"/>
<path d="M160 92C150 110 126 114 118 102C112 92 126 86 130 94M160 92C170 110 194 114 202 102C208 92 194 86 190 94"/>
<path d="M120 96C96 92 70 102 54 96M200 96C224 92 250 102 266 96"/></g>
<path d="M156 12l4 -8 4 8-4 8z" fill="url(#gf)"/><path d="M156 120l4 -8 4 8-4 8z" fill="url(#gf)"/>
<rect x="20" y="48" width="280" height="38" rx="2" fill="url(#gf)"/><rect x="25" y="52" width="270" height="30" fill="none" stroke="#6f5313" stroke-opacity=".6"/>
</svg>'''

def vel():
    return f'''<svg class="vel" viewBox="0 0 100 100" aria-hidden="true"><defs>{GOLD_DEFS}</defs>
<circle cx="50" cy="50" r="46" fill="#fbf4e3" stroke="url(#gf)" stroke-width="4"/><circle cx="50" cy="50" r="39" fill="none" stroke="url(#gf)" stroke-width="1.2"/>
<path d="M50 13C61 25 61 39 50 50C39 39 39 25 50 13Z" fill="url(#gf)" stroke="#6f5313" stroke-width=".8"/><path d="M50 19C55 27 55 37 50 44C45 37 45 27 50 19Z" fill="#fff3c1" opacity=".55"/>
<rect x="43" y="50" width="14" height="4" rx="2" fill="url(#gf)"/><circle cx="50" cy="57" r="2.6" fill="url(#gf)"/>
<rect x="48.4" y="59" width="3.2" height="29" rx="1.5" fill="url(#gf)"/>
<path d="M48 70C40 66 33 68 30 74C36 76 42 74 48 72M52 70C60 66 67 68 70 74C64 76 58 74 52 72" fill="url(#gf)"/></svg>'''

KALASAM = '''<svg class="kalasam" viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M60 52C48 30 32 26 24 30C34 40 46 48 60 52"/><path d="M60 52C72 30 88 26 96 30C86 40 74 48 60 52"/><path d="M60 52C52 26 54 14 60 8C66 14 68 26 60 52"/><path d="M60 52C40 40 22 42 16 48C30 54 46 54 60 52"/><path d="M60 52C80 40 98 42 104 48C90 54 74 54 60 52"/>
<ellipse cx="60" cy="42" rx="12" ry="15" fill="#fbf4e3"/><path d="M52 34C56 38 64 38 68 34M50 42C56 46 64 46 70 42"/>
<path d="M46 58h28M48 58c-2 4-2 6 0 8h24c2-2 2-4 0-8"/><path d="M48 66C26 72 26 108 60 110C94 108 94 72 72 66"/>
<path d="M36 84C48 90 72 90 84 84"/><path d="M38 92C50 97 70 97 82 92"/></g><g fill="currentColor"><circle cx="46" cy="88" r="1.6"/><circle cx="60" cy="90" r="1.6"/><circle cx="74" cy="88" r="1.6"/></g></svg>'''

LAMP = f'''<svg class="lamp" viewBox="0 0 120 150" aria-hidden="true"><defs>{GOLD_DEFS}<radialGradient id="fl" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#ffbf3f"/><stop offset="1" stop-color="#e2571b"/></radialGradient></defs>
<path d="M60 6C64 12 63 18 60 22C57 18 56 12 60 6Z" fill="url(#gf)"/><path d="M52 24h16l-3 8H55z" fill="url(#gf)"/>
<path d="M30 52C30 44 90 44 90 52C88 60 32 60 30 52Z" fill="url(#gf)"/>
<path d="M34 46C33 40 37 36 40 32C42 38 40 42 34 46Z" fill="url(#fl)"/><path d="M86 46C87 40 83 36 80 32C78 38 80 42 86 46Z" fill="url(#fl)"/><path d="M60 42C58 34 61 30 60 26C64 32 64 36 60 42Z" fill="url(#fl)"/>
<rect x="57" y="58" width="6" height="56" fill="url(#gf)"/><ellipse cx="60" cy="74" rx="8" ry="4" fill="url(#gf)"/><ellipse cx="60" cy="96" rx="9" ry="4" fill="url(#gf)"/>
<path d="M34 132C34 118 86 118 86 132Z" fill="url(#gf)"/><rect x="28" y="132" width="64" height="7" rx="3" fill="url(#gf)"/></svg>'''

DIV = '''<svg class="div" viewBox="0 0 300 24" aria-hidden="true"><g fill="currentColor"><circle cx="6" cy="16" r="3"/><circle cx="294" cy="16" r="3"/></g><path d="M8 16H128M172 16H292" stroke="currentColor" stroke-width="1.6"/><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M150 16C140 4 126 4 128 14C130 20 138 18 136 12M150 16C160 4 174 4 172 14C170 20 162 18 164 12"/><path d="M150 18l-6 6M150 18l6 6"/></g></svg>'''

def gcal(text, dates, loc, det):
    return ("https://calendar.google.com/calendar/render?" + urllib.parse.urlencode({"action": "TEMPLATE", "text": text, "dates": dates, "location": loc, "details": det})).replace("&", "&amp;")

# ---------- shared Tamil blocks ----------
FAMILY_BLOCK = '''
<div class="fams reveal">
  <div class="fam">
    <p>இலங்கை பாதுக்கை,<br>தெய்வத்திரு. மாணிக்கம் –<br>திருமதி ராஜபூபதி மகன் வழி பேரனும்,<br>சிவகங்கை மாவட்டம், கிருஷ்ணன்பட்டி<br>தெய்வத்திரு. சின்னையா –<br>திருமதி சந்திரபுஸ்பராணி மகள் வழி பேரனும்<br>திரு. M. சுப்ரமணியம் – திருமதி S. பிரமிளா<br>அவர்களின் திருவளர்ச்செல்வன்</p>
    <p class="who">S. தர்ஷன், <small>B.I.T. (Dist.) (Aus.)</small></p>
  </div>
  <div class="kal">{KALASAM}</div>
  <div class="fam">
    <p>இலங்கை, அதுருகிரிய<br>திரு. குருசிங்கே ஆராச்சிகே<br>சுசிரி பத்மகுமார –<br>திருமதி பரி குருசிங்கே<br>அவர்களின் திருவளர்ச்செல்வி</p>
    <p class="who">S. விகினி, <small>B.C.S. (Dist.) (U.K.)</small></p>
  </div>
</div>'''.replace("{KALASAM}", KALASAM)

HOSTS_BLOCK = '''
<p class="center em reveal">தங்கள் நல்வரவை அன்புடன் எதிர்நோக்கும்</p>
<div class="hosts reveal">
  <div>
    <p class="lab">தங்கள் அன்புள்ள</p>
    <p class="g">திரு. திருமதி M. சுப்பிரமணியம் – பிரமிளா</p>
    <p>இல.15, நெஷனல் ஹவுஸிங்,<br>தல்துவ, அவிசாவளை.<br>தொ.இல: <a href="tel:+94773521879">077 3521879</a></p>
    <p><span class="lab">சகோதரன்:</span> S. சஞ்சய், M.B.B.S.,<br><span class="lab">சகோதரன்:</span> S. சபேஸ்</p>
    <p>திரு.திருமதி P.K. ஜெயராஜா – மகேஸ்வரி<br>திரு.திருமதி M. சுரேஸ் – சசிகலா</p>
  </div>
  <div>
    <p class="lab">அவ்வண்ணமே கோரும்</p>
    <p class="g">திரு. திருமதி சுசிரி குருசிங்கே – பரி குருசிங்கே</p>
    <p>வாட்ஃபோர்ட், லண்டன்</p>
    <p><span class="lab">சகோதரி:</span> S. ரிசன்தி B.Med Sc.,<br><span class="lab">சகோதரன்:</span> S. ஹஸ்னக</p>
  </div>
</div>
<div class="kin reveal">
  <p class="lab">தாய்மாமன்மார்கள்:</p>
  <p class="g">திரு.திருமதி S. விஜயகுமார் – சிவஜோதி <span class="r">(SVS பார்மஸி)</span><br>தெய்வத்திரு. S. சுதர்சன்</p>
  <p class="lab">மைத்துனர்கள்:</p>
  <p class="g">V. கவின், S. ஜஸ்வின்</p>
  <p class="lab">மாமன்கள்:</p>
  <p>திரு.திருமதி M. முத்து – M. சிவகாமி<br>திரு.திருமதி A. பூபாலன்<br>திரு.திருமதி L. ஜனநாயகன்<br>திரு. L. ரொகான்</p>
</div>'''

WELCOME = [("தாலாட்டி வளர்த்த", "தாத்தா, பாட்டிகள்"), ("தூக்கி வளர்த்த", "அய்யா, அப்பாயிகள்"), ("தோள்களில் சுமந்து வளர்த்த", "தாய்மாமன்கள், அத்தைகள்"),
           ("அரவணைத்து வளர்த்த", "அத்தை மாமன்கள்"), ("பாராட்டி வளர்த்த", "பெரியப்பா, பெரியம்மாக்கள்"), ("சீராட்டி வளர்த்த", "சித்தப்பா, சித்திமார்கள்"),
           ("அன்பைக் கொடுத்த", "அண்ணன், அண்ணிகள்"), ("ஆக்கம் கொடுத்த", "அக்கா, மாமன்கள்"), ("கூடி விளையாடிய", "தம்பி, தங்கைகள்"),
           ("அறிவை வளர்த்த", "ஆசிரியப் பெருந்தகைகள்"), ("ஊக்கம் கொடுத்த", "உறவினர்கள்"), ("உறவாடி மகிழ்ந்த", "உள்ளம் கவர்ந்த நண்பர்கள்")]
WELCOME_BLOCK = '<div class="welcome reveal"><h3>தங்கள் நல்வரவை நாடும்:</h3><dl>' + "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in WELCOME) + '</dl></div>'

KURAL = '''<div class="kural reveal"><p>அன்பும் அறனும் உடைத்தாயின் இல்வாழ்க்கை<br>பண்பும் பயனும் அது. <span>(குறள்)</span></p>
<p class="en">“If love and virtue in the household reign, this is of life the perfect grace and gain.” <span>Thirukkural 45, tr. G. U. Pope</span></p></div>'''

DEITY = '''<p class="u">உ</p><p class="deity"><span>ஸ்ரீ மாடசாமி துணை</span> <span>ஸ்ரீ கருப்பு சாமி துணை</span> <span>ஸ்ரீ முருகன் துணை</span></p>'''

# ---------- variants ----------
WED = dict(
    slug="tw", title="Darshan & Vihini Tamil Wedding", accent="#a3122f", accentD="#5e0a1b", enamel=("#b42a40", "#4c0915"),
    plateWord="WEDS", coverTa="திருமண அழைப்பிதழ்", coverEn="Wedding Invitation",
    titleTa="திருமண அழைப்பிதழ்", titleEn="Wedding Invitation", photo="wed/photo.jpg", focus="50% 50%",
    dateTa="10-02-2027, புதன்கிழமை", dateEn="Wednesday · 10 February 2027",
    countTa="திருமணத்திற்கு இன்னும்", countEn="until our wedding day", iso="2027-02-10T10:00:00+05:30", day=10,
    tamil=f'''
<p class="greet reveal">அன்புடையீர், வணக்கம்.</p>
<p class="para reveal">நிகழும் மங்களகரமான பராபவ வருடம் தை மாதம் 27ம் நாள் (10-02-2027) புதன்கிழமை, சதுர்த்தி திதியும் உத்திரட்டாதி நட்சத்திரமும் சித்தயோகமும் கூடிய சுபயோக சுபதினத்தன்று காலை 10.00 மணிக்குமேல் 12.50 மணிக்குள் மேஷ லக்னத்தில் அபிஜித் முகூர்த்த சுபவேளையில்</p>
{DIV}{FAMILY_BLOCK}{DIV}
<p class="para reveal">ஆகிய இருவருக்கும் மனதொருமித்து மங்களநாள் பூண்டு இல்லற வாழ்வில் இணைய இறையருளும் பெரியோர் ஆசியும் கைகூடிய இவ்வேளையில் (இல.90, கோயில் வீதி, முகத்துவாரம், கொழும்பு-15) <b>முக்குலத்தோர் கலாச்சார மண்டபத்தில்</b> நடைபெறும் திருமணத்திலும் அதன்பின் நடைபெறும் விருந்துபசாரத்திலும் கலந்து தாங்கள் தங்கள் நட்பும் சுற்றமும் சூழ வருகை தந்து மணமக்களை வாழ்த்தியருள அன்புடன் அழைக்கின்றோம்.</p>
{HOSTS_BLOCK}''',
    english='''
<p class="deity en">Sri Murugan Thunai<br>Sri Maadasamy Thunai<br>Sri Karuppasamy Thunai</p>
<h2 class="script big">Wedding Invitation</h2>
<p class="g strong">Mr. &amp; Mrs. M. Subramaniyam</p><p class="small">(Thalduwa, Avissawella)</p>
<p class="it">solicit your esteemed presence with family and friends on the occasion of the marriage of their son</p>
<p class="nm">Selvan <span class="script">S. Darshan,</span> <small>B.I.T. (Dist.) (Aus)</small></p>
<p class="it">with</p>
<p class="nm">Selvi <span class="script">S. Vihini,</span> <small>B.C.S. (Dist.) (UK)</small></p>
<p class="it">D/o Mr. &amp; Mrs. Susiri Gurusinghe</p><p class="small">(Watford, London, United Kingdom)</p>
<p class="it">on Wednesday, the 10th February 2027, between 10.00 a.m. and 12.50 p.m., Mesha Lagnam Abhijeet Muhurtham at <b>Mukkulathur Cultural Hall,</b> No. 90, Temple Street, Modara, Colombo - 15, thereafter please join us for lunch</p>''',
    rows=[("நாள்", "Date", "Wednesday", "10 February 2027 · புதன்கிழமை"), ("நேரம்", "Time", "10.00 a.m. – 12.50 p.m.", "Mesha Lagnam · Abhijeet Muhurtham, followed by lunch"),
          ("இடம்", "Venue", "Mukkulathur Cultural Hall", "No. 90, Temple Street, Modara, Colombo 15<br>முக்குலத்தோர் கலாச்சார மண்டபம், கொழும்பு-15")],
    map="https://maps.app.goo.gl/4WYfcpmNu3Qt4xCP6",
    gcal=gcal("Wedding of Darshan & Vihini", "20270210T043000Z/20270210T072000Z", "Mukkulathur Cultural Hall, No. 90, Temple Street, Modara, Colombo 15", "Muhurtham 10.00 a.m. - 12.50 p.m., followed by lunch."),
    fx='["#fffaf0","#fffaf0","#f3c6d1","#b3122b","#d4ae5c"]',
)
REC = dict(
    slug="tr", title="Darshan & Vihini Tamil Reception", accent="#1d5a36", accentD="#0d3320", enamel=("#2f7a54", "#0f3524"),
    plateWord="WEDS", coverTa="திருமண வரவேற்பு", coverEn="Wedding Reception",
    titleTa="திருமண வரவேற்பு அழைப்பிதழ்", titleEn="Wedding Reception", photo="rec/photo.jpg", focus="50% 50%",
    dateTa="13-02-2027, சனிக்கிழமை", dateEn="Saturday · 13 February 2027",
    countTa="வரவேற்பு விழாவிற்கு இன்னும்", countEn="until our reception", iso="2027-02-13T18:30:00+05:30", day=13,
    tamil=f'''
<p class="greet reveal">அன்புடையீர், வணக்கம்.</p>
<p class="para reveal">எமது அன்புச் செல்வங்கள்</p>
{FAMILY_BLOCK}{DIV}
<p class="para reveal">ஆகிய இருவரின் திருமண வரவேற்பு விழா 13-02-2027 சனிக்கிழமை மாலை 6.30 மணி முதல் இரவு 11.00 மணி வரை கொழும்பு, ஜனாதிபதி மாவத்தையில் அமைந்துள்ள <b>தி கிங்ஸ்பரி ஹோட்டலில்</b> நடைபெறும். அவ்வேளையில் தாங்கள் தங்கள் நட்பும் சுற்றமும் சூழ வருகை தந்து, இராப்போசன விருந்தில் கலந்து மணமக்களை வாழ்த்தியருள அன்புடன் அழைக்கின்றோம்.</p>
{HOSTS_BLOCK}''',
    english='''
<h2 class="script big">Wedding Reception</h2>
<p class="g strong">Mr. &amp; Mrs. M. Subramaniyam</p><p class="small">(Thalduwa, Avissawella)</p>
<p class="it">and</p>
<p class="g strong">Mr. &amp; Mrs. Susiri Gurusinghe</p><p class="small">(Watford, London, United Kingdom)</p>
<p class="it">request the pleasure of your company with family and friends at the wedding reception of their children</p>
<p class="nm">Selvan <span class="script">S. Darshan,</span> <small>B.I.T. (Dist.) (Aus)</small></p>
<p class="it">with</p>
<p class="nm">Selvi <span class="script">S. Vihini,</span> <small>B.C.S. (Dist.) (UK)</small></p>
<p class="it">on Saturday, the 13th February 2027, from 6.30 p.m. to 11.00 p.m. at <b>The Kingsbury, Colombo,</b> 48 Janadhipathi Mawatha, Colombo 00100. Dinner will be served.</p>''',
    rows=[("நாள்", "Date", "Saturday", "13 February 2027 · சனிக்கிழமை"), ("நேரம்", "Time", "6.30 p.m. – 11.00 p.m.", "Dinner and celebrations"),
          ("இடம்", "Venue", "The Kingsbury Colombo", "48 Janadhipathi Mawatha, Colombo 00100<br>தி கிங்ஸ்பரி, கொழும்பு")],
    map="https://maps.app.goo.gl/sjh1LisshUaCaH2o6",
    gcal=gcal("Wedding Reception of Darshan & Vihini", "20270213T130000Z/20270213T173000Z", "The Kingsbury Colombo, 48 Janadhipathi Mawatha, Colombo 00100", "Reception 6.30 p.m. - 11.00 p.m."),
    fx='["#f6e2a6","#d4ae5c","#fffaf0","#f3c6d1","#7ea76c"]',
)

T = open("t_tamil.html").read()
for v in (WED, REC):
    rows = "".join(f'<div class="row"><dt>{a}<small>{b}</small></dt><dd><b>{c}</b>{d}</dd></div>' for a, b, c, d in v["rows"])
    rep = {
        "TITLE": v["title"], "ACCENT": v["accent"], "ACCENTD": v["accentD"],
        "SPRIG_T": sprig_tile("#ffffff", ".55"), "SPRIG_I": sprig_tile("#c8b9a0", ".45"), "OGEE": OGEE,
        "GARLAND": garland(), "FRAME": frame(v["enamel"]), "PLATE": PLATE, "VEL": vel(), "LAMP": LAMP, "DIV": DIV,
        "SPRAY_R": corner_spray(9), "SPRAY_L": corner_spray(5, True),
        "COVERTA": v["coverTa"], "COVEREN": v["coverEn"], "TITLETA": v["titleTa"], "TITLEEN": v["titleEn"],
        "DEITY": DEITY, "KURAL": KURAL, "FOCUS": v["focus"], "DATETA": v["dateTa"], "DATEEN": v["dateEn"],
        "COUNTTA": v["countTa"], "COUNTEN": v["countEn"], "ISO": v["iso"], "DAYNUM": str(v["day"]),
        "TAMIL": v["tamil"], "WELCOME": WELCOME_BLOCK, "ENGLISH": v["english"], "ROWS": rows,
        "MAP": v["map"], "GCAL": v["gcal"], "FXCOLS": v["fx"],
    }
    h = T
    for k, val in rep.items():
        h = h.replace("{{" + k + "}}", val)
    cnt=[0]
    def uniq(m):
        cnt[0]+=1; k=cnt[0]; svg=m.group(0)
        for gid in ("gf","en","fl"):
            svg=svg.replace(f'id="{gid}"',f'id="{gid}{k}"').replace(f'url(#{gid})',f'url(#{gid}{k})')
        return svg
    h=re.sub(r"<svg\b.*?</svg>",uniq,h,flags=re.S)
    assert "{{" not in h, h[h.index("{{"):h.index("{{") + 40]
    os.makedirs(v["slug"], exist_ok=True)
    open(f'{v["slug"]}/index.html', "w").write(h)
    shutil.copy(v["photo"], f'{v["slug"]}/photo.jpg')
    print(v["slug"], len(h))
