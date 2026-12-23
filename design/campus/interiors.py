import sys,os,json,random
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'campus.py')).read()
exec(src[:src.index("# ---------- ground ----------")])
OUT,META=sys.argv[1],sys.argv[2]
OU=OV=0
def P(u,v,z=0): u+=OU; v+=OV; return ((u-v)*C,(u+v)*.5-z)
rnd=random.Random(3); H=86
Y,G1,G2,WD,WD2,WD3='#F3B53F','#7BAA8A','#5F9172','#D8A77B','#B98357','#A3714A'
def at(u,v,z,body,s=1): x,y=P(u,v,z); return f'<g transform="translate({x:.1f} {y:.1f})'+(f' scale({s})' if s!=1 else '')+f'">{body}</g>'
def sd(u,v,r): return disc(u,v,r,0,NV,'opacity=".12"')
# ---- furniture ----
def table(u,v,w=50,d=26,h=22,top='#fff',leg=NV3,items=''):
    s=poly([(u+3,v+d+4,0),(u+w+4,v+d+4,0),(u+w+4,v+4,0),(u+w,v,0),(u,v+d,0)],NV,'opacity=".12"')
    for a,b in((u+2,v+d-2),(u+w-2,v+d-2),(u+w-2,v+2)): s+=line([(a,b,0),(a,b,h)],leg,2.4)
    l,r=('#D9DDE7','#C6CCDA') if top=='#fff' else (WD2,WD3)
    add(u+v+(w+d)/2,s+box(u,u+w,v,v+d,h,h+3,top,l,r)+items)
def bench_(u,v,w=60,d=26,h=24,c='n',items=''):   # solid lab bench
    k={'n':(NV3,NV2),'r':(RD,RD2),'w':(W2,W3),'d':(WD2,WD3)}[c]
    s=poly([(u,v+d,0),(u+w,v+d,0),(u+w,v,0),(u+w+6,v+3,0),(u+w+6,v+d+5,0),(u+5,v+d+5,0)],NV,'opacity=".14"')
    s+=box(u,u+w,v,v+d,0,h,'#fff',k[0],k[1])+box(u-1.5,u+w+1.5,v-1.5,v+d+1.5,h,h+3,'#fff','#D9DDE7','#C6CCDA')
    n=max(2,int(w/18))
    for i in range(n): a=u+3+i*(w-4)/n; s+=L(v+d,a,a+(w-4)/n-3,4,h-4,'#fff','opacity=".14"')+line([(a+(w-4)/n/2-3,v+d,h-7),(a+(w-4)/n/2+2,v+d,h-7)],'#fff',1.3)
    add(u+v+(w+d)/2,s+items)
def stool(u,v,c=RD): add(u+v,sd(u,v,6)+line([(u-3,v+2,0),(u,v,14)],NV,1.6)+line([(u+3,v+2,0),(u,v,14)],NV,1.6)+line([(u+3,v-3,0),(u,v,14)],NV,1.6)+disc(u,v,6,13,shade(c))+disc(u,v,6,15,c))
def shade(c): return {RD:RD2,Y:'#D9952A',NV3:NV,'#fff':W3,G1:G2}.get(c,NV)
def plant(u,v,s=1):
    b=f'<path d="M-6 -11 L-4.5 0 Q0 2 4.5 0 L6 -11Z" fill="#fff" stroke="#D5DAE6" stroke-width=".6"/><ellipse cy="-11" rx="6" ry="2.6" fill="#8A6A52"/>'
    for a in(-46,-22,0,22,46): b+=f'<path d="M0 -11 Q-5 -24 0 -36 Q5 -24 0 -11Z" transform="rotate({a} 0 -11)" fill="{G1 if a%4 else G2}"/>'
    add(u+v,sd(u,v,8)+at(u,v,0,b,s))
def rug(u,v,ru,c1,c2): add(-50,disc(u,v,ru,.5,c1)+disc(u,v,ru*.72,.5,c2)+disc(u,v,ru*.42,.5,c1))
def mat(u0,u1,v0,v1,c,e='#fff'): add(-60,T(u0,u1,v0,v1,.4,c)+poly([(u0+3,v0+3,.5),(u1-3,v0+3,.5),(u1-3,v1-3,.5),(u0+3,v1-3,.5)],'none',f'stroke="{e}" stroke-width="1.2" opacity=".7"'))
# ---- small things, returned as strings ----
def laptop(u,v,z): return poly([(u,v+2,z),(u+13,v+2,z),(u+13,v,z+9),(u,v,z+9)],NV2)+poly([(u+1,v+2,z+1),(u+12,v+2,z+1),(u+12,v+.4,z+8),(u+1,v+.4,z+8)],'#A9CDEB')+T(u,u+13,v+2,v+9,z+.4,'#A9B2C6')
def monitor(u,v,z,c=NV2,w=20):
    return line([(u+w/2,v,z),(u+w/2,v,z+6)],NV,2.4)+box(u,u+w,v-1,v+1,z+5,z+19,NV3,NV,NV)+L(v+1.1,u+1.2,u+w-1.2,z+6.2,z+17.8,'#CFE5F6')+L(v+1.2,u+3,u+w*.45,z+9,z+15.5,c)+line([(u+w*.55,v+1.2,z+14),(u+w-3,v+1.2,z+14)],NV3,1.1)+line([(u+w*.55,v+1.2,z+11),(u+w-5,v+1.2,z+11)],RD,1.1)+T(u+3,u+w-3,v+5,v+10,z+.4,'#D9DDE7')
def flask(u,v,z,c,k=0):
    if k==0: b=f'<path d="M-2 -14 V-8 L-6 0 H6 L2 -8 V-14Z" fill="#EAF4FA" stroke="#8DB6DA" stroke-width=".9"/><path d="M-3.8 -4.5 L-6 0 H6 L3.8 -4.5Z" fill="{c}"/><circle cx="1" cy="-6.5" r=".9" fill="{c}"/>'
    elif k==1: b=f'<path d="M-2 -15 V-1 Q0 1 2 -1 V-15Z" fill="#EAF4FA" stroke="#8DB6DA" stroke-width=".8"/><path d="M-2 -8 V-1 Q0 1 2 -1 V-8Z" fill="{c}"/>'
    else: b=f'<path d="M-1.6 -14 V-9 A5.4 5.4 0 1 0 1.6 -9 V-14Z" fill="#EAF4FA" stroke="#8DB6DA" stroke-width=".9"/><path d="M-5.3 -4 A5.4 5.4 0 0 0 5.3 -4Z" fill="{c}"/>'
    return at(u,v,z,b)
def scope(u,v,z): return at(u,v,z,f'<ellipse rx="7" ry="3" fill="{NV}"/><path d="M4 -1 Q9 -10 2 -17" stroke="{NV2}" stroke-width="3" fill="none"/><path d="M-5 -6 h9" stroke="{NV}" stroke-width="2"/><path d="M-4 -9 L3 -22" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M-4 -9 L3 -22" stroke="#AEB7CA" stroke-width="1"/><path d="M2 -21 L5 -26" stroke="{RD}" stroke-width="4"/>')
def gear(x,y,r,c,cl=''):
    t=''.join(f'<rect x="{-r*.16:.1f}" y="{-r*1.22:.1f}" width="{r*.32:.1f}" height="{r*.4:.1f}" transform="rotate({a})"/>' for a in range(0,360,45))
    return f'<g transform="translate({x} {y})"><g class="{cl}" fill="{c}">{t}<circle r="{r}"/><circle r="{r*.42:.1f}" fill="#fff"/></g></g>'
def kit(u,v,z,c='r',s=18,t='S'):
    k={'r':(RD3,RD,RD2),'n':(NV3,NV2,NV),'y':('#FFD27A',Y,'#D9952A'),'w':('#fff',W2,W3),'g':('#98C0A2',G1,G2),'b':('#D8E8F2','#A9CBE6','#8DB6DA')}[c]
    return box(u,u+s,v,v+s*.8,z,z+s*.6,*k)+L(v+s*.8,u+s*.2,u+s*.8,z+s*.15,z+s*.42,'#fff')+T(u+s*.42,u+s*.58,v,v+s*.8,z+s*.6+.1,'#fff','opacity=".5"')
