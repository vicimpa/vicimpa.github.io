"""Offline regression checks for the statically generated site."""
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree

ROOT=Path(__file__).resolve().parent.parent
ORIGIN="https://vicimpa.github.io"
PROJECTS=json.loads((ROOT/"site/projects.json").read_text())
expected={prefix+suffix for prefix in ("/","/en/") for suffix in [""]+[f"projects/{p['id']}/" for p in PROJECTS]}
pages={}
local_links=[]

class Page(HTMLParser):
    def __init__(self,path):
        super().__init__()
        self.path=path
        self.ids=set()
        self.headings=0

    def handle_starttag(self,tag,attributes):
        attrs=dict(attributes)
        if "id" in attrs:
            assert attrs["id"] not in self.ids,(self.path,attrs["id"])
            self.ids.add(attrs["id"])
        if tag=="h1":
            self.headings+=1
        if tag=="img":
            assert "alt" in attrs,(self.path,attrs)
        if tag=="html":
            assert attrs["lang"]==("en" if self.path.startswith("/en/") else "ru")
        for key in ["href","src"]:
            if key not in attrs:
                continue
            url=urlsplit(urljoin(ORIGIN+self.path,attrs[key]))
            assert url.scheme=="https",url
            if url.netloc!="vicimpa.github.io":
                continue
            # Other GitHub Pages apps have their own repositories.
            if url.path in expected or url.path.startswith(("/projects/","/en/","/assets/")) or not url.path.endswith("/"):
                local_links.append((self.path,url.path,url.fragment))

for path in sorted(expected):
    source=(ROOT/path[1:]/"index.html").read_text()
    assert "@@" not in source and "file:///" not in source
    page=Page(path)
    page.feed(source)
    page.close()
    assert page.headings==1,path
    assert f'rel="canonical" href="{ORIGIN}{path}"' in source
    json.loads(re.search(r'<script type="application/ld\+json"[^>]*>(.+?)</script>',source).group(1))
    pages[path]=page
for source,target,fragment in local_links:
    if target in pages:
        assert not fragment or fragment in pages[target].ids,(source,target,fragment)
    else:
        assert (ROOT/target[1:]).is_file(),(source,target)
css=(ROOT/"style.css").read_text()
assert css.count("{")==css.count("}")
for asset in re.findall(r'url\(/(assets/[^)]+)\)',css):
    assert (ROOT/asset).is_file()
urls={tag.text for tag in ElementTree.parse(ROOT/"sitemap.xml").iter() if tag.tag.endswith("}loc")}
assert urls=={ORIGIN+path for path in expected}
for lang in ("ru","en"):
    data=(ROOT/"assets"/f"Roman-Alenichev-{lang}.pdf").read_bytes()
    assert data.startswith(b"%PDF-") and data.rstrip().endswith(b"%%EOF")
# The gallery and the animation reader use these exact source dimensions.
examples=ROOT/"assets/work"
beacon=json.loads((examples/"beacon.pixprite").read_text())
assert (beacon["width"],beacon["height"],len(beacon["frames"]),len(beacon["layers"]))==(128,96,8,5)
assert all(f["duration"]>0 for f in beacon["frames"])
assert len(json.loads((examples/"vespera.json").read_text())["blocks"])==58
for prefix in ("/","/en/"):
    home=(ROOT/prefix[1:]/"index.html").read_text()
    assert home.count('class="work ')==6
    assert home.count('data-type=')==len(PROJECTS)
    assert all(f'class="{name}"' in home for name in ("beacon","district","instrument","devices"))
    assert home.count('class="gallery"')==2
    assert all('href="'+prefix+'projects/'+p["id"]+'/"' in home for p in PROJECTS)
print(f"Verified {len(pages)} pages, {len(local_links)} local references, CSS assets, PDFs and sitemap")
