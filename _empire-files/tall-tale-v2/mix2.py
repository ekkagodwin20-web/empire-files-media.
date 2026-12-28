# Empire Files soundtrack v2. script.json: "music_plan": [[line, mood]...] (happy | dark | sneaky | win) and
# "reveals": [line...] = the music stops dead just before that line and a boom + chord lands on its first word.
import json, subprocess, numpy as np
src=open('tools/mix.py').read(); exec(src[:src.index("mix = np.zeros((N, 2))")])
Ls=json.load(open('data/lines.json'))['lines']; start=lambda i: 0 if i==0 else Ls[i]['start']-.05
subprocess.run(['ffmpeg','-v','error','-y','-i','data/narration.wav','-af','highpass=f=75,equalizer=f=190:t=q:w=1:g=2.2,equalizer=f=420:t=q:w=1.2:g=-1.8,equalizer=f=3600:t=q:w=1:g=2.4,treble=g=1.5:f=8500,acompressor=threshold=-21dB:ratio=3.2:attack=7:release=110:makeup=5dB,aresample=48000','data/voice_fx.wav'],check=True)
v=load_audio('data/voice_fx.wav')[:N]; vm=np.zeros(N); vm[:len(v)]=v.mean(1)
n_=int(.22*SR); ir=[rng.standard_normal(n_)*np.exp(-np.linspace(0,8,n_)) for _ in range(2)]
room=np.stack([bp(signal.fftconvolve(vm,i)[:N],250,5000) for i in ir],1); room*=np.sqrt((vm**2).mean())/np.sqrt((room**2).mean())*db(-21)
voice=np.stack([vm,vm],1)+room; voice*=db(-17)/np.sqrt((voice**2).mean())
M=np.zeros((N,2))
def put(x,t,g=1,pan=0,z=None):
    i=int(t*SR)
    if i<0 or i>=N: return
    n=min(len(x),N-i); x=x[:n].copy()
    if z is not None:                                    # hard stop at z, 8 ms fade
        k=int(z*SR)-i
        if k<n: x[max(k,0):]=0; f=min(384,max(k,0)); x[max(k,0)-f:max(k,0)]*=np.linspace(1,0,f)
    M[i:i+n,0]+=x*g*min(1,1-pan); M[i:i+n,1]+=x*g*min(1,1+pan)
