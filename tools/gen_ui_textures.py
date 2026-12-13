"""Generate SodiumPvP Christmas UI textures (icons, buttons, panel, logo) into RP."""
import math, os
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(__file__), "..", "resource_pack", "textures", "ui", "sodium")
OUT = os.path.normpath(OUT); os.makedirs(OUT, exist_ok=True)
RED=(178,34,34); GREEN=(22,101,52); GOLD=(212,175,55); WHITE=(248,251,255)
DARK=(30,24,18); ICE=(168,216,255); BROWN=(160,94,40)

def canvas(): 
    im=Image.new("RGBA",(128,128),(0,0,0,0)); return im, ImageDraw.Draw(im)
def save(im,name): im.save(os.path.join(OUT,name)); print("ui:",name)

def outline(d,pts,w=5,color=WHITE):
    d.line(pts,fill=color,width=w,joint="curve")

def snowflake(name):
    im,d=canvas()
    for a in range(0,360,60):
        r=math.radians(a); x,y=64+44*math.cos(r),64+44*math.sin(r)
        outline(d,[(64,64),(x,y)],7,ICE)
        for t in (0.55,0.8):
            bx,by=64+44*t*math.cos(r),64+44*t*math.sin(r)
            for da in (40,-40):
                rr=math.radians(a+da); outline(d,[(bx,by),(bx+16*math.cos(rr),by+16*math.sin(rr))],5,ICE)
    d.ellipse([58,58,70,70],fill=WHITE); save(im,name)

def swords(name):
    im,d=canvas()
    outline(d,[(28,100),(96,32)],10,(220,228,240)); outline(d,[(100,100),(32,32)],10,(220,228,240))
    outline(d,[(24,88),(40,104)],8,GOLD); outline(d,[(104,88),(88,104)],8,GOLD)
    outline(d,[(20,104),(30,114)],8,BROWN); outline(d,[(108,104),(98,114)],8,BROWN)
    save(im,name)

def trophy(name):
    im,d=canvas()
    d.rounded_rectangle([38,22,90,66],10,fill=GOLD,outline=WHITE,width=4)
    d.arc([14,28,42,58],90,270,fill=GOLD,width=7); d.arc([86,28,114,58],270,90,fill=GOLD,width=7)
    d.rectangle([58,66,70,88],fill=GOLD); d.rounded_rectangle([44,88,84,102],4,fill=GOLD,outline=WHITE,width=3)
    d.text((64,34),"S",fill=DARK,anchor="mm"); save(im,name)

def bars(name):
    im,d=canvas()
    for i,(x,h,c) in enumerate([(26,34,RED),(52,58,GREEN),(78,84,GOLD)]):
        d.rounded_rectangle([x,102-h,x+22,102],5,fill=c,outline=WHITE,width=3)
    outline(d,[(18,110),(110,110)],6,WHITE); save(im,name)

def gear(name):
    im,d=canvas()
    for a in range(0,360,45):
        r=math.radians(a); x1,y1=64+30*math.cos(r),64+30*math.sin(r); x2,y2=64+48*math.cos(r),64+48*math.sin(r)
        d.line([(x1,y1),(x2,y2)],fill=(200,210,225),width=13)
    d.ellipse([32,32,96,96],fill=(200,210,225),outline=WHITE,width=4)
    d.ellipse([52,52,76,76],fill=(0,0,0,0)); d.ellipse([52,52,76,76],outline=WHITE,width=4)
    save(im,name)

def book(name):
    im,d=canvas()
    d.rounded_rectangle([30,20,98,108],8,fill=RED,outline=WHITE,width=4)
    d.line([(64,20),(64,108)],fill=WHITE,width=4)
    for y in (42,58,74): d.line([(40,y),(56,y)],fill=WHITE,width=4); d.line([(72,y),(88,y)],fill=WHITE,width=4)
    save(im,name)

def shield(name):
    im,d=canvas()
    d.polygon([(64,14),(102,28),(102,62),(64,114),(26,62),(26,28)],fill=GREEN,outline=WHITE,width=4)
    outline(d,[(64,28),(64,96)],5,GOLD); outline(d,[(42,52),(86,52)],5,GOLD); save(im,name)

def blocks(name):
    im,d=canvas()
    d.rectangle([24,52,62,90],fill=BROWN,outline=WHITE,width=4); d.rectangle([66,52,104,90],fill=ICE,outline=WHITE,width=4)
    d.rectangle([45,16,83,52],fill=RED,outline=WHITE,width=4); save(im,name)

def flag(name):
    im,d=canvas()
    d.line([(38,14),(38,114)],fill=BROWN,width=8)
    d.polygon([(38,20),(104,38),(38,60)],fill=RED,outline=WHITE); save(im,name)

def eye(name):
    im,d=canvas()
    d.ellipse([16,40,112,88],outline=ICE,width=7); d.ellipse([50,48,78,80],fill=ICE); save(im,name)

def megaphone(name):
    im,d=canvas()
    d.polygon([(26,52),(78,24),(78,104),(26,76)],fill=RED,outline=WHITE)
    d.rectangle([20,54,30,74],fill=BROWN); outline(d,[(92,44),(104,64)],6,GOLD); outline(d,[(92,84),(104,64)],6,GOLD); save(im,name)

