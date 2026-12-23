# Složí snímky z lista2.js: python3 lista2-mrizka.py složka-snímků výstup
import sys, os
from PIL import Image, ImageDraw, ImageFont
IN, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
F = lambda s, b=1: ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-%s.ttf' % ('Bold' if b else 'Regular'), s)
BG, CARD, DIM, Y = '#071238', '#12276A', '#A9BEF0', '#FFD21F'
im = lambda n: Image.open(f'{IN}/{n}.png').convert('RGB')
S0, OX, OY = 2504 / 960, 28, 16
crop = lambda q, x0, x1, y1: q.crop((int(OX + x0 * S0), OY, int(OX + x1 * S0), int(OY + y1 * S0)))
def cap(d, x, y, a, b, s=30):
    d.text((x, y), a, font=F(s), fill='#FFFFFF')
    d.text((x + d.textlength(a, font=F(s)) + 14, y + s * .17), b, font=F(int(s * .8), 0), fill=DIM)
def card(d, x, y, w, h, v, n, t):
    d.rounded_rectangle((x, y, x + w, y + h), 18, fill=CARD)
    d.text((x + 18, y + 10), v, font=F(50), fill=Y); d.text((x + 18, y + 68), n, font=F(27), fill='#FFFFFF')
    d.multiline_text((x + 18, y + 106), t, font=F(21, 0), fill=DIM, spacing=6)
M = [('r1', 'Rok 1', 'Vesnice, úsek 2 ze 3'), ('r2', 'Rok 2', 'Cesta do centra, 3 z 8'), ('r4', 'Rok 4', 'dlouhý blok Les + Velkoměsto'), ('rm', 'Rudý měsíc', 'kolo 2, Nad mraky')]
# lista.png
cw, lw, g = 760, 350, 18; ch = int(cw * 150 / 560); fw = 2 * cw + g; fh = fw * 9 // 16
V = [('C2', 'Kroužek', 'Vlevo pasáž, kterou letíš,\nv kroužku ta, která přijde.\nKroužek se plní.'), ('E2', 'Pruh + praporek', 'Obrázky pasáží na obou\nkoncích, praporek jen\nve světě (viz níž).'), ('E3', 'Pruh + tečky', 'Jako E2, pod pruhem\ndrobné tečky celého roku.')]
S = Image.new('RGB', (lw + 4 * (cw + g) + g, 80 + 3 * (ch + g) + 50 + fh + g), BG); d = ImageDraw.Draw(S)
for i, (m, a, b) in enumerate(M): cap(d, lw + i * (cw + g), 24, a, b)
y = 80
for v, n, t in V:
    card(d, g, y, lw - 2 * g, ch, v, n, t)
    for i, (m, a, b) in enumerate(M): S.paste(crop(im(f'{m}-blok-{v}'), 300, 860, 150).resize((cw, ch), 1), (lw + i * (cw + g), y))
    y += ch + g
for i, (v, m, b) in enumerate([('E2', 'r1', 'rok 1, praporek přijíždí se záchytným bodem'), ('E3', 'r2', 'rok 2, totéž s tečkami')]):
    x = lw + i * (fw + g); cap(d, x, y + 4, v, b); S.paste(im(f'{m}-cil-{v}').resize((fw, fh), 1), (x, y + 48))
