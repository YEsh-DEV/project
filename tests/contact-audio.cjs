const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
let plays = 0, kills = 0, stops = 0;
const weights = { contact: 0 };
const projectVisible = { value: false };
const document = { hidden: false };
const mocks = {
  '../../../three/objects/avatar/animations': { animations: { getIsAwake: () => false } },
  '../utils/sounds': { playSound: () => { plays++; return 0; } },
  '../definitions/sprites': { sprites: { contact: { howl: { volume() {}, stop: () => stops++ } } } },
  '../../../animations/scenes': { sceneWeights: weights },
  '../../../utils/math': { clamp: (v, min, max) => Math.max(min, Math.min(max, v)) },
  '../../../composables/useRouteObserver': { projectVisible },
  gsap: { default: { delayedCall: () => ({ kill: () => kills++ }) } },
};
const context = { exports: {}, document, require: name => { assert(name in mocks, name); return mocks[name]; } };
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/features/sounds/core/contact.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS }
}).outputText, context);
const { tick, stopSnoreRepetition } = context.exports;
assert.equal(plays, 0, 'import must not play audio');
tick(); assert.equal(plays, 0);
weights.contact = 1; tick(false); assert.equal(plays, 0);
tick(true); tick(true); assert.equal(plays, 1);
stopSnoreRepetition(); tick(true); assert.equal(plays, 1, 'wake-up must not restart snoring');
assert.equal(stops, 1, 'sound id zero must be stopped');
weights.contact = 0; tick(); weights.contact = 1; tick(); assert.equal(plays, 2);
projectVisible.value = true; tick(); assert.equal(stops, 2);
projectVisible.value = false; document.hidden = true; tick(); assert.equal(plays, 2);
assert(kills >= 2);
console.log('PASS: sound lifecycle, mute, visibility, route exit and wake-up');
