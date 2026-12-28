from PIL import Image,ImageChops,ImageDraw,ImageFilter
from pathlib import Path
import sys
import hashlib
hashes='''7c459cd21dc526484c787860d1a1ddebec6f89111c146aebda66f775aefbecfb
7c459cd21dc526484c787860d1a1ddebec6f89111c146aebda66f775aefbecfb
f0466cba91f766397c2b7bbb3cd53c642b5b6de150c94da01e4d4e18b8a3f28b
dcd7ed40207d0d9881fc96fac047f2a52267979cff03d8057de90d6b6ac20dc3
2ddf1ed75bbfbf7f1cf51c05cc3b1be457029054a8a61a2a73e568d76c1104c9
560e45440ec793aebffc7fef3b2720fcd21037abb26b838f767b427cd9651a64
4ef84f816f37f5506ac0669a021f985a7f1d7b831d67def40d8fcdb4ca35e442
570659c87fc0d9f372f73d9fa80e286cd52680f473844120522b611db7dae59e'''.split()
for n,digest in enumerate(hashes,16):
    path=Path(f'audit/{n}-dynamic.png')
    assert hashlib.sha256(path.read_bytes()).hexdigest()==digest
    if 'diff' in sys.argv:
        mask=Image.open(path)
        ref=Image.open(f'../snake-main/{n}.png').convert('RGB')
        shot=Image.open(f'audit/{n}.png').convert('RGB')
        assert ref.size==shot.size==mask.size==(1376,768)
        d=ImageChops.difference(ref,shot)
        d.save(f'audit/{n}-diff.png')
        def count(im): return sum(c!=(0,0,0) for c in im.getdata())
        full=count(d)
        d.paste((0,0,0),(0,0,1376,768),mask)
        print(n,full,count(d),mask.histogram()[0],d.getbbox())
if 'diff' in sys.argv: sys.exit()
out=Path('public/frames')
out.mkdir(exist_ok=True)
rules=[]
source=Image.open('../snake-main/23.png').convert('RGBA')
# Keep the contour, replace the printed price with a clean vertical strip.
button=source.crop((551,350,727,416))
button.paste(button.crop((29,10,30,50)).resize((116,40),Image.Resampling.NEAREST),(30,10))
button.save(out/'action.png')
assert not ImageChops.difference(*[Image.open(f'../snake-main/{i}.png').convert('RGB') for i in (16,17)]).getbbox()
# Edge-density boundaries, excluding wallet, back button and data panels.
regions={16:(448,128,896),18:(1376,496,896),19:(704,768,640),
         20:(480,448,896),21:(512,768,896),22:(672,768,896),23:(480,768,896)}
