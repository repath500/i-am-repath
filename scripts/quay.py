"""Draw the layers of the Waterford riverside with Pillow."""
from PIL import Image,ImageDraw
from random import randint as r,choice as pick,seed
from math import sin
seed(28)
W,H=640,360
def start(w=W,h=H):
 global im,d
 im=Image.new('RGBA',(w,h))
 d=ImageDraw.Draw(im)
def save(name): im.save('scenery/quay/'+name+'.png')
def rect(x,y,w,h,c): d.rectangle((x,y,x+w-1,y+h-1),'#'+c)
def oval(x,y,a,b,c): d.ellipse((x-a,y-b,x+a,y+b),'#'+c)
def poly(p,c): d.polygon(p,'#'+c)
def line(p,c): d.line(p,'#'+c)
def fade(a,b,y,h):
 for i in range(h):
  c=''.join('%02x'%round(int(a[j:j+2],16)*(1-i/h)+int(b[j:j+2],16)*i/h) for j in (0,2,4))
  rect(0,y+i,W,1,c)
start()
fade('80c5ff','c8edff',0,160)
fade('c8edff','fff1cd',160,108)
fade('87c7dc','3f8bb9',268,92)
save('sky')
start()
def cloud(x,y,s):
 lumps=[]
 for i in range(32):
  u=r(-s,s)
  a=r(4,13)+int((s-abs(u))*.17)
  lumps.append((x+u,y-int((s-abs(u))*.25)-r(0,8),a))
 for k,c in enumerate(['fffef2','fff5de','ffdec8','e8d8dc']):
  for u,v,a in lumps:
   oval(u,v+k*6,a,a,c)
  rect(x-s-16,y+2*k,2*s+32,28,'00000000')
 for i in range(21):
  rect(x+r(-s-22,s),y+r(-5,5),r(2,25),r(1,2),pick(['fff3dd','ffffff','ffdfc8']))
for t in [(13,132,52),(95,143,21),(622,102,53),(522,123,17),(39,203,87),(604,193,78),(473,213,30),(203,221,24),(324,249,61)]:cloud(*t)
save('clouds')
start()
for i,c in enumerate(['b2c4cd','909fb9','608da6','427e89']):
 h=0
 for x in range(W):
  h=max(-6,min(6,h+r(-1,1)*.52))
  y=int(235+i*8+9*sin(x/48+i)+4*sin(x/14+i)+h+10*sin(x/215))
  rect(x,y,1,max(1,269-y),c)
  if i>1 and r(0,4)==1: rect(x,y-r(0,4),2,7,c)
for x in range(0,W,4):
 y=r(256,264)
 rect(x,y,4,268-y,pick(['8198ac','94a8b6','a7b6be']))
 rect(x,y,4,2,'768ba3')
 for b in range(y+3,268,3):rect(x+1,b,1,1,'ffe9c3')
def house(x,w,h):
 y=266-h
 wall,shade=pick([('fff0bd','d89b78'),('e77d55','a55254'),('f4b451','cc7858'),('89ced2','4889a0'),('faf3de','bdadb1'),('efa69a','c96e63')])
 roof=pick(['384563','455979','924353','434265'])
 rect(x,y,w,h,wall)
 rect(x+w-4,y,4,h,shade)
 rect(x+2,y-8,3,7,roof)
 rect(x+2,y-8,2,6,'d77650')
 poly([(x-1,y),(x+3,y-5),(x+w-3,y-5),(x+w,y)],roof)
 rect(x,y,w,2,'56516a')
 rect(x+3,y-5,w-5,1,'bd7771')
 for a in range(x+2,x+w-3,5):
  for b in range(y+4,262,7):
   rect(a,b,3,5,shade)
   rect(a,b,2,4,'354562')
   rect(a,b+1,1,2,pick(['ffdc88','86a7bc']))
   rect(a-1,b+4,4,1,'fff1ca')
 rect(x,259,w,7,roof)
 rect(x+1,260,w-2,1,'ffe59a')
 for a in range(x+2,x+w-2,4):rect(a,262,2,3,pick(['ffac52','395470','ffd783']))
for l,end in [(0,273),(380,W)]:
 x=l
 while x<end:
  w=r(12,21)
  house(x,w,r(15,29)+int(abs(320-x)/24))
  x+=w
 rect(l,266,x-l,5,'384464')
 rect(l,266,x-l,1,'ffe5b6')
 for a in range(l,x,11):rect(a,265,2,6,'596079')
# cathedral
for x,y,w,h in [(135,221,49,44),(163,197,17,68),(165,183,13,16)]:
 rect(x,y,w,h,'ac7762')
 rect(x,y,w-6,h,'f6cf91')
 rect(x-1,y,w+2,2,'514362')
 rect(x,y+3,w,1,'fff2b6')
 for a in range(x+2,x+w-1,5): rect(a,y+6,2,7,'4b455b')
