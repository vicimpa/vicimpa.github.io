"""Generate the portfolio pages. Run with python3 site/build.py."""
import json
from hashlib import sha256
from icons import icon
from exhibits import INTRO, LAUNCH, extras, preview, shot
from languages import Rendering
from html import escape
from pathlib import Path
from xml.etree.ElementTree import Element, SubElement, ElementTree, register_namespace

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://vicimpa.github.io"
PROJECTS = json.loads((ROOT / "site/projects.json").read_text())
EXPERIENCE = json.loads((ROOT / "site/experience.json").read_text())
FEATURED = 6
VERSIONS = {name: sha256((ROOT / name).read_bytes()).hexdigest()[:10]
            for name in ("style.css", "languages.js", "portfolio.js", "scene.js", "workshop.js", "city.js", "demos.js", "horizon.js")}

TEXT = {
    "ru": {
        "name": "Роман Аленичев", "brand": "Портфолио",
        "title": "Роман Аленичев — Senior Fullstack Developer · vicimpa",
        "description": "13+ лет в разработке. Пишу на TypeScript, создаю движки, 3D-редакторы и мультиплеерные игры. Проекты, опыт, контакты и резюме в PDF.",
        "skip": "К содержимому", "language": "Язык", "menu": "Меню",
        "nav": ["Проекты", "Опыт", "Обо мне", "Контакты"],
        "cv": "Скачать CV", "cat": "Погладить кота",
        "night": "Ночной режим", "day": "Закат", "music": "Включить музыку", "mute": "Выключить музыку",
        "filters": ["Все", "Игры", "Графика", "Звук", "Приложения"], "category": "Категории проектов",
        "more": "Ещё 8 проектов", "less": "Свернуть", "earlier": "Опыт до 2022 года",
        "stack": ["Интерфейсы", "Сервер", "Графика", "Медиа", "Инфраструктура"],
        "source": "Код", "demo": "Открыть", "play": "Играть", "download": "Скачать", "join": "Вступить",
        "back": "Все проекты", "next": "Следующий проект", "screen": "Скриншот", "zoom": "Увеличить",
        "contact": "Контакты", "profile":"180+ репозиториев на GitHub", "career": "Хабр Карьера",
        "top": "Наверх", "close": "Закрыть", "empty": "Аудио недоступно в этом браузере."
    },
    "en": {
        "name": "Roman Alenichev", "brand": "Portfolio",
        "title": "Roman Alenichev — Senior Fullstack Developer · vicimpa",
        "description": "13+ years in software. I build game engines, 3D editors and multiplayer games with TypeScript. Projects, work history, contacts and PDF résumé.",
        "skip": "Skip to content", "language": "Language", "menu": "Menu",
        "nav": ["Projects", "Experience", "About me", "Contact"],
        "cv": "Download CV", "cat": "Pet the cat",
        "night": "Night mode", "day": "Sunset", "music": "Play music", "mute": "Mute music",
        "filters": ["All", "Games", "Graphics", "Audio", "Apps"], "category": "Project categories",
        "more": "8 more projects", "less": "Show less", "earlier": "Experience before 2022",
        "stack": ["Frontend", "Backend", "Graphics", "Media", "Infrastructure"],
        "source": "Code", "demo": "Launch", "play": "Play", "download": "Download", "join": "Join",
        "back": "All projects", "next": "Next project", "screen": "Screenshot", "zoom": "Enlarge",
        "contact": "Contact", "profile":"180+ repositories on GitHub", "career": "Habr Career",
        "top": "Back to top", "close": "Close", "empty": "Audio is unavailable in this browser."
    },
}
def route(lang, project=None):
    prefix = "/en/" if lang == "en" else "/"
    return prefix + ("projects/" + project["id"] + "/" if project else "")