def kick(): t=tt(.3); return np.tanh(1.8*np.sin(2*np.pi*np.cumsum(48+105*np.exp(-t*32))/SR))*np.exp(-t*13)
def clap(): t=tt(.2); n=bp(noise(.2),900,6500); return n*sum(np.exp(-np.maximum(t-o,0)*(90 if o<.02 else 24))*(t>=o) for o in (0,.011,.023))*.45
def hat(d=.045): return hp(noise(.09),6500)*np.exp(-tt(.09)/d*2.2)*.22
def keys(f,d): t=tt(d); m=np.sin(2*np.pi*f*t)*1.3*np.exp(-t*5); return (np.sin(2*np.pi*f*t+m)+.25*np.sin(2*np.pi*f*2.003*t))*np.minimum(1,t/.004)*np.exp(-t*2.6)
def bass(f,d): t=tt(d); return np.tanh(1.5*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)))*np.minimum(1,t/.006)*np.exp(-t*4)
b=60/112; F=lambda n:440*2**((n-69)/12); C=lambda r,*c:(F(r),[F(x) for x in c])
P_=dict(happy=[C(41,65,69,72,76),C(43,67,71,74,77),C(40,64,67,71,74),C(45,64,67,69,72)],dark=[C(45,64,69,72,76),C(41,65,68,72,75)],sneaky=[C(45,57,60,64,69),C(40,56,59,64,68)],win=[C(41,65,69,72,77),C(43,67,71,74,79),C(48,67,72,76,79),C(45,69,72,76,81)])
def groove(a,z,mood):
    prog=P_[mood]; k=0; full=mood!='sneaky'
    while a+k*b/4<z-.02:
        t=a+k*b/4+(b*.045 if k%2 else 0); s=k%16; root,ch=prog[(k//8)%len(prog)]
        if s in ((0,6,8,11) if full else (0,8)): put(kick(),t,.62,0,z)
        if s in(4,12): put(clap(),t,.55 if full else .3,.05,z)
        if k%2==0: put(hat(.09 if s==14 else .045),t,.6 if full else .35,.3 if k%4 else -.25,z)
        if s in ((0,3,6,8,11,14) if full else (0,4,8,12)): put(bass(root*(2 if s==14 else 1),.32),t,.42,0,z)
        if full and s in(0,3,6,10,14): [put(keys(f,.55),t,.11,p,z) for f,p in zip(ch,(-.5,0,.5,.25))]
        if not full and s in(2,6,10,14): put(keys(ch[(k//4)%4]*2,.22),t,.17,.3 if k%8==2 else -.3,z)
        if mood=='win' and s in(0,4,6,8,12,14): put(keys(ch[(k//2)%4]*2,.45),t,.13,.4,z)
        k+=1
rev=script.get('reveals',[]); stops=[Ls[r-1]['end']+.02 for r in rev]; plan=script.get('music_plan',[[0,'happy']])
for j,(ln,mood) in enumerate(plan):
    a=start(ln); z=start(plan[j+1][0]) if j+1<len(plan) else DUR
    cuts=[(s,start(r)) for s,r in zip(stops,rev) if a<s<z]; hits=[start(r) for r in rev if abs(start(r)-a)<.02]
    cur=a+(.55 if hits else 0)
    for s,e in cuts: groove(cur,s,mood); cur=e+.55
    groove(cur,z,mood)
for r,s in zip(rev,stops):
    d=.7; t=tt(d); put(bp(noise(d),600,7000)*(t/d)**2.5*.5+np.sin(2*np.pi*np.cumsum(180*np.exp(t*1.9))/SR)*(t/d)**2*.2,s-d,.75)
    t=tt(1.1); put(np.tanh(2.2*np.sin(2*np.pi*np.cumsum(36+70*np.exp(-t*9))/SR))*np.exp(-t*3.6),start(r)+.03,1.1)
    win=[m for l,m in plan if l<=r][-1]=='win'; [put(keys(F(x),1.2),start(r)+.03,.2,p) for x,p in zip((41,57,60,65,69) if win else (45,57,60,64,69),(-.6,-.3,0,.3,.6))]
M/=np.abs(M).max(); M=signal.lfilter(*signal.butter(1,11000/(SR/2)),M,axis=0)*db(-7.5)
lev=signal.lfilter([.0006],[1,-.9994],np.abs(vm)); lev/=np.percentile(lev,95)+1e-9; M*=(1-.58*np.clip(lev,0,1))[:,None]
fx=np.zeros((N,2))
for c in cj['cues']:
    x=FX[c['type']](**({'d':c['dur']} if c.get('dur') else {})); x=lp(x,8500)*db(LEVEL[c['type']]+3.5)*c.get('gain',1)/(np.abs(x).max()+1e-9)
    i=int(c['t']*SR); n=min(len(x),N-i); p=c.get('pan',0)
    if n>0: fx[i:i+n,0]+=x[:n]*min(1,1-p); fx[i:i+n,1]+=x[:n]*min(1,1+p)
out=np.tanh((voice+M+fx)*1.05); out*=.9/np.abs(out).max(); wavfile.write('data/raw.wav',SR,(out*32767).astype(np.int16))
subprocess.run(['ffmpeg','-v','error','-y','-i','data/raw.wav','-af','loudnorm=I=-14:TP=-1:LRA=9','-ar','48000','data/mix.wav'],check=True)
rm=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); act=np.abs(vm)>.02
print(f"data/mix.wav {DUR:.2f}s, voice over music {rm(voice[act])-rm(M[act]):.1f} dB (aim 12-15)")
