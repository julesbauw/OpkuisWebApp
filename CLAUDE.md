
### PROJECT


Dit project wordt gebruikt om opkuisschema's te maken, De web app moet makkelijk gehost kunnen worden op GITHUB en in een browser gebruikt worden (server side zal via firestore zijn, database beheer). Het moet heel makkelijk zijn om op de gsm te gebruiken 

#### DATABASE

De data wordt opgeslagen in een firestore database met volgende structuur:

Households
	- name
	- tasks -> lijst van taken {naam,prority} # hierbij is priority de volgorde dat deze taak in het opkuisalgoritme heeft
	- users -> lijst van users {naam,tasks} # hierbij is tasks een dictionary die taken mapped op een integer (aantal keer dat deze user de taak al gedaan heeft

### paginas


#### design

in /images vindt je hoe de pagina's er ongeveer moeten uit zien, dit zijn "basis" versie en nog niet de mooie variant. UI_design_example.png toont hoe het er wel moet uitzien 

### Homescreen

Makkelijk een household kunnen kiezen

#### USER/TASK managment


Een makkelijke manier om users te verwijderen/toe te voegen, takenhoeveelheden aan te passen en taken te verwijderen/aanmaken priority aanpassen

/home/jules/Documents/personal/opkuisAppWeb/images/user_task_managment.png

#### Schema maken

- Makkelijke manier om users te selecteren die in het schema komen
- Een manier om aan te duiden hoeveel users per taak

#### Schema klaar
/home/jules/Documents/personal/opkuisAppWeb/images/Result.png

- Een tekstformaat van het schema die ik kan kopieren
- een Regenerate knop
- Een makkelijke manier om users toch nog te verplaatsen naar een andere taak
- Een accept knop die de database update (als het goedgekeurd wordt)



#### Schema algoritme

Bij elke taak worden een voor een het aantal mensen voor die taak gekozen. Taak met hoogste  priority wordt eerst gekozen

While taken:
    Sorteer overige users op hoe vaak ze die taak gedaan hebben (via task dict)
    Neem de laagste mensen uit de lijst tot je taken.aantal_nodig of meer mensen hebt. # stel je hebt 4 mensen nodig en je hebt p1: 0, p2: 0, p3: 1, p4: 2, p5: 2, p6: 2, p7: 10. Dan kies je p5 p6 p4 allemaal omdat die evenveel keer de taak hebben gedaan)
    shuffle deze mensen, en pak de eerste taken.aantal_nodig



### Beveiliging

Als je iets van data update moet je een wachtwoor ingeven, firebase zal checken of dit wachtwoord klopt (wachtwoord wordt dan meegegeven)


---

## Vastgestelde Firestore-structuur

Uitgelezen uit de echte database (project `opkuisapp-3789e`), niet gegokt:

```
Households/{hid}                   ← let op: hoofdletter H
  tasks/{docId} → { id, name, priority }
  users/{docId} → { id, name, tak, tasks: { "<taakNAAM>": aantal } }
```

- `id` staat ook als veld ín het document en is gelijk aan het document-id.
- **`user.tasks` is gekeyd op taaknaam, niet op taak-id.** Daarom schrijven
  `renameTask` en `deleteTask` in `src/data/householdRepo.ts` die key in álle
  user-documenten mee. Zonder dat zou hernoemen de geschiedenis wissen.
- `Households/main` was oorspronkelijk een *phantom document*: het bestond enkel
  als parent van de subcollections en had geen velden. Daarom raakt
  `acceptSchedule` het aan met `set(..., { merge: true })` en niet met `update`.
- Bij de eerste inventarisatie: 6 taken (keuken 5, beneden 4, boven 3, buiten 2,
  materiaalkot 1, wc 0) en 35 users.
- `tak` is later toegevoegd en is één van `Bever, Welpen, Wolven, JVG, VG,
  Seniors`. De 35 bestaande users hebben het veld nog niet; die lezen als `null`
  en staan in de lijsten onderaan onder "Zonder tak" tot iemand ze een tak geeft.

## Takken

`src/domain/tak.ts` bevat de vaste orde (`TAKKEN`) en is de bron van waarheid:
overal waar leiding getoond wordt — de beheerlijst, de aanwezigheidslijst, de
namen per taak in het resultaat en de gekopieerde tekst — wordt op tak gesorteerd
en daarbinnen op naam. De tak heeft géén invloed op het schema-algoritme.

## Architectuur

```
src/domain/   pure logica, importeert GEEN Firebase → unit-testbaar
src/data/     enige plek die Firestore aanraakt
src/hooks/    live data + de wachtwoord-gate
src/screens/  één bestand per scherm uit images/
```

Die scheiding is het punt: `generateSchedule` is een pure functie met een
injecteerbare `rng`, dus het algoritme is te testen zonder emulator of netwerk.

## Beveiliging

Lezen mag iedereen met de link. Schrijven vereist een ingelogde sessie: bij de
eerste schrijfactie vraagt `useWriteGate` het wachtwoord en logt in met één
gedeeld Firebase Auth-account (`opkuis@opkuisapp.local`). Firebase bewaart het
wachtwoord gehasht en remt brute-force zelf af.

De variant "wachtwoord meesturen in de payload en in de rules vergelijken" is
bewust *niet* gebruikt: rules valideren `request.resource.data`, dus het veld
belandt in het document en zou met open reads publiek leesbaar zijn. Bovendien
heeft een delete geen payload, dus verwijderen zou onbeveiligd blijven.

## Commando's

```
npm run dev -- --host    # dev-server, ook bereikbaar op de gsm
npm test                 # domeintests
npm run build            # productie-build in dist/
```
