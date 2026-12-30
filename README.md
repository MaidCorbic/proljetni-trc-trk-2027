# Proljetni Trč-Trk Tuzla 2027

Zvanična informativna web-stranica planiranog događaja Proljetni Trč-Trk Tuzla 2027.

## Planirani program
- LIVE Tuzla: 1. mart 2027.
- VIRTUAL BiH: 27. februar – 7. mart 2027.
- Predložene distance za oba formata: 5K, 10K, 15K, 21K i 42K.
- Konačni program, uslovi, trase, starosna pravila i tehnički detalji još nisu potvrđeni.
- **Javna registracija i uplate su zatvorene.** Na sajtu nema aktivnog obrasca za prijavu niti slanja GPS dokaza.

## Informativne stranice
- `pravila.html` — informativni nacrt pravila i uslova; nije konačni pravilnik.
- `privatnost.html` — informativni nacrt o planiranoj obradi podataka; nije konačna politika privatnosti.
- `rezultati.html` — status buduće GPS verifikacije; trenutno nema rezultata ni javnog upload-a.
- `kontakt.html` — status podataka o odgovornom organizatoru; kontakt još nije potvrđen.
- `discipline.html` i `vodic.html` — pregled planiranih disciplina i vodič.

Sve stavke koje nisu potvrđene jasno su označene. Ne objavljivati izmišljene kontakte, rezultate, rute, cijene ili organizacione detalje.

## Supabase
Projekat: `proljetni-trc-trk-2027` (region eu-west-1).

U browser konfiguraciji koristi se samo Supabase URL i publishable key. Nikada ne dodavati `service_role` ili secret key u frontend, GitHub Pages ili ovaj repozitorij.

**Važno:** trenutna SQL šema sadrži starija ograničenja distanci (LIVE 5K; VIRTUAL 3K, 5K i 10K), koja nisu usklađena s pet distanci prikazanih kao plan na sajtu. Šema nije mijenjana i javni INSERT ostaje onemogućen. Prije eventualne registracije odgovorna organizacija mora pripremiti i pregledati zasebnu migraciju, pravila, saglasnosti, privatnost, sigurnost i kompletan prijavni tok.

Organizatorski Auth nalog treba kreirati i dodijeliti mu ulogu kroz siguran administratorski postupak. Uloga se mora čuvati u `app_metadata`, ne u `user_metadata`. Nemoj javno dijeliti pristupne podatke. Admin pristup treba pripadati odgovornoj odrasloj osobi/registrovanom organizatoru.

## GitHub Pages
Workflow `.github/workflows/pages.yml` objavljuje sajt pri push-u na `main`.
Adresa: https://maidcorbic.github.io/proljetni-trc-trk-2027/

Ne otvarati prijave prije provjere pravila, dozvola, sigurnosnog i medicinskog plana, privatnosti, RLS politika i testiranja.
