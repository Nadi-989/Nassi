/*
 * Engine: AI-writing sign detection and source-overlap (plagiarism) check.
 * Works in the browser (window.Engine) and in Node (module.exports).
 * Patterns adapted from Wikipedia:Signs of AI writing (CC BY-SA 4.0).
 */
(function (root) {
  'use strict';

  var CATEGORIES = {
    vocab:       { label: 'AI vocabulary',               color: '#f59e0b' },
    puffery:     { label: 'Puffed-up significance',      color: '#ef4444' },
    copula:      { label: 'Avoiding "is / has"',         color: '#8b5cf6' },
    parallelism: { label: 'Negative parallelism',        color: '#ec4899' },
    superficial: { label: 'Superficial analysis',        color: '#f97316' },
    vague:       { label: 'Vague connection / attribution', color: '#14b8a6' },
    summary:     { label: 'Summary / formula ending',    color: '#3b82f6' },
    filler:      { label: 'Filler phrase',               color: '#a16207' },
    stiff:       { label: 'Stiff wording',               color: '#64748b' },
    leftovers:   { label: 'Chatbot leftovers',           color: '#dc2626' },
    style:       { label: 'Formatting',                  color: '#0ea5e9' }
  };

  // Helper: keep the case of the first letter when replacing.
  function matchCase(src, repl) {
    if (!repl) return repl;
    if (src[0] && src[0] === src[0].toUpperCase() && src[0] !== src[0].toLowerCase()) {
      return repl[0].toUpperCase() + repl.slice(1);
    }
    return repl;
  }

  function w(words) {
    return new RegExp('\\b(?:' + words.join('|') + ')\\b', 'gi');
  }

  // fix: string (replacement), function(match) -> string, or null (no safe auto-fix).
  var RULES = [
    // --- AI vocabulary word lists come from words.js (added below).
    { cat: 'vocab', re: /(^|[.!?]\s+)(Additionally),\s*/gm,
      tip: '"Additionally," at the start of a sentence is a classic AI habit.',
      fix: function (m, p1) { return p1 + 'Also, '; } },

    // --- Puffery / significance
    { cat: 'puffery', re: /\b(?:stands|stood|serves|served) as an? (?:testament|reminder|symbol|beacon)\b/gi,
      tip: 'Inflated significance. State the fact, not its "importance".' },
    { cat: 'puffery', re: /\b(?:is|was) an? (?:testament|reminder) to\b/gi,
      tip: 'Inflated significance. State the fact, not its "importance".' },
    { cat: 'puffery', re: /\b(?:plays?|played|playing) an? (?:crucial|pivotal|vital|significant|key|important) role\b/gi,
      tip: 'Say what it actually did instead of "played a key role".' },
    { cat: 'puffery', re: /\b(?:has|have) (?:shaped|sparked|fueled|prompted) (?:broader )?(?:conversations?|discussions?|debates?)\b/gi,
      tip: '"Shaped discussions about..." is an AI formula. Who discussed it, where?' },
    { cat: 'puffery', re: /\bmaintains? an? (?:active|strong) (?:digital|social media|online) presence\b/gi,
      tip: 'AI cliché. Usually delete.' },

    // --- Avoiding plain is/has
    { cat: 'copula', re: /\b(serves|served|serve|serving|stands|stood|stand|functions|functioned|function|operates|operated|operate) as (an?|the)\b/gi,
      tip: 'Use plain "is / are / was".',
      fix: function (m, verb, art) {
        var v = verb.toLowerCase();
        var word = /ed$|stood$/.test(v) ? 'was' : /ing$/.test(v) ? 'being' : /s$/.test(v) ? 'is' : 'are';
        return matchCase(m, word + ' ' + art);
      } },
    { cat: 'copula', re: /\bboasts?\b/gi,
      tip: '"Boasts" meaning "has" is a promotional AI word.',
      fix: function (m) { return matchCase(m, /s$/i.test(m) ? 'has' : 'have'); } },
    { cat: 'copula', re: /\brefers to\b/gi,
      tip: 'In a first sentence, "X refers to..." often should be "X is...".' },

    // --- Negative parallelism
    { cat: 'parallelism', re: /\bnot (?:only|just|merely|simply)\b[^.!?]{1,120}?\bbut(?: also)?\b/gi,
      tip: '"Not only... but also..." is a heavily overused AI structure. Make two plain statements.' },
    { cat: 'parallelism', re: /\bnot (?:just|merely|simply)\s+[^.!?,;—–]{1,80}?\s*(?:[,;]|—|–|\s-\s)\s*(?:it'?s|it is|they'?re|they are|but)\b/gi,
      tip: '"Not just X — it\'s Y" is a stereotypical AI construction. Make one plain statement.' },
    { cat: 'parallelism', re: /\b(?:it'?s|it is|this is|that'?s|they'?re|they are) not\s+[^.!?,;—–]{1,60}?\s*(?:[,;]|—|–|\s-\s)\s*(?:it'?s|it is|they'?re|they are)\b/gi,
      tip: '"It\'s not X, it\'s Y" is a stereotypical AI construction.' },
    { cat: 'parallelism', re: /\brather than (?:simply|merely|just)\b/gi,
      tip: '"Rather than simply..." is a common AI contrast. State the point directly.' },

    // --- Superficial -ing analysis
    { cat: 'superficial', re: /,\s+(?:highlighting|underscoring|emphasizing|emphasising|reflecting|symbolizing|symbolising|showcasing|ensuring|fostering|contributing to|cementing|solidifying|marking)\b[^.!?]*/gi,
      tip: 'Superficial "-ing" analysis tacked onto a sentence. Delete it unless a source says it.' },

    // --- Vague connection / weasel words
    { cat: 'vague', re: /\b(?:(?:closely|widely|particularly) )?(?:associated with|connected (?:with|to)|in connection with)\b/gi,
      tip: 'Vague link. Say the real relationship (worked at, founded, taught...).' },
    { cat: 'vague', re: /\b(?:experts|observers|critics|scholars|analysts|researchers|some) (?:argue|note|say|suggest|believe|have noted|have argued)\b/gi,
      tip: 'Weasel attribution. Name who said it and cite them, or remove it.' },
    { cat: 'vague', re: /\b(?:industry reports|several sources|many sources|various sources)\b/gi,
      tip: 'Vague source. Name and cite it.' },
    { cat: 'vague', re: /\b(?:based on (?:the )?available information|while (?:specific )?details are (?:limited|scarce)|not widely (?:documented|available|disclosed))\b/gi,
      tip: 'Hedging disclaimer typical of chatbots. Remove it.' },

    // --- Summary / formula endings
    { cat: 'summary', re: /(^|[.!?]\s+|\n)(In summary|In conclusion|Overall|To sum up|Ultimately|In essence),\s*([a-z])?/gm,
      tip: 'Summary sentence opener. Usually remove it (and often the whole sentence).',
      display: /^(?:[.!?]\s+|\n)?(?:In summary|In conclusion|Overall|To sum up|Ultimately|In essence),\s*/,
      fix: function (m, p1, phrase, next) { return p1 + (next ? next.toUpperCase() : ''); } },
    { cat: 'summary', re: /\bDespite (?:its|their|these|this)\b[^.!?]{0,80}\bfaces? (?:several |numerous |many )?challenges\b/gi,
      tip: '"Despite..., it faces challenges" is a rigid AI formula.' },
    { cat: 'summary', re: /\b(?:future (?:outlook|prospects)|challenges and legacy)\b/gi,
      tip: 'Formula section typical of AI articles.' },

    // --- Stiff wording (safe auto-fix)
    { cat: 'stiff', re: /\butiliz(e|es|ed|ing)\b/gi, tip: 'Use "use".',
      fix: function (m, s) { return matchCase(m, { e: 'use', es: 'uses', ed: 'used', ing: 'using' }[s.toLowerCase()]); } },
    { cat: 'stiff', re: /\butilis(e|es|ed|ing)\b/gi, tip: 'Use "use".',
      fix: function (m, s) { return matchCase(m, { e: 'use', es: 'uses', ed: 'used', ing: 'using' }[s.toLowerCase()]); } },
    { cat: 'stiff', re: /\butilization\b/gi, tip: 'Use "use".', fix: function (m) { return matchCase(m, 'use'); } },
    { cat: 'stiff', re: /\bauthored\b/gi, tip: 'Use "wrote".', fix: function (m) { return matchCase(m, 'wrote'); } },
    { cat: 'stiff', re: /\brelocated\b/gi, tip: 'Use "moved".', fix: function (m) { return matchCase(m, 'moved'); } },
    { cat: 'stiff', re: /\bpassed away\b/gi, tip: 'Use "died".', fix: function (m) { return matchCase(m, 'died'); } },
    { cat: 'stiff', re: /\bin order to\b/gi, tip: 'Use "to".', fix: function (m) { return matchCase(m, 'to'); } },
    { cat: 'stiff', re: /\b(?:commenced)\b/gi, tip: 'Use "began".', fix: function (m) { return matchCase(m, 'began'); } },

    // --- Chatbot leftovers (auto-remove whole phrase)
    { cat: 'leftovers', re: /(?:^|\s)(?:Certainly!|Of course!|Absolutely!|Great question!|You're absolutely right!?)\s*/gim,
      tip: 'Chatbot reply leftover. Remove.', fix: ' ' },
    { cat: 'leftovers', re: /[^.!?\n]*\b(?:I hope this helps|let me know if|feel free to|is there anything else|would you like me to|here is an? (?:revised|rewritten|polished|improved)|as an AI(?: language model)?|as of my last (?:knowledge|training) update)\b[^.!?\n]*[.!?]?/gi,
      tip: 'Chatbot sentence pasted by mistake. Remove.', fix: '' },
    { cat: 'leftovers', re: /\[(?:insert|your|name|date|source|author|company|year)[^\]]*\]|\b20\d\d-(?:XX|xx)-(?:XX|xx)\b/g,
      tip: 'Placeholder left unfilled.' },
    { cat: 'leftovers', re: /[?&](?:utm_source=(?:chatgpt\.com|openai|copilot\.com)|referrer=grok\.com)[^\s)\]]*/gi,
      tip: 'Chatbot tracking parameter in a link. Remove.', fix: '' },
    { cat: 'leftovers', re: /:?contentReference\[oaicite:\d+\](?:\{index=\d+\})?|oaicite:\d+/g,
      tip: 'ChatGPT citation artifact. Remove.', fix: '' },

    // --- Formatting
    { cat: 'style', re: /\*\*([^*\n]+)\*\*/g, tip: 'Markdown bold in prose.', fix: function (m, inner) { return inner; } },
    { cat: 'style', re: /^#{1,6}\s+/gm, tip: 'Markdown heading symbol.', fix: '' },
    { cat: 'style', re: /^\s*-{3,}\s*$/gm, tip: 'Markdown divider.', fix: '' },
    { cat: 'style', re: /\s+—\s+|—/g, tip: 'Em dash. AI text overuses it; a comma, colon or parentheses usually works.', fix: ', ' },
    { cat: 'style', re: /[“”]/g, tip: 'Curly quote.', fix: '"' },
    { cat: 'style', re: /[‘’]/g, tip: 'Curly apostrophe.', fix: "'" },
    { cat: 'style', re: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\uFE0F?/gu, tip: 'Emoji in formal text.', fix: '' }
  ];

  // ---------------- Word lists (words.js) ----------------
  var W = (typeof module !== 'undefined' && module.exports) ? require('./words.js') : (root.NASSI_WORDS || {});
  var GROUP_CAT = { vocab: 'vocab', puffery: 'puffery', filler: 'filler', stiff: 'stiff' };
  var GROUP_TIP = {
    vocab: 'Word overused by AI chatbots. Use a plain word, or say the specific fact instead.',
    puffery: 'Promotional / inflated phrase. Replace it with a specific, checkable fact.',
    filler: 'Filler phrase that adds nothing. Usually delete it.',
    stiff: 'Stiff, wordy phrasing. The plain version is clearer.'
  };
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['’]").replace(/\s+/g, '\\s+'); }
  var SAFE = {};
  (W.safeAutoFix || []).forEach(function (k) { SAFE[k.toLowerCase()] = true; });
  Object.keys(GROUP_CAT).forEach(function (g) {
    var dict = W[g] || {};
    var keys = Object.keys(dict).sort(function (a, b) { return b.length - a.length; });
    if (!keys.length) return;
    var safeKeys = keys.filter(function (k) { return SAFE[k.toLowerCase()]; });
    var restKeys = keys.filter(function (k) { return !SAFE[k.toLowerCase()]; });
    function mk(list) { return new RegExp('(?<![\\w-])(?:' + list.map(escRe).join('|') + ')(?![\\w-])', 'gi'); }
    if (safeKeys.length) {
      RULES.push({ cat: GROUP_CAT[g], re: mk(safeKeys), tip: GROUP_TIP[g], group: g,
        fix: function (m) {
          var alt = (dict[m.toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ')] || [''])[0];
          return alt ? matchCase(m, alt) : '';
        } });
    }
    if (restKeys.length) RULES.push({ cat: GROUP_CAT[g], re: mk(restKeys), tip: GROUP_TIP[g], group: g });
  });

  // ---------------- Replacement suggestions (for the "choose a word" grid) ----------------
  // Keys are lowercase matched text. "" means "delete it".
  var LEXICON = {
    'delve': ['look into', 'examine', 'explore', 'study'],
    'delves': ['looks into', 'examines', 'explores', 'studies'],
    'delved': ['looked into', 'examined', 'explored', 'studied'],
    'delving': ['looking into', 'examining', 'exploring', 'studying'],
    'tapestry': ['mix', 'range', 'variety', 'combination'],
    'testament': ['sign', 'proof', 'evidence', 'example'],
    'pivotal': ['important', 'central', 'main', 'decisive'],
    'crucial': ['important', 'necessary', 'essential', 'main'],
    'vibrant': ['lively', 'busy', 'active', 'colourful', ''],
    'intricate': ['complex', 'detailed', 'complicated'],
    'intricacy': ['complexity', 'detail'],
    'intricacies': ['details', 'complexities'],
    'interplay': ['interaction', 'relationship', 'link'],
    'meticulous': ['careful', 'thorough', 'detailed'],
    'meticulously': ['carefully', 'thoroughly', 'in detail'],
    'garner': ['get', 'win', 'attract', 'receive'],
    'garners': ['gets', 'wins', 'attracts', 'receives'],
    'garnered': ['got', 'won', 'attracted', 'received'],
    'garnering': ['getting', 'winning', 'attracting', 'receiving'],
    'bolster': ['support', 'strengthen', 'boost'],
    'bolsters': ['supports', 'strengthens', 'boosts'],
    'bolstered': ['supported', 'strengthened', 'boosted'],
    'bolstering': ['supporting', 'strengthening', 'boosting'],
    'underscore': ['show', 'stress', 'confirm'],
    'underscores': ['shows', 'stresses', 'confirms'],
    'underscored': ['showed', 'stressed', 'confirmed'],
    'underscoring': ['showing', 'stressing', 'confirming'],
    'showcase': ['show', 'display', 'present'],
    'showcases': ['shows', 'displays', 'presents'],
    'showcased': ['showed', 'displayed', 'presented'],
    'showcasing': ['showing', 'displaying', 'presenting'],
    'foster': ['encourage', 'support', 'build'],
    'fosters': ['encourages', 'supports', 'builds'],
    'fostered': ['encouraged', 'supported', 'built'],
    'fostering': ['encouraging', 'supporting', 'building'],
    'enhance': ['improve', 'increase', 'strengthen'],
    'enhances': ['improves', 'increases', 'strengthens'],
    'enhanced': ['improved', 'increased', 'better'],
    'enhancing': ['improving', 'increasing', 'strengthening'],
    'robust': ['strong', 'solid', 'reliable'],
    'multifaceted': ['complex', 'varied', 'many-sided'],
    'leverage': ['use', 'make use of'],
    'leverages': ['uses', 'makes use of'],
    'leveraged': ['used', 'made use of'],
    'leveraging': ['using', 'making use of'],
    'seamless': ['smooth', 'easy', ''],
    'seamlessly': ['smoothly', 'easily', ''],
    'realm': ['field', 'area', 'world'],
    'nestled': ['located', 'set', 'lying', ''],
    'groundbreaking': ['new', 'original', 'first', ''],
    'renowned': ['famous', 'well-known', 'known'],
    'profound': ['deep', 'strong', 'major', 'serious'],
    'enduring': ['lasting', 'long-lasting', 'continuing'],
    'invaluable': ['very useful', 'essential', 'important'],
    'commendable': ['good', 'praiseworthy', 'admirable'],
    'notably': ['especially', 'in particular', ''],
    'moreover': ['also', 'and', 'besides', ''],
    'furthermore': ['also', 'and', 'besides', ''],
    'boasts': ['has', 'includes', 'contains'],
    'boast': ['have', 'include', 'contain'],
    'align with': ['match', 'agree with', 'fit'],
    'aligns with': ['matches', 'agrees with', 'fits'],
    'aligned with': ['matched', 'agreed with', 'fitted'],
    'deep dive': ['close look', 'detailed study', 'study'],
    'valuable insights': ['useful information', 'useful findings', 'new information'],
    'valuable insight': ['useful information', 'a useful finding'],
    'resonates with': ['appeals to', 'matters to', 'connects with'],
    'resonate with': ['appeal to', 'matter to', 'connect with'],
    'resonated with': ['appealed to', 'mattered to', 'connected with'],
    'landscape of': ['field of', 'world of', 'state of'],
    'tapestry of': ['mix of', 'range of', 'variety of'],
    'realm of': ['field of', 'area of', 'world of'],
    'refers to': ['is', 'means', 'describes'],
    'associated with': ['part of', 'linked to', 'worked with', 'member of'],
    'connected with': ['part of', 'linked to', 'worked with'],
    'connected to': ['part of', 'linked to', 'worked with'],
    'in connection with': ['for', 'during', 'as part of'],
    'in the heart of': ['in', 'in central', 'in the centre of'],
    'rich heritage': ['heritage', 'long history'],
    'rich history': ['history', 'long history'],
    'rich cultural heritage': ['cultural heritage', 'culture'],
    'deeply rooted': ['old', 'long-standing', 'traditional'],
    'focal point': ['centre', 'main point', 'focus'],
    'diverse array': ['range', 'variety', 'many kinds'],
    'commitment to': ['work on', 'support for', 'focus on'],
    'setting the stage for': ['leading to', 'preparing for', 'before'],
    'key turning point': ['turning point', 'change'],
    'evolving landscape': ['changing situation', 'changing field'],
    'indelible mark': ['lasting effect', 'strong influence'],
    'endeavor': ['try', 'effort', 'attempt'],
    'endeavour': ['try', 'effort', 'attempt'],
    'endeavors': ['tries', 'efforts', 'attempts'],
    'endeavours': ['tries', 'efforts', 'attempts'],
    'endeavored': ['tried'],
    'endeavoured': ['tried']
  };

  Object.keys(GROUP_CAT).forEach(function (g) {
    var dict = W[g] || {};
    Object.keys(dict).forEach(function (k) { LEXICON[k.toLowerCase()] = dict[k]; });
  });

  // Patterns that cover whole phrases: suggest by regex on the matched text.
  var PHRASE_SUGGEST = [
    { re: /^(?:plays?|played|playing) an? \w+ role$/i, alts: ['matters', 'is important', 'helps', ''] },
    { re: /^(?:stands|serves) as an? (?:testament|reminder|symbol|beacon)$/i, alts: ['clearly shows', 'is a sign of', 'is an example of'] },
    { re: /^(?:stood|served) as an? (?:testament|reminder|symbol|beacon)$/i, alts: ['clearly showed', 'was a sign of', 'was an example of'] },
    { re: /^is an? (?:testament|reminder) to$/i, alts: ['clearly shows', 'is clear evidence of', 'is a sign of'] },
    { re: /^was an? (?:testament|reminder) to$/i, alts: ['clearly showed', 'was clear evidence of', 'was a sign of'] },
    { re: /^(?:experts|observers|critics|scholars|analysts|researchers|some) /i, alts: ['[Name] argues', '[Name] notes', ''] },
    { re: /^(?:in summary|in conclusion|overall|to sum up|ultimately|in essence),?\s*$/i, alts: [''] },
    { re: /^,\s+(?:highlighting|underscoring|emphasi[sz]ing|reflecting|symboli[sz]ing|showcasing|ensuring|fostering|contributing to|cementing|solidifying|marking)/i, alts: [''] },
    { re: /^additionally,?\s*$/i, alts: ['Also, ', 'In addition, ', ''] },
    { re: /^(serves|stands|functions|operates) as (an?|the)$/i, alts: function (m) { return ['is ' + m[2]]; } },
    { re: /^(serve|stand|function|operate) as (an?|the)$/i, alts: function (m) { return ['are ' + m[2], 'is ' + m[2]]; } },
    { re: /^(served|stood|functioned|operated) as (an?|the)$/i, alts: function (m) { return ['was ' + m[2]]; } }
  ];

  /** Suggestions for a matched span. Returns array of strings ("" = delete). */
  function suggest(matchText) {
    var key = matchText.trim().toLowerCase().replace(/[“”]/g, '"').replace(/’/g, "'").replace(/\s+/g, ' ');
    var list = null;
    if (LEXICON[key]) list = LEXICON[key].slice();
    else {
      for (var i = 0; i < PHRASE_SUGGEST.length; i++) {
        var m = key.match(PHRASE_SUGGEST[i].re);
        if (m) { list = typeof PHRASE_SUGGEST[i].alts === 'function' ? PHRASE_SUGGEST[i].alts(m) : PHRASE_SUGGEST[i].alts.slice(); break; }
      }
    }
    if (!list) {
      // Try the auto-fix rule as one suggestion.
      for (var r = 0; r < RULES.length; r++) {
        var rule = RULES[r];
        if (rule.fix === undefined || rule.fix === null) continue;
        var re = new RegExp('^(?:' + rule.re.source + ')$', rule.re.flags.replace('g', ''));
        if (re.test(matchText)) {
          var out = matchText.replace(re, function () {
            var args = Array.prototype.slice.call(arguments);
            var cut = typeof args[args.length - 1] === 'object' ? 3 : 2;
            args = args.slice(0, args.length - cut);
            return typeof rule.fix === 'function' ? rule.fix.apply(null, args) : rule.fix;
          });
          list = [out.trim()];
          break;
        }
      }
    }
    list = list || [];
    // Keep capitalisation of the original.
    list = list.map(function (s) { return s ? matchCase(matchText.trim(), s) : s; });
    if (list.indexOf('') === -1) list.push('');
    return list.filter(function (v, i, a) { return a.indexOf(v) === i; });
  }

  // ---------------- Word diff (original vs edited) ----------------

  function diffTokens(text) {
    return text.match(/[A-Za-z0-9\u00C0-\u024F\u0600-\u06FF'’-]+|\s+|[^\sA-Za-z0-9\u00C0-\u024F\u0600-\u06FF]/g) || [];
  }
  function isWord(t) { return /[A-Za-z0-9\u00C0-\u024F\u0600-\u06FF]/.test(t); }

  /**
   * Word-level diff. Returns { ops:[{type:'eq'|'del'|'ins', text}], removed, added, changes:[{from,to}] }
   */
  // LCS on two arrays of strings -> [{type, text}]. Falls back to one replace block if too big.
  function lcsOps(a2, b2, ka, kb) {
    ka = ka || a2; kb = kb || b2;
    var n = a2.length, m = b2.length, mid = [];
    if (n * m > 9e6) {
      if (n) mid.push({ type: 'del', text: a2.join('') });
      if (m) mid.push({ type: 'ins', text: b2.join('') });
      return mid;
    }
    var W = m + 1, dp = new Uint32Array((n + 1) * W);
    for (var i = n - 1; i >= 0; i--) {
      for (var j = m - 1; j >= 0; j--) {
        dp[i * W + j] = ka[i] === kb[j] ? dp[(i + 1) * W + j + 1] + 1
          : Math.max(dp[(i + 1) * W + j], dp[i * W + j + 1]);
      }
    }
    var x = 0, y = 0;
    while (x < n && y < m) {
      if (ka[x] === kb[y]) {
        if (a2[x] === b2[y]) mid.push({ type: 'eq', text: a2[x] });
        else mid.push({ type: 'pair', a: a2[x], b: b2[y] });
        x++; y++;
      }
      else if (dp[(x + 1) * W + y] >= dp[x * W + y + 1]) { mid.push({ type: 'del', text: a2[x++] }); }
      else { mid.push({ type: 'ins', text: b2[y++] }); }
    }
    while (x < n) mid.push({ type: 'del', text: a2[x++] });
    while (y < m) mid.push({ type: 'ins', text: b2[y++] });
    return mid;
  }

  // Word-level ops between two strings (with common prefix/suffix trimmed).
  function tokenOps(a, b) {
    var A = diffTokens(a), B = diffTokens(b);
    var pre = 0;
    while (pre < A.length && pre < B.length && A[pre] === B[pre]) pre++;
    var suf = 0;
    while (suf < A.length - pre && suf < B.length - pre && A[A.length - 1 - suf] === B[B.length - 1 - suf]) suf++;
    var out = [];
    if (pre) out.push({ type: 'eq', text: A.slice(0, pre).join('') });
    out = out.concat(lcsOps(A.slice(pre, A.length - suf), B.slice(pre, B.length - suf)));
    if (suf) out.push({ type: 'eq', text: A.slice(A.length - suf).join('') });
    return out;
  }

  function sentences(text) {
    // Each sentence keeps its trailing spaces; sentences are compared without them.
    return text.match(/\s+$|^\s+|[^.!?\n]*(?:[.!?]+["')\]]*|\n|$)\s*/g).filter(function (x) { return x.length; });
  }

  /**
   * Word-level diff. Long texts are first aligned sentence by sentence, then each changed
   * stretch is compared word by word, so it stays fast and precise on long documents.
   * Returns { ops:[{type:'eq'|'del'|'ins', text}], removed, added, changes:[{from,to}] }
   */
  function diff(a, b) {
    var raw = [];
    var SA = sentences(a), SB = sentences(b);
    var trim = function (x) { return x.trim(); };
    var sOps = lcsOps(SA, SB, SA.map(trim), SB.map(trim));
    var bufA = [], bufB = [];
    function flushPair() {
      // Pair changed sentences in order; compare each pair word by word.
      var k = Math.max(bufA.length, bufB.length);
      var ja = bufA.join(''), jb = bufB.join('');
      var size = diffTokens(ja).length * diffTokens(jb).length;
      if (bufA.length !== bufB.length && size <= 4e6) {
        // Sentences were added or removed: compare the whole stretch word by word.
        raw = raw.concat(tokenOps(ja, jb));
      } else {
        for (var i = 0; i < k; i++) raw = raw.concat(tokenOps(bufA[i] || '', bufB[i] || ''));
      }
      bufA = []; bufB = [];
    }
    sOps.forEach(function (o) {
      if (o.type === 'eq') { flushPair(); raw.push(o); }
      else if (o.type === 'pair') { flushPair(); raw = raw.concat(tokenOps(o.a, o.b)); }
      else if (o.type === 'del') bufA.push(o.text);
      else bufB.push(o.text);
    });
    flushPair();
    // Merge neighbours of the same type; absorb lone whitespace between changes.
    var ops = [];
    raw.forEach(function (o) {
      var last = ops[ops.length - 1];
      if (last && last.type === o.type) last.text += o.text;
      else ops.push({ type: o.type, text: o.text });
    });
    var merged = [];
    for (var k = 0; k < ops.length; k++) {
      var o = ops[k];
      if (o.type === 'eq' && /^\s+$/.test(o.text) && k > 0 && k < ops.length - 1 &&
          ops[k - 1].type !== 'eq' && ops[k + 1].type !== 'eq') {
        // whitespace sandwiched between edits: count it as part of both sides
        merged.push({ type: 'del', text: o.text }); merged.push({ type: 'ins', text: o.text });
      } else merged.push(o);
    }
    ops = [];
    merged.forEach(function (o) {
      var last = ops[ops.length - 1];
      if (last && last.type === o.type) last.text += o.text;
      else ops.push({ type: o.type, text: o.text });
    });
    // Slide pure insertions/deletions right past leading punctuation/spaces they share with the
    // following text, so "here| . New sentence|. Three" reads "here. |New sentence. |Three".
    for (var z = 1; z < ops.length - 1; z++) {
      var cur = ops[z], prev = ops[z - 1], next = ops[z + 1];
      if (cur.type === 'eq' || prev.type !== 'eq' || next.type !== 'eq') continue;
      while (cur.text && next.text && cur.text[0] === next.text[0] && /[^A-Za-z0-9\u00C0-\u024F\u0600-\u06FF]/.test(cur.text[0])) {
        prev.text += cur.text[0];
        cur.text = cur.text.slice(1) + cur.text[0];
        next.text = next.text.slice(1);
      }
    }
    ops = ops.filter(function (o) { return o.text.length; });
    // Reorder runs of del/ins so each change shows del then ins.
    var final = [], bufD = '', bufI = '';
    function flush() {
      if (bufD) final.push({ type: 'del', text: bufD });
      if (bufI) final.push({ type: 'ins', text: bufI });
      bufD = bufI = '';
    }
    ops.forEach(function (o) {
      if (o.type === 'del') bufD += o.text;
      else if (o.type === 'ins') bufI += o.text;
      else { flush(); final.push(o); }
    });
    flush();

    var removed = 0, added = 0, changes = [];
    for (var q = 0; q < final.length; q++) {
      var op = final[q];
      if (op.type === 'del') {
        removed += diffTokens(op.text).filter(isWord).length;
        var to = (final[q + 1] && final[q + 1].type === 'ins') ? final[q + 1].text : '';
        changes.push({ from: op.text.trim(), to: to.trim() });
      } else if (op.type === 'ins') {
        added += diffTokens(op.text).filter(isWord).length;
        if (!(final[q - 1] && final[q - 1].type === 'del')) changes.push({ from: '', to: op.text.trim() });
      }
    }
    changes = changes.filter(function (c) { return c.from || c.to; });
    return { ops: final, removed: removed, added: added, changes: changes };
  }

  /** Replace one analyzed match with a value ("" deletes it), keeping spacing and capitals tidy. */
  function applyAt(text, m, value) {
    var before = text.slice(0, m.start), after = text.slice(m.end);
    var lead = (m.text.match(/^\s*/) || [''])[0], trail = (m.text.match(/\s*$/) || [''])[0];
    if (value !== '') {
      var v = value;
      var sentenceStart = /(^|[.!?]\s*|\n\s*)$/.test(before + lead);
      if (sentenceStart) v = v.charAt(0).toUpperCase() + v.slice(1);
      return before + lead + v + trail + after;
    }
    before = before.replace(/[ \t]+$/, '');
    after = after.replace(/^[ \t]+/, '');
    var atStart = /(^|[.!?]["')\]]*|\n)$/.test(before);
    if (atStart) after = after.replace(/^,\s*/, '').replace(/^[a-z]/, function (c) { return c.toUpperCase(); });
    var join = (before && after && !/^[.,;:!?)\]]/.test(after) && !/[\n(\[]$/.test(before)) ? ' ' : '';
    return (before + join + after).replace(/ ,/g, ',').replace(/,\s*([.!?])/g, '$1');
  }

  // Meaning-safe clean-up rules:
  //  - words are swapped only for their closest plain equivalent (the first alternative);
  //  - only text that carries no information is removed (filler, chatbot leftovers, summary openers, formatting);
  //  - anything that carries a claim or needs the writer (-ing analysis tails, vague attributions,
  //    "not just X, it's Y", "despite... faces challenges") is left highlighted for review.
  var REMOVABLE = { filler: 1, leftovers: 1, style: 1 };
  var NEVER_AUTO = { vague: 1, parallelism: 1, superficial: 1 };

  /**
   * One-click, meaning-preserving clean-up. Returns { text, changes, remaining }
   */
  function cleanAll(text) {
    var changes = 0;
    for (var pass = 0; pass < 4; pass++) {
      var fixed = autoFix(text); changes += fixed.changes; text = fixed.text;
      var ms = analyze(text), did = 0;
      for (var i = ms.length - 1; i >= 0; i--) {
        var m = ms[i];
        if (NEVER_AUTO[m.cat]) continue;
        if (m.cat === 'summary' && !/^(?:in summary|in conclusion|overall|to sum up|ultimately|in essence),?\s*$/i.test(m.text.trim())) continue;
        var all = suggest(m.text).filter(function (o) { return !/\[/.test(o); });
        var real = all.filter(function (o) { return o; });
        var pick;
        if (all[0] === '') {
          // Removal is listed as the best option: allow it only where nothing of substance is lost.
          if (REMOVABLE[m.cat] || m.cat === 'summary' || m.cat === 'puffery') pick = '';
          else continue;
        } else if (real.length) pick = real[0];
        else if (REMOVABLE[m.cat]) pick = '';
        else continue;
        text = applyAt(text, m, pick); did++;
      }
      changes += did;
      if (!did) break;
    }
    text = autoFix(text).text;
    return { text: text, changes: changes, remaining: analyze(text).length };
  }

  function wordCount(text) { return _wordCount(text); }
  function _wordCount(text) {
    var m = text.match(/[A-Za-z0-9\u00C0-\u024F'’-]+/g);
    return m ? m.length : 0;
  }

  /**
   * Find all AI-writing signs. Returns non-overlapping matches sorted by start.
   * Each: { start, end, text, cat, tip, fixable, ruleIndex }
   */
  function analyze(text) {
    var found = [];
    RULES.forEach(function (rule, idx) {
      rule.re.lastIndex = 0;
      var m;
      while ((m = rule.re.exec(text)) !== null) {
        if (m[0].length === 0) { rule.re.lastIndex++; continue; }
        var start = m.index, str = m[0];
        // Trim leading whitespace / sentence boundary from the highlighted span.
        var lead = str.match(/^(?:[.!?]?\s+|\n)/);
        if (lead && rule.cat !== 'style') { start += lead[0].length; str = str.slice(lead[0].length); }
        if (rule.display) { var dm = str.match(rule.display); if (dm) str = dm[0]; }
        if (!str.trim()) continue;
        found.push({ start: start, end: start + str.length, text: str, cat: rule.cat,
          tip: rule.tip, fixable: rule.fix !== undefined && rule.fix !== null, ruleIndex: idx });
      }
    });
    found.sort(function (a, b) { return a.start - b.start || (b.end - b.start) - (a.end - a.start); });
    var out = [], lastEnd = -1;
    found.forEach(function (f) { if (f.start >= lastEnd) { out.push(f); lastEnd = f.end; } });
    return out;
  }

  /** Apply all safe automatic fixes. Returns { text, changes } */
  function autoFix(text) {
    var changes = 0;
    RULES.forEach(function (rule) {
      if (rule.fix === undefined || rule.fix === null) return;
      rule.re.lastIndex = 0;
      text = text.replace(rule.re, function () {
        changes++;
        var args = Array.prototype.slice.call(arguments);
        // strip offset & full string (and named groups object if present)
        var cut = typeof args[args.length - 1] === 'object' ? 3 : 2;
        args = args.slice(0, args.length - cut);
        return typeof rule.fix === 'function' ? rule.fix.apply(null, args) : rule.fix;
      });
    });
    // Tidy spacing left by removals.
    text = text
      .replace(/ +,/g, ',')
      .replace(/,\s*,/g, ',')
      .replace(/,\s*([.!?])/g, '$1')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/ +([.!?;:])/g, '$1')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/^[ \t]+|[ \t]+$/gm, '')
      .replace(/(^|[.!?]\s+|\n)([a-z])/g, function (m, p1, c) { return p1 + c.toUpperCase(); })
      .trim();
    return { text: text, changes: changes };
  }

  function summarize(matches, text) {
    var counts = {};
    Object.keys(CATEGORIES).forEach(function (k) { counts[k] = 0; });
    matches.forEach(function (m) { counts[m.cat]++; });
    var words = wordCount(text);
    var per100 = words ? (matches.length / words) * 100 : 0;
    var level = per100 < 1.5 ? 'low' : per100 < 4 ? 'medium' : 'high';
    return { counts: counts, total: matches.length, words: words, per100: per100, level: level,
      fixable: matches.filter(function (m) { return m.fixable; }).length };
  }

  // ---------------- Source overlap (plagiarism) ----------------

  // Normalize a word so small spelling differences don't hide copying.
  // Arabic: drop diacritics/tatweel, unify alef/yaa/taa-marbuta/hamza forms, map Arabic-Indic digits.
  function normalizeWord(s) {
    return s.toLowerCase()
      .replace(/’/g, "'")
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/[\u0624\u0626]/g, '\u0621')
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
  }

  function tokenize(text) {
    var tokens = [], re = /[A-Za-z0-9\u00C0-\u024F\u0600-\u06FF\u0660-\u0669]+(?:['’][A-Za-z]+)?/g, m;
    while ((m = re.exec(text)) !== null) {
      var w = normalizeWord(m[0]);
      if (!w) continue;
      tokens.push({ w: w, start: m.index, end: m.index + m[0].length });
    }
    return tokens;
  }

  /**
   * Compare a draft with one or more sources.
   * n = minimum run of identical words to count as copied (default 6).
   * Returns { spans:[{start,end,words,source}], copiedWords, totalWords, percent, perSource:[...] }
   */
  function overlap(draft, sources, n) {
    n = n || 6;
    var dt = tokenize(draft);
    var covered = new Array(dt.length).fill(-1);
    var perSource = [];

    sources.forEach(function (src, si) {
      var st = tokenize(src);
      var grams = new Set();
      for (var i = 0; i + n <= st.length; i++) {
        grams.add(st.slice(i, i + n).map(function (t) { return t.w; }).join(' '));
      }
      var hit = 0;
      for (var j = 0; j + n <= dt.length; j++) {
        var g = dt.slice(j, j + n).map(function (t) { return t.w; }).join(' ');
        if (grams.has(g)) {
          for (var k = j; k < j + n; k++) {
            if (covered[k] === -1) { covered[k] = si; hit++; }
          }
        }
      }
      perSource.push({ index: si, copiedWords: hit });
    });

    // Recount per source from final coverage (first source wins on overlap).
    perSource.forEach(function (p) { p.copiedWords = 0; });
    covered.forEach(function (c) { if (c >= 0) perSource[c].copiedWords++; });

    var spans = [], cur = null;
    for (var t = 0; t < dt.length; t++) {
      if (covered[t] >= 0) {
        if (cur && cur.source === covered[t] && t === cur.lastTok + 1) {
          cur.end = dt[t].end; cur.words++; cur.lastTok = t;
        } else {
          if (cur) spans.push(cur);
          cur = { start: dt[t].start, end: dt[t].end, words: 1, source: covered[t], lastTok: t };
        }
      } else if (cur) { spans.push(cur); cur = null; }
    }
    if (cur) spans.push(cur);
    spans.forEach(function (s) { delete s.lastTok; });

    var copied = covered.filter(function (c) { return c >= 0; }).length;
    return {
      spans: spans, copiedWords: copied, totalWords: dt.length,
      percent: dt.length ? (copied / dt.length) * 100 : 0,
      perSource: perSource.map(function (p) {
        p.percent = dt.length ? (p.copiedWords / dt.length) * 100 : 0; return p;
      })
    };
  }

  var Engine = { CATEGORIES: CATEGORIES, RULES: RULES, analyze: analyze, autoFix: autoFix,
    summarize: summarize, overlap: overlap, tokenize: tokenize, wordCount: wordCount,
    suggest: suggest, diff: diff, matchCase: matchCase, applyAt: applyAt, cleanAll: cleanAll };

  if (typeof module !== 'undefined' && module.exports) module.exports = Engine;
  else root.Engine = Engine;
})(typeof window !== 'undefined' ? window : this);
