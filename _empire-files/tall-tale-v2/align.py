import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from pocketsphinx import Decoder
P = Path('.')
S = json.loads((P / 'script.json').read_text()); L = json.loads((P / 'data/lines.json').read_text())['lines']
SR, PAD = 16000, 0.12
raw = subprocess.run(['ffmpeg','-v','error','-i',str(P/'data/narration.wav'),'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True,check=True).stdout
pcm = np.frombuffer(raw, dtype=np.int16); norm = lambda w: re.sub(r'[^a-z0-9]+','',w.lower()); words=[]
SAY=S.get('say',{})
for i, ln in enumerate(S['lines']):
    toks=[w for w in ln['text'].split() if norm(w)]; parts, owner = [], []
    for k, w in enumerate(toks):
        for p in SAY.get(norm(w),[norm(w)]): parts.append(p); owner.append(k)
    lo=max(0.0,L[i]['start']-PAD); hi=L[i]['end']+PAD
    d=Decoder(samprate=SR, loglevel='FATAL'); d.set_align_text(' '.join(parts))
    d.start_utt(); d.process_raw(pcm[int(lo*SR):int(hi*SR)].tobytes(), full_utt=True); d.end_utt()
    segs=[s for s in d.seg() if s.word not in ('<s>','</s>','<sil>','[NOISE]') and not s.word.startswith('+')]
    got=[(re.sub(r'\(\d+\)$','',s.word), lo+s.start_frame/100, lo+(s.end_frame+1)/100) for s in segs]
    assert [g[0] for g in got]==parts,(got,parts)
    for k, w in enumerate(toks):
        span=[g for g,o in zip(got,owner) if o==k]
        words.append({'w':w,'line':i,'s':round(max(span[0][1],L[i]['start']-0.05),3),'e':round(min(span[-1][2],L[i]['end']+0.05),3)})
(P/'data/words.json').write_text(json.dumps(words,indent=1))
print('\n'.join(f"{w['s']:6.2f} {w['e']:6.2f} L{w['line']} {w['w']}" for w in words))
