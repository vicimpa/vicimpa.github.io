"""One-page résumés. Install reportlab, then run python3 site/resume.py."""
import json
import os
from pathlib import Path
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parent.parent
JOBS = json.loads((ROOT / "site/experience.json").read_text())
PROJECTS = json.loads((ROOT / "site/projects.json").read_text())
FONTS = Path("/System/Library/Fonts/Supplemental")
pdfmetrics.registerFont(TTFont("Body", os.getenv("CV_REGULAR", FONTS/"Arial.ttf")))
pdfmetrics.registerFont(TTFont("Bold", os.getenv("CV_BOLD", FONTS/"Arial Bold.ttf")))
W, H = A4
M = 38
RIGHT = W-M
WIDTH = RIGHT-M
INK, TXT, MUTED, ACCENT, BLUE = "#141625", "#303746", "#58647A", "#BB491D", "#2358A6"
SITE = "https://vicimpa.github.io/"
COPY = {
    "ru": {
        "name":"Роман Аленичев", "role":"Senior Fullstack Developer",
        "summary":"13+ лет в разработке. Пишу на TypeScript, проектирую клиент и сервер. Специализируюсь на графике и приложениях реального времени. Руководил командой разработчиков и дизайнеров.",
        "work":"Опыт работы", "skills":"Технологии", "projects":"Избранные проекты",
        "earlier":"Иннополис, Tech Innovations, Axis Dev, WebCraft Studio",
        "early":"Руководил веб-командой. Разрабатывал биллинг для сети фитнес-клубов, видеоредактор новостей и мобильные приложения.",
        "open":"Открыть портфолио", "community":"Основал HellCord в 2021 году. В сообществе уже больше 3 700 участников.",
        "link":"Все проекты и демо", "stack":["Интерфейсы","Сервер","Графика и звук"],
        "cases":[
            "Браузерная RTS с сетевой игрой, процедурной генерацией карт и симуляцией экономики. Графику и звук генерирует код.",
            "Редактор пиксель-арта и анимации для браузера, macOS, Windows и Linux. Реализовал игровой риг, собственный формат файлов и интеграцию с MCP.",
            "Онлайн-аркада на 32 игрока. Разработал игровой движок на TypeScript, сетевой протокол поверх WebSocket и интеграцию с Discord Activities."
        ]
    },
    "en": {
        "name":"Roman Alenichev", "role":"Senior Fullstack Developer",
        "summary":"13+ years in software engineering. I build full-stack TypeScript applications with a focus on graphics and real-time systems. I have led a cross-functional team of developers and designers.",
        "work":"Work experience", "skills":"Technical skills", "projects":"Selected projects",
        "earlier":"Innopolis, Tech Innovations, Axis Dev, WebCraft Studio",
        "early":"Led a web team. Built a billing platform for a fitness chain, a news video editor and mobile applications.",
        "open":"View portfolio", "community":"In 2021 I founded HellCord, a developer community with 3,700+ members.",
        "link":"All projects and demos", "stack":["Frontend","Backend","Media"],
        "cases":[
            "Multiplayer browser RTS featuring procedural maps, an economy simulation and code-generated graphics and sound.",
            "Pixel art and animation editor for web, macOS, Windows and Linux. Built a character rig, a custom file format and MCP integration.",
            "Online arcade game for up to 32 players. Built a TypeScript engine, a protocol over WebSocket and a Discord Activities integration."
        ]
    }
}

def build(lang):
    c = Canvas(str(ROOT/"assets"/f"Roman-Alenichev-{lang}.pdf"),pagesize=A4,invariant=True,pageCompression=1)
    t = COPY[lang]
    home = SITE + ("en/" if lang=="en" else "")
    c.setAuthor(t['name'])
    c.setTitle(t['name'] + " — " + t['role'])
    c.setSubject("TypeScript · WebGL · 3D · Multiplayer")

    def line(x,y,value,size=10,font="Body",color=TXT,url=None,align="left"):
        w=pdfmetrics.stringWidth(value,font,size)
        if align=="right":
            x-=w
        assert x+w<=RIGHT+1,(value,x+w)
        c.setFillColor(HexColor(color))
        c.setFont(font,size)
        c.drawString(x,H-y,value)
        if url:
            c.linkURL(url,(x,H-y-3,x+w,H-y+size),relative=0,thickness=0)
        return x+w

    def paragraph(x,y,value,size=10.9,leading=15.6):
        for row in simpleSplit(value,"Body",size,RIGHT-x):
            line(x,y,row,size)
            y+=leading
        return y

    def rule(x,y):
        c.setLineWidth(.65)
        c.setStrokeColor(HexColor("#D7DCE6"))
        c.line(x,H-y,RIGHT,H-y)

    def title(y,key):
        x=line(M,y,t[key],15.5,"Bold",INK)
        rule(x+14,y-4)
        return y+26

    x=line(M,54,t['name'],29,"Bold",INK)
    c.setFillColor(HexColor("#F18245"))
    c.rect(x+5,H-54,5.6,5.6,stroke=0,fill=1)
    line(M,77,t['role'],14.8,"Bold",ACCENT)
    for i,(label,url) in enumerate([
        ("t.me/vic_dev", "https://t.me/vic_dev"), ("github.com/vicimpa","https://github.com/vicimpa"),
        ("career.habr.com/vic_dev","https://career.habr.com/vic_dev"), ("vicimpa.github.io",home)
    ]):
        line(RIGHT,31+14.5*i,label,10,"Bold" if not i else "Body",BLUE,url,"right")
    y=paragraph(M,105,t["summary"],11.2,15.6)
    y=title(y+20,"skills")
    for label,tech in zip(t["stack"],[
        "TypeScript, React, SvelteKit, Vite, Tauri",
        "Bun, Elysia, MongoDB, Redis, WebSocket, Linux, Docker",
        "WebGL, Three.js, PixiJS, GLSL, Web Audio, WebRTC"
    ]):
        line(M,y,label,10.4,"Bold",MUTED)
        line(M+108,y,tech,10.5)
        y+=17
    y=title(y+20,"work")
    for job in JOBS[:4]:
        name=job.get("name_en",job["name"]) if lang=="en" else job["name"]
        x=line(M,y,name,11.8,"Bold",INK)
        line(x+10,y,job["role"],10.3,"Body",MUTED)
        line(RIGHT,y,job["years"],10.4,"Bold",MUTED,align="right")
        y=paragraph(M,y+18,job[lang])+14
    line(M,y,t["earlier"],11.4,"Bold",INK)
    line(RIGHT,y,"2013–2022",10.4,"Bold",MUTED,align="right")
    y=paragraph(M,y+18,t["early"])+20
    y=title(y,"projects")
    for p,copy in zip(PROJECTS,t["cases"]):
        line(M,y,p["name"],11.4,"Bold",BLUE,home+"projects/"+p["id"]+"/")
        y=paragraph(M+95,y,copy,10.7,15.2)+12
    line(M,y+3,t['community'],10.7,"Bold",INK,"https://github.com/hellcord")
    assert y<774,y
    rule(M,788)
    line(M,808,"TypeScript   /   WebGL   /   GameDev",10,"Bold",MUTED)
    line(RIGHT,808,t["link"]+"    vicimpa.github.io",10.1,"Bold",BLUE,home+"#work","right")
    c.showPage()
    c.save()
    print(lang,"last baseline",round(y+3,1))

for lang in COPY:
    build(lang)
