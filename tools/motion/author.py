from pathlib import Path
import json, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image,ImageDraw
from scipy.interpolate import PchipInterpolator

D=Path(__file__).resolve().parent
APP=D.parent.parent
MOTION=APP/'assets/motion'
RAW=json.loads((D/'poses.json').read_text())
ALREADY={'jack','pushup','squat','squatjump','inclinepush','kneepush','benchdip','wallsit','crunch','reversecrunch','legraise','bridge','pausebridge','donkey','singlebridge','plank'}
PROPS=['','chair','step','wallLeft','wallRight','highRight','leftStep','dipSeat','bulgarianSeat','thrustSeat','feetHold','table','wallBack','mat']
CUES={'wraise','pausew','isow','yraise','heeltap','frogpump','diamond','archer'}
SH={'wraise','pausew','isow','yraise'}
SIDES={'sideplank','sideplankknee','sideplankreach'}
FLOOR={'burpee','burpeenj','climber','climberx','kneepush','declinepush','pike','marchbridge','deadbug','bicycle','vup','hollowrock','hollowhold','birddog','hipthrust','nordic','superman','swimmer','tablerow','tablerowstraight','kneeplank','plankalt','rkcplank','inclineplank'}|SIDES
FACE_MINUS={'wallangel','marchbridge','deadbug','bicycle','vup','hollowrock','hollowhold','hipthrust','chairsquat','pistolbox'}
GROUND=127.
def arr(s):return np.array(s,dtype=float).reshape(11,2)
def pose_str(s):return arr(list(map(float,s.split())))
def correct(id,p):
 # Each fixed touch remains at the support through the whole repetition.
 p=p.copy()
 if id=='wallpush':
  p[4]=[190,51];p[6]=[190,59]
 if id=='climberx':
  pass
 if id=='hipthrust':
  p[1]=[119,80];p[0,0]=101; p[8]=[195,124];p[10]=[187,126]
 if id in {'bulgarian','declinepush'}:
  p[10,1]=98 if id=='bulgarian' else 88
 if id=='tablerow' or id=='tablerowstraight':
  p[4]=[152,58];p[6]=[143,59]
 if id=='inclineplank':
  p[4]=[185,78];p[6]=[177,79]
 if id in {'climber','climberx'}:
  p[4]=[158,125];p[6]=[147,126]
 if id=='wallangel':
  p[[7,8,9,10],0]=[122,121,138,139]
 if id in {'pike','declinepush'}:
  p[4,1]=125;p[6,1]=126
 return p
def custom(id, seq):
 # Mirror the pose, not the limb identity. Every shoulder and hip stays
 # linked to the corresponding elbow, wrist, knee and ankle.
 mirror_keys={'march':[3],'stepjack':[3],'shadowbox':[3],'skater':[2],'cossack':[3]}
 for i in mirror_keys.get(id,[]):seq[i,3:]=seq[i,[5,6,3,4,9,10,7,8]]
 if id=='bicycle':
  for i in (0,2,4):seq[i,3:7]=[[111,102],[82,100],[107,117],[81,104]]
 if id=='highknees':
  a=pose_str('137 20 130 40 125 74 121 58 117 75 148 53 156 49 147 71 137 94 113 100 101 120')
  b=pose_str('137 20 130 40 125 74 148 53 156 49 121 58 117 75 113 100 101 120 147 71 137 94')
  c=pose_str('136 18 130 38 124 73 119 55 128 64 143 56 138 62 128 93 124 122 121 91 115 124')
  return np.array([c,a,c,b,c])
 if id=='revlunge':
  origin=seq[0].copy();origin[7:]=[[135,102],[145,126],[127,102],[136,127]]
  for i in range(1,len(seq)-1):seq[i,8]=[145,126]
  seq[0]=seq[-1]=origin
 if id in {'burpee','burpeenj'}:
  st=pose_str('124 26 124 44 123 78 123 64 125 81 119 63 121 84 127 104 130 125 119 105 122 127')
  cu=pose_str('143 68 130 81 107 96 144 100 156 125 134 103 146 126 142 101 132 125 129 104 121 127')
  pl=pose_str('169 69 152 84 109 103 156 104 156 125 147 105 146 126 81 114 54 126 82 117 58 127')
  j=pose_str('128 16 126 35 124 69 125 17 130 4 119 17 122 5 128 94 130 117 121 95 123 119')
  seq=np.array([st,cu,pl,pl,cu,st,j,st]) if id=='burpee' else np.array([st,cu,pl,pl,cu,st,st,st])
 if id=='nordic':
  # Rotate the thigh and trunk together around the planted knees.
  st=seq[0].copy()
  down=st.copy()
  o=np.array([114.,124.]);theta=1.10;rot=np.array([[np.cos(theta),-np.sin(theta)],[np.sin(theta),np.cos(theta)]])
  down[:7]=(st[:7]-o)@rot.T+o
  down[3:7]=[[179,113],[195,125],[169,113],[184,127]]
  seq=np.array([st,st,down,down,st])
 if id=='marchbridge':
  seq[0]=seq[-1]=seq[2]=seq[0].copy()
  seq[[0,2,4],2]=[129,123]
 if id=='stepup':
  # Lead foot stays on the step while the other leg follows it.
  seq[1:5,8]=[161,93]
  seq[2:4,10]=[178,94]
  seq[2:4,9]=[169,72]
  seq[2:4,2,0]=161
 return np.array([correct(id,p) for p in seq])