for n in range(16,24):
    ref=Image.open(f'../snake-main/{n}.png').convert('RGB')
    assert ref.size==(1376,768)
    key=16 if n==17 else n
    w,h,end=regions[key]
    boxes={'banner':(160,0,end,128),'scene':(0,128,w,768 if key==16 else h)}
    if key==18: boxes['scene']=(0,128,544,496); boxes['mirror']=(864,128,1376,496)
    if key==20: boxes['chest']=(480,128,768,416)
    if key==19: boxes['scene']=(0,240,704,768)
    layers=[]
    for part,box in boxes.items():
        x,y,r,b=box
        name=f'{key}-{part}.png'
        if n!=17: ref.crop(box).save(out/name)
        layers.append(f'url(/frames/{name}) {x}px {y}px no-repeat')
    if n!=17: rules.append(f'dialog[data-frame="{key}"]'+'{--art:'+','.join(layers)+';}')
    if n in (21,22,23):
        centers={21:[656,928,1200],22:[800,1024,1248],23:[656,928,1200]}[n]
        for i in range(6):
            x,y=centers[i%3],264+288*(i//3)
            ref.crop((x-65,y-48,x+65,y+48)).save(out/f'{n}-icon{i}.png')
            if n==22: continue
            target='.catalog article:nth-child('+str([2,3,4,5,6,8][i])+') .sample' if n==22 else '.stalls article:nth-child('+str(i+1)+')'
            rules.append(f'dialog[data-frame="{n}"] {target}::before'+'{content:"";display:block;width:130px;height:96px;margin:auto;background:url(/frames/'+str(n)+'-icon'+str(i)+'.png);border-radius:20px}')
    mask=Image.new('L',ref.size)
    def components(box,ink):
        # Join overlapping runs on adjacent scanlines (8-connectivity).
        l,t,r,b=box
        active={}
        previous=[]
        for y in range(t,b):
            runs=[]
            x=l
            while x<r:
                if not ink(*ref.getpixel((x,y))):
                    x+=1
                    continue
                start=x
                while x<r and ink(*ref.getpixel((x,y))): x+=1
                runs.append((start,x))
            current=[]
            for a,c in runs:
                matches={idx for u,v,idx in previous if u<=c and v>=a}
                idx=min(matches,default=(y,a))
                active.setdefault(idx,[]).append((y,a,c))
                if len(matches)>1:
                    for old in matches-{idx}: active[idx].extend(active.pop(old))
                    for run in previous+current:
                        if run[2] in matches: run[2]=idx
                current.append([a,c,idx])
            for idx in set(active)-{run[2] for run in current}: yield active.pop(idx)
            previous=current
        yield from active.values()
    def lettering(box):
        for group in list(components(box,lambda red,g,b: g<158 and red<224)):
            if len(group)<2: continue
            for y,l,r in group:
                if r-l<65: erase((l-1,y,r+1,y+1))
    def separate(name,box,points):
        x,y,r,b=box
        sprite=ref.crop(box).convert('RGBA')
        alpha=Image.new('L',sprite.size)
        ImageDraw.Draw(alpha).polygon(points,255)
        # Refine only the boundary; dark eyes and highlights belong to the subject.
        core=alpha.filter(ImageFilter.MinFilter(13))
        rim=alpha.filter(ImageFilter.MaxFilter(7))
        for j in range(b-y):
            for k in range(r-x):
                if not rim.getpixel((k,j)) or core.getpixel((k,j)): continue
                red,g,blue,_=sprite.getpixel((k,j))
                if name=='trial1':
                    subject=(blue>g+12 and red>g+25) or (j<72 and g>red+8) or g<74
                elif name=='gold4':
                    subject=g>blue+73 or (j<46 and g>red+5) or g<75
                else:
                    subject=blue>red+8 or g>red+8 or g<82
                alpha.putpixel((k,j),255 if subject else 0)
        alpha=alpha.filter(ImageFilter.MedianFilter(3))
        sprite.putalpha(alpha)
        sprite.save(out/f'{name}.png')
        # Interpolate only inside the silhouette, using uncovered pixels on both sides.
        for j in range(b-y):
            span=alpha.crop((0,j,r-x,j+1)).getbbox()
            if not span: continue
            lo,_,hi,_=span
            a=ref.getpixel((x+lo-1,y+j)); z=ref.getpixel((x+hi,y+j))
            for k in range(lo,hi):
                if alpha.getpixel((k,j)):
                    ref.putpixel((x+k,y+j),tuple((u*(hi-k)+v*(k-lo))//(hi-lo) for u,v in zip(a,z)))
    # Replace ink only, interpolating between clean pixels on the same scanline.
    def erase(box,light=False):
        l,t,r,b=box
        for y in range(t,b):
            row=[ref.getpixel((x,y)) for x in range(l-1,r+1)]
            ink=set()
            for j,(red,green,blue) in enumerate(row[1:-1],1):
                if (red>172 and green>134) if light=='badge' else ((min(red,blue)>145 or green<105) if light else (green<180 or red<206)):
                    ink.update((j-1,j,j+1))
            for j in range(1,len(row)-1):
                if j not in ink: continue
                a=c=j
                while a>0 and a in ink: a-=1
                while c<len(row)-1 and c in ink: c+=1
                ref.putpixel((l+j-1,y),tuple((u*(c-j)+v*(j-a))//(c-a) for u,v in zip(row[a],row[c])))
    def ribbon(box,blue=False):
        l,t,r,b=box
        crop=ref.crop(box)
        band=Image.new('L',crop.size)
        band.putdata([255 if (z>red+32 if blue else red>g+80) else 0 for red,g,z in crop.getdata()])
        # Close small glyph gaps without replacing the surrounding card or heading.
        interior=band.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.MinFilter(17))
        for j in range(crop.height):
            for k in range(crop.width):
                if not interior.getpixel((k,j)) or band.getpixel((k,j)): continue
                samples=[crop.getpixel((u,v)) for v in range(max(0,j-7),min(crop.height,j+8),2) for u in range(max(0,k-7),min(crop.width,k+8),2) if band.getpixel((u,v))]
                if samples: ref.putpixel((l+k,t+j),tuple(sum(ch)//len(ch) for ch in zip(*samples)))
    if key>=20:
        erase((1044,48,1139,82))
        erase((1255,48,1330,82))
    if key==22:
        for box in [(0,270,101,318),(144,375,243,417),(373,142,454,186),(838,498,888,525)]:
            erase(box,'badge')
        ribbon((382,52,479,128))
    def piece(name,box,holes=(),selector=None):
        x,y,r,b=box
        tile=ref.crop(box).convert('RGBA')
        for a,t,c,f in holes:
            tile.paste((0,0,0,0),(a-x,t-y,c-x,f-y))
            ImageDraw.Draw(mask).rectangle((a,t,c-1,f-1),255)
        if n==17: return
        tile.save(out/f'{key}-{name}.png')
        target=selector or '.'+name
        rules.append(f'.artStage {target}.s{key}'+'{'+f'left:{x}px;top:{y}px;width:{r-x}px;height:{b-y}px;background:url(/frames/{key}-{name}.png) no-repeat'+'}')
    piece('heading',(0,0,1376,128),[(0,0,160,128),(896,0,1376,128)]+{19:[(210,96,600,128)]}.get(key,[]))
    piece('back',(0,0,160,128))
    piece('wallet',(896,0,1376,128))
    if key in (18,19,20,21,22):
        x,y,w,h,pad={18:(1056,558,272,88,42),19:(1100,329,202,69,33),20:(801,416,232,66,26),21:(646,378,106,52,15),22:(709,371,158,53,25)}[key]
        base=ref.crop((x,y,x+w,y+h))
        base.paste(base.crop((pad,0,pad+1,h)).resize((w-2*pad,h),Image.Resampling.NEAREST),(pad,0))
        base.save(out/f'{key}-button.png')
        rules.append(f'.artStage.s{key}'+'{'+f'--action:url(/frames/{key}-button.png)'+'}')
    if key in (21,22,23):
        xs={21:[512,776,1056,1336],22:[672,896,1120,1344],23:[496,776,1056,1320]}[key]
        sale=[(0,246,124,335),(126,350,264,428),(356,128,460,196)] if key==22 else []
        piece('market',(0,128,xs[0],768))
        for a,t,c,f in sale: ImageDraw.Draw(mask).rectangle((a,t,c-1,f-1),0)
        piece('trim',(xs[-1],128,1376,736))
        if key==23:
            erase((748,729,1132,764),True)
        piece('shelf',(xs[0],736,1376,768))
        for i in range(6):
            x,r=xs[i%3:i%3+2]; y=128+304*(i//3)
            top=y+(96 if key==22 else 80)
            low=y+(176 if key==23 else 184)
            holes=[]
            col=i%3
            if key==21:
                if i==2: erase((1265,154,1325,187),True)
                by=378 if i<3 else 667
                bx=[646,924,1204][col]
                bw,bh=106,52
                lettering((x+25,by-47,r-22,by-5))
                erase((bx-81,by+7,bx-6,by+43))
            if key==22:
                by=371 if i<3 else 677
                bx=709+224*col
                bw,bh=158,53
                erase((bx+27,by-41,bx+135,by-2))
            if key==23:
                cx=[639,911,1182][i%3]
                by=350 if i<3 else 643
                top=y+76
                low=305 if i<3 else 600
                bx,bw,bh=cx-88,176,66
                lettering((cx-106,low,cx+106,by-1))
                if col==1:
                    patch=ref.crop((932,y,1045,y+69))
                    ink=Image.new('L',patch.size)
                    ink.putdata([255 if red>126 and green>130 and blue>125 else 0 for red,green,blue in patch.getdata()])
                    ink=ink.filter(ImageFilter.MaxFilter(5))
                    ref.paste(patch.filter(ImageFilter.MinFilter(11)).filter(ImageFilter.GaussianBlur(2)),(932,y),ink)
                if col==2: erase((1206,y+8,1319,y+57),'badge')
                rules.append(f'.artStage .frame{i}.s23'+'{'+f'--cx:{cx-x}px;--by:{by-y}px;'+'}')
            inset={21:20,22:36,23:30}[key]
            erase((bx+inset,by+9,bx+bw-inset,by+bh-8),True)
            ref.crop((bx,by,bx+bw,by+bh)).save(out/f'{key}-action{i}.png')
            rules.append(f'.artStage .frame{i}.s{key}'+'{'+f'--btn:url(/frames/{key}-action{i}.png);--bx:{bx-x}px;--by:{by-y}px;--bw:{bw}px;--bh:{bh}px;'+'}')
            piece(f'frame{i}',(x,y,r,y+304),[(bx,by,bx+bw,by+bh),(x+32,top,r-32,low)])
            piece(f'item{i}',(x+32,top,r-32,low))
            ImageDraw.Draw(mask).rectangle((x+32,top,r-33,low-1),0)
            if n!=17:
                rules.append(f'.artStage .frame{i}.s{key}'+ '{'+f'--low:{low-y}px;'+'}')
    elif key==16:
        piece('pet',(0,128,480,768))
        for left,right in [(591,682),(795,875),(998,1092),(1187,1305)]:
            erase((left,182,right,216))
        piece('summary',(480,128,1376,240))
        for j in range(4):
            y=298+54*j
            for left,right in [(552,775),(949,1074)]: lettering((left,y,right,y+49))
            ref.paste(ref.crop((806,y,815,y+49)).resize((142,49)),(1152,y))
        piece('matches',(480,240,1376,534))
        for y in [600,646,691]: lettering((574,y,882,y+39))
        for group in list(components((929,590,1315,708),lambda red,g,b:max(red,g,b)-min(red,g,b)>68 or g<150)):
            for y,l,r in group:
                ref.paste(ref.crop((923,y,928,y+1)).resize((r-l,1)),(l,y))
        lettering((930,708,1315,739))
        piece('totals',(480,534,1376,768))
    elif key==18:
        separate('trial1',(560,278,824,532),[(111,65),(79,53),(66,33),(86,25),(113,34),(122,19),(151,10),(155,35),(133,58),(166,61),(194,78),(211,104),(208,133),(185,155),(160,165),(182,178),(226,172),(240,183),(205,196),(169,213),(135,231),(86,243),(43,239),(13,220),(5,199),(18,178),(53,165),(82,159),(66,136),(65,103),(80,82)])
        lettering((623,178,745,218))
        erase((744,209,811,272),True)
        piece('room',(0,128,1376,536))
        # Retain the original outer bevel and footer; clear only the printed slots.
        for y in range(536,751):
            if y<601:
                erase((554,y,833,y+1))
                continue
            strip=ref.crop((337,y,370,y+1))
            for j in range(19):
                band=strip if j%2 else strip.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
                ref.paste(band.crop((0,0,min(33,614-j*33),1)),(370+j*33,y))
        piece('dresser',(0,536,1376,768),[(1056,558,1328,646),(1056,657,1328,745)])
        for name,box in [('start',(1056,558,1328,646)),('unlock',(1056,657,1328,745))]:
            x,y,r,b=box
            erase((x+52,y+13,r-35,b-12),True)
            ref.crop(box).save(out/f'{name}.png')
    elif key==19:
        ref.crop((242,282,566,658)).save(out/'equipped0.png')
        piece('hint',(816,688,1360,768))
        piece('edge',(1360,128,1376,768))
        erase((278,176,551,219))
        piece('wardrobe',(0,128,816,768),[(242,282,566,658)])
        for i in range(4):
            x=816+272*(i%2); y=128+280*(i//2)
            cx=[945,1185][i%2]
            ref.crop((cx-85,y+58,cx+85,y+190)).save(out/f'owned{i}.png')
            ref.crop((cx-72,y+70,cx+72,y+186)).save(out/f'skin{i}.png')
            erase((x+22,y+12,x+245,y+58))
            pad=55 if i else 88
            erase((cx-pad,y+208,cx+pad,y+259),True)
            piece(f'frame{i}',(x,y,x+272,y+280),[(cx-85,y+58,cx+85,y+190)])
    else:
        ref.crop((843,202,984,329)).save(out/'skin4.png')
        separate('gold4',(825,165,1037,348),[(64,0),(130,0),(129,21),(157,29),(181,50),(194,83),(181,120),(154,133),(165,151),(144,173),(76,179),(41,162),(35,134),(26,112),(31,72),(49,47),(73,34)])
        erase((830,348,1020,412))
        piece('vault',(0,128,1376,502),[(799,416,1042,486)])
        piece('treasure',(0,502,480,768))
        for i in range(4):
            x=480+224*i
            cx=[600,811,1020,1227][i]
            separate('skin'+str(i+4) if i else 'mint3',(cx-67,530,cx+71,645),[(55,25),(60,8),(91,4),(96,20),(119,29),(134,47),(133,72),(112,88),(117,100),(97,111),(36,111),(30,97),(48,84),(34,69),(32,50),(44,32)])
            lettering((x+10,646,x+213,677))
            erase((cx-66,681,cx+71,740),True)
            piece(f'frame{i}',(x,502,x+224,768))
        for i in range(8):
            path=out/f'skin{i}.png'
            icon=Image.open(path).convert('RGBA')
            # Flood from the perimeter so highlights inside the character stay opaque.
            w,h=icon.size
            alpha=icon.getchannel('A')
            if i in (0,4):
                alpha=Image.new('L',icon.size)
                contour=[(48,34),(64,15),(96,3),(127,18),(143,49),(126,69),(134,99),(110,115),(30,115),(20,93),(34,72),(48,64)] if i==0 else [(15,33),(45,6),(97,1),(136,22),(140,78),(121,108),(85,126),(23,117),(4,84)]
                ImageDraw.Draw(alpha).polygon(contour,255)
            todo=[(u,v) for u in range(w) for v in (0,h-1)]+[(u,v) for v in range(h) for u in (0,w-1)]
            seen=set()
            while todo:
                u,v=todo.pop()
                if (u,v) in seen or not (0<=u<w and 0<=v<h): continue
                seen.add((u,v))
                red,g,blue,_=icon.getpixel((u,v))
                if red>190 and g>155 and blue>106 and red>=blue-10 and g>=blue-22:
                    alpha.putpixel((u,v),0)
                    todo.extend([(u-1,v),(u+1,v),(u,v-1),(u,v+1)])
            icon.putalpha(alpha.filter(ImageFilter.GaussianBlur(.65)))
            icon.save(path)
Path('src/crops.css').write_text('\n'.join(rules))
