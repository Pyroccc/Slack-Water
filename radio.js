// Slack Water: the radios. One in every base, its own station, a cold song about nothing getting better. People switch them on and off, and so can you.
Object.assign(CAST, {});
{
  const add = (k, d) => {
    const c = (CAST[k] = [18, 30, 36, 40]),
      i = new Image();
    i.onload = () => {
      c.im = i;
    };
    i.src = 'data:image/webp;base64,' + d;
  };
  add(
    'rad0',
    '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'
  );
  add(
    'rad1',
    'UklGRtQPAABXRUJQVlA4WAoAAAAQAAAAjwAAnwAAQUxQSMUEAAABoIb/nyHJ+f2rqg+9Zzu2bdvJ8u6e2Lbx0ra9Osze88TG4VVsY2Mnh53NXXdV/V9ML5Kq+8dJREwA/q1fK2mIk9YaBxKEwpjv70AiCFLDP32xvyY5IEHbLxOhBGHoArc5tCAUNvaniILQn+8nEgRIz1vUByQJ3MhbQAlC40A+iLQo1nQtSAShMPbrd4YokgMS9Wi2FrQgDE7lKTCC0NiN7wAJgjDCz4Mw5/lhIEEQbue9oQVhMJkvQyIIjbU65ilFclAY9vH8FaHkAI37eUcYQRiczsdBC0Kj2rUpEgRhMC80IDmA1Gy/OZQkcB2fAyMIjanchkQUay1+KQXJQWH8R9m60HJAou7nKaIwOMPfBBKExh78noEgCSPzfDBIDgBm+31JC4JwK1+JRBAGDfx0akgOGuvM/3pFKDkoDH/T7wojB2jczxdCCcLgTL6fIEiNWvdtX5AcCIMtbwElB5B6xp8DIwlc4++HFoTG/vzmcChJrNPxwzrQclCY8DZPhZEDEvWgvxEkCIMz+T0lCY092U2ClgNhZAdfVwUSA0g/z/6tsVQIbYxWXS6liPA153wLCD03SZIkRmvqeqlAhKPYO//VXS1NTU1NzSdX12w7aZnKZSeiFwkEZSq1UoripG9l57mH7YWffjyrVCqVrt5/8qC0uD96SkmS6EIqjILGNZwzM3tbnGeZ5x6XCzvK3826r7lxxmU1tTXVNduPX3ZZ9JwIWlNQGqvOd66i2951mVdaz7384aefPltqm37Q1P333/+AVdOqNE1RTCEZHMQZ//q+a2crs0rP3c/K5XJ5QWtjU/PJ2wEqIMJt3v4Getc752ye55699567PWMMKKRmDqXHvtJaa3PH744ChUOtseiuz7gtIQqE0GcB+9iwt7wZTCAKq+Uc4dxfARWIRgP7CFmeDgrE4Dq2UWoMhdDvVVlo7NZpfZRaQyHcyTlH2PPCFBQCoe8H3sWpM5iqnH2cysGkHbHqCKccqyVVsnD8ToIg42W5FSSKnC+GCqUzThnvBxPKwljVBwJCK9sYWb4XFEpjrJrDaYpVkzhaxHGnMBx/0BcUSHOcPOdVwdwVq440FP0MuziVAyFUWfZx6gwmXRQnx7MVgiSk5ThZvgckjGZxNImjOZzOWN0bCKBms4tR5utgwiDcwzZKXB9Oc5S87dgBOpT7ouS4fRxUKDOjZPnRhCgMjeN9HiHvD4ZBmAbVvCQ+njsHgALRWHe+dRGa3z8YGFzKmY+N9W1ECJb6PME2c3HJ+STogGBuY2brK6xj7z27PM+tK/YBOP/9iiGBoLY79lnmzNmce9NnWZZZa63zxb+B3D0IjdCTS35mZn7z7Mn7739A/ZmlUunpL9sLuRe9z4tdoe+Z5Z0oMNIaWLuu8ZJ9hqG7K05aZplllpm0bU1Nzf63tTTdM7tc2Mk9z7Iss74L7xfznSCEb1Cola5MkoTQY0rTNK1KR1QfcOD0UqnUVnrg/c/a2z/9eBEX5hXeMfOdUDGANlBGoZukirUxxhCI0Itjl11mmWUmrldTUzP5tk/ZZnnGXP70CEOEpSMVK62TQo1ur/woM/PPlwzqCxCW1qpQG2OMAnau2a9mbQCaIEJSqDQEMZIxxmj87/8/CgEAVlA4IOgKAADQLgCdASqQAKAAPlUmkEYjoiGhJ5SacHAKiWVu3TvntT6yekrzH4HYzue3+/Rhy4Xqs8yX7Derz6QP8LvoO8hf27zqM0W/jHZn/mfBH8X+f/0/Bg6J7iX8DzW7z/kpqEXAOzb2D/Uegd7T/Wv+RxrfZPzQ/TP/Q+Hb5t7Af81/uv/T9l7+q/Zzz9fSH/r/z/wDfz3+0/9zsdeir+xxcyX6jZRnB5jJxPXvpYGvqNHgSIsuAM1qtvRY9H0j5bmjGP5KkrnMvzhR0P50dSaCNy7l7hE+yPcAY5B82vr7OGxrW6/NyRrDhU9CcB8OJ+Vd54+eZJW/wLy3b/9CHR98O4Mg8Au/kZ6+6qDe4O8EdI0GPOZFOYc/jlB5am4kJ0dRiNa1B9sUharcBDA6pJ9NTLjVdGZmkpcp4ivzNhR5INvkutg89f/tnezQ63UdHA7gGIsASr4dQwWTwZyiwQl9+MFeuTGUR2FEF6YMLVquF6Jb7CSFeIy8Y2d+JFb9n+z+8AD+/bXj/oA//4ef/9md//6Ah/9xyWqumMiVxTxJ+tKCMG1fcYWl9yG8sGKD+VQyuRnK4NP5Fe+rN+k/toF/bJKwO9lbgmQM+d+fQ+kuX0QnGoLferV2aUt6yGLIEuqYaKpLT0CEyNvaYi8vtvjmO0RygB6yt+2/9k0AAM68WDci1zY0OYAzJu/OwT4qR6Uz7Xe0flUE2gJkWZYc4VAGHHMl47uZhJOZvdjdqzOcdJmg/dnGLM6ehzQuvfpXgpG8LWCQ6fLtWL7ILMBazGh3RB1s4J/GbGNJBu3M6QwuTr20xb9zD06T4m3ireL3/96etpHe7mUGHL8FvFegsvTmit2Lwl+t3SBEK/y2qY5VvU+0/lm0z3n0d+T47B0sDHHwnZI7jDs82xnkwM4mmF3HLZsND0rC4ppD6uROJiYb87bqF429cSbMq0mQnHcnv5UvchB2IODhrpastGSywDhsqf2ljy4YO7GW8lBzNYYNvA7HmdWPxrsMRH3YyqKCNt11yYmgghZ52tVT7m1uI5VWyomGgUzv378+1iBOPYba7P8GifDRdfrok83hjpbjngNQ0Me+2b0p2q0deUJ6VMFFutSo7uB3iiloS6KtAdYxf38MgJmnQqiyRV45xxJ/Zl06QB4TGChYrdwEf6ypdVF0/jzAWG0Sschj0PmgO6CgilvzvX1/Q13jEVSFlSJtb8Gxz5Tb59MlH/NKKq0p02l1vS+a5bTOIL97WjNGHyJxP0GMQrEOQAXup87HMwBFIZHBqegyyPyBR9/b5/dSgfpb8Nf/9R/254af/np9Zcv42TjKezD3wqc7Y6ECNuIqiVMUTsSeEXdbqgrDL1HGU3QUrIdV/0eFPAGTREGrrTruN2Y6CBjFXax/qO0nHBGZ3NvW0heH19El5VgkhgCFfmB8Fw3S9zS06hjFeTNNpDyrQk6s0+eR6uKF/CsnARWIhfCb/PIQPUZ7IfCXaqJQfXzMZ7KW9SHLcqLmSg563r68MU2jPRrdTJ4ooVsC+YsfXGDZqh1itr1spHKtjGLPHCGCww+8CHrKCehPBWasxRX8jGNev+0aa16ISS93BRSj70FLz+p/86sQf/J312dT0r6+DkbVYuO+pn3NPo+FLMmn7+CLvBIXS8XzpG+Nt92Yxq6nRvrN/1TP/wrs7pNiAGcXT8ufUJ+EP2uSOpKzV/7FIqWimMafA+8VfE9Ax29DvsxlAht+a+uRE/Thq9NMTIzjq53jCc+ps/pIVeTuV99QeV8zfVPEJRalSQil5l0BkojxPMqMvCNnYg2WLryzYnR4ZL8aA4P6akl4Y2xIqD4lSa6CAIscxP7WzgP3OsoVxar+U+4EOPUhWCs+LUE+aGfZZIRbycFWyqubzzaJf1Z3WGS4OGim9RLocvW67LQkzba5qcIPty4zeOcubtvxkyMZszrw1V74ZG10YVUrT5DHnAkU3u/5rkvV919LDAqyNJ0BspuiC0zhb/mmtaIzJ8DMQ4+mMdttsoTdk1QXe2Q/W0425zLe7Xn5B16Hf1Ee/D+/j5GnY5375LWCpU3eg0z1IdWe81zN7hltdzEDk2oNXRYzDmcaoaCJw8VyS3vEoZpM8MzKwLEy2BPwhCmz2WPtFp/aX4wi5SpYTbJfdy+0zu1by9waGpGicovedLr/d7P6+FliU/777o4Gdox+u10ups/z13xCdWiAFYee9eBLXhD8ujWxQjUG+YDFe2iEsKZHYlLGwifgV0KsMvGpRaKX5HbNhEib5pj4zRxNCcLiw1DRr5a5fjvGLyVQvJaVDUjmPmIttuxks0J3rjM2cAcyu68Q1kWv8NNGtkiGCmnEqzLiu/Vew+/TqeP919jqGWYq96P0gvo7+Z1RSQ/VMgZH83YEmGD/6fSTGjoi1K0YB8WZF8zev6TSxA3zJv6NJ6Ye3KiBZwybIiaRoprz4TLPWrUQPgiCuu5lSbv/Gknw+zwq6yB0DQ/VOsPW0WOCPHoTnFeb50e5b6wN+TmFOOVi/9X4pvDFKywJbmHasPAEYcDWDKw5K30eN3ZqYHre7N8BkAue9pJvzrVr5IW+HYOp5f9tg3rvaJGeN4p9iqQ2rp45KLorHOTgC2P8c3uT0zENCmKBvYSre9mMLHnMmJN0Rz4/HMvpbOZBUTPAl8F3htlvYKbBvsu7Ow+rdbAsF3n04gp36x/1tjisTdD5aSOrqPtcJDclSKpWFcPunr50tWvfibrNWpBw15aIORFB9NyUUgX4bLsdBzT2PxnlS0/UT9L2qxaic6cZ3VPLr3hvHvNd4dBj+yCfsqBoOSA9lqPNE/dXqFAXpHNOaxBtCf+stI7qrlHpfAQQUnZz/Z1W+cpICZF8k8+NUcR63OVWKO+V17knBX15nLI0MU6P3juKpU/rZJQ7SQJTP34cJTiazu9uMrkue7c+O+pC6ng7ob4MMI31UW7GjobN7pooe3S4zcpo25obqciSPBqfR4Tdf5RzVTmoKnLx3dLMODfaOoktT/GKcFYNcK1kQnWlL2YznmHFMNdEcrZ/WD2wk4h4my+ei+T+yhmOWpTKYCEWZe5ciLRDgIbKOdJjjxbpLO2D1Wvqbdr2VcWuLCjnUqKi12rT/+cNnZutlXnY1muNJp/KOSf29AA11rSb9TEDu7jzG6WmfeyC9vcBn8LIS3EE2BtswYAVPRXOgxYel387hUOunSCZCzQfd5qm9d/K7CCb4jYYp8DEpcwAKM7cHYTQHRbj4xCze+Js4Qbkt/MiNQjcZ+woLU5PDIMZ3hbH75tkPCcQr7xEilu/E9LPWmwad63XXRMh9sI3Gvo/KQd5VYKsTTJHb52LD2ny0jzEOOUnoN0d1GfVNg90dOBLpZGDyheFu6Xcocf3bw9ZSObAZy15IYrm+yU7pc+NH0JZYpAblL8eQU6vw/XIJ03QwTcMy27rKRgDTNFkd4u9r+LNwMKJEP1caNz1h22JyWI6d4ac/uBMBsRk/E8WUMkUi1G3/6ExS4IckqVYMcdE+fGLsGEGl8tVOUuJNKbCG15h0Z0eL+2NwBRneMp5VzcUg9WlvcOmcnaTZ6st0EPgteQd8ry8m9TZou+a1MFegkRgVUTQBM+xYWOalhe/Pdh+/UfAgJT5u0e2w2shLOuR/Vw+vJG9igfzmJpHIvLyCmIS86h9rg6XyzTZM0AAAAAHVIUYwsjGMJFgpTz+ErJACz53DWokIkPj/dMAAAAAAA=='
  );
}
// a slot is an eighth note. 1 to 8 are steps of the minor scale, x y z are the three below it, - holds, . is a breath
const STNS = {
  pick: {
    n: 'The Last Tram',
    b: 126,
    r: 40,
    c: [0, 5, 10, 7],
    bs: 'r',
    A: '1.1.1-3-2-1-....',
    B: '4.4.4-3-2---....',
    C: '5---5.4.3-4-5---',
    D: '4---3.2.1---....',
    ar: [0, 7, 12, 15, 12, 7, 12, 7]
  },
  lock: {
    n: 'Water Level',
    b: 116,
    r: 38,
    c: [0, 8, 3, 10],
    bs: 'o',
    A: '..5.5.4-3-1-....',
    B: '..3.3.2-1-z-....',
    C: '8---7.5.7---5---',
    D: '5---4.3.1---....',
    ar: [0, 12, 7, 15, 12, 7, 3, 7]
  },
  cord: {
    n: 'Sentry Weather',
    b: 134,
    r: 40,
    c: [0, 0, 8, 10],
    bs: 'r',
    A: '1.1.1.1.3-1-x---',
    B: '1.1.1.1.4-3-1---',
    C: '5-5-4-3-4-------',
    D: '3-3-2-1-1-------',
    ar: [0, 0, 12, 7, 0, 0, 15, 12]
  },
  surv: {
    n: 'Signal, No Reply',
    b: 122,
    r: 42,
    c: [0, 3, 10, 5],
    bs: 'o',
    A: '3...3.2.1---....',
    B: '4...4.3.2---....',
    C: '7---5---4---3---',
    D: '5---4---2---1---',
    ar: [12, 15, 19, 15, 12, 7, 12, 15]
  },
  whel: {
    n: 'Third Shift',
    b: 130,
    r: 38,
    c: [0, 10, 8, 7],
    bs: 'g',
    A: '1-1.3-1.4-3.1---',
    B: '1-1.3-1.x-y.z---',
    C: '5-5.5-4.5-7.5---',
    D: '4-4.4-3.2-2.1---',
    ar: [0, 7, 0, 12, 0, 7, 0, 15]
  },
  coll: {
    n: 'White Collar, Grey Snow',
    b: 112,
    r: 45,
    c: [0, 5, 0, 7],
    bs: 'o',
    A: '..1.2.3-5-3-2---',
    B: '..4.3.2-3-2-1---',
    C: '8-7-5---4-3-5---',
    D: '8-7-5---4-2-1---',
    ar: [0, 3, 7, 12, 15, 12, 7, 3]
  },
  meri: {
    n: 'Nobody Owns the Morning',
    b: 124,
    r: 43,
    c: [0, 8, 10, 5],
    bs: 'r',
    A: '5.5.5-4-3---1---',
    B: '5.5.5-4-2---x---',
    C: '3---4-5---4-3---',
    D: '3---2-1---x-1---',
    ar: [0, 12, 15, 19, 15, 12, 7, 12]
  },
  calm: {
    n: 'Stay Where You Are',
    b: 104,
    r: 40,
    c: [0, 8, 5, 3],
    bs: 'o',
    A: '1---3---2-1-z---',
    B: '1---4---3-2-1---',
    C: '5-----4-3---1---',
    D: '4-----3-2---1---',
    ar: [0, 7, 15, 12, 7, 12, 19, 15]
  },
  under: {
    n: 'Nine Feet Down',
    b: 108,
    r: 36,
    c: [0, 1, 0, 10],
    bs: 'g',
    A: '1.....1.2-1-....',
    B: '1.....1.x-1-....',
    C: '5---6---5---....',
    D: '3---2---1---....',
    ar: [0, 12, 13, 12, 7, 12, 13, 7]
  },
  raw: {
    n: 'Road Teeth',
    b: 142,
    r: 38,
    c: [0, 0, 3, 10],
    bs: 'g',
    A: '1.1.3.1.4.3.1---',
    B: '1.1.3.1.x.x.1---',
    C: '5.5.5-4.4.4-3---',
    D: '4.4.4-3.3.3-1---',
    ar: [0, 7, 12, 7, 0, 7, 12, 15]
  }
};
const RSC = { 1: 0, 2: 2, 3: 3, 4: 5, 5: 7, 6: 8, 7: 10, 8: 12, x: -2, y: -4, z: -5 },
  RSR = 22050,
  RDB = new Map(); // finished songs, a few at most