def projected(id,p,view):
 if id in CUES:
  # True horizontal body geometry for the variants drawn from overhead.
  # Each table entry is x/lateral, longitudinal distance, and height above the mat.
  if id in SH:
   l=np.array([p[0,1]-32,30,66,p[3,1]-30,p[4,1]-30,p[5,1]-30,p[6,1]-30,84,108,84,108])
   lift=float(np.clip((62-p[1,1])/8,0,1))
   z=np.array([7+lift*5,7.8+lift*4,7.5,4+lift*8,3.0+lift*10,4+lift*8,3.0+lift*10,4,3,4,3])
   xx=p[:,0]-130
  elif id=='heeltap':
   tilt=(130.-p[0,0])/12
   xx=np.array([-11*tilt,-8*tilt,0,-21,-21+8*max(tilt,0),21,21-8*max(-tilt,0),-15,-17,15,17])
   l=np.array([14,28,64,43,58+44*max(tilt,0),43,58+44*max(-tilt,0),83,103,83,103])
   z=np.array([16,13,7,10,7,10,7,22,3,22,3])
  elif id=='frogpump':
   lift=float(np.clip((87-p[2,1])/17,0,1))
   xx=np.array([0,0,0,-18,-25,18,25,-25,-2.7,25,2.7])
   l=np.array([13,30,65,47,67,47,67,89,101,89,101])
   z=np.array([7,7.5,8+17*lift,4,3,4,3,14+4*lift,3.4,14+4*lift,3.4])
  else:
   side=float(np.clip((130-p[1,0])/25,-1,1))
   low=float(np.clip((p[1,1]-42)/18,0,1))
   xx=p[:,0]-130
   if id=='diamond':
    xx[4],xx[6]=-2.8,2.8
    xx[3],xx[5]=-13-3.3*low,13+3.3*low
   else:
    xx[4],xx[6]=-46,46
    xx[3],xx[5]=-26+11*max(side,0),26-11*max(-side,0)
   l=np.array([10,26,64,28,19,28,19,85,110,85,110])
   z=np.array([31-17*low,27-17*low,20-8*low,15-5*low,3,15-5*low,3,10,3,10,3])
  # Camera sees along the body diagonally, through a moderate elevation.
  ang=-.94
  co,si=np.cos(ang),np.sin(ang)
  x=130+xx*co+(l-60)*si
  w=-(xx*si)+(l-60)*co
  y=108+w*.44-z*.90
  zc=w*.90+z*.44
  q=np.array([x,y,zc]).T
  if id in SH: sa=-8; ha=-6
  elif id in {'heeltap','frogpump'}:sa=-10;ha=-7
  else:sa=-10;ha=-7
  axis=np.array([co,-si*.44,-si*.90])
  return np.concatenate([q,[q[1]+axis*sa,q[1]-axis*sa,q[2]+axis*ha,q[2]-axis*ha]])
 front=view=='front'
 if front:
  axis=np.array([-1,0,.43 if id!='wallangel' else .16])
  z=np.array([1,0,0,4,4,0,0,5,5,-3,-3.],dtype=float)
  q=np.column_stack([p,z])
  delta_s=11.;delta_h=7.7
  if id=='shadowbox':
   z[4]+=max(0,110-p[4,0])*.32
   z[6]+=max(0,p[6,0]-150)*.32
   q[:,2]=z
 else:
  axis=np.array([.32,-.20,1.])
  if id in SIDES:
   axis=np.array([.06,.64,.77])
  z=np.array([.3,0,0,9,10,-9,-10,8,9,-8,-9])
  y=p[:,1]+np.array([0,0,0,1,-1,-1,-1,1,-1,-1,-2])
  q=np.column_stack([p[:,0],y,z])
  delta_s=9.;delta_h=8
  if id in SIDES:
   # Bottom shoulder and supporting forearm stay nearer the ground;
   # the free arm belongs to the elevated side.
   q[3:5,2]=7;q[5:7,2]=-7
   q[7:9,2]=6;q[9:11,2]=-6
  if id=='climberx':
   q[7,2]=np.interp(q[7,0],[80,148],[8,-3])
   q[9,2]=np.interp(q[9,0],[80,148],[-8,3])
 return np.concatenate([q,[q[1]+axis*delta_s,q[1]-axis*delta_s,q[2]+axis*delta_h,q[2]-axis*delta_h]])
