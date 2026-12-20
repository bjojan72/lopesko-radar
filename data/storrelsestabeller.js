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
};