def head(lang, project=None):
    text = TEXT[lang]
    url = BASE + route(lang, project)
    title = text["title"] if project is None else project["name"] + " — " + project[lang]["title"] + " | " + text["name"]
    description = text["description"] if project is None else project[lang]["description"]
    image = "/assets/" + (project.get("image", "dusk.webp") if project else "dusk.webp")
    locale = "ru_RU" if lang == "ru" else "en_US"
    person = {
        "@type": "Person", "@id": BASE + "/#person", "name": text["name"],
        "alternateName": ["PromiSe####", "vicimpa"],
        "url": BASE + "/", "image": BASE + "/assets/avatar.png",
        "jobTitle": "Senior Fullstack TypeScript Developer",
        "sameAs": ["https://github.com/vicimpa", "https://career.habr.com/vic_dev", "https://t.me/vic_dev"],
        "knowsAbout": ["TypeScript", "WebGL", "Web Audio", "Bun", "React", "SvelteKit"],
    }
    page = {
        "@type": "WebPage", "@id": url + "#page", "url": url, "name": title,
        "description": description, "inLanguage": lang,
        "isPartOf": {"@id": BASE + "/#website"},
        "about": {"@id": BASE + "/#person"},
    }
    graph = [person, {"@type": "WebSite", "@id": BASE + "/#website", "url": BASE + "/", "name": "vicimpa / " + text["brand"], "inLanguage": ["ru", "en"]}, page]
    if project:
        work = {
            "@type": "CreativeWork", "@id": url + "#project", "name": project["name"],
            "description": description, "url": url, "inLanguage": lang,
            "sameAs": project["repository"],
        }
        page["mainEntity"] = {"@id": work["@id"]}
        graph.extend([work, {
            "@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": text["brand"], "item": BASE + route(lang)},
                {"@type": "ListItem", "position": 2, "name": project["name"], "item": url},
            ],
        }])
    alternates = "".join(f'<link rel="alternate" hreflang="{language}" href="{BASE}{route(language, project)}">\n' for language in TEXT)
    structured = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False).replace("<", "\\u003c")
    motion = f'<script defer src="/scene.js?v={VERSIONS["scene.js"]}"></script>' if not project else ""
    terrain = f'<script defer src="/workshop.js?v={VERSIONS["workshop.js"]}"></script>' if project and project["id"]=="kharos" else ""
    city = f'<script defer src="/city.js?v={VERSIONS["city.js"]}"></script>' if not project or project["id"]=="citylabs" else ""
    return f"""<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0b0c16">
<title>{escape(title)}</title>
<meta name="description" content="{escape(description, quote=True)}">
<meta name="author" content="{escape(text['name'])} / PromiSe####">
<link rel="canonical" href="{url}">
{alternates}<link rel="alternate" hreflang="x-default" href="{BASE}{route('ru', project)}">
<meta property="og:type" content="website">
<meta property="og:title" content="{escape(title, quote=True)}">
<meta property="og:description" content="{escape(description, quote=True)}">
<meta property="og:url" content="{url}">
<meta property="og:site_name" content="vicimpa / {text['brand']}">
<meta property="og:locale" content="{locale}">
<meta property="og:locale:alternate" content="{'en_US' if lang == 'ru' else 'ru_RU'}">
<meta property="og:image" content="{BASE}{image}">
<meta property="og:image:alt" content="{escape(project['name'] if project else text['name'], quote=True)}">
<meta name="twitter:card" content="{'summary_large_image' if image else 'summary'}">
<meta name="twitter:title" content="{escape(title, quote=True)}">
<meta name="twitter:description" content="{escape(description, quote=True)}">
<meta name="twitter:image" content="{BASE}{image}">
<link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
<link rel="preload" href="/assets/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
{'<link rel="preload" href="/assets/inter-cyrillic.woff2" as="font" type="font/woff2" crossorigin>' if lang == 'ru' else ''}
<link rel="stylesheet" href="/style.css?v={VERSIONS['style.css']}">
<script type="application/ld+json">{structured}</script>
<script defer src="/languages.js?v={VERSIONS['languages.js']}"></script>
<script defer src="/portfolio.js?v={VERSIONS['portfolio.js']}"></script>
{motion}{terrain}{city}
<script defer src="/demos.js?v={VERSIONS['demos.js']}"></script>
<script defer src="/horizon.js?v={VERSIONS['horizon.js']}"></script>"""


