/* 우주 점프맵 배경음악: 소리 파일 없이 드럼, 베이스, 화음, 멜로디를 그 자리에서 합성한다.
   곡마다 16마디(앞 8마디 A, 뒤 8마디 B). 멜로디 한 마디 = 8칸, "-" 이어 가기, "." 쉼. */
(() => {
  const TUNES = {
    menu: { bpm: 114, drums: 'funk', lead: 'pluck', bass: 'bounce', comp: 'skank',
      ch: 'C Am F G C Am F G F G Em Am Dm G C G',
      mel: 'E5 - G5 . C5 - E5 . | A5 - G5 . E5 - C5 . | F5 - A5 . C5 - F5 . | G5 - - D5 G5 - . . | E5 - G5 . C6 - B5 . | A5 - C6 . A5 - E5 . | F5 - E5 . D5 - C5 . | D5 - - - G4 - . . | A5 - - G5 F5 - C5 . | B5 - - A5 G5 - D5 . | G5 - B5 - G5 - E5 . | C6 - - - A5 - . . | F5 - A5 - D5 - F5 . | G5 - B5 - D5 - G5 . | E5 - - G5 C6 - - . | B5 - - - - . . .' },
    hop: { bpm: 140, drums: 'pop', lead: 'saw', bass: 'octave', comp: 'off',
      ch: 'C G Am F C G F G Am F C G F G Am G',
      mel: 'G4 . E4 G4 C5 - B4 C5 | D5 - B4 . G4 - A4 B4 | C5 . A4 C5 E5 - D5 C5 | A4 - - C5 A4 G4 F4 - | G4 . E4 G4 C5 - D5 E5 | D5 - B4 . G4 - B4 D5 | C5 - A4 . F4 - A4 C5 | B4 - D5 - G5 - - . | E5 - - C5 A4 - C5 E5 | F5 - E5 - C5 - A4 . | E5 - - C5 G4 - C5 E5 | D5 - - - B4 - G4 . | A4 - C5 - F5 - E5 D5 | D5 - B4 - G4 - A4 B4 | C5 - B4 C5 E5 - D5 C5 | D5 - - - - . G4 .' },
    candy: { bpm: 134, drums: 'shuffle', lead: 'square', bass: 'bounce', comp: 'skank',
      ch: 'F Dm Bb C F Dm Bb C Bb C Am Dm Gm C F C',
      mel: 'A4 C5 . A4 F5 - C5 . | D5 . A4 D5 F5 - E5 D5 | D5 - F5 . Bb4 - D5 F5 | E5 - C5 - G4 - . . | A4 C5 . A4 F5 - A5 . | A5 - F5 . D5 - E5 F5 | G5 - F5 - D5 - Bb4 - | C5 - E5 - G5 - . . | F5 - - D5 F5 - G5 - | G5 - - E5 C5 - . . | E5 - - C5 E5 - F5 - | F5 - - D5 A4 - . . | D5 - G5 - Bb5 - A5 G5 | G5 - E5 - C5 - D5 E5 | F5 - A5 - C6 - A5 - | G5 - - - - - . .' },
    jungle: { bpm: 138, drums: 'tribal', lead: 'mallet', bass: 'octave', comp: 'off',
      ch: 'Am Am F G Am Am F E C G Am F C G E E',
      mel: 'A4 . C5 A4 D5 . C5 A4 | G4 . A4 . E4 - . . | A4 . C5 A4 F5 - E5 C5 | D5 - B4 . G4 - . . | A4 . C5 A4 D5 . E5 D5 | E5 . C5 . A4 - C5 D5 | F5 - E5 . C5 - A4 . | B4 - G#4 - E5 - - . | G5 - - E5 C5 - E5 G5 | D5 - - B4 G4 - B4 D5 | E5 - - C5 A4 - C5 E5 | F5 - E5 - C5 - - . | G5 - - E5 C5 - E5 G5 | B5 - A5 - G5 - D5 . | G#4 - B4 - E5 - G#5 - | B5 - G#5 - E5 - . .' },
    ice: { bpm: 128, drums: 'house', lead: 'bell', bass: 'pump', comp: 'off', pad: 1,
      ch: 'D A Bm G D A G A G A F#m Bm G A D A',
      mel: 'F#5 - . D5 . F#5 A5 - | E5 - . C#5 . E5 A5 - | D5 - . B4 . D5 F#5 - | G5 - F#5 - D5 - B4 . | F#5 - . D5 . F#5 A5 - | C#6 - B5 - A5 - E5 . | B5 - A5 - G5 - D5 . | E5 - - - C#5 - E5 . | B5 - - - D5 - G5 B5 | A5 - - - E5 - C#5 . | A5 - - - C#5 - F#5 A5 | F#5 - - - D5 - B4 . | G5 - B5 - A5 - G5 - | A5 - C#6 - B5 - A5 - | F#5 - A5 - D5 - F#5 - | E5 - - - - - . .' },
    lava: { bpm: 150, drums: 'rock', lead: 'saw', bass: 'drive', comp: 'power',
      ch: 'Em C G D Em C D B C D Em Em C D G B',
      mel: 'E5 E5 . G5 E5 . D5 B4 | C5 . E5 . G5 - E5 C5 | D5 D5 . G5 D5 . B4 G4 | A4 - D5 - F#5 - - . | E5 E5 . G5 B5 . A5 G5 | G5 . E5 . C5 - E5 G5 | F#5 - A5 - D5 - F#5 A5 | B5 - - - F#5 - D#5 . | G5 - - E5 C5 - E5 G5 | A5 - - F#5 D5 - F#5 A5 | B5 - - G5 E5 - G5 B5 | B5 - A5 - G5 - E5 . | C6 - B5 - G5 - E5 . | A5 - F#5 - D5 - F#5 - | G5 - B5 - D6 - B5 - | D#5 - F#5 - B5 - . .' },
    parade: { bpm: 146, drums: 'rock', lead: 'brass', bass: 'octave', comp: 'power', pad: 1,
      ch: 'C F G C C F G C Am F C G Am F G G',
      mel: 'C5 . C5 E5 G5 - - E5 | A5 - G5 F5 A5 - - . | G5 - F5 D5 B4 - D5 F5 | E5 - - - G4 - . . | C5 . C5 E5 G5 - - C6 | C6 - A5 F5 A5 - - . | B5 - A5 - G5 - D5 - | C6 - - - - - . . | E5 - A5 - C6 - B5 A5 | A5 - F5 - C5 - F5 A5 | G5 - E5 - C5 - E5 G5 | D5 - G5 - B5 - - . | C6 - B5 C6 A5 - E5 . | F5 - A5 - C6 - A5 - | B5 - C6 - D6 - B5 - | G5 - - - - - . .' },
    space: { bpm: 132, drums: 'house', lead: 'saw', bass: 'pump', comp: 'gate', pad: 1,
      ch: 'Am F C G Am F C G F G Am C F G Am G',
      mel: 'A4 - E4 C4 . E4 A4 - | A4 - F4 C4 . F4 A4 - | G4 - E4 C4 . E4 G4 - | B4 - G4 D4 . G4 B4 - | C5 - B4 A4 . E4 A4 - | C5 - A4 F4 . A4 C5 - | E4 - G4 - C5 - B4 - | D5 - B4 - G4 - - . | C5 - - - A4 - F4 - | D5 - - - B4 - G4 - | E5 - - D5 C5 - A4 - | G4 - C5 - E5 - - - | F5 - E5 - C5 - A4 - | D5 - C5 - B4 - G4 - | A4 - B4 - C5 - E5 - | D5 - - - - - . .' },
    boss: { bpm: 160, drums: 'rock', lead: 'saw', bass: 'drive', comp: 'power',
      ch: 'Am Am F E Am Dm F E Dm Am F E Dm Am E E',
      mel: 'A4 A4 . A4 C5 - B4 A4 | E5 - . D5 C5 . B4 . | F4 A4 . C5 F5 - E5 C5 | E5 - B4 - G#4 - B4 . | A4 A4 . A4 C5 - D5 E5 | F5 - . D5 A4 . D5 F5 | A5 - F5 - C5 - A4 . | B4 - E5 - G#5 - - . | F5 - - D5 F5 - A5 - | E5 - - C5 E5 - A5 - | A5 - G5 - F5 - C5 - | B4 - - - E5 - . . | F5 - A5 - D6 - C6 A5 | C6 - A5 - E5 - A5 C6 | B5 - G#5 - E5 - G#5 B5 | E6 - - - - - . .' },
  };
  // 행성 10개: 같은 곡을 다시 쓰는 행성은 악기와 리듬을 바꿔 다르게 들리게 한다
  const PLANETS = [['hop'], ['candy'], ['jungle'], ['ice'], ['hop', { drums: 'tribal', lead: 'mallet', comp: 'skank' }], ['lava'],
    ['candy', { drums: 'pop', lead: 'pluck', bass: 'octave' }], ['ice', { drums: 'funk', lead: 'pluck' }], ['lava', { drums: 'house', lead: 'square', bass: 'pump', comp: 'gate' }], ['parade']];
  // 드럼 한 마디 = 16칸. K 큰북, S 작은북, C 손뼉, H 닫힌 심벌, O 열린 심벌, T 톰
  const DRUMS = {
    pop:     { K: 'x...x...x...x.x.', C: '....x.......x...', S: '....x.......x...', H: 'x.xxx.xxx.xxx.xx', O: '..x...x...x...x.', T: '' },
    house:   { K: 'x...x...x...x...', C: '....x.......x...', S: '', H: 'xxxxxxxxxxxxxxxx', O: '..x...x...x...x.', T: '' },
    funk:    { K: 'x.....x.x.......', C: '....x.......x..x', S: '....x.......x...', H: 'x.xxx.x.x.xxx.xx', O: '......x.......x.', T: '' },
    shuffle: { K: 'x...x...x..xx...', C: '....x.......x...', S: '....x.......x...', H: 'x..xx..xx..xx..x', O: '..x.......x.....', T: '' },
    rock:    { K: 'x..x..x.x..x..x.', C: '', S: '....x..x....x...', H: 'x.x.x.x.x.x.x.x.', O: '..............x.', T: '' },
    tribal:  { K: 'x..x..x.x..x..x.', C: '....x.......x...', S: '', H: 'x.xxx.xxx.xxx.xx', O: '', T: '..x..x.x..x..xxx' },
  };
  const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const pc = s => NAMES[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0);
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  function parse(T) {
    const chords = T.ch.split(' ').map(c => {
      const root = 48 + ((pc(c) + 12) % 12), minor = c.endsWith('m');
      // 화음은 가운데 도 근처로 모아 부드럽게 이어지게 한다
      return { root, tones: [0, minor ? 3 : 4, 7].map(i => { let n = root + i; while (n < 57) n += 12; while (n > 68) n -= 12; return n; }).sort((a, b) => a - b) };
    });
    const cells = T.mel.split('|').flatMap(b => b.trim().split(/\s+/)), mel = [];
    cells.forEach((c, i) => {
      if (c === '-' || c === '.') { mel.push(null); return; }
      let len = 1; while (cells[i + len] === '-') len++;
      mel.push({ n: 12 * (Number(c.slice(-1)) + 1) + pc(c), len });
    });
    return Object.assign({}, T, { chords, mel });
  }
  const songs = {};
  for (const k in TUNES) songs[k] = parse(TUNES[k]);

  const RATE = 32000, TAIL = 1;
  let noiseBuf = null;
  // 악보를 한 토막씩 소리로 굽는 연주기. 게임이 느려도 음악이 끊기지 않게 화면과 따로 계산한다
  class Synth {
    constructor(ctx, S, tr, sl, start) {
      Object.assign(this, { ctx, S, tr, sl, step: start });
      const g = v => { const n = ctx.createGain(); n.gain.value = v; return n; };
      this.bus = g(0.62); this.bus.connect(ctx.destination);
      this.duck = g(1); this.duck.connect(this.bus);       // 큰북에 맞춰 출렁이는 길
      // 메아리: 멜로디와 화음을 넓고 풍성하게
      this.send = g(0.3); const delay = ctx.createDelay(1), fb = g(0.34), tone = ctx.createBiquadFilter();
      delay.delayTime.value = sl * 3; tone.type = 'lowpass'; tone.frequency.value = 3200;
      this.send.connect(delay); delay.connect(tone); tone.connect(fb); fb.connect(delay); tone.connect(this.bus);
      if (!noiseBuf) { const len = RATE * 0.6, d = (noiseBuf = ctx.createBuffer(1, len, RATE)).getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; }
    }
    pan(v) { if (!this.ctx.createStereoPanner) return null; const p = this.ctx.createStereoPanner(); p.pan.value = v; return p; }
    // 음 하나. o: {type, det 겹침, cut 밝기, a 시작, p 자리, send 메아리, dest}
    note(n, t, dur, vol, o) {
      const ctx = this.ctx, g = ctx.createGain(), f = ctx.createBiquadFilter(), freq = hz(n), end = t + dur + (o.r || 0.06);
      f.type = 'lowpass'; f.frequency.setValueAtTime(o.cut, t); if (o.cut2) f.frequency.exponentialRampToValueAtTime(o.cut2, t + Math.min(dur, 0.22)); f.Q.value = o.q || 0.8;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + (o.a || 0.006));
      g.gain.setTargetAtTime(vol * (o.sus ?? 0.6), t + (o.a || 0.006), o.d || 0.12);
      g.gain.setTargetAtTime(0.0001, t + dur, (o.r || 0.06) / 3);
      for (const det of o.det || [0]) {
        const s = ctx.createOscillator(); s.type = o.type; s.frequency.setValueAtTime(freq, t); s.detune.value = det;
        if (o.vib && dur > 0.3) { s.detune.setValueAtTime(det, t + 0.18); for (let k = 0, u = t + 0.18; u < t + dur; k++, u += 0.045) s.detune.linearRampToValueAtTime(det + (k % 4 < 2 ? 14 : -14), u + 0.045); }
        s.connect(f); s.start(t); s.stop(end);
      }
      f.connect(g);
      const p = o.p ? this.pan(o.p) : null, last = p || g; if (p) g.connect(p);
      last.connect(o.dest || this.bus); if (o.send) { const e = ctx.createGain(); e.gain.value = o.send; last.connect(e); e.connect(this.send); }
    }
    hit(t, dur, vol, freq, type, p) {
      const ctx = this.ctx, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), q = p ? this.pan(p) : null;
      s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol * 1.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); if (q) { g.connect(q); q.connect(this.bus); } else g.connect(this.bus);
      s.start(t, Math.random() * 0.2); s.stop(t + dur + 0.02);
    }
    thump(t, f1, f2, dur, vol) {
      const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur * 0.5);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + dur + 0.02);
    }
    lead(kind, n, t, dur, vol) {
      if (kind === 'bell') { this.note(n, t, 0.5, vol * 1.1, { type: 'sine', cut: 9000, sus: 0.15, d: 0.16, r: 0.3, send: 0.6 }); this.note(n + 12, t, 0.3, vol * 0.42, { type: 'triangle', cut: 9000, sus: 0.05, d: 0.07, r: 0.2 }); this.note(n, t, dur, vol * 0.3, { type: 'sawtooth', det: [-8, 8], cut: 2400, r: 0.1 }); }
      else if (kind === 'mallet') { this.note(n, t, 0.28, vol * 1.5, { type: 'triangle', cut: 5000, sus: 0.12, d: 0.09, r: 0.15, send: 0.5 }); this.note(n + 24, t, 0.07, vol * 0.35, { type: 'sine', cut: 9000, sus: 0.02, d: 0.02 }); this.note(n, t, dur, vol * 0.3, { type: 'square', cut: 1800, r: 0.08 }); }
      else if (kind === 'pluck') { this.note(n, t, dur, vol, { type: 'square', det: [-5, 5], cut: 6500, cut2: 1500, sus: 0.35, d: 0.12, r: 0.1, send: 0.5 }); this.note(n + 12, t, 0.12, vol * 0.4, { type: 'triangle', cut: 8000, sus: 0.05, d: 0.05 }); }
      else if (kind === 'brass') this.note(n, t, dur, vol * 0.95, { type: 'sawtooth', det: [-9, 0, 9], cut: 1400, cut2: 3400, a: 0.02, sus: 0.8, r: 0.08, vib: 1, send: 0.35 });
      else if (kind === 'square') this.note(n, t, dur, vol * 0.85, { type: 'square', det: [-6, 6], cut: 4200, sus: 0.6, r: 0.08, vib: 1, send: 0.4 });
      else this.note(n, t, dur, vol * 0.85, { type: 'sawtooth', det: [-11, 0, 11], cut: 5200, cut2: 3000, sus: 0.7, r: 0.09, vib: 1, send: 0.4 });
    }
    // 16분음표 한 칸 연주. heat 0~1: 높이 올라갈수록 악기가 늘어난다
    play(t, heat = 1) {
      const S = this.S, sl = this.sl, all = this.step++, i = all % 256, pass = Math.floor(all / 256), bar = i >> 4, q = i & 15;
      const ch = S.chords[bar], next = S.chords[(bar + 1) % 16], tr = this.tr, B = bar >= 8, D = DRUMS[S.drums];
      const calm = pass % 3 === 2 && bar < 4;                 // 세 번째 바퀴는 잠깐 조용했다가 터진다
      const fill = bar % 8 === 7 && q >= 8, on = k => D[k][q] === 'x';
      if (S.drums === 'shuffle' && q % 4 === 3) t += sl * 0.3; // 통통 튀는 박자
      // 드럼
      if (q === 0 && bar % 8 === 0 && !calm) this.hit(t, 1.1, 0.13, 5000, 'highpass', 0.2);
      if (calm ? q % 4 === 0 && bar < 3 : on('K') && !fill) {
        this.thump(t, 165, 44, 0.24, 0.42); this.hit(t, 0.02, 0.22, 2500, 'highpass');
        const u = this.duck.gain; u.setValueAtTime(0.45, t); u.linearRampToValueAtTime(1, t + sl * 3);
      }
      if (!calm) {
        if (fill) { if (q % 2 === 0 || q > 12) { this.hit(t, 0.13, 0.15 + q * 0.011, 1500, 'bandpass'); this.thump(t, 260 - q * 9, 90, 0.16, 0.3); } }
        else {
          if (on('S')) { this.hit(t, 0.17, 0.27, 1900, 'bandpass'); this.hit(t, 0.12, 0.13, 6000, 'highpass'); this.thump(t, 230, 150, 0.1, 0.22); }
          if (on('C')) for (const o of [0, 0.011, 0.023]) this.hit(t + o, o > 0.02 ? 0.15 : 0.02, 0.24, 1300, 'bandpass', -0.15);
          if (D.T[q] === 'x') this.thump(t, [190, 150, 120][q % 3], 75, 0.2, 0.3);
        }
        if (on('O')) this.hit(t, 0.15, 0.085, 7500, 'highpass', 0.3); else if (on('H')) this.hit(t, 0.035, q % 4 === 2 ? 0.085 : 0.05, 8500, 'highpass', 0.3);
      } else if (bar === 3) this.hit(t, 0.08, 0.04 + q * 0.013, 1700, 'bandpass');  // 두구두구
      // 베이스
      const br = ch.root + tr - (ch.root + tr > 50 ? 24 : 12), bs = (n, len, v = 0.3) => { v *= 0.72; this.note(n, t, sl * len, v, { type: 'sawtooth', cut: 1500, cut2: 420, q: 2, sus: 0.7, r: 0.04 }); this.note(n, t, sl * len, v * 0.35, { type: 'sine', cut: 500, sus: 0.9, r: 0.04 }); };
      if (calm) { if (q === 0) bs(br, 14, 0.22); }
      else if (S.bass === 'octave') { if (q % 2 === 0) bs(br + (q % 4 === 2 ? 12 : 0), 1.6); }
      else if (S.bass === 'pump') { if (q % 4 === 2 || q % 4 === 3) bs(q === 15 ? next.root + tr - (next.root + tr > 50 ? 24 : 12) : br, 0.9, 0.33); }
      else if (S.bass === 'drive') { if (q % 2 === 0) bs(q === 14 ? br + 7 : br, 1.7, 0.29); }
      else { const w = { 0: 0, 3: 0, 6: 12, 8: 7, 11: 7, 14: 12 }[q]; if (w !== undefined) bs(br + w, 2, 0.31); }
      // 화음
      const stab = (len, v, o = {}) => ch.tones.forEach((n, k) => this.note(n + tr, t, sl * len, v * 1.6, Object.assign({ type: 'sawtooth', det: [-10, 10], cut: 2600, cut2: 900, p: (k - 1) * 0.5, dest: this.duck, send: 0.2 }, o)));
      if (calm) { if (q === 0) stab(15, 0.035, { a: 0.08, cut2: 2800, sus: 0.9 }); }
      else if (S.comp === 'off') { if (q % 4 === 2) stab(1.5, 0.05); }
      else if (S.comp === 'skank') { if (q === 4 || q === 12 || q === 7) stab(1, 0.055, { type: 'square', cut: 2200 }); }
      else if (S.comp === 'power') { if (q === 0 || q === 6 || q === 12) stab(q === 12 ? 3 : 4, 0.05, { cut: 2000, cut2: 1300, sus: 0.8 }); }
      else if ('x.xx.xx.x.xx.xx.'[q] === 'x') stab(0.8, 0.043, { cut: 3400 });
      if ((S.pad || B) && q === 0 && !calm) ch.tones.forEach((n, k) => this.note(n + tr + 12, t, sl * 15.5, 0.03, { type: 'sawtooth', det: [-7, 7], cut: 1900, a: 0.12, sus: 1, r: 0.2, p: (k - 1) * 0.8, dest: this.duck }));
      // 반짝이는 분산화음
      if (heat > 0.25 && (heat > 0.6 || q % 2 === 0)) { const ar = [0, 1, 2, 1, 2, 0, 1, 2]; this.note(ch.tones[ar[q % 8]] + tr + 12 + (q % 8 > 4 ? 12 : 0), t, sl * 0.8, 0.06, { type: 'triangle', cut: 7000, sus: 0.2, d: 0.05, p: q % 4 < 2 ? -0.6 : 0.6, send: 0.35 }); }
      // 멜로디와 함께 부르는 둘째 목소리
      const m = q % 2 === 0 ? S.mel[i >> 1] : null;
      if (m) {
        const dur = sl * 2 * m.len * 0.92, n = m.n + tr;
        this.lead(calm ? 'bell' : S.lead, n, t, dur, 0.19);
        if (!calm && (B || pass > 0 || heat > 0.45)) {
          const under = ch.tones.flatMap(x => [x + tr, x + tr + 12, x + tr - 12]).filter(x => n - x >= 3 && n - x <= 9).sort((a, b) => b - a)[0];
          if (under) this.note(under, t, dur, 0.075, { type: 'sawtooth', det: [-6, 6], cut: 2300, sus: 0.7, r: 0.08, p: -0.35, send: 0.3 });
        }
        if (heat > 0.75 && m.len > 1) this.note(n + 12, t, sl * 2, 0.05, { type: 'sine', cut: 9000, sus: 0.2, d: 0.1, r: 0.2, p: 0.4, send: 0.5 });
      }
    }
  }
  // 마디 from부터 bars마디를 소리로 굽는다. 끝에는 메아리 꼬리를 남긴다
  function bake(S, tr, sl, from, bars, heat) {
    const dur = bars * 16 * sl, C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const ctx = new C(2, Math.ceil((dur + TAIL) * RATE), RATE), syn = new Synth(ctx, S, tr, sl, from * 16);
    syn.bus.gain.setValueAtTime(0.62, dur + TAIL - 0.25); syn.bus.gain.linearRampToValueAtTime(0, dur + TAIL);
    for (let i = 0; i < bars * 16; i++) syn.play(i * sl, heat);
    return ctx.startRendering();
  }
  // 구운 토막을 이어 붙여 트는 재생기. 한 번 구운 토막은 다시 쓴다
  class Player {
    constructor(ctx) {
      this.ctx = ctx; this.cache = new Map();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.16;
      this.mix = comp; this.out = ctx.createGain(); comp.connect(this.out); this.out.connect(ctx.destination);
    }
    start(name, { tr = 0, sp = 1, over } = {}) {
      this.stop(0.25);
      const S = Object.assign({}, songs[name], over);
      this.song = { S, tr, sl: 60 / S.bpm / 4 / sp, key: [name, tr, sp, S.drums, S.lead].join(), bar: 0, at: 0, busy: false };
      this.bus = this.ctx.createGain(); this.bus.connect(this.mix);
    }
    stop(sec) {
      if (!this.bus) return;
      const bus = this.bus, t = this.ctx.currentTime;
      bus.gain.setValueAtTime(1, t); bus.gain.linearRampToValueAtTime(0, t + sec);
      setTimeout(() => bus.disconnect(), (sec + 0.3) * 1000);
      this.bus = this.song = null;
    }
    // 다음 토막이 필요할 때가 가까우면 미리 굽는다
    tick(heat) {
      const g = this.song, ctx = this.ctx;
      if (!g || g.busy || (g.at && g.at - ctx.currentTime > 4)) return;
      const pass = Math.floor(g.bar / 16), kind = pass === 0 ? 0 : pass % 3 === 2 ? 2 : 1, bar = g.bar % 16;
      const bars = g.bar < 2 ? 1 : 2, h = heat < 0.5 ? 0.3 : heat < 0.75 ? 0.62 : 1, key = [g.key, kind, bar, bars, h].join();
      g.busy = true;
      const put = buf => {
        this.cache.delete(key); this.cache.set(key, buf);
        if (this.cache.size > 32) this.cache.delete(this.cache.keys().next().value);
        if (this.song !== g) return;
        const at = Math.max(g.at, ctx.currentTime + 0.05), s = ctx.createBufferSource();
        s.buffer = buf; s.connect(this.bus); s.start(at);
        g.at = at + bars * 16 * g.sl; g.bar += bars; g.busy = false;
      };
      const hit = this.cache.get(key);
      if (hit) put(hit); else bake(g.S, g.tr, g.sl, kind * 16 + bar, bars, h).then(put, () => { g.busy = false; });
    }
  }
  window.JumpMusic = { Player, bake, songs, PLANETS };
})();
