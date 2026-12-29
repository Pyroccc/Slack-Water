// Slack Water: item sizes and item drawings. 40 units per grid cell. Fills named st/wd/br/cl/gl are gradients in index.html.
const SIZE = {
  tender: [2, 1],
  kestrel: [2, 1],
  stoop: [4, 1],
  taconic: [4, 1],
  shuttle: [3, 2],
  sexton: [4, 1],
  ninth: [4, 2],
  ridge: [5, 1],
  adair: [4, 2],
  flywheel: [5, 2],
  coat: [2, 3],
  wax: [2, 3],
  vest: [2, 3],
  dive: [3, 3],
  trauma: [2, 1],
  water: [1, 2],
  coffee: [1, 2],
  knife: [2, 1],
  sound1: [1, 2],
  sound2: [1, 2],
  sound3: [2, 2],
  tool1: [2, 1],
  tool2: [2, 2],
  tool3: [3, 2],
  gk1: [2, 1],
  gk2: [2, 1],
  gk3: [2, 1],
  gk4: [2, 1],
  sk2: [2, 1],
  uarm: [1, 2],
  ulin: [1, 2],
  uhar: [2, 1],
  upch: [2, 1],
  uopt: [2, 1],
  wood: [2, 1],
  rib: [1, 2],
  plate: [2, 1],
  fork: [1, 2]
};
const sizeOf = i => (i.part ? (i.part === 'barrel' ? [2, 1] : [1, 1]) : SIZE[i.k] || [1, 1]);
const pa = (d, f = 'url(#st)', x = '') => `<path d="${d}" fill="${f}" ${x}/>`,
  ln = (d, c = '#0008', w = 1.5) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`,
  ci = (x, y, r, f = 'url(#st)', e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const WD = 'url(#wd)',
  BR_ = 'url(#br)',
  GL = 'url(#gl)',
  DK = '#1b191a';
const HI = '#ffffff40';
const ART = {
  tender: () =>
    pa('M6 12h38v7H6zM8 9h4v4H8z') +
    pa('M40 9h18l6 8-2 8H42l-4-4v-9z') +
    pa('M41 10h13v13H41z', 'url(#st2)') +
    ln('M41 14h13M41 19h13') +
    pa('M58 17l8 2c1 8 6 12 6 17H61c-1-7-5-9-6-13z', WD) +
    ln('M46 25q2 8 8 4', '#77716c', 2) +
    pa('M60 9l5-3 1 5z') +
    ln('M7 13h36', HI, 1),
  kestrel: () =>
    pa('M6 9h60v11H6z') +
    pa('M10 20h50l2 4H12z', 'url(#st2)') +
    pa('M47 22h17l5 15H53z', DK) +
    ln('M50 26l13 0M52 30l13 0M53 34l13 0', '#fff2', 1) +
    ln('M36 24q2 8 11 4', '#5f5a58', 2) +
    ln('M54 10v9M57 10v9M60 10v9M63 10v9') +
    pa('M24 10h12v4H24z', '#111') +
    ln('M7 10h57', HI, 1),
  stoop: () =>
    pa('M4 13h92v4H4zM4 18h92v4H4z') +
    pa('M94 11h20l4 4v9H96z', 'url(#st2)') +
    pa('M50 22h42v6H54z', WD) +
    pa('M116 14c14 0 20 5 40 6v14c-18-2-26-8-40-10z', WD) +
    ln('M102 24q3 8 10 1', '#6b6562', 2) +
    ln('M5 14h90', HI, 1) +
    ln('M124 18c10 1 18 5 28 6', '#fff2', 1),
  taconic: () =>
    pa('M4 13h78v4H4zM12 18h68v4H12z') +
    pa('M80 11h32l4 5v8H82z', BR_) +
    pa('M42 17h36v7H46z', WD) +
    pa('M114 14c12 1 22 6 42 6v13c-18 0-28-8-42-9z', WD) +
    ln('M92 25c0 9 14 10 20 5s-2-7-4-6', '#6f6863', 2.4) +
    pa('M10 9h3v4h-3z') +
    ln('M5 14h76', HI, 1),
  shuttle: () =>
    pa('M14 27h16v6H14z') +
    pa('M28 22h58l6 5v12H30z') +
    ln('M36 27h3M43 27h3M50 27h3M57 27h3', '#0009', 3) +
    pa('M42 38h11l-3 33H39z', 'url(#st2)') +
    ln('M42 47h9M41 55h9M41 63h9') +
    pa('M70 38h12l5 22H76z', DK) +
    ln('M58 40q3 9 12 5', '#5f5a58', 2) +
    ln('M90 26h22M90 37h16M112 24v26', '#77716c', 3) +
    ln('M30 23h55', HI, 1),
  sexton: () =>
    pa('M4 12h90v5H4zM8 18h70v5H8z') +
    pa('M40 17h32v9H42z', WD) +
    ln('M46 18v7M51 18v7M56 18v7M61 18v7M66 18v7', '#0006', 1.5) +
    pa('M92 10h26l3 5v9H94z', 'url(#st2)') +
    pa('M118 15c12 0 22 5 38 5v14c-15-1-28-9-40-10z', WD) +
    ln('M104 24q3 8 10 1', '#6b6562', 2) +
    ln('M5 13h88', HI, 1),
  ninth: () =>
    pa('M4 31h36v4H4zM8 26h3v6H8z') +
    pa('M34 27h38v11H34z', '#33342d') +
    ln('M40 30h26M40 34h26', '#0009', 1.5) +
    pa('M70 24h40l4 6v10H72z') +
    pa('M76 40h13l5 27H82c-4-8-6-18-6-27z', 'url(#st2)') +
    pa('M98 39h11l5 19h-11z', '#2a2a26') +
    pa('M112 28h16v7h-16z') +
    pa('M126 25h28v20h-9l-19-8z', '#33342d') +
    pa('M74 18h28v6H74z', DK) +
    ln('M5 32h34M72 25h36', HI, 1),
  ridge: () =>
    pa('M4 17h112v4H4z') +
    pa('M50 20h70l14-2c16 1 24 7 60 7v10c-26 0-40-6-60-8H54z', WD) +
    pa('M96 14h34v7H96z', 'url(#st2)') +
    ln('M122 17l6 9', '#8d8781', 3) +
    ci(129, 27, 3) +
    pa('M80 3h50v7H80zM76 1h9v11h-9zM126 2h8v9h-8z', DK) +
    pa('M92 9h4v6h-4zM116 9h4v6h-4z') +
    ln('M5 18h90', HI, 1) +
    ci(80, 6, 3, '#4f7c80'),
  adair: () =>
    pa('M3 31h26v5H3zM3 29h9v9H3z') +
    pa('M26 26h50v13H26z', '#5c342b') +
    ln('M32 29h7M43 29h7M54 29h7M65 29h7M32 35h7M43 35h7M54 35h7', '#0009', 3) +
    pa('M74 24h40l3 5v12H76z') +
    pa('M80 41h15l3 30H83z', 'url(#st2)') +
    ln('M82 50h14M83 58h14') +
    pa('M102 40h11l5 19h-11z', DK) +
    pa('M116 27h12v10h-12zM126 24h28v18l-9 6h-19z', '#5c342b') +
    pa('M70 12h34v9H70zM76 20h5v5h-5zM94 20h5v5h-5z', DK) +
    ci(72, 16.5, 3, '#a35b45') +
    ln('M76 25h36', HI, 1),
  flywheel: () =>
    pa('M4 25h72v6H4zM4 23h10v10H4z') +
    ln('M20 25v6M28 25v6M36 25v6M44 25v6', '#0009', 3) +
    pa('M66 20h62l6 6v18H68z') +
    ci(92, 56, 21, 'url(#st2)') +
    ci(92, 56, 14, 'none', 'stroke="#0008" stroke-width="2"') +
    ci(92, 56, 4, BR_) +
    pa('M118 43h12l6 22h-12z', WD) +
    pa('M132 26c14 0 20 2 62 6v20c-28-4-44-12-62-14z', WD) +
    ln('M34 31l-12 40M38 31l8 40', '#77716c', 3) +
    ln('M78 18h34v-6H84z', '#8b8580', 3) +
    ln('M68 21h58', HI, 1),
  bandage: () =>
    pa('M8 14h20v16H8z', '#cdbfa8') +
    pa('M28 14a5 8 0 010 16a5 8 0 010-16z', '#a99a83') +
    ln('M28 19a2 3 0 010 6', '#6b5d4c') +
    ln('M10 30l-3 4h9', '#cdbfa8', 4) +
    ln('M9 18h17M9 25h17', '#0002', 1),
  kit: () =>
    pa('M5 10h30v22H5z', '#a9a08e') +
    pa('M5 10h30v7H5z', '#c4bba7') +
    pa('M5 21h30v6H5z', '#3f6352') +
    pa('M16 14h8v5h-8z', '#6b6458') +
    ln('M6 31h28', '#0006', 2),
  trauma: () =>
    pa('M4 8h72v26H4z', '#5b3a30') +
    pa('M4 8h72v9H4z', '#744a3c') +
    pa('M22 6h7v30h-7zM51 6h7v30h-7z', '#2d2220') +
    ln('M40 19v11M34.500 24.500h11', '#ddcfb8', 3.5) +
    pa('M21 15h9v6h-9zM50 15h9v6h-9z', BR_),
  aspirin: () =>
    pa('M12 14h16v21H12z', '#7a5a34') +
    pa('M13 7h14v7H13z', '#d5cab5') +
    pa('M12 19h16v10H12z', '#cfc0a0') +
    ln('M15 22h10M15 25h7', '#54402b', 1) +
    pa('M14 15h3v19h-3z', '#fff3'),
  antib: () =>
    pa('M7 9h26v24H7z', '#8b9a97') +
    [13, 20, 27]
      .map(x =>
        [15, 22, 29].map(y => `<ellipse cx="${x}" cy="${y - 1}" rx="2.800" ry="2.200" fill="#d8cdb6"/>`).join('')
      )
      .join('') +
    ln('M7 9h26', '#fff5', 1),
  flush: () =>
    pa('M16 5h8v7l5 6v17H11V18l5-6z', '#476f6d') +
    pa('M12 22h16v12H12z', '#7fb0a4') +
    pa('M15 4h10v5H15z', BR_) +
    ln('M14 19v14', '#fff6', 1.5),
  bread: () =>
    pa('M4 24c0-10 8-14 17-14s15 5 15 13-5 8-16 8S4 31 4 24z', '#86592f') +
    pa('M7 22c1-7 7-10 14-10s12 4 12 8z', '#a8753f') +
    ln('M13 13l4 8M20 12l4 8M27 14l3 6', '#5c3b1f', 2),
  stew: () =>
    pa('M9 8h22v25H9z') +
    pa('M9 13h22v15H9z', '#7c3526') +
    `<ellipse cx="20" cy="8" rx="11" ry="3" fill="#9a9590"/>` +
    pa('M14 17h12v7H14z', '#cfbb93') +
    ln('M11 11v20', HI),
  water: () =>
    pa('M14 6h12v8l5 8v48q0 4-4 4H13q-4 0-4-4V22l5-8z', '#5f7d80') +
    pa('M10 32h20v37q0 3-3 3H13q-3 0-3-3z', '#7ea6a6') +
    pa('M13 3h14v7H13z', '#3b3532') +
    ln('M13 24v44', '#fff6', 2),
  coffee: () =>
    pa('M10 20h20v52H10z', '#3f4a40') +
    pa('M11 5h18v15H11z') +
    pa('M10 26h20v4H10zM10 62h20v4H10z') +
    ln('M14 22v48', '#fff3', 2),
  meat: () =>
    pa('M6 24c-1-9 7-16 15-15s14 5 13 12-6 12-14 12S7 31 6 24z', '#7e3a35') +
    ln('M12 20c5-6 11-5 17-2M12 26c6-4 11-3 16 0', '#c69a8d', 2),
  roast: () =>
    pa('M6 24c-1-9 7-16 15-15s14 5 13 12-6 12-14 12S7 31 6 24z', '#5e3520') +
    ln('M11 18l14 13M16 13l14 13M24 11l9 9', '#2c1710', 2) +
    ln('M12 16c4-4 8-4 12-3', '#fff3'),
  scrap: () =>
    pa('M5 28l9-16 8 5-7 16z') +
    pa('M18 10l16 4-3 9-15-4z', '#7a4a33') +
    ci(28, 27, 6, 'url(#st2)') +
    ci(28, 27, 2.5, '#141213'),
  cloth: () =>
    pa('M6 12h26l3 5v14H9l-3-5z', '#8f8673') +
    pa('M6 12h26v6H6zM6 21h28v4H7z', '#a99f8a') +
    ln('M8 18h25M8 27h26', '#0005', 1),
  wood: () =>
    pa('M4 12h66v7H4z', WD) +
    pa('M10 21h66v7H10z', WD) +
    pa('M6 29h58v6H6z', WD) +
    ln('M8 15h40M20 24h44M12 32h30', '#0004', 1),
  powder: () =>
    pa('M12 12c-6 9-7 21-2 22h20c5-1 4-13-2-22z', '#736650') +
    pa('M12 7h16l-2 6H14z', '#8d7e64') +
    ln('M12 13h16', '#352c22', 2.5) +
    ci(20, 24, 5, '#231f1d'),
  oil: () =>
    pa('M9 18h20v16H9z') +
    pa('M11 18l6-7h5l5 7z', 'url(#st2)') +
    ln('M20 11L34 4', '#9a9590', 2.5) +
    pa('M12 22h14v7H12z', '#96653a'),
  wire: () =>
    [13, 10, 7].map(r => ci(20, 20, r, 'none', 'stroke="#a5623a" stroke-width="2.600"')).join('') +
    ln('M31 27l4 6', '#c98556', 2.5) +
    ln('M10 14c3-5 8-7 13-6', '#e0a67c', 1),
  rib: () =>
    ln('M12 74C8 50 14 24 28 6', '#7d8186', 3) +
    ln('M20 74c-2-20 2-40 12-56', '#5a5e63', 2) +
    pa('M13 60c-4-18 4-38 14-50 0 16-2 38-14 50z', '#2f3138aa') +
    ci(28, 6, 2.5, BR_),
  roe: () =>
    [
      [14, 24, 7],
      [25, 26, 6],
      [20, 14, 6],
      [28, 16, 4.5],
      [12, 14, 4]
    ]
      .map(([x, y, r]) => ci(x, y, r, GL) + ci(x - r * 0.3, y - r * 0.3, r * 0.25, '#fff9'))
      .join(''),
  clapper: () =>
    ln('M20 5v18', '#8d7440', 4) +
    ci(20, 27, 9, BR_) +
    ci(17, 24, 2.5, '#fff5') +
    ci(20, 6, 3.5, 'none', 'stroke="#8d7440" stroke-width="2"'),
  pin: () =>
    ln('M8 33L30 11', '#b7b1aa', 2) +
    ci(31, 9, 4.5, '#9c3a2c') +
    ln('M7 24L24 7', '#8d8781', 1.5) +
    ci(25, 6, 3, '#d9cbb6'),
  shoe: () =>
    ln('M11 33C4 18 9 6 20 6s16 12 9 27', '#66605e', 7) +
    ln('M11 31C5 18 10 8 20 8', '#a39c95', 1.5) +
    [
      [9, 25],
      [9, 15],
      [31, 25],
      [31, 15]
    ]
      .map(([x, y]) => ci(x, y, 1.3, '#111'))
      .join(''),
  chalk: () =>
    pa('M10 15c-5 8-5 18 0 19h20c5-1 5-11 0-19z', '#6f6a62') +
    pa('M10 15h20l-4-6H14z', '#89837a') +
    pa('M14 5h4v9h-4zM21 3h4v11h-4z', '#e6e0d4') +
    ln('M10 15h20', '#3a3431', 2) +
    ci(16, 26, 3, '#ffffff30'),
  knife: () =>
    pa('M4 21c14-9 28-10 42-9v9z') +
    pa('M46 10h4v13h-4z', BR_) +
    pa('M50 12h24q3 5 0 9H50z', WD) +
    ln('M6 20h38', '#fff6', 1) +
    ci(56, 16.5, 1.3, '#cda46a') +
    ci(67, 16.5, 1.3, '#cda46a'),
  sound1: () =>
    pa('M8 26h24v46H8z', WD) +
    ci(20, 40, 10, BR_) +
    ci(20, 40, 7.5, '#d8ccb0') +
    ln('M20 40l4-5', '#8e3426') +
    pa('M10 6h20l-7 14v8h-6v-8z', BR_) +
    ci(20, 62, 4, '#1c1817'),
  sound2: () =>
    pa('M7 22h26v52H7z', '#585b52') +
    pa('M11 27h18v14H11z', '#16211f') +
    ln('M12 35l4-4 3 6 4-8 5 6', '#7fd1b9', 1.3) +
    ln('M28 22V4', '#9a9590', 2.5) +
    ci(28, 4, 2.5, '#9c3a2c') +
    [48, 55, 62].map(y => ln(`M12 ${y}h16`, '#0007', 2)).join(''),
  sound3: () =>
    pa('M6 24h68v48H6z', '#4a4038') +
    pa('M10 29h34v24H10z', '#121d1c') +
    ci(27, 41, 9, 'none', 'stroke="#7fd1b9" stroke-width="1"') +
    ln('M27 41l7-6', '#7fd1b9') +
    ci(60, 38, 8, BR_) +
    ci(60, 58, 5) +
    ln('M14 24C14 6 50 4 62 24', '#8d8781', 3) +
    ln('M12 61h32M12 66h24', '#0008', 2.5),
  tin: () =>
    pa('M6 13l5-5h22l-4 5z', '#8a8784') +
    pa('M6 13h23v19H6z', '#66635f') +
    pa('M29 13l4-5v18l-4 6z', '#4a4745') +
    ln('M9 17h17M9 28h17', '#fff2', 1) +
    pa('M14 19h8v6h-8z', '#b19a6a'),
  fork: () => ln('M12 6v30q0 8 8 8t8-8V6', '#a39c95', 5) + ln('M20 44v28', '#8d8781', 6) + ln('M11 7v28', '#fff6', 1),
  tool1: () =>
    pa('M5 8h70v26H5z', '#5f5040') +
    ln('M16 12v18M28 12v18M40 12v18M52 12v18M64 12v18', '#aaa39b', 4) +
    pa('M5 19h70v15H5z', '#4c3f32') +
    pa('M13 5h6v9h-6zM49 4h6v10h-6z', WD) +
    ln('M7 21h66', '#8d7a61', 1),
  tool2: () =>
    pa('M5 12h70v58H5z', '#3f3630') +
    pa('M5 40h70v30H5z', '#332b27') +
    ln('M14 18v30M24 16v32M34 18v30', '#aaa39b', 5) +
    ln('M46 20l12 26M60 18L48 46', '#8d8781', 4) +
    ln('M68 18v28', '#b98a4a', 5) +
    ln('M7 42h66', '#857259', 1.5) +
    pa('M34 55h12v8H34z', BR_),
  tool3: () =>
    pa('M6 22h108v50H6z', '#54302a') +
    pa('M6 22h108v16H6z', '#6b3e34') +
    ln('M42 22V11h36v11', '#8d8781', 4) +
    pa('M18 32h12v12H18zM90 32h12v12H90z', BR_) +
    ln('M8 54h104', '#0007', 2) +
    pa('M6 22h5v50H6zM109 22h5v50h-5z'),
  sk1: () =>
    pa('M7 11h26v22H7z', '#6b5a48') +
    pa('M10 14h9v7h-9z', '#a33d2c') +
    pa('M21 14h9v7h-9z', '#cbbd9f') +
    ln('M11 29l18-4', '#d0cac2', 1.5) +
    ln('M10 16h9M10 18.500h9M21 16h9M21 18.500h9', '#0005', 1),
  sk2: () =>
    pa('M5 9h34v24H5z') +
    pa('M30 13h34v22H30z', 'url(#st2)') +
    [
      [9, 13],
      [35, 17],
      [60, 17],
      [60, 31],
      [35, 31]
    ]
      .map(([x, y]) => ci(x, y, 1.8, '#111'))
      .join('') +
    ln('M68 8v26', '#a5623a', 5),
  umech: () =>
    ci(17, 22, 10, 'none', 'stroke="#8d8781" stroke-width="5" stroke-dasharray="4 2.300"') +
    ci(17, 22, 6) +
    ci(29, 12, 5, 'none', 'stroke="#b98a4a" stroke-width="4" stroke-dasharray="3 1.800"') +
    ci(17, 22, 2, '#111'),
  ubody: () =>
    pa('M6 26L26 6l8 8-20 20z', 'url(#st2)') + ln('M12 26L27 11M17 29L31 15', '#0007') + ci(10, 28, 2, '#b98a4a'),
  uopt: () =>
    pa('M12 14h52v11H12zM5 10h12v19H5zM60 11h14v17H60z', '#2a2727') +
    ci(10, 19.5, 5, GL) +
    pa('M34 8h10v7H34z') +
    ln('M14 15h48', HI),
  uarm: () =>
    pa('M8 12q12-10 24 0v46q-12 16-24 0z') +
    ln('M12 16q8-6 16 0', HI, 2) +
    ln('M9 34h22', '#0006') +
    [
      [12, 26],
      [28, 26],
      [12, 48],
      [28, 48]
    ]
      .map(([x, y]) => ci(x, y, 1.6, '#111'))
      .join(''),
  ulin: () =>
    pa('M8 8h24v64H8z', '#4f5254') +
    ln('M8 20h24M8 32h24M8 44h24M8 56h24M16 8v64M24 8v64', '#0006', 1.5) +
    pa('M8 8h24v5H8z', '#767a7c'),
  upch: () =>
    ln('M4 9h72', '#6b533c', 6) +
    pa('M8 11h18v24H8zM31 11h18v24H31zM54 11h18v24H54z', '#5f5a3e') +
    pa('M7 9h20v11H7zM30 9h20v11H30zM53 9h20v11H53z', '#7a7450') +
    ci(17, 19, 2, BR_) +
    ci(40, 19, 2, BR_) +
    ci(63, 19, 2, BR_) +
    ln('M5 7h70', '#a5875f', 1),
  uhar: () =>
    ln('M8 8c12 26 50 26 64 0M20 34V22M60 34V22M8 32h64', '#6b533c', 6) +
    pa('M35 26h11v12H35z', BR_) +
    ln('M9 10c14 22 46 22 60 0', '#a5875f', 1),
  plate: () =>
    pa('M5 7h70v27H5z', BR_) +
    pa('M9 11h62v19H9z', '#5e4a26') +
    ln('M14 26c8-14 16 6 24-6s16 2 28-8', '#e2c581', 2) +
    ci(8, 10, 1.3, '#111') +
    ci(72, 31, 1.3, '#111')
};
const gkArt = (n, c) =>
  pa('M5 10h70v24H5z', c) +
  pa('M5 10h70v8H5z', '#fff2') +
  ln('M14 28h22', '#b3ada5', 3) +
  ln('M42 22l12 9M54 22l-12 9', '#b98a4a', 2.5) +
  `<text x="67" y="31" font-size="13" font-weight="700" text-anchor="middle" fill="#efe6d6" font-family="Barlow,sans-serif">${['', 'I', 'II', 'III', 'IV'][n]}</text>`;
['#5a5346', '#4d5a50', '#5b4536', '#4b3032'].forEach((c, i) => {
  ART['gk' + (i + 1)] = () => gkArt(i + 1, c);
});
const suitArt = (c, c2, w = 80, k = 0) => {
  const m = w / 2;
  return (
    pa(`M${m - 16} 14L${m - 32} 26 ${m - 38} 84l12 3 5-34v58h42V53l5 34 12-3-6-58-16-12z`, c) +
    pa(`M${m - 16} 14L${m} 32l16-18-6-6H${m - 10}z`, c2) +
    ln(`M${m} 32v79`, '#0008', 2) +
    pa(`M${m - 21} 74h15v18h-15zM${m + 6} 74h15v18H${m + 6}z`, c2) +
    pa(`M${m - 21} 62h42v6h-42z`, '#2b2320') +
    pa(`M${m - 4} 61h8v8h-8z`, BR_) +
    ln(`M${m - 32} 28l-5 52`, '#fff2', 1.5) +
    (k === 1
      ? pa(`M${m - 22} 12h44l-6-9h-32z`, c2)
      : k === 2
        ? pa(`M${m - 18} 30h36v30h-36z`, 'url(#st2)') + ln(`M${m - 18} 45h36M${m} 30v30`, '#0007')
        : k === 3
          ? pa(`M${m - 20} 12Q${m} 2 ${m + 20} 12V26Q${m} 34 ${m - 20} 26Z`, BR_) +
            ln(`M${m - 14} 14Q${m} 8 ${m + 14} 14`, '#3a2c14', 3) +
            pa(`M${m - 26} 34h52v7h-52z`, BR_)
          : '')
  );
};
ART.coat = () => suitArt('#6d5440', '#52402f');
ART.wax = () => suitArt('#4f5a3e', '#39432e', 80, 1);
ART.vest = () => suitArt('#484d47', '#353a36', 80, 2);
ART.dive = () => suitArt('#927242', '#6b532f', 120, 3);
const DA = {
  plumb: c => pa('M20 5c2 9 10 14 10 21a10 9 0 01-20 0c0-7 8-12 10-21z'),
  cork: c => pa('M13 9h14l3 22H10z', '#a37a4c') + ln('M15 15h3M22 20h3M16 26h4', '#5e4228', 2),
  starch: c => pa('M8 24c0-8 6-7 9-14 8 3 5 8 13 10 4 8-5 13-12 12S8 30 8 24z', '#e5ddcb'),
  rivet: c => pa('M10 12h20q0-7-10-7t-10 7zM15 12h10v22H15z', '#e2603a') + ln('M18 14v17', '#ffd9a0', 2),
  hush: c =>
    ci(20, 20, 11, '#17171c') +
    ci(16, 16, 3, '#ffffff45') +
    ci(20, 20, 14, 'none', 'stroke="#aab" stroke-width="1" stroke-dasharray="2 4"'),
  pane: c => pa('M10 8l19 3-2 22-19-4z', '#8fb4bcaa') + ln('M15 12l-1 9M21 14l-1 13M25 13v7', '#e6f6f8', 1.2),
  bobbin: c =>
    pa('M10 7h20v5H10zM10 29h20v5H10z', WD) +
    pa('M12 12h16v17H12z', '#a52f27') +
    ln('M12 16h16M12 20h16M12 24h16', '#5f1512'),
  selvage: c => ln('M7 28c6-16 9 6 14-8s8 4 12-6', '#d8caa4', 6) + ln('M7 28c6-16 9 6 14-8s8 4 12-6', '#9c3a2c', 1),
  punch: c =>
    pa('M7 10h26v20H7z', '#d6c7a0') +
    [
      [11, 14],
      [17, 18],
      [23, 14],
      [28, 22],
      [14, 25],
      [21, 24]
    ]
      .map(([x, y]) => pa(`M${x} ${y}h2v4h-2z`, '#2a2422'))
      .join(''),
  whistle: c => pa('M6 14h18a8 8 0 11-8 8l-1-3H6z', BR_) + ci(24, 22, 3, '#2a2016'),
  gauge: c => ci(20, 20, 13, BR_) + ci(20, 20, 10, '#e0d6bf') + ln('M20 20l6-6', '#9c3a2c', 2) + ci(20, 20, 2, '#222'),
  wick: c =>
    pa('M20 5c7 9 8 13 8 18a8 8 0 01-16 0c0-6 5-9 8-18z', '#a9d9e8') +
    pa('M20 17c3 4 4 6 4 8a4 4 0 01-8 0c0-3 3-4 4-8z', '#fff')
};
const QC = ['#8fd4c6', '#e8c063', '#e58a6c', '#c9a2f0'];
const partArt = {
  barrel: () => pa('M5 16h64v8H5zM66 13h9v14h-9z') + ln('M6 17h60', HI) + ci(6, 20, 2.5, '#111'),
  bolt: () => pa('M6 14h26v11H6z') + ln('M26 25l6 8', '#8d8781', 4) + pa('M11 17h9v3h-9z', '#111'),
  spring: () => ln('M7 28l4-16 4 16 4-16 4 16 4-16 4 16', '#9d968f', 2.5),
  trigger: () =>
    pa('M8 9h24v8H8z') + ln('M20 17c-1 8 2 10 4 14', '#9d968f', 4) + ln('M12 18c0 16 18 18 18 0', '#66605e', 2),
  feed: () => pa('M12 6h15l3 28H15z', 'url(#st2)') + ln('M14 13h14M15 20h14M16 27h13')
};
function ammoArt(i) {
  const D = ITEMS[i.k],
    t = i.k.at(-1),
    sh = D.cal === '12',
    tip = { o: '#6b5a4a', s: '#b5693f', h: '#4b5b5e', m: '#3f7fc9', t: '#a55ae0' }[t],
    h = { 38: 14, 9: 12, 12: 20, 30: 18, 556: 20, 308: 23 }[D.cal];
  let s = '';
  for (const x of [6, 13, 20])
    s += sh
      ? pa(
          `M${x} ${30 - h}h6v${h - 5}h-6z`,
          { o: '#6e4c42', s: '#9c3a2c', h: '#44585c', m: '#2f5f9c', t: '#6d3a9c' }[t]
        ) + pa(`M${x} 25h6v6h-6z`, BR_)
      : pa(`M${x} ${31 - h * 0.65}h6V31h-6z`, t === 'o' ? '#77684a' : BR_) +
        pa(`M${x} ${31 - h * 0.65}q0-${h * 0.3} 3-${h * 0.38}q3 ${h * 0.08} 3 ${h * 0.38}z`, tip);
  return `<g transform="translate(4 -1)">${s}</g><text x="37" y="11" font-size="9.500" font-weight="700" text-anchor="end" fill="#d8cbb4" font-family="Barlow,sans-serif">${D.cal === '12' ? '12ga' : D.cal === '556' ? '5.56' : D.cal === '9' ? '9mm' : '.' + D.cal}</text>`;
}
function art(i, cls = 'art') {
  const [w, h] = sizeOf(i);
  let s = '';
  if (i.hide) s = hideArt(i.k);
  else if (i.part) s = partArt[i.part]();
  else if (i.drift) s = ci(20, 20, 18, 'url(#dg)', `style="color:${QC[i.q]}"`) + DA[i.k]();
  else if (ITEMS[i.k]?.t === 'ammo') s = ammoArt(i);
  else s = (ART[i.k] || ART.scrap)();
  return `<svg class="${cls}" viewBox="0 0 ${w * 40} ${h * 40}" aria-hidden="true">${s}</svg>`;
}
