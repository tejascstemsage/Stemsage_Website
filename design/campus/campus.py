import math,sys
CX,CY,C=620,430,.866
def P(u,v,z=0): return (CX+(u-v)*C, CY+(u+v)*.5-z)
def pts(l): return ' '.join(f'{x:.1f},{y:.1f}' for x,y in l)
def poly(l,f,e=''): return f'<polygon points="{pts([P(*p) for p in l])}" fill="{f}" {e}/>'
def line(l,s,w=1.5,e=''): return f'<polyline points="{pts([P(*p) for p in l])}" fill="none" stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {e}/>'
def R(u,v0,v1,z0,z1,f,e=''): return poly([(u,v0,z0),(u,v1,z0),(u,v1,z1),(u,v0,z1)],f,e)   # faces right
def L(v,u0,u1,z0,z1,f,e=''): return poly([(u0,v,z0),(u1,v,z0),(u1,v,z1),(u0,v,z1)],f,e)   # faces left
def T(u0,u1,v0,v1,z,f,e=''): return poly([(u0,v0,z),(u1,v0,z),(u1,v1,z),(u0,v1,z)],f,e)
def box(u0,u1,v0,v1,z0,z1,top,left,right): return L(v1,u0,u1,z0,z1,left)+R(u1,v0,v1,z0,z1,right)+T(u0,u1,v0,v1,z1,top)
def disc(u,v,r,z,f,e=''):
    x,y=P(u,v,z); return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r*1.22:.1f}" ry="{r*.707:.1f}" fill="{f}" {e}/>'
def txtR(u,v,z,s,size,f='#fff',ls=1): x,y=P(u,v,z); return f'<text transform="matrix(.866,-.5,0,1,{x:.1f},{y:.1f})" font-family="Arial,sans-serif" font-weight="700" font-size="{size}" letter-spacing="{ls}" fill="{f}" text-anchor="middle">{s}</text>'
def txtL(u,v,z,s,size,f='#fff',ls=1): x,y=P(u,v,z); return f'<text transform="matrix(.866,.5,0,1,{x:.1f},{y:.1f})" font-family="Arial,sans-serif" font-weight="700" font-size="{size}" letter-spacing="{ls}" fill="{f}" text-anchor="middle">{s}</text>'
def shadow(u0,u1,v0,v1,d=22): return poly([(u0,v1,0),(u1,v1,0),(u1,v0,0),(u1+d,v0+d*.2,0),(u1+d,v1+d*.4,0),(u0+d*.6,v1+d*.4,0)],'#0F1B3D','opacity=".13"')
NV,NV2,NV3='#0F1B3D','#1B2B59','#2E4279'
RD,RD2,RD3='#C8250E','#A51E0B','#DE4A32'
W1,W2,W3='#FFFFFF','#F3EFE9','#DDD9D6'
GL,GL2='#BCD8F0','#8DB6DA'
O=[]; CUR=[None,False]
def add(d,s,main=False):
    if CUR[0]: s=f'<g data-stage="{CUR[0]}"'+(' class="eco-main"' if main else '')+f'>{s}</g>'
    O.append((d,s))

def tree(u,v,s=1,k=0):
    x,y=P(u,v); g=[('#5F9172','#7BAA8A','#98C0A2'),('#4F8066','#6A9A7E','#88B396')][k]
    a=disc(u+5*s,v+3*s,11*s,0,NV,'opacity=".14"')
    a+=f'<rect x="{x-1.8*s:.1f}" y="{y-16*s:.1f}" width="{3.6*s:.1f}" height="{16*s:.1f}" rx="1" fill="#8A6A52"/>'
    if k==0:
        for dx,dy,r,c in((0,-25,13,g[0]),(-3,-30,11.5,g[1]),(-5,-35,6.5,g[2])): a+=f'<circle cx="{x+dx*s:.1f}" cy="{y+dy*s:.1f}" r="{r*s:.1f}" fill="{c}"/>'
    else:
        for h,w in((-8,13),(-20,10.5),(-31,7.5)):
            a+=f'<path d="M{x-w*s:.1f} {y+h*s:.1f} Q{x:.1f} {y+(h+6)*s:.1f} {x+w*s:.1f} {y+h*s:.1f} L{x:.1f} {y+(h-20)*s:.1f}Z" fill="{g[0]}"/><path d="M{x-w*s:.1f} {y+h*s:.1f} Q{x-w*.4*s:.1f} {y+(h+4)*s:.1f} {x:.1f} {y+(h+3)*s:.1f} L{x:.1f} {y+(h-20)*s:.1f}Z" fill="{g[1]}"/>'
    add(u+v,a)
