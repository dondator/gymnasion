// Gymnasion – připojení k Supabase (veřejný klíč pro web; data chrání pravidla v databázi)
const SB_URL = "https://vatbdklwgsyrmjsjdguy.supabase.co";
const SB_KEY = "sb_publishable_4R2vTcoSYrAVbTXBAgZwQQ_5VhgyUNV";
const NICK_DOMAIN = "hrac.gymnasion.app"; // jen vnitřní označení účtu, žádné e-maily se neposílají
const GAME_ID = "vnr"; // Noční rozvážka
const sb = supabase.createClient(SB_URL, SB_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: "gy-auth" },
});
function slugify(n) {
  return (n || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}
const nickEmail = (nick) => slugify(nick) + "@" + NICK_DOMAIN;
const pinPass = (nick, pin) => "gy:" + pin + ":" + slugify(nick);
const BAD = /(kurv|pic[ao]|picus|kokot|mrd|curak|curac|debil|hovn|prdel|zmrd|sukat|jeb|nigg|negr|fuck|shit|hitler|nazi|sex|porn|penis|vagin|buzn|buzer|cigan|kret[eé]n|admin|ucitel|poskocil)/;
function nickProblem(n) {
  n = (n || "").trim();
  const s = slugify(n);
  if (n.length < 2 || n.length > 16 || s.length < 2) return "Přezdívka má mít 2–16 znaků.";
  if (!/^[a-z0-9áäčďéěëíňóöřšťúůüýž _-]+$/iu.test(n)) return "Jen písmena, čísla, mezera, pomlčka.";
  if (BAD.test(s)) return "Tahle přezdívka nejde. Vyber jinou.";
  return "";
}
function errCz(e) {
  const m = String((e && (e.message || e.error_description)) || e || "");
  if (/already registered|already been registered|user_already_exists/i.test(m)) return "Přezdívka je obsazená, nebo máš špatné heslo.";
  if (/invalid login credentials/i.test(m)) return "Špatná přezdívka nebo heslo.";
  if (/rate limit|too many/i.test(m)) return "Moc pokusů za sebou. Zkus to za pár minut.";
  if (/failed to fetch|network/i.test(m)) return "Nejde se spojit se serverem. Zkontroluj internet.";
  if (/Přezdívka|Účet|zablokovan|Registrace|Příliš rychle/.test(m)) return m;
  return "Něco se nepovedlo (" + m.slice(0, 80) + ")";
}
