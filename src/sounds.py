import numpy as np, subprocess, imageio_ffmpeg, sys, os
from scipy.signal import fftconvolve, butter, sosfilt
SR=44100; T=210; N=SR*T; rng=np.random.default_rng(7)
def noise(lo,hi,slope=0,n=N):
    f=np.fft.rfftfreq(n,1/SR); m=np.zeros_like(f); k=(f>0)
    m[k]=f[k]**(-slope/2)/(1+(lo/f[k])**4)**.5/(1+(f[k]/hi)**4)**.5
    x=np.fft.irfft(np.fft.rfft(rng.standard_normal(n))*m,n); return x/x.std()
def st(lo,hi,slope=0,w=.6):
    a,b,c=noise(lo,hi,slope),noise(lo,hi,slope),noise(lo,hi,slope); return np.stack([a*(1-w)+b*w,a*(1-w)+c*w])/np.hypot(1-w,w)
def slow(period,lo,hi):
    k=int(T/period)+4; p=rng.random(k); x=np.interp(np.arange(N)/SR,np.arange(k)*period,p)
    w=int(SR*period*.5); c=np.cumsum(np.r_[np.zeros(w),x,np.full(w,x[-1])]); x=((c[w:]-c[:-w])/w)[:N]; x=(x-x.min())/np.ptp(x); return lo+(hi-lo)*x
def put(o,s,t,pan=.5,g=1):
    i=int(t*SR); n=min(len(s),N-i)
    if n>0: o[0,i:i+n]+=s[:n]*g*np.cos(pan*np.pi/2); o[1,i:i+n]+=s[:n]*g*np.sin(pan*np.pi/2)
def verb(o,sec,wet,lp=3500):
    n=int(SR*sec); e=np.exp(-np.arange(n)/SR*6.9/sec); r=[]
    for c in o:
        ir=sosfilt(butter(2,lp,fs=SR,output='sos'),rng.standard_normal(n))*e; ir/=np.sqrt((ir**2).sum()); r.append(fftconvolve(c,ir)[:N])
    return o*(1-wet)+np.array(r)*wet
def times(rate): return np.cumsum(rng.exponential(1/rate,int(rate*T*1.3)+5))
def bubble(f,d,rise=.15):
    t=np.arange(int(SR*d*5))/SR; return np.sin(2*np.pi*(f*t+f*rise*t*t/(d*10)))*np.exp(-t/d)*np.minimum(1,t/.0015)
def fire():
    o=st(35,260,1.2,.4)*slow(1.7,.5,1)*.042+st(250,1400,1,.6)*slow(.9,.25,1)*.026+st(1500,6000,0,.7)*slow(2.5,.3,1)*.006
    c=np.zeros((2,N)); act=slow(3,.15,1)
    for t in times(11):
        if t>T-1 or rng.random()>act[int(t*SR)]: continue
        d=rng.uniform(.0006,.005); n=int(SR*d*7); f=rng.uniform(900,4200); tt=np.arange(n)/SR
        s=(rng.standard_normal(n)*.55+np.sin(2*np.pi*f*tt)*.8)*np.exp(-tt/d); put(c,s,t,rng.uniform(.3,.7),.12*rng.lognormal(0,.75))
    for t in times(.35):
        if t>T-1: continue
        n=int(SR*.09); tt=np.arange(n)/SR; f=rng.uniform(260,700); s=np.sin(2*np.pi*f*tt)*np.exp(-tt/.014)+rng.standard_normal(n)*np.exp(-tt/.005)*.5; put(c,s,t,rng.uniform(.35,.65),rng.uniform(.16,.34))
    c=np.array([sosfilt(butter(2,6500,fs=SR,output='sos'),x) for x in c]); return o+verb(c,.35,.25)
def brook():
    o=st(250,2200,.8,.7)*slow(1.3,.6,1)*.013+st(80,400,1,.5)*.014+st(2000,7000,.5,.8)*slow(2,.4,1)*.003
    c=np.zeros((2,N))
    for t in times(75):
        if t>T-1: continue
        f=np.exp(rng.normal(np.log(820),.5)); put(c,bubble(np.clip(f,260,3200),rng.uniform(.006,.03)*(700/max(f,350))**.4,rng.uniform(0,.5)),t,rng.beta(2,2),.055*rng.lognormal(0,.6))
    return o+verb(c,.5,.2)