def sampled(id,v):
 seq=custom(id,np.asarray(v['frames'],dtype=float).reshape(-1,11,2))
 duration=v['seconds']
 times=np.linspace(0,duration,num=len(seq))
 if id in {'pausew','isow'}:
  duration=4.7 if id=='pausew' else 5.7
  rest=2 if id=='pausew' else 3
  times=np.concatenate([[0,(duration-rest)/2],np.linspace((duration-rest)/2,(duration+rest)/2,len(seq)-1)[1:-1],[duration]])
 if id in {'burpee','burpeenj'}:times=np.array([0,.58,1.23,1.49,2.06,2.61,3.02,3.65])
 if id=='stepup':times=np.array([0,.52,1.23,1.54,2.31,3.2])
 if id=='plankalt':times=np.array([0,.46,1.03,1.68,2.14,2.76,3.7])
 # Extend with neighboring poses: cubic curves see the actual cyclic neighbors.
 q=np.concatenate([seq[-2:-1],seq,seq[1:2]])
 t=np.concatenate([[times[-2]-duration],times,[duration+times[1]]])
 count=round(duration*30)
 frame=np.linspace(0,duration,count,endpoint=False)
 points=PchipInterpolator(t,q,axis=0)(frame)
 world=np.array([projected(id,p,v['view']) for p in points])
 pose=min(count-1,int((times[1]+(times[-2]-times[1])*.48)*count/duration)) if v['hold'] else (count//3 if id in {'burpee','burpeenj','stepup','skater'} else count//4)
 return world,pose,round(duration*1000)
def render(id,work):
 v=RAW[id]; W,still,duration=sampled(id,v)
 if work=='preview':
  indices=list(np.linspace(0,len(W)-1,7).astype(int))
 else:indices=list(range(len(W)))
 prop=v['prop']
 mode=2 if id in CUES else (1 if v['view']=='front' else (3 if id in FLOOR else 0))
 if id in {'wallangel','stepjack','march','shadowbox','skater','cossack','sumo'}:mode=1
 A=W[:,:11,:2]; l,t=A.min(axis=(0,1))-[13,11];r,b=A.max(axis=(0,1))+[13,11]
 if prop:
  bounds={'chair':(66,61,132,127),'step':(143,95,198,127),'wallRight':(190,23,202,127),'highRight':(172,78,226,127),'leftStep':(19,86,61,127),'bulgarianSeat':(39,97,91,127),'thrustSeat':(48,82,121,127),'feetHold':(41,112,81,127),'table':(65,54,174,127),'wallBack':(82,12,177,129)}.get(prop)
  if bounds:
   ll,tt,rr,bb=bounds;l=min(l,ll);t=min(t,tt);r=max(r,rr);b=max(b,bb)
 scale=min(2.75,263./max(r-l,b-t))
 Cx=(l+r)/2; Cy=(t+b)/2 + (4 if b-t<85 else 0)
 floor=124 if id in CUES else 129
 hdr=f'{len(indices)} {13 if id in CUES else PROPS.index(prop)} {mode} {-1 if id in FACE_MINUS else 1} {floor} {scale} {Cx} {Cy}'
 txt=hdr+'\n'+'\n'.join(' '.join(f'{f:.4f}' for f in W[j].ravel()) for j in indices)
 raw=subprocess.run([D/'render'],input=txt.encode(),stdout=subprocess.PIPE,check=True).stdout
 assert len(raw)==288*288*3*len(indices)
 data=np.frombuffer(raw,dtype=np.uint8).reshape((-1,288,288,3))
 ims=[Image.fromarray(im).convert('RGB') for im in data]
 if work=='preview':
  im=Image.new('RGB',(7*116,132),'#11161b');p=ImageDraw.Draw(im)
  for i,k in enumerate(ims):im.paste(k.resize((116,116),Image.Resampling.LANCZOS),(i*116,16))
  p.text((4,2),id,fill='white')
  im.save(D/f'preview-{id}.jpg',quality=88);return
 n=len(ims)
 ticks=[round((i+1)*duration/n)-round(i*duration/n) for i in range(n)]
 anim=MOTION/(id+'.webp')
 ims[0].save(anim,save_all=True,append_images=ims[1:],duration=ticks,loop=0,quality=73,method=4)
 ims[still].save(MOTION/(id+'-still.webp'),quality=82,method=4)
 print(id, n,anim.stat().st_size,flush=True)
if __name__=='__main__':
 work=sys.argv[1]
 ids=[n for n in RAW if n not in ALREADY] if len(sys.argv)==2 else sys.argv[2:]
 with ProcessPoolExecutor(max_workers=min(6,len(ids))) as pool:list(pool.map(render,ids,[work]*len(ids)))
