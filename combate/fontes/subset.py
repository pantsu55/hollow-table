import sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
G='/usr/share/fonts/truetype/google-fonts/ofl/'
chars=''.join(chr(c) for c in range(0x20,0x7f))+''.join(chr(c) for c in range(0xa0,0x100))+'–—‘’“”•…·×−→←'
def faz(src,out,wght=None):
    f=TTFont(src)
    if wght is not None and 'fvar' in f:
        f=instancer.instantiateVariableFont(f,{'wght':wght})
    opt=subset.Options();opt.flavor='woff';opt.layout_features=['kern','liga','lnum','tnum','onum','pnum','smcp','c2sc'];opt.name_IDs=['*'];opt.notdef_outline=True
    s=subset.Subsetter(opt);s.populate(text=chars);s.subset(f)
    f.flavor='woff';f.save(out);import os;print(out,os.path.getsize(out))
faz(G+'crimsontext/CrimsonText-Regular.ttf','crimson-400.woff')
faz(G+'crimsontext/CrimsonText-Italic.ttf','crimson-400i.woff')
faz(G+'crimsontext/CrimsonText-SemiBold.ttf','crimson-600.woff')
faz(G+'crimsontext/CrimsonText-Bold.ttf','crimson-700.woff')
faz(G+'sourcesans3/SourceSans3[wght].ttf','source-600.woff',600)
faz(G+'sourcesans3/SourceSans3[wght].ttf','source-400.woff',400)
faz(G+'sourcesans3/SourceSans3[wght].ttf','source-700.woff',700)
