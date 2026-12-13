import zipfile,sys,re
src,dst=sys.argv[1:3]
zi=zipfile.ZipFile(src); zo=zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED)
for it in zi.infolist():
    b=zi.read(it.filename)
    if it.filename.startswith('word/') and it.filename.endswith('.xml'):
        s=b.decode('utf8'); s=re.sub(r'<w:jc w:val="(both|distribute)"/>','<w:jc w:val="left"/>',s); s=s.replace(' ',' '); b=s.encode('utf8')
    zo.writestr(it,b)
zo.close()
