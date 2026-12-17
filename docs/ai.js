/*
 * إعادة الصياغة بالذكاء الاصطناعي (Gemini من Google).
 * المفتاح يُحفظ في متصفح المستخدم فقط ويُرسل مباشرة إلى Google.
 * AI paraphrasing via the Gemini API. The key stays in the user's browser.
 */
(function (root) {
  'use strict';
  var BASE = 'https://generativelanguage.googleapis.com/v1beta';

  var LEVELS = {
    light: 'Make light changes: keep most of the sentence structure, change word choice and phrasing so the text reads naturally.',
    medium: 'Rewrite each sentence with new wording and a different sentence structure.',
    strong: 'Rewrite thoroughly: restructure sentences, change their order inside each paragraph where it reads better, and use completely new wording.'
  };

  function systemPrompt(level, tone) {
    return [
      'You are an expert academic editor. Paraphrase the text the user sends.',
      LEVELS[level] || LEVELS.medium,
      'Strict rules:',
      '1. Keep the exact meaning. Do not add, remove, soften or exaggerate any idea, claim, fact or opinion.',
      '2. Keep every number, date, name, place, unit, statistic, formula and technical or scientific term exactly as written.',
      '3. Keep every citation and reference exactly as written, e.g. (Smith, 2020) or [12], attached to the same idea.',
      '4. Keep text inside quotation marks unchanged.',
      '5. Write in the same language as the input. Keep the same paragraph breaks.',
      '6. ' + (tone === 'simple' ? 'Use clear, simple wording.' : 'Use a formal academic tone.'),
      '7. Avoid typical AI phrasing: no "delve", "pivotal", "crucial", "tapestry", "testament", "showcase", "foster", "seamless", "moreover", "furthermore", "in conclusion", no "not only... but also", and no em dashes.',
      '8. Reply with the paraphrased text only. No title, no notes, no quotation marks around it, no Markdown.'
    ].join('\n');
  }

  function getKey() { try { return localStorage.getItem('nassi.geminiKey') || ''; } catch (e) { return ''; } }
  function setKey(k) { try { if (k) localStorage.setItem('nassi.geminiKey', k); else localStorage.removeItem('nassi.geminiKey'); } catch (e) { /* ignore */ } }
  function getModel() { try { return localStorage.getItem('nassi.geminiModel') || ''; } catch (e) { return ''; } }
  function setModel(m) { try { if (m) localStorage.setItem('nassi.geminiModel', m); else localStorage.removeItem('nassi.geminiModel'); } catch (e) { /* ignore */ } }

  function apiError(res, body) {
    var msg = (body && body.error && body.error.message) || ('HTTP ' + res.status);
    var e = new Error(msg); e.status = res.status; return e;
  }

  function versionScore(name) {
    var m = name.match(/gemini-(\d+(?:\.\d+)?)/);
    return m ? parseFloat(m[1]) : 0;
  }

  /** Pick the newest fast text model this key can use. */
  function pickModel(key) {
    return fetch(BASE + '/models?pageSize=200&key=' + encodeURIComponent(key)).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        if (!res.ok) throw apiError(res, body);
        var models = (body.models || []).filter(function (m) {
          return (m.supportedGenerationMethods || []).indexOf('generateContent') !== -1 &&
            /gemini/.test(m.name) && !/(image|tts|audio|live|embedding|vision|robotics|computer|exp|preview|lite)/i.test(m.name);
        });
        if (!models.length) {
          models = (body.models || []).filter(function (m) {
            return (m.supportedGenerationMethods || []).indexOf('generateContent') !== -1 && /gemini/.test(m.name) &&
              !/(image|tts|audio|live|embedding)/i.test(m.name);
          });
        }
        if (!models.length) throw new Error('No Gemini text model is available for this key.');
        models.sort(function (a, b) {
          var fa = /flash/.test(a.name) ? 1 : 0, fb = /flash/.test(b.name) ? 1 : 0;
          return (fb - fa) || (versionScore(b.name) - versionScore(a.name));
        });
        return models[0].name; // e.g. "models/gemini-x.y-flash"
      });
    });
  }

  function ensureModel(key) {
    var m = getModel();
    if (m) return Promise.resolve(m);
    return pickModel(key).then(function (name) { setModel(name); return name; });
  }

  function generate(key, model, system, text) {
    var url = BASE + '/' + model + ':generateContent?key=' + encodeURIComponent(key);
    var body = {
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: text }] }],
      generationConfig: { temperature: 0.7 }
    };
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!res.ok) throw apiError(res, data);
          var c = data.candidates && data.candidates[0];
          var out = c && c.content && (c.content.parts || []).map(function (p) { return p.text || ''; }).join('');
          if (!out) throw new Error((c && c.finishReason) ? 'Empty answer (' + c.finishReason + ')' : 'Empty answer');
          return out.trim();
        });
      });
  }

  /** Split long text into chunks of whole paragraphs (about maxWords each). */
  function chunks(text, maxWords) {
    var paras = text.split(/(\n\s*\n)/);
    var out = [], cur = '', words = 0;
    for (var i = 0; i < paras.length; i++) {
      var p = paras[i], w = (p.match(/\S+/g) || []).length;
      if (cur && words + w > maxWords && !/^\n\s*\n$/.test(p)) { out.push(cur); cur = ''; words = 0; }
      cur += p; words += w;
    }
    if (cur.trim()) out.push(cur);
    return out;
  }

  /**
   * Paraphrase text. opts: { level: 'light'|'medium'|'strong', tone: 'academic'|'simple', onProgress(done, total) }
   */
  function paraphrase(text, opts) {
    opts = opts || {};
    var key = getKey();
    if (!key) return Promise.reject(Object.assign(new Error('NO_KEY'), { code: 'NO_KEY' }));
    var sys = systemPrompt(opts.level || 'medium', opts.tone || 'academic');
    var parts = chunks(text, 900);
    var results = [];
    return ensureModel(key).then(function (model) {
      var p = Promise.resolve();
      parts.forEach(function (part, i) {
        p = p.then(function () {
          var lead = (part.match(/^\s*/) || [''])[0], trail = (part.match(/\s*$/) || [''])[0];
          if (!part.trim()) { results.push(part); return; }
          return generate(key, model, sys, part.trim()).catch(function (e) {
            // The saved model may have been retired: pick again once.
            if (e.status === 404 || e.status === 400 && /model/i.test(e.message)) {
              setModel('');
              return pickModel(key).then(function (m2) { setModel(m2); model = m2; return generate(key, m2, sys, part.trim()); });
            }
            throw e;
          }).then(function (out) {
            results.push(lead + out + trail);
            if (opts.onProgress) opts.onProgress(i + 1, parts.length);
          });
        });
      });
      return p.then(function () { return results.join(''); });
    });
  }

  /** Check a key: lists models and remembers the best one. */
  function testKey(key) {
    return pickModel(key).then(function (name) { setKey(key); setModel(name); return name; });
  }

  var AI = { paraphrase: paraphrase, testKey: testKey, getKey: getKey, setKey: setKey, getModel: getModel, setModel: setModel, chunks: chunks };
  if (typeof module !== 'undefined' && module.exports) module.exports = AI;
  else root.NassiAI = AI;
})(typeof window !== 'undefined' ? window : this);
