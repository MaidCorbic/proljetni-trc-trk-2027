# Proljetni Trč-Trk Tuzla 2027

Zvanični web-sajt manifestacije: LIVE 5 KM u Tuzli i VIRTUAL BiH (3, 5 i 10 KM).

## Sadržaj
- Responsive javni sajt, informacije o trci, discipline, predložene kotizacije i FAQ.
- Prijavni formular (trenutno demonstracijski; ne šalje niti čuva podatke).
- Admin portal na `admin.html` (Supabase Auth + administratorska uloga).
- Početna Supabase SQL šema u `supabase/schema.sql`.

## 1. Supabase konfiguracija
1. Kreiraj zaseban Supabase projekat i sačuvaj Project URL i publishable/anon key.
2. U Supabase SQL Editoru pokreni `supabase/schema.sql`.
3. Kopiraj `supabase-config.js.example` u `supabase-config.js`, pa unesi Project URL i publishable/anon key. Taj ključ je namijenjen javnom klijentu; nikada ne koristi service_role/secret key u browseru.
4. Kreiraj organizatorski nalog u Supabase Auth.
5. Dodijeli tom korisniku trusted `app_metadata` claim `{"role":"organizer"}` kroz sigurni administratorski postupak. Nemoj koristiti user_metadata za autorizaciju.
6. Prije produkcije treba povezati javni formular sa Supabase insert pozivom, provjeriti validaciju, zaštitu od spama/rate limiting, politiku privatnosti i postupak brisanja podataka.

## 2. GitHub Pages
U GitHub repozitoriju otvori Settings → Pages → Build and deployment → Source, izaberi `GitHub Actions`. Workflow `.github/workflows/pages.yml` automatski objavljuje sajt pri svakom push-u na `main`.
Sajt će biti dostupan na:
https://maidcorbic.github.io/proljetni-trc-trk-2027/

GitHub Pages može trebati nekoliko minuta da objavi prvu verziju.

## 3. Važne napomene prije otvaranja prijava
- LIVE ruta, startno vrijeme i mjesto nisu potvrđeni; ne objavljivati ilustrativnu mapu kao stvarnu rutu.
- Kotizacije na sajtu su prijedlog: LIVE 20 KM za prvih 30, zatim 25 KM; VIRTUAL 15 KM za prvih 30, zatim 20 KM. Potvrditi prije objave.
- Nije integrisana online naplata. Status uplate se vodi ručno u admin panelu.
- Nije integrisan upload GPS dokaza ni automatsko slanje medalja.
- Ne unositi stvarne prijave dok se ne aktivira backend i ne provjere RLS pravila.
- Potrebni su odobrenja, sigurnosni i medicinski plan, pravila, politika privatnosti i odgovorna odrasla/registrovana organizacija.

## Razvoj lokalno
Ovo je statički sajt. Otvori `index.html` u browseru ili pokreni lokalni static server.
