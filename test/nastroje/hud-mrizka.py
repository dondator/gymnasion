# Složí snímky z hud.js: python3 hud-mrizka.py složka-snímků výstup
import sys
from PIL import Image, ImageDraw, ImageFont
IN, OUT = sys.argv[1:3]
F = lambda s, b=1: ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-%s.ttf' % ('Bold' if b else 'Regular'), s)
im = lambda n: Image.open(f'{IN}/{n}.png').convert('RGB')
g = 24
def cap(d, x, y, a, b=''):
    d.text((x, y), a, font=F(30), fill='#fff'); d.text((x + d.textlength(a, font=F(30)) + 14, y + 5), b, font=F(24, 0), fill='#A9BEF0')
def new(w, h):
    S = Image.new('RGB', (w, h), '#071238'); return S, ImageDraw.Draw(S)
w = 1500; c = lambda n: (lambda q: q.crop((20, 12, q.width - 20, 390)))(im(n))
ch = round(378 * w / 2520); fh = w * 9 // 16; th = round(w * 390 / 844)
S, d = new(2 * w + 3 * g, 3 * (ch + 60) + 60 + max(fh, th) + g)
T = [('r1', 'Rok 1', 'úsek 2 ze 3'), ('r2', 'Rok 2', 'pasáž 3 z 8'), ('r4', 'Rok 4', 'dlouhá pasáž přes celou kapitolu'), ('rm', 'Rudý měsíc', 'kolo 2'), ('plus', 'Těsně po záchytném bodu', 'nová pasáž, znovu od nuly')]
for i, (n, a, b) in enumerate(T):
    x, y = g + i % 2 * (w + g), 12 + i // 2 * (ch + 60); cap(d, x, y, a, b); S.paste(c(n).resize((w, ch), 1), (x, y + 44))
x, y = 2 * g + w, 12 + 2 * (ch + 60); cap(d, x, y, 'Komín ×3 patří k dárkům')
q = im('r2').crop((40, 20, 640, 330)); hh = ch; ww = round(600 * hh / 310); S.paste(q.resize((ww, hh), 1), (x, y + 44))
d.multiline_text((x + ww + 30, y + 70), 'Trefený komín v řadě dává\nvíc dárků, procenta nemění.\nProto je odznak u dárků.', font=F(28, 0), fill='#fff', spacing=12)
y = 12 + 3 * (ch + 60)
cap(d, g, y, 'Celá obrazovka', 'praporek u záchytného bodu'); S.paste(im('cil').resize((w, fh), 1), (g, y + 44))
cap(d, 2 * g + w, y, 'Telefon 844 × 390', 'rok 2'); S.paste(im('r2-tel').resize((w, th), 1), (2 * g + w, y + 44))
S.save(OUT + '/let.png')
S, d = new(2 * w + 3 * g, 330 + fh + th + 130)
for i, (z, a, b) in enumerate([('ZA', 'A', 'barevný štítek roku'), ('ZB', 'B', 'barevný rámeček obrázku a lem řádku')]):
    x = g + i * (w + g); cap(d, x, 12, a, b); S.paste(im(z).resize((w, fh), 1), (x, 56))
    cap(d, x, fh + 72, a + ' na telefonu', '844 × 390'); S.paste(im(z + '-tel').resize((w, th), 1), (x, fh + 116))
y = fh + th + 140; cap(d, g, y, 'Barvy roků', 'nahoře běžný řádek, dole řádek vlastního hráče; rok 6 a dál zůstává červený'); S.paste(im('stitky'), (g, y + 48))
S.save(OUT + '/zebricek.png')
