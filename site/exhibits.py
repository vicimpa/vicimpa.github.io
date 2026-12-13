"""Media for the portfolio. Each example also works on its own project page."""
from html import escape
from icons import icon

INTRO = {
    'kharos': (
        'В моей стратегии завод может встать, даже если руда совсем рядом. Дело в том, как ты связал шахты, склады и производство. Карты, графику и звук здесь генерирует код.',
        'In my strategy game a factory can grind to a halt even with ore next door. It depends on how you connect the mines, depots and production lines. Code generates the maps, graphics and sound.'),
    'pixprite': (
        'Мне нужен был редактор, в котором можно и нарисовать персонажа, и настроить ему скелет. А это маяк из примеров Pixprite. В нём пять слоёв и восемь кадров.',
        'I wanted to draw and rig a character in the same editor. This lighthouse comes from the Pixprite examples. Five layers, eight frames.'),
    'w-nodes': (
        'Раньше я работал звукорежиссёром. Теперь собираю синтезаторы из генераторов и фильтров в своём редакторе. Сыграй одну ноту на клавишах и сравни, как она звучит на синусе и на пиле.',
        'I used to work as a sound engineer. Now I build synths by wiring oscillators and filters together in my own editor. Play the same key with a sine wave and a sawtooth and listen to the difference.'),
    'openbomber': (
        'Я написал движок и сетевой протокол для аркады на 32 игрока. В каждом раунде меняются карта и погода. На снегу даже остаются следы.',
        'I wrote the engine and network protocol for a 32-player arcade game. Each round brings a different map and weather. You even leave footprints in the snow.'),
    'citylabs': (
        'В этом квартале Весперы 58 зданий. Я взял их контуры и высоты из файла города и отрисовал в свете за окном. В самом редакторе можно проложить дороги и выгрузить сцену в GLB.',
        'This block of Vespera has 58 buildings. I took their footprints and heights from the city file and lit them to match the sky outside my window. In the editor you can lay roads and export the scene as a GLB.'),
    'yummywatch': (
        'Мой плеер для аниме запоминает серию и секунду, на которой ты остановился. Для Discord я сделал интеграцию, которая выводит обложку и прогресс просмотра прямо в профиль.',
        'My anime player remembers where you stopped, right down to the second. I also built a Discord integration that puts the cover art and playback progress on your profile.'),
}
LAUNCH = {
    'kharos': ('Играть в Kharos', 'Play Kharos'), 'openbomber': ('Играть онлайн', 'Play online'),
    'citylabs': ('Открыть редактор', 'Open editor'), 'pixprite': ('Открыть Pixprite', 'Open Pixprite'),
    'w-nodes': ('Собрать свой звук', 'Open the synth'), 'yummywatch': ('Скачать плеер', 'Download player')
}


def shot(path, label, w, h, extra=''):
    label = escape(label, quote=True)
    return (f'<a class="shot" href="/assets/{path}" {extra}>'
            f'<img loading="lazy" decoding="async" src="/assets/{path}" width="{w}" height="{h}" alt="{label}">{icon("expand")}</a>')


def gallery(lang, key):
    en = lang == 'en'
    pictures = {
        'kharos': [('kharos.webp','База','Base'), ('kharos-night.webp','Ночью','Night'), ('work/battle.webp','В лесу','Forest')],
        'openbomber': [('openbomber.webp','Осень','Autumn'), ('openbomber-night.webp','Ночь','Night'),
                       ('work/circle.webp','Круг','Circle'), ('work/cross.webp','Крест','Cross'), ('work/diamond.webp','Ромб','Diamond')]
    }[key]
    frames, buttons = [], []
    for i, (path,ru,eng) in enumerate(pictures):
        label = eng if en else ru
        frames.append(shot(path, label, 1152, 648, '' if not i else 'hidden'))
        buttons.append(f'<button type="button" aria-pressed="{str(not i).lower()}">{label}</button>')
    group = ('Game views' if en else 'Виды карты') if key=='kharos' else ('Arenas' if en else 'Арены')
    return f"""<figure class="gallery">
  <div class="photos">{''.join(frames)}</div>
  <figcaption class="options" role="group" aria-label="{group}" hidden>{''.join(buttons)}</figcaption>
</figure>"""


def lighthouse(lang):
    en=lang=='en'
    frames=''.join(f'<button type="button" aria-label="{"Frame" if en else "Кадр"} {i+1}" aria-pressed="{str(not i).lower()}"></button>' for i in range(8))
    return f"""<figure class="beacon">
  <div class="beacon-art"><img loading="lazy" src="/assets/pixprite.png" width="1440" height="960" alt="Pixprite">
  <canvas width="128" height="96" hidden aria-label="{"Lighthouse on an island" if en else "Маяк на острове"}"></canvas></div>
  <figcaption><div class="film" hidden><button type="button" class="run" aria-label="{"Play animation" if en else "Воспроизвести анимацию"}" aria-pressed="false">{icon('play')}{icon('pause')}</button>
  <div class="frames">{frames}</div></div><a download href="/assets/work/beacon.pixprite">beacon.pixprite {icon('download')}</a></figcaption>
</figure>"""