SK=['#C98D63','#A96F48','#DDA67C']
def person(u,v,shirt=RD,s=1,sk=0,cap=False,girl=False,z=0,arm=None,pants=NV2,ret=False):
    x,y=P(u,v,z); q=lambda n:f'{n*s:.2f}'
    a=f'<g transform="translate({x:.1f} {y:.1f}) scale({s})"><ellipse cx="2" cy="0" rx="7" ry="3" fill="{NV}" opacity=".18"/>'
    if cap: a+=f'<path d="M-6 -3 L-4.5 -20 Q0 -23 4.5 -20 L6 -3 Q0 0 -6 -3Z" fill="{NV}"/><path d="M-1.5 -20.5 L0 -8 L1.5 -20.5Z" fill="{RD}"/>'
    else:
        a+=f'<path d="M-3.8 -11 h3.3 v11 h-3z M.5 -11 h3.3 l-.3 11 h-3z" fill="{pants}"/><path d="M-5 -9.5 V-18 Q-5 -21.5 0 -21.5 Q5 -21.5 5 -18 V-9.5Z" fill="{shirt}"/>'
    if arm=='up': a+=f'<path d="M4 -19 L10 -26" stroke="{sk_(sk)}" stroke-width="2.6" stroke-linecap="round"/>'
    elif arm=='left': a+=f'<path d="M-4 -18.5 L-11 -22" stroke="{sk_(sk)}" stroke-width="2.6" stroke-linecap="round"/>'
    else: a+=f'<path d="M-5.2 -18 L-6 -11 M5.2 -18 L6 -11" stroke="{sk_(sk)}" stroke-width="2.3" stroke-linecap="round"/>'
    a+=f'<circle cx="0" cy="-26" r="4.6" fill="{sk_(sk)}"/>'
    if girl: a+='<path d="M-5 -22 Q-6.5 -31.5 0 -31.5 Q6.5 -31.5 5 -22 Q3.6 -28 0 -28.3 Q-3.6 -28 -5 -22Z" fill="#2B2024"/>'
    else: a+='<path d="M-4.8 -26 Q-5 -31.3 0 -31.3 Q5 -31.3 4.8 -26 Q3 -28.6 0 -28.6 Q-3 -28.6 -4.8 -26Z" fill="#2B2024"/>'
    if cap: a+=f'<path d="M-8 -31 L0 -34.5 L8 -31 L0 -27.8Z" fill="{NV2}"/><path d="M6 -31 v5" stroke="{RD}" stroke-width="1.3"/>'
    a+='</g>'
    if ret: return a
    add(u+v,a)
def sk_(i): return SK[i%3]
def lamp(u,v):
    x,y=P(u,v); add(u+v,f'<path d="M{x:.1f} {y:.1f} v-34" stroke="{NV2}" stroke-width="2"/><circle cx="{x:.1f}" cy="{y-37:.1f}" r="4" fill="#FFE9B8" stroke="{NV2}" stroke-width="1.2"/>')
def hedge(u0,u1,v0,v1,h=8): add(u1+v1-4,box(u0,u1,v0,v1,0,h,'#92BC9C','#6A9A7E','#5F9172'))
def bench(u,v): add(u+v,box(u,u+18,v,v+6,4,6,'#D8A77B','#B98357','#A3714A')+L(v+6,u+2,u+4,0,4,NV)+L(v+6,u+14,u+16,0,4,NV))

# ---------- ground ----------
S=300
def rr(s,r,z=0):
    o=[]
    for (cu,cv,a0) in((s-r,s-r,0),(-s+r,s-r,90),(-s+r,-s+r,180),(s-r,-s+r,270)):
        for i in range(0,91,10):
            t=math.radians(a0+i); o.append((cu+r*math.cos(t),cv+r*math.sin(t),z))
    return o
G=T(-300,300,-300,300,0,'url(#eco-grass)')
# mown patches
for a,b,c,d in((-285,-120,-120,-60),(-285,-120,60,95),(75,110,-280,-60),(60,95,80,280)): G+=T(a,b,c,d,0,'#fff','opacity=".10"')
# paths
def road(u0,u1,v0,v1): return T(u0-3,u1+3,v0-3,v1+3,0,'#C9CFDB')+T(u0,u1,v0,v1,0,'#F6F4F0')
G+=road(-150,150,-17,17)+road(-17,17,-150,160)+road(255,290,-322,322)+road(150,256,72,100)
G+=T(-17,17,-150,160,0,'#F6F4F0')
for i in range(-310,310,26): G+=line([(272.5,i),(272.5,i+12)],'#C9CFDB',2)
G+=disc(0,0,104,0,'#C9CFDB')+disc(0,0,100,0,'#F6F4F0')+disc(0,0,88,0,'none','stroke="#C8250E" stroke-opacity=".35" stroke-width="1.6" stroke-dasharray="3 7"')
import random; rnd=random.Random(4)
for r in(30,48,66): G+=disc(0,0,r,0,'none','stroke="#E3DED5" stroke-width="1"')
for k in range(24):
    t=k*math.pi/12; G+=line([(88*math.cos(t),88*math.sin(t)),(100*math.cos(t),100*math.sin(t))],'#DAD4C9',1)
for k in range(260):
    u,v=rnd.uniform(-290,245),rnd.uniform(-290,290)
    if math.hypot(u,v)<112 or abs(u)<24 or abs(v)<24: continue
    x,y=P(u,v); G+=f'<path d="M{x:.0f} {y:.0f}l-2 -4M{x:.0f} {y:.0f}l1.5 -4.5" stroke="{rnd.choice(("#8FBA97","#A3C98F","#7FAE8A"))}" stroke-width="1.1"/>'
    if k%7==0: G+=f'<circle cx="{x+5:.0f}" cy="{y-2:.0f}" r="1.6" fill="{rnd.choice(("#fff","#F3B53F","#DE4A32"))}"/>'
for n,l in(('early',[(0,0),(-158,0)]),('school',[(0,0),(150,0)]),('higher',[(0,0),(0,-145)]),('teachers',[(0,0),(0,165)])): G+=line(l,RD,2.6,f'class="eco-lane" data-lane="{n}"')

