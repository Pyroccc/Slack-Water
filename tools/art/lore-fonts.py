# two small fonts for reading: real handwriting (La Belle Aurore, SIL OFL, licence in tools/fonts) and a typewriter (from TeX Gyre Cursor, GUST licence), cut to the letters used and renamed
import base64,io
from fontTools import subset
from fontTools.ttLib import TTFont
T="".join(chr(c) for c in range(32,127))+"\u2018\u2019\u201c\u201d\u2026\u2013"
def cut(p):
    o=subset.Options(); o.layout_features=['kern']; o.hinting=False; o.name_IDs=[1,2]; f=TTFont(p); s=subset.Subsetter(o); s.populate(text=T); s.subset(f); return f
def name(f,n):
    for r in f['name'].names: r.string = n if r.nameID==1 else 'Regular'
    if 'CFF ' in f: f['CFF '].cff.fontNames=[n]; d=f['CFF '].cff.topDictIndex[0]; [setattr(d,k,n) for k in ('FullName','FamilyName') if hasattr(d,k)]
f=cut('la-belle-aurore-latin-400-normal.woff2') # from the npm package @fontsource/la-belle-aurore
name(f,'SWHand'); out={}
k=cut('/usr/share/texmf/fonts/opentype/public/tex-gyre/texgyrecursor-regular.otf'); name(k,'SWType')
for n,x in (('hand',f),('type',k)):
    x.flavor='woff2' if n=='hand' else 'woff'; b=io.BytesIO(); x.save(b); out[n]=base64.b64encode(b.getvalue()).decode(); print(n,len(b.getvalue()))
open('/home/claude/lorefont.txt','w').write(out['hand']+'\n'+out['type'])
