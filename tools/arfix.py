# Repair Arabic page text extracted from LibreOffice PDFs: bidi marks, split diacritics, reversed lam-alef ligatures
import re,zipfile,json,sys,os
BIDI=re.compile('[‎‏‪-‮⁦-⁩]')
HAR=re.compile(r'\s*[ً-ْٰـ]\s*')
AR=re.compile('[؀-ۿ]+')
def vocab(docx):
    z=zipfile.ZipFile(docx); V=set()
    for n in z.namelist():
        if n.startswith('word/') and n.endswith('.xml'):
            x=z.read(n).decode('utf8','ignore')
            for para in re.findall(r'<w:p[ >].*?</w:p>',x,re.S):
                t=''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>',para))
                t=HAR.sub('',t)
                V.update(AR.findall(t))
    return V
def fix_word(w,V):
    if w in V or len(w)<3: return w
    # reversed lam-alef ligatures: try swapping each non-initial "ال" (and hamza forms) to "لا"
    idx=[m.start() for m in re.finditer('[اأإآ]ل',w) if m.start()>0]
    for k in range(1,len(idx)+1):
        cand=w
        for i in idx[:k]: cand=cand[:i]+cand[i+1]+cand[i]+cand[i+2:]
        if cand in V: return cand
    for i in idx:
        cand=w[:i]+w[i+1]+w[i]+w[i+2:]
        if cand in V: return cand
    return w
def fix(t,V):
    t=BIDI.sub('',t); t=HAR.sub(lambda m: '' ,t)
    toks=t.split(' '); out=[]; i=0
    while i<len(toks):
        a=toks[i]
        if i+1<len(toks) and AR.fullmatch(a or '-') and AR.fullmatch(toks[i+1] or '-') and a not in V:
            j=a+toks[i+1]
            if j in V or fix_word(j,V) in V: out.append(fix_word(j,V)); i+=2; continue
        out.append(re.sub('[؀-ۿ]+',lambda m: fix_word(m.group(0),V),a)); i+=1
    return re.sub(r'\s+',' ',' '.join(out)).strip()
if __name__=='__main__':
    V=vocab(sys.argv[1]); print(fix(sys.argv[2],V))
