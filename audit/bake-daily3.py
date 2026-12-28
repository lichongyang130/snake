from PIL import Image, ImageDraw, ImageFont
im = Image.open('images/daily-challenge-v2.png').convert('RGBA')
W,H = im.size
# Back pill button baked at fractions of the 2048x1152 art (top-left, right of corner flower)
x0,y0,w,h = int(0.1367*W), int(0.0694*H), int(0.0977*W), int(0.0637*H)
ov = Image.new('RGBA', (W,H), (0,0,0,0)); d = ImageDraw.Draw(ov)
d.rounded_rectangle([x0+5,y0+7,x0+w+5,y0+h+7], radius=h//2, fill=(60,35,10,110))  # shadow
# vertical green gradient
for i in range(h):
    t=i/max(1,h-1)
    r=int(150-55*t); g=int(215-35*t); b=int(85-25*t)
    d.rounded_rectangle([x0,y0+i,x0+w,y0+i+1], radius=0, fill=(r,g,b,255))
# clip gradient to pill shape by redrawing border+inner outline
d.rounded_rectangle([x0,y0,x0+w,y0+h], radius=h//2, outline=(255,246,214,255), width=6)
d.rounded_rectangle([x0+7,y0+7,x0+w-7,y0+h-7], radius=(h-14)//2, outline=(255,255,255,90), width=3)
im.alpha_composite(ov)
d = ImageDraw.Draw(im)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 40)
txt = '← Back'
bbox = d.textbbox((0,0), txt, font=font)
tw, th = bbox[2]-bbox[0], bbox[3]-bbox[1]
tx, ty = x0+(w-tw)//2-bbox[0], y0+(h-th)//2-bbox[1]
d.text((tx+2,ty+3), txt, font=font, fill=(40,70,20,255))
d.text((tx,ty), txt, font=font, fill=(255,255,255,255))
im.convert('RGB').save('images/daily-challenge-v3.png')
print('saved v3, pill at', x0,y0,w,h)
