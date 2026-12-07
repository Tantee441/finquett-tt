"""Turn a PREVIEW_EXPORT=1 build into a single-page static copy with relative paths.

Usage: python3 scripts/preview-params.py apply && PREVIEW_EXPORT=1 npx next build && python3 scripts/make-preview.py .preview-build <dest>
Assets go to nx/ (hosts may reserve paths that start with "_").
"""
import os, re, shutil, sys

src, dst = sys.argv[1], sys.argv[2]
shutil.rmtree(dst, ignore_errors=True)
shutil.copytree(os.path.join(src, "_next"), os.path.join(dst, "nx"))
shutil.copytree(os.path.join(src, "landing"), os.path.join(dst, "landing"))
# Only the landing page is shipped
for d in ["nx/static/chunks/pages", "nx/static/chunks/app/_not-found", "nx/static/chunks/app/login", "nx/static/chunks/app/legal"]:
    shutil.rmtree(os.path.join(dst, d), ignore_errors=True)
for d in os.listdir(os.path.join(dst, "nx/static")):
    if d not in ("chunks", "css", "media"):
        shutil.rmtree(os.path.join(dst, "nx/static", d), ignore_errors=True)

html = open(os.path.join(src, "index.html")).read()
html = html.replace("/__PFX__/_next/", "./nx/").replace('\\"p\\":\\"/__PFX__\\"', '\\"p\\":\\".\\"')
html = html.replace('"/landing/', '"./landing/').replace('\\"/landing/', '\\"./landing/')
html = html.replace('href="/login/?next=/paywall"', 'href="#pricing"')
html = re.sub(r'href="/(login|legal/privacy|legal/terms)?/?"', 'href="#"', html)
html = re.sub(r'<link rel="icon"[^>]*>', "", html)
open(os.path.join(dst, "index.html"), "w").write(html)

for root, _, files in os.walk(os.path.join(dst, "nx")):
    for f in files:
        p = os.path.join(root, f)
        if f.endswith((".css", ".js")):
            s = open(p).read()
            s = s.replace("/__PFX__/_next/static/media/", "../media/").replace('"/__PFX__/_next/"', '"./nx/"')
            open(p, "w").write(s)

left = [os.path.join(r, f) for r, _, fs in os.walk(dst) for f in fs if f.endswith((".js", ".css", ".html")) and "__PFX__" in open(os.path.join(r, f)).read()]
print("remaining prefix refs:", left)
