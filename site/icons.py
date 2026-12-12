"""Stroke icons and small, hand-drawn pixel sprites for the portfolio."""
PATHS = {
    'down': 'M12 4v16m-7-7 7 7 7-7',
    'up': 'M12 20V4m-7 7 7-7 7 7',
    'arrow': 'M4 12h16m-7-7 7 7-7 7',
    'back': 'M20 12H4m7-7-7 7 7 7',
    'external': 'M5 19 19 5M6 5h13v13',
    'download': 'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
    'expand': 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    'shrink': 'M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4',
    'moon': 'M20.94 13.04A9 9 0 0 1 10.96 3.06a9 9 0 1 0 9.98 9.98zM18 3v4m-2-2h4',
    'sun': 'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    'menu': 'M3 7h18M3 16h18',
    'close': 'M5 5l14 14m0-14L5 19',
    'plus': 'M5 12h14M12 5v14',
    'telegram': 'm21 3-3.4 17-7.3-5.8L17 7.5 7.3 13 3 11.6z',
    'play': 'M6 4v16l13-8z'
}
GITHUB = ('M12 .7A11.55 11.55 0 0 0 8.35 23.2c.58.1.79-.25.79-.56l-.02-2.15c-3.21.7-3.89-1.36-3.89-1.36-.53-1.34-1.29-1.69-1.29-1.69-1.06-.72.08-.71.08-.71 1.17.08 1.78 1.19 1.78 1.19 1.03 1.77 2.71 1.26 3.37.97.1-.75.4-1.26.74-1.55-2.56-.29-5.26-1.28-5.26-5.71 0-1.26.45-2.29 1.19-3.1-.12-.29-.51-1.46.11-3.06 0 0 .97-.31 3.18 1.18a11.07 11.07 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.62 1.6.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.44-2.7 5.41-5.28 5.7.42.36.79 1.06.79 2.14l-.01 3.17c0 .31.2.67.8.56A11.55 11.55 0 0 0 12 .7Z')

def icon(key):
    attr = 'fill="currentColor"' if key == 'github' else 'fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"'
    path = GITHUB if key == 'github' else PATHS[key]
    return f'<svg class="icon i-{key}" aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" {attr}><path d="{path}"/></svg>'

SPRITES = {
    'terminal': [
        ('#8170df', 'M1 4h18v13H1zM2 3h16v15H2z'),
        ('#c4acff', 'M2 3h16v1H2zM1 4h1v11H1zM2 5h16v1H2z'),
        ('#292153', 'M3 6h14v9H3z'),
        ('#ece0ff', 'M4 4h1v1H4zm2 0h1v1H6zM5 8h2v1H5zM6 9h2v1H6zm1 1h2v1H7zm-1 1h2v1H6zm-1 1h2v1H5zm5 0h4v1h-4z')
    ],
    'box': [
        ('#438ace','M2 6h16v9h-2v1h-2v1h-2v1H8v-1H6v-1H4v-1H2z'),
        ('#7ecaff','M2 5h2V4h2V3h2V2h4v1h2v1h2v1h2v2h-2v1h-2v1h-2v1H8V9H6V8H4V7H2z'),
        ('#285994','M10 10h2V9h2V8h2V7h2v8h-2v1h-2v1h-2v1h-2z'),
        ('#c5ecff','M4 6h2V5h2V4h2V3h2v1h-2v1H8v1H6v1H4zM8 9h2v8H8zM6 8h2v1H6zM4 7h2v1H4zM2 6h2v1H2z'),
        ('#21487a','M11 4h2v1h2v1h-2v1h-2v1H9v1H7V8H5V7h2V6h2V5h2zM5 9h2v4H5z')
    ],
    'game': [
        ('#f27959', 'M3 5h14v1h1v2h1v5h1v3h-1v1h-3v-1h-1v-2H5v2H4v1H1v-1H0v-3h1V8h1V6h1z'),
        ('#ffbe77', 'M3 5h5v1h4V5h5v2h1v3h1v4h-3v-1h-2v-1H6v1H4v1H1v-4h1V7h1z'),
        ('#ffe2a9', 'M3 5h5v1H3zM12 5h5v1h-5zM2 6h1v2H2zM1 8h1v3H1z'),
        ('#522547', 'M4 7h2v1h1v2H6v1H4v-1H3V8h1zM9 10h2v1H9zM15 7h2v2h-2zM13 9h2v2h-2z')
    ],
    'people': [
        ('#409e92','M3 5h3v1h1v4H2V6h1zM1 12h1v-1h5v5H0v-3h1zm13-7h3v1h1v4h-5V6h1zm-1 6h5v1h1v1h1v3h-7z'),
        ('#122f38','M7 5h6v6h1v1h1v5H5v-5h1v-1h1z'),
        ('#68dbb3','M8 4h4v1h1v4h-1v1H8V9H7V5h1zM7 11h6v1h1v1h1v4H5v-4h1v-1h1z'),
        ('#bafad7','M8 4h4v1H8zM7 5h1v3H7zM7 11h5v1H7zM6 12h1v1H6zM5 13h1v2H5zM3 5h2v1H3zM15 5h2v1h-2z')
    ]
}

def sprite(key):
    paths=''.join(f'<path fill="{color}" d="{d}"/>' for color,d in SPRITES[key])
    return f'<svg width="44" height="44" viewBox="0 0 20 20" aria-hidden="true" shape-rendering="crispEdges">{paths}</svg>'
