# Proljetni Trč-Trk Tuzla 2027

Informativna web-stranica planiranog događaja Proljetni Trč-Trk Tuzla 2027.

## Planirani program
- LIVE Tuzla: individualni izazov bez zajedničkog okupljanja, planirani period 1. mart – 20. april 2027.
- VIRTUAL BiH: 5. mart – 25. april 2027.
- Pet utvrđenih distanci za oba formata: 5K, 10K, 15K, 21K i 42K.
- Projektna pravila verzije 1.0 su nacrt i čekaju konačno usvajanje. LIVE je individualni izazov u Tuzli. Učesnik može koristiti službenu crvenu Stazu 3 u kompleksu Panonskih jezera ili drugu vlastitu sigurnu i javno dostupnu rutu u Tuzli. Ova alternativna ruta je dozvoljena odlukom organizatora. Za obje mogućnosti važi ista prijavljena distanca (5K, 10K, 15K, 21K ili 42K) i GPS dokaz prema konačnim tehničkim uputama. Događaj nije klasična ulična utrka sa zajedničkim startom, policijskom pratnjom ili zatvaranjem saobraćaja. Prijava i učešće planirani su isključivo za punoljetne osobe (18+); način provjere punoljetnosti, sigurnosne smjernice i konačna politika privatnosti još zahtijevaju potvrdu.
- Potvrđene kotizacije za prvo izdanje: LIVE 25 KM i VIRTUAL 20 KM, iste za sve distance. Finišerska medalja uključena je u oba formata; poštarina za dostavu izvan područja ličnog uručenja obračunava se posebno.
- **Prijave i uplate su zatvorene po početnoj postavci.** Obrazac se može otvoriti iz admin centra; potvrda e-maila je obavezna, a naplata nije implementirana.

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
- `registration.html` i `registration.js` — forma za prijave zatvorena po početnoj postavci; kada je organizator otvori, traži potvrđen e-mail i upisuje prijavu u Supabase uz RLS. Nema integrisane naplate.

Navigacija je ujednačena na svim javnim stranicama. Početna objedinjuje GPS koncept i pet koraka u jednu sekciju, bez dupliranja sadržaja. Informativni tekstovi jasno razlikuju planirane stavke od potvrđenih činjenica.

## Dizajn i pristupačnost
- Tipografija: Barlow Condensed za naslove, DM Sans za tekst.
- Vizuelni identitet: urban/street running, tamna ljubičasta, lime i coral paleta.
- Responzivna navigacija uključuje mobilne i tablet širine.
- Hero galerija koristi fotografije Tuzle sa vidljivim atribucijama i licencama.
- Poštovati postavku `prefers-reduced-motion`; ne uklanjati tastaturni fokus i tekstualne alternative.

## Supabase
Browser konfiguracija (`supabase-config.js`) sadrži samo javni URL i publishable ključ. Nikada ne dodavati `service_role` ili secret key u frontend ili repozitorij.

**Stanje baze provjereno 31.12.2026:** `public.registrations` i `public.site_settings` postoje, RLS je uključen, a tabela prijava trenutno ima 0 redova. Zastarjelo dodatno ograničenje distanci je uklonjeno; aktivno ograničenje dopušta LIVE 5K, 10K, 15K, 21K i 42K te VIRTUAL 5K, 10K, 15K, 21K i 42K (uz kompatibilnost za stare VIRTUAL 3K zapise). Anonimni INSERT nije dozvoljen. Potvrđeni učesnik može poslati samo vlastitu prijavu kada je `registration_open=true`; trigger baze dodatno provjerava potvrđeni e-mail, izjavu 18+ i obavezne potvrde. Prijave su podrazumijevano zatvorene. Indeks za `site_settings.updated_by` je dodan.

Admin uloga se mora čuvati u Supabase `app_metadata`, a ne u `user_metadata`. Admin pristup treba pripadati odgovornoj odrasloj osobi/registrovanom organizatoru. Ne dijeliti pristupne podatke.

## GitHub Pages
Workflow `.github/workflows/pages.yml` objavljuje sajt pri push-u na `main`.

https://maidcorbic.github.io/proljetni-trc-trk-2027/

Ne objavljivati konačne pravne uslove, kontakt podatke, rute ili medicinsko-sigurnosne detalje dok ih odgovorni organizator ne potvrdi. Potvrđene kotizacije su 25 KM LIVE i 20 KM VIRTUAL; medalja je uključena u oba formata, a dostava izvan područja ličnog uručenja obračunava se posebno.

## Buduća registracija i Monri

