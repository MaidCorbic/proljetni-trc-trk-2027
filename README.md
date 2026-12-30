# Proljetni Trč-Trk Tuzla 2027

Zvanični web-sajt manifestacije: LIVE 5 KM u Tuzli i VIRTUAL BiH (3, 5 i 10 KM).

## Trenutno stanje
- Javni sajt i admin portal su postavljeni na GitHub Pages.
- Supabase projekat je povezan kroz javni publishable key.
- Tabela `public.registrations` je kreirana i RLS je uključen.
- **Javna registracija je namjerno zatvorena.** Nema INSERT privilegije ni INSERT RLS politike za javne/ulogovane korisnike.
- Formular na javnoj stranici je onemogućen i služi samo kao pregled.
- Admin portal je konfigurisan, ali zahtijeva poseban Auth nalog s trusted `app_metadata.role = organizer`.

## Supabase
Projekat: `proljetni-trc-trk-2027` (region eu-west-1).

U browser konfiguraciji se koristi samo Supabase URL i publishable key. Nikada ne dodavati `service_role` ili secret key u frontend, GitHub Pages ili ovaj repozitorij.

Organizatorski Auth nalog treba kreirati i dodijeliti mu ulogu kroz siguran administratorski postupak. Uloga se mora čuvati u `app_metadata`, ne u `user_metadata`. Nemoj javno dijeliti pristupne podatke. Admin pristup treba pripadati odgovornoj odrasloj osobi/registrovanom organizatoru.

## GitHub Pages
Workflow `.github/workflows/pages.yml` objavljuje sajt pri push-u na `main`.
Adresa: https://maidcorbic.github.io/proljetni-trc-trk-2027/

## Prije eventualnog otvaranja registracije
- odgovorna odrasla/registrovana organizacija treba potvrditi pravila, saglasnosti i politiku privatnosti;
- pribaviti potrebna odobrenja i potvrditi LIVE rutu, medicinski i sigurnosni plan;
- provjeriti starosna pravila i saglasnost roditelja/staratelja za maloljetnike;
- pregledati RLS i testirati prijavni tok, spam zaštitu i čuvanje/brisanje podataka;
- zasebno odlučiti o uplati, dostavi i obradi GPS dokaza.

Ne otvarati prijave prije ovih provjera. Cijene na sajtu su i dalje prijedlog, ne potvrđena konačna ponuda. Online naplata, GPS upload i automatizacija dostave nisu implementirani.