def synth(lang):
    en=lang=='en'
    notes=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B','C']
    keys = []
    pos=0
    for i,note in enumerate(notes):
        sharp = len(note)>1
        place = f' style="left:{pos*12.5}%"' if sharp else ''
        keys.append(f'<button type="button" class="{"black" if sharp else "white"}" aria-label="{note}{5 if i==12 else 4}"{place}></button>')
        if not sharp:
            pos+=1
    shapes=[('sine','Синус','Sine'),('triangle','Треугольник','Triangle'),('sawtooth','Пила','Sawtooth')]
    choices=''.join(f'<button type="button" data-wave="{shape}" aria-pressed="{str(i==0).lower()}">{eng if en else ru}</button>' for i,(shape,ru,eng) in enumerate(shapes))
    return f"""<figure class="synth">
  <a class="wiring" href="https://vicimpa.github.io/w-nodes/#piano"><img loading="lazy" src="/assets/work/nodes.jpg" width="1373" height="792" alt="WebAudio Nodes"></a>
  <div class="instrument" hidden>
    <canvas width="560" height="112" aria-hidden="true"></canvas>
    <div class="keyboard" role="group" aria-label="{"Play notes from C4 to C5" if en else "Сыграть ноты от до первой октавы до до второй"}">{''.join(keys)}</div>
    <div class="options" role="group" aria-label="{"Waveform" if en else "Форма волны"}">{choices}</div>
    <small role="status" hidden>{"Audio unavailable" if en else "Звук недоступен"}</small>
  </div>
</figure>"""


def district(lang):
    en=lang=='en'
    hint='Drag to rotate' if en else 'Потяни, чтобы повернуть'
    return f"""<figure class="district">
  <img loading="lazy" width="1152" height="800" src="/assets/citylabs.webp" alt="City Labs">
  <canvas width="640" height="456" role="slider" aria-label="{"Rotate Vespera" if en else "Вращение Весперы"}" aria-valuemin="0" aria-valuemax="359" aria-valuenow="0" tabindex="0" hidden></canvas>
  <figcaption hidden><button type="button" aria-label="{"Rotate left" if en else "Повернуть влево"}">{icon('back')}</button><span>{hint}</span><button type="button" aria-label="{"Rotate right" if en else "Повернуть вправо"}">{icon('arrow')}</button></figcaption>
</figure>"""


def screens(lang):
    en = lang=='en'
    return ('<figure class="devices">'+shot("yummywatch.webp","YummyWatch · "+("Home" if en else "Главная"),1152,720)
            +shot("work/mobile.webp","YummyWatch · "+("Collection" if en else "Коллекция"),780,1688)+'</figure>')


def preview(lang, key):
    if key in ['kharos','openbomber']:
        visual=gallery(lang,key)
        if key=='openbomber':
            visual += '<img class="cast" width="1074" height="111" src="/assets/work/heroes.png" loading="lazy" alt="">'
        return visual
    return {'pixprite':lighthouse,'w-nodes':synth,'citylabs':district,'yummywatch':screens}[key](lang)


def extras(lang, key):
    en=lang=='en'
    if key=='particles':
        return f"""<figure class="particles"><canvas width="520" height="335" hidden aria-label="vicimpa"></canvas>
          <img loading="lazy" src="/assets/mark.svg" width="144" height="144" alt="vicimpa">
          <figcaption hidden>{"Move your pointer over the portrait" if en else "Проведи по портрету"}</figcaption></figure>"""
    if key=='audio':
        return synth(lang)
    if key=='graph-calc':
        return f"""<figure class="plot">
          <canvas width="620" height="360" hidden aria-label="sin(x · k) · cos(x)"></canvas>
          <label hidden>sin(x · <output>2</output>) · cos(x)<input type="range" min="1" max="9" value="2" step="0.25" aria-label="{"Frequency" if en else "Частота"}"></label>
          {shot("work/graph.webp","GraphCalc",1485,917)}</figure>"""
    if key=='toolkit':
        labels=['Vector math','Signals in React','Keyboard input','Serialization'] if en else ['Векторная математика','Сигналы в React','Ввод с клавиатуры','Сериализация']
        return '<div class="packages">'+''.join(f'<a href="https://www.npmjs.com/package/@vicimpa/{pkg}"><code>@vicimpa/{pkg}</code><span>{label}</span>{icon("external")}</a>' for pkg,label in zip(['glm','rsp','keyboard','data-pack'],labels))+'</div>'
    if key=='hellcord':
        return f"""<div class="community"><img src="/assets/work/hellcord.png" width="72" height="72" alt="HellCord"><a href="https://www.youtube.com/@hellcord-server">{"My videos on YouTube" if en else "Мои видео на YouTube"} {icon("external")}</a></div>"""
    if key=='my-player':
        return shot('work/player.webp','My-Player',1128,734)
    if key=='chatroulette':
        return shot('work/chat.webp','Chatroulette',1919,1049)
    return ''
