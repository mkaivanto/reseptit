# Käyttöohje: reseptien ylläpito Clauden avulla

Reseptisivusto: https://mkaivanto.github.io/reseptit/

Reseptejä lisätään, korjataan ja poistetaan kirjoittamalla pyyntö Claudelle tavallisella suomen kielellä. Claude hoitaa kaiken teknisen, ja muutos näkyy sivustolla muutaman minuutin kuluttua. Mitään ei tarvitse asentaa omalle koneelle, ja kaiken voi tehdä puhelimella.

## Käyttöönotto (tehdään kerran)

Tee nämä yhdessä sivuston omistajan kanssa. Aikaa kuluu noin 15–20 minuuttia.

1. **GitHub-tili.** Luo tili osoitteessa https://github.com, jos sinulla ei vielä ole sellaista. Kerro käyttäjänimesi omistajalle.
2. **Kutsu repoon.** Omistaja kutsuu sinut `reseptit`-repoon. Hyväksy kutsu sähköpostista tai osoitteessa https://github.com/mkaivanto/reseptit.
3. **Claude-tilaus.** Tarvitset Claude-tilauksen, johon Claude Code kuuluu (Pro tai ylempi).
4. **Claude-sovellus.** Asenna Claude-sovellus puhelimeen (App Store tai Google Play) ja kirjaudu sisään.
5. **Yhdistä GitHub.** Avaa sovelluksessa **Code**-välilehti, tai selaimessa https://claude.ai/code, ja seuraa ohjeita GitHubin yhdistämiseksi. Kun sinulta kysytään ympäristöä, oletusasetukset käyvät.
6. **Testi.** Lisää yksi resepti yhdessä omistajan kanssa ohjeen [Näin lisäät reseptin](#näin-lisäät-reseptin) mukaan.

> Omistajalle: käyttäjän GitHub-tilillä pitää olla kirjoitusoikeus repoon (askel 2). Lisäksi Clauden GitHub-sovelluksen (https://github.com/apps/claude) pitää olla asennettuna repoon. Ilman sitä Claude voi lukea repoa mutta ei tallentaa muutoksia (push epäonnistuu virheellä 403).

## Näin lisäät reseptin

1. Avaa Claude-sovellus ja **Code**-välilehti.
2. Aloita uusi sessio ja valitse repoksi **reseptit** ja haaraksi **main**.
3. Kirjoita pyyntö, esimerkiksi:
   > Lisää resepti: Mummon lihapullat. 4 annosta. Ainekset: 400 g jauhelihaa, 1 sipuli, 1 dl korppujauhoja, 1 dl maitoa, 1 kananmuna, suolaa ja pippuria. Ohje: Sekoita korppujauhot ja maito ja anna turvota 10 min. Lisää muut aineet ja pyörittele pyöryköiksi. Paista pannulla kypsiksi.
4. Claude kysyy, jos jotain olennaista puuttuu. Vastaa kysymyksiin.
5. Kun Claude kertoo, että resepti on lisätty, odota muutama minuutti ja päivitä sivusto.

Resepti voi olla vapaata tekstiä, kuvakaappauksesta kirjoitettu tai keittokirjasta kopioitu. Claude muotoilee sen sivuston muotoon.

## Esimerkkipyyntöjä

| Haluat | Kirjoita esimerkiksi |
| --- | --- |
| Lisätä reseptin | "Lisää resepti: …" ja perään ainekset ja ohje |
| Korjata määrän | "Korjaa korvapuusteihin sokeria 1,5 dl, ei 2 dl" |
| Lisätä vinkin | "Lisää lohikeittoon huomio: maistuu paremmin seuraavana päivänä" |
| Lisätä lähteen | "Lisää hernekeittoon linkki alkuperäiseen reseptiin: https://…" |
| Vaihtaa tagit | "Lisää korvapuusteille tagi joulu" |
| Poistaa reseptin | "Poista kaalilaatikko" (Claude varmistaa ennen poistoa) |
| Nähdä tagit | "Mitä tageja sivustolla on käytössä?" |

## Kuvat

Kuva on vapaaehtoinen. Ilman kuvaa sivusto näyttää oletuskuvan.

1. Liitä kuva samaan viestiin reseptin kanssa, tai kirjoita myöhemmin "Lisää tämä kuva lohikeittoon" ja liitä kuva.
2. Claude pienentää kuvan ja poistaa siitä sijaintitiedot automaattisesti.

Jos Claude kertoo, ettei se saa kuvaa käsiteltyä, se pyytää lataamaan kuvan GitHubiin:

1. Avaa puhelimen selaimessa https://github.com/mkaivanto/reseptit/tree/main/content/inbox
2. Valitse **Add file → Upload files** ja valitse kuva.
3. Paina **Commit changes**.
4. Kerro Claudelle, että kuva on ladattu, ja minkä reseptin kuva se on.

## Hyvä tietää

- **Yksi resepti kerrallaan.** Voit jatkaa samassa sessiossa seuraavaan reseptiin, mutta pyydä yksi asia kerrallaan.
- **Claude ei keksi mitään.** Jos jokin määrä tai aika puuttuu, Claude kysyy sitä. Anna tiedot niin tarkasti kuin tiedät.
- **Et voi rikkoa sivustoa.** Jokainen muutos tarkistetaan automaattisesti ennen julkaisua. Virheellinen resepti ei päädy sivustolle, ja Claude korjaa sen itse.
- **Kaikki muutokset tallentuvat historiaan.** Väärin mennyt muutos voidaan aina palauttaa. Pyydä Claudea korjaamaan se, tai ota yhteys omistajaan.
- **Sivuston ulkoasu ja toiminnot** (värit, uudet sivut ja niin edelleen) eivät kuulu tähän työnkulkuun. Claude voi tehdä nekin, mutta ne julkaistaan vasta, kun omistaja on hyväksynyt ne.

## Ongelmatilanteet

| Tilanne | Mitä tehdä |
| --- | --- |
| Muutos ei näy sivustolla | Odota 5 minuuttia ja päivitä sivu. Jos se ei vieläkään näy, kysy Claudelta samassa sessiossa "Onko muutos julkaistu?" |
| Claude kertoo teknisestä viasta | Vika ei johdu sinusta. Ilmoita omistajalle ja kerro, mitä yritit tehdä. |
| Repoa ei löydy listasta | GitHub-yhteys tai kutsu puuttuu. Ota yhteys omistajaan. |
| Claude pyytää lupaa tehdä jotain | Reseptin muokkaukseen liittyvät pyynnöt voi hyväksyä. Jos jokin pyyntö tuntuu oudolta, kysy ensin omistajalta. |
| Resepti meni väärin | Kirjoita mikä on väärin, esim. "Lihapullien uunin lämpötila on 200 astetta, ei 225". |
