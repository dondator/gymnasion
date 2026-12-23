# Složí snímky z lista.js do dnes.png, varianty.png a telefon.png: python3 lista-mrizka.py složka-snímků výstup
import sys
from PIL import Image, ImageDraw, ImageFont
IN, OUT = sys.argv[1], sys.argv[2]
F = lambda s, b=1: ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-%s.ttf' % ('Bold' if b else 'Regular'), s)
BG, CARD, DIM = '#071238', '#12276A', '#A9BEF0'
S0, OX, OY = 2504 / 960, 28, 16
im = lambda n: Image.open(f'{IN}/{n}.png').convert('RGB')
M = [('r1', 'Rok 1', 'Les, úsek 2 ze 3'), ('r2', 'Rok 2', 'Velkoměsto, půlka 3 z 8'), ('r4', 'Rok 4', 'dlouhý blok Les + Velkoměsto'), ('rm', 'Rudý měsíc', 'kolo 2, Nad mraky')]
def cap(d, x, y, a, b, s=30):
    d.text((x, y), a, font=F(s), fill='#FFFFFF')
    d.text((x + d.textlength(a, font=F(s)) + 14, y + s * .17), b, font=F(int(s * .8), 0), fill=DIM)
# dnes
w, h, g = 1280, 720, 30
S = Image.new('RGB', (2 * w + 3 * g, 2 * (h + 60) + 2 * g), BG); d = ImageDraw.Draw(S)
for i, (m, a, b) in enumerate(M):
    x, y = g + (i % 2) * (w + g), 20 + (i // 2) * (h + 60 + g // 2)
    cap(d, x, y, a, b, 34); S.paste(im(f'{m}-blok-0').resize((w, h), 1), (x, y + 52))
S.save(OUT + '/dnes.png')
# varianty
V = [('A', 'Jeden pruh', 'Jeden blok od záchytného\nbodu k dalšímu. Vlevo\nkapitola, vpravo co je\nna konci.'),
     ('B', 'Pruh + tečky', 'Jako A, pod pruhem tečky\nvšech záchytných bodů\nroku.'),
     ('C', 'Kroužek', 'Jen kapitola a kroužek,\nkterý se plní.'),
     ('D', 'Bez lišty', 'Nahoře nic. Záchytný bod\npřijede jako praporek\nve světě.\n(celá obrazovka u bodu)'),
     ('E', 'Pruh + praporek', 'A a D dohromady: pruh\nříká jak daleko, praporek\nukáže přesné místo.\n(celá obrazovka u bodu)')]
cw, lw, g = 760, 330, 18
x0, x1, y1 = 300, 860, 190
ch = int(cw * y1 / (x1 - x0)); fh = cw * 9 // 16
S = Image.new('RGB', (lw + 4 * (cw + g) + g, 80 + 3 * (ch + g) + 2 * (fh + g) + 6), BG); d = ImageDraw.Draw(S)
for i, (m, a, b) in enumerate(M): cap(d, lw + i * (cw + g), 24, a, b)
y = 80
for v, n, t in V:
    full = v in 'DE'; H = fh if full else ch
    d.rounded_rectangle((g, y, lw - g, y + H), 18, fill=CARD)
    d.text((g + 18, y + 12), v, font=F(58), fill='#FFD21F')
    d.text((g + 18, y + 80), n, font=F(28), fill='#FFFFFF')
    d.multiline_text((g + 18, y + 122), t, font=F(21, 0), fill=DIM, spacing=7)
    for i, (m, a, b) in enumerate(M):
        q = im(f"{m}-{'cil' if full else 'blok'}-{v}")
        if not full: q = q.crop((int(OX + x0 * S0), OY, int(OX + x1 * S0), int(OY + y1 * S0)))
        S.paste(q.resize((cw, H), 1), (lw + i * (cw + g), y))
    y += H + g
S.save(OUT + '/varianty.png')
# telefon
w, h, g = 844, 390, 24
S = Image.new('RGB', (2 * w + 3 * g, 3 * (h + 52) + g), BG); d = ImageDraw.Draw(S)
for i, (v, n, t) in enumerate([('0', 'Dnes', '')] + V):
    x, y = g + (i % 2) * (w + g), 12 + (i // 2) * (h + 52)
    cap(d, x, y, n if v == '0' else v + '  ' + n, 'rok 2, telefon 844 × 390' if i == 0 else 'těsně po záchytném bodu' if v in 'DE' else '', 26)
    S.paste(im(f"r2-{'cil' if v in 'DE' else 'blok'}-{v}-tel").resize((w, h), 1), (x, y + 38))
S.save(OUT + '/telefon.png')
