---
# RESEPTIPOHJA – kopioi tämä tiedosto polkuun content/recipes/<slug>.md
# Slug = tiedostonimi = osoite. Otsikosta: pienet kirjaimet, ä→a, ö→o, å→a,
# välilyönnit → väliviiva. Esim. "Mummon lihapullat" → mummon-lihapullat.md
# Poista #-kommentit ja kentät, joita et tarvitse (valinnaiset on merkitty).

# PAKOLLINEN. Reseptin nimi, 3–100 merkkiä.
title: Reseptin nimi

# PAKOLLINEN. 1–2 lausetta, 20–200 merkkiä. Näkyy etusivun kortissa.
summary: Lyhyt kuvaus siitä, millainen ruoka on ja milloin se sopii tarjolle.

# VALINNAINEN. Kuva lisätään komennolla: npm run image:add -- <kuvatiedosto> <slug>
# Polku on aina ./images/<slug>.webp. Ilman kuvaa näytetään oletuskuva.
image: ./images/slug.webp

# PAKOLLINEN, JOS KUVA ON ANNETTU. Kuvaus näkövammaisille: mitä kuvassa näkyy.
imageAlt: Kuvaus kuvasta

# VALINNAINEN. Luku (4) tai teksti ("6–8 annosta", "noin 30 kpl").
servings: 4

# PAKOLLINEN. Vähintään yksi ryhmä, jossa vähintään yksi ainesosa.
# Ryhmän title on valinnainen; jätä se pois, jos ryhmiä on vain yksi.
# amount on vapaata tekstiä ("2 dl", "ripaus") ja valinnainen.
ingredientGroups:
  - title: Taikina
    items:
      - { name: vehnäjauhot, amount: 5 dl }
      - { name: suola, amount: ripaus }
  - title: Täyte
    items:
      - { name: voi, amount: 100 g }

# VALINNAINEN. Vinkit ja huomiot listana.
notes:
  - Vinkki tai huomio.

# VALINNAINEN. 0–5 linkkiä, url alkaa https://. Esim. alkuperäinen resepti tai video.
links:
  - { title: Alkuperäinen resepti, url: https://example.com/resepti }

# PAKOLLINEN. 1–8 tagia, pienillä kirjaimilla, ei välilyöntejä (käytä väliviivaa).
# Katso käytössä olevat tagit: npm run tags
tags: [arkiruoka]

# PAKOLLINEN. Päivämäärät muodossa YYYY-MM-DD.
# created ei muutu koskaan. updated päivitetään aina, kun reseptiä muokataan.
created: 2026-01-01
updated: 2026-01-01
---

<!-- PAKOLLINEN: valmistusohjeet. Numeroitu lista, jos vaiheita on selvästi, muuten tavallista tekstiä. -->

1. Ensimmäinen vaihe.
2. Toinen vaihe.