function rdBars(slow) {
  const v = 'ABAB',
    c = 'CDCD';
  return [
    'i',
    'i',
    'g',
    'g',
    ...'ABAB'.split('').flatMap(q => [q + 0, q + 1]),
    ...c.split('').flatMap(q => [q + 0, q + 1]),
    'g',
    'g',
    'l0',
    'l1',
    ...v.split('').flatMap(q => [q + 0, q + 1]),
    ...c.split('').flatMap(q => [q + 0, q + 1]),
    'g',
    'i',
    'o'
  ];
}
function rdPart(S, bars, from, n, sl) {
  // a few bars at a time, worked out off to one side so the street never waits for it
  const B = 60 / (S.b * (sl ? 0.8 : 1)) / 2,
    bar = B * 8,
    tail = 1.6,
    OC = window.OfflineAudioContext || window.webkitOfflineAudioContext,
    C = new OC(1, Math.ceil((bar * n + tail) * RSR), RSR),
    rt = S.r - (sl ? 2 : 0),
    hz = m => 440 * 2 ** ((m - 69) / 12),
    nb = C.createBuffer(1, RSR, RSR),
    nd = nb.getChannelData(0);
  for (let i = 0; i < RSR; i++) nd[i] = Math.random() * 2 - 1;
  const mix = C.createGain(),
    ch = C.createDelay(0.05),
    chg = C.createGain(),
    lfo = C.createOscillator(),
    lg = C.createGain(),
    gtr = C.createGain(),
    dl = C.createDelay(1),
    dg = C.createGain(),
    vox = C.createGain();
  mix.gain.value = 0.5;
  mix.connect(C.destination);
  ch.delayTime.value = 0.014;
  lfo.frequency.value = 0.9;
  lg.gain.value = 0.0032;
  lfo.connect(lg);
  lg.connect(ch.delayTime);
  lfo.start();
  chg.gain.value = 0.8;
  gtr.connect(mix);
  gtr.connect(ch);
  ch.connect(chg);
  chg.connect(mix);
  dl.delayTime.value = B * 1.5;
  dg.gain.value = 0.3;
  gtr.connect(dl);
  vox.connect(dl);
  dl.connect(dg);
  dg.connect(mix);
  vox.connect(mix);
  const nz = (t, f, d, a, ty = 'bandpass', q = 0.8) => {
    const s = C.createBufferSource(),
      b = C.createBiquadFilter(),
      g = C.createGain();
    s.buffer = nb;
    b.type = ty;
    b.frequency.value = f;
    b.Q.value = q;
    g.gain.setValueAtTime(a, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + d);
    s.connect(b);
    b.connect(g);
    g.connect(mix);
    s.start(t, Math.random() * 0.4, d + 0.02);
  };
  const tn = (t, m, d, a, ty, cut, out, atk = 0.004, det = 0, end = 0) => {
    const o = C.createOscillator(),
      b = C.createBiquadFilter(),
      g = C.createGain();
    o.type = ty;
    o.frequency.setValueAtTime(hz(m), t);
    if (end) o.frequency.exponentialRampToValueAtTime(end, t + d * 0.7);
    o.detune.value = det;
    b.type = 'lowpass';
    b.frequency.setValueAtTime(cut, t);
    b.frequency.exponentialRampToValueAtTime(Math.max(120, cut * 0.35), t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(a, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0005, t + d);
    o.connect(b);
    b.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + d + 0.02);
  };
  const kick = (t, a = 0.8) => tn(t, 45, 0.17, a, 'sine', 900, mix, 0.002, 0, 42),
    snare = t => {
      nz(t, 1700, 0.17, 0.42, 'bandpass', 0.6);
      nz(t + 0.012, 2600, 0.1, 0.16, 'highpass');
      tn(t, 55, 0.1, 0.28, 'triangle', 1200, mix, 0.002, 0, 130);
    },
    hat = (t, a) => nz(t, 6200, 0.04, a, 'highpass');
  const guit = (t, m, a, d = 0.62) => {
    tn(t, m, d, a, 'sawtooth', 2300, gtr, 0.003, -4);
    tn(t, m, d * 0.8, a * 0.6, 'triangle', 3000, gtr, 0.003, 5);
  };
  const sing = (t, L, a) => {
    const o = C.createOscillator(),
      o2 = C.createOscillator(),
      g = C.createGain(),
      vb = C.createOscillator(),
      vg = C.createGain();
    o.type = 'sawtooth';
    o2.type = 'triangle';
    vb.frequency.value = 5.1;
    vg.gain.setValueAtTime(0, t);
    vb.connect(vg);
    vg.connect(o.detune);
    vg.connect(o2.detune);
    g.gain.setValueAtTime(0.0001, t);
    let e = t;
    for (const [u, m, d] of L) {
      for (const k of [o, o2]) {
        k.frequency.setValueAtTime(hz(m) * (u === L[0][0] ? 0.955 : 1), t + u);
        k.frequency.exponentialRampToValueAtTime(hz(m), t + u + 0.07);
      }
      g.gain.setTargetAtTime(a, t + u, 0.025);
      g.gain.setTargetAtTime(d > B * 3 ? a * 0.6 : a * 0.25, t + u + d * 0.72, 0.07);
      vg.gain.setTargetAtTime(d > B * 2.5 ? 16 : 3, t + u + 0.16, 0.1);
      e = t + u + d;
    }
    g.gain.setTargetAtTime(0.0001, e - 0.05, 0.06);
    const mixv = C.createGain();
    mixv.gain.value = 1;
    for (const [f, q, k] of [
      [430, 4, 1],
      [820, 5, 0.62],
      [2350, 7, 0.14]
    ]) {
      const b = C.createBiquadFilter(),
        h = C.createGain();
      b.type = 'bandpass';
      b.frequency.value = f;
      b.Q.value = q;
      h.gain.value = k;
      o.connect(b);
      b.connect(h);
      h.connect(mixv);
    }
    const lo = C.createGain();
    lo.gain.value = 0.5;
    o2.connect(lo);
    lo.connect(mixv);
    mixv.connect(g);
    g.connect(vox);
    for (const k of [o, o2, vb]) {
      k.start(t);
      k.stop(e + 0.4);
    }
  };
  for (let i = 0; i < n; i++) {
    const b = bars[from + i];
    if (!b) break;
    const t0 = i * bar,
      gi = from + i,
      cr = S.c[gi % 4],
      q = b[0],
      maj = [3, 8, 10].includes(cr),
      out = q === 'o';
    for (let k = 0; k < 8; k++) {
      const t = t0 + k * B,
        sw = out && k > 0;
      if (sw) break;
      if (q !== 'i' || gi > 3) {
        if (sl ? k === 0 || k === 5 : k % 4 === 0 || (S.bs === 'g' && k === 3) || (gi % 4 === 3 && k === 6)) kick(t);
        if (sl ? k === 4 : k % 4 === 2) snare(t);
        if (!sl || k % 2 === 0) hat(t, k % 2 ? 0.05 : 0.09);
        if (gi % 8 === 7 && k > 5) snare(t + B * 0.5);
      } else hat(t, k % 2 ? 0.03 : 0.07);
      if (gi > 1) {
        const o = S.bs === 'o' ? [0, 0, 12, 0, 7, 0, 12, 10][k] : S.bs === 'g' ? [0, -9, 0, 12, 0, -9, 10, 0][k] : 0;
        if (o !== -9) {
          tn(t, rt + cr - (cr > 6 ? 12 : 0) + o, B * 1.05, 0.36, 'sawtooth', 620, mix, 0.004);
          tn(t, rt + cr - (cr > 6 ? 12 : 0) + o, B * 1.05, 0.3, 'triangle', 500, mix, 0.004);
        }
      }
      if (q !== 'l') {
        const a = S.ar[k],
          third = a % 12 === 3 && maj ? 1 : 0;
        guit(
          t + (k % 2) * 0.006,
          rt + 24 + cr - (cr > 6 ? 12 : 0) + a + third,
          'CD'.includes(q) ? 0.05 : q === 'i' ? 0.1 : 0.072
        );
      }
      if ('CD'.includes(q) && (k === 0 || k === 3 || k === 6))
        for (const n_ of [0, maj ? 4 : 3, 7])
          tn(t + n_ * 0.0016, rt + 24 + cr - (cr > 6 ? 12 : 0) + n_, B * 2.2, 0.034, 'sawtooth', 1700, gtr, 0.004, n_);
    }
    if (q === 'o') {
      tn(t0, rt, 1.5, 0.4, 'sawtooth', 500, mix);
      for (const n_ of [0, 3, 7, 12]) guit(t0 + n_ * 0.006, rt + 24 + n_, 0.07, 1.5);
    }
    if ('ABCDl'.includes(q)) {
      const lead = q === 'l',
        sq = sl ? { A: 'C', B: 'D', C: 'A', D: 'B' }[q] || 'C' : lead ? 'C' : q,
        src = S[sq],
        h = +b[1];
      const L = [];
      for (let k = h * 8; k < h * 8 + 8; k++) {
        const c = src[k];
        if (c === '-' || c === '.') continue;
        let d = 1;
        while (src[k + d] === '-') d++;
        L.push([(k - h * 8) * B, rt + (lead ? 24 : 12) + RSC[c], d * B]);
      }
      if (!L.length) continue;
      if (lead)
        for (const [u, m, d] of L) {
          guit(t0 + u, m, 0.15, Math.max(0.5, d * 1.3));
          guit(t0 + u + B * 0.5, m, 0.05, 0.4);
        }
      else {
        const g = [];
        let run = [L[0]];
        for (const l of L.slice(1)) {
          const p = run.at(-1);
          if (l[0] - (p[0] + p[2]) > B * 1.2) {
            g.push(run);
            run = [l];
          } else run.push(l);
        }
        g.push(run);
        for (const r of g) {
          const o = r[0][0];
          sing(
            t0 + o,
            r.map(([u, m, d]) => [u - o, m, d]),
            'CD'.includes(q) ? 0.5 : 0.42
          );
        }
      }
    }
  }
  return C.startRendering().then(r => ({ d: r.getChannelData(0), at: Math.round(from * bar * RSR) }));
}
const RDW = {};
async function rdMake(f, sl) {
  const k = f + (sl ? '~' : '');
  if (RDB.has(k) || RDW[k]) return;
  RDW[k] = 1;
  try {
    const S = STNS[f],
      bars = rdBars(sl),
      B = (60 / (S.b * (sl ? 0.8 : 1)) / 2) * 8,
      buf = AC.createBuffer(1, Math.ceil((bars.length * B + 2) * RSR), RSR),
      D = buf.getChannelData(0);
    for (let i = 0; i < bars.length; i++) {
      const p = await rdPart(S, bars, i, 1, sl);
      for (let j = 0, m = Math.min(p.d.length, D.length - p.at); j < m; j++) D[p.at + j] += p.d[j];
      await new Promise(r => setTimeout(r, view?.t === 'radio' ? 4 : 80));
    }
    while (RDB.size > 3) RDB.delete(RDB.keys().next().value);
    RDB.set(k, buf);
  } catch (e_) {
    oops(e_, 'radio');
  }
  delete RDW[k];
}
/* ---------- the sets themselves ---------- */
const RAD = {},
  RDX = { f: 0, g: 0, aud: 0, off: -99 },
  radAt = f => {
    const b = baseOf(f);
    return isOut(f) ? null : [b.x + 100, b.y + 262];
  },
  STQ = [
    'I was listening to that.',
    'Leave it. It covers the river.',
    'Good. It was that one again.',
    'That was the only good verse.'
  ],
  STO = ['Not this one.', 'Turn it up a little.', 'My brother knew all the words.', 'Quiet, though. Quiet.'];
