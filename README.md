# Proljetni Trč-Trk Tuzla 2027

Službena informativna web-stranica događaja **Proljetni Trč-Trk Tuzla 2027**.

- **Javna stranica:** https://maidcorbic.github.io/proljetni-trc-trk-2027/
- **Repozitorij:** https://github.com/MaidCorbic/proljetni-trc-trk-2027
- **Objava:** GitHub Pages, automatski nakon promjena na grani `main`.

## Događaj

- **LIVE Tuzla:** individualni format od 1. marta do 20. aprila 2027.
- **VIRTUAL:** individualni format na lokaciji po izboru u BiH ili inostranstvu od 5. marta do 25. aprila 2027.
- **Distance u oba formata:** 5K, 10K, 15K, 21K i 42K.
- **LIVE rute:** učesnik može izabrati službenu crvenu Stazu 3 na području Panonskih jezera (približno 2,1 km po krugu) ili vlastitu sigurnu i javno dostupnu rutu u Tuzli. Staza 3 nije obavezna. Obračun krugova primjenjuje se samo na Stazi 3; na vlastitoj ruti mjerodavna je ukupna GPS distanca.
- **Kotizacije:** 25 KM za LIVE i 20 KM za VIRTUAL, jedinstveno za sve distance.
- **Medalja:** finišerska medalja uključena je u planiranu kotizaciju za oba formata. Planirano je lično uručenje na području Tuzlanskog kantona, a za ostala mjesta dostava poštom uz posebnu poštarinu. Konačni termini, lokacija i postupak uručenja te tačan iznos poštarine moraju biti potvrđeni i objavljeni prije otvaranja prijava.
- **Sigurnost:** nema zajedničkog starta, zatvaranja saobraćaja ni policijske pratnje. Učesnici moraju poštovati lokalne propise i birati sigurnu rutu.
- **Dobni uslov:** prijava je predviđena za punoljetne osobe (18+), uz potvrdu punoljetnosti u obrascu.

## Status prijava i plaćanja

**Javne prijave su zatvorene po početnoj postavci.** Status se kontroliše kroz administratorski panel i postavku `site_settings.registration_open`, čija je početna vrijednost `false`. Ne otvarati prijave dok odgovorna organizacijska osoba ne potvrdi sve preduslove za prikupljanje podataka i objavu konačnih uslova.

Nema integrisane online naplate. Monri nije povezan, a status uplate ne znači da je transakcija izvršena. Ne unositi tajne ključeve, lozinke, lične ili bankovne podatke u repozitorij.

## Dokumenti i status odobrenja

- `pravila.html` — pravila događaja, LIVE/VIRTUAL formati, rute, GPS dokaz, sigurnost, medalje i postupak prigovora. Stranica trenutno prikazuje oznaku nacrta/odobrenja.
- `privatnost.html` — obavijest o planiranoj obradi ličnih podataka. Stranica trenutno prikazuje oznaku nacrta. Prije konačne objave moraju biti potvrđeni kontrolor podataka, službeni kontakt, stvarna konfiguracija pružalaca usluga, lokacije pohrane i rezervnih kopija te rokovi čuvanja i brisanja.
- `kontakt.html` — podaci o organizatoru i službeni kontakt; provjeriti da li su svi podaci konačno uneseni.
- Sadržaj pravila i privatnosti mora odgovarati stvarnoj konfiguraciji sajta i baze. Ne uklanjati oznake nacrta niti tvrditi da je obavijest konačna dok sve navedene činjenice nisu potvrđene i odobrene od odgovorne osobe.

## Struktura sajta

- `index.html` — početna stranica, događaj, status, LIVE/VIRTUAL pregled, Tuzla, GPS model, medalja, FAQ i Info centar.
- `discipline.html` — pet distanci za oba formata.
- `vodic.html` — vodič za učešće, sigurnost, GPS i privatnost.
- `pravila.html` — pravila i uslovi događaja.
- `privatnost.html` — obavijest o privatnosti.
- `rezultati.html` — informacije o GPS dokazima i rezultatima.
- `gps-validator.html`, `gps-validator.js` — lokalni testni GPS validator; ne šalje datoteke na server i nije službena verifikacija.
- `kontakt.html` — kontakt i informacije o organizatoru.
- `admin.html`, `admin.js` — administratorski panel.
- `registration.html`, `registration.js` — registracijski obrazac, nedostupan dok se prijave ne otvore.
- `supabase-config.js` — javna konfiguracija klijenta; ne smije sadržavati tajne ključeve.

## Tehnologije i sigurnost

Sajt je statički objavljen putem GitHub Pages. Registracijski sistem koristi Supabase Auth i bazu `registrations`; Row Level Security (RLS) ograničava pristup zapisima. Potvrda e-maila i potvrda 18+ su preduslovi registracije. Anonimni upis nije dozvoljen, a učesnik može pristupati vlastitom zapisu. Organizatorski pristup mora biti dodijeljen ovlaštenoj odgovornoj osobi kroz `app_metadata`, ne kroz korisnički uređivani `user_metadata`.

Browser konfiguracija smije sadržavati samo javni URL i publishable/anon ključ. **Nikada ne stavljati `service_role`, secret key, lozinke ili privatne pristupne podatke u frontend, GitHub ili README.**

## LIVE — obračun krugova na Stazi 3

Prema javno objavljenoj približnoj dužini kruga od 2,1 km:

- 5K: 2 puna kruga i približno 0,8 km.
- 10K: 4 puna kruga i približno 1,6 km.
- 15K: 7 punih krugova i približno 0,3 km.
- 21K: 10 punih krugova.
- 42K: 20 punih krugova.

Ove vrijednosti su orijentacione zbog približne dužine kruga. Konačna provjera distance zasniva se na GPS zapisu i objavljenim tehničkim uputama. Na vlastitoj ruti u Tuzli ne primjenjuje se obračun krugova.

Izvor opisa Staze 3: [Turistička zajednica grada Tuzle — Šetajte, trčite stazama oko Panonskih jezera](https://tztz.ba/ba/setajte-trcite-stazama-oko-panonskih-jezera/).

## GitHub Pages i provjera

Workflow `.github/workflows/pages.yml` objavljuje promjene nakon push-a na `main`. Nakon svake izmjene provjeriti GitHub Actions, posebno validaciju izvora, browser smoke testove i deployment na GitHub Pages.

- [GitHub Actions](https://github.com/MaidCorbic/proljetni-trc-trk-2027/actions)
- [Javna stranica](https://maidcorbic.github.io/proljetni-trc-trk-2027/)

## Prije otvaranja prijava

1. Odgovorna organizacijska osoba potvrđuje konačna pravila, identitet kontrolora podataka i službeni kontakt.
2. Obavijest o privatnosti uskladiti sa stvarnim Supabase/GitHub postavkama, ugovorima, podobrađivačima, lokacijama pohrane, rezervnim kopijama i rokovima brisanja.
3. Potvrditi tehničke kriterije, kanal i rok predaje GPS dokaza te kontrolu pristupa originalnim GPS zapisima.
4. Potvrditi konačne uslove dodjele medalje, termine i lokaciju ličnog uručenja, postupak poštanske dostave i iznos poštarine, kao i uslove kotizacije, otkazivanja i eventualnog povrata prije naplate.
5. Provjeriti Supabase Auth Redirect URL i potvrdu e-maila.
6. Javno otvaranje prijava obaviti tek nakon završetka svih prethodnih provjera i odgovarajućeg odobrenja.

