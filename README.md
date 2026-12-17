# نصّي · Nassi

أداة مجانية تساعد الباحثين والطلبة على كتابة نصوص أصيلة. تكشف علامات كتابة الذكاء الاصطناعي في النصوص الإنكليزية، وتبيّن العبارات المنقولة حرفياً من المصادر، بالعربية أو الإنكليزية.

A free tool that helps researchers and students write original text. It finds AI-writing patterns in English text and shows passages copied word-for-word from sources (English or Arabic).

الرابط / Link: https://nadi-989.github.io/Nassi/

## المزايا

- **علامات الذكاء الاصطناعي:** تتلوّن العبارات الشائعة في كتابة الذكاء الاصطناعي حسب نوعها، مثل الكلمات المكررة (crucial و pivotal و showcase)، و serves as بدل is، وتركيب not only... but also، وجمل التلخيص، وبقايا المحادثة مثل I hope this helps.
- **شبكة البدائل:** اضغطي على أي عبارة ملوّنة فتظهر شبكة كلمات بديلة قريبة بالمعنى. اختاري واحدة، أو احذفي العبارة، أو اكتبي بديلك، أو أبقيها.
- **إعادة الصياغة بالذكاء الاصطناعي:** طريقتان: (1) **داخل المتصفح** بنموذج Qwen2.5 الخفيف عبر WebLLM، مجاني بالكامل بدون مفتاح ولا حساب، والنص لا يخرج من الجهاز (يُحمّل مرة واحدة، ويحتاج كومبيوتر ومتصفحاً يدعم WebGPU مثل Chrome أو Edge). (2) **Gemini من Google** بمفتاح مجاني. تعيد صياغة النص العربي أو الإنكليزي بثلاث درجات (خفيفة ومتوسطة وقوية)، مع الحفاظ على المعنى والأرقام والمصطلحات والمصادر. يعرض نسبة التشابه الحرفي مع الأصل والتغييرات بالأحمر. مفتاح Gemini يُحفظ في متصفح المستخدم فقط.
- **تنظيف كامل:** زر واحد يبدّل كل العبارات الملوّنة ببدائلها ويحذف الحشو، ويطلع نصاً نظيفاً، مع عرض كل تعديل بالأحمر.
- **إصلاح تلقائي آمن:** يغيّر فقط ما هو آمن دائماً، مثل utilize إلى use و in order to إلى to.
- **التغييرات بالأحمر:** يظهر كل تعديل باللون الأحمر، مع عدد الكلمات التي تغيّرت ونسبتها، وجدول «قبل ← بعد».
- **فحص النسخ:** الصقي نصك والمصادر (حتى 6 مصادر)، فتتلوّن العبارات المنقولة حرفياً مع نسبة النسخ من كل مصدر. يتعامل مع اختلافات الكتابة العربية (الهمزات والتشكيل والتاء المربوطة).
- **عربي وإنكليزي:** الواجهة باللغتين، مع زر للتبديل.
- **خصوصية:** الفحص كله يعمل في متصفح المستخدم. فقط إعادة الصياغة ترسل النص مباشرة إلى Google بمفتاح المستخدم نفسه.

## Features

- **AI-writing signs** highlighted by type, based on Wikipedia's [Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing).
- **Alternatives grid:** click any highlighted phrase to pick a replacement, delete it, type your own, or keep it.
- **AI paraphrasing** (Arabic or English), either fully in the browser with the light Qwen2.5 model via WebLLM (free, no key, text never leaves the device; one-time download, needs WebGPU) or with Google's Gemini (free key), three strengths, keeping meaning, numbers, terms and citations; shows word-for-word similarity to the original and the changes in red. The Gemini key is stored only in the user's browser.
- **Clean everything:** one click replaces every highlighted phrase and removes filler, with every edit shown in red.
- **Safe auto-fix** for changes that are always safe.
- **Changes in red:** word-level diff against the original, with counts, percentage and a before → after table.
- **Copied-text check** against up to 6 sources, with per-source percentages. Arabic spelling variants are normalised.
- **Arabic and English interface.**
- **Private:** all checks run in the browser. Only paraphrasing sends text straight to Google, with the user's own key. No server, no database.

## كيف يعمل / How it works

موقع ثابت (HTML و CSS و JavaScript) في مجلد `docs`، ولا يحتاج خادماً ولا قاعدة بيانات.

- `docs/words.js`: قوائم الكلمات والعبارات وبدائلها (أكثر من 410 كلمة وعبارة، وأكثر من 1100 بديل). لإضافة كلمة اكتبي سطراً واحداً: `'word': ['alternative 1', 'alternative 2', ''],` فتتلوّن في النص وتظهر بدائلها في الشبكة.
- `docs/ai.js` و `docs/local-worker.js`: إعادة الصياغة (داخل المتصفح عبر WebLLM، أو عبر Gemini).
- `docs/engine.js`: منطق الفحص، والإصلاح التلقائي، ومقارنة التغييرات، وفحص النسخ.

Static site in `docs/`. Word lists (410+ entries, 1,100+ alternatives) live in `docs/words.js`; one line per word. Detection, auto-fix, diff and overlap logic live in `docs/engine.js`.

فحص النسخ يقارن نصك بالمصادر التي تلصقينها أنتِ فقط، ولا يبحث في الإنترنت. والأداة لا تثبت من كتب النص، فبرامج كشف الذكاء الاصطناعي كلها تخطئ.

The copied-text check compares only against the sources you paste; it does not search the web. No tool can prove who wrote a text.

## التشغيل محلياً / Run locally

```bash
cd docs
python3 -m http.server 8000
```

ثم افتحي / then open http://localhost:8000

## الاختبارات / Tests

```bash
node test/engine.test.js
```

## تفعيل النشر (مرة واحدة)

في GitHub افتحي المستودع، ثم **Settings** ثم **Pages**. في **Build and deployment** اختاري **Deploy from a branch**، ثم الفرع `main` والمجلد `/docs`، واضغطي **Save**. بعد دقيقة أو دقيقتين يعمل الرابط أعلاه.

## تعديل معلومات المطوّرة

كل المعلومات في ملف `docs/developer.js`: الاسم، والقسم، والروابط، وتاريخ الإصدار. الصورة `docs/developer.jpg`، وشعار الكلية `docs/college.png`.

## الترخيص / License

CC BY-SA 4.0. قوائم العلامات مأخوذة ومعدّلة من صفحتي ويكيبيديا [Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing) و [Plagiarism](https://en.wikipedia.org/wiki/Wikipedia:Plagiarism). الخطوط IBM Plex Sans Arabic و Reem Kufi برخصة SIL Open Font License.

تطوير: نادية محمود حسين، قسم علوم الحاسوب، كلية العلوم، الجامعة المستنصرية.