def tone(fs,d,amp=None,h=(1,.12,.04)):
    n=int(SR*d); u=np.linspace(0,1,n); f=np.interp(u,np.linspace(0,1,len(fs)),fs); ph=2*np.pi*np.cumsum(f)/SR
    e=np.sin(np.pi*u)**.7 if amp is None else np.interp(u,np.linspace(0,1,len(amp)),amp); return sum(a*np.sin(ph*(i+1)) for i,a in enumerate(h))*e
def garden():
    o=st(350,3800,1,.7)*slow(4,.25,1)*.011
    cr=np.zeros((2,N))
    for f,pan in((4150,.2),(4420,.82)):
        t=rng.uniform(0,2)
        while t<T-2:
            for k in range(3): put(cr,tone([f,f*1.005,f],.018,h=(1,)),t+k*.03,pan,.006)
            t+=rng.uniform(.55,.75) if rng.random()>.06 else rng.uniform(3,7)
    b=np.zeros((2,N)); t=1.5
    while t<T-5:
        k=rng.integers(0,5); pan=rng.uniform(.1,.9); g=rng.uniform(.02,.055)
        if k==0:
            f=rng.uniform(3000,3700)
            for i in range(rng.integers(2,5)): put(b,tone([f*1.25,f,f*.93],.11),t+i*.24,pan,g)
        elif k==1:
            f=rng.uniform(2300,2900)
            for i,m in enumerate(rng.choice([.84,1,1.12,1.26,1.41],rng.integers(4,7))): put(b,tone([f*m*.97,f*m*1.04,f*m],rng.uniform(.08,.17)),t+i*.19,pan,g*.9)
        elif k==2:
            f=rng.uniform(3300,4100); d=.9; n=int(SR*d); u=np.arange(n)/SR; ph=2*np.pi*np.cumsum(f+260*np.sin(2*np.pi*17*u))/SR; put(b,np.sin(ph)*np.sin(np.pi*u/d),t,pan,g*.55)
        elif k==3:
            f=rng.uniform(470,540)
            for i,(dt,d) in enumerate(((0,.34),(.5,.62),(1.25,.4),(1.8,.4))): put(b,tone([f*.96,f*1.05,f],d,h=(1,.08)),t+dt,pan,g*1.0)
        else: 
            f=rng.uniform(2600,3100); put(b,tone([f,f*1.02,f],.3),t,pan,g); put(b,tone([f*.82,f*.83,f*.8],.42),t+.38,pan,g)
        t+=rng.uniform(1.6,5)
    return o+cr+verb(b,1.5,.42,5000)
def shore():
    L,M,H=st(45,320,1,.5),st(300,1700,.8,.6),st(1500,6500,.6,.8); el=np.full(N,.08); em=np.full(N,.05); eh=np.full(N,.035); t=-4.; u=np.arange(N)/SR
    while t<T+4:
        a=rng.uniform(.55,1); up=rng.uniform(2.2,3.4); x=u-t-up
        el+=a*np.where(x<0,np.exp(x/(up*.42)),np.exp(-x/2.2)); y=x-.25; em+=a*.85*np.where(y<0,np.exp(y/.75),np.exp(-y/2.3)); z=x-.8; eh+=a*.75*np.where(z<0,np.exp(z/.8),np.exp(-z/3.1)); t+=rng.uniform(6.5,10.5)
    o=L*el*.055+M*em*.04+H*eh*.018; g=np.zeros((2,N)); t=14.
    while t<T-6:
        f=rng.uniform(1050,1250); pan=rng.uniform(.15,.85)
        for i in range(rng.integers(2,5)): put(g,tone([f*.8,f*1.15,f*1.05,f*.78],.42,(0,1,.8,0),h=(1,.45,.2,.08)),t+i*.55,pan,.012)
        t+=rng.uniform(22,38)
    return o+verb(g,2.2,.7,2600)
def rain():
    o=st(700,4200,1,.8)*slow(6,.7,1)*.015+st(120,900,1,.6)*.008; c=np.zeros((2,N))
    for t in times(85):
        if t>T-1: continue
        d=rng.uniform(.0008,.003); n=int(SR*d*6); tt=np.arange(n)/SR; f=rng.uniform(1400,5200); put(c,(np.sin(2*np.pi*f*tt)+rng.standard_normal(n)*.4)*np.exp(-tt/d),t,rng.random(),.055*rng.lognormal(0,.6))
    for t in times(2.4):
        if t<T-1: put(c,bubble(rng.uniform(520,1500),rng.uniform(.012,.035),.5),t,rng.uniform(.15,.85),rng.uniform(.06,.15))
    c=np.array([sosfilt(butter(2,5200,fs=SR,output='sos'),x) for x in c]); return o+verb(c,.6,.3)
