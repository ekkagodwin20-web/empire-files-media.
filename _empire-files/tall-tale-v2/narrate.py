# line-by-line delivery: a warm + bright voice blend, own pace and pause for every line
import json, os, sys, numpy as np
from pathlib import Path
from scipy.io import wavfile
sys.path.insert(0,os.environ['SKILL']+'/scripts')   # SKILL = the faceless-shorts folder
from voice import KDIR, trim
from kokoro_onnx import Kokoro
k=Kokoro(str(KDIR/'kokoro-v1.0.onnx'),str(KDIR/'voices-v1.0.bin')); SR=24000
S=json.load(open('script.json')); v=sum(w*k.get_voice_style(n) for n,w in S.get('voice_blend',{'af_heart':.7,'af_bella':.3}).items()); out=[np.zeros(int(.06*SR))]; t=.06; L=[]
for i,l in enumerate(S['lines']):
    x=trim(np.asarray(k.create(l['text'],voice=v,speed=l['speed'],lang='en-us')[0],dtype=float)); x*=0.09/np.sqrt((x**2).mean())
    L.append(dict(i=i,text=l['text'],start=round(t,3),end=round(t+len(x)/SR,3))); g=np.zeros(int(l['gap']*SR)); out+=[x,g]; t+=(len(x)+len(g))/SR
y=np.concatenate(out); y=y/np.abs(y).max()*.9; Path('data').mkdir(exist_ok=True)
wavfile.write('data/narration.wav',SR,(y*32767).astype(np.int16)); json.dump(dict(duration=round(len(y)/SR,3),lines=L),open('data/lines.json','w'),indent=1)
for l in L: print(l)
print(len(y)/SR)
