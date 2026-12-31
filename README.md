# Proljetni Trč-Trk Tuzla 2027

Informativna web-stranica planiranog događaja Proljetni Trč-Trk Tuzla 2027.

## Planirani program
- LIVE Tuzla: individualni izazov bez zajedničkog okupljanja, planirano od 1. marta 2027.
- VIRTUAL BiH: 5. mart – 25. april 2027.
- Pet utvrđenih distanci za oba formata: 5K, 10K, 15K, 21K i 42K.
- Projektna pravila verzije 1.0 su nacrt i čekaju konačno usvajanje. LIVE je samostalni rekreativni trening-izazov u Tuzli na ruti po izboru učesnika, bez službene trase, zajedničkog starta, policijske pratnje ili zatvaranja saobraćaja. Učešće je ograničeno na punoljetne osobe (18+); maloljetne osobe ne mogu se prijaviti ni učestvovati. Način provjere punoljetnosti, sigurnosne smjernice i konačna politika privatnosti još zahtijevaju potvrdu.
- Objavljene planirane kotizacije za prvo izdanje: LIVE 25 KM i VIRTUAL 20 KM, iste za sve distance. Jedna finišerska medalja uključena je u kotizaciju; dostava VIRTUAL medalje obračunava se posebno.
- **Prijave i uplate su zatvorene.** Nema javnog obrasca, rezervacije mjesta niti javnog slanja GPS dokaza.

## Struktura sajta
- `index.html` — početna: događaj, status, LIVE/VIRTUAL pregled, Tuzla, GPS model, priprema, medalja, FAQ i Info centar.
- `discipline.html` — detaljniji pregled pet utvrđenih distanci u oba formata.
- `vodic.html` — informativni vodič, priprema, sigurnost, GPS i privatnost.
- `pravila.html` — projektna pravila, verzija 1.0; otvorene operativne i pravne stavke označene su na stranici.
- `privatnost.html` — informativni pregled zaštite podataka; zasebna konačna obavijest o obradi bit će objavljena prije prikupljanja podataka jer nisu potvrđeni svi podaci o rukovaocu, pravnom osnovu, servisima i rokovima čuvanja.
- `rezultati.html` — projektni VIRTUAL GPS kriteriji; trenutno nema rezultata ni javnog upload-a.
- `gps-validator.html` i `gps-validator.js` — interni testni GPS validator za lokalnu analizu GPX, FIT i TCX datoteka; ne šalje podatke na server i nije službena verifikacija.
- `kontakt.html` — status podataka odgovorne organizacije; službeni kontakt još nije potvrđen.
- `admin.html` i `admin.js` — zaključan administratorski interfejs; nije javna registracija.
- `registration.html` i `registration.js` — zatvoreni, lokalni pregled buduće registracione forme s uslovnim korakom za dostavu medalje; ne šalje niti pohranjuje podatke i nema aktivnu naplatu.

Navigacija je ujednačena na svim javnim stranicama. Početna objedinjuje GPS koncept i pet koraka u jednu sekciju, bez dupliranja sadržaja. Informativni tekstovi jasno razlikuju planirane stavke od potvrđenih činjenica.

## Dizajn i pristupačnost
- Tipografija: Barlow Condensed za naslove, DM Sans za tekst.
- Vizuelni identitet: urban/street running, tamna ljubičasta, lime i coral paleta.
- Responzivna navigacija uključuje mobilne i tablet širine.
- Hero galerija koristi fotografije Tuzle sa vidljivim atribucijama i licencama.
- Poštovati postavku `prefers-reduced-motion`; ne uklanjati tastaturni fokus i tekstualne alternative.

## Supabase
Browser konfiguracija (`supabase-config.js`) sadrži samo javni URL i publishable ključ. Nikada ne dodavati `service_role` ili secret key u frontend ili repozitorij.

**Stanje baze provjereno 31.12.2026:** `public.registrations` i `public.site_settings` postoje, RLS je uključen, a tabela prijava trenutno ima 0 redova. Zastarjelo dodatno ograničenje distanci je uklonjeno; aktivno ograničenje dopušta LIVE 5K, 10K, 15K, 21K i 42K te VIRTUAL 5K, 10K, 15K, 21K i 42K (uz kompatibilnost za stare VIRTUAL 3K zapise). Javni INSERT i dalje nije dozvoljen. Indeks za `site_settings.updated_by` je dodan. Prijave ostaju zatvorene dok odgovorni organizator ne potvrdi pravne, privatnosne i sigurnosne uslove.

Admin uloga se mora čuvati u Supabase `app_metadata`, a ne u `user_metadata`. Admin pristup treba pripadati odgovornoj odrasloj osobi/registrovanom organizatoru. Ne dijeliti pristupne podatke.

## GitHub Pages
Workflow `.github/workflows/pages.yml` objavljuje sajt pri push-u na `main`.

https://maidcorbic.github.io/proljetni-trc-trk-2027/

Ne objavljivati konačne pravne uslove, kontakt podatke, rute ili medicinsko-sigurnosne detalje dok ih odgovorni organizator ne potvrdi. Objavljene kotizacije su 25 KM LIVE i 20 KM VIRTUAL; VIRTUAL dostava medalje obračunava se posebno.

## Buduća registracija i Monri

Registraciona forma je trenutno samo lokalni UI prototip. Nije povezana sa Supabase bazom, ne šalje podatke, nema javni link u navigaciji i završni korak je onemogućen. Uslovni unos adrese pojavljuje se samo kada se odabere medalja. Prije aktivacije treba potvrditi troškove dostave, način provjere uslova 18+ i usvojiti konačnu politiku privatnosti.

Monri nije integrisan. Za stvarnu naplatu potreban je odobren Monri merchant nalog, odgovarajuća produkcijska/sandbox dokumentacija i pristupni podaci koje organizator dobija od Monrija. Integracija treba ići preko serverskog endpointa/Edge Function: server kreira i potpisuje transakciju, korisnik se preusmjerava na Monri checkout, a server provjerava potpisani callback/webhook prije nego što označi uplatu kao uspješnu. Kartični podaci ne smiju prolaziti kroz ovaj sajt niti se čuvati u njegovoj bazi. Bez Monri podataka i testnog okruženja ne može se potvrditi stvarna naplata.
