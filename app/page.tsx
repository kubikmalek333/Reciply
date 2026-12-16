"use client";

import { useState, useEffect } from "react";
import {
  Camera,
  UtensilsCrossed,
  Flame,
  Search,
  Sparkles,
  Clock,
  Plus,
  Trash2,
  ChefHat,
  Check,
  Sliders,
  User,
  Sunrise,
  Sun,
  Sunset,
  Moon,
  LogOut,
  Lock,
  Mail,
} from "lucide-react";

interface Ingredience {
  nazev: string;
  gramaz: number;
  kalorie: number;
  bilkoviny: number;
  sacharidy: number;
  vlaknina: number;
  tuky: number;
}

interface Recept {
  nazev: string;
  casPripravy: string;
  ingredience: Ingredience[];
  postup: string;
}

interface VysledekAI {
  suroviny: string[];
  recepty: Recept[];
}

interface ZaznamKalorii {
  id: string;
  casDenniDoba: "rano" | "dopoledne" | "odpoledne" | "vecer";
  nazev: string;
  gramaz: number;
  kalorie: number;
  bilkoviny: number;
  sacharidy: number;
  vlaknina: number;
  tuky: number;
}

export default function Home() {
  const [jePrihlasen, setJePrihlasen] = useState<boolean>(false);
  const [email, setEmail] = useState<string>("");
  const [heslo, setHeslo] = useState<string>("");
  const [krokRegistrace, setKrokRegistrace] = useState<"auth" | "onboarding" | "app">("auth");

  const [jmeno, setJmeno] = useState<string>("Uživatel");
  const [vek, setVek] = useState<number>(20);
  const [vyska, setVyska] = useState<number>(175);
  const [aktualniVaha, setAktualniVaha] = useState<number>(70);
  const [cilovaVaha, setCilovaVaha] = useState<number>(65);
  const [cielTyp, setCielTyp] = useState<"zhubnout" | "udrzet" | "nabrat">("udrzet");

  const [denniCilKcal, setDenniCilKcal] = useState<number>(2000);
  const [denniCilBilk, setDenniCilBilk] = useState<number>(130);
  const [denniCilSach, setDenniCilSach] = useState<number>(200);
  const [denniCilTuk, setDenniCilTuk] = useState<number>(65);

  const [aktivniZalozka, setAktivniZalozka] = useState<"skener" | "recepty" | "kalorie" | "profil">("skener");
  const [rezimVstupu, setRezimVstupu] = useState<"fotka" | "text">("fotka");
  const [preview, setPreview] = useState<string | null>(null);
  const [base64, setBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("image/jpeg");
  const [surovinyText, setSurovinyText] = useState<string>("");
  const [preference, setPreference] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [vysledek, setVysledek] = useState<VysledekAI | null>(null);
  const [chyba, setChyba] = useState<string | null>(null);
  const [pridanoId, setPridanoId] = useState<number | null>(null);
  const [upraveneIngredience, setUpraveneIngredience] = useState<{ [receptIdx: number]: { [ingIdx: number]: number } }>({});

  const [snedeno, setSnedeno] = useState<ZaznamKalorii[]>([]);
  const [vybranaCastDne, setVybranaCastDne] = useState<"rano" | "dopoledne" | "odpoledne" | "vecer">("rano");
  const [noveJidloText, setNoveJidloText] = useState<string>("");
  const [pocitamKalorie, setPocitamKalorie] = useState<boolean>(false);

  useEffect(() => {
    const savedAuth = localStorage.getItem("reciply_auth");
    const savedZaznamy = localStorage.getItem("reciply_zaznamy_v6");
    const savedProfil = localStorage.getItem("reciply_profil_v6");

    if (savedAuth === "true") {
      setJePrihlasen(true);
      setKrokRegistrace("app");
    }
    if (savedZaznamy) setSnedeno(JSON.parse(savedZaznamy));
    if (savedProfil) {
      const p = JSON.parse(savedProfil);
      setJmeno(p.jmeno || "Uživatel");
      setVek(p.vek || 20);
      setVyska(p.vyska || 175);
      setAktualniVaha(p.aktualniVaha || 70);
      setCilovaVaha(p.cilovaVaha || 65);
      setCielTyp(p.cielTyp || "udrzet");
      setDenniCilKcal(p.kcal || 2000);
      setDenniCilBilk(p.bilk || 130);
      setDenniCilSach(p.sach || 200);
      setDenniCilTuk(p.tuk || 65);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("reciply_zaznamy_v6", JSON.stringify(snedeno));
  }, [snedeno]);

  const spočítatMakroAsetCile = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    let bmr = 10 * aktualniVaha + 6.25 * vyska - 5 * vek + 5;
    let tdee = bmr * 1.375;

    if (cielTyp === "zhubnout") tdee -= 450;
    if (cielTyp === "nabrat") tdee += 450;

    const kcal = Math.round(tdee);
    const bilkoviny = Math.round(aktualniVaha * 2);
    const tuky = Math.round((kcal * 0.25) / 9);
    const sacharidy = Math.round((kcal - (bilkoviny * 4 + tuky * 9)) / 4);

    setDenniCilKcal(kcal);
    setDenniCilBilk(bilkoviny);
    setDenniCilTuk(tuky);
    setDenniCilSach(sacharidy);

    const profilData = { jmeno, vek, vyska, aktualniVaha, cilovaVaha, cielTyp, kcal, bilkoviny, sacharidy, tuky };
    localStorage.setItem("reciply_profil_v6", JSON.stringify(profilData));
    localStorage.setItem("reciply_auth", "true");

    setJePrihlasen(true);
    setKrokRegistrace("app");
  };

  const odhlasitSe = () => {
    localStorage.removeItem("reciply_auth");
    setJePrihlasen(false);
    setKrokRegistrace("auth");
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMimeType(file.type);
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setPreview(result);
      setBase64(result.split(",")[1]);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateRecipes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rezimVstupu === "fotka" && !base64) return;
    if (rezimVstupu === "text" && !surovinyText.trim()) return;

    setLoading(true);
    setChyba(null);

    try {
      const res = await fetch("/api/recepty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: rezimVstupu === "fotka" ? base64 : null,
          mimeType,
          surovinyText,
          preference,
        }),
      });

      if (!res.ok) throw new Error("Chyba serveru");
      const data = await res.json();
      setVysledek(data);

      const initialIngs: { [rIdx: number]: { [iIdx: number]: number } } = {};
      data.recepty.forEach((r: Recept, rIdx: number) => {
        initialIngs[rIdx] = {};
        r.ingredience.forEach((ing: Ingredience, iIdx: number) => {
          initialIngs[rIdx][iIdx] = ing.gramaz || 50;
        });
      });

      setUpraveneIngredience(initialIngs);
      setAktivniZalozka("recepty");
    } catch {
      setChyba("Nepodařilo se spojit s AI. Zkontroluj internet nebo API klíč.");
    } finally {
      setLoading(false);
    }
  };

  const zmenitGramazSuroviny = (rIdx: number, iIdx: number, novaGramaz: number) => {
    setUpraveneIngredience((prev) => ({
      ...prev,
      [rIdx]: {
        ...(prev[rIdx] || {}),
        [iIdx]: Math.max(5, novaGramaz),
      },
    }));
  };

  const getVypocitanaMakraReceptu = (recept: Recept, rIdx: number) => {
    const ingGramaze = upraveneIngredience[rIdx] || {};
    let celkemGramaz = 0, kalorie = 0, bilkoviny = 0, sacharidy = 0, vlaknina = 0, tuky = 0;

    recept.ingredience.forEach((ing, iIdx) => {
      const originalniG = ing.gramaz || 50;
      const aktualniG = ingGramaze[iIdx] !== undefined ? ingGramaze[iIdx] : originalniG;
      const koeficient = aktualniG / originalniG;

      celkemGramaz += aktualniG;
      kalorie += (ing.kalorie || 0) * koeficient;
      bilkoviny += (ing.bilkoviny || 0) * koeficient;
      sacharidy += (ing.sacharidy || 0) * koeficient;
      vlaknina += (ing.vlaknina || 0) * koeficient;
      tuky += (ing.tuky || 0) * koeficient;
    });

    return {
      celkemGramaz: Math.round(celkemGramaz),
      kalorie: Math.round(kalorie),
      bilkoviny: Math.round(bilkoviny * 10) / 10,
      sacharidy: Math.round(sacharidy * 10) / 10,
      vlaknina: Math.round(vlaknina * 10) / 10,
      tuky: Math.round(tuky * 10) / 10,
    };
  };

  const pridatReceptDoKalorii = (recept: Recept, rIdx: number) => {
    const makra = getVypocitanaMakraReceptu(recept, rIdx);
    const novyZaznam: ZaznamKalorii = {
      id: Date.now().toString(),
      casDenniDoba: vybranaCastDne,
      nazev: recept.nazev,
      gramaz: makra.celkemGramaz,
      kalorie: makra.kalorie,
      bilkoviny: makra.bilkoviny,
      sacharidy: makra.sacharidy,
      vlaknina: makra.vlaknina,
      tuky: makra.tuky,
    };
    setSnedeno((prev) => [novyZaznam, ...prev]);
    setPridanoId(rIdx);
    setTimeout(() => setPridanoId(null), 1500);
  };

  const pridatVlastniJidlo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noveJidloText.trim()) return;

    setPocitamKalorie(true);
    try {
      const res = await fetch("/api/recepty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ akce: "kalorie", jidloText: noveJidloText }),
      });

      if (!res.ok) throw new Error("Chyba");
      const data = await res.json();

      setSnedeno((prev) => [
        {
          id: Date.now().toString(),
          casDenniDoba: vybranaCastDne,
          nazev: data.nazev || noveJidloText,
          gramaz: data.gramaz || 300,
          kalorie: data.kalorie || 0,
          bilkoviny: data.bilkoviny || 0,
          sacharidy: data.sacharidy || 0,
          vlaknina: data.vlaknina || 0,
          tuky: data.tuky || 0,
        },
        ...prev,
      ]);
      setNoveJidloText("");
    } catch {
      alert("Nepodařilo se spočítat makra.");
    } finally {
      setPocitamKalorie(false);
    }
  };

  const smazatZaznam = (id: string) => {
    setSnedeno((prev) => prev.filter((item) => item.id !== id));
  };

  const celkemKalorii = snedeno.reduce((sum, item) => sum + item.kalorie, 0);
  const celkemBilkovin = snedeno.reduce((sum, item) => sum + item.bilkoviny, 0);
  const celkemSacharidu = snedeno.reduce((sum, item) => sum + item.sacharidy, 0);
  const celkemVlakniny = snedeno.reduce((sum, item) => sum + item.vlaknina, 0);
  const celkemTuku = snedeno.reduce((sum, item) => sum + item.tuky, 0);
  const procenta = Math.min(100, Math.round((celkemKalorii / denniCilKcal) * 100));

  const nazvyCastiDne = {
    rano: "Ráno (Snídaně)",
    dopoledne: "Dopoledne (Svačina)",
    odpoledne: "Odpoledne (Oběd/Svačina)",
    vecer: "Večer (Večeře)",
  };

  if (!jePrihlasen && krokRegistrace === "auth") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5 font-sans">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl border border-slate-200/80">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-white shadow-md shadow-emerald-500/20">
              <ChefHat className="h-8 w-8" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Vítejte v Reciply</h1>
            <p className="text-sm text-slate-500">Přihlaste se nebo vytvořte nový účet</p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!email || !heslo) return alert("Zadejte email a heslo.");
              setKrokRegistrace("onboarding");
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Emailová adresa</label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="vas@email.cz"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Heslo</label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={heslo}
                  onChange={(e) => setHeslo(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 hover:opacity-95 transition"
            >
              Pokračovat k nastavení profilu
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!jePrihlasen && krokRegistrace === "onboarding") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-8 font-sans">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl border border-slate-200/80">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900">Nastavení tělesného profilu</h2>
            <p className="text-sm text-slate-500">Podle těchto údajů přesně spočítáme vaše kalorie a makra.</p>
          </div>

          <form onSubmit={spočítatMakroAsetCile} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Vaše jméno nebo přezdívka</label>
              <input
                type="text"
                required
                value={jmeno}
                onChange={(e) => setJmeno(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Věk (roky)</label>
                <input
                  type="number"
                  required
                  value={vek}
                  onChange={(e) => setVek(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Výška (cm)</label>
                <input
                  type="number"
                  required
                  value={vyska}
                  onChange={(e) => setVyska(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Aktuální váha (kg)</label>
                <input
                  type="number"
                  required
                  value={aktualniVaha}
                  onChange={(e) => setAktualniVaha(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Cílová váha (kg)</label>
                <input
                  type="number"
                  required
                  value={cilovaVaha}
                  onChange={(e) => setCilovaVaha(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Váš hlavní cíl</label>
              <select
                value={cielTyp}
                onChange={(e) => setCielTyp(e.target.value as any)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none"
              >
                <option value="zhubnout">Zhubnout tuk</option>
                <option value="udrzet">Udržet váhu</option>
                <option value="nabrat">Nabrat svalovou hmotu</option>
              </select>
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 hover:opacity-95 transition"
            >
              Dokončit registraci a spočítat makra
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-28 text-slate-800 font-sans">
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-5 py-4">
        <div className="mx-auto flex max-w-md items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-white shadow-md shadow-emerald-500/20">
              <ChefHat className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">Reciply</h1>
              <p className="text-[11px] font-medium text-slate-500">Ahoj, {jmeno}!</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setAktivniZalozka("kalorie")}
              className="flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-600 border border-orange-200/70"
            >
              <Flame className="h-3.5 w-3.5 fill-orange-500" />
              {celkemKalorii} kcal
            </button>
            <button
              onClick={() => setAktivniZalozka("profil")}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 border border-slate-200"
            >
              <User className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-md px-5 pt-6">
        {aktivniZalozka === "skener" && (
          <div className="animate-fadeIn">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Co dnes uvaříme?</h2>
              <p className="text-sm text-slate-500">Vyfoť lednici nebo zadej suroviny.</p>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-slate-200/70 p-1.5">
              <button
                type="button"
                onClick={() => setRezimVstupu("fotka")}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all ${
                  rezimVstupu === "fotka" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600"
                }`}
              >
                <Camera className="h-4 w-4" /> Vyfotit lednici
              </button>
              <button
                type="button"
                onClick={() => setRezimVstupu("text")}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all ${
                  rezimVstupu === "text" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600"
                }`}
              >
                <Search className="h-4 w-4" /> Mám doma...
              </button>
            </div>

            <form onSubmit={handleGenerateRecipes} className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200/80">
              {rezimVstupu === "fotka" ? (
                <div className="mb-5">
                  <label className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-8 text-center transition hover:border-emerald-500">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                      <Camera className="h-7 w-7" />
                    </div>
                    <span className="text-sm font-bold text-emerald-900">Otevřít fotoaparát nebo galerii</span>
                    <input type="file" accept="image/*" capture="environment" onChange={handleImageChange} className="hidden" />
                  </label>
                  {preview && (
                    <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
                      <img src={preview} alt="Náhled" className="max-h-56 w-full object-cover" />
                    </div>
                  )}
                </div>
              ) : (
                <div className="mb-5">
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">Suroviny v kuchyni</label>
                  <input
                    type="text"
                    placeholder="Např. protein, banány, vločky..."
                    value={surovinyText}
                    onChange={(e) => setSurovinyText(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              <div className="mb-6">
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">Speciální přání (volitelné)</label>
                <input
                  type="text"
                  placeholder="Např. hodně bílkovin, do 15 min..."
                  value={preference}
                  onChange={(e) => setPreference(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading || (rezimVstupu === "fotka" && !base64) || (rezimVstupu === "text" && !surovinyText.trim())}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 transition hover:opacity-95 disabled:from-slate-300 disabled:to-slate-300"
              >
                <Sparkles className="h-5 w-5" />
                {loading ? "AI kouzlí recepty..." : "Vymyslet recepty"}
              </button>
            </form>

            {chyba && <div className="mt-4 rounded-2xl bg-red-50 p-4 text-sm text-red-600 border border-red-200">{chyba}</div>}
          </div>
        )}

        {aktivniZalozka === "recepty" && (
          <div className="animate-fadeIn">
            <div className="mb-5">
              <h2 className="text-2xl font-bold text-slate-900">Doporučené recepty</h2>
              <p className="text-sm text-slate-500">Vyber, kam chceš jídlo zapsat:</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {(["rano", "dopoledne", "odpoledne", "vecer"] as const).map((cast) => (
                  <button
                    key={cast}
                    onClick={() => setVybranaCastDne(cast)}
                    className={`rounded-xl py-2 px-3 text-xs font-bold transition border ${
                      vybranaCastDne === cast ? "bg-emerald-600 text-white border-emerald-600 shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {nazvyCastiDne[cast].split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>

            {!vysledek ? (
              <div className="rounded-3xl bg-white p-8 text-center border border-slate-200/80 shadow-sm">
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <UtensilsCrossed className="h-7 w-7" />
                </div>
                <h3 className="text-base font-bold text-slate-800">Zatím tu nic není</h3>
                <p className="mt-1 mb-5 text-sm text-slate-500">Nejprve vyhledej recepty ze surovin.</p>
                <button onClick={() => setAktivniZalozka("skener")} className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white">
                  Přejít na skener
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {vysledek.recepty.map((recept, rIdx) => {
                  const makra = getVypocitanaMakraReceptu(recept, rIdx);
                  return (
                    <div key={rIdx} className="overflow-hidden rounded-3xl bg-white p-6 shadow-sm border border-slate-200/80">
                      <h3 className="text-lg font-extrabold text-slate-900 mb-2">{recept.nazev}</h3>
                      <div className="mb-4 flex flex-wrap gap-2">
                        <span className="flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-600">
                          <Flame className="h-3.5 w-3.5" /> {makra.kalorie} kcal
                        </span>
                        <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600">
                          💪 {makra.bilkoviny}g bílk.
                        </span>
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                          ⚖️ {makra.celkemGramaz} g
                        </span>
                      </div>

                      <div className="mb-5 rounded-2xl bg-slate-50 p-4 border border-slate-200/70">
                        <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                          <Sliders className="h-4 w-4 text-emerald-600" /> Úprava gramáže ingrediencí
                        </p>
                        <div className="space-y-3">
                          {recept.ingredience.map((ing, iIdx) => {
                            const aktualniG = upraveneIngredience[rIdx]?.[iIdx] !== undefined ? upraveneIngredience[rIdx][iIdx] : ing.gramaz;
                            const koef = aktualniG / (ing.gramaz || 50);
                            const ingKcal = Math.round((ing.kalorie || 0) * koef);

                            return (
                              <div key={iIdx} className="rounded-xl bg-white p-3 border border-slate-200/60">
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-xs font-bold text-slate-700">{ing.nazev}</span>
                                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-extrabold text-emerald-700">
                                    {aktualniG}g • {ingKcal} kcal
                                  </span>
                                </div>
                                <input
                                  type="range"
                                  min="5"
                                  max="300"
                                  step="5"
                                  value={aktualniG}
                                  onChange={(e) => zmenitGramazSuroviny(rIdx, iIdx, Number(e.target.value))}
                                  className="w-full accent-emerald-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                                />
                                <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                                  <span>Doporučená dávka: <strong>{ing.gramaz}g</strong></span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mb-5">
                        <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">Postup</p>
                        <p className="text-sm text-slate-700">{recept.postup}</p>
                      </div>

                      <button
                        onClick={() => pridatReceptDoKalorii(recept, rIdx)}
                        className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold transition ${
                          pridanoId === rIdx ? "bg-emerald-100 text-emerald-800" : "bg-slate-900 text-white hover:bg-slate-800"
                        }`}
                      >
                        {pridanoId === rIdx ? (
                          <><Check className="h-4 w-4" /> Zapsáno do [{nazvyCastiDne[vybranaCastDne].split(" ")[0]}]!</>
                        ) : (
                          <><Plus className="h-4 w-4" /> Snědl jsem to ({nazvyCastiDne[vybranaCastDne].split(" ")[0]})</>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {aktivniZalozka === "kalorie" && (
          <div className="animate-fadeIn">
            <div className="mb-5">
              <h2 className="text-2xl font-bold text-slate-900">Jídelníček a kalorie</h2>
              <p className="text-sm text-slate-500">Srovnání s vašimi vypočítanými makry.</p>
            </div>

            <div className="mb-6 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white shadow-lg">
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-400">Snědeno / Cíl kcal</p>
                  <p className="text-3xl font-extrabold">
                    {celkemKalorii} <span className="text-base font-normal text-slate-400">/ {denniCilKcal} kcal</span>
                  </p>
                </div>
              </div>
              <div className="mb-4 h-3 w-full overflow-hidden rounded-full bg-slate-700">
                <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-500" style={{ width: `${procenta}%` }} />
              </div>
              <div className="grid grid-cols-4 gap-2 text-center text-xs border-t border-slate-700/80 pt-4">
                <div><p className="text-[10px] text-slate-400">Bílkoviny</p><p className="font-bold text-emerald-400">{celkemBilkovin} / {denniCilBilk}g</p></div>
                <div><p className="text-[10px] text-slate-400">Sacharidy</p><p className="font-bold text-blue-400">{celkemSacharidu} / {denniCilSach}g</p></div>
                <div><p className="text-[10px] text-slate-400">Tuky</p><p className="font-bold text-yellow-400">{celkemTuku} / {denniCilTuk}g</p></div>
                <div><p className="text-[10px] text-slate-400">Vláknina</p><p className="font-bold text-purple-400">{celkemVlakniny}g</p></div>
              </div>
            </div>

            <form onSubmit={pridatVlastniJidlo} className="mb-6 rounded-3xl bg-white p-5 shadow-sm border border-slate-200/80">
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">Přidat rychlé jídlo</label>
              <div className="mb-3 grid grid-cols-4 gap-1.5">
                {(["rano", "dopoledne", "odpoledne", "vecer"] as const).map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setVybranaCastDne(c)}
                    className={`rounded-lg py-1.5 text-[11px] font-bold transition border ${
                      vybranaCastDne === c ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 text-slate-600 border-slate-200"
                    }`}
                  >
                    {c === "rano" && "Ráno"}
                    {c === "dopoledne" && "Dopoledne"}
                    {c === "odpoledne" && "Odpoledne"}
                    {c === "vecer" && "Večer"}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Např. 2 rohlíky se sýrem..."
                  value={noveJidloText}
                  onChange={(e) => setNoveJidloText(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={pocitamKalorie || !noveJidloText.trim()}
                  className="shrink-0 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:bg-slate-300"
                >
                  {pocitamKalorie ? "..." : <Plus className="h-5 w-5" />}
                </button>
              </div>
            </form>

            {(["rano", "dopoledne", "odpoledne", "vecer"] as const).map((cast) => {
              const zaznamyVBoxu = snedeno.filter((item) => item.casDenniDoba === cast);
              const kcalBoxu = zaznamyVBoxu.reduce((s, i) => s + i.kalorie, 0);

              return (
                <div key={cast} className="mb-4 rounded-2xl bg-white p-4 shadow-sm border border-slate-200/80">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      {cast === "rano" && <Sunrise className="h-4 w-4 text-amber-500" />}
                      {cast === "dopoledne" && <Sun className="h-4 w-4 text-orange-400" />}
                      {cast === "odpoledne" && <Sunset className="h-4 w-4 text-orange-600" />}
                      {cast === "vecer" && <Moon className="h-4 w-4 text-indigo-500" />}
                      {nazvyCastiDne[cast]}
                    </span>
                    <span className="text-xs font-extrabold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">
                      {kcalBoxu} kcal
                    </span>
                  </div>

                  {zaznamyVBoxu.length === 0 ? (
                    <p className="text-xs text-slate-400 py-1 italic">Zatím žádné jídlo v této části dne.</p>
                  ) : (
                    <div className="space-y-2">
                      {zaznamyVBoxu.map((item) => (
                        <div key={item.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                          <div>
                            <p className="text-xs font-bold text-slate-800">{item.nazev} <span className="font-normal text-slate-500">({item.gramaz}g)</span></p>
                            <p className="text-[11px] text-slate-500">🔥 {item.kalorie} kcal • B: {item.bilkoviny}g • S: {item.sacharidy}g • T: {item.tuky}g</p>
                          </div>
                          <button onClick={() => smazatZaznam(item.id)} className="text-slate-400 hover:text-red-500 p-1">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {aktivniZalozka === "profil" && (
          <div className="animate-fadeIn">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Uživatelský profil</h2>
                <p className="text-sm text-slate-500">Správa účtu a přepočet maker.</p>
              </div>
              <button
                onClick={odhlasitSe}
                className="flex items-center gap-1.5 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600 border border-red-200 hover:bg-red-100"
              >
                <LogOut className="h-3.5 w-3.5" /> Odhlásit
              </button>
            </div>

            <form onSubmit={spočítatMakroAsetCile} className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200/80 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Jméno</label>
                <input
                  type="text"
                  value={jmeno}
                  onChange={(e) => setJmeno(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Věk</label>
                  <input
                    type="number"
                    value={vek}
                    onChange={(e) => setVek(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Výška (cm)</label>
                  <input
                    type="number"
                    value={vyska}
                    onChange={(e) => setVyska(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Aktuální váha (kg)</label>
                  <input
                    type="number"
                    value={aktualniVaha}
                    onChange={(e) => setAktualniVaha(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Cílová váha (kg)</label>
                  <input
                    type="number"
                    value={cilovaVaha}
                    onChange={(e) => setCilovaVaha(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Tvůj cíl</label>
                <select
                  value={cielTyp}
                  onChange={(e) => setCielTyp(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none"
                >
                  <option value="zhubnout">Zhubnout tuk</option>
                  <option value="udrzet">Udržet váhu</option>
                  <option value="nabrat">Nabrat svaly / hmotu</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-600 py-3.5 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-md shadow-emerald-600/20"
              >
                Přepočítat nové cíle a makra
              </button>
            </form>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200/90 bg-white/95 backdrop-blur-md px-6 py-2.5">
        <div className="mx-auto flex max-w-md items-center justify-around">
          <button
            onClick={() => setAktivniZalozka("skener")}
            className={`flex flex-col items-center gap-1 rounded-2xl px-3 py-1.5 transition ${aktivniZalozka === "skener" ? "text-emerald-600" : "text-slate-400 hover:text-slate-600"}`}
          >
            <Camera className="h-5 w-5" />
            <span className="text-[10px] font-bold">Suroviny</span>
          </button>
          <button
            onClick={() => setAktivniZalozka("recepty")}
            className={`relative flex flex-col items-center gap-1 rounded-2xl px-3 py-1.5 transition ${aktivniZalozka === "recepty" ? "text-emerald-600" : "text-slate-400 hover:text-slate-600"}`}
          >
            <UtensilsCrossed className="h-5 w-5" />
            <span className="text-[10px] font-bold">Recepty</span>
            {vysledek && <span className="absolute top-1 right-2 h-2 w-2 rounded-full bg-emerald-500" />}
          </button>
          <button
            onClick={() => setAktivniZalozka("kalorie")}
            className={`flex flex-col items-center gap-1 rounded-2xl px-3 py-1.5 transition ${aktivniZalozka === "kalorie" ? "text-orange-500" : "text-slate-400 hover:text-slate-600"}`}
          >
            <Flame className="h-5 w-5" />
            <span className="text-[10px] font-bold">Jídelníček</span>
          </button>
          <button
            onClick={() => setAktivniZalozka("profil")}
            className={`flex flex-col items-center gap-1 rounded-2xl px-3 py-1.5 transition ${aktivniZalozka === "profil" ? "text-emerald-600" : "text-slate-400 hover:text-slate-600"}`}
          >
            <User className="h-5 w-5" />
            <span className="text-[10px] font-bold">Profil</span>
          </button>
        </div>
      </nav>
    </div>
  );
}