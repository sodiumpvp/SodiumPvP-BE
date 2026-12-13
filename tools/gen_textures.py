"""Generate all SodiumPvP-BE block/item textures (16x16) with PIL."""
from PIL import Image, ImageDraw
import random, os, json
random.seed(42)
RP='SodiumPvP-BE/resource_pack'
def stripes(draw,c1,c2,w=16,h=16,diag=True,sw=4):
    for y in range(h):
        for x in range(w):
            draw.point((x,y), fill=c1 if (((x+y)//sw)%2==0 if diag else (x//sw)%2==0) else c2)
def speckle(d,w,h,n,cols):
    for _ in range(n):
        x,y=random.randrange(w),random.randrange(h); d.ellipse([x,y,x+1,y+1],fill=random.choice(cols))
BT=f'{RP}/textures/blocks'; IT=f'{RP}/textures/items'
os.makedirs(BT,exist_ok=True); os.makedirs(IT,exist_ok=True)
def block(name,fn):
    im=Image.new('RGB',(16,16)); d=ImageDraw.Draw(im); fn(d); im.save(f'{BT}/{name}.png')
R=(200,40,50); Wd=(245,240,230); G=(30,110,55); Br=(150,85,35); Gold=(240,190,60); Ice=(170,220,245)
block('candy_cane_pole', lambda d: stripes(d,R,Wd,diag=False,sw=2))
block('candy_cane_block', lambda d: stripes(d,R,Wd,diag=True,sw=3))
block('market_stall_trim', lambda d: stripes(d,R,Wd,diag=False,sw=2))
block('gingerbread_block', lambda d: (d.rectangle([0,0,15,15],fill=Br), speckle(d,16,16,60,[(120,62,22),(180,115,55),(100,50,18)])))
block('gingerbread_trim', lambda d: (d.rectangle([0,0,15,15],fill=Br), d.rectangle([0,0,15,3],fill=Wd), d.rectangle([0,12,15,15],fill=Wd), speckle(d,16,16,30,[(120,62,22)])))
block('frosted_glass', lambda d: (d.rectangle([0,0,15,15],fill=(205,235,250)), speckle(d,16,16,50,[(255,255,255),(170,215,240)])))
block('ornament_block', lambda d: (d.rectangle([0,0,15,15],fill=(170,25,35)), d.ellipse([4,3,11,10],fill=(230,70,80)), d.point((6,5),fill=(255,220,220)), d.rectangle([7,1,8,3],fill=Gold)))
block('garland_block', lambda d: (d.rectangle([0,0,15,15],fill=(22,80,40)), speckle(d,16,16,70,[(30,110,55),(200,40,50),(240,190,60),(245,240,230)])))
block('wreath_block', lambda d: (d.rectangle([0,0,15,15],fill=(20,70,36)), d.ellipse([3,3,12,12],outline=(30,110,55),width=3), speckle(d,16,16,40,[(200,40,50),(240,190,60)])))
def present(c1,c2):
    def f(d):
        d.rectangle([0,0,15,15],fill=c1); d.rectangle([7,0,8,15],fill=c2); d.rectangle([0,7,15,8],fill=c2)
        d.rectangle([5,0,10,2],outline=c2); 
    return f
block('present_block', present((185,30,45),Gold)); block('present_small', present(G,(180,180,220))); block('present_large', present((40,90,160),Wd))
block('ice_sculpture', lambda d: (d.rectangle([0,0,15,15],fill=Ice), d.line([(3,13),(8,3),(13,13)],fill=(230,248,255),width=2), speckle(d,16,16,40,[(255,255,255),(140,200,235)])))
block('snow_cap', lambda d: (d.rectangle([0,0,15,15],fill=(240,248,252)), d.rectangle([0,10,15,15],fill=Wd), speckle(d,16,16,30,[(210,230,245)])))
block('icicle_block', lambda d: (d.rectangle([0,0,15,4],fill=Ice), [d.line([(x,4),(x,10+((x*7)%5))],fill=Ice,width=2) for x in (2,6,10,14)]))
block('lamppost', lambda d: (d.rectangle([7,4,8,15],fill=(60,50,45)), d.ellipse([5,0,10,5],fill=(255,200,90)), d.rectangle([4,0,11,1],fill=(60,50,45))))
block('holiday_light', lambda d: (d.rectangle([0,0,15,15],fill=(20,60,32)), [d.ellipse([x,6,x+3,10],fill=c) for x,c in [(1,R),(5,Gold),(9,(60,180,255)),(13,R)]]))
# ---- item icons (simple readable pixel glyphs on transparent) ----
def item(name,fn):
    im=Image.new('RGBA',(16,16),(0,0,0,0)); d=ImageDraw.Draw(im); fn(d); im.save(f'{IT}/{name}.png')
def border(d,c=(255,255,255,255)): d.rectangle([0,0,15,15],outline=c)
item('snow_blade', lambda d:(d.line([(3,12),(11,4)],fill=(170,220,245,255),width=3), d.line([(11,4),(13,2)],fill=(220,245,255,255),width=2)))
item('trophy_cup', lambda d:(d.rectangle([4,2,11,9],fill=(240,190,60,255)), d.rectangle([7,9,8,12],fill=(240,190,60,255)), d.rectangle([4,12,11,13],fill=(200,150,40,255))))
item('crossed_swords', lambda d:(d.line([(3,3),(12,12)],fill=(200,210,220,255),width=2), d.line([(12,3),(3,12)],fill=(200,210,220,255),width=2)))
item('rankings_chart', lambda d:(d.rectangle([2,9,4,14],fill=(230,205,120,255)), d.rectangle([6,5,8,14],fill=(240,190,60,255)), d.rectangle([10,2,12,14],fill=(255,215,90,255))))
item('settings_gear', lambda d:(d.ellipse([4,4,11,11],fill=(180,190,200,255)), d.ellipse([6,6,9,9],fill=(40,60,80,255))))
item('kit_book', lambda d:(d.rectangle([3,2,12,14],fill=(185,30,45,255)), d.rectangle([5,2,6,14],fill=(245,240,230,255))))
item('filler_pane', lambda d:(d.rectangle([0,0,15,15],fill=(90,95,105,255)), d.rectangle([2,2,13,13],outline=(200,205,215,255)), d.point((7,7),fill=(255,255,255,255))))
item('forfeit_flag', lambda d:(d.rectangle([3,2,4,14],fill=(120,80,40,255)), d.polygon([(4,2),(13,5),(4,9)],fill=(220,50,60,255))))
item('rematch_arrows', lambda d:(d.arc([2,2,13,13],0,300,fill=(120,220,160,255),width=2), d.polygon([(11,2),(14,6),(9,6)],fill=(120,220,160,255))))
item('spectate_eye', lambda d:(d.ellipse([1,5,14,11],outline=(255,255,255,255),width=2), d.ellipse([6,6,9,9],fill=(120,220,160,255))))
item('queue_leave', lambda d:(d.line([(4,4),(11,11)],fill=(230,70,70,255),width=3), d.line([(11,4),(4,11)],fill=(230,70,70,255),width=3)))
print('textures done')
