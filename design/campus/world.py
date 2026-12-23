import random,sys,os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'campus.py')).read()
exec(src[:src.index("# ---------- ground ----------")])
rnd=random.Random(11); OUT=sys.argv[1]
VB='-460 -200 2160 1260'
def flush():
    global O
    O.sort(key=lambda t:t[0]); r=''.join(s for _,s in O); O.clear(); return r
GR='#BBD6A6'
# ---------------- ground ----------------
g=f'<rect x="-460" y="-200" width="2160" height="1260" fill="{GR}"/>'
def patch(u0,u1,v0,v1,c): return T(u0,u1,v0,v1,0,c)
for a in((-1200,-365,-300,300,'#B4D19F'),(-300,300,-1200,-365,'#C9D6BC'),(365,1200,-300,300,'#BFD9AB'),(-310,310,370,770,'#B7D4A2')): g+=patch(*a)
def crop(u0,u1,v0,v1,c1,c2,n,ax='u'):
    s=T(u0,u1,v0,v1,0,c1)
    for i in range(n):
        if ax=='u': a=v0+(v1-v0)*(i+.25)/n; s+=T(u0+4,u1-4,a,a+(v1-v0)/n*.5,0,c2)
        else: a=u0+(u1-u0)*(i+.25)/n; s+=T(a,a+(u1-u0)/n*.5,v0+4,v1-4,0,c2)
    return s
g+=crop(-960,-620,-130,60,'#E6D79C','#D8C47F',12)+crop(-960,-620,75,290,'#A9CC8C','#8FB875',13)+crop(-1000,-620,380,620,'#D9C99A','#C7B27C',14,'v')+crop(-900,-620,640,900,'#A9CC8C','#8FB875',12)
g+=crop(-470,-375,385,560,'#A9CC8C','#8FB875',7)+crop(-470,-375,575,760,'#E6D79C','#D8C47F',8)
# river
g+=T(-572,-488,-1300,1300,0,'#D9CFAE')+T(-565,-495,-1300,1300,0,'#8FC1DF')+T(-558,-530,-1300,1300,0,'#A3CFE8')
for i in range(70):
    v=rnd.uniform(-700,1000); u=rnd.uniform(-558,-502); g+=line([(u,v),(u,v+rnd.uniform(8,24))],'#D3EAF6',1.6)
# roads
RW='#EDE7DB'; RA='#A3AEC2'
def rd_u(v,w=20): return T(-1400,1400,v-w-7,v+w+7,0,RW)
def rd_v(u,w=20): return T(u-w-7,u+w+7,-1400,1400,0,RW)
roads=(('u',-342),('u',342),('v',-342),('v',342),('u',-800),('u',800),('v',800))
for ax,k in roads: g+=(rd_u if ax=='u' else rd_v)(k)
for ax,k in roads: g+=T(-1400,1400,k-20,k+20,0,RA) if ax=='u' else T(k-20,k+20,-1400,1400,0,RA)
L_=[-342,342,800]
def near(x): return any(abs(x-k)<34 for k in L_+[-800])
for ax,k in roads:
    for i in range(-1290,1290,30):
        if near(i+7): continue
        g+=line([(i,k),(i+14,k)] if ax=='u' else [(k,i),(k,i+14)],'#fff',1.8)
# zebra crossings at campus gates and corners
for v in(-342,342):
    for i in range(6): g+=T(256+i*6,259+i*6,v-19,v+19,0,'#fff')
for u in(-342,342):
    for v in(-300,300):
        for i in range(6): g+=T(u-18+i*6.4,u-15+i*6.4,v-7,v+7,0,'#fff')
# bridges rails
for k in(-342,342):
    for e in(-24,24): g+=box(-575,-485,k+e-2,k+e+2,0,8,'#fff',W3,W2)
def treeS(u,v,s=1,k=None): tree(u,v,s,rnd.choice((0,0,1)) if k is None else k)
def scatter(n,u0,u1,v0,v1,avoid=(),s=(.8,1.25)):
    p=[]
    for _ in range(n*12):
        if len(p)>=n: break
        u,v=rnd.uniform(u0,u1),rnd.uniform(v0,v1)
        if any(a<=u<=b and c<=v<=d for a,b,c,d in avoid) or any(math.hypot(u-a,v-b)<17 for a,b in p): continue
        p.append((u,v)); treeS(u,v,rnd.uniform(*s))