def crown(name):
    im,d=canvas()
    d.polygon([(24,96),(24,44),(46,68),(64,34),(82,68),(104,44),(104,96)],fill=GOLD,outline=WHITE)
    d.rectangle([24,92,104,106],fill=GOLD,outline=WHITE); save(im,name)

def circular(name,color=ICE):
    im,d=canvas()
    d.arc([26,26,102,102],40,320,fill=color,width=9)
    d.polygon([(88,20),(108,44),(80,50)],fill=color); save(im,name)

def listicon(name):
    im,d=canvas()
    for y in (34,58,82):
        d.ellipse([24,y-6,36,y+6],fill=GOLD); d.line([(46,y),(104,y)],fill=WHITE,width=7)
    save(im,name)

def broom(name):
    im,d=canvas()
    d.line([(88,16),(48,66)],fill=BROWN,width=9)
    d.polygon([(30,64),(66,100),(52,114),(16,84)],fill=GOLD,outline=WHITE); save(im,name)

def pulse(name):
    im,d=canvas()
    outline(d,[(16,64),(44,64),(56,36),(72,92),(82,64),(112,64)],8,GREEN); save(im,name)

def snowcube(name):
    im,d=canvas()
    d.polygon([(64,18),(104,40),(64,62),(24,40)],fill=WHITE)
    d.polygon([(24,40),(64,62),(64,108),(24,84)],fill=ICE)
    d.polygon([(104,40),(64,62),(64,108),(104,84)],fill=(150,195,235)); save(im,name)

def doorleave(name):
    im,d=canvas()
    d.rectangle([30,16,86,112],outline=WHITE,width=6)
    d.ellipse([72,60,80,68],fill=GOLD)
    outline(d,[(96,64),(110,64)],6,RED); save(im,name)

for fn,n in [(snowflake,"icon_unranked.png"),(swords,"icon_ffa.png"),(trophy,"icon_ranked.png"),
 (bars,"icon_rankings.png"),(gear,"icon_settings.png"),(book,"icon_kits.png"),
 (shield,"icon_admin.png"),(blocks,"icon_build.png"),(flag,"icon_forfeit.png"),
 (eye,"icon_spectate.png"),(megaphone,"icon_broadcast.png"),(crown,"icon_tier.png"),
 (listicon,"icon_layout.png"),(broom,"icon_clear.png"),(pulse,"icon_status.png"),
 (snowcube,"icon_freeze.png"),(doorleave,"icon_leave.png")]:
    fn(n)
im,d=canvas(); d.arc([26,26,102,102],40,320,fill=ICE,width=9); d.polygon([(88,20),(108,44),(80,50)],fill=ICE); save(im,"icon_rematch.png")

def candy_border(d,x0,y0,x1,y1,w=8):
    for x in range(x0,x1,16):
        c=RED if ((x//16)%2==0) else WHITE
        d.rectangle([x,y0,x+16,y0+w],fill=c); d.rectangle([x,y1-w,x+16,y1],fill=c)
    for y in range(y0,y1,16):
        c=RED if ((y//16)%2==0) else WHITE
        d.rectangle([x0,y,x0+w,y+16],fill=c); d.rectangle([x1-w,y,x1,y+16],fill=c)

def button(name,base,top):
    im=Image.new("RGBA",(362,64),(0,0,0,0)); d=ImageDraw.Draw(im)
    for i in range(64):
        t=i/63; col=tuple(int(base[j]+(top[j]-base[j])*t) for j in range(3))
        d.line([(0,i),(362,i)],fill=col)
    d.rectangle([0,0,361,63],outline=WHITE,width=3)
    for x in range(0,362,32):  # snow cap dashes
        d.rectangle([x,2,x+16,8],fill=WHITE)
    for x in range(0,362,28):  # candy stripe bottom
        d.rectangle([x,56,x+14,62],fill=RED if (x//28)%2==0 else WHITE)
    save(im,name)

button("button_default.png",(150,28,28),(198,48,48))
button("button_pressed.png",(110,20,20),(150,34,34))
button("button_hover.png",(178,44,44),(220,70,70))

# snowy Christmas panel background 512x384
im=Image.new("RGBA",(512,384),(12,52,32,255)); d=ImageDraw.Draw(im)
for i in range(384):
    t=i/383; col=(int(12+18*t),int(52+60*t),int(32+30*t)); d.line([(0,i),(512,i)],fill=col)
for x in range(0,512,22): d.ellipse([x,4,x+10,12],fill=WHITE)  # snow top
candy_border(d,4,18,508,380,10)
import random; random.seed(7)
for _ in range(90):
    x,y=random.randint(16,496),random.randint(16,368); r=random.randint(2,5)
    d.ellipse([x-r,y-r,x+r,y+r],fill=(255,255,255,180))
save(im,"panel_christmas.png")

# gingerbread logo from approved mockup (docs logo7), cropped centre, snow bg kept as square texture
logo=Image.open(os.path.normpath(os.path.join(os.path.dirname(__file__),"..","docs","scoreboard-gingerbread-logo7.png"))).convert("RGBA")
w,h=logo.size; s=min(w,h); logo=logo.crop(((w-s)//2,(h-s)//2,(w+s)//2,(h+s)//2)).resize((512,512))
logo.save(os.path.join(OUT,"logo_gingerbread.png")); print("ui: logo_gingerbread.png", logo.size)
print("DONE", len(os.listdir(OUT)))