CUR[0]='early'
# ---------- EARLY EDUCATION ----------
b=shadow(-255,-165,-70,65)
b+=box(-258,-162,-73,68,0,5,'#E9E3DA','#CFC7BC','#BDB4A9')
b+=L(65,-255,-165,5,58,W2)+R(-165,-70,65,5,58,W1)
# gable left + roof
m=-210
b+=poly([(-255,65,58),(-165,65,58),(m,65,100)],W2)
b+=poly([(-264,-79,54),(-264,74,54),(m,74,104),(m,-79,104)],RD2)
b+=poly([(-156,-79,54),(-156,74,54),(m,74,104),(m,-79,104)],'url(#eco-rd)')
for i in range(1,7):
    t=i/7; b+=line([(m+54*t,-79,104-50*t),(m+54*t,74,104-50*t)],RD2,1,'opacity=".55"')
b+=poly([(-156,74,54),(-156,74,50),(m,74,100),(m,74,104)],'#fff')+poly([(-264,74,54),(-264,74,50),(m,74,100),(m,74,104)],'#fff')
b+=R(-156,-79,74,50,54,'#fff')
x,y=P(m,65,76); b+=f'<ellipse cx="{x}" cy="{y}" rx="8" ry="10" fill="{GL}" stroke="#fff" stroke-width="2.5"/>'
# left windows
for u in(-245,-200): b+=L(65,u-2,u+27,20,46,'#fff')+L(65,u,u+25,22,44,GL)+L(65,u,u+25,22,31,GL2)+line([(u+12.5,65,22),(u+12.5,65,44)],'#fff',1.6)
# front: windows, door with rainbow canopy
for v in(-58,36): b+=R(-165,v-2,v+24,20,46,NV3)+R(-165,v,v+22,22,44,GL)+R(-165,v,v+22,22,32,GL2)+line([(-165,v+11,22),(-165,v+11,44)],'#fff',1.6)+box(-165,-161,v-2,v+24,14,19,'#92BC9C','#B98357','#A3714A')
b+=R(-165,-15,15,5,44,NV)+R(-165,-13,-1,5,41,NV3)+R(-165,1,13,5,41,NV3)+R(-165,-10,-4,22,36,GL)+R(-165,4,10,22,36,GL)
b+=poly([(-165,-20,50),(-165,20,50),(-146,20,43),(-146,-20,43)],'#fff')
for i in range(4): b+=poly([(-165,-20+i*10,50),(-165,-15+i*10,50),(-146,-15+i*10,43),(-146,-20+i*10,43)],RD)
b+=T(-160,-140,-17,17,2,'#E9E3DA')
b+=box(-238,-226,-50,-38,80,112,'#fff',W3,W2)+box(-240,-224,-52,-36,112,116,NV3,NV2,NV)
add(-200,b,True)
# playground
b=T(-270,-140,108,250,0,'#EBD9B4')+T(-266,-144,112,246,0,'#F3E5C8')
add(-300,b)
# slide
b=''.join(line([(-255,v,0),(-255,v,48)],NV2,3) for v in(130,150))
b+=box(-262,-240,128,152,40,43,'#fff',W3,W2)+''.join(line([(-240,v,0),(-240,v,42)],NV2,3) for v in(130,152))
b+=poly([(-262,126,64),(-240,126,64),(-240,154,64),(-262,154,64)],RD2)+poly([(-265,124,62),(-265,156,62),(-251,140,80)],RD2)+poly([(-265,156,62),(-237,156,62),(-251,140,80)],RD3)+poly([(-237,124,62),(-237,156,62),(-251,140,80)],RD)
b+=line([(-240,130,42),(-240,130,62)],NV2,2.4)+line([(-240,152,42),(-240,152,62)],NV2,2.4)
b+=poly([(-240,132,42),(-240,150,42),(-200,150,8),(-188,150,5),(-188,132,5),(-200,132,8)],'#F3B53F')+line([(-240,150,46),(-200,150,12),(-188,150,8)],'#D9952A',4)+line([(-240,132,46),(-200,132,12),(-188,132,8)],'#FFD27A',3)
add(-100,b)
# blocks
def cube(u,v,z,s,c,t):
    k={'r':(RD3,RD,RD2),'n':(NV3,NV2,NV),'y':('#FFD27A','#F3B53F','#D9952A')}[c]
    return box(u,u+s,v,v+s,z,z+s,*k)+txtL(u+s/2,v+s,z+s*.22,t,s*.75,ls=0)+txtR(u+s,v+s/2,z+s*.22,t,s*.75,ls=0)
add(20,cube(-190,196,0,19,'r','A')+cube(-167,196,0,19,'y','B')+cube(-179,196,19,19,'n','C'))
person(-215,186,'#F3B53F',.72,0); person(-172,170,RD,.72,1,girl=True,arm='up'); person(-236,214,NV3,.72,2,arm='left')
person(-128,40,'#F3B53F',.72,2,girl=True); person(-124,58,RD,1,0,girl=True,pants=NV)
# fence
for v in range(108,250,13): add(-272+v,line([(-272,v,0),(-272,v,13)],'#fff',2.6))
add(-30,line([(-272,108,9),(-272,247,9)],'#fff',1.8))

