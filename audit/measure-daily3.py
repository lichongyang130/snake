from PIL import Image
import statistics
im = Image.open('images/daily-challenge-v2.png').convert('RGB')
W,H = im.size
px = im.load()
def is_dirt(r,g,b):
    return r>185 and g>148 and b>100 and 35 < r-b < 115 and g-b>12 and r<252
# column runs -> centerline + width
cols = {}
for x in range(0, W, 8):
    runs=[]; start=None
    for y in range(350, H, 4):
        r,g,b = px[x,y]
        if is_dirt(r,g,b):
            if start is None: start=y
        else:
            if start is not None: runs.append((start,y)); start=None
    if start is not None: runs.append((start,H))
    runs=[(a,b) for a,b in runs if b-a>=28]
    if runs:
        a,b = max(runs, key=lambda t: t[1]-t[0])
        cols[x]=((a+b)/2, b-a)
exp_x = [0.185,0.373,0.518,0.690,0.848]
nodes=[]
for f in exp_x:
    cx=int(f*W); best=None
    for x in sorted(cols):
        if abs(x-cx)<=110 and (best is None or cols[x][1]>cols[best][1]): best=x
    cy,w = cols[best]
    nodes.append((best,cy))
    print('node near',cx,'-> x',best,'y',round(cy),'width',w,'design',round(best*1376/2048),round(cy*768/1152))
# cubic bezier least squares per span (t by chord length)
def solve(A,b):
    n=len(b)
    M=[row[:]+[b[i]] for i,row in enumerate(A)]
    for c in range(n):
        piv=max(range(c,n), key=lambda r: abs(M[r][c])); M[c],M[piv]=M[piv],M[c]
        d=M[c][c]
        for j in range(c,n+1): M[c][j]/=d
        for r in range(n):
            if r!=c:
                f=M[r][c]
                for j in range(c,n+1): M[r][j]-=f*M[c][j]
    return [M[i][n] for i in range(n)]
def bez(t,P):
    mt=1-t
    return tuple(mt**3*P[0][k]+3*mt*mt*t*P[1][k]+3*mt*t*t*P[2][k]+t**3*P[3][k] for k in range(2))
segs=[]; widths=[]
for i in range(4):
    P0,P3 = nodes[i], nodes[i+1]
    pts=[(x,cols[x][0]) for x in sorted(cols) if P0[0]<=x<=P3[0]]
    # chord-length t
    ts=[0.0]
    for j in range(1,len(pts)):
        ts.append(ts[-1]+((pts[j][0]-pts[j-1][0])**2+(pts[j][1]-pts[j-1][1])**2)**.5)
    ts=[t/ts[-1] for t in ts]
    # unknowns P1x,P1y,P2x,P2y ; build normal equations
    AtA=[[0.0]*4 for _ in range(4)]; Atb=[0.0]*4
    for (x,y),t in zip(pts,ts):
        mt=1-t; c1=3*mt*mt*t; c2=3*mt*t*t
        rowx=[c1,0,c2,0]; rowy=[0,c1,0,c2]
        bx=x-mt**3*P0[0]-t**3*P3[0]; by=y-mt**3*P0[1]-t**3*P3[1]
        for row,bv in ((rowx,bx),(rowy,by)):
            for a in range(4):
                Atb[a]+=row[a]*bv
                for bb in range(4): AtA[a][bb]+=row[a]*row[bb]
    P1x,P1y,P2x,P2y = solve(AtA,Atb)
    P=[P0,(P1x,P1y),(P2x,P2y),P3]
    res=[abs(bez(t,P)[1]-y) for (x,y),t in zip(pts,ts)]
    ds=768/1152
    seg=f"M{round(P0[0]*1376/2048)},{round(P0[1]*ds)} C{round(P1[0]*1376/2048)},{round(P1[1]*ds)} {round(P[2][0]*1376/2048)},{round(P[2][1]*ds)} {round(P3[0]*1376/2048)},{round(P3[1]*ds)}"
    segs.append(seg)
    span_w=[cols[x][1]*ds for x in sorted(cols) if P0[0]+0.2*(P3[0]-P0[0])<=x<=P0[0]+0.8*(P3[0]-P0[0])]
    med=statistics.median(span_w)
    widths.append(med)
    print(f'seg{i}: {seg}  resid_max={max(res)*ds:.1f} mean={sum(res)/len(res)*ds:.1f} (design px) dirtW_med={med:.0f} fill58={med*0.58:.0f}')
# coin centers (gold clusters near expected)
def gold_center(fx,fy,win=80):
    cx,cy=int(fx*W),int(fy*H); pts=[]
    for y in range(cy-win,cy+win):
        for x in range(cx-win,cx+win):
            r,g,b=px[x,y]
            if r>200 and g>145 and b<135 and r-b>65: pts.append((x,y))
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
    return (min(xs)+max(xs))/2,(min(ys)+max(ys))/2,len(pts)
coin_f=[(0.1855,0.602),(0.3776,0.4225),(0.5176,0.391),(0.693,0.642),(0.853,0.550)]
print('coins design:')
for fx,fy in coin_f:
    cx,cy,n=gold_center(fx,fy)
    print(f'  center=({cx*1376/2048:.0f},{cy*768/1152:.0f}) goldpx={n}')
# stat number centroids (dark pixels in chip lower halves)
def dark_center(x0,x1,y0,y1):
    pts=[]
    for y in range(y0,y1):
        for x in range(x0,x1):
            r,g,b=px[x,y]
            if r<125 and g<95 and b<75: pts.append((x,y))
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
    return (min(xs)+max(xs))/2,(min(ys)+max(ys))/2,len(pts)
for name,(x0,x1,y0,y1) in {'MatchesNum':(860,1010,240,305),'KeysNum':(1090,1210,240,305)}.items():
    cx,cy,n=dark_center(x0,x1,y0,y1)
    print(name,f'design=({cx*1376/2048:.0f},{cy*768/1152:.0f}) darkpx={n}')
