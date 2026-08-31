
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
