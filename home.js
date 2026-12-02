/*
  QuorumCivic home page behavior: the finding, the roll-call board, your own
  three, the screenshot strip and the mobile sticky store bar.

  The board reads data/roll-call.json, a snapshot of the House Clerk's (and,
  when it voted, the Senate's) own roll-call file written by
  scripts/snapshot_roll_call.py. Nothing on it is computed beyond counting.

  The ZIP lookup calls the share-domain API (CORS is granted to
  quorumcivic.app and www.quorumcivic.app on exactly this route); the call is
  stateless and the ZIP is never stored or logged server-side. The browser
  remembers it in localStorage (qc_zip) so a returning visitor sees their
  members without retyping. No event ever carries the ZIP or any location
  property; that is a privacy contract shared with the share pages.

  Store-button clicks are NOT tracked here. Every store link carries
  data-store/data-placement, and analytics.js owns the store_link_click event
  plus the per-placement campaign tokens.
*/
(function () {
  'use strict';

  var ZIP_API = 'https://share.quorumcivic.app/api/district/by-zip?zip=';
  var MEMBER_URL = 'https://share.quorumcivic.app/member/';
  var ZIP_KEY = 'qc_zip';
  var VOTE_WORD = { Y: 'Yea', N: 'Nay', P: 'Present', NV: 'Not voting' };

  function $(id) { return document.getElementById(id); }

  function capture(event, props) {
    if (window.posthog && typeof window.posthog.capture === 'function') {
      window.posthog.capture(event, props || {});
    }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function longDate(iso) {
    var d = new Date(String(iso).slice(0, 10) + 'T12:00:00');
    return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }

  // Clerk spelling ("H R 185") to the citation people read ("H.R. 185").
  function citation(measure) {
    var m = /^([A-Z ]+?)\s*(\d+)$/.exec(String(measure || '').trim());
    if (!m) return measure || '';
    var t = { 'H R': 'H.R.', 'H RES': 'H.Res.', 'H J RES': 'H.J.Res.', 'H CON RES': 'H.Con.Res.',
              'S': 'S.', 'S RES': 'S.Res.', 'S J RES': 'S.J.Res.', 'S CON RES': 'S.Con.Res.' }[m[1]];
    return (t || m[1]) + ' ' + m[2];
  }

  // ── Finding: the feed's #1 story ──────────────────────────────────────────
  // The API returns the same fields the /s/ receipt page renders, so the
  // finding and its destination cannot disagree. Every failure path leaves
  // the static product headline in place. The receipt link carries explicit
  // utm_ params, which the receipt page's attribution gives precedence.
  (function () {
    var h1 = $('finding-headline');
    if (!h1) return;

    fetch('https://share.quorumcivic.app/api/feed/top-story')
      .then(function (res) { return res.ok ? res.json() : Promise.reject(res.status); })
      .then(function (data) {
        var s = data && data.story;
        if (!s || !s.headline || !s.receipt_url) return;

        h1.textContent = s.headline;
        // the static board explainer stays only when the feed is down
        $('finding-dek').textContent = s.dek || '';
        $('finding-dek').hidden = !s.dek;

        var source = String(s.source_line || '').replace(/^source:\s*/i, '').toLowerCase()
          .replace(/(^|\s)(\S)/g, function (m, sp, c) { return sp + c.toUpperCase(); });
        var parts = [];
        if (source) parts.push('Source: ' + source);
        if (s.data_as_of) parts.push('as of ' + longDate(s.data_as_of));
        if (parts.length) { $('finding-source').textContent = parts.join(', '); $('finding-source').hidden = false; }

        var link = $('finding-link');
        link.href = s.receipt_url
          + (s.receipt_url.indexOf('?') === -1 ? '?' : '&')
          + 'utm_source=quorumcivic.app&utm_medium=apex_hero';
        link.addEventListener('click', function () {
          capture('web_hero_finding_click', { story_uid: s.story_uid });
        });
        $('finding-more').hidden = false;
        capture('web_hero_finding_shown', { story_uid: s.story_uid });
      })
      .catch(function () { /* the product headline stays */ });
  })();

  // ── Board + your own three ────────────────────────────────────────────────
  (function () {
    var board = $('board');
    var form = $('zip-form');
    if (!board || !form) return;
    var input = $('zip-input');
    var btn = $('zip-btn');
    var out = $('zip-out');
    var cta = $('zip-cta');
    var ctaLine = $('zip-cta-line');
    var senateWrap = $('senate');
    var senateBoard = $('senate-board');

    var snap = null;      // data/roll-call.json once loaded
    var result = null;    // last successful ZIP lookup
    var snapFailed = false;

    function savedZip() {
      try { return window.localStorage.getItem(ZIP_KEY) || ''; } catch (e) { return ''; }
    }
    function saveZip(z) {
      try { window.localStorage.setItem(ZIP_KEY, z); } catch (e) {}
    }
    function forgetZip() {
      try { window.localStorage.removeItem(ZIP_KEY); } catch (e) {}
    }

    // One square per member, ordered by vote then state, never by party.
    function drawBoard(el, members, keyOf) {
      var order = { Y: 0, N: 1, P: 2, NV: 3 };
      var sorted = members.slice().sort(function (a, b) {
        return order[a[1]] - order[b[1]] || (a[2] < b[2] ? -1 : a[2] > b[2] ? 1 : 0);
      });
      var frag = document.createDocumentFragment();
      sorted.forEach(function (m) {
        var sq = document.createElement('i');
        sq.className = 'sq ' + (m[1] === 'Y' ? 'y' : m[1] === 'N' ? 'n' : 'nv');
        sq.setAttribute('data-key', keyOf(m));
        frag.appendChild(sq);
      });
      el.textContent = '';
      el.classList.remove('is-empty', 'found');
      el.appendChild(frag);
    }

    function light(el, keys) {
      var hit = false;
      Array.prototype.forEach.call(el.querySelectorAll('.sq.me'), function (sq) { sq.classList.remove('me'); });
      keys.forEach(function (k) {
        var sq = el.querySelector('.sq[data-key="' + k + '"]');
        if (sq) { sq.classList.add('me'); hit = true; }
      });
      el.classList.toggle('found', hit);
    }

    function senKey(last, state) { return (String(last) + '|' + String(state)).toUpperCase(); }

    function loadBoard() {
      fetch('data/roll-call.json')
        .then(function (res) { return res.ok ? res.json() : Promise.reject(res.status); })
        .then(function (data) {
          var h = data && data.house;
          if (!h || !h.members || !h.members.length) return Promise.reject('empty');
          snap = data;
          var cite = citation(h.measure);
          var outcome = /fail/i.test(h.result) ? 'failed' : 'passed';
          $('board-vote').innerHTML = '<b>' + esc(cite) + '</b>' + (h.title ? ', ' + esc(h.title) : '')
            + ', ' + outcome + ' ' + h.totals.yea + ' to ' + h.totals.nay + ' on ' + esc(longDate(h.date)) + '.';
          $('t-yea').textContent = h.totals.yea;
          $('t-nay').textContent = h.totals.nay;
          $('t-nv').textContent = h.totals.present + h.totals.not_voting;
          $('tally').hidden = false;
          drawBoard(board, h.members, function (m) { return m[0]; });
          board.setAttribute('aria-label', 'House roll call ' + h.roll + ' on ' + cite + ': '
            + h.totals.yea + ' yea, ' + h.totals.nay + ' nay, '
            + (h.totals.present + h.totals.not_voting) + ' present or not voting. One square per member, ordered by vote.');
          $('board-source').innerHTML = 'Source: <a href="' + esc(h.source) + '">Office of the Clerk, roll call '
            + h.roll + '</a>, as of ' + esc(longDate(data.as_of)) + '.';
          $('band-asof').textContent = 'Updated ' + longDate(data.as_of);
          if (result) renderThree();
        })
        .catch(function () {
          snapFailed = true;
          board.classList.add('is-empty');
          board.textContent = 'The roll-call record didn’t load. Your own three still appear below.';
          board.setAttribute('aria-label', 'The roll-call record did not load.');
          $('board-vote').textContent = 'The latest House passage vote is unavailable right now.';
        });
    }

    function voteLine(position, cite, chamberNote) {
      if (!position) return 'No vote on record for ' + esc(cite) + chamberNote + '.';
      return 'Voted <b>' + VOTE_WORD[position] + '</b> on ' + esc(cite) + chamberNote + '.';
    }

    function renderThree() {
      var reps = (result.districts || []).filter(function (d) { return d.display_name; });
      var senators = (result.senators || []).filter(function (s) { return s.display_name; });
      var h = snap && snap.house;
      var sen = snap && snap.senate;
      var cite = h ? citation(h.measure) : '';

      var houseVotes = {};
      if (h) h.members.forEach(function (m) { houseVotes[m[0]] = m[1]; });
      var senVotes = {};
      if (sen) sen.members.forEach(function (m) { senVotes[senKey(m[0], m[2])] = m[1]; });

      function card(p, seat, vote) {
        var name = esc(p.display_name);
        if (p.bioguide_id) name = '<a href="' + MEMBER_URL + encodeURIComponent(p.bioguide_id) + '">' + name + '</a>';
        return '<div class="member"><span class="mark" aria-hidden="true"></span><div>'
          + '<div class="member-name">' + name + '</div>'
          + '<div class="member-seat">' + seat + '</div>'
          + (vote ? '<div class="member-vote">' + vote + '</div>' : '')
          + '</div></div>';
      }

      var html = '<div class="members">';
      reps.forEach(function (d) {
        var atLarge = d.district === '0' || d.district === 'At-Large';
        var seat = 'Representative, ' + esc(d.state) + (atLarge ? ' At-Large' : '-' + esc(d.district))
          + (d.party ? ', ' + esc(d.party) : '');
        html += card(d, seat, h ? voteLine(houseVotes[d.bioguide_id], cite, '') : '');
      });
      senators.forEach(function (s) {
        var seat = 'Senator, ' + esc(s.state) + (s.party ? ', ' + esc(s.party) : '');
        var vote = '';
        if (sen) vote = voteLine(senVotes[senKey(s.last_name, s.state)], cite, ' in the Senate');
        else if (h) vote = 'No recorded Senate vote on ' + esc(cite) + '.';
        html += card(s, seat, vote);
      });
      html += '</div>';

      var ctx = [];
      if (reps.length > 1) ctx.push('This ZIP crosses district lines, so every representative it touches is shown.');
      if (!reps.length) ctx.push('No representative came back for this ZIP; both senators still did.');
      ctx.push('<button type="button" id="zip-clear">Not your ZIP? Clear it</button>');
      html += '<p class="three-ctx">' + ctx.join(' ') + '</p>';
      out.innerHTML = html;
      $('three-intro').textContent = h
        ? 'How the people who vote in your name voted on ' + cite + '.'
        : 'The people who vote in your name.';
      $('zip-clear').addEventListener('click', reset);

      if (h) light(board, reps.map(function (d) { return d.bioguide_id; }).filter(Boolean));
      if (sen) {
        senateWrap.hidden = false;
        $('senate-vote').innerHTML = 'The Senate on ' + esc(cite) + ': ' + sen.totals.yea + ' to '
          + sen.totals.nay + ', ' + esc(longDate(sen.date)) + '. <a href="' + esc(sen.source) + '">Senate roll call ' + sen.roll + '</a>.';
        drawBoard(senateBoard, sen.members, function (m) { return senKey(m[0], m[2]); });
        senateBoard.setAttribute('aria-label', 'Senate roll call ' + sen.roll + ': ' + sen.totals.yea
          + ' yea, ' + sen.totals.nay + ' nay. Your senators are highlighted.');
        light(senateBoard, senators.map(function (s) { return senKey(s.last_name, s.state); }));
      }

      ctaLine.textContent = reps.length === 1
        ? 'Every vote ' + reps[0].display_name + ' has cast, plus their funders and trades, free in the app.'
        : 'Every vote your members cast, plus their funders and trades, free in the app.';
      cta.hidden = false;
    }

    function message(text, isErr) {
      out.innerHTML = '<p class="three-msg' + (isErr ? ' err' : '') + '"' + (isErr ? ' role="alert"' : '') + '>' + text + '</p>';
    }

    function busy(on) {
      btn.disabled = on;
      btn.textContent = on ? 'Finding…' : 'Find my three';
    }

    var idleHtml = out.innerHTML; // the three labeled, empty slots

    function reset() {
      forgetZip();
      result = null;
      input.value = '';
      out.innerHTML = idleHtml;
      cta.hidden = true;
      senateWrap.hidden = true;
      light(board, []);
      $('three-intro').textContent = 'One representative and two senators vote in your name. Enter your ZIP above to see who they are and how they voted.';
      input.focus();
    }

    function lookup(z, auto) {
      busy(true);
      message('Finding your representative and senators…');
      fetch(ZIP_API + encodeURIComponent(z))
        .then(function (res) { return res.ok ? res.json() : Promise.reject(res.status); })
        .then(function (data) {
          var members = (data.districts || []).length + (data.senators || []).length;
          capture('web_zip_resolved', {
            found: members > 0,
            members: members,
            multi_district: (data.districts || []).length > 1,
            auto: !!auto
          });
          if (!members) {
            message('That ZIP didn’t match a congressional district. Check the five digits and try again.', true);
            cta.hidden = false;
            return;
          }
          saveZip(z);
          result = data;
          renderThree();
          if (!auto) $('three').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        })
        .catch(function () {
          message('The lookup didn’t go through. Try again in a moment, or find your members in the app.', true);
          cta.hidden = false;
        })
        .then(function () { busy(false); });
    }

    var zipErr = $('zip-err');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var z = (input.value || '').replace(/\D/g, '');
      var bad = z.length !== 5;
      zipErr.hidden = !bad; // the error sits under the field, where the eye is
      input.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad) { input.focus(); zipErr.scrollIntoView({ block: 'nearest' }); return; }
      capture('web_zip_submitted');
      lookup(z, false);
    });

    loadBoard();

    // A visitor who already told us their ZIP sees their members immediately.
    var remembered = savedZip();
    if (/^\d{5}$/.test(remembered)) {
      input.value = remembered;
      lookup(remembered, true);
    }
  })();

  // ── Screenshot strip: buttons for pointer users, swipe for touch ─────────
  (function () {
    var strip = $('shots');
    var prev = $('shots-prev');
    var next = $('shots-next');
    if (!strip || !prev || !next) return;
    function step() {
      var phone = strip.querySelector('.phone');
      return phone ? (phone.getBoundingClientRect().width + 28) * 2 : 400;
    }
    function sync() {
      prev.disabled = strip.scrollLeft <= 4;
      next.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4;
    }
    prev.addEventListener('click', function () { strip.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next.addEventListener('click', function () { strip.scrollBy({ left: step(), behavior: 'smooth' }); });
    strip.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync, { passive: true });
    sync();
  })();

  // ── Sticky store bar ──────────────────────────────────────────────────────
  // Appears only after real scroll, and steps aside whenever any other store
  // button is on screen, so CTAs never stack. CSS limits it to phones. Plain
  // rect math on scroll rather than IntersectionObserver: one pass per scroll
  // event on a static page costs nothing, and observers don't deliver when
  // the page is backgrounded.
  (function () {
    var bar = $('sticky-bar');
    if (!bar) return;
    var scrolledEnough = false;

    function otherStoreButtonOnScreen() {
      var links = document.querySelectorAll('a[data-store]');
      for (var i = 0; i < links.length; i++) {
        var el = links[i];
        if (bar.contains(el) || el.offsetParent === null) continue;
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) return true;
      }
      // the ZIP field is the page's primary action; never cover it
      var z = $('zip-form').getBoundingClientRect();
      return z.top < window.innerHeight && z.bottom > 0;
    }

    function sync() {
      if (!scrolledEnough) {
        scrolledEnough =
          window.scrollY > Math.min(600, document.body.scrollHeight * 0.3);
      }
      var show = scrolledEnough && !otherStoreButtonOnScreen();
      bar.classList.toggle('show', show);
      bar.setAttribute('aria-hidden', show ? 'false' : 'true');
      document.body.classList.toggle('has-sticky', show);
    }

    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync, { passive: true });
  })();
})();