CUR[0]='higher'
# ---------- HIGHER INSTITUTES ----------
b=shadow(-105,105,-262,-172)
b+=box(-108,108,-265,-168,0,6,'#E9E3DA','#CFC7BC','#BDB4A9')
b+=box(-105,105,-260,-175,6,74,'#D5DAE6',W1,W3)
b+=box(-108,108,-263,-172,74,80,NV3,NV2,NV)+T(-101,101,-256,-179,80,'#C7CEDD')
for u in(-96,-72,50,74):
    for z in(16,46): b+=L(-175,u-1.5,u+17.5,z-1.5,z+21.5,'#D8DCE6')+L(-175,u,u+16,z,z+20,GL)+L(-175,u,u+16,z,z+8,GL2)+line([(u+8,-175,z),(u+8,-175,z+20)],'#fff',1.3)
for v in(-250,-226,-202):
    for z in(16,46): b+=R(105,v,v+15,z,z+20,GL2)+R(105,v,v+15,z+9,z+20,'#A5C8E6')
# roof units + solar
for u in(-92,-62): b+=poly([(u,-245,82),(u+22,-245,82),(u+22,-215,94),(u,-215,94)],NV2)+poly([(u,-215,82),(u+22,-215,82),(u+22,-215,94),(u,-215,94)],'#8C95AB')
# portico
b+=L(-175,-40,40,6,74,'#E9ECF3')+L(-175,-12,12,6,46,NV)+L(-175,-10,-1,6,43,NV3)+L(-175,1,10,6,43,NV3)
for i,(z) in enumerate((6,4,2)): pass
for k in range(3): b+=box(-46-k*3,46+k*3,-172,-148+k*6,4-k*2,6-k*2,'#F1ECE4','#CFC7BC','#BDB4A9')
for u in(-40,-21,13,32):
    b+=box(u-2,u+10,-160,-150,6,9,W1,W2,W3)+box(u,u+8,-159,-151,9,70,W1,W1,'#CFD4E0')+line([(u+2.7,-151,10),(u+2.7,-151,69)],'#DDE1EA',1)+line([(u+5.4,-151,10),(u+5.4,-151,69)],'#DDE1EA',1)+box(u-2,u+10,-160,-150,69,73,W1,W2,W3)
b+=box(-48,48,-178,-146,73,81,W1,W2,W3)
b+=poly([(48,-178,81),(48,-146,81),(0,-146,110),(0,-178,110)],NV)+poly([(-48,-178,81),(-48,-146,81),(0,-146,110),(0,-178,110)],NV3)
b+=poly([(-48,-146,81),(48,-146,81),(0,-146,110)],W1,f'stroke="{NV2}" stroke-width="3" stroke-linejoin="round"')
x,y=P(0,-146,91); b+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="6" fill="{RD}"/>'
x,y=P(0,-215,80); b+=box(-20,20,-235,-195,80,92,'#fff',W2,W3)
x,y=P(0,-215,92); b+=f'<path d="M{x-26:.1f} {y} A26 30 0 0 1 {x+26:.1f} {y} A26 14 0 0 1 {x-26:.1f} {y}Z" fill="url(#eco-nv)"/><path d="M{x-14} {y+10} Q{x-16} {y-16} {x} {y-30}" stroke="#fff" stroke-opacity=".25" stroke-width="1.5" fill="none"/>'
b+=f'<path d="M{x} {y-29} v-34" stroke="{NV}" stroke-width="2.2"/><path class="flag" d="M{x+1} {y-62} q9 -5 17 0 t15 0 v15 q-8 5 -16 0 t-16 0z" fill="{RD}"/>'
add(-215,b,True)
person(-50,-118,cap=True,sk=0); person(-36,-108,cap=True,sk=1,girl=True,arm=None); person(46,-116,cap=True,sk=2)
# robot arm / industry training pad
b=T(135,245,-250,-150,0,'#C9CFDB')+T(139,241,-246,-154,0,'#E4E7EE')
for i in range(6): b+=T(139+i*17,147+i*17,-158,-154,0,'#F3B53F')
add(-140,b)
b=box(150,228,-232,-212,0,14,'#5B6783',NV2,NV)+T(152,226,-229,-215,14.5,'#3C4966')
for u in(158,182,206): b+=box(u,u+12,-228,-216,15,25,'#E0B184','#C6915F','#AD7A4B')
add(-20,b)
x,y=P(192,-182)
b=box(178,206,-196,-168,0,7,'#5B6783',NV2,NV)+f'<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M{x} {y-10} L{x-12} {y-52}" stroke="{RD2}" stroke-width="13"/><path d="M{x-1} {y-11} L{x-13} {y-52}" stroke="{RD3}" stroke-width="8"/><g class="eco-arm" style="transform-origin:{x-12}px {y-52}px"><path d="M{x-12} {y-52} L{x+28} {y-70}" stroke="{RD}" stroke-width="9"/><path d="M{x+28} {y-70} L{x+33} {y-52}" stroke="{NV2}" stroke-width="6"/><path d="M{x+27} {y-44} q0 -8 6 -8 t6 8" stroke="{NV}" stroke-width="3"/><circle cx="{x+28}" cy="{y-70}" r="4.5" fill="#fff" stroke="{NV2}" stroke-width="2"/></g><circle cx="{x-12}" cy="{y-52}" r="6.5" fill="#fff" stroke="{NV2}" stroke-width="2.5"/></g>'
add(10,b)
person(150,-168,'#F3B53F',1,1); person(228,-162,NV3,1,0,girl=True)

