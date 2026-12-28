from pathlib import Path
from PIL import Image
import sys

refs = Path(sys.argv[1] if len(sys.argv)>1 else '../snake-main')
out = Path('public/garden-art')
out.mkdir(exist_ok=True)

def save(image, name):
    image.save(out / (name+'.png'))

records = Image.open(refs/'16-battle-records.png').convert('RGB')
for i, y in enumerate([301,355,409,463]):
    row = records.crop((545,y,1320,y+54))
    for left,right,kind in [(565,770,'mode'),(965,1070,'score'),(1180,1276,'badge')]:
        tile = records.crop((left,y+5,right,y+48))
        if kind!='score':
            save(tile,kind+str(i))
        row.paste(row.crop((left-551,5,left-545,48)).resize(tile.size),(left-545,5))
    save(row,'row'+str(i))

# Digit cells preserve the original figure spacing and baseline.
for i,(text,edges) in enumerate([('12,350',[970,983,1000,1009,1026,1044,1063]),('8,420',[975,993,1002,1020,1037,1056]),('5,610',[975,993,1002,1020,1037,1056]),('9,870',[975,993,1002,1020,1037,1056])]):
    for ch,x,end in zip(text,edges,edges[1:]):
        y=301+i*54
        save(records.crop((x,y+9,end,y+42)),f'digit{i}-{ch}')

chart=records.crop((941,598,1307,735))
for i,top in enumerate([633,647,618,635,647,605,658]):
    x=946+53*i
    save(records.crop((x,top,x+36,706)),f'column{i}')
    save(records.crop((x-5,710,x+41,735)),f'day{i}')
    chart.paste(records.crop((x-4,598,x-2,707)).resize((40,109)),(x-943,0))
chart.paste(records.crop((990,710,994,735)).resize((366,25)),(0,112))
save(chart,'chart')

titles=Image.open(refs/'15-titles.png')
save(titles.crop((985,395,1015,423)),'condition')
for i,y in enumerate([604,702]):
    for name,x in [('fill',809),('track',995)]:
        save(titles.crop((x,y,x+30,y+22)),name+str(i))
