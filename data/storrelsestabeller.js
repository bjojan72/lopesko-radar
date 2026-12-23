// Størrelsestabeller per merke, for feeds som oppgir UK eller US uten å si det.
// Bare tabeller fra merket selv eller flere uavhengige kilder som stemmer overens.
// Nøkkel: merkenavn med små bokstaver. system: hvilket system feeden bruker.

export const STORRELSESTABELLER = {
  icebug: {
    system: 'UK',
    // Unisex. Kilde: Bergfreunde (Icebug size charts) og Sport Conrad, sjekket 20.12.2026.
    // Icebug NO sin feed bruker UK uten å oppgi det (4, 7.5, 10, 13).
    tilEu: {
      3: 36, 3.5: 36.5, 4: 37, 4.5: 37.5, 5: 38, 5.5: 39, 6: 40, 6.5: 40.5, 7: 41, 7.5: 41.5,
      8: 42, 8.5: 42.5, 9: 43, 9.5: 44, 10: 45, 10.5: 45.5, 11: 46, 11.5: 46.5, 12: 47, 13: 48, 14: 49,
    },
  },
  brooks: {
    system: 'US',
    // Kilde: Brooks sin egen størrelsesguide (brooksrunning.com, «Shoe size comparison»),
    // sjekket 21.12.2026. Samme tabell gir UK = US minus 1.
    tilEu: {
      5: 37.5, 5.5: 38, 6: 38.5, 6.5: 39, 7: 40, 7.5: 40.5, 8: 41, 8.5: 42, 9: 42.5, 9.5: 43,
      10: 44, 10.5: 44.5, 11: 45, 11.5: 45.5, 12: 46, 12.5: 46.5, 13: 47.5, 14: 48.5, 15: 49.5, 16: 50.5,
    },
    // Dame. Kilde: brooksrunning.com «Women's running shoes size guides», sjekket 21.12.2026.
    tilEuDame: {
      5: 35.5, 5.5: 36, 6: 36.5, 6.5: 37.5, 7: 38, 7.5: 38.5, 8: 39, 8.5: 40, 9: 40.5, 9.5: 41,
      10: 42, 10.5: 42.5, 11: 43, 11.5: 44, 12: 44.5, 12.5: 45, 13: 45.5,
    },
  },
  altra: {
    system: 'US',
    // Kilde: altrarunning.com «Size Chart», Men's Shoes Size Chart og Women's Shoes Size Chart, sjekket 23.12.2026.
    tilEu: {
      4: 37, 4.5: 37.5, 5: 38, 5.5: 38.5, 6: 39, 6.5: 39.5, 7: 40, 7.5: 40.5, 8: 41, 8.5: 42, 9: 42.5, 9.5: 43,
      10: 44, 10.5: 44.5, 11: 45, 11.5: 46, 12: 46.5, 12.5: 47, 13: 48, 14: 49, 15: 50, 16: 51.5,
    },
    tilEuDame: {
      4: 34.5, 4.5: 35, 5: 35.5, 5.5: 36, 6: 37, 6.5: 37.5, 7: 38, 7.5: 38.5, 8: 39, 8.5: 40, 9: 40.5, 9.5: 41,
      10: 42, 10.5: 42.5, 11: 43, 11.5: 44, 12: 44.5, 13: 46,
    },
  },
  mizuno: {
    system: 'US',
    // Kilde: Mizunos egen «Footwear Size Guide» (nzl.mizuno.com), kolonnene Men's US, Women's US og EU. Sjekket 23.12.2026.
    // Mizuno har ikke halve EU-størrelser overalt: 43,5 finnes ikke, det går fra 43 til 44.
    tilEu: {
      4.5: 36, 5: 36.5, 5.5: 37, 6: 38, 6.5: 38.5, 7: 39, 7.5: 40, 8: 40.5, 8.5: 41, 9: 42, 9.5: 42.5, 10: 43,
      10.5: 44, 11: 44.5, 11.5: 45, 12: 46, 12.5: 46.5, 13: 47, 14: 48.5,
    },
    tilEuDame: {
      6: 36, 6.5: 36.5, 7: 37, 7.5: 38, 8: 38.5, 8.5: 39, 9: 40, 9.5: 40.5, 10: 41, 10.5: 42, 11: 42.5, 11.5: 43,
      12: 44, 12.5: 44.5, 13: 45, 13.5: 46, 14: 46.5, 14.5: 47, 15.5: 48.5,
    },
  },
  puma: {
    system: 'US',
    // Kilde: Pumas egen «PUMA Size Guide» (eu.puma.com), Men's shoes, kolonnene US og DE. Sjekket 23.12.2026.
    // Dametabellen der er uregelmessig mot herretabellen (1,5 til 2 størrelser forskjell) og er ikke tatt med.
    tilEu: {
      6: 38, 6.5: 38.5, 7: 39, 7.5: 40, 8.5: 41, 9: 42, 9.5: 42.5, 10: 43, 10.5: 44, 11: 44.5, 11.5: 45, 12: 46,
      12.5: 46.5, 13: 47, 14: 48.5, 15: 49.5, 16: 51,
    },
  },
  'new balance': {
    system: 'US',
    // Kilde: newbalance.com «Size & Width Guide», Men's/Unisex og Women's, sjekket 21.12.2026.
    tilEu: {
      4: 36, 4.5: 37, 5: 37.5, 5.5: 38, 6: 38.5, 6.5: 39.5, 7: 40, 7.5: 40.5, 8: 41.5, 8.5: 42, 9: 42.5, 9.5: 43,
      10: 44, 10.5: 44.5, 11: 45, 11.5: 45.5, 12: 46.5, 12.5: 47, 13: 47.5, 13.5: 48.5, 14: 49, 15: 50, 16: 51,
    },
    tilEuDame: {
      5: 35, 5.5: 36, 6: 36.5, 6.5: 37, 7: 37.5, 7.5: 38, 8: 39, 8.5: 40, 9: 40.5, 9.5: 41, 10: 41.5,
      10.5: 42.5, 11: 43, 11.5: 43.5, 12: 44, 12.5: 45, 13: 45.5,
    },
  },
  asics: {
    system: 'US',
    // Herre. Kilde: asics.com «ASICS Size Guide», Men's Shoes Size Chart, sjekket 21.12.2026.
    tilEu: {
      4: 36, 4.5: 37, 5: 37.5, 5.5: 38, 6: 39, 6.5: 39.5, 7: 40, 7.5: 40.5, 8: 41.5, 8.5: 42, 9: 42.5, 9.5: 43.5,
      10: 44, 10.5: 44.5, 11: 45, 11.5: 46, 12: 46.5, 12.5: 47, 13: 48, 13.5: 48.5, 14: 49, 14.5: 49.5, 15: 50.5,
    },
  },
};

// Breddekoder. Samme bokstav betyr ulik bredde for herre og dame.
// Kilde: Brooks «Shoe width comparison» og Asics «Width Chart», sjekket 21.12.2026. Begge bruker samme koder.
// Herre: B smal, D normal, 2E bred, 4E ekstra bred. Dame: 2A smal, B normal, D bred, 2E ekstra bred.
export const BREDDEKODER = {
  herre: { b: 'smal', d: 'normal', '2e': 'bred', '4e': 'bred' },
  dame: { '2a': 'smal', b: 'normal', d: 'bred', '2e': 'bred' },
};
