import urllib.parse,os,shutil
t=open('t2.html').read()
def zari():
    s='<svg xmlns="http://www.w3.org/2000/svg" width="40" height="50" viewBox="0 0 40 50"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e2a6"/><stop offset=".5" stop-color="#d4ae5c"/><stop offset="1" stop-color="#94702b"/></linearGradient></defs><path d="M20 11l11 14-11 14-11-14z" fill="none" stroke="url(#g)" stroke-width="2"/><path d="M20 18l5.5 7-5.5 7-5.5-7z" fill="url(#g)"/><circle cx="2" cy="25" r="1.8" fill="url(#g)"/><circle cx="38" cy="25" r="1.8" fill="url(#g)"/><path d="M0 14h40M0 36h40" stroke="url(#g)" stroke-width="1" stroke-dasharray="2 2"/></svg>'
    return "data:image/svg+xml,"+urllib.parse.quote(s)
def gcal(text,dates,loc,det):
    return ("https://calendar.google.com/calendar/render?"+urllib.parse.urlencode({"action":"TEMPLATE","text":text,"dates":dates,"location":loc,"details":det})).replace("&","&amp;")
W=dict(TITLE="Darshan & Vihini Wedding",THEMENAME="kumkum-red",SILK="#7d1221",SILK2="#a8283c",SILKD="#3a050c",MAIN="#6e0f1b",INK="#3a0a10",
 KICK="Wedding Invitation",SHORTDATE="10 · 02 · 2027",HEROKICK="Together with their families, we invite you to our wedding",
 FOCUS="50% 0%",HDATE="Wednesday · 10 February 2027",HSUB="Mukkulathur Cultural Hall, Colombo",
 COUNTTITLE="Counting down to our wedding day",LEAD="request the honour of your presence with family and friends on the occasion of the marriage of their children",
 DAY="Wednesday",DATE="10 February 2027",TIME="10.00 a.m. – 12.50 p.m.",TIMENOTE="Followed by lunch",VENUE="Mukkulathur Cultural Hall",ADDR="No. 90, Temple Street, Modara, Colombo 15",
 MAP="https://maps.app.goo.gl/4WYfcpmNu3Qt4xCP6",ISO="2027-02-10T10:00:00+05:30",DAYNUM="10",ENDLINE="We hope to see you there",
 FXCOLS='["#fffaf0","#fff3dc","#b3122b","#d4ae5c","#fffaf0"]',
 GCAL=gcal("Wedding of Darshan & Vihini","20270210T043000Z/20270210T072000Z","Mukkulathur Cultural Hall, No. 90, Temple Street, Modara, Colombo 15","Ceremony 10.00 a.m. - 12.50 p.m., followed by lunch."),PHOTO="w_photo.jpg")
R=dict(TITLE="Darshan & Vihini Reception",THEMENAME="emerald-green",SILK="#0f5038",SILK2="#2a7d5a",SILKD="#05241a",MAIN="#0d4632",INK="#0b2c20",
 KICK="Wedding Reception",SHORTDATE="13 · 02 · 2027",HEROKICK="Together with their families, we invite you to our wedding reception",
 FOCUS="50% 18%",HDATE="Saturday · 13 February 2027",HSUB="The Kingsbury, Colombo",
 COUNTTITLE="Counting down to our reception",LEAD="request the pleasure of your company for an evening of dinner and celebration at the wedding reception of their children",
 DAY="Saturday",DATE="13 February 2027",TIME="6.30 p.m. – 11.00 p.m.",TIMENOTE="Dinner and celebrations",VENUE="The Kingsbury Colombo",ADDR="48 Janadhipathi Mawatha, Colombo 00100",
 MAP="https://maps.app.goo.gl/sjh1LisshUaCaH2o6",ISO="2027-02-13T18:30:00+05:30",DAYNUM="13",ENDLINE="Join us for an evening to remember",
 FXCOLS='["#f6e2a6","#d4ae5c","#fffaf0","#e9c776","#2a7d5a"]',
 GCAL=gcal("Wedding Reception of Darshan & Vihini","20270213T130000Z/20270213T173000Z","The Kingsbury Colombo, 48 Janadhipathi Mawatha, Colombo 00100","Reception 6.30 p.m. - 11.00 p.m."),PHOTO="r_photo.jpg")
for d,name in ((W,"wed"),(R,"rec")):
    os.makedirs(name,exist_ok=True)
    h=t.replace("{{ZARI}}",zari())
    for k,v in d.items(): h=h.replace("{{"+k+"}}",v)
    assert "{{" not in h
    open(f"{name}/index.html","w").write(h)
    shutil.copy(d["PHOTO"],f"{name}/photo.jpg")
print("ok")
