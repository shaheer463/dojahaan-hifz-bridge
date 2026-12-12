/* DoJahaan Hifz Bridge · Qaida Rules
   Rules memory cards (the class review sheet, answers from the class rule sheets),
   and read-then-check practice on real words from Surah An-Naba (78) to An-Nas (114).
   Words come from data.js (same Quran text as the rest of the app); each word is heard
   from the ayah recording using its word timing, so the child reads first, then checks. */
(function(){
'use strict';

/* ---------- the class rules (exam: rules 1–16) ---------- */
const EXAM = { date: '', note: '' };   /* a class test date can go here; empty in the shared app */
const RULES = [
 {id:'full',  n:1,  name:'Full-mouth letters', q:'What are the full-mouth letters?',
  a:'These 7 letters: خ ص ض ط ظ غ ق. They will always be read with a full mouth.'},
 {id:'raa',   n:2,  name:'The letter Raa', q:'What is the rule of the letter Raa?',
  a:'Raa with a Fatha or Dhamma → full mouth.\nRaa with a Kasrah → empty mouth.\nRaa with a Sukoon → check the letter before it: Fatha or Dhamma → full mouth; Kasrah → empty mouth.'},
 {id:'allah', n:3,  name:'The word Allah', q:'What is the rule of the word Allah?',
  a:'If the letter before Allah has a Fatha or Dhamma → read Allah with a full mouth. If it has a Kasrah → read Allah with an empty mouth.'},
 {id:'mfa',   n:4,  name:'Long Fatha', q:'How do we make Fatha long?',
  a:'When an Alif comes after a letter with Fatha, it is a long sound. Pull it for 2 seconds.'},
 {id:'mka',   n:5,  name:'Long Kasrah', q:'How do we make Kasrah long?',
  a:'When a Yaa with a Sukoon comes after a letter with Kasrah, it is a long sound. Pull it for 2 seconds.'},
 {id:'mdh',   n:6,  name:'Long Dhamma', q:'How do we make Dhamma long?',
  a:'When a Waaw with a Sukoon comes after a letter with Dhamma, it is a long sound. Pull it for 2 seconds.'},
 {id:'short', n:7,  name:'Fatha, Kasrah, Dhamma (read quickly)', q:'How do we read Fatha, Kasrah and Dhamma?',
  a:'Very quickly.'},
 {id:'stop2', n:8,  name:'Stopping on a word (Kasrah, Dhamma, Fatha, Tanween)', q:'How do we stop at double Kasrah and double Dhamma?',
  a:'Remove the sign and give the last letter a Sukoon. (Same for a word ending in Fatha, Kasrah or Dhamma.)'},
 {id:'tan',   n:9,  name:'Tanween', q:'What is Tanween?',
  a:'Double Fatha, double Kasrah or double Dhamma.'},
 {id:'saakin',n:10, name:'Saakin', q:'What is Saakin?',
  a:'Any letter with a Sukoon. Example: Noon Saakin.'},
 {id:'qal',   n:11, name:'Qalqalah', q:'What is Qalqalah?',
  a:'Bouncy letters, if they have a Sukoon.'},
 {id:'ikhfa', n:12, name:'Ikhfa', q:'Say the rule of Ikhfa.',
  a:'LOOK: find Noon Saakin or Tanween.\nCHECK: is an Ikhfa letter next? The 15 Ikhfa letters are: ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك\nHOLD: hide the Noon sound and let it come through your nose for 3 seconds.'},
 {id:'stop1', n:13, name:'Stop at double Fatha', q:'How do we stop at Double Fatha?',
  a:'Remove one Fatha and pull it for 2 seconds.'},
 {id:'taa',   n:14, name:'Stop at round Taa', q:'How do we stop at a round Taa (ة)?',
  a:'Change the Taa to a Haa, then give it a Sukoon.'},
 {id:'shadd', n:15, name:'Shadd', q:'How do we read a word with Shadd?',
  a:'The letter with Shadd is read 2 times: 1st time connected to the letter before, 2nd time by itself. Read it strongly.'},
 {id:'ghun',  n:16, name:'Ghunna', q:'What do we do Ghunna on?',
  a:'Noon with Shadd and Meem with Shadd. Hold for 3 seconds.'},
 {id:'mgh',   n:17, name:'Ghunna on Meem Saakin', q:'When do we make Ghunna on Meem Sakin (مْ)?',
  a:'When a Meem Saakin has another Meem or Baa after it, do Ghunna for 3 seconds.', extra:true}
];
const R = Object.fromEntries(RULES.map(r=>[r.id,r]));
const IKHFA_HOW = {ikhfa:'Hide the noon and hum through your nose for 3 seconds.'};

/* ---------- reading a word letter by letter ---------- */
const FATHA='َ', DAMMA='ُ', KASRA='ِ', SUKOON='ْ', SHADDA='ّ',
      TFATH='ً', TDAMM='ٌ', TKASR='ٍ', DAGGER='ٰ', MADDAH='ٓ';
const isBase = c => /[ء-غف-يٱ-ۓ]/.test(c);
function clusters(word){                      // [{b: base letter, m: marks}]
  const out = [];
  for (const ch of word){ if (isBase(ch)) out.push({b:ch, m:''}); else if (out.length) out[out.length-1].m += ch; }
  return out;
}
const has = (c, mk) => c && c.m.includes(mk);
const vowelOf = c => !c ? '' : has(c,FATHA)||has(c,TFATH) ? 'f' : has(c,DAMMA)||has(c,TDAMM) ? 'd' : has(c,KASRA)||has(c,TKASR) ? 'k' : has(c,SUKOON) ? 's' : '';
const ALIF = 'اٰٱ', YAA = 'یيى', WAAW = 'و';
const FULL = 'خصضطظغق', QAL = 'قطبجد', IKH = 'تثجدذزسشصضطظفقك';
const isAllah = w => /^[اٱ]?لل[َُِّٰ]*ه/.test(w.replace(/[ً-ٰٟۖ-ۭ]/g,'').replace(/^[وفبل]?/,'')) && w.replace(/[^ء-ي]/g,'').includes('لله');

/* every word of Juz Amma (Surahs 78–114), with its ayah, place and timing.
   78–98 come from qwords-ext.js (x: true): their sound is a short clip in x/, cut from Alafasy. */
const WORDS = [], SUR = {};
const addSurah = (su, ext) => { SUR[su.id] = su; su.v.forEach((v, ai) => { if (!v.wt) return;
  const real = v.t.filter(isWord);
  real.forEach((t, wi) => WORDS.push({s:su.id, a:ai+1, i:wi, t, c:clusters(t), last: wi===real.length-1, from: v.wt[wi][0], to: v.wt[wi][1], v, x: ext}));
}); };
S.filter(s => s.id >= 99).forEach(s => addSurah(s, false));
((window.HSQX||{}).surahs||[]).forEach(su => addSurah(su, true));
const nextW = w => WORDS.find(x => x.s===w.s && x.a===w.a && x.i===w.i+1);
const prevW = w => WORDS.find(x => x.s===w.s && x.a===w.a && x.i===w.i-1);

/* which letters of a word show each rule (indexes into clusters) */
function find(w){
  const c = w.c, F = {}, add = (k, idx) => (F[k] = F[k] || []).push(idx);
  const end = c.length - 1;
  c.forEach((x, i) => {
    const nx = c[i+1], pv = c[i-1], atEnd = w.last && i === end;
    if (FULL.includes(x.b)) add('full', i);
    if (x.b === 'ر' && !atEnd){
      const v = vowelOf(x);
      if (v==='f'||v==='d'||v==='k') add('raa', i);
      else if (v==='s' && pv){ const pvv = vowelOf(pv); if (pvv==='f'||pvv==='d'||pvv==='k') add('raa', i); }
    }
    if (nx && ALIF.includes(nx.b) && has(x,FATHA) && !nx.m.trim().replace(/[ۡ]/g,'') && !has(nx,MADDAH)) add('mfa', i+1);
    if (nx && YAA.includes(nx.b) && has(x,KASRA) && has(nx,SUKOON)) add('mka', i+1);
    if (nx && nx.b===WAAW && has(x,DAMMA) && has(nx,SUKOON)) add('mdh', i+1);
    if (!atEnd && (has(x,TFATH)||has(x,TDAMM)||has(x,TKASR))) add('tan', i);
    if (has(x,SUKOON) && !(YAA.includes(x.b) && has(pv,KASRA)) && !(x.b===WAAW && has(pv,DAMMA))) add('saakin', i);
    if (QAL.includes(x.b) && has(x,SUKOON) && !atEnd) add('qal', i);
    if (has(x,SHADDA) && !isAllah(w.t)) add('shadd', i);
    if (has(x,SHADDA) && (x.b==='ن'||x.b==='م')) add('ghun', i);
    if (!atEnd && x.b==='ن' && has(x,SUKOON) && nx && IKH.includes(nx.b)){ add('ikhfa', i); add('ikhfa', i+1); }
  });
  if (!w.last){
    const n = nextW(w), lc = c[end];
    if (n && lc && ((lc.b==='ن' && has(lc,SUKOON)) || has(lc,TFATH)||has(lc,TDAMM)||has(lc,TKASR)) && IKH.includes(n.c[0].b)) add('ikhfa_pair', end);
    if (n && lc && lc.b==='م' && has(lc,SUKOON) && (n.c[0].b==='م'||n.c[0].b==='ب')) add('mgh_pair', end);
  }
  if (w.last){
    const lc = c[end];
    if (lc.b==='ة') add('taa', end);
    else if (has(lc,TFATH) || (lc.b==='ا' && has(c[end-1],TFATH))) add('stop1', has(lc,TFATH)?end:end-1);
    else if (has(lc,TKASR)||has(lc,TDAMM)||has(lc,FATHA)||has(lc,KASRA)||has(lc,DAMMA)) add('stop2', end);
  }
  if (isAllah(w.t)){ const p = prevW(w); if (p && !p.last) add('allah_pair', 0); }
  const quick = c.every(x => ['f','k','d'].includes(vowelOf(x)) && !has(x,SHADDA) && !has(x,TFATH)&&!has(x,TDAMM)&&!has(x,TKASR) && !has(x,DAGGER) && !has(x,MADDAH) && x.b!=='ة');
  if (quick && c.length>=3 && !w.last) F.short = [];
  return F;
}

/* practice items per rule: one word, or two words for rules that need the next/previous word */
const ITEMS = {}; RULES.forEach(r => ITEMS[r.id] = []);
const seen = {};
WORDS.forEach(w => {
  const F = find(w);
  const push = (rule, words, mark) => {
    const key = rule+':'+words.map(x=>x.t).join(' ');
    if (seen[key]) return; seen[key] = 1;
    ITEMS[rule].push({key, rule, words, mark});
  };
  ['full','raa','mfa','mka','mdh','tan','saakin','qal','shadd','ghun','ikhfa','taa','stop1','stop2','short'].forEach(k => { if (F[k]) push(k, [w], {[w.i]: F[k]}); });
  if (F.ikhfa_pair){ const n = nextW(w); push('ikhfa', [w, n], {[w.i]: F.ikhfa_pair, [n.i]: [0]}); }
  if (F.mgh_pair){ const n = nextW(w); push('mgh', [w, n], {[w.i]: F.mgh_pair, [n.i]: [0]}); }
  if (F.allah_pair){ const p = prevW(w); push('allah', [p, w], {[p.i]: [p.c.length-1], [w.i]: [0]}); }
});
/* the reason shown after checking, worked out from the letters */
function why(it){
  const w = it.words[it.words.length-1], f = it.words[0];
  switch(it.rule){
    case 'raa': { const i = it.mark[f.i][0], x = f.c[i], v = vowelOf(x);
      if (v==='s'){ const p = vowelOf(f.c[i-1]); return `Raa has a Sukoon. The letter before has a ${p==='k'?'Kasrah → empty mouth':(p==='f'?'Fatha':'Dhamma')+' → full mouth'}.`; }
      return `Raa has a ${v==='k'?'Kasrah → empty mouth':(v==='f'?'Fatha':'Dhamma')+' → full mouth'}.`; }
    case 'allah': { const v = vowelOf(f.c[f.c.length-1]); return `The letter before Allah has a ${v==='k'?'Kasrah → empty mouth':(v==='f'?'Fatha':'Dhamma')+' → full mouth'}.`; }
    case 'ikhfa': return 'Noon Saakin or Tanween, then an Ikhfa letter → hide the Noon, hum through the nose for 3 seconds.';
    case 'mgh': return 'Meem Saakin, then Meem or Baa → Ghunna for 3 seconds.';
    case 'stop1': return 'Stopping on double Fatha → remove one Fatha and pull for 2 seconds.';
    case 'stop2': return 'Stopping here → remove the sign and give the last letter a Sukoon.';
    case 'taa': return 'Stopping on round Taa → change it to Haa with a Sukoon.';
    case 'short': return 'Every letter has a Fatha, Kasrah or Dhamma → read each one very quickly. The word is in the middle of the ayah, so keep every vowel.';
    default: return R[it.rule].a;
  }
}

/* ---------- saved progress: same 1-day / 3-day / 1-week ladder ---------- */
const DAY = 864e5, today = () => { const d = new Date(); d.setHours(0,0,0,0); return +d; };
const GAP = [1, 3, 7];
const Q = () => P.q || (P.q = {r:{}, w:{}});
const due = rec => !rec || rec.d <= today();
function grade(map, key, ok){
  const rec = map[key] || {b:0, d:0};
  if (ok){ rec.b = Math.min(rec.b+1, 3); rec.d = today() + GAP[Math.min(rec.b-1,2)]*DAY; }
  else { rec.b = 0; rec.d = today() + DAY; rec.miss = (rec.miss||0)+1; }
  map[key] = rec; save();
}
const ruleSolid = id => (Q().r[id]||{}).b >= 2;
const missedWords = () => Object.entries(Q().w).filter(([k,r]) => r.b===0 && r.miss).map(([k])=>k);
const daysLeft = () => EXAM.date ? Math.ceil((new Date(EXAM.date+'T00:00:00') - today())/DAY) : -1;

/* ---------- screens ---------- */
const STOPS = ['stop1','stop2','taa'];
/* ---------- printable sheets: US Letter, black and white, answer key on its own page ---------- */
/* What to look at for each rule, said in the child's words (from the rule sheets). */
const LOOK = {
 full:'the full-mouth letter', raa:'the Raa and its sign (or the sign before it)', allah:'the sign on the letter before Allah',
 mfa:'Fatha, then Alif: pull 2 seconds', mka:'Kasrah, then Yaa with Sukoon: pull 2 seconds', mdh:'Dhamma, then Waaw with Sukoon: pull 2 seconds',
 short:'every letter has a short sign: read quickly', stop2:'the last letter: stop with a Sukoon', tan:'the double sign',
 saakin:'the letter with a Sukoon', qal:'the bouncy letter with a Sukoon', ikhfa:'Noon Saakin or Tanween, then an Ikhfa letter: hide and hum 3 seconds',
 stop1:'the double Fatha at the end: one Fatha, pull 2 seconds', taa:'the round Taa at the end: change to Haa with Sukoon',
 shadd:'the letter with Shadd: read it 2 times, strongly', ghun:'Noon or Meem with Shadd: hum 3 seconds', mgh:'Meem Saakin, then Meem or Baa: hum 3 seconds'
};
const pWord = (it, mark) => it.words.map(w => `<span class="pw">${w.c.map((x,i)=>{
  const on = mark && (it.mark[w.i]||[]).includes(i); return on ? `<u>${esc(x.b+x.m)}</u>` : esc(x.b+x.m); }).join('')}</span>`).join(' ');
const pLetters = it => it.words.flatMap(w => (it.mark[w.i]||[]).map(i => esc(w.c[i].b + w.c[i].m)))
  .map(t => `<span class="plt">${t}</span>`).join(' ').replace(/^/,'<span class="plts" dir="rtl">')+'</span>';
const pWhere = it => { const last = it.words[it.words.length-1];
  return (STOPS.includes(it.rule) || last.last) ? '<span class="pstop">■ STOP</span>' : '<span class="pgo">KEEP GOING →</span>'; };
const pSrc = it => { const w = it.words[0]; return `${esc(SUR[w.s].tr)} ${w.a}`; };
const NAME = '<p class="nm">Name ____________________ &nbsp; Date ____________</p>';
const pArabic = t => esc(t).replace(/\n/g,'<br>').replace(/[؀-ۿ](?:[؀-ۿ\s]*[؀-ۿ])?/g, m => `<bdi class="par" dir="rtl">${m}</bdi>`);
function printOut(html){ let p = document.getElementById('print');
  if (!p){ p = document.createElement('div'); p.id = 'print'; document.body.appendChild(p); }
  p.innerHTML = html; setTimeout(() => window.print(), 80); }

/* 1. study sheet: every rule with one real word, the rule letters underlined */
function sheetRules(){
  return `<h1>Qaida rules to study</h1><p class="nm">Read each rule. Look at the underlined letters in the word. Say the rule out loud.</p>` +
    RULES.map(r => { const it = ITEMS[r.id][0];
      return `<div class="q"><b>Rule ${r.n}. ${esc(r.name)}</b>${r.extra?' <i>(extra rule)</i>':''}<br>${pArabic(r.a)}` +
        (it ? `<div class="pex"><span class="pbig">${pWord(it,true)}</span> <span class="psm">Look at: ${pLetters(it)} · ${pSrc(it)}</span></div>` : '') + `</div>`; }).join('');
}
/* 2. memory quiz: question, lines to write or say, key on the next page */
function sheetQuiz(){
  const rs = RULES.filter(r=>!r.extra);
  return `<div class="quiz"><h1>Qaida rules quiz</h1>${NAME}<p>Say each answer out loud, then write it. Grown-up ticks the box when it is right.</p>` +
    rs.map(r => `<div class="q"><b>${r.n}. ${pArabic(r.q)}</b> <span class="tick">☐</span><div class="ln"></div></div>`).join('') + '</div>' +
    `<div class="key sm"><h1>Answer key · Qaida rules quiz</h1>${rs.map(r=>`<div class="q"><b>${r.n}. ${esc(r.name)}</b><br>${pArabic(r.a)}</div>`).join('')}</div>`;
}
/* 3. read & observe: 8 words for one rule (or a mix), rule letters underlined, read 3 times */
function sheetObserve(rule){
  const list = rule==='mix' ? shuffle(RULES.filter(r=>!r.extra&&ITEMS[r.id].length)).slice(0,10).sort((x,y)=>x.n-y.n).map(r=>shuffle(ITEMS[r.id])[0]) : shuffle(ITEMS[rule]).slice(0,8);
  const title = rule==='mix' ? 'Read & observe · Mix of rules' : `Read & observe · Rule ${R[rule].n}: ${R[rule].name}`;
  return `<h1>${esc(title)}</h1>${NAME}<p>1. Look at the underlined letters. 2. Check: stop or keep going? 3. Read the word out loud 3 times, tick a box each time.</p>` +
    (rule==='mix' ? '' : `<p class="prule"><b>Rule ${R[rule].n}:</b> ${pArabic(R[rule].a)}<br><b>Look at:</b> ${esc(LOOK[rule]||'')}</p>`) +
    `<table class="pt"><tr><th>#</th><th>Word</th><th>Look at</th><th>Stop?</th><th>Read 3×</th></tr>` +
    list.map((it,k) => `<tr><td>${k+1}</td><td class="pbig">${pWord(it,true)}</td><td>${pLetters(it)}${rule==='mix'?`<div class="psm">${esc(LOOK[it.rule]||'')}</div>`:''}</td><td>${pWhere(it)}</td><td class="tick">☐ ☐ ☐</td></tr>`).join('') +
    `</table><div class="key"><h1>Answer key · ${esc(title)}</h1><table class="pt"><tr><th>#</th><th>Word</th><th>Rule and why</th><th>From</th></tr>` +
    list.map((it,k) => `<tr><td>${k+1}</td><td class="pbig">${pWord(it,true)}</td><td><b>Rule ${R[it.rule].n}. ${esc(R[it.rule].name)}</b><div class="psm">${esc(why(it))}</div></td><td class="psm">${pSrc(it)}</td></tr>`).join('') + `</table></div>`;
}
/* 4. find the rule: plain words, child circles the rule letters and writes the rule number */
function sheetFind(){
  const kinds = ['full','raa','mfa','mka','mdh','tan','qal','ikhfa','shadd','ghun','taa','stop1'].filter(k=>ITEMS[k].length);
  const list = shuffle(kinds).slice(0,8).map(k => shuffle(ITEMS[k])[0]);
  return `<h1>Find the rule</h1>${NAME}<p>Circle the letters that show a rule. Write the rule number. Check: stop or keep going?</p>` +
    `<table class="pt"><tr><th>#</th><th>Word</th><th>Stop?</th><th>Rule number</th></tr>` +
    list.map((it,k) => `<tr><td>${k+1}</td><td class="pbig">${pWord(it,false)}</td><td>${pWhere(it)}</td><td><div class="pbox"></div></td></tr>`).join('') +
    `</table><div class="key"><h1>Answer key · Find the rule</h1><table class="pt"><tr><th>#</th><th>Word (rule letters underlined)</th><th>Rule</th></tr>` +
    list.map((it,k) => `<tr><td>${k+1}</td><td class="pbig">${pWord(it,true)}</td><td><b>Rule ${R[it.rule].n}. ${esc(R[it.rule].name)}</b><div class="psm">${esc(why(it))}</div></td></tr>`).join('') + `</table></div>`;
}
function printMenu(){
  const row = (t, sub, k) => `<div class="prow"><b>${t}<small>${sub}</small></b><div class="pbtns"><button class="btn p" data-p="${k}">🖨️ Print</button></div></div>`;
  show(header('Print sheets', 'Qaida Rules', true) + `
    <p class="intro">Black and white, US Letter. The answer key prints on its own page. Words come from Juz Amma (An-Naba to An-Nas); every print picks new words.</p>
    ${row('Rules to study', 'All 17 rules, each with a word and its rule letters underlined', 'rules')}
    ${row('Rules quiz', 'Rules 1–16: say it, write it, grown-up ticks', 'quiz')}
    ${row('Find the rule', '8 plain words: circle the letters, write the rule number', 'find')}
    ${row('Read & observe · Mix', '10 words from 10 different rules', 'mix')}
    <h3 class="psub">Read & observe · one rule</h3>
    ${RULES.filter(r=>ITEMS[r.id].length).map(r => row(`Rule ${r.n}. ${esc(r.name)}`, `8 words${r.extra?' · extra rule':''}`, 'o:'+r.id)).join('')}
    <h3 class="psub">Qaida book · lesson sheets</h3>
    ${QB.LESSONS.map(L => row(`Lesson ${L.n}. ${esc(L.name)}`, `Book page${lessonPages(L).includes('–')?'s':''} ${lessonPages(L)} · ${L.rows.length} lines, 8 per sheet${L.rows.some(r=>r[0]<=QB.EXAM_PAGE)?' · pages 2–22':''}`, 'b:'+L.n)).join('')}`, qaidaHome);
  $$('[data-p]').forEach(b => b.onclick = () => { const k = b.dataset.p; track('qaida_print', {k});
    if (k.startsWith('b:')) return printLesson(QB.LESSONS.find(L => L.n === +k.slice(2)));
    printOut(k==='rules'?sheetRules():k==='quiz'?sheetQuiz():k==='find'?sheetFind():sheetObserve(k==='mix'?'mix':k.slice(2))); });
}

function where(it){
  const last = it.words[it.words.length-1];
  if (STOPS.includes(it.rule) || last.last)
    return `<div class="qwhere stop">🛑 <b>Stop here.</b> This is the last word of the ayah, so read it the way you stop.</div>`;
  const n = nextW(last);
  return `<div class="qwhere go">➜ <b>Keep going.</b> This is the middle of the ayah, so read it joined to the next word${n?` <bdi class="ar qnext" dir="rtl">${esc(n.t)} …</bdi>`:''}.</div>`;
}
const arWrap = t => esc(t).replace(/\n/g,'<br>').replace(/[\u0600-\u06FF](?:[\u0600-\u06FF\s]*[\u0600-\u06FF])?/g, m => `<bdi class="ar qar" dir="rtl">${m}</bdi>`);
function wordHTML(it, reveal){
  return it.words.map(w => `<span class="qw">${w.c.map((x,i)=>{
    const on = reveal && (it.mark[w.i]||[]).includes(i);
    return `<span class="${on?'qm':''}">${esc(x.b+x.m)}</span>`; }).join('')}</span>`).join(' ');
}
const clipName = it => { const a = it.words[0], b = it.words[it.words.length-1];
  return `x/${String(a.s).padStart(3,'0')}_${String(a.a).padStart(3,'0')}_${a.i}${b!==a?'-'+b.i:''}.mp3`; };
function playItem(it){
  const a = it.words[0], b = it.words[it.words.length-1];
  if (a.x) return playSrc(clipName(it));
  return playSrc(ayahSrc(a.s, a.a), {from: Math.max(0, a.from - 0.02), to: b.to + 0.08});
}
function qaidaHome(){
  const examRules = RULES.filter(r=>!r.extra), solid = examRules.filter(r=>ruleSolid(r.id)).length;
  const dueR = examRules.filter(r=>due(Q().r[r.id])).length, dl = daysLeft(), miss = missedWords().length;
  const stp = (k, n, icon, t, d, done) => `<button class="step" data-k="${k}">${ic(icon,'big')}<h3>${n}. ${t}</h3><span class="n ${done?'done':''}">${done?ic('star'):n}</span><p>${d}</p></button>`;
  show(header('Qaida Rules', 'Home', true) + `
    ${dl >= 0 ? `<div class="qexam"><b>${dl===0?'Exam today':dl===1?'Exam tomorrow':`Exam in ${dl} days`}</b> · ${esc(EXAM.note)}</div>` : ''}
    <div class="steps">
      <button class="step" data-k="n">${ic('book','big')}<h3>Read the rules</h3><span class="n">📖</span><p>All 17 rules from the class sheets, one page at a time. Nothing to answer, just read.</p></button>
      ${stp('r',1,'book','Rule cards','Hear the question, say the answer, then check. '+(dueR?`${dueR} rule${dueR>1?'s':''} to say today.`:'All rules done for today.')+` ${solid} of ${examRules.length} rules solid.`, solid===examRules.length)}
      ${stp('w',2,'listen','Read & check','Read a word from Juz Amma out loud, then tap to hear it and check yourself.', false)}
      ${miss?`<div class="weak"><div class="wh">${ic('repeat')} Words to practice <span>${miss}</span></div><p>These were marked “Not yet”. Read them again to clear them.</p><div class="big-btns" style="margin-top:10px"><button class="btn" id="qmiss">${ic('mic')} Practice ${miss===1?'this word':'these '+miss+' words'}</button></div></div>`:''}
      ${stp('s',3,'puzzle','Spot the rule','See a word with letters lit up. Pick the rule.', false)}
      <button class="step" data-k="b">${ic('book','big')}<h3>Qaida book</h3><span class="n">📗</span><p>Read the Noorani Qaida line by line. A grown-up marks each line; misses come back. Lessons print too.</p></button>
    </div>
    <div class="big-btns"><button class="btn p" id="qprint">🖨️ Print sheets</button></div>
    <p class="credits">Rules and answers are from the class rule sheets. Words are from Juz Amma (Surah An-Naba to An-Nas), read by Mishary Alafasy. Always follow your Quran teacher.</p>`, home);
  $$('.step').forEach(b => b.onclick = () => ({n:readRules, r:ruleCards, w:pickRule, s:spotRule, b:bookHome})[b.dataset.k]());
  $('#qprint').onclick = printMenu;
  const m = $('#qmiss'); if (m) m.onclick = () => readCheck(null, missedWords());
}

/* read-only: every rule on its own page, with real words that show it */
function readRules(){
  let i = 0;
  const screen = () => {
    const r = RULES[i], ex = ITEMS[r.id].slice(0, 3);
    show(header('Read the rules', 'Qaida Rules', true) + `
      <div class="prog2">${RULES.map((_,k)=>`<i class="${k<i?'g':k===i?'c':''}"></i>`).join('')}</div>
      <div class="stage qcard">
        <div class="qn">Rule ${r.n}${r.extra?' · extra rule':''}</div>
        <h2 class="qrn">${esc(r.name)}</h2>
        <div class="qa"><span>${arWrap(r.a)}</span>${canSpeak?`<button class="spk sm" id="sa3" aria-label="Read it aloud">${ic('speaker','')}</button>`:''}</div>
        ${ex.length?`<p class="qhint">Words from Juz Amma (tap to hear):</p><div class="qex">${ex.map((it,k)=>`<button class="qexw ar" data-x="${k}">${wordHTML(it,true)}</button>`).join('')}</div>`:''}
        <div class="big-btns"><button class="btn soft" id="pv" ${i?'':'disabled style="opacity:.4"'}>‹ Back</button><button class="btn" id="nx">${i<RULES.length-1?'Next ›':'Done ✓'}</button></div>
      </div>`, qaidaHome);
    if ($('#sa3')) $('#sa3').onclick = () => speak(r.a.replace(/[؀-ۿ]+/g,'').replace(/\(\s*\)/g,''));
    $$('.qexw').forEach(b => b.onclick = () => playItem(ex[+b.dataset.x]));
    $('#pv').onclick = () => { if (i){ i--; screen(); } };
    $('#nx').onclick = () => { if (i < RULES.length-1){ i++; screen(); } else qaidaHome(); };
  };
  screen();
}

/* 1. rule cards: question first, answer only after the child has said it */
function ruleCards(){
  const all = RULES.filter(r=>!r.extra);
  let list = all.filter(r=>due(Q().r[r.id])); if (!list.length) list = all.slice();
  let i = 0, open = false, right = 0;
  const screen = () => {
    const r = list[i];
    show(header('Rule cards', 'Qaida Rules', true) + `
      <div class="prog2">${list.map((_,k)=>`<i class="${k<i?'g':k===i?'c':''}"></i>`).join('')}</div>
      <div class="stage qcard">
        <div class="qn">Rule ${r.n}</div>
        <div class="qq">${arWrap(r.q)} ${canSpeak?`<button class="spk sm" id="sq" aria-label="Hear the question">${ic('speaker','')}</button>`:''}</div>
        ${open ? `<div class="qa"><span>${arWrap(r.a)}</span> ${canSpeak?`<button class="spk sm" id="sa2" aria-label="Hear the answer">${ic('speaker','')}</button>`:''}</div>
          <div class="big-btns"><button class="btn" id="ok">✓ I knew it</button><button class="btn soft" id="no">↺ Not yet</button></div>`
        : `<p class="qhint">Say the answer out loud first.</p><div class="big-btns"><button class="btn or" id="op">Show the answer</button></div>`}
      </div>`, qaidaHome);
    if ($('#sq')) $('#sq').onclick = () => speak(r.q);
    if ($('#sa2')) $('#sa2').onclick = () => speak(r.a.replace(/[؀-ۿ]+/g,'').replace(/\(\s*\)/g,''));
    if (open){
      const go = ok => { grade(Q().r, r.id, ok); if (ok){ right++; ding(); } else bonk(); track('qaida_rule', {rule: r.n, ok}); next(); };
      $('#ok').onclick = () => go(true); $('#no').onclick = () => go(false);
    } else $('#op').onclick = () => { open = true; screen(); };
  };
  const next = () => { open = false; if (++i < list.length) screen(); else { if (right===list.length) confetti();
    show(header('Rule cards','Qaida Rules',true) + `<div class="stage" style="text-align:center"><h2>${right} of ${list.length} rules said right</h2>
      <p>${right===list.length?'Excellent! Come back tomorrow to keep them strong.':'The “Not yet” rules come back tomorrow.'}</p>
      <div class="big-btns"><button class="btn" id="again">Say them again</button><button class="btn soft" id="hm">Done</button></div></div>`, qaidaHome);
    $('#again').onclick = () => { list = all.slice(); i = 0; right = 0; screen(); }; $('#hm').onclick = qaidaHome; } };
  screen();
}

/* 2. read & check: pick a rule */
/* ---------- "How to say it": each letter with its sign and the sound it makes (from the written signs) ---------- */
const SND = {'ب':'b','ت':'t','ث':'th','ج':'j','ح':'h','خ':'kh','د':'d','ذ':'dh','ر':'r','ز':'z','س':'s','ش':'sh','ص':'s','ض':'d','ط':'t','ظ':'z','ع':'‘','غ':'gh','ف':'f','ق':'q','ك':'k','ک':'k','ل':'l','م':'m','ن':'n','ه':'h','ہ':'h','ھ':'h','و':'w','ي':'y','ی':'y','ى':'y','ء':'’','أ':'’','إ':'’','ؤ':'’','ئ':'’','ة':'t'};
const NOTE = {'ح':'deep h from the middle of the throat','ع':'from the middle of the throat','ص':'heavy s, full mouth','ض':'heavy d, full mouth','ط':'heavy t, full mouth','ظ':'heavy z, full mouth','خ':'full mouth','غ':'full mouth','ق':'deep q, full mouth','ث':'tongue between the teeth','ذ':'tongue between the teeth'};
function soundParts(w, nw){
  const c = w.c, out = [];
  c.forEach((x, i) => {
    const pv = c[i-1], nx = c[i+1], v = vowelOf(x), sh = has(x,SHADDA), b = x.b;
    const plain = !/[ًٌٍَُِّْٰٓ]/.test(x.m), sk = x.m.replace(/[ْٓ]/g,'') === '';   // sk: no sign, or only Sukoon / Madd sign
    const md = has(x,MADDAH) ? ' · Madd sign: pull longer, ask your teacher how long' : '';
    let snd = '', j = null, note = NOTE[b] || '', cls = FULL.includes(b) ? 'full' : '';
    // madd letters: after the matching short sign
    if (sk && 'اٰ'.includes(b) && pv && (vowelOf(pv)==='f' || has(pv,DAGGER))){ snd = 'aa'; j = 'a'; note = 'pull 2 seconds' + md; cls += ' madd'; }
    else if (sk && WAAW.includes(b) && pv && vowelOf(pv)==='d'){ snd = 'oo'; j = 'u'; note = 'pull 2 seconds' + md; cls += ' madd'; }
    else if (sk && YAA.includes(b) && pv && vowelOf(pv)==='k'){ snd = 'ee'; j = 'i'; note = 'pull 2 seconds' + md; cls += ' madd'; }
    else if (plain && 'اٱ'.includes(b) && i===0){ snd = '(a)'; j = ''; note = 'only said when you start here'; }
    else if (plain && !i && b==='ل'){ snd = 'l'; }
    else if (plain){ snd = '—'; j = ''; note = 'not read'; cls += ' silent'; }
    else {
      let con = 'اٱ'.includes(b) ? '' : /[ٕٔ]/.test(x.m) ? '’' : (SND[b] || b);
      if (b==='ة' && w.last && i===c.length-1) note = 'stopping: say it as h';
      if (sh){ note = (note ? note + ' · ' : '') + (i ? 'Shadd: say it 2 times' : 'Shadd: join it strongly to the word before'); if (i) con = con + con; if ('نم'.includes(b)) note += ', hum 3 seconds (Ghunna)'; }
      const vw = has(x,TFATH)?'an':has(x,TKASR)?'in':has(x,TDAMM)?'un':v==='f'?'a':v==='k'?'i':v==='d'?'u':'';
      if (has(x,DAGGER)) { snd = con + (vw||'a') + 'a'; note = (note?note+' · ':'') + 'standing Fatha: pull 2 seconds'; cls += ' madd'; }
      else snd = con + vw;
      if (has(x,MADDAH) && !has(x,DAGGER)) { note = (note?note+' · ':'') + 'Madd sign: pull longer, ask your teacher how long'; cls += ' madd'; }
      if (v==='s' && !vw){
        if (b==='ن' && nx && IKH.includes(nx.b)) note = 'Ikhfa: hide the n, hum through the nose 3 seconds';
        else if (b==='م' && nx && 'مب'.includes(nx.b)) note = 'Ghunna: hum 3 seconds';
        else if (QAL.includes(b)) note = (note?note+' · ':'') + 'Qalqalah: bounce it';
        else if ((WAAW.includes(b) || YAA.includes(b)) && pv && vowelOf(pv)==='f') note = 'Leen: say it softly';
        else if (!note) note = 'Sukoon: join it to the letter before';
      }
      if ((has(x,TFATH)||has(x,TKASR)||has(x,TDAMM)) && i===c.length-1 && nw && IKH.includes(nw.c[0].b)) note = (note?note+' · ':'') + 'Tanween then an Ikhfa letter: hide the n, hum 3 seconds';
      if (b==='ن' && v==='s' && i===c.length-1 && nw && IKH.includes(nw.c[0].b)) note = 'Ikhfa: hide the n, hum through the nose 3 seconds';
      if (b==='م' && v==='s' && i===c.length-1 && nw && 'مب'.includes(nw.c[0].b)) note = 'Ghunna: hum 3 seconds';
      if (b==='ر' && !sh) note = (note?note+' · ':'') + (v==='k' ? 'empty mouth' : v==='s' ? (pv && vowelOf(pv)==='k' ? 'empty mouth' : 'full mouth') : 'full mouth');
    }
    out.push({ar: x.b + x.m, snd, j: j===null ? snd : j, note, cls});
  });
  return out;
}
function sayHTML(it){
  return `<div class="qsay"><div class="qsh">How to say it</div>` + it.words.map((w, k) => {
    const parts = soundParts(w, it.words[k+1]);
    return `<div class="qsw"><div class="qsj">${esc(parts.map(p=>p.j).join(''))}</div><div class="qsp" dir="rtl">${parts.map(p=>`<span class="qsc ${p.cls}"><b class="ar">${esc(p.ar)}</b><i>${esc(p.snd)}</i>${p.note?`<small>${esc(p.note)}</small>`:''}</span>`).join('')}</div></div>`; }).join('') +
    `<p class="qsn">Bold box = full-mouth letter. Listen to Sheikh Alafasy and copy him; follow your teacher if anything is different.</p></div>`;
}

function pickRule(){
  const rs = RULES.filter(r => ITEMS[r.id].length);
  show(header('Read & check', 'Qaida Rules', true) + `
    <p class="intro">Pick a rule. You will see 8 words from Juz Amma. Read each one out loud first, then tap <b>Check</b> to hear it.</p>
    <div class="qgrid"><button class="qrule mix" data-r="mix"><b>Mix of all rules</b><small>8 words</small></button>
    ${rs.map(r=>`<button class="qrule" data-r="${r.id}"><b>${r.n}. ${esc(r.name)}</b><small>${ITEMS[r.id].length} words${r.extra?' · extra rule':''}</small></button>`).join('')}</div>`, qaidaHome);
  $$('.qrule').forEach(b => b.onclick = () => readCheck(b.dataset.r));
}
function pickItems(rule, keys){
  const pool = keys ? RULES.flatMap(r=>ITEMS[r.id]).filter(it=>keys.includes(it.key))
    : rule==='mix' ? RULES.filter(r=>!r.extra).flatMap(r=>shuffle(ITEMS[r.id]).slice(0,2)) : ITEMS[rule];
  const dueFirst = shuffle(pool).sort((x,y)=>(due(Q().w[y.key])?1:0)-(due(Q().w[x.key])?1:0));
  return dueFirst.slice(0, 8);
}
function readCheck(rule, keys){
  const list = pickItems(rule, keys); let i = 0, checked = false, right = 0;
  if (!list.length){ qaidaHome(); return; }
  const screen = () => {
    const it = list[i], r = R[it.rule], w0 = it.words[0], s = SUR[w0.s];
    show(header('Read & check', keys?'Words to practice':(rule==='mix'?'Mix':r.name), true) + `
      <div class="prog2">${list.map((_,k)=>`<i class="${k<i?'g':k===i?'c':''}"></i>`).join('')}</div>
      <div class="stage" style="text-align:center">
        <div class="qn">Rule ${r.n} · ${esc(r.name)}</div>
        <div class="qword ar">${wordHTML(it, checked)}</div>
        ${where(it)}
        <div class="qsrc">${esc(s.tr)} · ayah ${w0.a}</div>
        ${checked ? `<div class="qwhy">${esc(why(it))}</div>${sayHTML(it)}
          <div class="big-btns"><button class="btn soft" id="ag">▶ Hear again</button></div>
          <div class="big-btns"><button class="btn" id="ok">✓ I read it right</button><button class="btn soft" id="no">↺ Not yet</button></div>`
        : `<p class="qhint">Read it out loud first.</p><div class="big-btns"><button class="btn or" id="ck">▶ Check</button></div>`}
      </div>`, keys ? qaidaHome : pickRule);
    if (!checked) $('#ck').onclick = () => { checked = true; screen(); playItem(it); };
    else {
      $('#ag').onclick = () => playItem(it);
      const go = ok => { grade(Q().w, it.key, ok); if (ok){ right++; ding(); } else bonk(); track('qaida_word', {rule: r.n, ok}); next(); };
      $('#ok').onclick = () => go(true); $('#no').onclick = () => go(false);
    }
  };
  const next = () => { checked = false; if (++i < list.length) screen(); else { if (right===list.length) confetti();
    show(header('Read & check','Qaida Rules',true) + `<div class="stage" style="text-align:center"><h2>${right} of ${list.length} read right</h2>
      <p>${right===list.length?'Mashallah! Every word right.':'“Not yet” words are saved under Words to practice.'}</p>
      <div class="big-btns"><button class="btn" id="again">More words</button><button class="btn soft" id="hm">Done</button></div></div>`, qaidaHome);
    $('#again').onclick = () => readCheck(rule, keys); $('#hm').onclick = qaidaHome; } };
  screen();
}

/* 3. spot the rule: letters lit up, pick which rule */
function spotRule(){
  const kinds = ['full','raa','mfa','mka','mdh','tan','qal','ikhfa','shadd','ghun','taa','stop1'].filter(k=>ITEMS[k].length);
  const qs = shuffle(kinds).slice(0, 8).map(k => shuffle(ITEMS[k])[0]);
  let i = 0, score = 0;
  const screen = () => {
    const it = qs[i], opts = shuffle([it.rule, ...shuffle(kinds.filter(k=>k!==it.rule)).slice(0,2)]);
    show(header('Spot the rule', 'Qaida Rules', true) + `
      <div class="prog2">${qs.map((_,k)=>`<i class="${k<i?'g':k===i?'c':''}"></i>`).join('')}</div>
      <div class="stage" style="text-align:center">
        <div class="qword ar">${wordHTML(it, true)}</div>
        ${where(it)}
        <p class="qhint">Which rule do the coloured letters show?</p>
        <div class="qopts">${opts.map(k=>`<button class="btn soft qo" data-k="${k}">${R[k].n}. ${esc(R[k].name)}</button>`).join('')}</div>
        <div id="fb"></div>
      </div>`, qaidaHome);
    $$('.qo').forEach(b => b.onclick = () => {
      const ok = b.dataset.k === it.rule; if (ok){ score++; ding(); } else bonk();
      $$('.qo').forEach(x => { x.disabled = true; if (x.dataset.k===it.rule) x.classList.add('right'); else if (x===b) x.classList.add('wrong'); });
      $('#fb').innerHTML = `<p class="qwhy">${esc(why(it))}</p><div class="big-btns"><button class="btn soft" id="hr">▶ Hear it</button><button class="btn" id="nx">${i<qs.length-1?'Next ›':'Done'}</button></div>`;
      $('#hr').onclick = () => playItem(it);
      $('#nx').onclick = () => { if (++i < qs.length) screen(); else { if (score===qs.length) confetti();
        show(header('Spot the rule','Qaida Rules',true) + `<div class="stage" style="text-align:center"><h2>${score} of ${qs.length} right</h2>
          <div class="big-btns"><button class="btn" id="again">Play again</button><button class="btn soft" id="hm">Done</button></div></div>`, qaidaHome);
        $('#again').onclick = spotRule; $('#hm').onclick = qaidaHome; } };
    });
  };
  screen();
}

/* ---------- Qaida book (Noorani Qaida PDF the grown-up adds on this device) ---------- */
const QB = window.QBOOK || {LESSONS:[], PAGES:{}, EXAM_PAGE:22};
const idb = () => new Promise((ok, no) => { const r = indexedDB.open('qaida-book', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('pages'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const idbDo = (mode, fn) => idb().then(db => new Promise((ok, no) => { const t = db.transaction('pages', mode), st = t.objectStore('pages');
  const r = fn(st); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }));
const bookCount = () => idbDo('readonly', st => st.count()).catch(() => 0);
const pageImg = {};
function loadPage(n){
  if (pageImg[n]) return pageImg[n];
  return pageImg[n] = idbDo('readonly', st => st.get(n)).then(blob => new Promise((ok, no) => {
    if (!blob){ delete pageImg[n]; return no(new Error('missing page')); }
    const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = URL.createObjectURL(blob); }));
}
/* cut one row out of its page; grey = true makes a black-and-white copy for paper */
async function rowPic(row, grey){
  const [pg, x, y, w, h] = row, im = await loadPage(pg), c = document.createElement('canvas');
  c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, x, y, w, h, 0, 0, w, h);
  if (grey){ const d = g.getImageData(0,0,w,h), a = d.data;
    for (let i = 0; i < a.length; i += 4){ let v = .3*a[i] + .59*a[i+1] + .11*a[i+2]; v = v > 205 ? 255 : Math.max(0, v*0.45 - 20); a[i]=a[i+1]=a[i+2]=v; }
    g.putImageData(d,0,0); }
  return c.toDataURL('image/jpeg', .85);
}
/* take the page pictures out of the PDF: each page is one JPEG stream; match them by their exact size */
async function importBook(file){
  const u = new Uint8Array(await file.arrayBuffer()), found = [];
  const isStream = i => u[i]===115&&u[i+1]===116&&u[i+2]===114&&u[i+3]===101&&u[i+4]===97&&u[i+5]===109;
  for (let i = 0; i < u.length - 10; i++){
    if (u[i] !== 115 || !isStream(i) || u[i-1] === 100) continue;             // "stream", not "endstream"
    let s = i + 6; if (u[s] === 13) s++; if (u[s] === 10) s++;
    if (!(u[s]===0xFF && u[s+1]===0xD8 && u[s+2]===0xFF)) continue;
    let e = s; while (e < u.length - 9 && !(u[e]===101&&u[e+1]===110&&u[e+2]===100&&isStream(e+3))) e++;
    while (u[e-1]===10 || u[e-1]===13) e--;
    const pg = QB.PAGES[e - s]; if (pg) found.push([pg, u.slice(s, e)]);
    i = e;
  }
  if (found.length < 20) throw new Error('not this book');
  await idbDo('readwrite', st => { found.forEach(([pg, bytes]) => st.put(new Blob([bytes], {type:'image/jpeg'}), pg)); });
  Object.keys(pageImg).forEach(k => delete pageImg[k]);
  return found.length;
}
const QBk = () => { const q = Q(); return q.b || (q.b = {}); };
const rowKey = (L, i) => L.n + ':' + i;
const lessonPages = L => { const ps = L.rows.map(r=>r[0]); return Math.min(...ps) + (Math.max(...ps) > Math.min(...ps) ? '–' + Math.max(...ps) : ''); };
const ruleChips = L => L.rules.map(id => `<button class="chip qbr" data-r="${id}">Rule ${R[id].n} · ${esc(R[id].name)}</button>`).join('');
function showRuleTip(id){ const r = R[id], t = $('#qbtip'); if (!t) return;
  t.innerHTML = `<b>Rule ${r.n}. ${esc(r.name)}</b><br>${arWrap(r.a)}`; t.hidden = false; }

function bookSetup(after){
  show(header('Add the Qaida book', 'Qaida Rules', true) + `
    <div class="stage qcard" style="text-align:left">
      <p>The Qaida book is not inside the app. Add it once on this phone or tablet:</p>
      <ol><li>Save the <b>Noorani Qaida PDF</b> (EQuranSchool, 31 pages) to this device.</li>
      <li>Tap <b>Choose the PDF</b> and pick it.</li></ol>
      <p class="qhint">The pages stay on this device only. Nothing is uploaded.</p>
      <input type="file" id="qbf" accept="application/pdf,.pdf" hidden>
      <div class="big-btns"><button class="btn" id="qbpick">📄 Choose the PDF</button></div>
      <p id="qbmsg" class="qhint"></p>
    </div>`, qaidaHome);
  $('#qbpick').onclick = () => $('#qbf').click();
  $('#qbf').onchange = async e => { const f = e.target.files[0]; if (!f) return; $('#qbmsg').textContent = 'Reading the book…';
    try { const n = await importBook(f); track('qbook_added', {n}); $('#qbmsg').textContent = `${n} pages saved on this device.`; setTimeout(after || bookHome, 600); }
    catch (err){ $('#qbmsg').textContent = 'That PDF does not match the Noorani Qaida book this app was made for. Pick the EQuranSchool Noorani Qaida PDF.'; } };
}
async function bookHome(){
  if (!(await bookCount())) return bookSetup();
  const B = QBk(), ex = QB.EXAM_PAGE;
  const examRows = QB.LESSONS.flatMap(L => L.rows.map((r,i)=>[L,i]).filter(([L,i]) => L.rows[i][0] <= ex));
  const dueExam = examRows.filter(([L,i]) => due(B[rowKey(L,i)])).length;
  show(header('Qaida book', 'Qaida Rules', true) + `
    <p class="intro">Your child reads one line out loud. A grown-up listens and taps <b>Read right</b> or <b>Not yet</b>. Lines marked “Not yet” come back tomorrow, then after 3 days, then after a week.</p>
    <div class="prow"><b>First 11 lessons (book pages 2–${ex})<small>${dueExam} of ${examRows.length} lines to read today</small></b><div class="pbtns"><button class="btn" id="qbex">▶ Read 10 lines</button></div></div>
    <h3 class="psub">Lessons</h3>
    ${QB.LESSONS.map(L => { const n = L.rows.length, solid = L.rows.filter((r,i)=>(B[rowKey(L,i)]||{}).b>=2).length, miss = L.rows.filter((r,i)=>{const x=B[rowKey(L,i)]; return x && x.b===0 && x.miss;}).length;
      const onExam = L.rows.some(r=>r[0]<=ex);
      return `<div class="prow"><b>Lesson ${L.n}. ${esc(L.name)}<small>Book page${lessonPages(L).includes('–')?'s':''} ${lessonPages(L)} · ${n} lines · ${solid} solid${miss?` · ${miss} to fix`:''}${onExam?' · pages 2–22':''}</small></b>
        <div class="pbtns"><button class="btn" data-l="${L.n}">▶ Read</button>${miss?`<button class="btn soft" data-m="${L.n}">Fix ${miss}</button>`:''}<button class="btn p" data-pp="${L.n}">🖨️ Print</button></div></div>`; }).join('')}
    <p class="credits">Book pages: Noorani Qaida (EQuranSchool edition), added on this device. Page numbers are from this edition; a class book may number pages differently.</p>`, qaidaHome);
  const byN = n => QB.LESSONS.find(L => L.n === +n);
  $('#qbex').onclick = () => { const d = examRows.filter(([L,i]) => due(B[rowKey(L,i)])); bookRead('Book pages 2–'+ex, (d.length ? d : examRows).slice(0, 10)); };
  $$('[data-l]').forEach(b => b.onclick = () => { const L = byN(b.dataset.l), all = L.rows.map((r,i)=>[L,i]), d = all.filter(([L,i])=>due(B[rowKey(L,i)])); bookRead('Lesson '+L.n, (d.length?d:all)); });
  $$('[data-m]').forEach(b => b.onclick = () => { const L = byN(b.dataset.m); bookRead('Lesson '+L.n, L.rows.map((r,i)=>[L,i]).filter(([L,i])=>{const x=B[rowKey(L,i)]; return x && x.b===0 && x.miss;})); });
  $$('[data-pp]').forEach(b => b.onclick = () => printLesson(byN(b.dataset.pp)));
}
async function bookRead(title, list){
  let i = 0, right = 0; const again = [];
  const screen = async () => {
    if (i >= list.length){
      if (again.length){ list = again.splice(0); i = 0; return screen(); }
      show(header(title, 'Qaida book', true) + `<div class="stage qcard"><h2>All lines read ✓</h2><p>${right} read right the first time. Lines marked “Not yet” will come back tomorrow.</p><div class="big-btns"><button class="btn" id="qbh">Back to the book</button></div></div>`, bookHome);
      $('#qbh').onclick = bookHome; return;
    }
    const [L, k] = list[i], row = L.rows[k];
    show(header(title, 'Qaida book', true) + `
      <div class="prog2">${list.map((_,j)=>`<i class="${j<i?'g':j===i?'c':''}"></i>`).join('')}</div>
      <div class="stage qcard">
        <div class="qn">Lesson ${L.n} · ${esc(L.name)} · book page ${row[0]}</div>
        <div class="qbrow"><img id="qbimg" alt="Line from the Qaida book"></div>
        <p class="qhint"><b>Look for:</b> ${esc(L.look)}</p>
        ${L.rules.length?`<div class="qbrules">${ruleChips(L)}</div><div class="qbtip" id="qbtip" hidden></div>`:''}
        <p class="qhint">Read the line out loud. Grown-up, tap one:</p>
        <div class="big-btns"><button class="btn soft" id="qbno">↻ Not yet</button><button class="btn" id="qbok">✓ Read right</button></div>
      </div>`, bookHome);
    try { $('#qbimg').src = await rowPic(row, false); } catch (e){ return bookSetup(); }
    $$('.qbr').forEach(b => b.onclick = () => showRuleTip(b.dataset.r));
    const key = rowKey(L, k), first = !again.some(x => x === list[i]);
    $('#qbok').onclick = () => { grade(QBk(), key, true); if (first) right++; i++; screen(); };
    $('#qbno').onclick = () => { grade(QBk(), key, false); again.push(list[i]); i++; screen(); };
  };
  screen();
}
/* paper: 8 lines per sheet in black and white, a "look for" box, 3 tick boxes per line; grown-up check on its own page */
async function printLesson(L){
  if (!(await bookCount())) return bookSetup(() => printLesson(L));
  const pics = await Promise.all(L.rows.map(r => rowPic(r, true))), per = 8, sheets = Math.ceil(pics.length / per);
  const box = `<div class="prule"><b>Look for:</b> ${esc(L.look)}${L.rules.length?`<br><b>Rules:</b> ${L.rules.map(id=>`${R[id].n}. ${esc(R[id].name)}`).join(' · ')}`:''}</div>`;
  const full = `<div class="prule"><b>Look for:</b> ${esc(L.look)}${L.rules.map(id=>`<br><b>Rule ${R[id].n}. ${esc(R[id].name)}:</b> ${pArabic(R[id].a)}`).join('')}</div>`;
  let html = '';
  for (let s = 0; s < sheets; s++){
    html += `<div class="${s?'key':''}"><h1>Qaida book · Lesson ${L.n}: ${esc(L.name)}</h1>${NAME}<p class="psm">Book page${lessonPages(L).includes('–')?'s':''} ${lessonPages(L)} · sheet ${s+1} of ${sheets} · Read each line out loud 3 times. Tick a box each time.</p>${s?'':box}
      <table class="pt">${pics.slice(s*per, s*per+per).map((src,j)=>`<tr><td>${s*per+j+1}</td><td><img class="pbrow" src="${src}"></td><td class="tick">☐ ☐ ☐</td></tr>`).join('')}</table></div>`;
  }
  html += `<div class="key"><h1>Grown-up check · Lesson ${L.n}: ${esc(L.name)}</h1>${full}<p>Listen to each line. Tick <b>R</b> (right) or <b>A</b> (again). Read the Again lines tomorrow, then after 3 days, then after a week.</p>
    <div class="pkg">${L.rows.map((r,j)=>`<span><b>${j+1}</b> <small>p${r[0]}</small> R☐ A☐</span>`).join('')}</div></div>`;
  track('qbook_print', {n: L.n});
  printOut(html);
}

window.QAIDA = { clipName, bookHome, importBook, printLesson, RULES, ITEMS, WORDS, home: qaidaHome, printMenu, sheetRules, sheetQuiz, sheetObserve, sheetFind, find, clusters };
})();
