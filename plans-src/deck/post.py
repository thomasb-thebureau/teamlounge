import sys, zipfile, re, shutil
src = sys.argv[1]; tmp = src + '.tmp'
zin = zipfile.ZipFile(src); zout = zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED)
PAT = '<a:pattFill prst="wdUpDiag"><a:fgClr><a:srgbClr val="E6DCC2"/></a:fgClr><a:bgClr><a:srgbClr val="FAF7EF"/></a:bgClr></a:pattFill>'
def fix(xml):
    def sp(m):
        b = m.group(0)
        if re.search(r'<p:cNvPr [^>]*name="Cour \d+"', b):
            b = re.sub(r'(<p:spPr>.*?)<a:solidFill>.*?</a:solidFill>', lambda k: k.group(1) + PAT, b, count=1, flags=re.S)
        return b
    return re.sub(r'<p:sp>.*?</p:sp>', sp, xml, flags=re.S)
for it in zin.infolist():
    d = zin.read(it.filename)
    if re.match(r'ppt/slides/slide\d+\.xml$', it.filename): d = fix(d.decode('utf8')).encode('utf8')
    zout.writestr(it, d)
zout.close(); shutil.move(tmp, src)