const radState = f => (RAD[f] ??= { on: rnd() < 0.55, t: R(50, 170), at: tickAll() - R(0, 60), sl: rnd() < 0.35 });
// any set can pick up any station. It opens on its own faction's, and remembers what you leave it on
const radSong = f => (STNS[G.rdn?.[f]] ? G.rdn[f] : f),
  radKey = f => radSong(f) + (radState(f).sl ? '~' : ''),
  RDLIST = Object.keys(STNS);
function radTune(f, k) {
  const r = radState(f);
  (G.rdn ??= {})[f] = k;
  r.sl = false;
  r.on = true;
  r.at = tickAll();
  r.t = R(260, 420); // they let you have your way for a while
  if (AC?.state === 'running' && G.vol) {
    // across the dial: hiss, a scrap of somebody, the click of the knob
    const t = AC.currentTime;
    for (let i = 0; i < 5; i++) layerN(t + i * 0.07, R(700, 2100), 0.09, 0.09, 'bandpass', 1.1);
    layerN(t, 380, 0.04, 0.26, 'lowpass');
  }
  rdMake(k, false);
}
function radSet(f, on, who) {
  const r = radState(f),
    p = radAt(f);
  r.on = on;
  r.t = R(90, 260);
  if (on) {
    r.at = tickAll();
    r.sl = !r.sl;
  }
  const d = hyp(p[0] - G.x, p[1] - G.y);
  if (d < 420 && !G.in && AC?.state === 'running' && G.vol) {
    const t = AC.currentTime,
      v = clamp(1 - d / 460, 0, 1);
    layerN(t, 420, 0.035, 0.3 * v, 'lowpass');
    layerT(t, 110, 0.04, 0.14 * v, 'triangle', 70);
    if (on) layerN(t + 0.07, 1200, 0.5, 0.06 * v, 'bandpass', 0.7);
  }
  if (who === P0) {
    const e = ents
      .filter(e => e.man && atOf(e) === f && !e.fix && !e.tgt && e.hp > 0 && hyp(e.x - p[0], e.y - p[1]) < 150)
      .sort((a, b) => hyp(a.x - p[0], a.y - p[1]) - hyp(b.x - p[0], b.y - p[1]))[0];
    if (e && rnd() < 0.6) {
      r.say = { e, s: pick(on ? STO : STQ), t: 3.4 };
      if (!e.act && !e.route) e.ang = Math.atan2(G.y - e.y, G.x - e.x);
    }
  }
}
function radTick(dt) {
  if (!running || G.dead || SCH_()) return;
  for (const f of FK) {
    if (isOut(f)) continue;
    const r = radState(f),
      p = radAt(f),
      d = hyp(p[0] - G.x, p[1] - G.y);
    if (r.say && (r.say.t -= dt) <= 0) r.say = null;
    if ((r.t -= dt) > 0) continue;
    if (G.turn) {
      r.t = 30;
      continue;
    }
    if (d > 900 || G.in) {
      r.on = !r.on;
      r.t = R(90, 260);
      if (r.on) {
        r.at = tickAll();
        r.sl = !r.sl;
      }
      continue;
    }
    const L = ents.filter(e => quiet(e) && !e.act && !e.route && !e.hearth && !e.back && e.f === f);
    let e = null,
      bd = 420;
    for (const q of L) {
      const k = hyp(q.x - p[0], q.y - p[1]);
      if (k < bd) {
        bd = k;
        e = q;
      }
    }
    if (!e) {
      r.t = 12;
      continue;
    }
    let b = null;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283,
        x = p[0] + Math.cos(a) * 31,
        y = p[1] + Math.sin(a) * 31;
      if (!freeAt(x, y, 9)) continue;
      const c = hyp(x - e.x, y - e.y);
      if (!b || c < b.c) b = { x, y, c };
    }
    if (!b) {
      r.t = 40;
      continue;
    }
    e.act = { k: 'radio', f, t: 2.4, want: !r.on };
    e.route = byStreet(e, b);
    e.rT = 0;
    r.t = 45;
  }
}
{
  const i0 = idleGo;
  idleGo = (e, dt) => {
    const A = e.act;
    if (A?.k !== 'radio' || e.route) return i0(e, dt);
    if (G.turn || e.tgt) {
      e.act = null;
      return i0(e, dt);
    }
    const p = radAt(A.f);
    e.ang = Math.atan2(p[1] - e.y, p[0] - e.x);
    A.t -= dt;
    e.stoop = A.t > 0.5 && A.t < 1.9 ? 1 : 0;
    if (!A.did && A.t < 1.2) {
      A.did = 1;
      if (hyp(p[0] - e.x, p[1] - e.y) < 70 && radState(A.f).on !== A.want) radSet(A.f, A.want, e);
    }
    if (A.t <= 0) {
      e.stoop = 0;
      e.act = null;
      e.back = 1;
    }
    return null;
  };
  stepWorld.after(dt => {
    radTick(dt);
  });
  startWorld.after(() => {
    for (const k in RAD) delete RAD[k];
  });
  offerActions.after(t => {
    if (G.in || SCH_()) return;
    for (const f of FK) {
      const p = radAt(f);
      if (p && Math.abs(p[0] - G.x) < 70 && Math.abs(p[1] - G.y) < 70 && !hostileAt(f))
        t(p[0], p[1], { t: 'radio', f, l: radState(f).on ? 'Radio: change song' : 'Turn on the radio' }, 15);
    }
  });
  const u0 = doUse;
  doUse = () => {
    const o = interact();
    if (o?.t === 'radio') return radState(o.f).on ? openPanel({ t: 'radio', f: o.f }) : radSet(o.f, true, P0);
    u0();
  };
  drawExtras.after((Q, vis) => {
    if (G.in || SCH_()) return;
    for (const f of FK) {
      const p = radAt(f);
      if (!p || !vis(p[0], p[1], 40)) continue;
      const r = radState(f);
      if (r.say?.e.hp > 0) LBL.push(['\u201C' + r.say.s + '\u201D', r.say.e.x, r.say.e.y, '#e6dcc6', 84]);
    }
  });
}
function radDraw(f, p) {
  const r = radState(f),
    on = r.on && !G.turn;
  const L = lit(p[0], p[1]),
    i = iso(p[0], p[1], 17);
  X.save();
  X.translate(0, i[1] - iso(p[0], p[1])[1]);
  cast(
    on ? 'rad1' : 'rad0',
    p[0],
    p[1],
    L.map(v => v * 1.7 + 0.1),
    0.98
  );
  X.restore();
  if (on) {
    const g = X.createRadialGradient(i[0] - 3, i[1] - 4, 0.5, i[0] - 3, i[1] - 4, 13);
    g.addColorStop(0, `rgba(255,206,120,${0.34 + 0.04 * Math.sin(tick * 9)})`);
    g.addColorStop(1, 'rgba(255,190,90,0)');
    X.globalCompositeOperation = 'lighter';
    X.fillStyle = g;
    X.fillRect(i[0] - 16, i[1] - 17, 26, 26);
    X.globalCompositeOperation = 'source-over';
  }
}
{
  const d0 = drawLow;
  drawLow = o => {
    d0(o);
    if (o.s?.pr === 'mess' && !G.in && !SCH_())
      for (const f of FK) {
        const p = radAt(f);
        if (p && p[0] > o.x && p[0] < o.x + o.w && p[1] > o.y && p[1] < o.y + o.h) return radDraw(f, p);
      }
  };
}
/* ---------- the dial ---------- */
VIEW.radio = () => {
  const f = view.f,
    on = radState(f).on,
    k = radSong(f),
    of = q => FACTIONS[q]?.name || '';
  return `<div class="rdp_"><div class="rdf ${on ? 'rdlit' : ''}"><small id="rdst"></small><b>${on ? STNS[k].n : 'Off'}</b><span>${on ? of(k) : ''}</span><i style="left:${8 + (RDLIST.indexOf(k) / (RDLIST.length - 1)) * 84}%"></i></div><div class="acts">${btn('rdstep', 'Previous', -1)}${btn('rdstep', 'Next song', 1, '', 0, 'go')}${btn('rdoff', on ? 'Turn it off' : 'Turn it on')}</div><div class="rdl">${RDLIST.map(q => `<button data-a="rdsong" data-v="${q}" class="${on && q === k ? 'on' : ''}"><b>${STNS[q].n}</b><small>${of(q)}</small></button>`).join('')}</div></div>`;
};
ACT.rdsong = k => radTune(view.f, k);
ACT.rdstep = d => {
  const n = RDLIST.length;
  radTune(view.f, RDLIST[(RDLIST.indexOf(radSong(view.f)) + +d + n) % n]);
};
ACT.rdoff = () => radSet(view.f, !radState(view.f).on, P0);
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>.rdp_{max-width:720px}.rdf{position:relative;overflow:hidden;height:104px;padding:14px 18px;border-radius:7px;border:2px solid #55412c;background:linear-gradient(#1c1712,#120e0b);color:#8d7c62;box-shadow:inset 0 0 22px #000}.rdf.rdlit{background:radial-gradient(120% 150% at 50% 0,#6a4417,#2b1b0c 70%);color:#ffe0a0;text-shadow:0 0 9px #ffb34a80}.rdf small{display:block;height:17px;font-size:13px;opacity:.8}.rdf b{display:block;font:700 25px/1.2 Rokkitt,Georgia,serif}.rdf span{font-size:14px;opacity:.8}.rdf::after{content:"";position:absolute;left:8%;right:8%;bottom:9px;height:9px;background:repeating-linear-gradient(90deg,currentColor 0 1px,#0000 1px 2.500%);opacity:.5}.rdf i{position:absolute;bottom:5px;width:2px;height:19px;margin-left:-1px;background:#e2432c;box-shadow:0 0 6px #e2432c;transition:left .35s cubic-bezier(.4,0,.2,1)}.rdl{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:7px;margin-top:10px}.rdl button{display:grid;gap:1px;text-align:left;min-height:50px;padding:8px 12px}.rdl small{color:#b3a48e;font-weight:400}.rdl .on small{color:#5d4a30}</style>`
);
setInterval(() => {
  const e = $('#rdst');
  if (!e || view?.t !== 'radio') return;
  const s = !radState(view.f).on ? '' : RDB.has(radKey(view.f)) ? 'Now playing' : 'Finding the station';
  if (e.textContent !== s) e.textContent = s;
}, 200);

