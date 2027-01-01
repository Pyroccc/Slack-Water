// Slack Water: tuning. One place to change a number after release, without looking for the file it lives in.
// Each line is a path into one of the tables in TUNABLE (boot.js) and the value it should have instead. Applied last,
// just before the game starts, so it wins over every other file. Empty means the game exactly as written.
//
//   'GUNS.tender.dmg': 30,
//   'BEASTS.lark.hp': 70,
//   'MODES.hell.k': 1.3,
const TUNING = {};
