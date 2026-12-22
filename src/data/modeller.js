// Støtte per modell: nøytral eller stabil, slik merkene selv plasserer skoen.
// Stabile sko er laget for løpere som overpronerer. Løpere som underpronerer (supinerer)
// eller har nøytralt steg bruker nøytrale sko. Modeller vi ikke kjenner får ingen merking,
// for vi gjetter ikke.
const STABIL = [
  /gel[- ]?kayano/, /\bgt[- ]?(1000|2000)\b/,            // Asics
  /adrenaline/, /\bgts\b/, /\bbeast\b/, /addiction/,      // Brooks
  /arahi/, /gaviota/,                                     // Hoka
  /\bguide\b/, /hurricane/, /tempus/,                     // Saucony
  /\b860\b/, /vongo/,                                     // New Balance
  /structure/,                                            // Nike
  /wave inspire/, /wave horizon/,                         // Mizuno
];
const NOYTRAL = [
  /nimbus/, /novablast/, /cumulus/, /superblast/, /megablast/,
  /ghost/, /glycerin/, /clifton/, /bondi/, /\bmach\b/, /speedgoat/,
  /cloudmonster/, /endorphin/, /triumph/, /\bride\b/, /kinvara/,
  /adizero/, /pegasus/, /vomero/, /\b1080\b/, /\b880\b/, /rebel/,
];

/** 'stabil', 'noytral' eller null når vi ikke kjenner modellen. */
export function stotteFor(tittel = '') {
  const t = tittel.toLowerCase();
  if (STABIL.some((r) => r.test(t))) return 'stabil';
  if (NOYTRAL.some((r) => r.test(t))) return 'noytral';
  return null;
}

// Steget til løperen, og hvilken skotype det gir.
export const STEG = [
  ['', 'Alle'],
  ['under', 'Underpronerer'],
  ['noytral', 'Nøytral'],
  ['over', 'Overpronerer'],
];
export const STOTTE_FOR_STEG = { under: 'noytral', noytral: 'noytral', over: 'stabil' };
export const STEGTEKST = {
  under: 'Viser nøytrale sko. Det er de som anbefales når du underpronerer, gjerne med god demping.',
  noytral: 'Viser nøytrale sko.',
  over: 'Viser stabile sko, laget for deg som overpronerer.',
};
