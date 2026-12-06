import os, re, shutil, sys
src = sys.argv[1]; dst = sys.argv[2]
shutil.rmtree(dst, ignore_errors=True)
shutil.copytree(os.path.join(src, "_next"), os.path.join(dst, "_next"))
shutil.copytree(os.path.join(src, "landing"), os.path.join(dst, "landing"))
html = open(os.path.join(src, "index.html")).read()
html = html.replace("/__PFX__/", "./").replace('"/landing/', '"./landing/').replace('\\"/landing/', '\\"./landing/')
# Routes not part of the preview -> stay on the page
for r in ["/login/?next=/paywall", "/login/", "/legal/privacy/", "/legal/terms/"]:
    html = html.replace(f'href="{r}"', 'href="#pricing"' if "paywall" in r else 'href="#"')
html = html.replace('href="/icon.svg', 'href="./_next/../landing/hero-phone.png').replace('<link rel="icon" href="./_next/../landing/hero-phone.png', '<link rel="icon" href="data:,')
open(os.path.join(dst, "index.html"), "w").write(html)
for root, _, files in os.walk(os.path.join(dst, "_next")):
    for f in files:
        p = os.path.join(root, f)
        if f.endswith(".css"):
            s = open(p).read().replace("/__PFX__/_next/static/media/", "../media/"); open(p, "w").write(s)
        elif f.endswith(".js"):
            s = open(p).read()
            if "__PFX__" in s:
                open(p, "w").write(s.replace('"/__PFX__/_next/"', '"./_next/"').replace("/__PFX__/", "./"))
left = [os.path.join(r, f) for r, _, fs in os.walk(dst) for f in fs if f.endswith((".js", ".css", ".html")) and "__PFX__" in open(os.path.join(r, f)).read()]
print("remaining prefix refs:", left)