CUR[0]='teachers'
# ---------- TEACHERS (cutaway training room) ----------
u0,u1,v0,v1=-88,58,166,268
b=shadow(u0,u1,v0,v1)+box(u0-4,u1+4,v0-4,v1+4,0,7,'#E3C7A4','#B98F68','#A47C57')
for i in range(1,8): b+=line([(u0,v0+i*13,7),(u1,v0+i*13,7)],'#CFAE88',.9)
h=78
b+=R(u0,v0,v1,7,h,'#E9EDF5')+L(v0,u0,u1,7,h,W1)
b+=T(u0-6,u0,v0-6,v1,h,NV3)+T(u0-6,u1,v0-6,v0,h,NV3)+L(v1,u0-6,u0,0,h,NV2)+R(u1,v0-6,v0,0,h,NV)
b+=R(u0,v0,v1,7,18,'#D3DAE8')+L(v0,u0,u1,7,11,'#D3DAE8')
# screen board
b+=L(v0,-52,24,24,70,NV)+L(v0,-49,21,27,67,'#1F3266')
b+=line([(-42,v0,34),(-28,v0,48),(-14,v0,41),(2,v0,58),(14,v0,54)],'#F49C8B',2.6)
for u,z in((-42,34),(-28,48),(-14,41),(2,58),(14,54)): x,y=P(u,v0,z); b+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.4" fill="#fff"/>'
b+=line([(-42,v0,62),(-18,v0,62)],'#fff',2,'opacity=".8"')
# shelf on the side wall
b+=R(u0,196,248,22,66,'#C6915F')
for z in(24,46):
    b+=R(u0,198,246,z,z+18,'#8B623E')
    for i,c in enumerate((RD,NV2,'#F3B53F','#fff',RD3,NV3,'#92BC9C',RD2,NV2)): b+=R(u0,199+i*5,203+i*5,z,z+11+(i*7%5),c)
b+=person(38,186,RD,1.12,1,z=7,arm='left',ret=True)
for v in(204,236):
    for u in(-66,-26,14):
        b+=box(u,u+27,v,v+13,23,25.5,'#fff','#CFC7BC','#BDB4A9')+line([(u+2,v+13,7),(u+2,v+13,23)],NV3,2)+line([(u+25,v+13,7),(u+25,v+13,23)],NV3,2)
        b+=poly([(u+7,v+4,25.5),(u+20,v+4,25.5),(u+20,v+2,34),(u+7,v+2,34)],NV2)+T(u+7,u+20,v+4,v+10,25.8,'#A9B2C6')
        i=(u+66)//40+(v>210)*3
        b+=person(u+13,v+19,[NV3,'#F3B53F',RD3,'#7BAA8A',NV2,RD][i],.92,i,girl=i%2==0,z=7,ret=True)
add(210,b,True)

CUR[0]='school'
# ---------- SCHOOL ----------
u0,u1=158,232
b=shadow(u0,u1+16,-118,66)
b+=box(u0-3,u1+3,-121,69,0,4,'#E9E3DA','#CFC7BC','#BDB4A9')
b+=box(u0,u1,-118,66,4,74,'#D5DAE6',W2,W1)
b+=box(u0-2,u1+2,-28,68,74,80,RD3,RD,RD2)+T(u0+4,u1-4,-24,62,80,'#E8D9D3')
b+=box(u0-2,u1+2,-120,-28,74,80,NV3,NV2,NV)+T(u0+4,u1-4,-115,-32,80,'#C7CEDD')
# left end wall windows
for u in(166,198):
    for z in(14,45): b+=L(66,u,u+22,z,z+20,GL)+L(66,u,u+22,z,z+8,GL2)+line([(u+11,66,z),(u+11,66,z+20)],'#fff',1.4)
# front windows; lit labs
for v in(22,43): 
    for z in(12,40): b+=R(u1,v,v+17,z,z+19,GL)+R(u1,v,v+17,z,z+8,GL2)+line([(u1,v+8.5,z),(u1,v+8.5,z+19)],'#fff',1.3)
for v in(-112,-89,-66):
    for z in(12,40): b+=R(u1,v,v+17,z,z+19,GL)+R(u1,v,v+17,z,z+8,GL2)+line([(u1,v+8.5,z),(u1,v+8.5,z+19)],'#fff',1.3)
