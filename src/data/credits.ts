/**
 * Credits des photos de fleurs (Wikimedia Commons).
 *
 * Les images de `public/flora/` sont des DERIVES (detourage, etalonnage vers le
 * carmin) de photos sous licence Creative Commons BY / BY-SA : l'auteur et la
 * licence DOIVENT rester affiches sur le site (pied de page), et les fichiers
 * derives sont places sous la meme licence que leur original.
 */
export interface PhotoCredit {
  file: string
  title: string
  author: string
  license: string
  licenseUrl: string
  source: string
}

export const PHOTO_CREDITS: readonly PhotoCredit[] = [
  {
    file: "peony-a.webp",
    title: "Peony, Hortus Haren.jpg",
    author: "Agnes Monkelbaan",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Peony,_Hortus_Haren.jpg"
  },
  {
    file: "peony-b.webp",
    title: "Paeonia lactiflora 'Red Charm' JRVdH 01.jpg",
    author: "Cephas",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Paeonia_lactiflora_%27Red_Charm%27_JRVdH_01.jpg"
  },
  {
    file: "peony-c.webp",
    title: "Paeonia 'Red Charm' Piwonia 2019-06-01 03.jpg",
    author: "Agnieszka Kwiecień, Nova",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Paeonia_%27Red_Charm%27_Piwonia_2019-06-01_03.jpg"
  },
  {
    file: "hibiscus-a.webp",
    title: "Hibiscus rosa-sinensis (94).jpg",
    author: "Dinkun Chen",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Hibiscus_rosa-sinensis_(94).jpg"
  },
  {
    file: "amaryllis-a.webp",
    title: "Amaryllis (52730009871).jpg",
    author: "judy dean from Cotswolds, United Kingdom",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    source: "https://commons.wikimedia.org/wiki/File:Amaryllis_(52730009871).jpg"
  },
  {
    file: "amaryllis-b.webp",
    title: "Amaryllis -- Hippeastrum 'Kolibri'.jpg",
    author: "Jim Evans",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Amaryllis_--_Hippeastrum_%27Kolibri%27.jpg"
  },
  {
    file: "amaryllis-c.webp",
    title: "Amaryllis Red.JPG",
    author: "Klander Brigade at English Wikipedia",
    license: "CC BY-SA 3.0",
    licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/",
    source: "https://commons.wikimedia.org/wiki/File:Amaryllis_Red.JPG"
  },
  {
    file: "amaryllis-d.webp",
    title: "Amaryllis -- 2024 -- 9912.jpg",
    author: "Dietmar Rabich",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Amaryllis_--_2024_--_9912.jpg"
  }
]
