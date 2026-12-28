from pathlib import Path
from PIL import Image, ImageDraw
import json,sys
out=Path('public/club-art')
out.mkdir(exist_ok=True)
data={}
for n in [*range(24,36),42]:
    src=Image.open(next(Path(sys.argv[1] if len(sys.argv)>1 else '../snake-main').glob(f'{n}-*'))).convert('RGB')
    w,h=src.size
    bg=src.copy()
    parts={}
    data[n]=[w,h,parts]
    def part(key,x,y,a,b):
        l,t,r,d=round(x*w/1376),round(y*h/768),round((x+a)*w/1376),round((y+b)*h/768)
        parts[key]=[l,t,r-l,d-t]
        tile=src.crop((l,t,r,d))
        tile.save(out/f'{n}-{key}.png')
        ImageDraw.Draw(bg).rectangle((l,t,r-1,d-1),'#f7e2b5')
    part('back',0,0,140,100)
    if n in (24,25):
        daily=n==24
        part('clock',1025 if daily else 1130,61 if daily else 40,236 if daily else 203,42)
        for i in range(5 if daily else 4):
            y=116*i
            part(f'icon{i}',480 if daily else 265,160+y,92,91)
            part(f'title{i}',583 if daily else 360,163+y,340,49)
            part(f'bar{i}',584 if daily else 362,(212 if daily else 216)+y,318 if daily else 291,38)
            part(i,1030 if daily else 747,166+y,190 if daily else 158,84)
        if not daily:part('week',285,672,105,43);part('track',425,665,510,26)
    if n==26:
        part('total',570,162,241,48);part('track',813,160,452,55)
        for i in range(6):
            x=563+i%3*241;y=i//3*242
            part(f'icon{i}',x,225+y,229,125);part(f'title{i}',x,350+y,229,67)
            part(i,x,417+y,229,41)
    if n in (27,28):
        if n==28:part('clock',932,174,118,50);part('track',544,232,692,36)
        for i in range(7 if n==27 else 4):
            x=348+i*118 if n==27 else 523+i*185
            part(f'icon{i}',x,301,111 if n==27 else 173,155 if n==27 else 205)
            if n==27:part(i,x,456,111,38)
            else:part(i,x,511,173,68)
        if n==27:part('sign',588,534,330,105)
    if n==29:
        part('clock',776,133,240,47)
        part('open',613,482,279,105);part('key',909,482,277,105)
        for i in range(3):part(i,500+270*i,590,270,145)
    if 30<=n<=32:
        for i in range(3):part(i,530+i*260,120,260,85)
        part('local',500,625,810,90)
    if n==33:
        part('balance',1173,39,117,59)
        for i in range(4):part('invite'+str(i),847,238+i*83,191,63)
        part('chat',185,500,365,220);part('play',600,565,390,135)
    if n==34:
        part('event',438,298,223,35)
        for i in range(2):
            part(f'icon{i}',400+i*410,334,294,179);part(i,420+i*410,522,249,87)
    if n==35:
        part('profile',135,20,112,76);part('balance',1182,28,114,57)
        part('pass',1100,320,270,270);part('rewards',365,650,670,105)
        for i in range(3):part(i,282+i*260,430,226,195)
    if n==42:
        for i in range(3):part(i,500,201+116*i,620,104)
        part('agree',392,539,95,78);part('exit',395,630,275,110);part('continue',670,630,330,110)
    bg.save(out/f'{n}.png')
Path('src/club-art.json').write_text(json.dumps(data,indent=2))