def sh(u0,u1,v0,v1,h): 
    d=h*.45; return poly([(u0,v1,0),(u1,v1,0),(u1,v0,0),(u1+d,v0+d*.3,0),(u1+d,v1+d*.3,0),(u0+d,v1+d*.3,0)],NV,'opacity=".12"')
def house(u,v,w=54,d=60,h=32,rc=0,wc=W1):
    A,B,Cc=((RD3,RD,RD2),(NV3,NV2,NV),('#E39A5B','#CF8344','#B36C33'),('#8E99AE','#76829A','#5F6B84'))[rc]
    u1,v1,m=u+w,v+d,u+w/2; r=h+w*.42
    b=sh(u,u1,v,v1,h+10)+L(v1,u,u1,0,h,W2)+R(u1,v,v1,0,h,wc)+poly([(u,v1,h),(u1,v1,h),(m,v1,r)],W2)
    b+=poly([(u-5,v-5,h-3),(u-5,v1+5,h-3),(m,v1+5,r+2),(m,v-5,r+2)],Cc)+poly([(u1+5,v-5,h-3),(u1+5,v1+5,h-3),(m,v1+5,r+2),(m,v-5,r+2)],A)
    for i in range(1,4): t=i/4; b+=line([(m+(w/2+5)*t,v-5,r+2-(r+5-h)*t),(m+(w/2+5)*t,v1+5,r+2-(r+5-h)*t)],B,.9,'opacity=".6"')
    b+=R(u1,v+d*.42,v+d*.42+11,0,20,NV2)
    for q in(v+7,v+d-18): b+=R(u1,q-1.2,q+12.2,11,24,'#fff')+R(u1,q,q+11,12,23,GL)
    for q in(u+8,u+w-19): b+=L(v1,q-1.2,q+12.2,11,24,'#fff')+L(v1,q,q+11,12,23,GL2)
    b+=box(m-14,m-6,v+10,v+18,r-14,r+8,'#fff',W3,W2)
    b+=box(u1+12,u1+15,v-4,v1+4,0,6,'#8DBB93','#659A74','#588A67')
    add(u+v+(w+d)/2,b)
def tower(u,v,w,d,h,c='w',top=True):
    t,l,r,gl,g2={'w':('#D5DAE6',W1,W2,GL,GL2),'n':(NV3,NV2,'#24376E','#7FA6CF','#A9CDEB'),'r':('#E8D9D3','#F0E6E0',W1,GL2,GL),'g':('#C7DDEC','#8DB6DA','#A9CBE6','#E3F1FB','#F2F9FE')}[c]
    b=sh(u,u+w,v,v+d,h*.7)+box(u,u+w,v,v+d,0,h,t,l,r)
    z=9
    while z<h-9:
        q=u+5
        while q<u+w-8: b+=L(v+d,q,q+8,z,z+9,gl); q+=12.5
        q=v+5
        while q<v+d-8: b+=R(u+w,q,q+8,z,z+9,g2); q+=12.5
        z+=15
    if top: b+=box(u+w*.3,u+w*.65,v+d*.3,v+d*.6,h,h+9,'#fff',W3,W2)+box(u-1.5,u+w+1.5,v-1.5,v+d+1.5,h-3,h,t,RD if c!='n' else NV,RD2 if c!='n' else NV2)[:0]
    if c=='r': b+=L(v+d,u,u+w,h-6,h,RD)+R(u+w,v,v+d,h-6,h,RD3)
    add(u+v+(w+d)/2,b)
def parked(u,v,c,ax='u'):
    add(u+v,car(u,v,c,ax))
