/* readAloud: reads out the page, nothing more and nothing less.
   It speaks the textContent of the visible elements marked data-read inside the page's
   [data-read-root], in DOM order, so speech can never drift from what is on screen.
   Only the information is marked: titles, headings, paragraphs, checklist items, quotes, natives,
   swaps. Source lines, photo credits, subtitles, placeholders, links and controls are not marked,
   so they are never read.
   Voice: each passage is looked up, by a hash of its exact on-screen text, among the clips recorded
   from that same text by guide-build-kit/tools/voice (audio/voice/, listed in audio/voice-manifest.js).
   A passage with no clip (new or live text, or a clip that fails to load) is spoken by the browser's
   Web Speech API instead, so the words are always the page's own: no added narration. */
(function () {
  'use strict';
  var NYBG = window.NYBG, h = NYBG.h;
  var synth = window.speechSynthesis || null;
  var canSynth = !!(synth && window.SpeechSynthesisUtterance);

  /* ---------- recorded clips ---------- */
  var voice = NYBG.voice || null; // set by audio/voice-manifest.js (generated); absent = browser voice only
  var clipSet = null;
  function clips() {
    if (clipSet) return clipSet;
    clipSet = {};
    if (voice && voice.keys) voice.keys.split(' ').forEach(function (k) { if (k) clipSet[k] = true; });
    return clipSet;
  }
  /* cyrb53 hash of the text with whitespace collapsed. guide-build-kit/tools/voice/make_voice.mjs
     names the clip files with the same function: change one, change the other. */
  function clipKey(text) {
    var str = String(text).replace(/\s+/g, ' ').trim();
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  function clipUrl(text) {
    var k = clipKey(text);
    return clips()[k] ? (voice.dir || 'audio/voice/') + k + '.' + (voice.ext || 'mp3') : null;
  }
  var canClip = !!(voice && voice.keys && window.Audio);
  var supported = canSynth || canClip;
  var audio = null;     // one element for the whole app: once a tap has started it, later clips may follow
  var preloader = null; // fetches the next clip while this one plays
  function audioEl() {
    if (!audio) { audio = new Audio(); audio.preload = 'auto'; }
    return audio;
  }
  function quiet() {
    if (!audio) return;
    audio.onended = audio.onerror = null;
    try { audio.pause(); } catch (e) { /* ignore */ }
  }

  /* ---------- the speech controller (one at a time for the whole app) ---------- */
  var session = null; // {owner, parts:[{el,text}], i, paused, utter}
  var listeners = [];
  function emit() { listeners.forEach(function (fn) { fn(session); }); }

  function pickVoice() {
    if (!canSynth) return null;
    var vs = synth.getVoices() || [];
    var en = vs.filter(function (v) { return /^en(-|_|$)/i.test(v.lang); });
    // Local voices avoid Chrome's cut-off of long utterances on network voices.
    return en.filter(function (v) { return v.localService && /en[-_]US/i.test(v.lang); })[0] ||
      en.filter(function (v) { return v.localService; })[0] || en[0] || null;
  }

  function mark(el) {
    document.querySelectorAll('.is-reading').forEach(function (x) { x.classList.remove('is-reading'); });
    if (!el) return;
    el.classList.add('is-reading');
    try { el.scrollIntoView({ block: 'center', behavior: NYBG.reducedMotion() ? 'auto' : 'smooth' }); } catch (e) { el.scrollIntoView(); }
  }

  function speakPart(s) {
    if (session !== s) return;
    if (s.i >= s.parts.length) { finish(s); return; }
    var part = s.parts[s.i];
    if (!part.el.isConnected) { finish(s); return; }
    // Read the element's text as it is now, so a late update (e.g. a live count) is spoken as shown.
    var text = part.el.textContent.replace(/\s+/g, ' ').trim() || part.text;
    mark(part.el);
    var url = canClip ? clipUrl(text) : null;
    if (url) playClip(s, url, text); else speakSynth(s, text);
    emit();
  }

  function next(s) { if (session === s) { s.i++; speakPart(s); } }

  /* A recorded clip. If it cannot load, the browser voice reads this one passage instead. */
  function playClip(s, url, text) {
    var a = audioEl();
    s.mode = 'clip';
    s.utter = null;
    a.onended = function () { next(s); };
    a.onerror = function () { if (session === s) speakSynth(s, text); };
    a.src = url;
    var p = a.play();
    if (p && p.catch) p.catch(function (err) {
      if (session !== s || s.mode !== 'clip' || a.src.indexOf(url) < 0) return;
      // Autoplay without a tap (e.g. "read each stop aloud when I arrive") can be refused.
      if (err && err.name === 'NotAllowedError') { s.blocked = true; finish(s); }
    });
    var after = s.parts[s.i + 1];
    var nextUrl = after && clipUrl(after.text);
    if (nextUrl) {
      if (!preloader) { preloader = new Audio(); preloader.preload = 'auto'; }
      preloader.src = nextUrl;
    }
  }

  function speakSynth(s, text) {
    if (!canSynth) { next(s); return; }
    quiet();
    s.mode = 'synth';
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    var v = pickVoice();
    if (v) u.voice = v;
    u.onend = function () { if (session === s && s.utter === u) next(s); };
    u.onerror = function (ev) {
      if (session !== s || s.utter !== u) return;
      if (ev && (ev.error === 'not-allowed' || ev.error === 'audio-busy' || ev.error === 'synthesis-unavailable')) { s.blocked = true; finish(s); return; }
      if (ev && (ev.error === 'interrupted' || ev.error === 'canceled')) return;
      next(s);
    };
    s.utter = u; // keep a reference: some browsers drop events of collected utterances
    synth.speak(u);
  }

  function finish(s) {
    if (session !== s) return;
    var blocked = s.blocked;
    session = null;
    quiet();
    mark(null);
    emit();
    if (blocked && s.owner && s.owner.onBlocked) s.owner.onBlocked();
  }

  /* Visible, non-nested data-read elements of a page root, in DOM order. */
  function collect(root, player) {
    var all = Array.prototype.slice.call(root.querySelectorAll('[data-read]'));
    return all.filter(function (el) {
      if (player && player.contains(el)) return false;
      if (el.querySelector('[data-read]')) return false;
      if (el.closest('[hidden]') || el.getClientRects().length === 0) return false;
      var cs = window.getComputedStyle(el);
      return cs.visibility !== 'hidden' && cs.display !== 'none';
    }).map(function (el) {
      return { el: el, text: el.textContent.replace(/\s+/g, ' ').trim() };
    }).filter(function (p) { return p.text; });
  }

  NYBG.speech = {
    supported: supported,
    start: function (owner, parts) {
      if (!supported) return;
      NYBG.speech.stop();
      if (!parts.length) return;
      session = { owner: owner, parts: parts, i: 0, paused: false, mode: null };
      if (canSynth) synth.cancel();
      speakPart(session);
    },
    pause: function () {
      if (!session || session.paused) return;
      session.paused = true;
      if (session.mode === 'clip') { try { audio.pause(); } catch (e) { /* ignore */ } }
      else synth.pause();
      emit();
    },
    resume: function () {
      if (!session || !session.paused) return;
      var s = session;
      s.paused = false;
      if (s.mode === 'clip') {
        var p = audio.play();
        if (p && p.catch) p.catch(function () { /* stays where it is; play can be tapped again */ });
        emit();
        return;
      }
      synth.resume();
      emit();
      // Some engines (Android Chrome) cannot resume: speak the current part again.
      setTimeout(function () { if (session === s && !s.paused && !synth.speaking) { synth.cancel(); speakPart(s); } }, 300);
    },
    stop: function () {
      if (!session) return;
      session = null;
      quiet();
      try { if (canSynth) synth.cancel(); } catch (e) { /* ignore */ }
      mark(null);
      emit();
    },
    session: function () { return session; },
    clipUrl: function (text) { return canClip ? clipUrl(text) : null; },
    subscribe: function (fn) { listeners.push(fn); return function () { listeners = listeners.filter(function (x) { return x !== fn; }); }; },
    collect: collect
  };
  if (canSynth && synth.addEventListener) synth.addEventListener('voiceschanged', function () { /* voices load lazily */ });
  window.addEventListener('pagehide', function () { NYBG.speech.stop(); });

  /* ---------- the player ---------- */
  NYBG.components.readAloud = function () {
    var IDLE = '';
    var bar = h('div');
    var status = h('span', { class: 'player-status', 'aria-live': 'polite' }, supported ? IDLE : 'Read-aloud is not supported in this browser');
    var play = h('button', { type: 'button', class: 'player-play', 'aria-label': 'Read this page aloud', disabled: !supported },
      h('span', { class: 'i-play' }, NYBG.glyph('play')),
      h('span', { class: 'i-pause' }, NYBG.icon('pause', 20, { style: 'stroke-width: 2.6' })));
    var stop = h('button', { type: 'button', class: 'player-stop', 'aria-label': 'Stop reading' }, NYBG.glyph('stop', 14));
    var el = h('div', { class: 'player', role: 'group', 'aria-label': 'Read this page aloud' },
      play,
      h('div', { class: 'player-mid' },
        h('span', { class: 'player-title' }, 'Listen to this page'),
        h('div', { class: 'player-bar', 'aria-hidden': 'true' }, bar),
        status),
      stop);

    var me = {
      onBlocked: function () { status.textContent = 'Tap play to listen'; }
    };

    function start() {
      var root = el.closest('[data-read-root]') || document.body;
      NYBG.speech.start(me, collect(root, el));
    }

    play.addEventListener('click', function () {
      var s = NYBG.speech.session();
      if (s && s.owner === me) { if (s.paused) NYBG.speech.resume(); else NYBG.speech.pause(); }
      else start();
    });
    stop.addEventListener('click', function () { NYBG.speech.stop(); play.focus(); });

    var wasConnected = false;
    var unsub = NYBG.speech.subscribe(function (s) {
      if (el.isConnected) wasConnected = true;
      else { if (wasConnected) unsub(); return; }
      var mine = s && s.owner === me;
      el.classList.toggle('is-active', !!mine);
      el.classList.toggle('is-speaking', !!(mine && !s.paused));
      play.setAttribute('aria-label', mine ? (s.paused ? 'Resume reading' : 'Pause reading') : 'Read this page aloud');
      if (mine) {
        status.textContent = s.paused ? 'Paused' : 'Reading part ' + (s.i + 1) + ' of ' + s.parts.length;
        bar.style.width = Math.round((s.i + 1) / s.parts.length * 100) + '%';
      } else {
        if (status.textContent !== 'Tap play to listen') status.textContent = supported ? IDLE : 'Read-aloud is not supported in this browser';
        bar.style.width = '0';
      }
    });

    el.nybgStart = start; // used by "Read each stop aloud when I arrive"
    return el;
  };
})();