b+=R(u1+.1,16,66,62,73,RD)+txtR(u1,41,64.5,'STEM',8.5,ls=1.5)+R(u1+.1,-118,-42,62,73,NV2)+txtR(u1,-80,64.8,'ENGINEERING',7.6,ls=.8)
# roof: solar + dish + rocket
for v in(2,30): b+=poly([(170,v,82),(170,v+20,82),(196,v+20,94),(196,v,94)],NV2)+poly([(196,v,82),(196,v+20,82),(196,v+20,94),(196,v,94)],'#8C95AB')+line([(183,v,88),(183,v+20,88)],'#7E93C9',1)+line([(170,v+10,82),(196,v+10,94)],'#7E93C9',1)
x,y=P(196,-92,80); b+=f'<path d="M{x-6} {y} L{x} {y-16} L{x+6} {y}" stroke="{NV}" stroke-width="2.4" fill="none"/><g transform="translate({x} {y-20}) rotate(-35)"><ellipse rx="17" ry="8" fill="#fff" stroke="#AEB7CA" stroke-width="1.6"/><ellipse rx="12" ry="5" cy="-1" fill="#E4E7EE"/><path d="M0 -1 V-15" stroke="{NV}" stroke-width="1.8"/><circle cy="-16" r="2.6" fill="{RD}"/></g>'
# tower
a0,a1,c0,c1=212,250,-34,8
b+=box(a0,a1,c0,c1,4,112,W1,NV2,NV3)
b+=box(a0-3,a1+3,c0-3,c1+3,112,117,'#fff',W3,W2)
ap=((a0+a1)/2,(c0+c1)/2,152)
b+=poly([(a0-5,c0-5,117),(a1+5,c0-5,117),ap],RD2)+poly([(a0-5,c1+5,117),(a1+5,c1+5,117),ap],RD3)+poly([(a1+5,c0-5,117),(a1+5,c1+5,117),ap],RD)
x,y=P(*ap); b+=f'<path d="M{x} {y+2} v-16" stroke="{NV}" stroke-width="2"/><circle cx="{x}" cy="{y-15}" r="3" fill="#F3B53F"/>'
x,y=P(a1,-13,90); b+=f'<g transform="matrix(.866,-.5,0,1,{x:.1f},{y:.1f})"><circle r="13" fill="#fff" stroke="{RD}" stroke-width="2.5"/><path d="M0 0V-8M0 0L6 3" stroke="{NV}" stroke-width="2.2" stroke-linecap="round"/></g>'
b+=L(c1,223,239,50,74,GL)+L(c1,223,239,50,58,GL2)+R(a1,-24,-2,48,68,GL)+R(a1,-24,-2,48,56,GL2)
b+=R(a1,-27,1,4,36,W1)+R(a1,-24.5,-13.6,4,33,RD)+R(a1,-12.4,-1.5,4,33,RD)+R(a1,-22,-16,17,29,GL)+R(a1,-10,-4,17,29,GL)
b+=box(a1,a1+9,-31,5,38,42,'#fff',W3,W2)
def H(l): return poly(l,'#fff','fill-opacity="0"')
b+='<g data-group="STEM">'+H([(158,66,0),(232,66,0),(232,8,0),(232,8,80),(158,8,80),(158,66,80)])+H([(158,66,80),(232,66,80),(232,8,80),(158,8,80)])+'</g>'
b+='<g data-group="Engineering">'+H([(232,-34,0),(232,-118,0),(232,-118,80),(158,-118,80),(158,-34,80),(232,-34,80)])+'</g>'
add(150,b,True)
# bus
a,b0,c,d=261,284,96,158
b=poly([(a,d,0),(284,d,0),(290,d+3,0),(290,c,0),(284,c,0)],NV,'opacity=".18"')
b+=box(a,284,c,d,5,32,'#FFD27A','#F3B53F','#E5A22F')
b+=R(284,c+4,d-14,18,28,NV2)
for i in range(1,4): b+=line([(284,c+4+i*11,18),(284,c+4+i*11,28)],'#E5A22F',2)
b+=R(284,d-11,d-3,7,28,NV3)+L(d,a+3,281,17,29,GL)+R(284,c,d,12,14,RD)+L(d,a+2,a+6,9,13,'#fff')+L(d,278,282,9,13,'#fff')
for v in(c+12,d-15): x,y=P(284,v,5); b+=f'<ellipse cx="{x}" cy="{y}" rx="5" ry="6.4" fill="{NV}"/><ellipse cx="{x}" cy="{y}" rx="2" ry="2.8" fill="#C9CFDB"/>'
add(430,b)
person(262,44,RD,.85,0,pants=NV); person(268,60,NV3,.85,1,girl=True); person(262,-62,'#F3B53F',.85,2,arm='up'); person(278,-92,RD,.85,1,girl=True)

# ---------- robot arena (front corner) ----------
b=box(112,228,122,232,0,5,NV2,NV,NV)+T(117,223,127,227,5.2,'#F6F4F0')
for i in range(1,5): b+=line([(117+i*21.2,127,5.2),(117+i*21.2,227,5.2)],'#DDE1EA',1)+line([(117,127+i*20,5.2),(223,127+i*20,5.2)],'#DDE1EA',1)
b+=line([(128,215,5.4),(128,150,5.4),(165,150,5.4),(165,196,5.4),(208,196,5.4),(208,140,5.4)],NV,3.4)
b+=T(200,216,132,146,5.4,RD)
add(250,b)
def rover(u,v,c,cl):
    t,l,r=c; s=''
    for du in(2,16):
        x,y=P(u+du+3,v+17,8); s+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4.4" fill="{NV}"/><circle cx="{x:.1f}" cy="{y:.1f}" r="1.6" fill="#fff"/>'
    x,y=P(u+11,v+8,33)
    return f'<g class="{cl}">'+box(u,u+22,v,v+16,9,18,t,l,r)+box(u+5,u+17,v+3,v+13,18,29,'#fff',W2,W3)+L(v+13,u+6.5,u+15.5,21,26,NV)+''.join(f'<circle cx="{P(q,v+13,23.5)[0]:.1f}" cy="{P(q,v+13,23.5)[1]:.1f}" r="1.3" fill="#7FE0F5"/>' for q in(u+9,u+13))+f'<path d="M{x} {y+4} v-9" stroke="{NV}" stroke-width="1.6"/><circle cx="{x}" cy="{y-6}" r="2.3" fill="{RD}"/>'+s+'</g>'