def header(lang, project):
    t = TEXT[lang]
    home = route(lang) if project else ""
    nav = "".join(f'<a href="{home}#{key}">{label}</a>' for key, label in zip(
        ("work", "experience", "about", "contact"), t["nav"]))
    links = []
    for language in TEXT:
        active = ' aria-current="page"' if language == lang else ""
        links.append(f'<a href="{route(language, project)}" lang="{language}" hreflang="{language}"{active}>{language.upper()}</a>')
    return f"""<a class="skip" href="#content">{t['skip']}</a>
<header id="top"><div class="frame bar">
  <a class="brand" href="{home or '#top'}"><img width="40" height="40" src="/assets/mark.svg" alt=""><span>vicimpa<b>_</b></span></a>
  <nav id="nav" aria-label="{t['menu']}">{nav}</nav>
  <div class="tools"><a class="github" href="https://github.com/vicimpa" aria-label="GitHub">{icon('github')}</a>
    <nav class="languages" aria-label="{t['language']}">{'<span>/</span>'.join(links)}</nav>
    <button id="menu" aria-label="{t['menu']}" aria-expanded="false" aria-controls="nav" hidden>{icon('menu')}{icon('close')}</button>
  </div>
</div></header>"""


def cv(lang):
    return f'<a class="btn glass" href="/assets/Roman-Alenichev-{lang}.pdf" download>{TEXT[lang]["cv"]} {icon("download")}</a>'


def footer(lang):
    t = TEXT[lang]
    return f"""<footer id="contact"><div class="frame">
  <h2 class="sr-only">{t['contact']}</h2>
  <a class="address" href="https://t.me/vic_dev">{icon('telegram')} @vic_dev</a>
  <div class="social">
    <a href="https://github.com/vicimpa">GitHub {icon('external')}</a>
    <a href="https://career.habr.com/vic_dev">{t['career']} {icon('external')}</a>
    <a href="https://discord.gg/hellcord">HellCord {icon('external')}</a>
    {cv(lang)}
  </div>
  <div class="end"><span>© 2026 {t['name']}</span><a href="#top">{t['top']} {icon('up')}</a></div>
</div><canvas class="horizon" aria-hidden="true" width="1000" height="200"></canvas></footer>"""


def scene(lang):
    t = TEXT[lang]
    return f"""<div class="scene">
    <div class="dusk"><img src="/assets/dusk.webp" alt="" width="1962" height="801" fetchpriority="high"></div>
    <div class="night"></div><div class="stars" aria-hidden="true"></div>
    <button class="cat" hidden aria-label="{t['cat']}"></button>
  </div>"""


def controls(lang):
    t = TEXT[lang]
    def button(key, label, active, symbol):
        return f'<button id="{key}" aria-label="{t[label]}" title="{t[label]}" data-off="{t[label]}" data-on="{t[active]}" aria-pressed="false">{symbol}</button>'
    equalizer = '<span class="equalizer" aria-hidden="true">' + '<i></i>' * 5 + '</span>'
    return f"""<div class="controls" hidden>
      {button('music','music','mute',equalizer)}
      {button('theme','night','day',icon('moon') + icon('sun'))}
      <span class="audio-error" role="status" hidden>{t['empty']}</span>
    </div>"""


def filters(lang):
    t=TEXT[lang]
    keys=['all','games','graphics','audio','apps']
    buttons=''.join(f'<button data-group="{k}" aria-pressed="{str(k=="all").lower()}">{label}</button>' for k,label in zip(keys,t["filters"]))
    return f'<div class="filters" role="group" aria-label="{t["category"]}" hidden>{buttons}</div>'