def car(u,v,c,ax='u'):
    t,l,r={'r':(RD3,RD,RD2),'n':(NV3,NV2,NV),'y':('#FFD27A','#F3B53F','#E5A22F'),'w':('#fff','#E4E7EE','#F4F5F8')}[c]
    a,b=(30,15) if ax=='u' else (15,30)
    s=poly([(u,v+b,0),(u+a,v+b,0),(u+a,v,0),(u+a+4,v+2,0),(u+a+4,v+b+3,0),(u+4,v+b+3,0)],NV,'opacity=".2"')
    s+=box(u,u+a,v,v+b,3,10,t,l,r)
    if ax=='u': s+=box(u+7,u+22,v+1.5,v+b-1.5,10,17,t,'#A9CDEB','#7FA6CF')+line([(u+14.5,v+b-1.5,10),(u+14.5,v+b-1.5,17)],l,1.4)
    else: s+=box(u+1.5,u+a-1.5,v+7,v+22,10,17,t,'#7FA6CF','#A9CDEB')+line([(u+a-1.5,v+14.5,10),(u+a-1.5,v+14.5,17)],r,1.4)
    for q in(6,23):
        x,y=P(u+q,v+b,3) if ax=='u' else P(u+a,v+q,3); s+=f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="2.7" ry="3.4" fill="{NV}"/><circle cx="{x:.1f}" cy="{y:.1f}" r="1.1" fill="#C9CFDB"/>'
    if ax=='u': s+=R(u+a,v+1.5,v+4.5,6,8.5,'#FFF1C9')+R(u+a,v+b-4.5,v+b-1.5,6,8.5,'#FFF1C9')
    else: s+=L(v+b,u+1.5,u+4.5,6,8.5,'#FFF1C9')+L(v+b,u+a-4.5,u+a-1.5,6,8.5,'#FFF1C9')
    return s
def turbine(u,v,h=120,rot=10):
    x,y=P(u,v); bl=''.join(f'<path d="M-2 0 Q-4 -20 0 -44 Q3 -20 2 0Z" transform="rotate({rot+k*120})" fill="#fff" stroke="#D5DAE6" stroke-width=".7"/>' for k in range(3))
    add(u+v,disc(u,v,9,0,'#D5DAE6')+f'<path d="M{x-3} {y} L{x-1.6} {y-h} h3.2 L{x+3} {y}Z" fill="#F4F6FA"/><path d="M{x} {y} V{y-h} h1.6 L{x+3} {y}Z" fill="#D9DFEA"/><g transform="translate({x} {y-h})">{bl}<circle r="4" fill="{RD}"/></g>')

# ---------------- BACK: far N corner + NW riverside + NE city ----------------
# N corner
scatter(60,-1000,-590,-1000,-370,s=(.9,1.4)); scatter(20,-480,-372,-790,-375)
for q in range(-560,-380,62):pass
for q,(w,h,c) in enumerate(((60,120,'g'),(60,90,'w'),(60,140,'n'))): tower(-300+q*88,-500,w,64,h,c)
# NW riverside park
g+=T(-420,-400,-300,300,0,RW)
for i in range(-290,300,20): g+=line([(-420,i),(-400,i)],'#DDD5C4',1)
for v in range(-270,300,60): treeS(-385,v,1.05,0)
for v in range(-245,300,95): lamp(-396,v)
for v in(-200,-60,90,230): bench(-440,v)
for v in(-150,30,170): person(-410,v,rnd.choice((RD,NV3,'#F3B53F')),.95,rnd.randint(0,2),girl=rnd.random()>.5)
person(-408,176,NV3,.95,1)
scatter(26,-484,-428,-300,300,avoid=[(-460,-420,-212,-180),(-460,-420,-72,-40),(-460,-420,78,110),(-460,-420,218,250)],s=(.7,1.05))
# far bank village
for i,(u,v,rc) in enumerate(((-640,-250,0),(-650,-190,2)) ): house(u,v,48,46,28,rc)
scatter(40,-615,-582,-330,330,s=(.8,1.2)); scatter(24,-700,-640,-330,-150,avoid=[(-670,-580,-260,-130)])
# windmill-like turbines on far fields
turbine(-690,-60,120,15); turbine(-720,120,120,50); turbine(-760,-220,120,80)
# NE city + industry
g+=T(-290,290,-420,-372,0,'#E3DFD6')+T(-290,290,-790,-430,0,'#CBD4C6')
for u in range(-280,300,46): treeS(u,-384,.85,0)
tower(-280,-470,58,48,78,'r'); tower(-205,-480,50,58,118,'n'); tower(-140,-468,62,46,66,'w')
tower(-280,-560,70,56,150,'w'); tower(-190,-570,60,60,170,'g'); tower(-110,-560,70,56,120,'r')
# industry partner plant
def plant(u,v):
    w,d,h=150,74,44
    b=sh(u,u+w,v,v+d,h)+box(u,u+w,v,v+d,0,h,'#D5DAE6',W1,W2)
    for i in range(3):
        a=u+i*50; b+=poly([(a,v,h),(a,v+d,h),(a,v+d,h+24),(a,v,h+24)],'#A9CBE6')+poly([(a,v,h+24),(a,v+d,h+24),(a+50,v+d,h),(a+50,v,h)],NV3 if i%2 else RD3)+poly([(a,v+d,h),(a+50,v+d,h),(a,v+d,h+24)],W2)
    for i in range(3): b+=L(v+d,u+8+i*48,u+38+i*48,0,28,NV2)+''.join(line([(u+8+i*48,v+d,z),(u+38+i*48,v+d,z)],NV3,1) for z in(7,14,21))
    b+=L(v+d,u,u+w,34,40,RD)
    for q in(12,42): b+=R(u+w,v+q,v+q+18,12,28,GL)
    add(u+v+(w+d)/2,b)
    for i in(0,1):
        x,y=P(u+w+18+i*20,v+20); add(u+v+150,f'<path d="M{x-7} {y} L{x-5} {y-104} h10 L{x+7} {y}Z" fill="#F4F6FA"/><path d="M{x+1} {y} V{y-104} h4 L{x+7} {y}Z" fill="#D5DAE6"/><path d="M{x-5.3} {y-92} h10.6 l.4 10 h-11.4z M{x-5.8} {y-70} h11.6 l.3 9 h-12.2z" fill="{RD}"/>')
