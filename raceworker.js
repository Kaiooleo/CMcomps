/* Simulações em segundo plano (Web Worker): o mesmo motor (raceengine.js), fora da tela.
   Recebe { id, fn, args } e devolve { id, r } (ou { id, err }). */
/* global importScripts */
self.window = self;
importScripts("raceengine.js");
self.onmessage = (e) => {
  const { id, fn, args } = e.data;
  try {
    self.postMessage({ id, r: self.CMRace[fn](...args) });
  } catch (err) {
    self.postMessage({
      id,
      err: String(err && err.message ? err.message : err),
    });
  }
};