def thriller():
    u=np.arange(N)/SR; d=np.zeros((2,N))
    for f,a in((73.42,1),(110,.7),(146.83,.55),(174.61,.34),(220,.16)):
        for side,cents in((0,-5),(1,5)):
            g=f*2**(cents/1200); d[side]+=a*sum(np.sin(2*np.pi*g*h*u+rng.uniform(0,6))/h**1.7 for h in(1,2,3,4))*slow(9+f/30,.35,1)
    o=d*.020+st(220,900,1,.6)*slow(7,.05,1)*.013
    c=np.zeros((2,N))
    for i in range(3,T-4):
        if (i//24)%3==2: continue
        n=int(SR*.05); tt=np.arange(n)/SR; f=2350 if i%2 else 1900; put(c,(np.sin(2*np.pi*f*tt)*np.exp(-tt/.004)+.5*np.sin(2*np.pi*f*.42*tt)*np.exp(-tt/.012)),i,.62,.05)
    for t0 in(30,112,160):
        for i in range(18):
            k=min(1,i/5,(18-i)/5)
            for dt,g in((0,1),(.27,.7)):
                n=int(SR*.22); tt=np.arange(n)/SR; put(c,np.sin(2*np.pi*(62+45*np.exp(-tt/.02))*tt)*np.exp(-tt/.055)*np.minimum(1,tt/.004),t0+i*1.08+dt,.5,.15*g*k)
    p=np.zeros((2,N)); t=7.; notes=[293.66,349.23,440,466.16,587.33,277.18,698.46]; j=0
    while t<T-9:
        for q in range(rng.integers(1,4)):
            f=notes[(j*3+q*2)%7]; j+=1; n=int(SR*4.5); tt=np.arange(n)/SR
            put(p,sum(np.sin(2*np.pi*f*h*(1+.0004*h*h)*tt)*np.exp(-tt*(.9+.7*h))/h**1.5 for h in range(1,6))*np.minimum(1,tt/.006),t+q*1.3,rng.uniform(.35,.65),rng.uniform(.04,.065))
        t+=rng.uniform(9,16)
    th=np.zeros((2,N))
    for t0 in(48,135):
        n=SR*9; tt=np.arange(n)/SR; e=np.minimum(1,tt/1.2)*np.exp(-tt/2.6)*(1+.6*np.sin(2*np.pi*.9*tt+1)*np.sin(2*np.pi*.37*tt)); put(th,noise(60,420,1,n)*e,t0,.4,.07)
    return o+c+verb(p,3.2,.5,3000)+verb(th,1.5,.4,900)
LIM=dict(rain=.4,fire=.5,thriller=.5)
ff=imageio_ffmpeg.get_ffmpeg_exe(); os.makedirs('site/sounds',exist_ok=True)
for name,fn in {k:v for k,v in dict(fire=fire,brook=brook,garden=garden,shore=shore,rain=rain,thriller=thriller).items() if not sys.argv[1:] or k in sys.argv[1:]}.items():
    x=fn(); x-=x.mean(1,keepdims=True); tgt={'garden':.035,'fire':.05,'thriller':.06}.get(name,.055); x*=tgt/np.sqrt((x**2).mean()); L=LIM.get(name,.8); x=np.tanh(x/L)*L
    n=int(SR*2.5); r=np.sin(np.linspace(0,np.pi/2,n))**2; x[:,:n]*=r; x[:,-n:]*=r[::-1]
    p=subprocess.run([ff,'-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','aac','-b:a','96k','-movflags','+faststart',f'site/sounds/{name}.m4a'],input=x.T.astype('f4').tobytes()); np.save(f'/tmp/{name}.npy',x[:,SR*20:SR*40].astype('f4'))
    s=np.abs(np.fft.rfft(x[0])); f=np.fft.rfftfreq(N,1/SR); print(name,'peak %.2f rms %.3f centroid %d Hz'%(abs(x).max(),x.std(),(s*f).sum()/s.sum()),os.path.getsize(f'site/sounds/{name}.m4a')//1024,'KB')