plant(-30,-490)
for i,c in enumerate('rwny'): parked(-20+i*34,-404,c,'v') if False else parked(-20+i*40,-412,c,'u')
tower(190,-480,56,60,96,'g'); tower(255,-470,40,50,64,'r')
plant(-20,-640); tower(170,-600,60,60,130,'w'); tower(240,-590,50,60,160,'n')
back_blocks=flush()
# E corner: city park + stadium-ish + houses
g+=T(372,768,-768,-372,0,'#C4DBB2')
tower(390,-470,54,58,84,'n'); tower(460,-480,60,60,60,'w'); tower(390,-560,60,60,110,'w'); tower(470,-580,60,60,130,'r'); tower(560,-500,56,60,72,'g'); tower(560,-600,60,60,100,'n')
for u in range(378,760,44): treeS(u,-384,.9,0)
scatter(40,620,790,-780,-390)
eastc=flush()
back=g+back_blocks+eastc
# trees on verge just behind campus
for i in range(-285,300,42): treeS(-311,i+rnd.uniform(-4,4),.8,0) if False else None
W_corner_ground=''
# ---------------- FRONT ----------------
fg=''
# SW sports ground
fg+=T(-292,-30,382,560,0,'#C8553D')+T(-284,-38,390,552,0,'#D8674E')
for k in(5,10): fg+=poly([(-292+k,382+k,0),(-30-k,382+k,0),(-30-k,560-k,0),(-292+k,560-k,0)],'none','stroke="#fff" stroke-opacity=".7" stroke-width="1.1"')
fg+=T(-272,-50,402,540,0,'#8FC07F')
for i in range(6): fg+=T(-272+i*37,-272+i*37+18.5,402,540,0,'#9DCB8C')
w='fill="none"'
fg+=poly([(-266,408,0),(-56,408,0),(-56,534,0),(-266,534,0)],'none','stroke="#fff" stroke-width="1.8"')+line([(-161,408),(-161,534)],'#fff',1.8)+disc(-161,471,20,0,'none','stroke="#fff" stroke-width="1.8"')
for a,b in((-266,-236),(-86,-56)): fg+=poly([(a,440,0),(b,440,0),(b,502,0),(a,502,0)],'none','stroke="#fff" stroke-width="1.6"')
for u in(-268,-54):
    add(u+471,line([(u,456,0),(u,456,16),(u,486,16),(u,486,0)],'#fff',2.4)+R(u,456,486,0,16,'#fff','opacity=".3"'))
for i,(u,v) in enumerate(((-230,450),(-200,490),(-175,440),(-140,500),(-120,455),(-95,480),(-160,475))): person(u,v,(RD,NV3)[i%2],.9,i,pants='#fff')
x,y=P(-150,470); add(330,f'<circle cx="{x}" cy="{y-2}" r="2.6" fill="#fff" stroke="{NV}" stroke-width=".8"/>')
# stand
b=''
for i in range(4): b+=box(-262,-62,566+i*9,575+i*9,0,6+(3-i)*0+i*6,('#fff',RD3)[i%2],W3,W2)
add(300+80,b)
for i in range(14): 
    k=i%4; person(-255+i*14,571+k*9,rnd.choice((RD,NV3,'#F3B53F','#7BAA8A')),.75,i,z=6+k*6,girl=i%3==0)
