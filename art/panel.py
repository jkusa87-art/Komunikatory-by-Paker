# Panele instalatora w stylu rodziny: 4 klatki, „pisze...” w dymku.
import subprocess,re,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
icon=re.sub(r'</?svg[^>]*>','',open('build/icon.svg').read()).replace('stroke="#0f1420"','stroke="#1257c4"')
def conv(svg,out,w,h):
    open('/tmp/p.svg','w').write(svg); subprocess.check_call(['rsvg-convert','-w',str(w),'-h',str(h),'/tmp/p.svg','-o','/tmp/p.png'])
    subprocess.check_call(['convert','/tmp/p.png','-background','white','-alpha','remove','-type','TrueColor','BMP3:'+out])
for f in range(4):
    ic=icon
    for i,x in enumerate((246,318,390)):
        up=[0,18,18,18][f] if i==f-1 else 0
        r=30 if up else 25
        ic=ic.replace(f'<circle cx="{x}" cy="310" r="25"/>',f'<circle cx="{x}" cy="{310-up}" r="{r}"/>')
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 328 628"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a78ea"/><stop offset="1" stop-color="#082a86"/></linearGradient></defs>
<rect width="328" height="628" fill="url(#bg)"/><g transform="translate(54,{80-[0,3,6,3][f]}) scale(.43)">{ic}</g>
<g fill="#fff" text-anchor="middle" font-family="DejaVu Sans"><text x="164" y="402" font-size="32" font-weight="bold">Komunikatory</text><text x="164" y="443" font-size="25">by Paker</text><rect x="124" y="478" width="81" height="2"/><text x="164" y="522" font-size="20">all your chats</text><text x="164" y="549" font-size="20">in one window</text></g></svg>'''
    conv(svg,f'installer/welcome-{f+1}.bmp',328,628)
subprocess.check_call(['cp','installer/welcome-1.bmp','installer/welcome.bmp'])
conv(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 114"><rect width="300" height="114" fill="#fff"/><g transform="translate(194,10) scale(.185)">{icon.replace("#1257c4","#fff")}</g></svg>','installer/header.bmp',300,114)