add(330,rover(150,142,(RD3,RD,RD2),'eco-ra')); add(372,rover(176,188,(NV3,NV2,NV),'eco-rb'))
person(100,150,'#7BAA8A',.9,0); person(98,186,RD,.9,2,girl=True); person(140,246,NV3,.9,1); person(168,248,'#F3B53F',.9,0,girl=True,arm='up'); person(200,246,RD3,.9,1)

CUR[0]=None
# ---------- garden / pond (back corner) ----------
b=disc(-195,-190,50,0,'#E9E3DA')+disc(-195,-190,44,0,'#9CC7E3')+disc(-198,-193,34,0,'#B5D8EE')+disc(-195,-190,9,0,'#fff')
x,y=P(-195,-190); b+=f'<g fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".95"><path d="M{x} {y} v-26 M{x} {y-24} q-12 -6 -15 16 M{x} {y-24} q12 -6 15 16"/></g>'
add(-380,b)
for t in((-270,-262,1.1,0),(-272,-215,1,1),(-222,-274,1,1),(-265,-140,.95,0),(-150,-262,1.1,0),(-140,-215,.85,1),(-272,-98,.85,1),(-120,-130,.9,0),
 (-278,268,1.05,1),(-232,274,1,0),(-120,262,1,1),(-128,268,.8,0),(-112,84,.7,1),
 (125,-272,1,1),(170,-276,1.1,0),(222,-272,1,1),(278,-268,1,0),(128,-120,.85,0),(135,-88,.7,1),(244,-135,.8,0),
 (90,96,.75,0),(122,276,1.05,1),(236,270,1,0),(245,232,.8,0),(78,120,.7,1)): tree(*t)
for u,v in((-95,24),(-95,-24),(24,-95),(-24,-95),(95,24),(24,110),(252,-160),(252,120)): lamp(u,v)
bench(-60,-150+36) if False else None
bench(-195,-128); bench(-250,-170) if False else None
hedge(-150,-144,-70,-26); hedge(-150,-144,26,68) if False else None
hedge(-104,-54,-140,-133,7); hedge(56,104,-140,-133,7)
# cyclist path plants
for u,v in((-60,-60),(60,-66),(-66,64),(66,66)):
    add(u+v,disc(u,v,13,0,'#86AE90')+''.join(f'<circle cx="{P(u+a,v+c)[0]:.1f}" cy="{P(u+a,v+c)[1]-4:.1f}" r="2.8" fill="{k}"/>' for a,c,k in((-6,-4,RD3),(4,-7,'#fff'),(7,3,'#F3B53F'),(-3,6,RD),(0,0,'#fff'))))


# ---------- extra detail ----------
def hedgeP(a,b,c,d,dep): add(dep,box(a,b,c,d,0,9,'#8DBB93','#659A74','#588A67'))
hedgeP(-300,-293,-300,300,-900); hedgeP(-300,300,-300,-293,-901); add(-899,road(255,290,-303,-290).replace('<polygon','<polygon',1))
hedgeP(-300,300,293,300,900) if False else None
hedgeP(-300,248,293,300,900); hedgeP(293,300,-300,300,901)
def gate(v,dep):
    for u in(250,293): add(dep,box(u-4,u+4,v-4,v+4,0,24,'#fff',W3,W2)+box(u-5,u+5,v-5,v+5,24,27,RD3,RD,RD2))
gate(-296,-890); gate(296,910)
def umbrella(u,v,c):
    x,y=P(u,v); add(u+v,disc(u,v,13,0,NV,'opacity=".13"')+f'<path d="M{x:.1f} {y:.1f} v-30" stroke="{NV}" stroke-width="1.8"/><path d="M{x-17:.1f} {y-25:.1f} Q{x:.1f} {y-46:.1f} {x+17:.1f} {y-25:.1f} Q{x:.1f} {y-17:.1f} {x-17:.1f} {y-25:.1f}Z" fill="{c}"/><path d="M{x-6:.1f} {y-22:.1f} Q{x-5:.1f} {y-35:.1f} {x:.1f} {y-36:.1f} Q{x+5:.1f} {y-35:.1f} {x+6:.1f} {y-22:.1f}" fill="#fff" opacity=".85"/>'+disc(u+4,v+9,5,7,'#fff')+disc(u+13,v-2,4,3,'#D8A77B'))
umbrella(-245,-118,RD); umbrella(-150,-215+8,NV3) if False else None
umbrella(-118,-215,NV3); umbrella(-120,-180,RD)
person(-108,-196,NV3,.9,1); person(-232,-108,'#F3B53F',.85,0,girl=True); person(-140,-160,RD,.9,2)
person(-70,8,NV3,.95,0); person(-120,-8,RD,.95,1,girl=True); person(6,-112,'#F3B53F',.95,2,girl=True); person(8,126,NV3,.95,0); person(-8,140,'#7BAA8A',.95,1,girl=True)
def bike(u,v,c):
    x,y=P(u,v); add(u+v,f'<g stroke="{NV}" stroke-width="1.5" fill="none"><ellipse cx="{x-6:.1f}" cy="{y-4:.1f}" rx="4" ry="5"/><ellipse cx="{x+7:.1f}" cy="{y-11:.1f}" rx="4" ry="5"/><path d="M{x-6:.1f} {y-4:.1f} L{x-1:.1f} {y-13:.1f} L{x+6:.1f} {y-17:.1f} L{x+7:.1f} {y-11:.1f} M{x-1:.1f} {y-13:.1f} L{x+1:.1f} {y-6:.1f} L{x+6:.1f} {y-17:.1f}" stroke="{c}" stroke-width="1.8"/></g>')