def actions(lang, p):
    t = TEXT[lang]
    label = 'play' if p['group']=='games' else 'join' if p['id']=='hellcord' else 'demo'
    url = p.get("demo") or p.get("download")
    caption = LAUNCH[p['id']][lang=='en'] if p['id'] in LAUNCH else t[label]
    launch = f'<a class="launch" href="{url}">{caption} {icon("external")}</a>' if url else ""
    return f"""<div class="links">{launch}<a class="source" href="{p['repository']}">{icon('github')} {t['source']}</a></div>"""


def viewer(lang):
    t = TEXT[lang]
    return f"""<dialog aria-label="{t['screen']}"><form method="dialog"><button class="glass" aria-label="{t['close']}">{icon('close')}</button></form><img alt=""></dialog>"""


def projects(lang):
    t = TEXT[lang]
    works = {p["id"]:p for p in PROJECTS}
    home_order = ("kharos","pixprite","w-nodes","citylabs","openbomber","yummywatch")
    assert set(home_order) == {p["id"] for p in PROJECTS[:FEATURED]}
    spreads = []
    for key in home_order:
        p = works[key]
        title = f'<h3 id="title-{key}"><a href="{route(lang,p)}">{escape(p["name"])} {icon("arrow")}</a></h3>'
        description = f'<p>{escape(INTRO[key][lang=="en"])}</p>{actions(lang,p)}'
        live = f'<div class="example">{preview(lang,key)}</div>'
        if key in ("pixprite", "w-nodes", "citylabs"):
            content = f'{title}{live}<div class="copy">{description}</div>'
        else:
            content = f'<div class="copy">{title}{description}</div>{live}'
        spreads.append(f'<article class="work {key}" data-type="{p["group"]}" aria-labelledby="title-{key}">{content}</article>')
    archive = []
    for p in PROJECTS[FEATURED:]:
        title = f'<h3><a href="{route(lang,p)}">{escape(p["name"])} {icon("arrow")}</a></h3>'
        archive.append(f'<article class="row" data-type="{p["group"]}">{title}<p>{escape(p[lang]["title"])}</p>{actions(lang,p)}</article>')
    return f"""<div class="works">{''.join(spreads)}</div>
<div class="archive" id="archive">{''.join(archive)}</div>
<div class="catalog-end">
  <button class="more" aria-controls="archive" aria-expanded="false" hidden>{icon('plus')}<span>{t['more']}</span><span>{t['less']}</span></button>
  <a href="https://github.com/vicimpa?tab=repositories">{t['profile']} {icon('external')}</a>
</div>{viewer(lang)}"""


def experience(lang):
    t=TEXT[lang]
    jobs=[]
    for job in EXPERIENCE:
        name=job.get('name_en',job['name']) if lang=='en' else job['name']
        skills=f'<small>{job["tags"]}</small>' if job.get('tags') else ''
        jobs.append(f"""<article class="job"><div><h3>{name}</h3><span>{job['years']}</span></div>
        <strong>{job['role']}</strong><p>{job[lang]}</p>{skills}</article>""")
    return f"""<div class="jobs">{''.join(jobs[:4])}
    <details><summary>{icon('plus')} {t['earlier']}</summary>{''.join(jobs[4:])}</details></div>"""


def stack(lang):
    tech = ['TypeScript, React, SvelteKit, Vite', 'Bun, Elysia, MongoDB, Redis',
            'WebGL, GLSL, Three.js, PixiJS', 'Web Audio, WebRTC, WebSocket',
            'Linux, Docker, S3, CI/CD']
    rows = ''.join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k,v in zip(TEXT[lang]['stack'],tech))
    return f'<dl>{rows}</dl>'