/* ---------- what you hear: never the radio and the other music at once ---------- */
let RDN = null;
function rdChain() {
  const lo = AC.createBiquadFilter(),
    hi = AC.createBiquadFilter(),
    mid = AC.createBiquadFilter(),
    sh = AC.createWaveShaper(),
    g = AC.createGain(),
    pan = AC.createStereoPanner?.() || AC.createGain(),
    hs = AC.createBufferSource(),
    hb = AC.createBiquadFilter(),
    hg = AC.createGain(),
    cv_ = new Float32Array(257);
  for (let i = 0; i < 257; i++) cv_[i] = Math.tanh((i / 128 - 1) * 1.7) * 0.8;
  lo.type = 'highpass';
  lo.frequency.value = 190;
  hi.type = 'lowpass';
  hi.frequency.value = 3000;
  mid.type = 'peaking';
  mid.frequency.value = 1100;
  mid.gain.value = 4;
  mid.Q.value = 0.8;
  sh.curve = cv_;
  g.gain.value = 0;
  hs.buffer = noise;
  hs.loop = true;
  hb.type = 'bandpass';
  hb.frequency.value = 1900;
  hb.Q.value = 0.5;
  hg.gain.value = 0.012;
  hs.connect(hb);
  hb.connect(hg);
  hg.connect(hi);
  lo.connect(mid);
  mid.connect(sh);
  sh.connect(hi);
  hi.connect(g);
  g.connect(pan);
  pan.connect(busTo('mus'));
  hs.start();
  return { in: lo, hi, g, pan, hg };
}
function rdStop() {
  if (RDN?.src) {
    try {
      RDN.src.stop();
    } catch (e_) {
      oops(e_, 'radio');
    }
    RDN.src.disconnect();
    RDN.src = null;
    RDN.k = '';
  }
}
setInterval(() => {
  const X_ = RDX;
  if (!G || !AC || AC.state !== 'running' || !noise) return;
  let f = 0,
    want = 0,
    mf = 3000;
  const now = AC.currentTime;
  const dial = view?.t === 'radio' && document.body.className === 'paused'; // you can hear what you are choosing
  if (musicPlace() && !G.dead && !SCH_() && SET.music !== 0 && G.vol && !document.hidden)
    for (const k of FK) {
      if (isOut(k)) continue;
      const p = radAt(k),
        r = radState(k);
      if (!r.on) continue;
      if (G.in) {
        const R_ = ROOMS[G.in.r];
        if (R_?.b?.f === k) {
          if (!X_.want && !RDB.has(radKey(k))) {
            rdMake(radSong(k), r.sl); // the song stays until the set has something to play
            continue;
          }
          f = k;
          want = 0.07;
          mf = 420;
        }
        continue;
      }
      const d = hyp(p[0] - G.x, p[1] - G.y);
      if (d < 820 && !RDB.has(radKey(k))) rdMake(radSong(k), r.sl);
      if (d > 460) continue;
      // while a song is on, the set waits until you are close and it is ready, then keeps the floor until you are well away
      if ((SG || SGP) && !dial && (d > (X_.want ? 400 : 310) || (!X_.want && !RDB.has(radKey(k))))) continue;
      f = k;
      want = 0.24 * clamp(1 - (d - 34) / 420, 0, 1) ** 1.5;
      mf = los(G.x, G.y, p[0], p[1]) ? 3000 : 1150;
    }
  if (want < 0.006) want = 0;
  X_.want = want;
  if (want && SG && !G.turn) {
    songPause(2.4);
    X_.off = now + 1.1;
  }
  if (want && !G.turn && now < X_.off) {
    X_.aud = 1;
    return;
  }
  X_.aud = !G.turn && (want || X_.g > 0.01) ? 1 : 0; // in the Turn a set gives nothing but static, and the song goes on over it
  if (!X_.aud && SGP) songBack();
  if (!want && !RDN) return;
  RDN ??= rdChain();
  const N = RDN;
  X_.g += (want - X_.g) * (want > X_.g ? 0.1 : 0.16);
  N.g.gain.setTargetAtTime(X_.g, now, 0.12);
  if (!want) {
    if (X_.g < 0.004) rdStop();
    return;
  }
  sgWait = Math.max(sgWait, 1);
  N.hi.frequency.setTargetAtTime(mf, now, 0.25);
  if (!G.in && N.pan.pan) {
    const p = radAt(f);
    N.pan.pan.setTargetAtTime(clamp((p[0] - G.x - (p[1] - G.y)) / 520, -0.7, 0.7), now, 0.15);
  }
  const r = radState(f),
    k = radKey(f),
    B = RDB.get(k);
  if (G.turn) {
    rdStop();
    N.hg.gain.setTargetAtTime(0.1 + 0.05 * Math.random(), now, 0.1);
    return;
  }
  N.hg.gain.setTargetAtTime(B ? 0.012 : 0.04, now, 0.4);
  if (!B) {
    rdStop();
    rdMake(radSong(f), r.sl);
    return;
  }
  const len = B.duration + 7,
    at = (((tickAll() - r.at) % len) + len) % len;
  if (N.k !== k || N.at !== r.at) {
    rdStop();
    N.k = k;
    N.at = r.at;
  }
  if (!N.src && at < B.duration - 0.5) {
    const s = AC.createBufferSource();
    s.buffer = B;
    s.connect(N.in);
    s.start(now + 0.03, at);
    s.onended = () => {
      if (N.src === s) N.src = null;
    };
    N.src = s;
  }
}, 160);
{
  const s0 = songOn;
  songOn = (n, from) => {
    if (RDX.aud) return;
    s0(n, from);
  };
}
{
  struck.after((x, y, z, hit) => {
    if (G.in || SCH_()) return;
    for (const f of FK) {
      const p = radAt(f);
      if (!p || Math.abs(p[0] - x) > 17 || Math.abs(p[1] - y) > 30) continue;
      const r = radState(f);
      if (!r.on) return;
      radSet(f, false);
      r.t = R(240, 420);
      r.hit = tick;
      if (AC?.state === 'running' && G.vol) {
        const t = AC.currentTime;
        for (let i = 0; i < 6; i++) layerN(t + i * R(0.03, 0.07), R(900, 2600), 0.05, 0.16, 'bandpass', 1.4);
      }
      for (let i = 0; i < 9; i++)
        fx.push({ t: 'em', x: p[0], y: p[1], z: 24, vz: R(30, 80), vx: R(-40, 40), vy: R(-40, 40), l: R(0.2, 0.7) });
    }
  });
} // shoot it and it stops
