# two small fonts for reading: a neat hand print (from Comic Relief, SIL OFL) and a typewriter (from TeX Gyre Cursor, GUST licence), cut to the letters used and renamed
import math,random,base64,io
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
T="".join(chr(c) for c in range(32,127))+"\u2018\u2019\u201c\u201d\u2026\u2013"
def cut(p):
    o=subset.Options(); o.layout_features=['kern']; o.hinting=False; o.name_IDs=[1,2]; f=TTFont(p); s=subset.Subsetter(o); s.populate(text=T); s.subset(f); return f
def name(f,n):
    for r in f['name'].names: r.string = n if r.nameID==1 else 'Regular'
    if 'CFF ' in f: f['CFF '].cff.fontNames=[n]; d=f['CFF '].cff.topDictIndex[0]; [setattr(d,k,n) for k in ('FullName','FamilyName') if hasattr(d,k)]
f=cut('/usr/share/fonts/truetype/google-fonts/ofl/comicrelief/ComicRelief-Regular.ttf'); g=f['glyf']; gs=f.getGlyphSet(); u=f['head'].unitsPerEm; new={}
for n in f.getGlyphOrder():
    r=random.Random(n); rp=DecomposingRecordingPen(gs); gs[n].draw(rp); a,b,c,d=[r.uniform(0,6.28) for _ in range(4)]; tp=TTGlyphPen(None); lean=r.uniform(-.015,.045); lift=r.uniform(-.008,.008)*u
    def m(p,lean=lean,lift=lift,a=a,b=b,c=c,d=d):
        x,y=p; return (round(x*.9+y*lean+u*.0075*math.sin(y/u*7+a)+u*.004*math.sin(y/u*17+b)), round(y*1.02+lift+u*.007*math.sin(x/u*8+c)+u*.004*math.sin(x/u*15+d)))
    for op,args in rp.value: getattr(tp,op)(*[None if q is None else m(q) for q in args])
    new[n]=tp.glyph()
for n in new: g[n]=new[n]; w,l=f['hmtx'][n]; new[n].recalcBounds(g); f['hmtx'][n]=(round(w*.9),getattr(new[n],'xMin',0) or 0)
name(f,'SWHand'); out={}
k=cut('/usr/share/texmf/fonts/opentype/public/tex-gyre/texgyrecursor-regular.otf'); name(k,'SWType')
for n,x in (('hand',f),('type',k)):
    x.flavor='woff'; b=io.BytesIO(); x.save(b); out[n]=base64.b64encode(b.getvalue()).decode(); print(n,len(b.getvalue()))
open('/home/claude/lorefont.txt','w').write(out['hand']+'\n'+out['type'])
