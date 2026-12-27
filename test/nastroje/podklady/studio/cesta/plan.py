# Zdroj dat pro stránku cesty. Spusť: python3 plan.py && python3 build.py
# Položka = "text|kdo" (D = Dominik, C = Claude, S = Spolu). Nové položky přidávej NA KONEC kroku, aby se neposunula id odškrtnutých.
import json
W = {"D": "Dominik", "C": "Claude", "S": "Spolu"}
def U(id, eb, name, goal, main, steps, gate=None):
    out = {"id": id, "eb": eb, "name": name, "goal": goal, "main": main, "steps": []}
    if gate: out["gate"] = gate
    for sid, sname, note, items in steps:
        out["steps"].append({"id": id + "." + sid, "name": sname, "note": note,
            "items": [{"id": "%s.%s.%d" % (id, sid, i), "t": t.rsplit("|", 1)[0], "w": W[t.rsplit("|", 1)[1]]} for i, t in enumerate(items)]})
    return out
V = "Vedle cesty"
plan = [
U("hotovo", "Základ", "Co už stojí", "Hotovo k 25. 12. 2026", False, [
  ("hra", "Hra je venku", "Vánoční rozvážka běží od 24. 12. 2026 v prohlížeči na mobilu i počítači.", [
    "Vánoční rozvážka spuštěná 24. 12.|S", "Učitelská stránka se statistikami|C", "Vlastní odkaz pro každou vlnu hráčů|C",
    "Zpráva žákům přes Teams 25. 12.|D", "Nahrávky z hraní pro videa|D"]),
  ("test", "Čeká ve zkušební verzi", "Postavené a vyzkoušené, do ostré hry půjdou v updatech.", [
    "Odměny za nahlášené chyby|C", "Okno Co je nového|C", "Nový obchod: Dílna|C", "Nový obchod: Šatna|C"]),
  ("plan", "Plán studia", None, [
    "Cíle, rozpočet a hranice domluvené|S", "Research se zdroji|C", "Plán studia a pravidla|C", "Tahle cesta|C",
    "Rozhodnuto 25. 12.: start 18. 3. 2027, jméno studia zůstává, kosmetika za ceny v korunách|D"]),
]),
U("f0", "Fáze 0", "Tichý test", "25. 12. – 17. 1.", True, [
  ("vlny", "První vlny hráčů", "Každá vlna má vlastní odkaz, takže je vidět, odkud kdo přišel.", [
    "Poslat odkaz přátelům a rodině|D", "Příspěvek s příběhem do české skupiny|D", "Večer 25. 12. poslat snímek učitelské stránky|D",
    "4.–6. 1. ukázat hru ve třídách: pět minut na projektoru a QR kód|D", "Poprosit pár žáků, ať odkaz pošlou do třídní skupiny|D", "Obrázek k příspěvku s QR kódem|S"]),
  ("mereni", "Měření návratnosti", "Bez těchhle čísel nejde projít žádnou bránou. Data už server má, chybí je jen spočítat a ukázat.", [
    "Návrat druhý den a po týdnu podle zdroje na učitelské stránce|C", "Kolik lidí odehraje první minutu a 10 letů|C",
    "Pustit SQL pro měření podle postupu|D", "Každou neděli zapsat čísla do plánu|S"]),
  ("pozor", "Pozorování prvních her", "Pět pozorování odhalí většinu problémů. Jen se dívej a nic neraď.", [
    "Vybrat pět žáků, kteří hru neznají|D", "Sledovat jejich první minuty a zapsat, kde se zasekli|D", "Poslat poznámky|D",
    "Seznam oprav prvních minut podle poznámek|C"]),
  ("klip", "Krátké video", "Stříháš ty v CapCutu nebo DaVinci Resolve. Claude dodává jen čisté záběry ze hry a zvuky. Velké trailery jsou odložené.", [
    "Čisté záběry ze hry a zvuky pro střih|C", "Sestříhat krátké video|D", "Přidat ke skupinovému příspěvku|D"]),
  ("brana", "Brána 1", "Když neprojde: opravit první minuty a měřit znovu do 31. 1. Když ani potom ne, veřejná verze se nestaví.", [
    "17. 1. vyhodnotit čísla a poznámky z pozorování|S", "Rozhodnout: pokračovat, opravit, nebo skončit|D"]),
], gate="17. 1. projde, když aspoň polovina registrovaných odletí 10 letů, druhý den se vrátí asi 20 %, po týdnu asi 8 % a nikdo z pěti pozorovaných neskončí do dvou minut."),
U("f1", "Fáze 1", "Základ veřejné verze", "4. 1. – 7. 2.", True, [
  ("host", "Hraní bez registrace", "Cizí člověk se kvůli jedné hře neregistruje a Reddit ani portály takovou hru nepřijmou.", [
    "Návrh obrazovek: hraj hned, účet až pro žebříček|C", "Schválit návrh|D",
    "Postup hosta uložený v zařízení a převod do účtu při registraci|C", "Vyzkoušet na telefonu i počítači|D"]),
  ("prvni", "První minuta", "Úspěšné webové hry udrží 80 % příchozích aspoň minutu.", [
    "Viditelná nápověda ovládání|C", "První úsek, ve kterém se nedá prohrát|C", "„Znovu“ jedním klepnutím do dvou vteřin|C",
    "Jednodušší obrazovka po letu|C", "Schválit obrázky a vyzkoušet|D"]),
  ("en", "Angličtina", "Podmínka pro Reddit, itch.io i CrazyGames.", [
    "Všechny texty hry do jednoho slovníku|C", "Anglický překlad|C", "Projít anglické texty|D", "Přepínač jazyka v nastavení|C"]),
  ("jmeno", "Jméno a adresa", "Přesun na novou adresu je nejlevnější teď, dokud je hráčů málo.", [
    "Ověřit ochranné známky kolem slova Ostrakon|C", "Rozhodnout jméno studia|D", "Vybrat anglické jméno hry z ověřených návrhů|D",
    "Koupit doménu u českého registrátora|D", "Přesunout hru na Cloudflare Pages a novou adresu|S", "Stará adresa přesměruje na novou|C",
    "Anglické návrhy jména ověřit na App Storu a v rejstřících známek|C"]),
  ("udaje", "Osobní údaje a provoz", "Tohle platí už pro bezplatnou hru.", [
    "Stránka o osobních údajích se jménem a kontaktem|S", "Ověřit, že databáze běží v regionu EU|D",
    "Ověřit tarif ElevenLabs u hudby a zvuků|D", "Pravidelná záloha databáze|C", "Podmínky hry na jednu stránku|C"]),
  ("sdil", "Sdílení", "Hry se šíří výsledkem, který chce hráč ukázat nebo překonat.", [
    "Tři návrhy karty s výsledkem|C", "Vybrat návrh|D", "Odkaz s výzvou „poraz mě“|C", "Žebříček party nebo třídy|C"]),
]),
U("f2", "Fáze 2", "Nový kabát", "18. 1. – 28. 2.", True, [
  ("navrh", "Návrh městečka", "Stejná hra, nový svět: kurýr s raketou doručuje balíky. Všechno odemčené hráčům zůstává.", [
    "Příběh na pár vět: kdo doručuje, proč a kdo mu to kazí|S", "Čtyři kapitoly a jejich překážky jako obrázky|C",
    "Schválit, nebo vrátit|D", "Co se doručuje a kam: schránky, verandy, balkony|S", "Jak se převedou postavy a postup hráčů|C"]),
  ("stavba", "Stavba světa", "Zároveň se hra rozdělí na části, aby byl každý další kabát levnější.", [
    "Rozdělit hru na části a oddělit balíček vzhledu|C", "Kapitola 1|C", "Kapitoly 2 až 4|C", "Příběhové scény|C",
    "Vyzkoušet každou kapitolu hned po dokončení|D"]),
  ("zvuk", "Hudba a zvuky", "Claude výsledek neslyší. Vybíráš poslechem ty.", [
    "Tři varianty hudby ke každé kapitole|C", "Vybrat poslechem|D", "Zvuk sbírání s proměnnou výškou a stoupající řadou|C",
    "Srovnat hlasitost celku|C"]),
  ("v20", "Verze 2.0 ve zkoušce", None, [
    "Celá hra česky i anglicky|C", "Zkouška celé hry na telefonu a počítači|D", "Načtení do 10 vteřin a plynulý chod na slabém notebooku|C",
    "Plné sady kontrol|C"]),
]),
U("f3", "Fáze 3", "Beta a příprava startu", "1. 3. – 14. 3.", True, [
  ("beta", "Beta s cizími hráči", "Poprvé hrají lidé, kteří tě neznají. Cíl je 200 až 500 nových hráčů.", [
    "Stránka na itch.io s přiznáním AI|S", "Příspěvek na r/playmygame|D", "Pozvat českou skupinu a první hráče|D",
    "Opravy z bety|C", "Čísla bety každé tři dny|C"]),
  ("trailer", "Trailery", "Hlavní na 30 až 35 vteřin a čtyři krátké, každý na šířku i na výšku. Stříháš ty, Claude dodává záběry ze hry.", [
    "Scénář hlavního traileru jako obrázky s časy|C", "Schválit scénář|D", "Tři varianty hudby k poslechu|C",
    "Hlavní trailer|D", "Čtyři krátké trailery|D", "Anglická verze|S"]),
  ("media", "Podklady pro start", "Český vzor: hra Hádej cenu měla za čtyři týdny 47 000 hráčů jen díky streamerům, bez placené reklamy.", [
    "Stránka hry na vlastní adrese|C", "Podklady pro média: text, obrázky, trailer|C", "Seznam českých streamerů a youtuberů|S",
    "Zpráva streamerům s výzvou v Rudém měsíci|D", "Zpráva pro CzechCrunch a herní weby|D", "Přidat hru na Visiongame.cz|D"]),
  ("brana", "Brána 2", "Když neprojde: start se posune a opravuje se nejslabší číslo.", [
    "14. 3. vyhodnotit čísla bety|S", "Rozhodnout o startu 18. 3.|D"]),
], gate="14. 3. projde, když z 200 až 500 nových hráčů hraje 80 % aspoň minutu, návštěva trvá průměrně 10 minut, druhý den se vrátí 10–15 % a po týdnu asi 6 %."),
U("f4", "Fáze 4", "Veřejný start", "čtvrtek 18. 3. 2027", True, [
  ("den", "Den startu", "Týden před velikonočními prázdninami, aby byl čas na opravy, než budou mít lidé volno.", [
    "Verze 2.0 do ostré hry|S", "Trailer na YouTube, TikTok a Instagram|D", "Příspěvek na r/WebGames|D",
    "Příspěvek do českých skupin|D", "Stránka na itch.io veřejně|D", "Odeslat zprávy streamerům a médiím|D"]),
  ("tyden", "Týden po startu", None, [
    "Každý den odpovědět hráčům|D", "Opravy do 24 hodin|C", "Dvě videa z reakcí a rekordů|S", "Čísla každý večer|C",
    "První malý update s oknem Co je nového|C"]),
]),
U("f5", "Fáze 5", "Růst", "od 22. 3. 2027", True, [
  ("rytmus", "Pravidelný rytmus", "Tempo, které jeden člověk udrží dlouhodobě.", [
    "Rudý měsíc každý týden s malou obměnou|C", "Nová postava nebo pohon každý týden|C", "Jeden obsahový update za dva týdny|S",
    "Dvě krátká videa týdně|D", "Malá velikonoční událost|C"]),
  ("portal", "Herní portály", "CrazyGames nepovoluje vlastní účty ani obchod, proto zvláštní sestavení. Poki chce hru i na výšku a pětiletou exkluzivitu, vynecháváme.", [
    "Sestavení bez účtů a obchodu|C", "Přihláška do základního spuštění CrazyGames|D", "Vyhodnotit čísla z portálu|S",
    "Newgrounds|D", "Microsoft Store jako webová aplikace|S"]),
  ("soutez", "Soutěže a obchody", "Google Play stojí 25 USD a chce 12 testerů na 14 dní. App Store je nejdražší cesta a jde poslední.", [
    "Přihláška do České hry roku|D", "Google Play, jen když čísla drží|S", "App Store, až po Google Play|S"]),
  ("dal", "Co dál", None, [
    "Vyhodnotit bránu 3|S", "Rozhodnout o platbách ve hře|D", "Další vzhled světa na léto|S", "Rozhodnout, kdy se vrátí Night of the Herms|D"]),
], gate="Nejdřív v květnu. Projde, když čtyři týdny po sobě hraje aspoň 3 000 lidí měsíčně, po týdnu se vrací 6 % a po měsíci 2 %. Teprve potom platby ve hře."),
U("upd", V, "Updaty hry", "Co vyjde a kdy", False, [
  ("u11", "1.1 · nahráno 26. 12.", "Největší update od spuštění. Tabulka Týden v Rudém měsíci začala od nuly, pravidla mají verzi 2.", [
    "Odměny za nahlášené chyby|C", "Opravy z prvních hlášení: žádné nebyly potřeba|C", "Celá obrazovka na počítači: stačí přepínač v Nastavení|D", "Měření návratnosti|C",
    "Pustit SQL a říct ano|D", "Plné kontroly a připravená ostrá verze|C", "Nahrát do ostré hry a ověřit|S",
    "Lehčí obtížnost roků 1 až 7, aby se dál dostal i slabší hráč|C", "Rudý měsíc: tabulka týdne po letu|C", "Vyzkoušet novou obtížnost na telefonu|D",
    "Nový Rudý měsíc: kola 2 minuty, lehký začátek, gadgety platí|C", "Soupeři zapíchnutí v letu, mety týdne, první let dne|S", "Po letu celá cesta rokem|S", "Hra bez připojení včetně hudby|C", "Pořadí u pohárku hned|C", "Okno Co je nového zapnuté|S", "Pustit SQL nr9_rudy_mesic|D"]),
  ("u111", "1.1.1 · rychlá oprava", "Po prvním večeru s 1.1: Rudý měsíc byl moc dlouho lehký. Pravidla verze 3, tabulka Týden začne znovu od nuly.", [
    "Strmější Rudý měsíc: cíle 45 s, 2 minuty, 3 až 3,5 minuty|C", "Pytel navíc: náraz vezme dárky i dvojnásobek|C", "Hudba v Rudém měsíci: prolnutí 1 s|C",
    "Blikání krajiny v Rudém měsíci: poslat záznam obrazovky|D", "Vyzkoušet ve zkušební verzi a říct ano|D", "Pustit SQL nr10_rudy_mesic_v3 a nahrát|S"]),
  ("u112", "1.1.2 · do 31. 12.", "Malý update před tím, než hra půjde mezi lidi. Potom už jen vážné chyby a sbírání názorů.", [
    "Dárky i skrz ledovou bránu|C", "Celé cutscény jednou v každém roce|C", "Hotové medaile neblokují místo|C", "Odměna za každý let|C", "Odemykání po jedné věci|C",
    "Vybrat obrázky: hra bez účtu, dárky nahoře, medaile, rakety, roky 6 a 7|D", "Hra bez účtu, účet až po několika letech|C", "Dárky vlevo pod jménem, medaile jako ikona|C",
    "Medaile za roky a těžké výzvy|C", "Barvy raket, Dračí křídla a Lodní dělo|C", "Vzhled roků 6 a 7|C", "Konec roku 7 a tajný rok 8|S", "Šest postav v novém vzhledu|C", "Nahrát 1.1.2 do ostré hry|C", "Pustit SQL nr11_update_1_1_2|D",
    "Dát hru pěti lidem a sledovat, kde přestanou|D"]),
  ("u113", "1.1.3 · 27. 12.", "Dražší postavy, odměna za rok 7 a přehled, ze kterého je vidět, jak hráči hrají.", [
    "Hvězdný Santa, Fénix a Ledový král s vlastními pohony|C", "Krampus s Ohnivou metlou za rok 7|C", "Stopa podle pohonu, poryv křídel, Bez stopy|C", "Přehled hráčů s grafy a detailem hráče|C", "Počítat i lety bez účtu, beze jména|C", "Nahrát 1.1.3 do ostré hry|C",
    "Pustit SQL nr12_skiny_a_prehled|D", "Vybrat, za co bude Zlatý Santa a Zombík|D", "Zombík za rok 5, Zlatý Santa za všech 8 výzev|C", "Vybrat, jak hráčům ukazovat novinky|D", "Seznam novinek v Nastavení místo vyskakování|C", "Nakreslit pohony k postavám, které už ve hře jsou|C", "Po pauze vybrat, které pohony se ti líbí|D"]),
  ("u12", "1.2 · do 17. 1.", "Příběh: každý rok vlastní cutscény a nové pravidlo. Rudý měsíc zůstává závod, kdo doletí nejdál.", [
    "Dohodnout příběh a pravidla po letech|S", "Dnešní novinky rozložit do roků 1 a 2|C", "Rok 3: rozcestí|C", "Rok 4: vítr|C", "Rok 5: tma s lucernou|C", "Rok 6: doručování, najít ovládání|S", "Rok 7: souboj s Krampusem|C",
    "Mise a úroveň hráče úplně jinak|S", "Úrovně gadgetů a novinky v obchodě|S", "Týdenní obměny Rudého měsíce|C", "Dárky postupně míň napovídají|C"]),
  ("u13", "1.3 · do 31. 1.", None, [
    "Hraní bez registrace|C", "Angličtina s přepínačem|C", "Nová adresa|S", "Karta s výsledkem ke sdílení|C", "Okno Co je nového|C"]),
  ("u20", "2.0 · 18. 3.", "Veřejný start.", [
    "Městečko a nový příběh|C", "Nová hudba|S", "Převod postupu a odemčených věcí|C", "Tři mise naráz v různých délkách|C"]),
  ("u21", "2.1 · Velikonoce", None, [
    "Velikonoční událost|C", "Žebříček party nebo třídy|C", "Série dní, kterou jeden vynechaný den nezruší|C"]),
  ("po", "Po startu", "Odložené, protože hráče nepřivedou ani neudrží tolik jako věci výš.", [
    "Dnešní karty v obchodě|C", "Úrovně gadgetů|C", "Záchranný kód k heslu|C", "Vzhledy roků 6 a 7|C", "Třetí posuvník hlasitosti|C"]),
]),
U("prop", V, "Propagace", "Videa od 11. 1., start 18. 3.", False, [
  ("ucty", "Účty studia", None, [
    "E-mail studia|D", "Kanál na YouTube|D", "Účet na TikToku|D", "Účet na Instagramu|D", "Profilový obrázek z loga|S",
    "Krátký popis česky a anglicky|C"]),
  ("pribeh", "Příběh", "Učitel udělal hru pro třídu a ta ji nechtěla přestat hrát. Tohle je to, čím se lišíš od ostatních.", [
    "Příběh na pár vět tvými slovy, česky a anglicky|D", "Věta o AI: co dělala AI a co ty|D", "Tři snímky ze hry k příspěvkům|C"]),
  ("videa", "Krátká videa", "15 až 30 vteřin na výšku, hra v pohybu od první vteřiny, text v obraze, spíš syrové než uhlazené. Stejný klip na všechny tři sítě.", [
    "Čisté záběry ze hry ke každému videu|C", "Prvních pět námětů|S", "Namluvit hlas|D", "Dvě videa týdně od 11. 1.|D",
    "Po šesti videích vyhodnotit zhlédnutí|S"]),
  ("kom", "Komunity", "Placená reklama do plánu nepatří: na smysluplný test je potřeba několikrát víc než 3 000 Kč.", [
    "Účet na Redditu s historií a přečtená pravidla r/WebGames|D", "Najít dvě tři živé české skupiny|D",
    "Discord, až si o něj hráči řeknou|D"]),
]),
U("studio", V, "Studio Ostrakon Games", "Jméno a účty do poloviny ledna", False, [
  ("nazev", "Jméno studia", "Celé jméno Ostrakon Games nikdo nepoužívá. Samotné slovo Ostrakon ale patří festivalu mangy a anime v Ostravě, který má i aplikaci na Google Play. Rozhodnuto 25. 12.: jméno zůstává, známky se ještě ověří.", [
    "Vybrat název: Ostrakon Games|D", "Ověřit známky u ÚPV a EUIPO|C", "Rozhodnout: nechat, nebo změnit|D",
    "Ověřit volná jména účtů na sítích|D"]),
  ("logo", "Logo", None, [
    "Vybrat směr loga|D", "Finální logo: ikona, vodorovná verze, jednobarevná|D", "Soubory pro sítě a stránku hry|C"]),
]),
U("penize", V, "Peníze a právo", "Většina až při prvním prodeji", False, [
  ("rozp", "Rozpočet do konce února", "Strop 3 000 Kč. Stačí asi 600 až 900 Kč.", [
    "Doména .cz, asi 250 Kč ročně|D", "ElevenLabs, asi 150 Kč měsíčně|D", "Rezerva se utrácí až po bráně 2|D"]),
  ("prodej", "Před prvním prodejem", "Pravidlo: za hraní síla, za peníze vzhled, mezi tím žádný převod. Odhad příjmu z kosmetiky: asi 250 USD měsíčně při 10 000 hráčích.", [
    "Písemně informovat ředitele školy|D", "Jedna konzultace s účetní|D", "Obnovit živnost, obory 56 a 66|D",
    "Vybrat platební bránu: Paddle, nebo Stripe|S", "Obchodní podmínky, tlačítko platby, potvrzení e-mailem|C",
    "Zakladatelský balíček pro první hráče|S", "Rozhodnout: ceny v korunách, žádná kupovaná měna|D"]),
]),
U("insp", V, "Co si vzít z jiných her", "Podle researche", False, [
  ("jj", "Jetpack Joyride", "Drží hráče třemi misemi naráz: jedna na půl minuty, jedna na pár letů, jedna na půl hodiny.", [
    "Tři mise naráz v různých délkách|C"]),
  ("ss", "Subway Surfers", "Od roku 2013 mění prostředí každé tři týdny. To jeden člověk neudrží, ale princip pravidelné obměny ano.", [
    "Nový vzhled světa po 6 až 8 týdnech|S", "Dvoutýdenní liga v žebříčku|C"]),
  ("wd", "Wordle", "Rozšířil se výsledkem, který šel poslat jedním klepnutím, a jednou výzvou společnou pro všechny.", [
    "Výsledek ke sdílení jedním klepnutím|C", "Jedna výzva týdne společná pro všechny: Rudý měsíc|C"]),
  ("duo", "Duolingo", "Série dní je malý, ale změřený přínos: návratnost po týdnu o 1,7 % vyšší.", [
    "Série dní, kterou jeden vynechaný den nezruší|C"]),
  ("smb", "Super Meat Boy", "Po nárazu jsi okamžitě zpátky ve hře.", [
    "Návrat do hry do dvou vteřin|C"]),
  ("hc", "Hádej cenu", "Česká webová hra: bez registrace, bez reklam, odkaz poslaný streamerům.", [
    "Poslat hru streamerům s konkrétní výzvou|D"]),
]),
]
json.dump(plan, open("plan.json", "w", encoding="utf8"), ensure_ascii=False, indent=0)
done = ["hotovo.hra.0","hotovo.hra.1","hotovo.hra.2","hotovo.hra.3","hotovo.hra.4","hotovo.test.0","hotovo.test.1","hotovo.test.2","hotovo.test.3",
        "hotovo.plan.0","hotovo.plan.1","hotovo.plan.2","hotovo.plan.3","hotovo.plan.4","studio.nazev.0","insp.wd.1",
        "f1.jmeno.1","studio.nazev.2","penize.prodej.6"]
# state.json se tady NEPŘEPISUJE: aktuální stav je v artefaktu (viz ../README.md), seznam výš je jen první stav z 25. 12.
print("plan.json zapsán")