poly([(164,183),(171,153),(179,183)],'314362')
poly([(164,183),(171,153),(169,182)],'6382a0')
rect(171,148,1,9,'464261')
rect(169,150,5,1,'464261')
oval(170,207,5,5,'664258')
oval(170,207,4,4,'fff0b3')
line([(170,204),(170,207),(173,208)],'413e55')
for x in range(136,181,7):rect(x,240,4,14,'534157')
# round tower
rect(500,218,30,48,'81626b')
rect(501,218,21,48,'bf9074')
rect(503,218,9,47,'deb07d')
for _ in range(90):rect(r(501,526),r(218,264),3,1,pick(['9d7367','d29a71']))
for x in [504,513,523]:rect(x,231,3,8,'493f54')
poly([(496,220),(514,195),(534,220)],'3d4764')
poly([(498,218),(514,195),(510,218)],'697895')
rect(514,189,1,8,'333953')
rect(515,189,7,4,'f34a28')
# reflections
top=im.copy()
for y in range(271,338):
 for _ in range(112):
  x=r(0,639)
  c=top.getpixel((x,270-int((y-271)*.71)))
  if c[3]:d.rectangle((x,y,x+r(1,11),y),c[:3]+(r(65,147),))
for _ in range(730):
 x,y=r(0,W),r(272,335)
 rect(x,y,r(2,14),1,pick(['d6fbffaa','fdffe688','3389b966','9de5ff88']))