S.save(OUT + '/lista.png')
# telefon
w, h, g = 1266, 585, 24
S = Image.new('RGB', (2 * w + 3 * g, 2 * (h + 56) + g), BG); d = ImageDraw.Draw(S)
for i, (v, n) in enumerate([('C2', 'větší kroužek (vybraný)'), ('C2m', 'menší kroužek, pro srovnání'), ('E2', 'pruh s obrázky'), ('E3', 'pruh s obrázky a tečkami')]):
    x, y = g + (i % 2) * (w + g), 12 + (i // 2) * (h + 56)
    cap(d, x, y, v[:2], n + ' – rok 2, telefon 844 × 390', 28); S.paste(im(f'r2-blok-{v}-tel').resize((w, h), 1), (x, y + 42))
S.save(OUT + '/lista-telefon.png')
# pasáže
P = [Image.open(f'{IN}/p{i}.png').convert('RGBA') for i in range(13)]
N1 = ['Les', 'Vesnice', 'Vánice', 'Předměstí', 'Centrum', 'Mrakodrapy', 'Oblaka', 'Bouře', 'Hvězdná noc', 'Ledové kry', 'Polární záře', 'Santova dílna']
N2 = {0: 'Lesem ke vsi', 1: 'Vsí do vánice', 3: 'Cesta do centra', 5: 'Mezi mrakodrapy', 6: 'Oblaky do bouře', 7: 'Bouří ke hvězdám', 9: 'Kry pod září', 11: 'Domů do dílny'}
CH = ['Zasněžený les', 'Velkoměsto', 'Nad mraky', 'Severní pól']
W, H = 2080, 1010
S = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(S)
for c in range(4):
    x = 30 + c * 510; d.rounded_rectangle((x, 24, x + 490, 384), 22, fill=CARD); d.text((x + 20, 40), CH[c], font=F(30), fill='#FFFFFF')
    for k in range(3):
        i = c * 3 + k; q = P[i].resize((136, 128), 1); X = x + 20 + k * 156; S.paste(q, (X, 92), q)
        mid = X + 68
        d.text((mid, 238), N1[i], font=F(20), fill='#FFFFFF', anchor='mt')
        if i in N2:
            d.text((mid, 274), 'rok 2:', font=F(17, 0), fill=DIM, anchor='mt')
            a, b = N2[i].rsplit(' ', 1); d.multiline_text((mid, 296), a + '\n' + b, font=F(18), fill=Y, anchor='ma', align='center', spacing=4)
def row(y, t, s, ws):
    cap(d, 30, y, t, s, 26)
    x = 30
    for i in range(13):
        q = P[i].resize((ws, round(ws * 60 / 64)), 1); S.paste(q, (x, y + 44), q); x += ws + (24 if i % 3 == 2 else 10)
row(410, 'Počítač, skutečná velikost', 'čtvereček v C2 na 1280 × 720 (poslední = domov na konci roku)', 55)
row(530, 'Telefon, skutečná velikost', 'čtvereček v C2 na 844 × 390', 29)
cap(d, 30, 640, 'Totéž z telefonu, 4× přiblížené', '', 26)
x = 30
for i in range(13):
    q = P[i].resize((29, 27), 1).resize((116, 108), 0); bgp = Image.new('RGBA', q.size, BG); bgp.alpha_composite(q); S.paste(bgp, (x, 690)); x += 124 + (30 if i % 3 == 2 else 6)
cap(d, 30, 850, 'Lišta na telefonu (C2, E2), 3×', '', 26)
r = im('r2-blok-C2-tel'); cx = r.width // 2; S.paste(r.crop((cx - 130, 0, cx + 130, 84)).resize((390, 126), 1), (480, 830))
r = im('r2-blok-E2-tel'); S.paste(r.crop((cx - 230, 0, cx + 230, 84)).resize((690, 126), 1), (900, 830))
S.save(OUT + '/pasaze.png')
# skóre
fw, g = 1500, 24; fh = int(fw * 130 / 960)
S = Image.new('RGB', (2 * fw + 3 * g, 3 * (fh + 62) + 60 + 760), BG); d = ImageDraw.Draw(S)
T = [('sk-S1', 'S1', 'body tohoto letu od nuly + kroužek C2 (doporučeno)'), ('sk-S2', 'S2', 'procento pasáže + C2: totéž se ukazuje dvakrát'), ('sk-S2b', 'S2 bez kroužku', 'procento jen vlevo, nahoře jen „odkud > kam“'), ('sk-S2c', 'S2 po záchytném bodu', '„+1 pasáž“ a znovu od 0 %'), ('sk-S1-tel', 'S1 telefon', '844 × 390'), ('sk-S2-tel', 'S2 telefon', '844 × 390, bez kroužku')]
for i, (n, a, b) in enumerate(T):
    x, y = g + (i % 2) * (fw + g), 14 + (i // 2) * (fh + 62); cap(d, x, y, a, b)
    q = im(n)
    if 'tel' in n: q = q.crop((150, 0, 1520, int(1370 * 130 / 960)))
    else: q = crop(q, 0, 958, 130)
    S.paste(q.resize((fw, fh), 1), (x, y + 44))
y = 3 * (fh + 62) + 20
for i, (z, b) in enumerate([('Z1', 'rok · pasáž · procenta'), ('Z2', 'číslo roku, obrázek a pruh')]):
    x = g + i * (fw + g); cap(d, x, y, 'Ž' + z[1], b); q = im(z).crop((50, 30, 2460, 930)); S.paste(q.resize((fw, int(fw * 900 / 2410)), 1), (x, y + 48))
S = S.crop((0, 0, S.width, y + 48 + int(fw * 900 / 2410) + g)); S.save(OUT + '/skore.png')
