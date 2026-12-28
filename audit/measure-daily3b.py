from PIL import Image
import statistics
im = Image.open('images/daily-challenge-v2.png').convert('RGB')
W,H = im.size; px = im.load()
def is_dirt(r,g,b):
    return r>175 and g>140 and b>95 and r-b>30 and g-b>10 and r>g+8
def col_runs(x):
    runs=[]; start=None
    for y in range(340, H, 3):
        r,g,b = px[x,y]
        if is_dirt(r,g,b):
            if start is None: start=y
        else:
            if start is not None: runs.append((start,y)); start=None
    if start is not None: runs.append((start,H))
    return [(a,b) for a,b in runs if b-a>=24]
# expected node centers (2048x1152) from visual fractions
N = [(367,800),(766,613),(1067,674),(1413,860),(1741,734)]
def solve(A,b):
    n=len(b); M=[row[:]+[b[i]] for i,row in enumerate(A)]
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
    return tuple(mt**3*P[k][0]*0 + (mt**3*P[0][k]+3*mt*mt*t*P[1][k]+3*mt*t*t*P[2][k]+t**3*P[3][k]) for k in range(2))
ds=768/1152; dx=1376/2048
for i in range(4):
    P0,P3=N[i],N[i+1]; pts=[]; wids=[]
    for x in range(P0[0], P3[0]+1, 8):
        f=(x-P0[0])/(P3[0]-P0[0]); yexp=P0[1]+f*(P3[1]-P0[1])
        runs=col_runs(x)
        if not runs: continue
        a,b=min(runs, key=lambda t: abs((t[0]+t[1])/2-yexp))
        if abs((a+b)/2-yexp)>140: continue
        pts.append((x,(a+b)/2))
        if 0.18<f<0.82: wids.append((b-a)*ds)
    ts=[0.0]
    for j in range(1,len(pts)): ts.append(ts[-1]+((pts[j][0]-pts[j-1][0])**2+(pts[j][1]-pts[j-1][1])**2)**.5)
    ts=[t/ts[-1] for t in ts]
    AtA=[[0.0]*4 for _ in range(4)]; Atb=[0.0]*4
    for (x,y),t in zip(pts,ts):
        mt=1-t; c1=3*mt*mt*t; c2=3*mt*t*t
        for row,bv in (([c1,0,c2,0], x-mt**3*P0[0]-t**3*P3[0]), ([0,c1,0,c2], y-mt**3*P0[1]-t**3*P3[1])):
            for a2 in range(4):
                Atb[a2]+=row[a2]*bv
                for b2 in range(4): AtA[a2][b2]+=row[a2]*row[b2]
    P1x,P1y,P2x,P2y=solve(AtA,Atb); P=[P0,(P1x,P1y),(P2x,P2y),P3]
    res=[abs(bez(t,P)[1]-y) for (x,y),t in zip(pts,ts)]
    seg=f"M{round(P0[0]*dx)},{round(P0[1]*ds)} C{round(P[1][0]*dx)},{round(P[1][1]*ds)} {round(P[2][0]*dx)},{round(P[2][1]*ds)} {round(P3[0]*dx)},{round(P3[1]*ds)}"
    med=statistics.median(wids)
    print(f"seg{i}: {seg} resid_max={max(res)*ds:.1f} mean={sum(res)/len(res)*ds:.1f} dirtW={med:.0f} fill58={med*0.58:.0f} npts={len(pts)}")
print('nodes design:', [(round(x*dx),round(y*ds)) for x,y in N])
def gold_center(fx,fy,win=85):
    cx,cy=int(fx*W),int(fy*H); pts=[]
    for y in range(cy-win,cy+win):
        for x in range(cx-win,cx+win):
            r,g,b=px[x,y]
            if r>200 and g>145 and b<135 and r-b>65: pts.append((x,y))
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
    return (min(xs)+max(xs))/2,(min(ys)+max(ys))/2,len(pts)
print('coins design (center, goldpx):')
for fx,fy in [(0.1855,0.602),(0.3776,0.4225),(0.5176,0.391),(0.693,0.642),(0.853,0.550)]:
    cx,cy,n=gold_center(fx,fy); print(f'  ({cx*dx:.0f},{cy*ds:.0f}) n={n}')
def dark_center(x0,x1,y0,y1):
    pts=[]
    for y in range(y0,y1):
        for x in range(x0,x1):
            r,g,b=px[x,y]
            if r<125 and g<95 and b<75: pts.append((x,y))
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
    return (min(xs)+max(xs))/2,(min(ys)+max(ys))/2,len(pts)
for name,(x0,x1,y0,y1) in {'MatchesNum':(860,1010,238,308),'KeysNum':(1085,1215,238,308)}.items():
    cx,cy,n=dark_center(x0,x1,y0,y1); print(name,f'design=({cx*dx:.0f},{cy*ds:.0f}) darkpx={n}')