Registraciona forma je povezana sa Supabase Auth i tabelom `registrations`. Učesnik prvo potvrđuje e-mail linkom, a zatim šalje prijavu. RLS veže zapis za Auth korisnika, onemogućava anonimni upis, ograničava korisnika na vlastite zapise i dopušta najviše jednu prijavu po formatu. `site_settings.registration_open` je podrazumijevano `false`; organizator upravlja prekidačem iz Admin centra. Naplata nije integrisana. Prije otvaranja prijava potrebno je podesiti dozvoljeni Auth Redirect URL, potvrditi email confirmation i dovršiti/odobriti konačnu obavijest o privatnosti.

Monri nije integrisan. UniCredit pay@web je opisan kao e-commerce usluga za trgovce/ugovorne partnere; javna dokumentacija ne potvrđuje da se može ugovoriti za privatni lični račun ili neformalno prikupljanje kotizacija. Prije bilo kakve naplate, odgovorna punoljetna osoba/registrovani organizator mora direktno s UniCredit bankom i Monrijem potvrditi ko može biti ugovorna strana, koji račun prima sredstva, naknade, potrebnu dokumentaciju i uslove za organizaciju događaja. Ne unositi lične ili bankovne podatke u GitHub niti slati tajne kroz chat.

Za tehničku integraciju Monri traži testni merchant račun i pristupne API postavke; Monri dokumentacija podržava Redirect/Hosted Form tok. Planirani tok nakon odobrenja: serverski endpoint kreira transakciju i izračuna potpis koristeći tajni ključ iz Supabase Secrets; učesnik se preusmjerava na Monri checkout; povratni URL služi samo za prikaz ishoda, dok se status prijave mijenja tek nakon serverske provjere autentičnog callbacka/statusa. Kartični podaci ne smiju prolaziti kroz ovaj sajt niti se čuvati u njegovoj bazi. Test i produkcija moraju imati odvojene postavke.

**Stanje naplate:** Monri nije integrisan i nema naplate. Stari Edge Function scaffold `registration-intake` nije dio trenutnog toka prijave i ostaje zatvoren/neobjavljen. Novi tok koristi Supabase Auth + RLS bez `service_role` ključa u browseru. Javno prikupljanje ostaje isključeno dok odgovorna punoljetna osoba ne potvrdi privatnost, ovlaštenje za obradu podataka i Auth postavke.


## Povezivanje prijave i admin panela
- Prijava koristi Supabase Auth e-mail link; bez potvrđenog e-maila baza odbija upis.
- Svaki zapis se veže za Auth korisnika (`user_id`). Učesnik vidi samo svoju prijavu; organizatorska uloga vidi sve prijave.
- Javni INSERT nije omogućen za anon korisnike. RLS zahtijeva potvrđeni e-mail, potvrdu 18+, prihvatanje pravila/privatnosti i uključen prekidač `site_settings.registration_open`.
- Prekidač je u bazi podrazumijevano `false`; organizator ga mijenja u Admin centru. Naplata ostaje isključena, a status plaćanja počinje kao `pending`.
- Jedna prijava po Auth nalogu i formatu (LIVE i/ili VIRTUAL).
- U Supabase Auth URL Configuration dodati dozvoljeni Redirect URL: `https://maidcorbic.github.io/proljetni-trc-trk-2027/registration.html`. Potvrda e-maila mora biti uključena.
- Prije otvaranja javnih prijava odgovorna punoljetna osoba treba provjeriti konačnu obavijest o privatnosti, ovlaštenje za obradu podataka, pravila događaja i podešavanja e-mail potvrde. Ne koristiti service_role ključ u browseru.


### LIVE rute — Staza 3 ili vlastita ruta u Tuzli
- Službena crvena Staza 3: mapirana rekreativna ruta projekta „Panonika – Zdravo srce Tuzle“, oko Panonskih jezera, Slanih slapova i Centralnog gradskog parka. Javno navedena dužina jednog kruga je približno 2,1 km.
- Alternativna ruta: učesnik može izabrati drugu vlastitu sigurnu i javno dostupnu rutu u Tuzli; Staza 3 nije obavezna.
- Za obje LIVE mogućnosti važi ista prijavljena distanca: 5K, 10K, 15K, 21K ili 42K. GPS dokaz i postupak provjere moraju pratiti konačne tehničke upute.
- Obračun krugova važi samo za Stazu 3: 5K = 2 kruga + oko 0,8 km; 10K = 4 kruga + oko 1,6 km; 15K = 7 krugova + oko 0,3 km; 21K = 10 krugova; 42K = 20 krugova. Na vlastitoj ruti mjerodavna je ukupna GPS distanca.
- Izvor dužine obavezne Staze 3: Turistička zajednica grada Tuzle, https://tztz.ba/ba/setajte-trcite-stazama-oko-panonskih-jezera/. Objavljena dužina je referenca postojeće rekreativne staze, ne novo GPS mjerenje događaja.
- Prije početka aktivnosti potrebno je potvrditi dostupnost, sigurnost i uslove korištenja odabrane rute te objaviti konačne tehničke upute.