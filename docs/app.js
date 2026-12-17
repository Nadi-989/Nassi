/* نصّي | Nassi — UI */
(function () {
  'use strict';
  var E = window.Engine;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var store = {
    get: function (k) { try { return localStorage.getItem('nassi.' + k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('nassi.' + k, v); } catch (e) { /* ignore */ } }
  };

  // ------------------------------------------------------------------ i18n
  var T = {
    ar: {
      brand: 'نصّي', tagline: 'افحصي نصك من علامات الذكاء الاصطناعي والنسخ من المصادر.', sections: 'الأقسام',
      tabSigns: 'علامات الذكاء الاصطناعي', tabSources: 'فحص النسخ', tabGuide: 'إرشادات', tabAbout: 'من نحن',
      signsTitle: 'علامات كتابة الذكاء الاصطناعي',
      signsLede: 'الصقي نصاً إنكليزياً. تتلوّن العبارات الشائعة في كتابة الذكاء الاصطناعي، واضغطي على أي عبارة ملوّنة لتختاري بديلاً لها.',
      engTitle: 'طريقة إعادة الصياغة', engLocal: 'داخل المتصفح', engLocalSub: 'مجاني بالكامل، بدون مفتاح ولا حساب، والنص لا يخرج من جهازك. يحتاج كومبيوتر ومتصفح Chrome أو Edge.',
      engGemini: 'Gemini من Google', engGeminiSub: 'أدق خصوصاً للعربي، ويعمل على الموبايل. يحتاج مفتاحاً مجانياً.',
      localTitle: 'النموذج داخل المتصفح', localSize: 'النموذج:', sizeBest: 'الأدق (حوالي 1.4 GB)', sizeLight: 'الأخف (حوالي 1 GB)',
      localLoad: 'تحميل النموذج وتشغيله', localLoadCached: 'تشغيل النموذج', localDelete: 'حذف النموذج من الجهاز',
      localHint: 'التحميل مرة واحدة فقط، وبعدها يبقى النموذج محفوظاً في المتصفح ويشتغل حتى بدون إنترنت. يفضّل أن تكوني على Wi-Fi.',
      localReady: '✓ جاهز', localNotLoaded: 'غير محمّل', localCached: 'محفوظ على الجهاز', localLoading: 'جارٍ التحميل… {p}%',
      localStarting: 'جارٍ التشغيل…', localNoGpu: '✗ متصفحك لا يدعم تشغيل النموذج',
      localNoGpuMsg: 'متصفحك أو جهازك لا يدعم WebGPU. استخدمي Chrome أو Edge الحديث على كومبيوتر، أو اختاري Gemini.',
      localNeedLoad: 'حمّلي النموذج أولاً (الزر في الأعلى).', localDeleted: 'تم حذف النموذج من الجهاز', localFail: 'تعذر تشغيل النموذج: {e}',
      tabRewrite: 'إعادة الصياغة', rwTitle: 'إعادة الصياغة بالذكاء الاصطناعي',
      rwLede: 'الصقي نصك بالعربية أو الإنكليزية، فيعيد الذكاء الاصطناعي صياغته بكلمات وتراكيب جديدة مع الحفاظ على المعنى والأرقام والمصطلحات والمصادر.',
      keyTitle: 'مفتاح Gemini (مجاني)', keyStep1: 'افتحي <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> وسجّلي دخول بحساب Google.',
      keyStep2: 'اضغطي Create API key وانسخي المفتاح.', keyStep3: 'الصقيه هنا واضغطي حفظ.', keySave: 'حفظ وتجربة', keyRemove: 'حذف المفتاح',
      keyPrivacy: 'المفتاح يُحفظ في متصفحك فقط، ويُرسل مباشرة إلى Google عند إعادة الصياغة. لا يصل إلينا أي شيء.',
      keyOk: '✓ المفتاح يعمل', keyNone: 'لا يوجد مفتاح', keyBad: '✗ المفتاح لا يعمل', keyChecking: 'جارٍ التحقق…', keyModel: 'النموذج المستخدم: {m}',
      keyEmpty: 'الصقي المفتاح أولاً.', keyRemoved: 'تم حذف المفتاح',
      rwInput: 'النص الأصلي', rwPh: 'الصقي النص الذي تريدين إعادة صياغته…', rwLevel: 'قوة التغيير:', lvLight: 'خفيفة', lvMedium: 'متوسطة', lvStrong: 'قوية',
      rwTone: 'الأسلوب:', toneAcademic: 'أكاديمي', toneSimple: 'بسيط وواضح', rwBtn: '✨ أعيدي الصياغة', rwFromSigns: 'جلب النص من تبويب العلامات',
      rwOutput: 'النص بعد إعادة الصياغة', rwToSigns: 'فحصه بتبويب العلامات', rwOutPh: 'سيظهر النص الجديد هنا…',
      rwSim: 'تشابه حرفي مع الأصل', rwSigns: 'علامة ذكاء اصطناعي في النص الجديد',
      rwNote: 'راجعي النص الجديد وتأكدي أن المعنى نفسه. وإذا كانت الفكرة من مصدر، اذكري المصدر حتى بعد إعادة الصياغة.',
      rwNeedKey: 'أضيفي مفتاح Gemini أولاً (الخطوات في الأعلى).', rwNeedText: 'الصقي نصاً أولاً.', rwWorking: 'جارٍ إعادة الصياغة… ({d} من {t})',
      rwDone: 'تمت إعادة الصياغة', rwError: 'حدث خطأ: {e}', rwQuota: 'انتهى الحد المجاني لهذا المفتاح مؤقتاً. انتظري دقيقة وحاولي مرة أخرى.',
      rwBadKey: 'المفتاح غير صحيح أو انتهت صلاحيته.', rwNet: 'تعذر الاتصال بـ Google. تحققي من الإنترنت.',
      cleanAll: '✨ تنظيف كامل', cleanDone: 'تم التنظيف (عدد التعديلات: {n}). العلامات الباقية لمراجعتك: {r}.', cleanDoneAll: 'تم التنظيف (عدد التعديلات: {n}). النص صار نظيفاً.',
      cleanHint: '«تنظيف كامل» يحافظ على المعنى: يبدّل كل كلمة بأقرب بديل لها، ويحذف فقط الحشو الذي لا يحمل معلومة. أي عبارة فيها معلومة أو رأي تبقى ملوّنة لتقرري أنتِ. كل تعديل يظهر بالأحمر في قسم التغييرات.',
      yourText: 'نصّك', pastePh: 'الصقي نصك الإنكليزي هنا…', autoFix: 'إصلاح تلقائي آمن', undo: 'تراجع', sample: 'جرّبي مثالاً', clear: 'مسح',
      fixHint: 'الإصلاح التلقائي يغيّر فقط ما هو آمن دائماً، مثل utilize إلى use، و serves as إلى is، وحذف جمل المحادثة المنسية. الباقي يتلوّن لتختاري له بديلاً.',
      results: 'النتيجة', copy: 'نسخ النص', signsFound: 'علامة', clickHint: 'اضغطي على أي كلمة ملوّنة لتظهر شبكة البدائل.',
      changesTitle: 'التغييرات', setBaseline: 'اعتماد النص الحالي كأصل', restore: 'استرجاع الأصل',
      stChanged: 'كلمة تغيّرت', stRemoved: 'كلمة حُذفت أو استُبدلت', stAdded: 'كلمة جديدة', stPct: 'من النص تغيّر',
      legRemoved: 'محذوف', legAdded: 'جديد', before: 'قبل', after: 'بعد', deleted: '(حُذفت)', inserted: '(أُضيفت)',
      issueList: 'العلامات واحدة واحدة', noIssues: 'لا توجد علامات واضحة. أحسنتِ!',
      sourcesTitle: 'فحص النسخ من المصادر',
      sourcesLede: 'الصقي نصك والمصادر التي قرأتِ منها. تتلوّن كل عبارة منقولة حرفياً، بالعربية أو الإنكليزية، لتعيدي كتابتها أو تضعيها بين علامتي تنصيص مع ذكر المصدر.',
      draftPh: 'الصقي بحثك أو فقرتك هنا…', sourcesBox: 'المصادر', addSource: '+ مصدر', source: 'مصدر',
      sourcePh: 'الصقي نص المصدر هنا (مقالة، صفحة، فصل…)', minWords: 'أقل عدد كلمات متتالية يُحسب نسخاً:',
      copiedLabel: 'منقول حرفياً',
      copyStart: 'الصقي نصك ومصدراً واحداً على الأقل.', copyNone: 'لا توجد عبارات منقولة حرفياً. ممتاز.',
      copyLow: 'نسبة قليلة. راجعي العبارات الملوّنة وتأكدي أنها مقتبسة ومنسوبة.',
      copyMid: 'نسبة متوسطة. أعيدي كتابة العبارات الملوّنة بكلامك، أو ضعيها بين علامتي تنصيص مع المصدر.',
      copyHigh: 'نسبة عالية. أجزاء كبيرة منقولة كما هي. اكتبيها من جديد بأسلوبك واذكري المصدر.',
      passage: 'عبارة منقولة', fromSource: 'من', words: 'كلمة',
      passageTip: 'أعيدي كتابتها بكلمات وتركيب جديد، أو ضعيها بين علامتي تنصيص واذكري المصدر.',
      levelNone: 'الصقي نصاً لتبدأ النتيجة.', levelLow: 'علامات قليلة: النص يبدو طبيعياً.',
      levelMedium: 'علامات متوسطة: راجعي العبارات الملوّنة.', levelHigh: 'علامات كثيرة: النص فيه أسلوب الذكاء الاصطناعي بوضوح.',
      per100: 'لكل 100 كلمة', wordsUnit: 'كلمة',
      ownWord: 'أو اكتبي بديلك…', apply: 'تطبيق', keep: 'إبقاؤها كما هي', deleteIt: 'حذف',
      fixedN: 'تم الإصلاح التلقائي (عدد التعديلات: {n})', fixedNone: 'لا يوجد ما يُصلح تلقائياً', copied: 'تم النسخ',
      replaced: 'تم الاستبدال', baselineSet: 'صار النص الحالي هو الأصل', restored: 'رجع النص الأصلي',
      noChanges: 'لم يتغيّر شيء بعد. أي تعديل تسوّينه سيظهر هنا باللون الأحمر.',
      privacy: '🔒 كل شيء يعمل داخل متصفحك. فقط إعادة الصياغة بـ Gemini ترسل النص إلى Google بمفتاحك الخاص.',
      credits: 'قوائم العلامات مأخوذة من صفحتي ويكيبيديا «Signs of AI writing» و «Plagiarism» (رخصة CC BY-SA 4.0).',
      aboutHeading: 'من نحن',
      aboutLede: '«نصّي» أداة مجانية لمساعدة الباحثين والطلبة على كتابة نصوص أصيلة: تكشف علامات كتابة الذكاء الاصطناعي في النصوص الإنكليزية، وتبيّن العبارات المنقولة حرفياً من المصادر.',
      role: 'تطوير', releaseDate: 'تاريخ الإصدار: {d} (النسخة الأولى)',
      dataNote: 'مصادر القوائم: صفحتا ويكيبيديا «Signs of AI writing» و «Plagiarism» (CC BY-SA 4.0). للاستخدام الأكاديمي غير التجاري.',
      cats: {
        vocab: 'كلمات الذكاء الاصطناعي', puffery: 'مبالغة بالأهمية', copula: 'تجنّب is/has', parallelism: 'تقابل سلبي',
        superficial: 'تحليل سطحي', vague: 'ربط أو نسبة مبهمة', summary: 'تلخيص ونهايات جاهزة', filler: 'حشو', stiff: 'كلمات متكلفة',
        leftovers: 'بقايا محادثة', style: 'تنسيق'
      },
      tips: {}
    },
    en: {
      brand: 'Nassi', tagline: 'Check your text for AI-writing signs and copied passages.', sections: 'Sections',
      tabSigns: 'AI-writing signs', tabSources: 'Copied-text check', tabGuide: 'Guide', tabAbout: 'About',
      signsTitle: 'AI-writing signs',
      signsLede: 'Paste English text. Phrases typical of AI writing get highlighted; click any highlighted phrase to pick a replacement.',
      engTitle: 'Paraphrasing engine', engLocal: 'In your browser', engLocalSub: 'Completely free, no key or account, and your text never leaves your device. Needs a computer with Chrome or Edge.',
      engGemini: 'Gemini by Google', engGeminiSub: 'More accurate, especially for Arabic, and works on phones. Needs a free key.',
      localTitle: 'In-browser model', localSize: 'Model:', sizeBest: 'Most accurate (about 1.4 GB)', sizeLight: 'Lighter (about 1 GB)',
      localLoad: 'Download and start the model', localLoadCached: 'Start the model', localDelete: 'Delete model from this device',
      localHint: 'Downloaded once only; it then stays in your browser and works even offline. Wi-Fi recommended.',
      localReady: '✓ Ready', localNotLoaded: 'Not loaded', localCached: 'Saved on this device', localLoading: 'Downloading… {p}%',
      localStarting: 'Starting…', localNoGpu: '✗ Your browser cannot run the model',
      localNoGpuMsg: 'Your browser or device does not support WebGPU. Use a recent Chrome or Edge on a computer, or choose Gemini.',
      localNeedLoad: 'Load the model first (button above).', localDeleted: 'Model deleted from this device', localFail: 'Could not start the model: {e}',
      tabRewrite: 'Paraphrase', rwTitle: 'AI paraphrasing',
      rwLede: 'Paste Arabic or English text. AI rewrites it with new wording and structure, keeping the meaning, numbers, terms and citations.',
      keyTitle: 'Gemini key (free)', keyStep1: 'Open <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> and sign in with Google.',
      keyStep2: 'Click Create API key and copy it.', keyStep3: 'Paste it here and click Save.', keySave: 'Save & test', keyRemove: 'Remove key',
      keyPrivacy: 'The key is stored in your browser only and sent straight to Google when you paraphrase. Nothing reaches us.',
      keyOk: '✓ Key works', keyNone: 'No key', keyBad: '✗ Key does not work', keyChecking: 'Checking…', keyModel: 'Model: {m}',
      keyEmpty: 'Paste the key first.', keyRemoved: 'Key removed',
      rwInput: 'Original text', rwPh: 'Paste the text you want to paraphrase…', rwLevel: 'Strength:', lvLight: 'Light', lvMedium: 'Medium', lvStrong: 'Strong',
      rwTone: 'Tone:', toneAcademic: 'Academic', toneSimple: 'Simple and clear', rwBtn: '✨ Paraphrase', rwFromSigns: 'Take text from the signs tab',
      rwOutput: 'Paraphrased text', rwToSigns: 'Check it in the signs tab', rwOutPh: 'The new text will appear here…',
      rwSim: 'word-for-word similarity to original', rwSigns: 'AI-writing signs in the new text',
      rwNote: 'Review the new text and make sure the meaning is the same. If the idea comes from a source, still cite it after paraphrasing.',
      rwNeedKey: 'Add a Gemini key first (steps above).', rwNeedText: 'Paste some text first.', rwWorking: 'Paraphrasing… ({d} of {t})',
      rwDone: 'Paraphrased', rwError: 'Error: {e}', rwQuota: 'The free limit for this key is used up for now. Wait a minute and try again.',
      rwBadKey: 'The key is wrong or expired.', rwNet: 'Could not reach Google. Check your connection.',
      cleanAll: '✨ Clean everything', cleanDone: 'Cleaned: {n} edits. {r} signs left for you to review.', cleanDoneAll: 'Cleaned: {n} edits. The text is clean.',
      cleanHint: '"Clean everything" keeps the meaning: each word gets its closest plain equivalent, and only filler that carries no information is removed. Phrases that carry a claim or opinion stay highlighted for you to decide. Every edit shows in red under Changes.',
      yourText: 'Your text', pastePh: 'Paste your English text here…', autoFix: 'Safe auto-fix', undo: 'Undo', sample: 'Try a sample', clear: 'Clear',
      fixHint: 'Auto-fix only changes what is always safe, like "utilize" → "use", "serves as" → "is", and leftover chatbot lines. Everything else is highlighted for you to choose.',
      results: 'Result', copy: 'Copy text', signsFound: 'signs', clickHint: 'Click any highlighted word to see a grid of alternatives.',
      changesTitle: 'Changes', setBaseline: 'Set current text as original', restore: 'Restore original',
      stChanged: 'words changed', stRemoved: 'words removed or replaced', stAdded: 'new words', stPct: 'of the text changed',
      legRemoved: 'removed', legAdded: 'new', before: 'Before', after: 'After', deleted: '(deleted)', inserted: '(added)',
      issueList: 'Signs, one by one', noIssues: 'No clear signs found. Well done!',
      sourcesTitle: 'Copied-text check',
      sourcesLede: 'Paste your text and the sources you read. Every passage copied word-for-word (English or Arabic) is highlighted, so you can rewrite it or quote and cite it.',
      draftPh: 'Paste your essay or paragraph…', sourcesBox: 'Sources', addSource: '+ Source', source: 'Source',
      sourcePh: 'Paste the source text here (article, page, chapter…)', minWords: 'Minimum run of identical words:',
      copiedLabel: 'copied word-for-word',
      copyStart: 'Paste your text and at least one source.', copyNone: 'No word-for-word copying found. Great.',
      copyLow: 'Low. Check the highlighted passages are quoted and cited.',
      copyMid: 'Medium. Rewrite the highlighted passages in your own words, or quote and cite them.',
      copyHigh: 'High. Large parts are copied as-is. Rewrite them in your own voice and cite the source.',
      passage: 'Copied passage', fromSource: 'from', words: 'words',
      passageTip: 'Rewrite it with new words and structure, or put it in quotation marks and cite the source.',
      levelNone: 'Paste text to see the result.', levelLow: 'Few signs: the text reads naturally.',
      levelMedium: 'Some signs: review the highlighted phrases.', levelHigh: 'Many signs: the text clearly reads like AI writing.',
      per100: 'per 100 words', wordsUnit: 'words',
      ownWord: 'Or type your own…', apply: 'Apply', keep: 'Keep as it is', deleteIt: 'Delete',
      fixedN: 'Fixed {n} places automatically', fixedNone: 'Nothing to auto-fix', copied: 'Copied',
      replaced: 'Replaced', baselineSet: 'Current text is now the original', restored: 'Original restored',
      noChanges: 'Nothing changed yet. Every edit you make will show here in red.',
      privacy: '🔒 Everything runs in your browser. Only paraphrasing with Gemini sends text to Google, with your own key.',
      credits: 'Pattern lists adapted from Wikipedia\'s "Signs of AI writing" and "Plagiarism" pages (CC BY-SA 4.0).',
      aboutHeading: 'About',
      aboutLede: 'Nassi is a free tool that helps researchers and students write original text: it finds AI-writing patterns in English text and shows passages copied word-for-word from sources.',
      role: 'Developed by', releaseDate: 'Released: {d} (first version)',
      dataNote: 'Pattern sources: Wikipedia\'s "Signs of AI writing" and "Plagiarism" pages (CC BY-SA 4.0). For non-commercial academic use.',
      cats: {
        vocab: 'AI vocabulary', puffery: 'Puffed-up significance', copula: 'Avoiding is/has', parallelism: 'Negative parallelism',
        superficial: 'Superficial analysis', vague: 'Vague link / attribution', summary: 'Summary / formula endings', filler: 'Filler phrase', stiff: 'Stiff wording',
        leftovers: 'Chatbot leftovers', style: 'Formatting'
      }
    }
  };
  // Arabic explanations for each rule tip (English comes from the engine).
  var TIP_AR = {
    vocab: 'كلمة يكثر منها الذكاء الاصطناعي. استخدمي كلمة بسيطة أو اذكري المعلومة نفسها.',
    puffery: 'مبالغة بالأهمية. اذكري المعلومة الفعلية بدل وصف أهميتها.',
    copula: 'استخدمي الفعل البسيط is أو has.',
    parallelism: 'تركيب «ليس كذا فقط بل كذا» مكرر جداً في كتابة الذكاء الاصطناعي. اكتبيها جملة مباشرة.',
    superficial: 'إضافة تحليلية سطحية في آخر الجملة. احذفيها إلا إذا قالها مصدر.',
    vague: 'ربط أو نسبة مبهمة. اذكري العلاقة الحقيقية أو اسم صاحب الرأي.',
    summary: 'جملة تلخيص أو قالب جاهز. غالباً تُحذف.',
    filler: 'عبارة حشو ما تضيف معنى. غالباً تُحذف.',
    stiff: 'كلمة أو عبارة متكلفة، وبديلها البسيط أوضح.',
    leftovers: 'بقايا من محادثة مع روبوت. احذفيها.',
    style: 'تنسيق غير مناسب للنص الأكاديمي.'
  };

  var lang = store.get('lang') === 'en' ? 'en' : 'ar';
  function t(k, vars) {
    var s = (T[lang][k] !== undefined ? T[lang][k] : T.en[k]) || k;
    if (vars) Object.keys(vars).forEach(function (v) { s = s.replace('{' + v + '}', vars[v]); });
    return s;
  }
  function catLabel(c) { return T[lang].cats[c] || c; }
  function tipFor(m) { return lang === 'ar' ? TIP_AR[m.cat] : m.tip; }

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = lang === 'ar' ? 'نصّي | فحص أصالة النص' : 'Nassi | Originality checker';
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-ph]').forEach(function (el) { el.placeholder = t(el.getAttribute('data-i18n-ph')); });
    $$('[data-i18n-html]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    $$('#panel-guide [data-lang]').forEach(function (el) { el.hidden = el.getAttribute('data-lang') !== lang; });
    $('#lang-btn').textContent = lang === 'ar' ? 'English' : 'العربية';
    $$('.source-box').forEach(function (box, i) {
      $('.source-label span', box).textContent = t('source') + ' ' + (i + 1);
      $('textarea', box).placeholder = t('sourcePh');
    });
    renderDeveloper();
    runSigns();
    runSources();
    renderKey();
    renderRewrite();
    renderEngine();
  }
  $('#lang-btn').addEventListener('click', function () {
    lang = lang === 'ar' ? 'en' : 'ar'; store.set('lang', lang); applyLang();
  });

  function toast(msg) {
    var el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  // ------------------------------------------------------------------ tabs
  function showTab(name) {
    if (!$('#panel-' + name)) name = 'signs';
    $$('.tab').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === name)); });
    $$('.panel').forEach(function (p) { p.hidden = p.id !== 'panel-' + name; });
    if (location.hash.slice(1) !== name) history.replaceState(null, '', '#' + name);
    closePicker();
  }
  $$('.tab').forEach(function (b) { b.addEventListener('click', function () { showTab(b.dataset.tab); }); });
  window.addEventListener('hashchange', function () { showTab(location.hash.slice(1)); });

  // ================================================================== AI SIGNS
  var input = $('#signs-input');
  var state = { original: '', matches: [], ignored: new Set(), undo: [] };

  function debounce(fn, ms) { var h; return function () { clearTimeout(h); h = setTimeout(fn, ms); }; }

  function setText(v, pushUndo) {
    if (pushUndo !== false && v !== input.value) { state.undo.push(input.value); if (state.undo.length > 100) state.undo.shift(); }
    input.value = v;
    if (!state.original && v) state.original = v;
    runSigns();
  }

  function visibleMatches(text) {
    return E.analyze(text).filter(function (m) { return !state.ignored.has(m.text.trim().toLowerCase()); });
  }

  function runSigns() {
    var text = input.value;
    if (!state.original && text) state.original = text;
    var matches = state.matches = visibleMatches(text);
    var sum = E.summarize(matches, text);
    $('#wc-signs').textContent = sum.words + ' ' + t('wordsUnit');
    $('#undo-btn').disabled = !state.undo.length;

    // score
    $('#signs-total').textContent = sum.total;
    var pct = Math.min(100, sum.per100 * 12);
    var bar = $('#signs-bar');
    bar.style.width = (text.trim() ? Math.max(pct, 3) : 0) + '%';
    bar.style.background = sum.level === 'low' ? 'var(--green)' : sum.level === 'medium' ? 'var(--glaze)' : 'var(--red)';
    $('#signs-level').textContent = !text.trim() ? t('levelNone')
      : t('level' + sum.level[0].toUpperCase() + sum.level.slice(1)) + ' (' + sum.per100.toFixed(1) + ' ' + t('per100') + ')';

    // chips
    $('#signs-chips').innerHTML = Object.keys(E.CATEGORIES).filter(function (c) { return sum.counts[c]; }).map(function (c) {
      return '<span class="chip"><i style="background:' + E.CATEGORIES[c].color + '"></i>' + esc(catLabel(c)) + ' <b>' + sum.counts[c] + '</b></span>';
    }).join('');

    // highlighted preview
    var html = '', pos = 0;
    matches.forEach(function (m, i) {
      html += esc(text.slice(pos, m.start));
      html += '<mark data-i="' + i + '" style="--c:' + E.CATEGORIES[m.cat].color + '" title="' + esc(catLabel(m.cat)) + '">' + esc(m.text) + '</mark>';
      pos = m.end;
    });
    html += esc(text.slice(pos));
    var pv = $('#signs-preview');
    pv.innerHTML = text ? html : '<span class="placeholder">' + esc(t('levelNone')) + '</span>';

    // issues list
    var list = $('#signs-list');
    if (!text.trim()) list.innerHTML = '';
    else if (!matches.length) list.innerHTML = '<li class="ok-msg">' + esc(t('noIssues')) + '</li>';
    else list.innerHTML = matches.map(function (m, i) {
      return '<li><span class="cat" style="color:' + E.CATEGORIES[m.cat].color + '">' + esc(catLabel(m.cat)) + '</span>' +
        '<button type="button" class="q" data-i="' + i + '">' + esc(m.text.trim().slice(0, 90)) + '</button>' +
        (m.fixable ? '<span class="fixable">✓ ' + esc(t('autoFix')) + '</span>' : '') +
        '<span class="tip">' + esc(tipFor(m)) + '</span></li>';
    }).join('');

    renderDiff();
  }

  // ------------------------------------------------------------------ diff
  function renderDiff() {
    var a = state.original, b = input.value;
    var d = E.diff(a, b);
    var origWords = E.wordCount(a);
    var changed = Math.max(d.removed, d.added);
    $('#st-changed').textContent = changed;
    $('#st-removed').textContent = d.removed;
    $('#st-added').textContent = d.added;
    $('#st-pct').textContent = (origWords ? Math.min(100, Math.round(d.removed / origWords * 100)) : 0) + '%';
    var pv = $('#diff-preview');
    if (!d.changes.length) {
      pv.innerHTML = '<span class="placeholder">' + esc(t('noChanges')) + '</span>';
    } else {
      pv.innerHTML = d.ops.map(function (o) {
        if (o.type === 'eq') return esc(o.text);
        if (o.type === 'del') return '<del class="rm">' + esc(o.text) + '</del>';
        return '<ins class="add">' + esc(o.text) + '</ins>';
      }).join('');
    }
    var table = $('#changes-table');
    table.hidden = !d.changes.length;
    var MAX_ROWS = 500;
    $('tbody', table).innerHTML = d.changes.slice(0, MAX_ROWS).map(function (c, i) {
      return '<tr><td>' + (i + 1) + '</td>' +
        '<td class="from">' + (c.from ? esc(c.from) : '<span class="empty">' + esc(t('inserted')) + '</span>') + '</td>' +
        '<td class="arrow">→</td>' +
        '<td class="to">' + (c.to ? esc(c.to) : '<span class="empty">' + esc(t('deleted')) + '</span>') + '</td></tr>';
    }).join('') + (d.changes.length > MAX_ROWS ? '<tr><td colspan="4" class="empty">+ ' + (d.changes.length - MAX_ROWS) + '</td></tr>' : '');
    $('#restore-btn').disabled = a === b;
    $('#baseline-btn').disabled = a === b;
  }

  // ------------------------------------------------------------------ picker
  var picker = $('#picker'), pickIndex = -1, pickAnchor = null;

  function openPicker(i, anchor) {
    var m = state.matches[i];
    if (!m) return;
    pickIndex = i; pickAnchor = anchor;
    $$('mark.active').forEach(function (x) { x.classList.remove('active'); });
    if (anchor && anchor.tagName === 'MARK') anchor.classList.add('active');
    $('#picker-word').textContent = m.text.trim();
    $('#picker-tip').textContent = tipFor(m);
    var opts = E.suggest(m.text);
    $('#picker-grid').innerHTML = opts.map(function (o) {
      return o === '' ? '<button type="button" class="del" data-v="">✕ ' + esc(t('deleteIt')) + '</button>'
        : '<button type="button" data-v="' + esc(o) + '">' + esc(o) + '</button>';
    }).join('');
    $('#picker-input').value = '';
    picker.hidden = false;
    // position
    var r = anchor.getBoundingClientRect();
    var pw = picker.offsetWidth, ph = picker.offsetHeight;
    var left = r.left + window.scrollX + r.width / 2 - pw / 2;
    left = Math.max(window.scrollX + 12, Math.min(left, window.scrollX + document.documentElement.clientWidth - pw - 12));
    var top = r.bottom + window.scrollY + 8;
    if (r.bottom + ph + 16 > window.innerHeight && r.top > ph + 16) top = r.top + window.scrollY - ph - 8;
    picker.style.left = left + 'px'; picker.style.top = top + 'px';
    var first = $('#picker-grid button'); if (first) first.focus({ preventScroll: true });
  }
  function closePicker() {
    picker.hidden = true; pickIndex = -1;
    $$('mark.active').forEach(function (x) { x.classList.remove('active'); });
  }

  function replaceMatch(i, value) {
    var m = state.matches[i]; if (!m) return;
    var text = input.value;
    var before = text.slice(0, m.start), after = text.slice(m.end);
    var lead = (m.text.match(/^\s*/) || [''])[0], trail = (m.text.match(/\s*$/) || [''])[0];
    var v = value;
    if (v === '') {
      // Deleting: avoid double spaces / space before punctuation, and fix capitalisation.
      before = before.replace(/[ \t]+$/, '');
      after = after.replace(/^[ \t]+/, '');
      var join = (before && after && !/^[.,;:!?)]/.test(after) && !/[\n(]$/.test(before)) ? ' ' : '';
      if (/(^|[.!?]\s*|\n)$/.test(before) && after) after = after.replace(/^,\s*/, '').replace(/^[a-z]/, function (c) { return c.toUpperCase(); });
      setText((before + join + after).replace(/ ,/g, ','));
    } else {
      setText(before + lead + v + trail + after);
    }
    closePicker();
    toast(t('replaced'));
  }

  $('#signs-preview').addEventListener('click', function (e) {
    var mk = e.target.closest('mark'); if (!mk) return;
    e.stopPropagation(); openPicker(+mk.dataset.i, mk);
  });
  $('#signs-list').addEventListener('click', function (e) {
    var b = e.target.closest('button.q'); if (!b) return;
    e.stopPropagation();
    var mk = $('#signs-preview mark[data-i="' + b.dataset.i + '"]');
    if (mk) { mk.scrollIntoView({ block: 'center', behavior: 'smooth' }); mk.classList.remove('flash'); void mk.offsetWidth; mk.classList.add('flash'); }
    openPicker(+b.dataset.i, b);
  });
  $('#picker-grid').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || pickIndex < 0) return;
    replaceMatch(pickIndex, b.dataset.v);
  });
  $('#picker-custom').addEventListener('submit', function (e) {
    e.preventDefault(); if (pickIndex < 0) return;
    replaceMatch(pickIndex, $('#picker-input').value.trim());
  });
  $('#picker-keep').addEventListener('click', function () {
    var m = state.matches[pickIndex]; if (!m) return;
    state.ignored.add(m.text.trim().toLowerCase()); closePicker(); runSigns();
  });
  $('#picker-close').addEventListener('click', closePicker);
  document.addEventListener('click', function (e) { if (!picker.hidden && !picker.contains(e.target)) closePicker(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePicker(); });
  window.addEventListener('resize', closePicker);

  // ------------------------------------------------------------------ buttons
  input.addEventListener('input', debounce(function () { runSigns(); }, 200));
  input.addEventListener('paste', function () {
    if (!input.value.trim()) { setTimeout(function () { state.original = input.value; state.undo = []; state.ignored.clear(); runSigns(); }, 0); }
  });
  $('#clean-btn').addEventListener('click', function () {
    var r = E.cleanAll(input.value);
    if (r.text === input.value) { toast(t('fixedNone')); return; }
    setText(r.text);
    toast(state.matches.length ? t('cleanDone', { n: r.changes, r: state.matches.length }) : t('cleanDoneAll', { n: r.changes }));
    var box = $('.changes-box'); if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('#fix-btn').addEventListener('click', function () {
    var r = E.autoFix(input.value);
    if (r.text === input.value) { toast(t('fixedNone')); return; }
    setText(r.text); toast(t('fixedN', { n: r.changes }));
  });
  $('#undo-btn').addEventListener('click', function () {
    if (!state.undo.length) return;
    input.value = state.undo.pop(); runSigns();
  });
  $('#sample-btn').addEventListener('click', function () {
    var s = 'Certainly! Here is a revised version of your paragraph.\n\n' +
      'The Baghdad Book Market, nestled in the heart of Al-Mutanabbi Street, stands as a testament to Iraq\'s rich literary heritage. ' +
      'Additionally, it serves as a vibrant hub for writers, students, and intellectuals, fostering a deep connection between the past and the present. ' +
      'Experts argue that the market is not just a place to buy books — it\'s a symbol of resilience. ' +
      'The booksellers meticulously utilize traditional methods in order to preserve rare manuscripts, showcasing their commitment to culture. ' +
      'In summary, the market plays a pivotal role in shaping the cultural landscape of the city.\n\nI hope this helps!';
    state.undo = []; state.ignored.clear(); state.original = s; input.value = s; runSigns();
  });
  $('#clear-btn').addEventListener('click', function () {
    state.undo.push(input.value); state.original = ''; state.ignored.clear(); input.value = ''; runSigns(); input.focus();
  });
  $('#copy-btn').addEventListener('click', function () {
    var v = input.value;
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { toast(t('copied')); }, function () {
      input.select(); try { document.execCommand('copy'); toast(t('copied')); } catch (e) { /* ignore */ }
    });
  });
  $('#baseline-btn').addEventListener('click', function () { state.original = input.value; runSigns(); toast(t('baselineSet')); });
  $('#restore-btn').addEventListener('click', function () { setText(state.original); toast(t('restored')); });

  // ================================================================== SOURCES
  var SRC_COLORS = ['#c8231b', '#1f5e46', '#2a6fdb', '#c9962b', '#7c3aed', '#db2777'];
  var draft = $('#draft-input');

  function addSource(value) {
    var wrap = $('#sources-wrap');
    if ($$('.source-box', wrap).length >= SRC_COLORS.length) return;
    var i = $$('.source-box', wrap).length;
    var box = document.createElement('div');
    box.className = 'source-box';
    box.innerHTML = '<span class="source-label"><i style="background:' + SRC_COLORS[i] + '"></i><span></span></span>' +
      '<button type="button" class="source-remove" aria-label="remove">×</button>' +
      '<textarea dir="auto"></textarea>';
    $('textarea', box).value = value || '';
    $('textarea', box).addEventListener('input', debounce(runSources, 250));
    $('.source-remove', box).addEventListener('click', function () {
      if ($$('.source-box').length > 1) box.remove(); else $('textarea', box).value = '';
      relabelSources(); runSources();
    });
    wrap.appendChild(box);
    relabelSources();
  }
  function relabelSources() {
    $$('.source-box').forEach(function (box, i) {
      $('.source-label span', box).textContent = t('source') + ' ' + (i + 1);
      $('.source-label i', box).style.background = SRC_COLORS[i];
      $('textarea', box).placeholder = t('sourcePh');
    });
    $('#add-source-btn').disabled = $$('.source-box').length >= SRC_COLORS.length;
  }

  function runSources() {
    var text = draft.value;
    var srcs = $$('.source-box textarea').map(function (x) { return x.value; });
    var n = +$('#n-range').value;
    $('#n-val').textContent = n;
    $('#wc-draft').textContent = E.wordCount(text) + ' ' + t('wordsUnit');
    var have = text.trim() && srcs.some(function (s) { return s.trim(); });
    var r = have ? E.overlap(text, srcs, n) : { spans: [], percent: 0, perSource: [] };

    $('#copy-pct').textContent = Math.round(r.percent) + '%';
    var bar = $('#copy-bar');
    bar.style.width = (have ? Math.max(r.percent, 2) : 0) + '%';
    bar.style.background = r.percent < 5 ? 'var(--green)' : r.percent < 20 ? 'var(--glaze)' : 'var(--red)';
    $('#copy-msg').textContent = !have ? t('copyStart') : !r.spans.length ? t('copyNone')
      : r.percent < 5 ? t('copyLow') : r.percent < 20 ? t('copyMid') : t('copyHigh');

    $('#source-chips').innerHTML = have ? r.perSource.filter(function (p) { return p.copiedWords; }).map(function (p) {
      return '<span class="chip"><i style="background:' + SRC_COLORS[p.index] + '"></i>' + esc(t('source')) + ' ' + (p.index + 1) +
        ' <b>' + Math.round(p.percent) + '%</b> · ' + p.copiedWords + ' ' + esc(t('words')) + '</span>';
    }).join('') : '';

    var html = '', pos = 0;
    r.spans.forEach(function (s, i) {
      html += esc(text.slice(pos, s.start));
      html += '<mark class="copied" data-i="' + i + '" style="--c:' + SRC_COLORS[s.source] + '" title="' + esc(t('source') + ' ' + (s.source + 1)) + '">' + esc(text.slice(s.start, s.end)) + '</mark>';
      pos = s.end;
    });
    html += esc(text.slice(pos));
    $('#copy-preview').innerHTML = text ? html : '<span class="placeholder">' + esc(t('copyStart')) + '</span>';

    $('#copy-list').innerHTML = r.spans.map(function (s, i) {
      return '<li><span class="cat" style="color:' + SRC_COLORS[s.source] + '">' + esc(t('passage')) + ' · ' + esc(t('fromSource')) + ' ' + esc(t('source')) + ' ' + (s.source + 1) +
        ' · ' + s.words + ' ' + esc(t('words')) + '</span>' +
        '<button type="button" class="q" data-i="' + i + '" dir="auto">' + esc(text.slice(s.start, s.end).slice(0, 140)) + '</button>' +
        '<span class="tip">' + esc(t('passageTip')) + '</span></li>';
    }).join('');
  }
  $('#copy-list').addEventListener('click', function (e) {
    var b = e.target.closest('button.q'); if (!b) return;
    var mk = $('#copy-preview mark[data-i="' + b.dataset.i + '"]');
    if (mk) { mk.scrollIntoView({ block: 'center', behavior: 'smooth' }); mk.classList.remove('flash'); void mk.offsetWidth; mk.classList.add('flash'); }
  });
  draft.addEventListener('input', debounce(runSources, 250));
  $('#n-range').addEventListener('input', runSources);
  $('#add-source-btn').addEventListener('click', function () { addSource(''); var all = $$('.source-box textarea'); all[all.length - 1].focus(); });


  // ================================================================== REWRITE (AI)
  var AI = window.NassiAI;
  var rwIn = $('#rw-input'), rwOut = $('#rw-output');
  var keyStatus = '';

  function renderKey(status) {
    if (status !== undefined) keyStatus = status;
    var has = !!AI.getKey();
    $('#key-form').hidden = has;
    $('#key-saved').hidden = !has;
    var st = $('#key-state');
    st.className = 'key-state ' + (keyStatus === 'bad' ? 'bad' : has ? 'ok' : '');
    st.textContent = keyStatus === 'checking' ? t('keyChecking') : keyStatus === 'bad' ? t('keyBad') : has ? t('keyOk') : t('keyNone');
    var m = AI.getModel();
    $('#key-model').textContent = m ? t('keyModel', { m: m.replace(/^models\//, '') }) : '';
  }
  $('#key-save').addEventListener('click', function () {
    var k = $('#key-input').value.trim();
    if (!k) { toast(t('keyEmpty')); return; }
    renderKey('checking');
    AI.testKey(k).then(function () { $('#key-input').value = ''; renderKey('ok'); toast(t('keyOk')); },
      function (e) { renderKey('bad'); toast(errText(e)); });
  });
  $('#key-remove').addEventListener('click', function () { AI.setKey(''); AI.setModel(''); renderKey(''); toast(t('keyRemoved')); });

  function errText(e) {
    if (!e) return t('rwError', { e: '' });
    if (e.code === 'NO_KEY') return t('rwNeedKey');
    if (e.code === 'NO_WEBGPU') return t('localNoGpuMsg');
    if (e.code === 'NOT_LOADED') return t('localNeedLoad');
    if (e.status === 429 || /quota|rate/i.test(e.message)) return t('rwQuota');
    if (e.status === 400 && /key/i.test(e.message) || e.status === 401 || e.status === 403) return t('rwBadKey');
    if (e instanceof TypeError) return t('rwNet');
    return t('rwError', { e: e.message });
  }

  function engine() { return (($('input[name="rw-engine"]:checked') || {}).value) || 'local'; }
  function localSize() { return (($('input[name="local-size"]:checked') || {}).value) || 'best'; }
  var localStatus = { state: '', cached: false, gpu: null, pct: 0 };

  function renderEngine() {
    var eng = engine();
    $('#local-box').hidden = eng !== 'local';
    $('#key-box').hidden = eng !== 'gemini';
    var st = $('#local-state'), ls = localStatus;
    var ready = AI.isLocalReady() && ls.state === 'ready';
    st.className = 'key-state ' + (ls.gpu === false ? 'bad' : ready ? 'ok' : '');
    st.textContent = ls.gpu === false ? t('localNoGpu') : ready ? t('localReady') : ls.state === 'loading' ? t('localLoading', { p: ls.pct })
      : ls.state === 'starting' ? t('localStarting') : ls.cached ? t('localCached') : t('localNotLoaded');
    var btn = $('#local-load');
    btn.textContent = ls.cached ? t('localLoadCached') : t('localLoad');
    btn.hidden = ready;
    btn.disabled = ls.gpu === false || ls.state === 'loading' || ls.state === 'starting';
    $('#local-delete').hidden = !(ls.cached || ready);
    $('#local-progress').hidden = !(ls.state === 'loading' || ls.state === 'starting');
    $('#local-bar').style.width = ls.pct + '%';
  }
  function refreshLocal() {
    AI.webgpuSupport().then(function (g) {
      localStatus.gpu = g.ok;
      if (!g.ok) { renderEngine(); return; }
      return AI.isLocalCached(localSize()).then(function (c) { localStatus.cached = c; renderEngine(); });
    });
  }
  $$('input[name="rw-engine"]').forEach(function (r) { r.addEventListener('change', function () { try { localStorage.setItem('nassi.engine', engine()); } catch (e) { /* ignore */ } renderEngine(); }); });
  $$('input[name="local-size"]').forEach(function (r) { r.addEventListener('change', function () { localStatus.state = ''; refreshLocal(); }); });
  try {
    var savedEng = localStorage.getItem('nassi.engine'); if (savedEng) { var re = $('input[name="rw-engine"][value="' + savedEng + '"]'); if (re) re.checked = true; }
    var savedSize = localStorage.getItem('nassi.localModel'); if (savedSize) { var rs = $('input[name="local-size"][value="' + savedSize + '"]'); if (rs) rs.checked = true; }
  } catch (e) { /* ignore */ }

  function startLocal() {
    localStatus.state = 'loading'; localStatus.pct = 0; renderEngine();
    return AI.loadLocal(localSize(), function (r) {
      var pct = Math.round((r.progress || 0) * 100);
      localStatus.pct = pct;
      localStatus.state = pct >= 100 ? 'starting' : 'loading';
      $('#local-text').textContent = r.text || '';
      renderEngine();
    }).then(function () {
      localStatus.state = 'ready'; localStatus.cached = true; renderEngine(); toast(t('localReady'));
    }, function (e) {
      localStatus.state = '';
      if (e && e.code === 'NO_WEBGPU') { localStatus.gpu = false; toast(t('localNoGpuMsg')); }
      else toast(t('localFail', { e: (e && e.message) || '' }));
      renderEngine();
      throw e;
    });
  }
  $('#local-load').addEventListener('click', function () { startLocal().catch(function () { /* shown */ }); });
  $('#local-delete').addEventListener('click', function () {
    AI.deleteLocal(localSize()).then(function () { localStatus.state = ''; localStatus.cached = false; renderEngine(); toast(t('localDeleted')); });
  });

  var rwBase = '';
  function renderRewrite() {
    $('#wc-rw').textContent = E.wordCount(rwIn.value) + ' ' + t('wordsUnit');
    var out = rwOut.value;
    $('#rw-copy').disabled = !out; $('#rw-to-signs').disabled = !out;
    var box = $('#rw-result');
    if (!out || !rwBase) { box.hidden = true; return; }
    box.hidden = false;
    var sim = E.overlap(out, [rwBase], 5);
    $('#rw-sim').textContent = Math.round(sim.percent) + '%';
    $('#rw-sim').style.color = sim.percent < 15 ? 'var(--green)' : sim.percent < 35 ? 'var(--glaze)' : 'var(--red)';
    var d = E.diff(rwBase, out);
    var ow = E.wordCount(rwBase);
    $('#rw-changed').textContent = Math.max(d.removed, d.added);
    $('#rw-pct').textContent = (ow ? Math.min(100, Math.round(d.removed / ow * 100)) : 0) + '%';
    $('#rw-signs').textContent = E.analyze(out).length;
    $('#rw-diff').innerHTML = d.ops.map(function (o) {
      if (o.type === 'eq') return esc(o.text);
      if (o.type === 'del') return '<del class="rm">' + esc(o.text) + '</del>';
      return '<ins class="add">' + esc(o.text) + '</ins>';
    }).join('');
  }
  rwIn.addEventListener('input', debounce(renderRewrite, 200));

  $('#rw-btn').addEventListener('click', function () {
    var text = rwIn.value;
    if (!text.trim()) { toast(t('rwNeedText')); return; }
    var eng = engine();
    if (eng === 'gemini' && !AI.getKey()) { toast(t('rwNeedKey')); $('#key-box').scrollIntoView({ behavior: 'smooth', block: 'center' }); $('#key-input').focus(); return; }
    if (eng === 'local' && localStatus.gpu === false) { toast(t('localNoGpuMsg')); return; }
    var btn = $('#rw-btn');
    var level = ($('input[name="rw-level"]:checked') || {}).value || 'medium';
    var tone = ($('input[name="rw-tone"]:checked') || {}).value || 'academic';
    btn.disabled = true; btn.classList.add('loading');
    var total = AI.chunks(text, eng === 'local' ? 220 : 900).length;
    $('#rw-progress').textContent = t('rwWorking', { d: 0, t: total });
    var prog = function (d, n) { $('#rw-progress').textContent = t('rwWorking', { d: d, t: n }); };
    var run = eng === 'local'
      ? (AI.isLocalReady() ? Promise.resolve() : startLocal()).then(function () {
          $('#rw-progress').textContent = t('rwWorking', { d: 0, t: total });
          return AI.paraphraseLocal(text, { level: level, tone: tone, onProgress: prog });
        })
      : AI.paraphrase(text, { level: level, tone: tone, onProgress: prog });
    run
      .then(function (out) {
        rwBase = text; rwOut.value = out; renderRewrite(); if (eng === 'gemini') renderKey('ok');
        $('#rw-progress').textContent = ''; toast(t('rwDone'));
        $('#rw-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, function (e) {
        $('#rw-progress').textContent = errText(e); toast(errText(e));
        if (e && (e.status === 401 || e.status === 403 || (e.status === 400 && /key/i.test(e.message)))) renderKey('bad');
      })
      .then(function () { btn.disabled = false; btn.classList.remove('loading'); });
  });
  $('#rw-from-signs').addEventListener('click', function () { rwIn.value = input.value; renderRewrite(); rwIn.focus(); });
  $('#rw-to-signs').addEventListener('click', function () {
    state.undo = []; state.ignored.clear(); state.original = rwOut.value; input.value = rwOut.value; runSigns(); showTab('signs');
  });
  $('#rw-copy').addEventListener('click', function () {
    var v = rwOut.value;
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { toast(t('copied')); }, function () {
      rwOut.select(); try { document.execCommand('copy'); toast(t('copied')); } catch (e) { /* ignore */ }
    });
  });

  // ================================================================== ABOUT
  function renderDeveloper() {
    var D = window.DEVELOPER || {};
    var ar = lang === 'ar';
    var name = ar ? (D.nameAr || D.name) : (D.name || D.nameAr);
    var initials = (name || 'أ').trim()[0];
    var title = ar ? D.title : (D.titleEn || D.title);
    var bio = ar ? D.bio : (D.bioEn || D.bio);
    var logoAlt = ar ? D.logoAlt : (D.logoAltEn || D.logoAlt);
    var created = ar ? D.created : (D.createdEn || D.created);
    var links = (D.links || []).filter(function (l) { return l.url; });

    var brand = $('.brand');
    if (D.logo && !$('.brand-logo', brand)) {
      brand.insertAdjacentHTML('afterbegin', '<img class="brand-logo" src="' + esc(D.logo) + '" alt="' + esc(logoAlt || '') + '" title="' + esc(logoAlt || '') + '" onerror="this.remove()">');
    } else if ($('.brand-logo', brand)) { $('.brand-logo', brand).alt = logoAlt || ''; $('.brand-logo', brand).title = logoAlt || ''; }

    var photo = D.photo
      ? '<img class="about-photo" src="' + esc(D.photo) + '" alt="' + esc(name) + '" onerror="this.outerHTML=\'<span class=&quot;about-photo avatar&quot;>' + esc(initials) + '</span>\'">'
      : '<span class="about-photo avatar">' + esc(initials) + '</span>';

    $('#about').innerHTML =
      '<h2 class="about-heading">' + esc(t('aboutHeading')) + '</h2>' +
      '<p class="lede">' + esc(t('aboutLede')) + '</p>' +
      (D.logo ? '<div class="about-org"><img src="' + esc(D.logo) + '" alt="" onerror="this.parentNode.remove()">' + (logoAlt ? '<span>' + esc(logoAlt) + '</span>' : '') + '</div>' : '') +
      '<div class="about">' + photo + '<div>' +
        '<p class="about-role">' + esc(t('role')) + '</p>' +
        '<h2>' + esc(name || '') + '</h2>' +
        (ar && D.nameAr && D.name ? '<p class="ltr about-latin">Developed by ' + esc(D.name) + '</p>' : '') +
        (!ar && D.nameAr && D.name ? '<p class="about-latin" dir="rtl">' + esc(D.nameAr) + '</p>' : '') +
        (title ? '<p class="about-title">' + esc(title) + '</p>' : '') +
        (bio ? '<p class="about-bio">' + esc(bio) + '</p>' : '') +
        (links.length ? '<div class="about-links">' + links.map(function (l) {
          return '<a class="btn-quiet" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>';
        }).join('') + '</div>' : '') +
        (D.email ? '<p class="about-mail"><a href="mailto:' + esc(D.email) + '">' + esc(D.email) + '</a></p>' : '') +
      '</div></div>' +
      (created ? '<p class="about-date">' + esc(t('releaseDate', { d: created })) + '</p>' : '') +
      '<p class="about-date" style="margin-top:8px;border:0;padding:0">' + esc(t('dataNote')) + '</p>';
  }

  // ================================================================== init
  refreshLocal();
  addSource('');
  applyLang();
  showTab(location.hash.slice(1) || 'signs');

  window.__nassi = { state: state, runSigns: runSigns, runSources: runSources, openPicker: openPicker, replaceMatch: replaceMatch };
})();