def openkit(u,v,z,s=26):
    b=box(u,u+s,v,v+s*.7,z,z+7,W3,RD,RD2)+T(u+1.5,u+s-1.5,v+1.5,v+s*.7-1.5,z+6,NV)
    for i,c in enumerate((Y,'#8DB6DA','#fff',G1,RD3,Y)): b+=T(u+3+i%3*7,u+8+i%3*7,v+3+i//3*7,v+8+i//3*7,z+7,c)
    return b+poly([(u,v,z+7),(u+s,v,z+7),(u+s,v-5,z+22),(u,v-5,z+22)],RD3)+poly([(u+4,v-1,z+10),(u+s-4,v-1,z+10),(u+s-4,v-4,z+19),(u+4,v-4,z+19)],'#fff')
def rover_(u,v,z,k='r',cl=''):
    t,l,r={'r':(RD3,RD,RD2),'n':(NV3,NV2,NV),'y':('#FFD27A',Y,'#D9952A')}[k]
    s=box(u,u+18,v,v+13,z+4,z+11,t,l,r)+box(u+4,u+14,v+2,v+10,z+11,z+19,'#fff',W2,W3)+L(v+10,u+5,u+13,z+13,z+17,NV)
    for q in(7,11): x,y=P(u+q,v+10,z+15); s+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="1" fill="#7FE0F5"/>'
    for q in(4,14): x,y=P(u+q,v+13.5,z+3.6); s+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.6" fill="{NV}"/><circle cx="{x:.1f}" cy="{y:.1f}" r="1.3" fill="#fff"/>'
    x,y=P(u+9,v+6,z+19); s+=f'<path d="M{x:.1f} {y:.1f} v-6" stroke="{NV}" stroke-width="1.3"/><circle cx="{x:.1f}" cy="{y-7:.1f}" r="1.9" fill="{RD}"/>'
    return f'<g class="{cl}">{s}</g>'
def arm_(u,v,z=0,s=1,base=True):
    b=(box(u-11,u+11,v-11,v+11,z,z+6,'#5B6783',NV2,NV) if base else '')
    return b+at(u,v,z+6,f'<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M0 0 L-9 -36" stroke="{RD2}" stroke-width="10"/><path d="M-1 -1 L-10 -36" stroke="{RD3}" stroke-width="6"/><g class="eco-arm" style="transform-origin:-9px -36px"><path d="M-9 -36 L22 -50" stroke="{RD}" stroke-width="7"/><path d="M22 -50 L26 -36" stroke="{NV2}" stroke-width="4.5"/><path d="M21 -30 q0 -6 5 -6 t5 6" stroke="{NV}" stroke-width="2.4"/><circle cx="22" cy="-50" r="3.4" fill="#fff" stroke="{NV2}" stroke-width="1.6"/></g><circle cx="-9" cy="-36" r="5" fill="#fff" stroke="{NV2}" stroke-width="2"/></g>',s)
def printer(u,v,z,c=RD,obj=0):
    s=box(u,u+24,v,v+22,z,z+5,'#5B6783',NV2,NV)+line([(u+2,v+2,z+5),(u+2,v+2,z+32)],NV2,2)
    s+=T(u+4,u+20,v+4,v+18,z+6,'#C9CFDB')
    s+=at(u+12,v+11,z+6,(f'<path d="M-5 0 L-3 -9 H3 L5 0Z" fill="{c}"/>' if obj==0 else f'<circle cy="-5" r="5" fill="{c}"/>' if obj==1 else gear(0,-5,4.6,c)))
    s+='<g class="eco-print">'+line([(u+2,v+11,z+22),(u+22,v+11,z+22)],'#AEB7CA',2)+at(u+12,v+11,z+22,f'<path d="M-3 -4 h6 v5 l-3 4 l-3 -4z" fill="{NV}"/>')+'</g>'
    for a,b in((u+2,v+20),(u+22,v+20),(u+22,v+2)): s+=line([(a,b,z+5),(a,b,z+32)],NV2,2)
    return s+line([(u+2,v+2,z+32),(u+2,v+20,z+32),(u+22,v+20,z+32),(u+22,v+2,z+32),(u+2,v+2,z+32)],NV3,2.6)+L(v+22,u+8,u+16,z+1,z+4,'#7FE0F5')
def globe(u,v,z): return at(u,v,z,f'<ellipse rx="6" ry="2.4" fill="{NV}"/><path d="M0 0 v-5" stroke="{NV}" stroke-width="2"/><circle cy="-14" r="9" fill="#8FC1DF"/><path d="M-6 -20 q5 -3 7 1 t-3 6 t-6 0z M2 -11 q5 -2 5 2 q-3 5 -6 2z" fill="{G1}"/><path d="M-7 -5 A11 11 0 0 0 7 -23" stroke="{RD}" stroke-width="1.6" fill="none"/>')
def books(u,v,z,n=4): return ''.join(box(u+rnd.uniform(-1,1),u+15,v,v+10,z+i*3,z+i*3+2.6,*c) for i,c in zip(range(n),((RD3,RD,RD2),(NV3,NV2,NV),('#FFD27A',Y,'#D9952A'),('#98C0A2',G1,G2),(RD3,RD,RD2))))
def bulb(x,y,s=1): return f'<g transform="translate({x} {y}) scale({s})"><path d="M-7 0 A9 9 0 1 1 7 0 Q4 4 4 8 H-4 Q-4 4 -7 0Z" fill="{Y}"/><path d="M-4 10h8M-3 13h6" stroke="{NV2}" stroke-width="2"/></g>'
def rocket_(u,v,z=0,s=1): return at(u,v,z,f'<path d="M-9 -8 L-17 3 L-8 0Z" fill="{RD2}"/><path d="M9 -8 L17 3 L8 0Z" fill="{RD}"/><path d="M-9 0 V-42 Q-8 -60 0 -70 Q8 -60 9 -42 V0Z" fill="#fff"/><path d="M1 0 V-69 Q8 -60 9 -42 V0Z" fill="#DDE3EF"/><path d="M-7.5 -52 Q-5 -63 0 -70 Q5 -63 7.5 -52Z" fill="{RD}"/><circle cy="-38" r="4.5" fill="{GL2}" stroke="{NV2}" stroke-width="2"/><path d="M-9 -16h18M-9 -11h18" stroke="{NV2}" stroke-width="2.4"/>',s)
def telescope(u,v): return sd(u,v,12)+at(u,v,0,f'<path d="M0 -24 L-10 0M0 -24 L10 1M0 -24 L2 5" stroke="{WD3}" stroke-width="2.4" stroke-linecap="round"/><path d="M-14 -20 L16 -40" stroke="#fff" stroke-width="10"/><path d="M-14 -20 L16 -40" stroke="#D5DAE6" stroke-width="2" transform="translate(1 4)"/><path d="M12 -44 L19 -34" stroke="{RD}" stroke-width="5"/><path d="M-20 -16 L-14 -20" stroke="{NV}" stroke-width="5"/>')
def folk(u,v,**k):
    z=k.pop('z',0); add(u+v,person(u,v,k.pop('c',RD),k.pop('s',1.08),k.pop('sk',0),z=z,ret=True,**k))
def seat(u,v,**k): stool(u,v,k.get('c',RD)if False else NV3); k.setdefault('z',4); folk(u+.5,v+.5,**k)
def beanbag(u,v,c,c2): add(u+v,sd(u,v,13)+at(u,v,0,f'<path d="M-15 0 Q-17 -14 -4 -20 Q8 -24 13 -10 Q18 2 6 4 Q-10 6 -15 0Z" fill="{c}"/><path d="M-6 -12 Q3 -8 11 -13 Q18 2 6 4 Q-6 5 -8 -4Z" fill="{c2}"/>'))
# ---- wall things. right wall: plane v=0 (faces left, runs along u). left wall: plane u=0 (runs along v)
def boardL(u0,u1,kind,z0=28,z1=72):
    s=L(0,u0-2,u1+2,z0-2,z1+2,NV if kind!='white' else '#AEB7CA')+L(0,u0,u1,z0,z1,{'white':'#fff','cal':'#fff','idea':'#C9A27A','tools':'#D8A77B'}.get(kind,'#1F3266'))
    w,h=u1-u0,z1-z0
    x,y=P(u0,0,z1); g=lambda b:f'<g transform="matrix(.866,.5,0,1,{x:.1f},{y:.1f})">{b}</g>'
    if kind=='chart': s+=g(f'<path d="M6 {h-8} L{w*.28} {h*.5} L{w*.45} {h*.65} L{w*.66} {h*.28} L{w-7} {h*.42}" stroke="#F49C8B" stroke-width="2.4" fill="none"/><path d="M6 8h{w*.35:.0f}" stroke="#fff" stroke-width="2.4"/>'+''.join(f'<circle cx="{a}" cy="{b}" r="2.4" fill="#fff"/>' for a,b in((w*.28,h*.5),(w*.45,h*.65),(w*.66,h*.28))))
    if kind=='code': s+=g(''.join(f'<path d="M{7+a*6} {8+i*6.5:.1f}h{l}" stroke="{c}" stroke-width="2.4"/>' for i,(a,l,c) in enumerate(((0,18,'#F49C8B'),(1,26,'#A9CDEB'),(2,20,Y),(2,30,'#A9CDEB'),(1,14,'#F49C8B'),(0,22,'#fff')))if 8+i*6.5<h-3))
    if kind=='gears': s+=g(gear(w*.32,h*.55,10,Y,'eco-spin')+gear(w*.62,h*.4,7.5,'#F49C8B','eco-spin2')+f'<path d="M{w*.78} {h*.3}h8M{w*.78} {h*.5}h8M{w*.78} {h*.7}h8" stroke="#fff" stroke-width="2"/>')
    if kind=='space': s+=g(''.join(f'<circle cx="{rnd.uniform(4,w-4):.0f}" cy="{rnd.uniform(4,h-4):.0f}" r=".9" fill="#fff"/>' for _ in range(16))+f'<circle cx="{w*.42}" cy="{h*.52}" r="10" fill="{Y}"/><ellipse cx="{w*.42}" cy="{h*.52}" rx="18" ry="4.5" fill="none" stroke="#F49C8B" stroke-width="2.4" transform="rotate(-18 {w*.42} {h*.52})"/><circle cx="{w*.8}" cy="{h*.3}" r="4" fill="#8FC1DF"/>')
    if kind=='cal':
        s+=g(f'<rect width="{w}" height="9" fill="{RD}"/>'+''.join(f'<rect x="{4+i*(w-6)/7:.1f}" y="{12+j*7.4:.1f}" width="{(w-6)/7-2:.1f}" height="5.4" fill="{RD3 if (i*3+j*5)%7==0 else Y if (i+j*2)%6==0 else "#C9D6E8"}"/>' for i in range(7) for j in range(int((h-13)/7.4))))
    if kind=='idea':
        s+=g(''.join(f'<rect x="{a}" y="{b}" width="9" height="9" fill="{c}" transform="rotate({r} {a} {b})"/>' for a,b,c,r in((5,6,'#FFE08A',-4),(18,9,'#fff',5),(6,22,'#F49C8B',6),(w-16,7,'#A9CDEB',-6),(w-15,24,'#FFE08A',4),(19,27,'#A9CDEB',-3)))+f'<path d="M14 12 L{w/2} {h/2} L{w-12} 12M12 28 L{w/2} {h/2} L{w-12} 28" stroke="{RD}" stroke-width="1"/>'+bulb(w/2,h/2,.95))
    if kind=='tools':
        s+=g(f'<g stroke-linecap="round" fill="none"><path d="M10 8v18" stroke="{NV}" stroke-width="3"/><path d="M5 8h10" stroke="{RD}" stroke-width="5"/><path d="M24 8v9" stroke="{RD}" stroke-width="4.5"/><path d="M24 17v11" stroke="#8C95AB" stroke-width="2"/><path d="M36 12v16" stroke="#8C95AB" stroke-width="3.4"/><path d="M33 8l3 4 3 -4" stroke="#8C95AB" stroke-width="2.6"/>'+(f'<path d="M48 8 l9 0 M50 8 l2 20 l3 0 l0 -20" stroke="{NV2}" stroke-width="2.4"/>' if w>60 else '')+'</g>'+(f'<path d="M66 26 l14 -14 l4 4 l-14 14z" fill="{Y}"/>' if w>84 else ''))
    if kind=='white': s+=g(f'<path d="M7 9h{w*.5:.0f}M7 15h{w*.35:.0f}" stroke="{NV3}" stroke-width="1.8"/><circle cx="{w*.75}" cy="{h*.4}" r="7" fill="none" stroke="{RD}" stroke-width="1.8"/><path d="M8 {h-9} l8 -9 l9 5 l10 -10" stroke="{G2}" stroke-width="1.8" fill="none"/>')
    if kind=='lms': s+=g(f'<rect x="4" y="4" width="{w*.24:.0f}" height="{h-8}" fill="#2E4279"/>'+''.join(f'<path d="M7 {10+i*7}h{w*.16:.0f}" stroke="#A9CDEB" stroke-width="1.6"/>' for i in range(4))+f'<rect x="{w*.33:.0f}" y="5" width="{w*.6:.0f}" height="{h*.5:.0f}" fill="#CFE5F6"/><path d="M{w*.58:.0f} {h*.18:.0f} l9 5.5 l-9 5.5z" fill="{RD}"/>'+''.join(f'<rect x="{w*(.33+i*.21):.0f}" y="{h*.72:.0f}" width="{w*.17:.0f}" height="7" fill="{c}"/>' for i,c in enumerate((Y,'#F49C8B',G1))))
    if kind=='map': s+=g(f'<rect width="{w}" height="{h}" fill="#CFE5F6"/><path d="M8 14 q10 -9 18 0 t-3 14 t-13 -3z M{w*.5:.0f} 8 q14 -5 20 5 t-6 14 t-14 -6z" fill="{G1}"/>')
    add(-100,s)
def winL(u0,u1,z0=32,z1=68):
    add(-100,L(0,u0-2,u1+2,z0-2,z1+2,'#fff')+L(0,u0,u1,z0,z1,GL)+L(0,u0,u1,z0,z0+13,'#B9D9B9')+line([((u0+u1)/2,0,z0),((u0+u1)/2,0,z1)],'#fff',2)+line([(u0,0,(z0+z1)/2),(u1,0,(z0+z1)/2)],'#fff',1.6))
def winR(v0,v1,z0=32,z1=68):
    add(-100,R(0,v0-2,v1+2,z0-2,z1+2,'#fff')+R(0,v0,v1,z0,z1,GL2)+R(0,v0,v1,z0,z0+13,'#9CC4A4')+line([(0,(v0+v1)/2,z0),(0,(v0+v1)/2,z1)],'#fff',2)+line([(0,v0,(z0+z1)/2),(0,v1,(z0+z1)/2)],'#fff',1.6))
def posterR(v0,v1,z0,z1,c,b): 
    x,y=P(0,v1,z1); add(-99,R(0,v0,v1,z0,z1,c)+f'<g transform="matrix(.866,-.5,0,1,{x:.1f},{y:.1f})">{b}</g>')
def shelfR(v0,v1,kind='books',z0=0,rows=4,rh=18,dep=12):  # stands against left wall
    h=z0+rows*rh+2; s=box(0,dep,v0,v1,z0,h,WD,WD2,WD2)
    for i in range(rows):
        z=z0+2+i*rh; s+=R(dep,v0+2,v1-2,z,z+rh-2,'#7E5838'); v=v0+3
        while v<v1-6:
            if kind=='books': w=rnd.choice((3,3.6,4.4)); s+=R(dep+.1,v,v+w-.5,z,z+rnd.uniform(9,14.5),rnd.choice((RD,NV2,Y,'#fff',G1,RD3,NV3,'#A9CDEB'))); v+=w
            elif kind=='kits': s+=R(dep+.1,v,v+11,z,z+12,(RD,NV3,Y,'#fff',RD3)[int(v+i*3)%5])+R(dep+.2,v+2.5,v+8.5,z+4,z+9,'#fff'); v+=13
            elif kind=='jars': s+=at(dep,v+4,z,f'<rect x="-3" y="-11" width="6" height="11" rx="1.6" fill="{rnd.choice(("#CFE5F6","#F7D9D2","#FBE6BC","#D3E8D6"))}"/><rect x="-3" y="-12.4" width="6" height="2.4" fill="{NV2}"/>'); v+=8
            else:
                c=rnd.choice((RD,Y,NV3,G1,'#8DB6DA')); s+=at(dep,v+5,z,rnd.choice((f'<rect x="-4" y="-8" width="8" height="8" fill="{c}"/>',f'<circle cy="-4.5" r="4.5" fill="{c}"/>',f'<path d="M-5 0 L0 -10 L5 0Z" fill="{c}"/>',f'<path d="M-5 0h10v-3h-2v-3h-2v-3h-2v3h-2v3h-2z" fill="{c}"/>'))); v+=12
    add((v0+v1)/2-20,s)
def shelfL(u0,u1,kind='books',rows=4,rh=18,dep=12):
    h=rows*rh+2; s=box(u0,u1,0,dep,0,h,WD,WD2,WD3)
    for i in range(rows):
        z=2+i*rh; s+=L(dep,u0+2,u1-2,z,z+rh-2,'#8B623E'); u=u0+3
        while u<u1-6:
            if kind=='books': w=rnd.choice((3,3.6,4.4)); s+=L(dep+.1,u,u+w-.5,z,z+rnd.uniform(9,14.5),rnd.choice((RD,NV2,Y,'#fff',G1,RD3,NV3,'#A9CDEB'))); u+=w
            else: s+=L(dep+.1,u,u+11,z,z+12,(RD,NV3,Y,'#fff',RD3)[int(u+i*3)%5])+L(dep+.2,u+2.5,u+8.5,z+4,z+9,'#fff'); u+=13
    add((u0+u1)/2-20,s)
SC=[]
def shell(S,D,floor,wl,wr,trim):
    s=poly([(-8,D+8,0),(S+8,D+8,0),(S+8,-8,0),(S+22,2,0),(S+22,D+20,0),(6,D+20,0)],NV,'opacity=".13"')
    s+=box(-6,S+4,-6,D+4,-0.01,3,'#fff',W3,'#CFC7BC') if False else L(D+4,-6,S+4,-5,0,'#CFC7BC')+R(S+4,-6,D+4,-5,0,'#BDB4A9')+T(-6,S+4,-6,D+4,0,'#F4F1EB')
    c1,c2,st=floor; s+=T(0,S,0,D,0,c1)
    if st=='wood':
        for i in range(1,int(D/13)+1):
            if i*13<D: s+=line([(0,i*13),(S,i*13)],c2,1)
        for i in range(int(D/13)+1):
            for q in((37,111,170) if i%2 else (70,140)):
                if q<S and i*13+13<=D: s+=line([(q,i*13),(q,i*13+13)],c2,1)
    else:
        n=int(S/20)
        for i in range(n):
            for j in range(int(D/20)):
                if (i+j)%2: s+=T(i*20,i*20+20,j*20,j*20+20,0,c2)
    s+=R(0,0,D,0,H,wl)+L(0,0,S,0,H,wr)+R(0,0,D,0,7,trim,'opacity=".9"')+L(0,0,S,0,7,trim,'opacity=".75"')
    s+=T(-6,0,-6,D,H,NV3)+T(-6,S,-6,0,H,NV3)+L(D,-6,0,0,H,NV2)+R(S,-6,0,0,H,NV)
    return s
WOOD=('#E8CBA6','#D3B187','wood'); WOODL=('#F0DDC2','#DFC7A5','wood'); TILE=('#F2F4F8','#E3E8F0','t'); TILEB=('#DCE7F2','#CBDBEA','t'); TILEG=('#E3EFE2','#D3E4D3','t'); CONC=('#E3E6EC','#D9DDE5','t')
WA,WB=('#EAEEF6','#FBFCFE'),('#F7E9E4','#FFF8F5')
WC=('#E6F0E8','#F7FCF8'); WY=('#FAEFD6','#FFFAEE'); WN=('#33477F','#3D5391')
ROOMS={}
def room(name,floor=TILE,w=WA,trim=NV3,S=180,D=180):
    def deco(f): ROOMS[name]=(f,floor,w,trim,S,D); return f
    return deco
# ================= EARLY =================
@room('Montessori STEM Curriculum',WOODL,WY,RD,S=200,D=200)
def _():
    winL(20,60); boardL(80,150,'white'); shelfR(20,110,'toys',rows=3); winR(130,172)
    rug(105,105,52,'#F6C9BE','#FBE3DC')
    for u,v,c,sk,g in((80,95,Y,0,1),(110,75,NV3,1,0),(138,100,RD,2,1),(100,138,G1,1,0),(136,134,Y,0,1)): folk(u,v,c=c,sk=sk,girl=bool(g),s=.86)
    folk(62,62,c=RD,sk=1,girl=True,arm='up',s=1.2)
    add(208,''.join(box(100-i*2+0,118-i*4+0,100,114-i*3,i*7,i*7+7,*k) for i,k in enumerate(((RD3,RD,RD2),('#FFD27A',Y,'#D9952A'),(NV3,NV2,NV),('#98C0A2',G1,G2)))))
    add(250,''.join(box(118+0,123,118+i*7,123+i*7,0,8+i*4,*k) for i,k in enumerate(((RD3,RD,RD2),(NV3,NV2,NV),('#FFD27A',Y,'#D9952A')))))
    table(20,140,46,34,16,WD,items=globe(32,150,19)+at(52,160,19,f'<path d="M-9 0 v-13 h18 v13" stroke="{WD3}" stroke-width="2" fill="none"/>'+''.join(f'<circle cx="{-6+i*3}" cy="{-10+j*4}" r="1.5" fill="{c}"/>' for j,c in enumerate((RD,Y,NV3)) for i in range(5))))
    table(150,30,36,46,16,WD,items=books(156,38,19)+flask(172,62,19,RD3)); plant(186,12); plant(14,188,.9)
    add(320,box(160,176,160,176,0,14,NV3,NV2,NV)+at(168,176,3,'<text font-family="Arial" font-weight="700" font-size="11" fill="#fff" text-anchor="middle" transform="matrix(.866,.5,0,1,-1,-1)">1</text>')+box(176,190,162,176,0,12,'#FFD27A',Y,'#D9952A')+box(166,180,163,177,14,26,RD3,RD,RD2))
@room('Teacher Capacity Building Programs',WOOD,WA,NV3,S=200,D=200)
def _():
    boardL(40,130,'chart',26,76); winL(150,184); shelfR(20,80,'books'); posterR(100,140,34,70,'#fff',f'<path d="M6 8h22M6 14h16" stroke="{NV3}" stroke-width="2"/>'+gear(28,25,6,RD))
    folk(60,40,c=RD,sk=1,arm='up',s=1.2)
    table(70,85,86,48,22,WD,items=laptop(80,92,25)+openkit(108,100,25)+books(138,100,25,3)+laptop(140,116,25))
    for u,v,c,sk,g in((60,98,NV3,0,0),(62,122,Y,2,1),(168,92,G1,1,1),(170,120,RD3,0,0),(92,148,NV2,1,1),(122,150,Y,0,0),(150,150,RD,2,1)): folk(u,v,c=c,sk=sk,girl=bool(g),z=2)
    plant(186,16); plant(16,186); table(20,150,34,28,20,items=at(36,160,23,f'<rect x="-5" y="-10" width="10" height="10" rx="2" fill="{RD}"/><path d="M5 -8 q5 0 5 3 t-5 3" stroke="{RD}" fill="none" stroke-width="1.6"/>'))
@room('Mont Lab Infrastructure',TILEG,WC,G2,S=200,D=200)
def _():
    shelfL(14,84,'kits',4); winL(104,144); shelfR(26,96,'jars',rows=4); posterR(118,160,30,70,'#fff',f'<circle cx="17" cy="18" r="10" fill="{Y}"/><path d="M4 34 q15 -14 30 -2 v8h-30z" fill="{G1}"/>')
    table(60,60,52,34,16,'#fff',items=scope(74,72,19)+flask(90,70,19,RD3)+flask(100,80,19,G1,2)); folk(84,108,c=Y,sk=0,s=.86,girl=True); folk(66,104,c=NV3,sk=1,s=.86)
    table(132,66,44,44,16,'#fff',items=box(136,172,70,106,19,23,'#F3E5C8',WD2,WD3)+line([(142,80,23.5),(152,92,23.5),(164,84,23.5)],WD2,1.4)); folk(152,122,c=RD,sk=2,s=.86,girl=True); folk(184,96,c=G1,sk=0,s=.86)
    mat(50,170,136,190,'#F6C9BE')
    for i in range(6): s=20-i*3; add(210+i*.1,box(72+i*1.5,72+i*1.5+s,150+i*1.5,150+i*1.5+s,i and sum(20-k*3 for k in range(i))*.6 or 0,sum(20-k*3 for k in range(i+1))*.6,'#F7B8AB','#EE8E7C','#D9705D'))
    for i in range(5): add(270+i,box(112,120+i*7+14,144+i*9,149+i*9,0,5,*((RD3,RD,RD2) if i%2 else ('#A9CBE6','#5E8FC2','#48749F'))))
    folk(100,182,c=NV3,sk=2,s=.86); folk(24,140,c=RD,sk=1,girl=True,s=1.18); plant(188,14)
# ================= SCHOOL COMMON =================
def kitsroom(big=False):
    shelfR(16,136,'kits',rows=4); shelfL(24,104,'kits',4); winL(124,164)
    table(66,74,76,42,22,'#fff',items=openkit(74,86,25)+rover_(110,82,25,'n')+kit(118,100,25,'y',14))
@room('Educational Kits',WOODL,WY,RD)
def _():
    kitsroom(); folk(60,112,c=NV3,sk=0,girl=True); folk(96,134,c=Y,sk=1); folk(152,96,c=RD,sk=2,arm='left')
    add(300,kit(140,140,0,'r',26)+kit(142,142,15.6,'n',22)+kit(145,144,28.8,'y',17)); add(180,kit(24,150,0,'n',22)+kit(26,152,13.2,'r',18)); plant(170,14)
@room('Workshops',WOOD,WA,NV3)
def _():
    boardL(20,110,'gears',26,76); boardL(126,170,'tools',34,70); winR(24,64); winR(92,132)
    folk(34,34,c=RD,sk=1,arm='up',s=1.2)
    table(48,64,46,30,22,WD,items=gearT(60,74,25,RD)+gearT(76,80,25,NV3)); table(112,64,46,30,22,WD,items=rover_(118,70,25,'r')+kit(142,72,25,'y',13)); table(48,126,46,30,22,WD,items=openkit(56,132,25)); table(112,126,46,30,22,WD,items=laptop(118,134,25)+gearT(146,142,25,Y))
    for i,(u,v) in enumerate(((58,102),(80,104),(122,104),(148,104),(56,166),(84,168),(124,168),(150,166))): folk(u,v,c=(NV3,Y,RD,G1)[i%4],sk=i,girl=i%2==0,s=.98)
def gearT(u,v,z,c): x,y=P(u,v,z+7); return gear(round(x,1),round(y,1),6.5,c,'eco-spin')
@room('Bootcamps',('#CFE3B8','#C2DAA9','t'),('#CFE5F6','#E0F0FA'),G2)
def _():
    # outdoor camp: tent, banner, track, tools
    add(-90,''.join(at(a,0,60,'<ellipse rx="16" ry="6" fill="#fff"/><circle cx="-4" cy="-4" r="7" fill="#fff"/>') for a in(40,120)))
    add(40,poly([(14,34,0),(14,96,0),(44,96,46),(44,34,46)],RD2)+poly([(74,34,0),(74,96,0),(44,96,46),(44,34,46)],RD)+poly([(14,96,0),(74,96,0),(44,96,46)],'#F7E1DB')+poly([(34,96,0),(54,96,0),(44,96,36)],NV2))
    b=line([(92,16,0),(92,16,62)],NV2,3)+line([(166,16,0),(166,16,62)],NV2,3)+L(16,92,166,44,66,RD)+txtL(129,16,50,'BOOTCAMP',10,ls=1); add(60,b)
    add(150,box(86,168,52,120,0,4,NV2,NV,NV)+T(89,165,55,117,4.2,'#F6F4F0')+line([(96,110,4.4),(96,66,4.4),(126,66,4.4),(126,100,4.4),(156,100,4.4),(156,62,4.4)],NV,3)); add(222,rover_(112,86,4,'r','eco-rb')); add(200,rover_(138,64,4,'n'))
    for i,(u,v) in enumerate(((78,70),(76,108),(174,74),(176,108),(110,132),(140,134))): folk(u,v,c=(Y,NV3,RD,G1,RD,Y)[i],sk=i,girl=i%2==1,arm='up' if i==4 else None)
    table(30,136,52,28,20,WD,items=laptop(38,142,23)+openkit(56,144,23,20)); folk(56,174,c=NV3,sk=2); tree(12,16,.9,1); tree(168,166,.8,0); tree(14,176,.8,1)
@room('Self Learning Curriculums',WOOD,WC,G2)
def _():
    shelfL(20,100,'books',4); winL(120,164); shelfR(20,84,'books'); posterR(104,150,32,70,'#fff',f'<path d="M6 30 l9 -10 l8 5 l11 -14" stroke="{RD}" stroke-width="2.4" fill="none"/><path d="M6 8h16" stroke="{NV3}" stroke-width="2"/>')
    rug(98,98,48,'#BFD6EA','#DCE9F4')
    beanbag(74,82,RD3,RD2); folk(74,84,c=NV3,sk=0,z=8,s=.98,girl=True); beanbag(118,74,Y,'#D9952A'); folk(118,76,c=RD,sk=1,z=8,s=.98)
    add(210,laptop(92,104,3)); add(214,books(110,104,0,3)); beanbag(84,132,NV3,NV2); folk(84,134,c=Y,sk=2,z=8,s=.98)
    table(134,112,36,50,22,'#fff',items=monitor(140,124,25)+books(146,144,25,3)); folk(126,150,c=G1,sk=0,girl=True)
    plant(170,14); plant(14,168); add(120,sd(30,112,8)+at(30,112,0,f'<path d="M0 0V-46" stroke="{NV2}" stroke-width="2.4"/><path d="M-11 -42 L-6 -56 H6 L11 -42Z" fill="{Y}"/><ellipse rx="8" ry="3" fill="{NV2}"/>'))
# ================= STEM =================
@room('Science Lab',TILEB,WA,NV3)
def _():
    shelfR(20,100,'jars',rows=4); boardL(22,82,'white'); posterR(116,152,30,72,'#fff',''.join(f'<rect x="{3+i*5}" y="{5+j*6}" width="4" height="5" fill="{c}"/>' for j in range(5) for i,c in enumerate((RD3,Y,'#A9CDEB',G1,NV3)) if not(j==0 and 0<i<4)))
    bench_(100,4,74,24,26,'w',items=flask(112,16,29,RD3)+flask(124,14,29,Y,2)+flask(136,16,29,G1)+at(154,16,29,f'<path d="M-8 0h16M-5 0v-22M-5 -16h9" stroke="{NV2}" stroke-width="2" fill="none"/><path d="M1 -14 a4.6 4.6 0 1 0 6 0 v-5h-6z" fill="#EAF4FA" stroke="#8DB6DA"/>'))
    bench_(48,62,88,28,24,'n',items=scope(62,76,27)+flask(82,72,27,RD3)+flask(92,80,27,Y,1)+scope(110,76,27)+flask(126,74,27,G1,2)); bench_(48,126,88,28,24,'n',items=flask(60,140,27,NV3)+flask(70,136,27,RD3,2)+scope(90,140,27)+books(108,134,27,2)+flask(128,140,27,Y))
    for i,(u,v) in enumerate(((62,104),(88,106),(118,104),(64,170),(98,170),(150,144))): folk(u,v,c='#fff',sk=i,girl=i%2==0)
    folk(154,60,c=RD,sk=1,s=1.18,arm='left'); plant(14,168,.9)
@room('STEM Lab',WOODL,WB,RD)
def _():
    boardL(20,96,'gears',26,76); winL(118,162); shelfR(20,90,'toys'); winR(110,150)
    for (u,v),it in zip(((48,58),(112,58),(48,122),(112,122)),(lambda u,v:gearT(u+12,v+12,25,RD)+gearT(u+27,v+16,25,Y),lambda u,v:at(u+22,v+16,25,f'<path d="M-16 0 L-8 -12 L0 0 L8 -12 L16 0 M-8 -12 H8" stroke="{RD}" stroke-width="2.4" fill="none"/>'),lambda u,v:at(u+22,v+16,25,f'<path d="M0 0V-20" stroke="{NV}" stroke-width="2"/><g class="eco-spin" style="transform-origin:0 -20px"><path d="M0 -20 L-2 -34 L3 -34Z M0 -20 L13 -14 L10 -10Z M0 -20 L-12 -12 L-14 -16Z" fill="{RD}"/></g>'),lambda u,v:rover_(u+12,v+8,25,'n'))):
        table(u,v,46,34,22,WD,items=it(u,v))
    for i,(u,v) in enumerate(((60,102),(84,104),(126,102),(168,78),(58,168),(88,168),(124,168),(150,168))): folk(u,v,c=(Y,RD,NV3,G1)[i%4],sk=i,girl=i%3==0,s=.98)
    plant(168,14); folk(28,110,c=NV2,sk=1,s=1.18)
@room('Composite Skill Labs',CONC,WY,'#D9952A')
def _():
    boardL(16,102,'tools',32,72); boardL(120,168,'gears',34,72); shelfR(20,72,'kits',rows=4)
    bench_(18,4,76,22,24,'d',items=box(28,44,8,20,27,33,RD3,RD,RD2)+at(70,14,27,f'<path d="M-9 0 h18 v-4 h-6 v-8 h-6 v8 h-6z" fill="{NV2}"/>'))
    # carpentry bench, electrical bench, stitching machine, pottery / plants
    table(46,62,54,28,22,WD,items=box(52,88,70,76,25,28,'#F0DDC2',WD2,WD3)+at(84,82,28,f'<path d="M-9 0 L8 -8" stroke="#8C95AB" stroke-width="3"/><path d="M6 -10 l6 -2 l1 5z" fill="{RD}"/>')); folk(62,104,c=Y,sk=0); folk(90,104,c=NV3,sk=2,girl=True)
    table(118,54,48,30,22,'#fff',items=box(124,142,60,78,25,28,G1,G2,G2)+''.join(at(128+i*5,66+i*2,28,f'<circle cy="-2.6" r="2" fill="{c}"/>') for i,c in enumerate((RD,Y,'#8DB6DA')))+monitor(144,60,25,w=16)); folk(132,98,c=RD,sk=1); folk(158,98,c=G1,sk=0,girl=True)
    table(46,126,48,28,22,WD,items=at(70,140,25,f'<path d="M-15 0h28v-3h-28z M8 -3v-13h-20v5h-4v5h8v-4h9v7z" fill="{NV2}"/><circle cx="12" cy="-11" r="4" fill="none" stroke="{RD}" stroke-width="2"/><path d="M-14 0 l-4 6 l14 3 l6 -8z" fill="#F49C8B"/>')); folk(66,170,c=RD3,sk=2,girl=True)
    table(118,122,48,34,18,WD,items=''.join(at(126+i*11,136,21,f'<path d="M-4 -7 L-3 0 H3 L4 -7Z" fill="#D07A55"/><path d="M0 -7 q-6 -5 -3 -10 q4 3 3 10 q0 -7 5 -9 q1 6 -5 9" fill="{G1}"/>') for i in range(4))); folk(140,172,c=Y,sk=0); folk(28,104,c=NV2,sk=1,s=1.18)
@room('Innovation Labs',WOOD,WB,RD)
def _():
    boardL(20,100,'idea',26,76); boardL(118,166,'code',32,72); winR(24,70); posterR(92,132,32,70,NV3,bulb(17,18,1.1))
    rug(98,102,50,'#FBE0A8','#FDF0D2')
    table(66,76,64,46,22,'#fff',items=rocket_(80,90,25,.36)+openkit(94,88,25,20)+laptop(112,102,25)+at(76,112,25,f'<rect x="-6" y="-2" width="12" height="2" fill="{Y}"/>')+bulbT(104,112,25))
    for i,(u,v) in enumerate(((56,92),(58,116),(84,140),(114,142),(144,96),(142,118))): folk(u,v,c=(RD,Y,NV3,G1,RD3,NV2)[i],sk=i,girl=i%2==0)
    folk(48,34,c=NV3,sk=1,arm='up',s=1.15); add(300,box(150,170,140,166,0,20,'#fff',NV3,NV2)+at(160,150,20,rocket0(.4))); plant(168,14); plant(16,166)
    beanbag(28,130,RD3,RD2)
def bulbT(u,v,z): x,y=P(u,v,z); return bulb(round(x,1),round(y-9,1),.6)
def rocket0(s): return f'<g transform="scale({s})"><path d="M-9 -8 L-17 3 L-8 0Z M9 -8 L17 3 L8 0Z" fill="{RD}"/><path d="M-9 0 V-42 Q-8 -60 0 -70 Q8 -60 9 -42 V0Z" fill="#fff"/><path d="M-7.5 -52 Q-5 -63 0 -70 Q5 -63 7.5 -52Z" fill="{RD}"/><circle cy="-38" r="4.5" fill="{GL2}"/></g>'
def classroom(b2,shirt):
    boardL(16,86,'cal',24,78); boardL(100,166,b2,30,76); winR(20,60); shelfR(80,140,'books',rows=3)
    folk(88,32,c=RD,sk=1,arm='left',s=1.2)
    for j,v in enumerate((70,116)):
        for i,u in enumerate((40,86,132)):
            table(u,v,32,18,20,WD,items=books(u+4,v+4,23,2) if (i+j)%2 else laptop(u+9,v+4,23)); folk(u+16,v+28,c=shirt[(i+j)%len(shirt)],sk=i+j,girl=(i+j)%2==0,s=.98,z=2)
    plant(168,164)
@room('Yearlong Curriculums',WOODL,WA,NV3)
def _(): classroom('white',(NV3,Y,RD))
@room('STEM Kits',WOODL,WB,RD)
def _():
    kitsroom(); folk(64,130,c=G1,sk=0); folk(104,134,c=RD,sk=2,girl=True); folk(156,90,c=Y,sk=1); add(300,kit(136,142,0,'n',28)+kit(139,145,16.8,'r',23)); add(190,kit(24,148,0,'y',22)); table(140,24,34,26,20,WD,items=gearT(156,36,23,RD))
@room('MY STEM BOX',TILE,WY,RD)
def _():
    winL(20,60); boardL(84,164,'gears',28,74); shelfR(20,72,'kits',rows=4); winR(100,144)
    rug(96,100,56,'#F6C9BE','#FBE3DC')
    s=72;u,v=62,70
    b=poly([(u,v+50,0),(u+s,v+50,0),(u+s,v,0),(u+s+14,v+8,0),(u+s+14,v+60,0),(u+12,v+60,0)],NV,'opacity=".14"')+poly([(u,v,34),(u+s,v,34),(u+s,v-16,62),(u,v-16,62)],RD3)+T(u,u+s,v,v+50,30,RD2)
    b+=rocket_(u+16,v+18,24,.62)+at(u+40,v+14,28,globe0())+at(u+58,v+24,28,gear(0,-8,9,Y,'eco-spin'))+rover_(u+28,v+26,26,'n')+at(u+52,v+38,28,f'<rect x="-3" y="-20" width="6" height="22" fill="{G1}"/><rect x="5" y="-15" width="6" height="18" fill="{Y}"/>')+flask(u+12,v+38,30,RD3)
    b+=L(v+50,u,u+s,0,32,RD)+R(u+s,v,v+50,0,32,RD2)+L(v+50,u+8,u+s-8,8,25,'#fff')+txtL(u+s/2,v+50,12.5,'MY STEM BOX',7.6,RD,.4)
    add(190,b)
    folk(50,96,c=Y,sk=0,girl=True,arm='up'); folk(52,130,c=NV3,sk=1); folk(92,150,c=G1,sk=2); folk(124,150,c=RD,sk=0,girl=True); folk(154,112,c=Y,sk=1,arm='up'); plant(168,14); add(310,kit(148,148,0,'n',18))
def globe0(): return f'<circle cy="-10" r="9" fill="#8FC1DF"/><path d="M-6 -16 q5 -3 7 1 t-3 6 t-6 0z" fill="{G1}"/>'
def library():
    shelfL(12,92,'books',4); shelfR(18,98,'books',rows=4); winL(112,160); winR(118,160)
    add(95,box(112,166,44,56,0,48,WD,WD2,WD3)+''.join(L(56,114,164,2+i*15,15+i*15,'#8B623E')+''.join(L(56.1,115+k*4.4,118.6+k*4.4,2+i*15,11+i*15+(k*7%3),(RD,NV2,Y,'#fff',G1,RD3)[(k*5+i)%6]) for k in range(11)) for i in range(3)))
    rug(88,118,44,'#BFD6EA','#DCE9F4')
    table(64,100,52,36,20,WD,items=books(70,106,23,4)+at(100,120,23,f'<path d="M-9 -2 Q-4 -5 0 -2 Q4 -5 9 -2 V3 Q4 0 0 3 Q-4 0 -9 3Z" fill="#fff" stroke="{NV3}" stroke-width="1"/>'))
@room('STEM Books',WOOD,WC,G2)
def _():
    library(); folk(54,116,c=RD,sk=0,girl=True); folk(80,152,c=NV3,sk=1); folk(108,152,c=Y,sk=2,girl=True); folk(130,116,c=G1,sk=0); folk(34,72,c=Y,sk=1,arm='left'); beanbag(150,150,RD3,RD2); folk(150,152,c=NV3,sk=2,z=8,s=.95)
def lab_pc(kind,shirt):
    boardL(26,112,kind,24,78); winL(130,166); posterR(24,62,32,70,'#fff',f'<rect x="5" y="6" width="23" height="15" fill="{NV3}"/><path d="M14 10 l7 3.5 l-7 3.5z" fill="#fff"/><path d="M5 27h22M5 32h14" stroke="{RD}" stroke-width="2"/>'); winR(90,136)
    for j,v in enumerate((58,114)):
        bench_(30,v,120,22,20,'w',items=''.join(monitor(36+i*38,v+8,23,(RD,Y,G1)[(i+j)%3]) for i in range(3)))
        for i in range(3): folk(48+i*38,v+36,c=shirt[(i+j)%len(shirt)],sk=i+j,girl=(i+j)%2==1,z=2)
    folk(20,34,c=RD,sk=1,s=1.18,arm='up'); plant(168,160)
@room('STEM LMS',TILEB,WA,NV3)
def _(): lab_pc('lms',(Y,NV3,RD))
# ================= ENGINEERING =================
@room('Maker Space',CONC,WY,RD)
def _():
    boardL(14,102,'tools',32,72); boardL(120,166,'idea',32,72); shelfR(20,72,'kits',rows=4)
    bench_(16,4,84,22,24,'r',items=printer(24,4,27,Y,2)+at(70,14,27,f'<path d="M-10 0h20v-5h-20z" fill="{NV2}"/><path d="M0 -5v-14h8" stroke="#8C95AB" stroke-width="3" fill="none"/>'))
    # cnc machine
    add(150,sd(146,60,30)+box(118,168,34,72,0,16,'#5B6783',NV2,NV)+box(122,164,38,68,16,18,'#C9CFDB','#AEB7CA','#8C95AB')+box(132,150,44,58,18,23,'#F0DDC2',WD2,WD3)+line([(122,38,18),(122,38,50)],NV2,3)+line([(122,38,50),(164,38,50)],RD,5)+line([(164,38,18),(164,38,50)],NV2,3)+at(143,46,48,f'<rect x="-6" y="-8" width="12" height="16" rx="2" fill="#fff" stroke="{NV2}"/><path d="M0 8v9" stroke="#8C95AB" stroke-width="2.4"/>')+L(72,124,140,5,12,'#7FE0F5'))
    table(44,72,56,34,22,WD,items=box(52,80,78,96,25,28,'#F0DDC2',WD2,WD3)+at(88,90,25,f'<path d="M-8 0 L6 -8" stroke="#8C95AB" stroke-width="3"/><circle cx="7" cy="-9" r="3" fill="{RD}"/>'))
    table(108,116,54,34,22,WD,items=rover_(116,122,25,'y')+openkit(136,126,25,20)); folk(54,120,c=NV3,sk=0); folk(84,120,c=Y,sk=2,girl=True); folk(122,164,c=RD,sk=1); folk(150,164,c=G1,sk=0,girl=True); folk(178-6,92,c=NV2,sk=2)
    add(220,box(24,56,136,160,0,20,WD,WD2,WD3)+''.join(line([(28+i*7,148,20),(28+i*7,144,40+i%3*5)],(WD,'#F0DDC2','#AEB7CA')[i%3],3) for i in range(4)))
@room('Space Lab',('#D5DCEC','#C6D0E4','t'),WN,RD)
def _():
    boardL(20,118,'space',24,78)
    add(-99,''.join(at(0,v,z,f'<circle r="{r}" fill="#fff" opacity=".85"/>') for v,z,r in((20,70,1.2),(36,50,1),(60,76,1.4),(80,58,1),(100,72,1.2),(130,64,1),(150,76,1.4),(162,46,1),(48,30,1),(120,38,1.2)))+at(0,58,56,f'<circle r="11" fill="#F49C8B"/><path d="M-9 -4 q9 5 18 0 M-10 3 q10 5 20 0" stroke="#DE4A32" stroke-width="1.8" fill="none"/>')+at(0,112,54,f'<circle r="8" fill="#8FC1DF"/><path d="M-5 -4 q4 -3 6 1 t-4 5z" fill="{G1}"/>'))
    add(150,box(56,96,56,96,0,8,'#fff',RD,RD2)+rocket_(76,76,8,1.15)); add(190,telescope(146,46))
    # rover on moon patch
    add(230,disc(134,116,34,.5,'#C2C6CF')+disc(134,116,29,.6,'#D3D6DD')+disc(122,120,5,.8,'#B4B9C4')+disc(148,108,4,.8,'#B4B9C4')+rover_(126,106,1,'r','eco-rb')); 
    bench_(24,128,56,24,22,'n',items=monitor(30,136,25)+monitor(54,136,25,RD)); folk(38,166,c=NV3,sk=0,girl=True); folk(66,166,c=Y,sk=2); folk(50,82,c=RD,sk=1); folk(108,82,c=Y,sk=0,girl=True,arm='up'); folk(168,70,c=RD,sk=2); folk(104,150,c='#fff',sk=1); folk(166,140,c=NV2,sk=0,girl=True)
@room('Robotics & AI Lab',TILE,WA,RD)
def _():
    boardL(18,92,'code',26,76); boardL(108,166,'gears',32,74); shelfR(18,70,'kits',rows=4); winR(100,140)
    add(110,sd(60,56,18)+arm_(60,56,0,1.15)); add(118,box(76,98,40,54,0,16,'#5B6783',NV2,NV)+kit(80,42,16,'y',13))
    # humanoid
    add(172,sd(140,42,11)+at(140,42,0,f'<path d="M-6 0v-14M6 0v-14" stroke="{NV2}" stroke-width="5"/><rect x="-11" y="-36" width="22" height="23" rx="5" fill="#fff" stroke="#C6CCDA"/><rect x="-6" y="-31" width="12" height="8" rx="2" fill="{RD}"/><path d="M-12 -32 L-18 -18M12 -32 L19 -42" stroke="#AEB7CA" stroke-width="4.4" stroke-linecap="round"/><rect x="-9" y="-55" width="18" height="16" rx="6" fill="{NV2}"/><circle cx="-4" cy="-47" r="2.2" fill="#7FE0F5"/><circle cx="4" cy="-47" r="2.2" fill="#7FE0F5"/><path d="M0 -55v-6" stroke="{NV2}" stroke-width="2"/><circle cy="-63" r="2.6" fill="{RD}"/>'))
    add(220,box(74,156,86,148,0,4,NV2,NV,NV)+T(77,153,89,145,4.2,'#F6F4F0')+line([(84,138,4.4),(84,98,4.4),(112,98,4.4),(112,130,4.4),(144,130,4.4),(144,96,4.4)],NV,3)+T(138,150,91,97,4.4,RD)); add(245,rover_(98,104,4,'r','eco-ra')); add(258,rover_(122,112,4,'n','eco-rb'))
    table(20,120,38,40,22,'#fff',items=laptop(28,128,25)+laptop(36,142,25)); folk(66,128,c=Y,sk=0,girl=True); folk(66,152,c=NV3,sk=1); folk(110,162,c=RD,sk=2); folk(136,162,c=G1,sk=0,girl=True); folk(168,112,c=Y,sk=1,arm='left'); folk(166,76,c=RD3,sk=2,girl=True)
@room('3D Printing Lab',TILEB,WB,RD)
def _():
    winL(20,56); boardL(76,160,'gears',28,74); shelfR(16,76,'toys'); posterR(96,140,30,70,'#fff',''.join(f'<circle cx="{10+i%2*17}" cy="{10+i//2*18}" r="7" fill="{c}"/><circle cx="{10+i%2*17}" cy="{10+i//2*18}" r="2.4" fill="#fff"/>' for i,c in enumerate((RD,Y,NV3,G1))))
    bench_(40,50,116,26,22,'n',items=printer(46,52,25,RD,0)+printer(84,52,25,Y,1)+printer(122,52,25,NV3,2)); bench_(40,114,116,26,22,'n',items=printer(46,116,25,G1,2)+monitor(82,126,25,RD)+printer(122,116,25,RD,1))
    for i,(u,v) in enumerate(((60,92),(98,94),(136,92),(58,158),(94,158),(140,158))): folk(u,v,c=(Y,NV3,RD,G1,RD,NV3)[i],sk=i,girl=i%2==0)
    add(60,''.join(at(24,120+i*13,0,f'<g transform="translate(0 {-0})"><ellipse cy="-9" rx="6" ry="9" fill="{c}"/><ellipse cy="-9" rx="2" ry="3" fill="#fff"/></g>') for i,c in enumerate((RD,Y,NV3,G1)))); plant(168,16)
@room('Yearlong Curriculum',WOODL,WB,RD)
def _(): classroom('gears',(RD,NV3,G1))
@room('Engineering Books',WOOD,WA,NV3)
def _():
    library(); folk(54,112,c=NV3,sk=1); folk(76,152,c=RD,sk=0,girl=True); folk(106,152,c=G1,sk=2); folk(130,118,c=Y,sk=1,girl=True); folk(150,84,c=RD,sk=0,arm='up'); table(136,134,34,30,18,WD,items=gearT(150,148,21,RD)+books(154,138,21,2))
@room('Engineering LMS',TILE,WC,G2)
def _(): lab_pc('code',(RD,NV3,G1))
# ================= HIGHER =================
@room('Industrial Trainings',CONC,WA,RD,S=280,D=240)
def _():
    winL(20,70,40,72); boardL(92,170,'chart',30,76); boardL(192,262,'gears',34,74)
    for i in range(3): add(-98,R(0,24+i*44,60+i*44,8,70,'#5B6783')+''.join(at(0,34+i*44+k*8,56-j*14,f'<circle r="2.4" fill="{(RD,Y,G1,"#7FE0F5")[(i+j+k)%4]}"/>') for k in range(3) for j in range(2))+R(0,30+i*44,54+i*44,16,28,'#C9CFDB'))
    folk(22,56,c=NV3,sk=0); folk(22,104,c=Y,sk=1,girl=True)
    s=box(70,262,86,118,0,18,'#5B6783',NV2,NV)+T(72,260,89,115,18.4,'#3C4966')
    for i in range(9): s+=line([(80+i*21,89,18.6),(80+i*21,115,18.6)],'#5B6783',1.4)
    for i in range(5): s+=kit(82+i*36,95,18.6,'ryrny'[i] if i!=1 else 'w',17)
    add(272,s); add(150,sd(120,60,20)+arm_(120,60,0,1.3)); add(240,sd(200,60,20)+arm_(200,60,0,1.3))
    for a,b,c,d in((66,160,40,44),(66,266,122,126)): add(-55,''.join(T(a+i*12,a+i*12+7,c,d,.5,Y) for i in range(int((b-a)/12))))
    # vfd / cnc / control desk
    add(330,sd(240,190,26)+box(206,262,160,204,0,44,'#fff',NV3,W3)+R(262,168,196,18,36,GL2)+L(204,212,238,18,36,GL)+L(204,244,256,22,34,NV)+at(250,204,30,f'<circle r="1.8" fill="{RD}"/><circle cy="4" cx="1" r="1.8" fill="{G1}"/>')+box(214,232,170,188,44,50,RD3,RD,RD2))
    bench_(40,166,92,28,24,'n',items=monitor(48,176,27,G1)+box(76,98,172,190,27,30,G1,G2,G2)+''.join(at(80+i*6,182,30,f'<circle cy="-2" r="1.8" fill="{c}"/>') for i,c in enumerate((RD,Y,'#fff')))+laptop(108,176,27))
    for i,(u,v) in enumerate(((54,212),(84,214),(116,212),(152,146),(182,148),(216,144),(160,58))): folk(u,v,c=('#F3B53F',NV3,RD,NV3,Y,RD,NV3)[i],sk=i,girl=i%3==1); helmet(u,v)
    folk(188,206,c=RD,sk=1,s=1.2,arm='up'); helmet(188,206,1.2)
def helmet(u,v,s=1.08): add(u+v+.1,at(u,v,0,f'<path d="M-5.6 -27.5 Q-5.4 -33.6 0 -33.6 Q5.4 -33.6 5.6 -27.5Z M-7 -27.8h14v1.6h-14z" fill="{Y}"/>',s))
@room('Internship & Placement Support in STEM',WOOD,WB,NV3,S=280,D=240)
def _():
    winL(20,64); boardL(86,176,'chart',28,76); boardL(200,260,'white',34,72); shelfR(18,78,'books'); winR(100,146); posterR(166,212,30,72,NV3,f'<circle cx="20" cy="14" r="6" fill="#fff"/><path d="M8 34 q12 -16 24 0z" fill="#fff"/>')
    # interview desk
    mat(60,164,54,128,'#BFD6EA'); table(86,74,56,30,22,WD,items=laptop(92,82,25)+books(118,80,25,2)+at(132,96,25,f'<path d="M-5 0h10l-1 -11h-8z" fill="#fff" stroke="#AEB7CA"/>')); folk(108,66,c=NV2,sk=0,s=1.12); folk(130,66,c=RD,sk=1,girl=True,s=1.12); folk(110,120,c='#fff',sk=2,s=1.12)
    # handshake
    folk(204,82,c=NV2,sk=1,s=1.2); folk(226,68,c=RD,sk=0,girl=True,s=1.2,arm='left'); add(292,at(215,75,18,f'<circle r="2.6" fill="{SK[2]}"/>'))
    # workstations for interns
    for j,u in enumerate((50,118,186)):
        table(u,162,52,28,22,'#fff',items=monitor(u+6,172,25,(RD,G1,Y)[j])+monitor(u+28,172,25,(Y,NV3,RD)[j])); folk(u+16,206,c=(Y,G1,NV3)[j],sk=j,girl=j%2==0,s=1.1,z=2); folk(u+40,206,c=(NV3,RD,Y)[j],sk=j+1,girl=j%2==1,s=1.1,z=2)
    folk(172,150,c=RD3,sk=1,s=1.12); plant(266,14,1.2); plant(16,226,1.2); plant(262,150,1.1)
    add(330,box(234,268,110,132,0,12,RD3,RD,RD2)+box(262,270,108,134,0,26,RD3,RD,RD2)); folk(246,128,c=Y,sk=2,z=4,girl=True)
    for i,u in enumerate((190,)): add(300,at(u,128,0,cap0()))
def cap0(): return ''
# ================= TEACHERS =================
@room('Teachers Capacity Building Program',WOOD,WA,RD,S=320,D=280)
def _():
    boardL(70,196,'chart',22,80); boardL(214,262,'white',34,72); winL(20,54); winL(276,308); shelfR(18,96,'books'); shelfR(110,162,'kits'); winR(182,226); 
    add(-54,T(56,210,8,50,.5,'#C9CFDB')); add(45,box(56,210,8,48,0,5,'#F0DDC2',WD2,WD3)); folk(100,36,c=RD,sk=1,arm='up',s=1.3,z=5); add(180,at(150,32,5,f'<path d="M-9 0 L-7 -24 H9 L11 0Z" fill="{NV2}"/><path d="M-9 -24h20v-3h-20z" fill="{WD}"/>'))
    its=[lambda u,v:openkit(u+8,v+10,25)+laptop(u+44,v+8,25),lambda u,v:rover_(u+10,v+10,25,'r')+gearT(u+44,v+14,25,Y)+laptop(u+50,v+18,25),lambda u,v:laptop(u+8,v+8,25)+books(u+40,v+10,25,3),lambda u,v:printer(u+8,v+5,25,RD,2)+gearT(u+48,v+18,25,NV3),lambda u,v:scope(u+16,v+14,25)+flask(u+32,v+12,25,RD3)+laptop(u+46,v+12,25),lambda u,v:openkit(u+12,v+10,25)+rover_(u+44,v+10,25,'n')]
    k=0
    for v in(92,180):
        for u in(38,128,218):
            table(u,v,68,34,22,'#fff' if k%2 else WD,items=its[k](u,v))
            for q in range(3): folk(u+10+q*24,v+48,c=(NV3,Y,G1,RD3,NV2,'#fff')[(q+k)%6],sk=q+k,girl=(q+k)%2==0,s=1.1,z=2)
            k+=1
    folk(112,156,c=RD,sk=0,girl=True,s=1.2,arm='left'); folk(206,250,c=RD,sk=2,s=1.2); folk(306,120,c=NV3,sk=1,s=1.1)
    plant(306,16,1.2); plant(16,264,1.2); plant(306,264,1.1); add(480,box(24,62,238,262,0,20,WD,WD2,WD3)+at(34,250,20,f'<rect x="-6" y="-14" width="12" height="14" rx="2" fill="{NV2}"/>')+at(50,252,20,f'<path d="M-4 0h8l1 -8h-10z" fill="{RD}"/>'))

SCENES={
 'early':(['Montessori STEM Curriculum','Teacher Capacity Building Programs','Mont Lab Infrastructure'],[1,2],('#F5EAD8','#EADBC2')),
 'school':(['Educational Kits','Workshops','Bootcamps','Self Learning Curriculums'],[2,2],('#EAF0E4','#DCE6D3')),
 'STEM':(['Science Lab','STEM Lab','Composite Skill Labs','Innovation Labs','Yearlong Curriculums','STEM Kits','MY STEM BOX','STEM Books','STEM LMS'],[3,3,3],('#EFEDE8','#E3DFD7')),
 'Engineering':(['Maker Space','Space Lab','Robotics & AI Lab','3D Printing Lab','Yearlong Curriculum','Engineering Books','Engineering LMS'],[2,3,2],('#E6EBF3','#D8DFEB')),
 'higher':(['Industrial Trainings','Internship & Placement Support in STEM'],[2],('#E8EBF1','#DADFE9')),
 'teachers':(['Teachers Capacity Building Program'],[1],('#F3E9DB','#E7D8C3'))}
meta={}
for key,(names,rows,(f1,f2)) in SCENES.items():
    rnd.seed(key); f=ROOMS[names[0]]; S,D=f[4],f[5]
    rw=(S+D)*C; rh=(S+D)/2; px=rw+84; py=rh/2+H+78
    pos=[];n=0;W=max(rows)
    for j,cnt in enumerate(rows):
        for i in range(cnt):
            if len(rows)==1: x,y=(i-(cnt-1)/2)*px,0
            else:
                off=((j%2)*.5-.25 if len(set(rows))==1 else 0)
                x,y=(i-(cnt-1)/2+off)*px,j*py
            pos.append((x,y))
    body='';placed=[]
    # corridor life drawn first: plants, benches, walking people between rooms
    x0=min(p[0] for p in pos)-rw/2; x1=max(p[0] for p in pos)+rw/2; y0=min(p[1] for p in pos)-rh/2-H; y1=max(p[1] for p in pos)+rh/2
    items=[]
    for (nm,(cx,cy)) in zip(names,pos):
        fn,fl,w,tr,S,D=ROOMS[nm]
        # centre of room floor (S/2,D/2) -> (cx,cy)
        a=cx/C; b=cy*2; OU=(a+b)/2-S/2; OV=(b-a)/2-D/2
        O.clear(); fn(); O.sort(key=lambda t:t[0]); inner=''.join(s for _,s in O); O.clear()
        items.append((cy,f'<g class="eco-room" data-room="{names.index(nm)}">{shell(S,D,fl,w[0],w[1],tr)}{inner}</g>'))
        placed.append((round(cx,1),round(cy,1)))
    OU=OV=0
    def free(x,y,m=26): return all(abs(x-cx)/(rw/2+m)+abs(y-cy)/(rh/2+m*.6)>1 and not(abs(x-cx)<rw/2 and cy-rh/2-H-6<y<cy and abs(x-cx)/(rw/2)+abs(y+H-cy)/(rh/2)<1.06) for cx,cy in pos)
    cor=[];tries=0
    while len(cor)<0 and tries<4000:
        tries+=1; x,y=rnd.uniform(x0-10,x1+10),rnd.uniform(y0+40,y1+30)
        if free(x,y) and all(abs(x-a)+abs(y-b)*1.6>74 for a,b in cor): cor.append((x,y))
    for i,(x,y) in enumerate(cor):
        u,v=(x/C+2*y)/2,(2*y-x/C)/2; O.clear(); k=i%5
        if k in(0,3): plant(u,v,1.35)
        elif k==1: folk(u,v,c=rnd.choice((RD,NV3,Y,G1)),sk=i,girl=i%2==0,s=1.12); folk(u+16,v-10,c=rnd.choice((RD,NV3,Y)),sk=i+1,girl=i%4==1,s=1.12)
        elif k==2: add(0,box(u-18,u+18,v-6,v+6,6,10,WD,WD2,WD3)+line([(u-14,v+6,0),(u-14,v+6,6)],NV,2.4)+line([(u+14,v+6,0),(u+14,v+6,6)],NV,2.4))
        else: folk(u,v,c=rnd.choice((RD,NV3,Y,G1)),sk=i,s=1.12)
        O.sort(key=lambda t:t[0]); items.append((y-rh/2-20 if False else y-40,''.join(s for _,s in O))); O.clear()
    items.sort(key=lambda t:t[0])
    pad=24; vb=(x0-pad,y0-54,x1-x0+2*pad,y1-y0+54+34)
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]:.0f} {vb[1]:.0f} {vb[2]:.0f} {vb[3]:.0f}">{"".join(s for _,s in items)}</svg>'
    open(f'{OUT}/inside-{key}.svg','w').write(svg)
    meta[key]={'x':round(vb[0]),'y':round(vb[1]),'w':round(vb[2]),'h':round(vb[3]),'top':round(rh/2+H),'rw':round(rw),'rh':round(rh+H),'rooms':placed}
    print(key,len(svg)//1024,'KB')
# ---------------- the shared indoor floor, in campus coordinates scaled by 1/K ----------------
K=.2
AT={'early':(400,290),'higher':(850,300),'teachers':(420,482),'school':(800,452),'STEM':(668,616),'Engineering':(950,616)}
for k,(x,y) in AT.items(): meta[k]['at']=[x,y]
rnd.seed(9); OU=OV=0
def Z(k): m=meta[k]; x,y=AT[k]; return x/K,y/K,m['w'],m['h']
TINT={'early':'#F9E3B8','higher':'#D3DDF0','teachers':'#F3D9BC','school':'#D5E8CC','STEM':'#F6D5CC','Engineering':'#CBD8F0'}
f=''.join(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{w*.72:.0f}" ry="{h*.74:.0f}" fill="url(#eco-t-{k})"/>' for k in AT for x,y,w,h in (Z(k),))
hx,hy=620/K,430/K
def path(d): return f'<path d="{d}" fill="none" stroke="#fff" stroke-width="58" stroke-linecap="round"/><path d="{d}" fill="none" stroke="{RD}" stroke-width="5" stroke-dasharray="20 20" stroke-linecap="round" opacity=".75"/>'
def to(k,ex,ey,bx,by): x,y,w,h=Z(k); return path(f'M{hx:.0f} {hy:.0f} Q{hx+bx:.0f} {hy+by:.0f} {x+w*ex:.0f} {y+h*ey:.0f}')
f+=to('early',.5,.2,-300,-60)+to('higher',-.5,.1,200,-420)+to('teachers',.46,.0,-260,150)+to('school',-.44,.0,180,60)+to('STEM',-.05,-.5,40,300)
f+=f'<ellipse cx="{hx}" cy="{hy}" rx="250" ry="145" fill="#fff"/><ellipse cx="{hx}" cy="{hy}" rx="225" ry="130" fill="none" stroke="{RD}" stroke-width="4" stroke-dasharray="8 16"/>'
def busy(x,y): return any(abs(x-a)<w/2+30 and abs(y-b)<h/2+30 for a,b,w,h in map(Z,AT)) or (abs(x-hx)/300)**2+(abs(y-hy)/190)**2<1
its=[];tries=0
while len(its)<44 and tries<60000:
    tries+=1; x,y=rnd.triangular(-200,6500,3300),rnd.triangular(300,4100,2200)
    if busy(x,y) or any(abs(x-a)+abs(y-b)*1.6<330 for a,b in its): continue
    its.append((x,y))
its.sort(key=lambda t:t[1]); life=''
for i,(x,y) in enumerate(its):
    u,v=(x/C+2*y)/2,(2*y-x/C)/2; O.clear(); k=rnd.choice((0,4))
    if k==0: plant(u,v,1.7)
    elif k in(1,2): folk(u,v,c=rnd.choice((RD,NV3,Y,G1)),sk=i,girl=i%2==0,s=1.12); folk(u+16,v-10,c=rnd.choice((RD,NV3,Y,'#fff')),sk=i+1,girl=i%4==1,s=1.12)
    elif k==3: add(0,box(u-24,u+24,v-7,v+7,7,11,WD,WD2,WD3)+line([(u-20,v+7,0),(u-20,v+7,7)],NV,2.6)+line([(u+20,v+7,0),(u+20,v+7,7)],NV,2.6)); plant(u-40,v,1.3); folk(u+4,v+2,c=rnd.choice((RD,NV3)),sk=i,z=4)
    elif k==4: add(0,box(u-20,u+20,v-20,v+20,0,12,'#fff',W3,'#CFC7BC')+T(u-16,u+16,v-16,v+16,12.2,'#8A6A52')); add(1,''.join(at(u+a,v+b_,12,f'<path d="M0 0 Q-7 -12 0 -24 Q7 -12 0 0Z" fill="{c}"/><path d="M0 0 Q-14 -7 -16 -17 Q-3 -13 0 0 Q14 -7 16 -17 Q3 -13 0 0Z" fill="{G2}"/>') for a,b_,c in((-8,-8,G1),(8,-6,G2),(-6,8,G1),(8,9,G1))))
    else: folk(u,v,c=rnd.choice((RD,NV3,Y,G1)),sk=i,s=1.12,girl=i%2==0)
    O.sort(key=lambda t:t[0]); life+=''.join(q for _,q in O)
X,Yy,Ww,Hh=-460/K,-200/K,2160/K,1260/K
defs='<defs><pattern id="fl" width="104" height="104" patternUnits="userSpaceOnUse" patternTransform="matrix(.866 .5 -.866 .5 0 0)"><rect width="104" height="104" fill="#F4F0E8"/><path d="M0 0H104M0 0V104" stroke="#E6DFD2" stroke-width="3.4"/></pattern>'+''.join(f'<radialGradient id="eco-t-{k}"><stop offset=".55" stop-color="{c}" stop-opacity=".85"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>' for k,c in TINT.items())+'</defs>'
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{X:.0f} {Yy:.0f} {Ww:.0f} {Hh:.0f}">{defs}<rect x="{X:.0f}" y="{Yy:.0f}" width="{Ww:.0f}" height="{Hh:.0f}" fill="url(#fl)"/>{f}{life}</svg>'
open(f'{OUT}/inside-floor.svg','w').write(svg); print('floor',len(svg)//1024,'KB')
json.dump({'k':K,'zones':meta},open(META,'w'))