for i,c in enumerate((RD,NV3,'#F3B53F',RD)): bike(66+i*10,-150,c)
# rocket model for the space lab
CUR[0]='school'
x,y=P(240,192)
add(432,box(228,252,180,204,0,6,'#fff',W3,W2)+f'<g transform="translate({x:.1f} {y-6:.1f})"><path d="M-9 -8 L-17 3 L-8 0Z" fill="{RD2}"/><path d="M9 -8 L17 3 L8 0Z" fill="{RD}"/><path d="M-9 0 V-42 Q-8 -60 0 -70 Q8 -60 9 -42 V0Z" fill="#fff"/><path d="M1 0 V-69 Q8 -60 9 -42 V0Z" fill="#DDE3EF"/><path d="M-7.5 -52 Q-5 -63 0 -70 Q5 -63 7.5 -52Z" fill="{RD}"/><circle cy="-38" r="4.5" fill="{GL2}" stroke="{NV2}" stroke-width="2"/><path d="M-9 -16h18M-9 -11h18" stroke="{NV2}" stroke-width="2.4"/></g>')
CUR[0]=None
O.sort(key=lambda t:t[0])
def cloud(x,y,s,cl): return f'<g class="{cl}"><g transform="translate({x} {y}) scale({s})"><path d="M0 0 a15 15 0 0 1 4 -29 a22 22 0 0 1 42 -6 a17 17 0 0 1 28 12 a12 12 0 0 1 2 23z" fill="#fff" stroke="#DCE3EE" stroke-width="1.5"/></g></g>'
drone=f'<g class="eco-dr"><g transform="translate(1010 262)"><path d="M-20 -5 L20 5 M-20 5 L20 -5" stroke="{NV2}" stroke-width="2.6"/><rect x="-8" y="-6" width="16" height="11" rx="4" fill="{RD}"/><circle cy="4" r="3" fill="{NV}"/><g fill="#8C95AB" opacity=".65"><ellipse cx="-20" cy="-7" rx="10" ry="3"/><ellipse cx="20" cy="-7" rx="10" ry="3"/><ellipse cx="-20" cy="3" rx="10" ry="3"/><ellipse cx="20" cy="3" rx="10" ry="3"/></g></g></g>'
HOV=''.join(f'.eco-scene[data-hover="{n}"] .eco-main[data-stage="{n}"]{{transform:translateY(-9px)}}.eco-scene[data-active="{n}"] [data-stage]:not([data-stage="{n}"]){{opacity:.38}}.eco-scene[data-hover="{n}"] [data-lane="{n}"],.eco-scene[data-active="{n}"] [data-lane="{n}"]{{stroke-width:5}}' for n in('early','school','higher','teachers'))
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="80 85 1080 685"><defs>
<linearGradient id="eco-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFE3B8"/><stop offset="1" stop-color="#B2D3A2"/></linearGradient>
<linearGradient id="eco-rd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DE4A32"/><stop offset="1" stop-color="#BC210C"/></linearGradient>
<linearGradient id="eco-nv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3A5190"/><stop offset="1" stop-color="#0F1B3D"/></linearGradient>
<filter id="eco-bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="20"/></filter></defs>
<style>.eco-lane{{stroke-dasharray:8 10;animation:eco-f 2s linear infinite}}@keyframes eco-f{{to{{stroke-dashoffset:-36}}}}
.eco-dr{{animation:eco-d 5s ease-in-out infinite alternate}}@keyframes eco-d{{to{{transform:translate(16px,-14px)}}}}
.eco-ra{{animation:eco-a 6s ease-in-out infinite alternate}}@keyframes eco-a{{to{{transform:translate(-14px,8px)}}}}
.eco-rb{{animation:eco-b 5s ease-in-out infinite alternate}}@keyframes eco-b{{to{{transform:translate(13px,7.5px)}}}}
.eco-arm{{animation:eco-m 4s ease-in-out infinite alternate}}@keyframes eco-m{{to{{transform:rotate(14deg)}}}}
.eco-c1{{animation:eco-c 16s ease-in-out infinite alternate}}.eco-c2{{animation:eco-c 21s ease-in-out infinite alternate-reverse}}@keyframes eco-c{{to{{transform:translateX(26px)}}}}
[data-stage]{{cursor:pointer;transition:opacity .5s}}.eco-main{{transition:transform .35s cubic-bezier(.2,.9,.3,1.3),opacity .5s}}
{HOV}
@media (prefers-reduced-motion:reduce){{.eco-lane,.eco-dr,.eco-ra,.eco-rb,.eco-arm,.eco-c1,.eco-c2{{animation:none}}.eco-main{{transition:none}}}}</style>
{G}{''.join(s for _,s in O)}{drone}</svg>'''
open(sys.argv[1],'w').write(svg); print(len(svg)//1024,'KB')
