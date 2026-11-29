import base64,os
s=open('src.html').read()
F='node_modules/@fontsource/'
ff=''
for fam,pkg,ws in [('Geist','geist-sans',[400,500,600,700,900]),('Geist Mono','geist-mono',[400,500,600,700])]:
    for w in ws:
        p=f'{F}{pkg}/files/{pkg}-latin-{w}-normal.woff2'
        if not os.path.exists(p): continue
        b=base64.b64encode(open(p,'rb').read()).decode()
        ff+=f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:normal;font-display:block;src:url(data:font/woff2;base64,{b}) format('woff2')}}\n"
s=s.replace('/*FONTS*/',ff)
logo='data:image/svg+xml;base64,'+base64.b64encode(open('assets/logo.svg','rb').read()).decode()
s=s.replace('LOGO_SRC',logo).replace('VIDEO_SRC','bg.mp4').replace('POSTER_SRC','poster.jpg')
os.makedirs('dist',exist_ok=True);open('dist/index.html','w').write(s);print(len(s)//1024,'KB')