def home(lang):
    html=(ROOT / "site" / f"home.{lang}.html").read_text()
    values=dict(SCENE=scene(lang),CONTROLS=controls(lang),DOWN=icon("down"),
                EXTERNAL=icon("external"),CV=cv(lang),FILTER=filters(lang),PROJECTS=projects(lang),
                EXPERIENCE=experience(lang),STACK=stack(lang))
    for k,v in values.items():
        html=html.replace(f'@@{k}@@',v)
    assert '@@' not in html
    return html


def project_page(lang,p):
    t = TEXT[lang]
    key = p["id"]
    data = p[lang]
    next_p = PROJECTS[(PROJECTS.index(p)+1)%len(PROJECTS)]
    details = "".join(f"<p>{escape(s)}</p>" for s in data["details"])
    tags = ' · '.join(escape(tag) for tag in p["tags"])
    media = extra = ""
    if key in INTRO:
        media = preview(lang, key)
    elif p.get("image"):
        media = shot(p["image"],p["name"],p["image_width"],p["image_height"])
    else:
        media = extras(lang,key)
    if key=="kharos":
        extra = (ROOT / "site" / f"terrain.{lang}.html").read_text()
    if key in {"pixprite", "w-nodes", "citylabs", "yummywatch"}:
        images = {
          "pixprite":[("pixprite.png",1440,960),("pixprite-graph.webp",1152,768)],
          "w-nodes":[("wnodes.jpg",1373,792),("work/nodes.jpg",1373,792)],
          "citylabs":[("citylabs.webp",1152,800)],
          "yummywatch":[("work/episodes.webp",1440,900)]
        }[key]
        extra = '<div class="stills">'+''.join(shot(path,f"{t['screen']} · {p['name']} {i+1}",w,h) for i,(path,w,h) in enumerate(images))+'</div>'
        if key=="w-nodes":
            extra+='<div class="patches">'+''.join(f'<a href="https://vicimpa.github.io/w-nodes/#{name}">{name}.wnodes {icon("external")}</a>' for name in ['piano','bells','car'])+'</div>'
    return f"""<article class="frame case {key}">
<a class="text-link" href="{route(lang)}#work">{icon('back')} {t['back']}</a>
<div class="case-body">
  <div class="case-text"><h1>{escape(p['name'])}</h1>
  <p class="summary">{escape(data['description'])}</p>{actions(lang,p)}
  <div class="notes">{details}<small>{tags}</small></div></div>
  <div class="media">{media}</div>
</div>{extra}
<div class="next"><span>{t['next']}</span><a href="{route(lang,next_p)}">{next_p['name']} {icon('arrow')}</a></div>
</article>{viewer(lang)}"""


def render(lang, project):
    return Rendering(f"""<!doctype html>
<html lang="{lang}">
<head>
{head(lang,project)}
</head>
<body class="{'detail' if project else 'home'}">
{header(lang,project)}
<main id="content">
{project_page(lang,project) if project else home(lang)}
</main>
{footer(lang)}
</body>
</html>
""")

urls = []
for project in [None, *PROJECTS]:
    pages = {lang: render(lang, project) for lang in TEXT}
    for lang, other in (("ru", "en"), ("en", "ru")):
        url = route(lang, project)
        target = ROOT/url.lstrip("/")/"index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(pages[lang].with_alternative(pages[other]))
        urls.append(BASE+url)
urls.sort(key=lambda url: url.startswith(BASE+"/en/"))
namespace = "http://www.sitemaps.org/schemas/sitemap/0.9"
register_namespace("", namespace)
sitemap = Element(f"{{{namespace}}}urlset")
for url in urls:
    entry = SubElement(sitemap, f"{{{namespace}}}url")
    SubElement(entry, f"{{{namespace}}}loc").text = url
ElementTree(sitemap).write(ROOT / "sitemap.xml", encoding="utf-8", xml_declaration=True)
(ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nDisallow: /site/\n\nSitemap: {BASE}/sitemap.xml\n")
print(f"Built {len(urls)} pages in RU and EN")
