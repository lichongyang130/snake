from PIL import Image, ImageDraw
im = Image.open('images/daily-challenge-v3.png').convert('RGB')
W,H = im.size; d = ImageDraw.Draw(im)
# candidate segments in design coords (1376x768) -> scale to 2048x1152
SEGS = [
 ((247,533),(296,520),(421,444),(515,409)),
 ((515,409),(583,396),(645,427),(717,449)),
 ((717,449),(815,484),(878,542),(949,573)),
 ((949,573),(1030,547),(1102,502),(1170,489)),
]
def bez(t,P):
    mt=1-t
    return (mt**3*P[0][0]+3*mt*mt*t*P[1][0]+3*mt*t*t*P[2][0]+t**3*P[3][0],
            mt**3*P[0][1]+3*mt*mt*t*P[1][1]+3*mt*t*t*P[2][1]+t**3*P[3][1])
sx,sy = W/1376, H/768
for P in SEGS:
    pts=[(bez(t/60,P)[0]*sx, bez(t/60,P)[1]*sy) for t in range(61)]
    d.line(pts, fill=(60,140,10), width=58)   # edge
    d.line(pts, fill=(130,220,30), width=50)  # fill preview
im.resize((1536,864)).save('audit/sim-daily8.png')
print('sim saved')