# community garden + greenhouses
fg+=T(0,290,382,765,0,'#BFD9A8')+crop(10,120,392,470,'#B08A66','#8FB875',6)+crop(10,120,484,560,'#B08A66','#A9CC8C',6)
def green(u,v):
    b=sh(u,u+90,v,v+40,30)+L(v+40,u,u+90,0,20,'#D9EEF6','opacity=".9"')+R(u+90,v,v+40,0,20,'#C3E0EE')+poly([(u,v,20),(u,v+20,36),(u+90,v+20,36),(u+90,v,20)],'#C3E0EE')+poly([(u,v+40,20),(u,v+20,36),(u+90,v+20,36),(u+90,v+40,20)],'#E8F5FA')+poly([(u+90,v,20),(u+90,v+40,20),(u+90,v+20,36)],'#B5D6E8')
    for i in range(7): b+=line([(u+i*15,v+40,0),(u+i*15,v+40,20),(u+i*15,v+20,36)],'#fff',1.4)
    b+=''.join(f'<circle cx="{P(u+8+i*12,v+40,6)[0]:.1f}" cy="{P(u+8+i*12,v+40,6)[1]:.1f}" r="4" fill="#7BAA8A"/>' for i in range(7)); add(u+v+65,b)
green(150,400); green(150,460); person(136,430,'#F3B53F',.95,1); person(128,500,RD,.95,0,girl=True); person(60,478,NV3,.95,2)
scatter(12,255,292,390,560); scatter(26,0,290,575,762); scatter(20,-290,-10,620,762)
for u in range(-285,295,48): treeS(u,374,.75,0)
# W corner farm
house(-455+10,400-10,50,56,30,0) if False else None
scatter(22,-480,-372,372,384+400,avoid=[(-472,-373,383,762)])
for v in range(385,780,44): treeS(-368,v,.8,0)
scatter(36,-612,-580,372,1000)
house(-700,360+20,50,50,30,2)
# SE neighbourhood
fg+=T(372,768,-292,292,0,'#C4DBB0')+T(470,496,-292,292,0,RW)
for i,(u,v,rc) in enumerate(((400,-285,1),(400,-195,0),(400,-105,2),(400,-15,1),(400,75,0),(400,165,3),(400,238,1))):
    house(u,v,46,52,28,rc)
for i,(u,v,rc) in enumerate(((520,-270,0),(520,-180,3),(520,-90,1),(520,0,0),(520,90,2),(520,180,1))): house(u,v,50,56,30,rc)
for v in(-215,-125,-35,55,145): treeS(420,v-4,.7); parked(476,v+20,rnd.choice('rwny'),'v')
for v in range(-280,290,56): treeS(510,v+8,.75); treeS(376,v+20,.7,0)
scatter(50,600,762,-290,290)
for v in(-240,-60,120): person(484,v,rnd.choice((RD,NV3)),.95,1); lamp(500,v+40)
# S + E front corners
fg+=T(372,768,372,768,0,'#BFD9A8'); scatter(44,380,762,380,762)
front=fg+flush()
DEF=f'''<defs><linearGradient id="nv"/><radialGradient id="sun" cx=".2" cy="0" r="1"><stop offset="0" stop-color="#FFD58A" stop-opacity=".42"/><stop offset=".55" stop-color="#FFE9C4" stop-opacity=".12"/><stop offset="1" stop-color="#5B78B8" stop-opacity=".10"/></radialGradient></defs>'''
def wr(n,b,vb=VB): open(f'{OUT}/{n}','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{b}</svg>'); print(n,len(b)//1024,'KB')
wr('world-back.svg',DEF+back+'<rect x="-460" y="-200" width="2160" height="1260" fill="#FFF6E6" opacity=".2"/>'); wr('world-front.svg',front)
# moving sprites, drawn around iso origin (620,430)
for n,c,ax in(('car-red-u','r','u'),('car-navy-v','n','v'),('car-white-u','w','u'),('car-yellow-v','y','v')): wr(n+'.svg',car(0,0,c,ax),'600 400 60 60')
bt=poly([(0,0,0),(12,0,0),(16,14,0),(12,46,0),(0,46,0),(-4,14,0)],'#D8E8F2','opacity=".6"')+box(0,12,0,40,1,8,'#fff',RD,RD2)+box(2,10,8,22,8,16,'#fff',GL2,GL)
wr('boat.svg',bt,'570 400 80 60')
