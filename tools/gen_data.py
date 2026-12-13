# Build / refresh the bilingual portal data (v4) from the REV1 EN/AR docx + PDFs.
# Works together with the admin page: it only touches the manuals it finds sources for, keeps every
# field that was edited in the admin (titles, summaries, status, glossary, drawings, update log ...),
# and never removes files it has no source for.
#
# usage: python3 gen_data.py <work folder> [--only CODE ...] [--date YYYY-MM-DD]
#   <work folder> holds src/ (<CODE>-<ar|en>.docx), pdf/ (<CODE>-<ar|en>.pdf) and site/
#   --only   rebuild just these manuals (default: every manual that has sources in pdf/)
#   --date   set the issue date of the rebuilt manuals (default: keep the date already in data.js)
import json,subprocess,os,re,sys,shutil,warnings,argparse,datetime
warnings.filterwarnings('ignore')
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import arfix
from pypdf import PdfReader
ap=argparse.ArgumentParser(); ap.add_argument('work',nargs='?',default='.'); ap.add_argument('--only',nargs='*',default=[]); ap.add_argument('--date')
args=ap.parse_args(); only=[c.upper() for c in args.only]
B=os.path.abspath(args.work); V=B+'/site'; DJS=V+'/js/data.js'
txt=open(DJS,encoding='utf-8').read()
m=re.search(r'window\.DOCS=(.*?);\nwindow\.GLOSSARY=(.*);\n',txt,re.S)
if not m: sys.exit('js/data.js not in the expected layout (window.DOCS=...;  window.GLOSSARY=...;)')
head=txt[:txt.index('window.DOCS=')] or '/* Generated from the REV1 guideline files. */\n'
old=json.loads(m.group(1)); gl=m.group(2)      # the glossary is kept exactly as it is (it is edited in the admin page)
for sub in ['docs','text','assets/covers']: os.makedirs(V+'/'+sub,exist_ok=True)
def outline(r):
    ol=[]
    def walk(items,lvl):
        for it in items:
            if isinstance(it,list): walk(it,lvl+1); continue
            try: pg=r.get_destination_page_number(it)+1
            except Exception: continue
            if lvl<=1: ol.append([lvl,re.sub(r'\s+',' ',it.title).strip(),pg])
    walk(r.outline,0)
    ch=[]
    for lvl,t,pg in ol:
        if lvl==0: ch.append([t,pg,[]])
        elif ch: ch[-1][2].append([t,pg])
    return ch
known={d['code'] for d in old}
for f in sorted(os.listdir(B+'/pdf')) if os.path.isdir(B+'/pdf') else []:
    c=re.match(r'([A-Za-z0-9]+-\d+)-(ar|en)\.pdf$',f)
    if c and c.group(1).upper() not in known: print('NOT IN data.js (add it in the admin page first):',c.group(1),file=sys.stderr)
done=0
for d in old:
    c=d['code']
    if only and c not in only: continue
    if d.get('status')=='prep' and c not in only: continue
    for L in ['ar','en']:
        p=f'{B}/pdf/{c}-{L}.pdf'; x=f'{B}/src/{c}-{L}.docx'
        if not os.path.exists(p): print('no source, kept as is:',c,L,file=sys.stderr); continue
        r=PdfReader(p); n=len(r.pages)
        pages=[]
        if L=='ar':
            try: import pymupdf
            except ImportError: sys.exit('pymupdf is needed for the Arabic text (pip install pymupdf)')
            VOC=arfix.vocab(x) if os.path.exists(x) else set(); pages=[arfix.fix(re.sub(r'\s+',' ',pg.get_text()),VOC) for pg in pymupdf.open(p)]
        for i in (range(1,n+1) if L=='en' else []):
            t=subprocess.run(['pdftotext','-f',str(i),'-l',str(i),'-raw',p,'-'],capture_output=True,text=True).stdout
            pages.append(re.sub(r'\s+',' ',t).strip())
        key=f'{c}-{L}'
        open(f'{V}/text/{key}.js','w',encoding='utf-8').write('window.PTXT=window.PTXT||{};PTXT['+json.dumps(key)+']='+json.dumps(pages,ensure_ascii=False)+';\n')
        subprocess.run(['pdftoppm','-r','72','-jpeg','-jpegopt','quality=82','-f','1','-l','1','-singlefile',p,f'{V}/assets/covers/{key}'])
        shutil.copy(p,f'{V}/docs/{key}.pdf')
        e={'pdf':f'docs/{key}.pdf'}
        if os.path.exists(x): shutil.copy(x,f'{V}/docs/{key}.docx'); e['docx']=f'docs/{key}.docx'
        e.update({'cover':f'assets/covers/{key}.jpg','pages':n,'size':os.path.getsize(p)})
        if 'docx' in e: e['dsize']=os.path.getsize(x)
        e['chapters']=outline(r)
        d.setdefault('f',{})[L]=e
        for k in ['pdf','cover','pages','size','chapters']: d.pop(k,None)
        print(key,n,len(e['chapters']),file=sys.stderr); done+=1
    if args.date: d['date']=args.date
    elif not d.get('date') and d.get('f'): d['date']=datetime.date.today().isoformat()
open(DJS,'w',encoding='utf-8').write(head+'window.DOCS='+json.dumps(old,ensure_ascii=False)+';\nwindow.GLOSSARY='+gl+';\n')
print('rebuilt',done,'edition(s)',file=sys.stderr)