save('town')
# boats
start()
for x,y,s in [(424,289,32),(225,282,19),(105,288,26),(570,281,21)]:
 rect(x,y-s,1,s,'485368')
 poly([(x-2,y-s+3),(x-s//2,y-3),(x-2,y-3)],'fff7d9')
 poly([(x+2,y-s+8),(x+s//3,y-3),(x+2,y-3)],'ffd398')
 poly([(x-s//2-2,y),(x+s//2,y),(x+s//2-5,y+4),(x-s//2+2,y+4)],'253553')
 rect(x-s//2,y,s,1,'eb7940')
 rect(x-s//2,y+5,s,1,'ffffff')
save('boats')
start()
def grass(x):return int(315+6*sin(x/55)+5*sin(x/20)-abs(x-320)*.081)
for x in range(W):
 y=grass(x)
 rect(x,y,1,360-y,'163841')
 for dy,c in [(26,'205349'),(14,'348057'),(7,'86b744'),(2,'d6dc50')]:
  rect(x,y-r(0,5),1,dy+r(1,6),c)
for _ in range(5200):
 x=r(0,639);y=r(grass(x),359)
 line([(x,y),(x+r(-3,3),y-r(1,4))],pick(['153743','27614b','508f40','0e303b']))
for _ in range(160):
 x=r(0,639)
 if abs(x-320)<44:continue
 y=r(grass(x)-6,350)
 line([(x,y+8),(x+2,y+4),(x,y)],'83ac43')
 c=pick(['ffd047','fff8d0','ff8152','f7a444'])
 rect(x-2,y,5,2,c);rect(x-1,y-1,3,4,c);rect(x,y,2,2,'fa932d')
save('grass')
# Ray and a tuxedo cat, looking over the quay
start(68,56)
ink='121b31'
oval(34,52,32,3,'102d38')
oval(27,48,20,5,ink)
oval(27,49,17,3,'293652')
poly([(10,46),(13,32),(20,26),(34,26),(41,31),(45,47),(39,50),(15,50)],ink)
poly([(12,45),(15,32),(21,27),(34,27),(40,32),(43,46),(37,46),(18,48)],'bf3d21')
poly([(13,42),(16,32),(21,28),(34,28),(39,32),(40,41),(35,40),(35,45),(19,46),(20,36),(17,42)],'ff641e')
line([(13,42),(16,32),(21,28),(34,28),(39,32),(42,42)],'ffbb4b')
line([(18,44),(20,35),(22,38)],'bc3925')
line([(36,44),(35,36),(39,43)],'bc3925')
oval(27,28,12,6,'ab3523')
oval(27,27,12,5,'ff9434')
oval(27,28,9,3,'e74b19')
rect(23,21,9,6,'ad5231')
for x in [15,36]:rect(x,16,4,6,'f39354')
oval(27,15,11,10,ink)
for x,y,a in [(17,12,4),(22,8,5),(29,7,5),(36,11,4),(33,8,4),(25,12,7)]:
 oval(x,y,a,a,ink)
poly([(17,13),(13,7),(20,9),(21,2),(27,6),(34,1),(33,10),(41,7),(38,15)],ink)
line([(16,11),(21,9),(21,7),(25,8),(29,5),(33,5)],'35405a')
rect(16,14,2,5,'392c38')
rect(36,14,2,5,'392c38')
for x in (47,55):poly([(x,39),(x,31),(x+5,37)],ink)
oval(53,38,7,5,ink);oval(53,46,6,6,ink)
rect(46,37,1,3,'ffb95b');rect(47,32,1,5,'ffb95b')
rect(49,42,9,1,'ff6543')
save('ray')
start(32,32)
oval(16,16,14,14,ink)
rect(4,12,24,12,ink);rect(8,22,16,8,ink)
rect(7,12,18,11,'c56836');rect(10,21,12,7,'c56836')
rect(8,11,15,12,'f59952');rect(10,21,11,6,'f59952')
rect(4,16,3,5,'ed8548');rect(25,16,3,5,'ed8548')
for x in [10,20]:rect(x,16,2,4,ink)
rect(13,22,6,2,ink)
for x,y,a in [(6,10,5),(11,6,5),(18,5,5),(23,8,5),(26,12,3),(15,10,3)]:oval(x,y,a,a,ink)
rect(5,7,5,2,'45506a');rect(9,5,5,2,'45506a')
save('face')
start(24,24)
oval(10,10,9,9,ink)
oval(10,10,7,7,'66bef6')
oval(10,10,5,5,'b5eeff')
line([(6,10),(6,8),(9,5),(11,5)],'ffffff')
for i in range(16,22):rect(i-1,i-1,4,4,ink)
for i in range(17,22):rect(i,i,2,2,'eb6338')
save('lens')
start(24,24)
rect(1,4,22,17,ink)
rect(3,6,18,13,'ffb345')
poly([(3,6),(20,6),(12,14)],'fff7dc')
for y in [6,7]:line([(3,y),(12,y+8),(20,y)],ink)
save('envelope')
start(24,24)
for i,c in [(0,ink),(2,'9ad8ff')]:
 poly([(8+i,2+i),(15-i,2+i),(15-i,10),(22-i,19),(21-i,22-i),(2+i,22-i),(1+i,19),(8+i,10)],c)
poly([(8,13),(15,13),(20,19),(19,20),(4,20),(3,19)],'5cbc64')
rect(6,1,12,3,ink)
rect(9,15,2,2,'fffdd7')
rect(13,17,2,2,'fffdd7')
save('lab')
start(24,24)
poly([(2,13),(10,6),(18,1),(23,1),(22,9),(12,22),(11,17),(5,13)],ink)
poly([(7,12),(15,5),(20,4),(20,8),(12,16)],'ff6731')
oval(16,8,3,3,ink);oval(16,8,2,2,'88dcff')
poly([(2,22),(5,14),(10,18)],'ff9400')
rect(5,17,2,2,'ffdb5b')
save('rocket')

# Community football under the lights
start(320,180)
fade('142044','e78d70',0,107)
for i in range(75):rect(r(0,319),r(0,64),1,1,'fce7bc')
oval(239,46,16,16,'ffda9d')
cloud(283,55,24)
town=Image.open('scenery/quay/town.png')
im.alpha_composite(town.crop((0,135,640,270)).resize((320,68),Image.Resampling.NEAREST),(0,36))
rect(0,103,320,77,'175147')
for j in range(8):
 x=j*44
 poly([(116+(x-116)*.6,107),(116+(x-72)*.6,107),(x+40,180),(x-28,180)],pick(['36855a','277052']))
for x in [32,288]:
 rect(x,29,3,78,ink)
 rect(x-12,21,28,12,ink)
 for j in range(5):
  for k in range(2):rect(x-10+5*j,23+5*k,4,3,'fff9d6')
for x in range(0,320,4):
 y=r(99,106)
 rect(x,y,4,109-y,pick(['333959','bc5739','fed264','2b3a5a']))
line([(12,176),(81,112),(239,112),(308,176)],'c7efd3')
line([(160,112),(160,179)],'c7efd3')
d.ellipse((118,127,202,154),outline='#c7efd3')
for i,(x,y) in enumerate([(75,150),(129,140),(233,158),(196,129),(174,144),(117,167)]):
 rect(x-2,y-13,6,6,'ae6343')
 rect(x-3,y-15,7,4,ink)
 rect(x-4,y-8,10,9,'ff6629' if i%2 else 'd8ecff')
 rect(x-4,y,10,4,ink)
 rect(x-3,y+4,2,4,'fffce1')
 rect(x+3,y+4,2,4,'fffce1')
 rect(x-4,y+8,4,2,ink);rect(x+3,y+8,4,2,ink)
oval(145,151,5,5,ink);oval(145,150,4,4,'fffbe3')
rect(144,149,3,3,ink)
save('pitch')
