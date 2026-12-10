/* ========== أساسيات ========== */
const app = document.getElementById("app");
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[
        c
      ])
  );
const shuf = (a) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const AR = /[؀-ۿ]/;
const PRAISE = [
  "برافو عليك! 🎉",
  "ممتاز يا بطل! 🌟",
  "كفو عليك! 👏",
  "صح عليك! 💪",
  "رهيب! كمّل كذا 🚀",
];
const OOPS = [
  "قريب! ركّز شوي 🙂",
  "ولا يهمك، جرّب اللي بعده 💡",
  "مو مشكلة، نتعلم من الغلط 🌱",
];
const rnd = (a) => a[(Math.random() * a.length) | 0];
function speak(t) {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = "en-GB";
    u.rate = 0.85;
    speechSynthesis.speak(u);
  } catch (e) {}
}
const GL = (k, d) => {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : d;
  } catch (e) {
    return d;
  }
};
const GS = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {}
};
const pad = (n) => String(n).padStart(2, "0");
const dstr = (d) =>
  d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const today = () => dstr(new Date());
const addDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return dstr(d);
};
const weekOf = () => {
  const d = new Date();
  d.setDate(d.getDate() - d.getDay());
  return dstr(d);
};
const starHTML = (n) =>
  `<span class="stars" aria-label="${n} من 3 نجوم">${"★".repeat( n )}<i>${"★".repeat(3 - n)}</i></span>`;
const bindSay = () =>
  app
    .querySelectorAll("[data-say]")
    .forEach((b) => (b.onclick = () => speak(b.dataset.say)));
const $ = (id) => document.getElementById(id);
const blank = (s) => s.replace(/_{3,}/, "<u>&nbsp;&nbsp;?&nbsp;&nbsp;</u>");
const norm = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[.!?,;:]+$/, "")
    .replace(/\s+/g, " ")
    .trim();

/* ========== الطلاب (الملفات الشخصية) ========== */
const GRADES = [
  "الأول الابتدائي",
  "الثاني الابتدائي",
  "الثالث الابتدائي",
  "الرابع الابتدائي",
  "الخامس الابتدائي",
  "السادس الابتدائي",
  "الأول المتوسط",
  "الثاني المتوسط",
  "الثالث المتوسط",
  "الأول الثانوي",
  "الثاني الثانوي",
  "الثالث الثانوي",
];
const AVS = ["🦁", "🐯", "🦊", "🐼", "🐨", "🐸", "🦉", "🐬", "🦄", "🐝"];
let profiles = GL("tt4-profiles", []),
  cur = GL("tt4-cur", "");
let P = profiles.find((p) => p.id === cur) || profiles[0] || null;
if (P) cur = P.id;
const K = (n, id = cur) => "tt4-" + n + "@" + id;
const saveProfiles = () => {
  GS("tt4-profiles", profiles);
  GS("tt4-cur", cur);
};
function useProfile(id) {
  cur = id;
  P = profiles.find((p) => p.id === id);
  saveProfiles();
  loadPlayer();
  drawMe();
}
function drawMe() {
  const me = $("me");
  if (!P) {
    me.innerHTML = "";
    return;
  }
  me.innerHTML = `<span class="av">${P.av}</span><span><b>${esc( P.n )}</b><small>${ P.pl ? PL_NAMES[Math.max(0, P.pl.r)] + " · " + xp().t + " XP" : "لم يُحدد المستوى" }</small></span>`;
}
$("me").onclick = () => go("profile");

/* ========== النقاط والسلسلة ========== */
const GOAL = 50;
function xp() {
  const x = GL(K("xp"), { t: 0, d: "", n: 0, w: "", wn: 0 });
  if (x.d !== today()) {
    x.d = today();
    x.n = 0;
  }
  if (x.w !== weekOf()) {
    x.w = weekOf();
    x.wn = 0;
  }
  return x;
}
function addXP(n) {
  const x = xp();
  x.t += n;
  x.n += n;
  x.wn += n;
  GS(K("xp"), x);
  bump();
}
const weekPts = (id) => {
  const x = GL(K("xp", id), { w: "", wn: 0 });
  return x.w === weekOf() ? x.wn : 0;
};
function streakNow() {
  const s = GL(K("streak"), { n: 0, last: "" });
  return s.last === today() || s.last === addDays(-1) ? s.n : 0;
}
function bump() {
  const s = GL(K("streak"), { n: 0, last: "" }),
    t = today();
  if (s.last === t) return;
  s.n = s.last === addDays(-1) ? s.n + 1 : 1;
  s.last = t;
  GS(K("streak"), s);
}
const point = () => addXP(10);

/* ========== محرك الأسئلة العام ========== أنواع: mc · fill · listen(say) · order(w) · type(a + pic/ar) · أي سؤال فيه p يعرض نص قراءة فوقه */
const ans = (q) => (q.a !== undefined ? q.a : q.k === "order" ? q.w : q.o[0]);
function runQuiz(Q, o) {
  let n = 0,
    right = 0;
  function show() {
    const q = Q[n],
      a = ans(q);
    let pick = null;
    const qt = q.q || "";
    const isEn = qt && !AR.test(qt.replace(/<[^>]+>/g, ""));
    let body = q.p
      ? `<div class="passage"><button class="say" data-say="${esc( q.p )}" aria-label="استمع للنص">🔊</button><p class="en">${esc( q.p )}</p></div>`
      : "";
    const tag =
      (q.rev
        ? '<span class="tag rev">مراجعة</span>'
        : q.sk
        ? `<span class="tag">${q.sk}</span>`
        : "") + (q.pg ? `<span class="tag">📖 ص ${q.pg}</span>` : "");
    if (q.k === "order") {
      const words = q.w.split(" ");
      let sh = shuf(words);
      if (sh.join(" ") === q.w && words.length > 1) sh = sh.reverse();
      body += `<p class="q">رتّب الكلمات وكوّن جملة صحيحة ${tag}</p>${ q.ar ? `<p class="sub">${esc(q.ar)}</p>` : "" }<div class="line" id="ln"></div><div class="pool" id="pl">${sh .map( (w) => `<button class="chip" data-w="${esc(w)}">${esc(w)}</button>` ) .join("")}</div>`;
    } else if (q.k === "fillin") {
      body += `<p class="q ${isEn ? "en" : ""}">${blank( qt )} ${tag}</p><input id="ty" class="typein en" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="اكتب الجواب">`;
    } else if (q.k === "type") {
      body += `<p class="q">اكتب الكلمة بالإنجليزي ${tag}</p><div style="text-align:center">${ q.pic ? `<p class="big">${q.pic}</p>` : "" }<p style="font-size:22px;margin:0 0 10px">${esc(q.ar)}</p></div> <input id="ty" class="typein en" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="اكتب الكلمة"><div class="row" style="justify-content:center;margin-top:8px"><button class="ghost" id="hint">💡 تلميح: أول حرف</button></div>`;
    } else {
      const opts = shuf(q.o);
      body += `${q.pic ? `<p class="big">${q.pic}</p>` : ""}${ q.k === "listen" ? `<p class="q">${ qt || "اسمع واختر الجواب الصحيح" } ${tag}</p><div class="row" style="justify-content:center;margin:0 0 16px"><button class="go" id="play">🔊 اسمع</button></div>` : `<p class="q ${isEn ? "en" : ""}">${ q.k === "fill" ? blank(qt) : qt } ${tag}</p>` } <div class="opts">${opts .map( (x) => `<button class="opt ${AR.test(x) ? "" : "en"}" data-o="${esc( x )}">${esc(x)}</button>` ) .join("")}</div>`;
    }
    app.innerHTML = `<div class="crumb"><button class="ghost" id="bk">✕ خروج</button><span style="flex:1"></span><span class="en">${ n + 1 } / ${Q.length}</span></div><div class="bar"><i style="width:${ (n / Q.length) * 100 }%"></i></div> <div class="card">${body}<div id="fb"></div><div class="row"><button class="go" id="chk" disabled>تحقّق</button></div></div>`;
    $("bk").onclick = o.back;
    bindSay();
    const chk = $("chk");
    if (q.k === "listen") {
      $("play").onclick = () => speak(q.say);
      setTimeout(() => speak(q.say), 250);
    }
    if (q.k === "order") {
      const ln = $("ln");
      app.querySelectorAll(".chip").forEach(
        (c) =>
          (c.onclick = () => {
            if (chk.dataset.done) return;
            (c.parentNode.id === "pl" ? ln : $("pl")).appendChild(c);
            chk.disabled = !ln.children.length;
          })
      );
    } else if (q.k === "type" || q.k === "fillin") {
      const ty = $("ty");
      ty.oninput = () => (chk.disabled = !ty.value.trim());
      ty.onkeydown = (e) => {
        if (e.key === "Enter" && !chk.disabled) chk.click();
      };
      if ($("hint"))
        $("hint").onclick = () => {
          if (!ty.value) ty.value = a[0];
          ty.focus();
          chk.disabled = false;
        };
    } else
      app.querySelectorAll(".opt").forEach(
        (b) =>
          (b.onclick = () => {
            if (chk.dataset.done) return;
            app
              .querySelectorAll(".opt")
              .forEach((x) => x.classList.remove("sel"));
            b.classList.add("sel");
            pick = b.dataset.o;
            chk.disabled = false;
          })
      );
    chk.onclick = () => {
      if (chk.dataset.done) {
        n++;
        return n < Q.length ? show() : o.done(right, Q.length);
      }
      let ok;
      if (q.k === "order")
        ok = [...$("ln").children].map((c) => c.dataset.w).join(" ") === q.w;
      else if (q.k === "type" || q.k === "fillin") {
        const v = norm($("ty").value);
        ok = String(a)
          .split(/\s*\/\s*/)
          .some((x) => norm(x) === v);
        $("ty").disabled = true;
      } else {
        ok = pick === a;
        app.querySelectorAll(".opt").forEach((b) => {
          if (b.dataset.o === a) b.classList.add("ok");
          else if (b.dataset.o === pick) b.classList.add("no");
        });
      }
      if (ok) {
        right++;
        point();
      }
      if (o.onAnswer) o.onAnswer(q, ok);
      const fb = $("fb");
      fb.className = "fb " + (ok ? "ok" : "no");
      fb.innerHTML = `<b>${ok ? rnd(PRAISE) : rnd(OOPS)}</b>${ ok ? "" : `الجواب الصحيح: <span class="en"><b>${esc(a)}</b></span><br>` }${q.h ? esc(q.h) : ""}`;
      if (!AR.test(a))
        speak(
          q.k === "fill" ? qt.replace(/_{3,}/, a) : q.k === "order" ? q.w : a
        );
      chk.dataset.done = 1;
      chk.disabled = false;
      chk.textContent = n + 1 < Q.length ? "التالي ←" : "النتيجة 🏁";
    };
  }
  show();
}
function resultCard(right, total, o) {
  const p = right / total,
    s = p >= 0.9 ? 3 : p >= 0.7 ? 2 : p >= 0.5 ? 1 : 0;
  bump();
  app.innerHTML = `<div class="card" style="text-align:center"><p class="big">${ o.pass === false ? "💪" : s === 3 ? "🏆" : s === 2 ? "🎉" : s === 1 ? "👍" : "💪" }</p><h2>${right} من ${total}</h2>${starHTML(s)} <p>${ o.msg || (s === 3 ? "رهيب! أتقنت هذا الدرس." : s >= 1 ? "شغل حلو! عيده عشان تاخذ ٣ نجوم." : "ولا يهمك، ارجع للشرح وجرّب مرة ثانية.") }</p><p class="sub">+${right * 10} XP</p> <div class="row" style="justify-content:center"><button id="again">🔁 أعد المحاولة</button>${ o.next ? `<button class="go" id="nx">${o.nextLabel || "التالي ←"}</button>` : "" }<button id="up">${o.upLabel || "رجوع"}</button></div></div>`;
  $("again").onclick = o.again;
  $("up").onclick = o.up;
  if (o.next) $("nx").onclick = o.next;
  drawMe();
  return s;
}

/* ========== التسجيل ========== */
function onboarding(isNew) {
  document.body.classList.add("bare");
  let av = AVS[profiles.length % AVS.length];
  app.innerHTML = `<div class="card hero" style="text-align:center"><p class="big">🎓</p><h2>${ profiles.length && isNew ? "طالب جديد" : "أهلًا بك في الأكاديمية!" }</h2><p style="margin:0">خلنا نتعرف عليك، وبعدها نحدد مستواك عشان نجهّز لك دورة على مقاسك.</p></div> <form class="card" id="f"> <label class="field">اسمك<input id="nm" maxlength="24" required autocomplete="off"></label> <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:12px"> <label class="field">عمرك<select id="ag">${Array.from( { length: 13 }, (_, i) => `<option ${i + 6 === 10 ? "selected" : ""}>${i + 6}</option>` ).join("")}</select></label> <label class="field">الصف الدراسي<select id="gr">${GRADES.map( (g, i) => `<option value="${i}" ${i === 3 ? "selected" : ""}>${g}</option>` ).join("")}</select></label></div> <div class="field">اختر صورتك<div class="avs">${AVS.map( (a) => `<button type="button" data-av="${a}" class="${ a === av ? "on" : "" }" aria-label="صورة ${a}">${a}</button>` ).join("")}</div></div> <div class="row"><button class="go">التالي: تحديد المستوى ←</button>${ profiles.length ? '<button type="button" id="cx">إلغاء</button>' : "" }</div></form>`;
  app.querySelectorAll("[data-av]").forEach(
    (b) =>
      (b.onclick = () => {
        av = b.dataset.av;
        app
          .querySelectorAll("[data-av]")
          .forEach((x) => x.classList.toggle("on", x === b));
      })
  );
  if ($("cx")) $("cx").onclick = () => go("profile");
  $("f").onsubmit = (e) => {
    e.preventDefault();
    const n = $("nm").value.trim();
    if (!n) return;
    const p = {
      id: "p" + Date.now().toString(36),
      n,
      age: +$("ag").value,
      grade: +$("gr").value,
      av,
      pl: null,
      course: 0,
      at: today(),
    };
    profiles.push(p);
    useProfile(p.id);
    go("level");
  };
}

/* ========== تحديد المستوى (تكيّفي) ========== */
function placementIntro() {
  document.body.classList.add("bare");
  app.innerHTML = `<h2>اختبار تحديد المستوى 🎯</h2><p class="sub">${esc( P.n )}، هذا الاختبار يعرف مستواك الحقيقي عشان تبدأ من المكان الصح.</p> <div class="card"><h4>كيف يشتغل؟</h4> <div class="tip">الاختبار <b>يتكيّف معك</b>: إذا جاوبت صح تصعب الأسئلة، وإذا غلطت تسهل. فلا تخاف من الأسئلة الصعبة.</div> <div class="tip">يقيس أربع مهارات: <b>المفردات، القواعد، القراءة، الاستماع</b>.</div> <div class="tip">إذا ما تعرف الجواب اضغط <b>«ما أعرف»</b> ولا تخمّن. التخمين يعطيك مستوى أعلى من مستواك وتتعب في الدورة.</div> <div class="tip">جاوب بنفسك بدون مساعدة ولا مترجم، في مكان هادي، وشغّل الصوت.</div> <div class="tip">ياخذ من ١٠ إلى ١٥ دقيقة، وما يطلع لك صح أو غلط إلا في النهاية.</div> <div class="row"><button class="go" id="st">أنا جاهز، ابدأ</button>${ P.pl ? '<button id="bk">رجوع</button>' : "" }${ profiles.length > 1 ? '<button id="sw">👥 تبديل الطالب</button>' : "" }</div></div>`;
  $("st").onclick = placementRun;
  if ($("bk")) $("bk").onclick = () => go("home");
  if ($("sw")) $("sw").onclick = () => go("profile");
}
function placementRun() {
  const g = P.grade;
  let L = g < 3 ? 0 : g < 9 ? 1 : 2;
  const used = new Set(),
    st = PLQ.map(() => ({ a: 0, c: 0 })),
    sk = { v: [0, 0], g: [0, 0], r: [0, 0], l: [0, 0] },
    passed = [],
    failed = [];
  let block = [],
    bi = 0,
    count = 0,
    blocks = 0;
  const t0 = Date.now();
  function nextBlock() {
    const pool = PLQ[L].map((q, i) => ({ ...q, id: L + "-" + i })).filter(
      (q) => !used.has(q.id)
    );
    if (!pool.length) return false;
    const cnt = {};
    block = [];
    for (const q of shuf(pool).sort(
      (a, b) => (cnt[a.s] || 0) - (cnt[b.s] || 0)
    )) {
      if (block.length >= 4) break;
      if (block.filter((x) => x.s === q.s).length >= 2) continue;
      block.push(q);
      cnt[q.s] = (cnt[q.s] || 0) + 1;
    }
    if (block.length < 4)
      for (const q of pool)
        if (block.length < 4 && !block.includes(q)) block.push(q);
    block = shuf(block);
    bi = 0;
    blocks++;
    return true;
  }
  function decide() {
    const s = st[L],
      r = s.c / s.a;
    let verdict = null;
    if (s.a >= 4 && s.c === s.a) verdict = "pass";
    else if (s.a >= 4 && s.c === 0) verdict = "fail";
    else {
      const left = PLQ[L].length - s.a;
      if ((s.a < 8 || (s.a < 12 && r >= 0.55 && r < 0.75)) && left >= 2)
        return nextBlock() ? ask() : finish();
      verdict = r >= 0.7 ? "pass" : "fail";
    }
    if (verdict === "pass") {
      passed[L] = 1;
      if (L === PLQ.length - 1 || failed[L + 1]) return finish();
      L++;
    } else {
      failed[L] = 1;
      if (L === 0 || passed[L - 1]) return finish();
      L--;
    }
    if (blocks >= 10 || !nextBlock()) return finish();
    ask();
  }
  function ask() {
    const q = block[bi];
    let pick = null;
    const opts = shuf(q.o);
    count++;
    app.innerHTML = `<div class="crumb"><span>سؤال ${count}</span><span class="tag">${ SKILL_AR[q.s] }</span><span style="flex:1"></span><button class="ghost" id="ex">✕ إيقاف</button></div><div class="bar"><i style="width:${Math.min( 95, (count / 28) * 100 )}%"></i></div> <div class="card">${ q.p !== undefined ? `<div class="passage"><button class="say" data-say="${esc( PR[q.p] )}" aria-label="استمع">🔊</button><p class="en">${esc( PR[q.p] )}</p></div>` : "" }${q.pic ? `<p class="big">${q.pic}</p>` : ""} ${ q.say ? `<div class="row" style="justify-content:center;margin:0 0 10px"><button class="go" id="play">🔊 اسمع</button></div>` : "" } <p class="q en">${blank(esc(q.q))}</p><div class="opts">${opts .map( (x) => `<button class="opt en" data-o="${esc(x)}">${esc(x)}</button>` ) .join("")}<button class="opt idk" data-o="">🤷 ما أعرف</button></div> <div class="row"><button class="go" id="nx" disabled>التالي ←</button></div></div>`;
    bindSay();
    if (q.say) {
      $("play").onclick = () => speak(q.say);
      setTimeout(() => speak(q.say), 300);
    }
    $("ex").onclick = () => (P.pl ? go("home") : placementIntro());
    app.querySelectorAll(".opt").forEach(
      (b) =>
        (b.onclick = () => {
          app
            .querySelectorAll(".opt")
            .forEach((x) => x.classList.remove("sel"));
          b.classList.add("sel");
          pick = b.dataset.o;
          $("nx").disabled = false;
        })
    );
    $("nx").onclick = () => {
      used.add(q.id);
      const ok = pick === q.o[0];
      st[L].a++;
      if (ok) st[L].c++;
      sk[q.s][1]++;
      if (ok) sk[q.s][0]++;
      bi++;
      bi < block.length ? ask() : decide();
    };
  }
  function finish() {
    let r = -1;
    passed.forEach((v, i) => {
      if (v && i > r) r = i;
    });
    P.pl = {
      r,
      sk,
      d: today(),
      n: count,
      t: Math.round((Date.now() - t0) / 60000),
    };
    P.course = Math.min(r + 1, COURSE.length - 1);
    saveProfiles();
    drawMe();
    placementResult(true);
  }
  nextBlock();
  ask();
}
function placementResult(fresh) {
  document.body.classList.toggle("bare", !!fresh);
  const pl = P.pl,
    r = pl.r;
  const name = r < 0 ? "Pre-A1" : PL_NAMES[r],
    arn = r < 0 ? "بداية الطريق" : PL_AR[r],
    can =
      r < 0
        ? "لسه في بداية تعلّم الإنجليزي، وهذا ممتاز! بنبدأ معك من الأساسيات خطوة خطوة."
        : PL_CAN[r];
  const cl = COURSE[P.course];
  app.innerHTML = `<div class="card hero" style="text-align:center"><p style="margin:0">${ fresh ? "خلصت الاختبار! 🎉" : "تقرير المستوى" }</p><p class="big" style="font-size:56px;direction:ltr">${name}</p><h2 style="color:#fff">${arn}</h2> <p style="margin:0">${esc(P.n)} · ${GRADES[P.grade]} · ${pl.n} سؤال${ pl.t ? ` · ${pl.t} دقيقة` : "" }</p></div> <div class="card"><h4>وش تقدر تسوي؟</h4><p style="margin:0">${can}</p></div> <div class="card"><h4>مهاراتك</h4>${Object.keys(SKILL_AR) .map((k) => { const [c, a] = pl.sk[k]; const p = a ? Math.round((c / a) * 100) : 0; return `<div class="skill"><span>${ SKILL_AR[k] }</span><div class="bar"><i style="width:${p}%;background:${ p >= 70 ? "var(--grn)" : p >= 50 ? "var(--yel)" : "var(--red)" }"></i></div><b>${a ? p + "%" : "—"}</b></div>`; }) .join("")} <p class="note" style="margin-top:8px">النسبة من أسئلة كل مهارة اللي ظهرت لك. المهارة الأضعف ركّز عليها في الدورة.</p></div> <div class="card"><h4>دورتك 🚀</h4>بتبدأ <b>دورة <span class="badge" style="background:${ cl.col }">${cl.c}</span> ${cl.ar}</b>${ r >= COURSE.length - 1 ? " (مستواك أعلى من الدورة الحالية، فراجع فيها وتحدى نفسك؛ مستوى B2 قريبًا)" : "" }.${P.course > 0 ? "<br>والمستويات اللي قبلها مفتوحة لك للمراجعة." : ""} <div class="row"><button class="go" id="gohome">${ fresh ? "ادخل صفحتي الرئيسية ←" : "رجوع" }</button><button id="re">🔁 إعادة الاختبار</button></div></div> <p class="note">اختبار تدريبي يعطي تقدير دقيق لمستوى الطالب، وما هو شهادة رسمية.</p>`;
  $("gohome").onclick = () => {
    document.body.classList.remove("bare");
    go("home");
  };
  $("re").onclick = placementIntro;
}

/* ========== الصفحة الرئيسية ========== */
function home() {
  const x = xp(),
    nx = nextCourse(),
    cl = COURSE[nx ? nx.L : P.course],
    cp = levelProgress(nx ? nx.L : P.course),
    due = dueList().length;
  const myBook = BOOKLIST.find((b) => b.gi === P.grade) || BOOKLIST[0];
  app.innerHTML = `<div class="card hero"><div style="display:flex;gap:14px;align-items:center"><span style="font-size:54px;line-height:1">${ P.av }</span><div style="flex:1"><h2 style="color:#fff;margin:0">أهلًا ${esc( P.n )}!</h2><span>${ GRADES[P.grade] } · مستواك <span class="badge" style="background:#fff3">${ P.pl ? PL_NAMES[Math.max(0, P.pl.r)] : "—" }</span></span></div></div> <p style="margin:12px 0 2px">هدف اليوم: ${Math.min(x.n, GOAL)} / ${GOAL} XP ${ x.n >= GOAL ? "✅" : "" }</p><div class="bar" style="background:#fff3;margin:0"><i style="width:${Math.min( 100, (x.n / GOAL) * 100 )}%;background:var(--yel)"></i></div></div> <div class="stats"><div class="stat"><b>${streakNow()} 🔥</b><span>أيام متتالية</span></div><div class="stat"><b>${ x.t }</b><span>مجموع XP</span></div><div class="stat"><b>${learned()}</b><span>كلمة حفظتها</span></div></div> <button class="tile card" id="tc" style="border-color:${ cl.col }"><span class="e">🚀</span><b>${ nx ? "كمّل الدورة" : "الدورة" } <span class="badge" style="background:${cl.col}">${cl.c}</span></b> <span>${ nx ? `التالي: ${esc(COURSE[nx.L].U[nx.u].t)} · ${LESSONS[nx.i][2]}` : "خلصت كل الدورة المتاحة! 🏆" }</span><div class="bar" style="margin:10px 0 0"><i style="width:${cp}%;background:${ cl.col }"></i></div><span>${cp}% من المستوى</span></button> <div class="tiles"><button class="tile card" id="tm"><span class="e">📚</span><b>منهجي</b><span>${esc( myBook.n )} · ${esc(myBook.g)}</span></button> <button class="tile card" id="tw"><span class="e">🧠</span><b>بنك الكلمات</b><span>${due} كلمة للمراجعة اليوم</span></button></div> <div class="tiles"><button class="tile card" id="tr"><span class="e">🎯</span><b>تقرير المستوى</b><span>مهاراتك وإعادة الاختبار</span></button> <button class="tile card" id="tk"><span class="e">🏆</span><b>تحدي الأسبوع</b><span>${weekPts( cur )} XP هالأسبوع</span></button></div>`;
  $("tc").onclick = () => (nx ? go(`c${nx.L}-${nx.u}-${nx.i}`) : go("course"));
  $("tm").onclick = () =>
    go(myBook.code === "tt4" ? "cur-tt4" : "bk-" + myBook.code);
  $("tw").onclick = () => go("words");
  $("tr").onclick = () => placementResult(false);
  $("tk").onclick = () => go("week");
}

function profileView() {
  app.innerHTML = `<h2>الطلاب 👥</h2><p class="sub">كل طالب له مستواه وتقدّمه الخاص على هذا الجهاز.</p> <div class="lessons">${profiles .map( (p) => `<button class="les" data-p="${p.id}" style="${ p.id === cur ? "border-color:var(--grn)" : "" }"><span class="i" style="font-size:28px">${ p.av }</span><span class="t"><b>${esc(p.n)}</b><small>${GRADES[p.grade]} · ${ p.pl ? PL_NAMES[Math.max(0, p.pl.r)] : "لم يحدد المستوى" }</small></span>${p.id === cur ? "✅" : ""}</button>` ) .join("")}</div> <div class="row"><button class="go" id="np">＋ طالب جديد</button></div> <details class="card" style="margin-top:18px"><summary>⚙️ إعدادات ${esc( P.n )} (لولي الأمر)</summary> <label class="field" style="margin-top:12px">مستوى الدورة<select id="cl">${COURSE.map( (c, i) => `<option value="${i}" ${i === P.course ? "selected" : ""}>${c.c} — ${ c.ar }</option>` ).join("")}</select></label> <label class="field">الصف الدراسي<select id="gr">${GRADES.map( (g, i) => `<option value="${i}" ${i === P.grade ? "selected" : ""}>${g}</option>` ).join("")}</select></label> <div class="row"><button class="go" id="sv">حفظ</button><button id="del" style="color:var(--red)">حذف الطالب</button><span id="msg"></span></div></details>`;
  app.querySelectorAll("[data-p]").forEach(
    (b) =>
      (b.onclick = () => {
        useProfile(b.dataset.p);
        go(P.pl ? "home" : "level");
      })
  );
  $("np").onclick = () => onboarding(true);
  $("sv").onclick = () => {
    P.course = +$("cl").value;
    P.grade = +$("gr").value;
    saveProfiles();
    drawMe();
    $("msg").textContent = "✓ انحفظ";
  };
  let sure = false;
  $("del").onclick = () => {
    if (!sure) {
      sure = true;
      $("del").textContent = "متأكد؟ يحذف كل تقدّمه";
      return;
    }
    profiles = profiles.filter((p) => p.id !== cur);
    P = profiles[0] || null;
    cur = P ? P.id : "";
    saveProfiles();
    loadPlayer();
    drawMe();
    go("");
  };
}

/* ========== الدورة ========== */
const ck = (L, u, i) => `${L}-${u}-${i}`;
const prog = () => GL(K("course"), {});
const pct = (L, u, i) => {
  const v = prog()[ck(L, u, i)];
  return v ? v.p : -1;
};
const levelOpen = (L) => L <= P.course || levelDone(L - 1);
const levelDone = (L) =>
  L >= 0 && COURSE[L].U.every((_, u) => pct(L, u, 5) >= 80);
const unitOpen = (L, u) => levelOpen(L) && (u === 0 || pct(L, u - 1, 5) >= 80);
const lessonOpen = (L, u, i) =>
  unitOpen(L, u) && (i === 0 || pct(L, u, i - 1) >= 50);
const lessonDone = (L, u, i) => pct(L, u, i) >= (i === 5 ? 80 : 50);
function levelProgress(L) {
  let d = 0;
  COURSE[L].U.forEach((_, u) =>
    LESSONS.forEach((_, i) => {
      if (lessonDone(L, u, i)) d++;
    })
  );
  return Math.round((d / (COURSE[L].U.length * 6)) * 100);
}
function nextCourse() {
  for (let L = P.course; L < COURSE.length; L++) {
    if (!levelOpen(L)) break;
    for (let u = 0; u < COURSE[L].U.length; u++)
      for (let i = 0; i < 6; i++)
        if (!lessonDone(L, u, i) && lessonOpen(L, u, i)) return { L, u, i };
  }
  return null;
}
function courseHome(L) {
  if (L === undefined) {
    const n = nextCourse();
    L = n ? n.L : P.course;
  }
  const lv = COURSE[L],
    pr = prog();
  app.innerHTML = `<h2>الدورة 🚀</h2><div class="chips">${COURSE.map( (c, i) => `<button data-l="${i}" class="${i === L ? "on" : ""}" ${ levelOpen(i) ? "" : 'aria-disabled="true"' }>${levelOpen(i) ? "" : "🔒 "}${c.c} · ${c.ar}</button>` ).join("")}</div> <div class="card" style="border-color:${ lv.col }"><div style="display:flex;align-items:center;gap:12px"><span class="badge" style="background:${ lv.col };font-size:22px">${lv.c}</span><b style="flex:1">${lv.ar}${ L === P.course ? " · مستواك" : "" }</b><b>${levelProgress( L )}%</b></div><div class="bar" style="margin:10px 0 0"><i style="width:${levelProgress( L )}%;background:${lv.col}"></i></div> <p class="note" style="margin:8px 0 0">كل وحدة فيها ٦ دروس. تنفتح الوحدة اللي بعدها إذا جبت ٨٠٪ في اختبار الوحدة.</p></div> <div class="path">${lv.U.map((un, u) => { const open = unitOpen(L, u); return `<div class="unit ${ open ? "" : "lock" }"><div class="uh"><span class="node" style="background:${ open ? lv.col : "var(--mut)" }">${ open ? un.e : "🔒" }</span><div style="flex:1"><b><span class="en">Unit ${u + 1}: ${esc( un.t )}</span></b><small>${esc(un.ar)} · ${esc(un.G.t)}</small></div>${ pct(L, u, 5) >= 80 ? '<span style="font-size:26px">🏅</span>' : "" }</div> <div class="dots">${LESSONS.map((ls, i) => { const op = lessonOpen(L, u, i), dn = lessonDone(L, u, i), v = pr[ck(L, u, i)]; const isNow = op && !dn; return `<button data-go="c${L}-${u}-${i}" class="${ dn ? "done" : isNow ? "now" : "" }" ${op ? "" : 'aria-disabled="true"'}><span class="ic">${ op ? ls[1] : "🔒" }</span>${ls[2]}${v ? `<small>${v.p}%</small>` : ""}</button>`; }).join("")}</div></div>`; }).join("")}</div> ${ levelDone(L) ? `<div class="card cert"><p style="margin:0">🎓 شهادة إتمام</p><h3>${esc( P.n )}</h3><p style="margin:0">أتم بنجاح مستوى <b class="en">${lv.c}</b> (${ lv.ar }) في أكاديمية <span class="en">Team Together</span></p><p class="sub" style="margin:6px 0 0">${today()}</p>${ L + 1 < COURSE.length ? `<div class="row" style="justify-content:center"><button class="go" data-l="${ L + 1 }">انتقل لمستوى ${COURSE[L + 1].c} ←</button></div>` : "" }</div>` : "" }`;
  app.querySelectorAll("[data-l]").forEach(
    (b) =>
      (b.onclick = () => {
        const i = +b.dataset.l;
        if (levelOpen(i)) {
          location.hash = "course-" + i;
        }
      })
  );
  app.querySelectorAll(".dots [data-go]").forEach(
    (b) =>
      (b.onclick = () => {
        if (b.getAttribute("aria-disabled") !== "true") go(b.dataset.go);
      })
  );
}

function vocabQs(W, n = 8) {
  const out = [];
  shuf(W)
    .slice(0, n)
    .forEach((w, i) => {
      const others = shuf(W.filter((x) => x !== w)).slice(0, 2);
      const t = i % 3;
      if (t === 0)
        out.push({
          k: "mc",
          q: `وش معنى <span class="en">${esc(w[0])}</span>؟`,
          o: [w[1], ...others.map((x) => x[1])],
        });
      else if (t === 1)
        out.push({
          k: "mc",
          pic: w[2],
          q: "أي كلمة تناسب الصورة؟",
          o: [w[0], ...others.map((x) => x[0])],
        });
      else
        out.push({
          k: "listen",
          say: w[0],
          q: "اسمع واختر الكلمة",
          o: [w[0], ...others.map((x) => x[0])],
        });
    });
  return out;
}
function courseQs(un, i) {
  const W = un.W;
  if (i === 0) return vocabQs(W, 8);
  if (i === 1) return un.G.Q.map((q) => ({ ...q }));
  if (i === 2)
    return un.R.Q.map((r) => ({
      k: "mc",
      p: un.R.x,
      q: esc(r[0]),
      o: [r[1], r[2], r[3]],
    }));
  if (i === 3) {
    const E = un.G.E;
    return shuf(W)
      .slice(0, 4)
      .map((w) => {
        const o = shuf(W.filter((x) => x !== w)).slice(0, 2);
        return {
          k: "listen",
          say: w[0],
          q: "اسمع واختر الكلمة",
          o: [w[0], ...o.map((x) => x[0])],
        };
      })
      .concat(
        E.map((e) => ({
          k: "listen",
          say: e[0].replace(/ – .*/, ""),
          q: "اسمع الجملة واختر معناها",
          o: [
            e[1].replace(/ – .*/, ""),
            ...E.filter((x) => x !== e).map((x) => x[1].replace(/ – .*/, "")),
          ],
        }))
      );
  }
  if (i === 4)
    return un.O.map((s) => ({ k: "order", w: s }))
      .concat([
        {
          k: "order",
          w: un.G.E[0][0].replace(/ – .*/, "").replace(/[.!?]$/, ""),
          ar: un.G.E[0][1].replace(/ – .*/, ""),
        },
      ])
      .concat(
        shuf(W.filter((w) => /^[a-z' ]+$/.test(w[0])))
          .slice(0, 3)
          .map((w) => ({ k: "type", a: w[0], ar: w[1], pic: w[2] }))
      );
  return [];
}
const qkey = (q) =>
  (q.k === "order"
    ? "o|" + q.w
    : q.k === "type"
    ? "t|" + q.a
    : (q.say || q.q || "") + "|" + ans(q)
  ).toLowerCase();
function pickDistinct(pool, n, used = []) {
  const keys = new Set(used.map(qkey)),
    out = [];
  for (const q of shuf(pool)) {
    if (out.length >= n) break;
    const k = qkey(q);
    if (keys.has(k)) continue;
    keys.add(k);
    out.push(q);
  }
  return out;
}
function unitTest(L, u) {
  const un = COURSE[L].U[u];
  let pool = [];
  for (let i = 0; i < 5; i++) pool = pool.concat(courseQs(un, i));
  let Q = pickDistinct(pool, 12);
  const prev =
    u > 0
      ? COURSE[L].U[u - 1]
      : L > 0
      ? COURSE[L - 1].U[COURSE[L - 1].U.length - 1]
      : null;
  if (prev) {
    let pp = [];
    for (let i = 0; i < 5; i++) pp = pp.concat(courseQs(prev, i));
    Q = Q.concat(pickDistinct(pp, 3, Q).map((q) => ({ ...q, rev: 1 })));
  }
  return shuf(Q);
}
function courseLesson(L, u, i) {
  if (!lessonOpen(L, u, i)) {
    go("course-" + L);
    return;
  }
  const un = COURSE[L].U[u],
    ls = LESSONS[i],
    lv = COURSE[L],
    back = () => go("course-" + L);
  const start = () =>
    runQuiz(i === 5 ? unitTest(L, u) : courseQs(un, i), {
      back,
      done: (r, t) => finishLesson(L, u, i, r, t),
    });
  let intro = "";
  if (i === 0)
    intro = `<div class="card"><h4>🔊 اضغط على الكلمة واسمعها</h4><div class="words">${un.W.map( (w) => `<button class="w" data-say="${esc(w[0])}"><span class="e">${ w[2] }</span><span><b class="en">${esc(w[0])}</b><span>${esc( w[1] )}</span></span></button>` ).join("")}</div></div>`;
  if (i === 1)
    intro = `<div class="card"><h4>📘 <span class="en">${esc( un.G.t )}</span> — ${esc(un.G.ar)}</h4><div class="rule">${ un.G.rule }</div></div><div class="card"><h4>💬 أمثلة</h4>${un.G.E.map( (e) => `<div class="ex"><div class="s"><div class="en">${esc( e[0] )}</div><small>${esc( e[1] )}</small></div><button class="say" data-say="${esc( e[0] )}" aria-label="استمع">🔊</button></div>` ).join("")}</div>`;
  if (i === 2) {
    const glo = new Map(un.W.map((w) => [w[0].toLowerCase(), w]));
    let txt = esc(un.R.x);
    intro = `<div class="card"><h4>📙 اقرأ النص (واسمعه)</h4><div class="row" style="margin:0 0 10px"><button class="go" data-say="${esc( un.R.x )}">🔊 اسمع النص</button></div><p class="en story">${txt}</p></div> <div class="card"><h4>كلمات تساعدك</h4><div class="words">${un.W.map( (w) => `<button class="w" data-say="${esc(w[0])}"><span class="e">${ w[2] }</span><span><b class="en">${esc(w[0])}</b><span>${esc( w[1] )}</span></span></button>` ).join("")}</div></div>`;
  }
  if (i === 3)
    intro = `<div class="card"><h4>🎧 تمرين الاستماع</h4><div class="tip">شغّل الصوت. كل سؤال يتشغل تلقائيًا، وتقدر تعيده بزر «اسمع» كم مرة تبي.</div><div class="tip">حاول ما تشوف الكلمات المكتوبة قبل تسمع.</div></div>`;
  if (i === 4)
    intro = `<div class="card"><h4>✍️ تمرين الكتابة</h4><div class="tip">رتّب الكلمات وكوّن جمل صحيحة.</div><div class="tip">بعدها اكتب كلمات الوحدة بنفسك بالإنجليزي (انتبه للتهجئة).</div></div>`;
  if (i === 5)
    intro = `<div class="card"><h4>🏆 اختبار الوحدة</h4><div class="tip">أسئلة من كل دروس الوحدة، ومعها أسئلة مراجعة من الوحدة اللي قبلها.</div><div class="tip">تحتاج <b>٨٠٪</b> عشان تنفتح الوحدة اللي بعدها.</div></div>`;
  app.innerHTML = `<div class="crumb"><button class="ghost" id="bk">→ ${ lv.c }</button></div><p class="sub" style="margin:0"><span class="en">Unit ${ u + 1 }: ${esc(un.t)}</span> · ${esc(un.ar)}</p><h2>${ls[1]} ${ ls[2] } <span class="en" style="color:var(--mut);font-size:.6em">${ ls[3] }</span></h2> ${intro}<div class="row"><button class="go" id="st">${ i === 5 ? "ابدأ الاختبار" : "ابدأ التمرين" } ✏️</button></div>`;
  bindSay();
  $("bk").onclick = back;
  $("st").onclick = start;
}
function finishLesson(L, u, i, r, t) {
  const p = Math.round((r / t) * 100),
    key = ck(L, u, i),
    pr = prog();
  const old = pr[key];
  if (!old || p > old.p) {
    pr[key] = { p, d: today() };
    GS(K("course"), pr);
  }
  const pass = p >= (i === 5 ? 80 : 50);
  const n = nextCourse();
  resultCard(r, t, {
    pass: i === 5 ? pass : undefined,
    msg:
      i === 5
        ? pass
          ? `نجحت في اختبار الوحدة بنسبة ${p}% 🏅` +
            (u + 1 < COURSE[L].U.length ? " وانفتحت الوحدة اللي بعدها!" : "")
          : `جبت ${p}%. تحتاج ٨٠٪ عشان تنتقل. راجع الدروس وجرّب مرة ثانية 💪`
        : pass
        ? null
        : `جبت ${p}%. تحتاج ٥٠٪ عشان ينفتح الدرس اللي بعده.`,
    again: () => courseLesson(L, u, i),
    up: () => go("course-" + L),
    upLabel: "خريطة الدورة",
    next: pass && n ? () => go(`c${n.L}-${n.u}-${n.i}`) : null,
    nextLabel: "الدرس التالي ←",
  });
}

/* ========== منهجي (Team Together 4) ========== */
const bestOf = (k) => GL(K("best"), {})[k] || 0;
function curLessonQs(L) {
  return (L.W && L.k !== "sound" ? vocabQs(L.W, 6) : []).concat(
    (L.Q || []).map((q) => ({ ...q }))
  );
}
function curQuiz(u, li) {
  const L = u.L[li],
    seen = GL(K("seen"), {});
  const pick = (pool, n, used) => {
    const keys = new Set(used.map(qkey)),
      out = [];
    for (const q of shuf(pool).sort(
      (a, b) => (seen[qkey(a)] || 0) - (seen[qkey(b)] || 0)
    )) {
      if (out.length >= n) break;
      const k = qkey(q);
      if (keys.has(k)) continue;
      keys.add(k);
      out.push(q);
    }
    return out;
  };
  let Q;
  if (L.k === "test") {
    let pool = [];
    u.L.forEach((x) => {
      if (x.k !== "test") pool = pool.concat(curLessonQs(x));
    });
    Q = pick(pool, 12, []);
    if (u.id !== "s") {
      let sp = [];
      U[0].L.forEach((x) => {
        if (x.k !== "test") sp = sp.concat(curLessonQs(x));
      });
      Q = shuf(Q.concat(pick(sp, 2, Q).map((q) => ({ ...q, rev: 1 }))));
    }
  } else {
    const own = pick(curLessonQs(L), 99, []);
    let rev = [];
    u.L.slice(0, li).forEach((x) => {
      if (x.k !== "test") rev = rev.concat(curLessonQs(x));
    });
    Q = own.concat(pick(rev, 2, own).map((q) => ({ ...q, rev: 1 })));
  }
  Q.forEach((q) => {
    const k = qkey(q);
    seen[k] = (seen[k] || 0) + 1;
  });
  GS(K("seen"), seen);
  runQuiz(Q, {
    back: () => go("cur-" + u.id),
    done: (r, t) => {
      const p = r / t,
        s = p >= 0.9 ? 3 : p >= 0.7 ? 2 : p >= 0.5 ? 1 : 0,
        b = GL(K("best"), {});
      const key = u.id + "-" + li;
      if (s > (b[key] || 0)) {
        b[key] = s;
        GS(K("best"), b);
      }
      resultCard(r, t, {
        again: () => curQuiz(u, li),
        up: () => go("cur-" + u.id),
        upLabel: "الدروس",
        next: li + 1 < u.L.length ? () => go(`cur-${u.id}-${li + 1}`) : null,
        nextLabel: "الدرس التالي ←",
      });
    },
  });
}
function tt4Home() {
  app.innerHTML = `<div class="crumb"><button class="ghost" id="bk0">→ منهجي</button></div><h2>Team Together 4 📗</h2><p class="sub">تدريب على كتاب المدرسة <b class="en">Team Together 4</b> (Saudi Edition)، درسًا درسًا.</p> <div class="lessons">${U.map((u) => { const ready = !!u.L; const got = ready ? u.L.reduce((s, _, i) => s + bestOf(u.id + "-" + i), 0) : 0; return `<button class="les" data-u="${u.id}" ${ ready ? "" : 'aria-disabled="true"' }><span class="i en">${u.n}</span><span class="t"><b class="en">${esc( u.t )}</b><small>${esc(u.ar)} · ${esc(u.tp)}</small></span>${ ready ? `<span>⭐ ${got}/${u.L.length * 3}</span>` : "<span>قريبًا 🔒</span>" }</button>`; }).join("")}</div> <p class="note">الشرح والتمارين مكتوبة على منهج الكتاب، وما هي نسخة من صفحاته.</p>`;
  $("bk0").onclick = () => go("cur");
  app.querySelectorAll("[data-u]").forEach(
    (b) =>
      (b.onclick = () => {
        if (b.getAttribute("aria-disabled") !== "true")
          go("cur-" + b.dataset.u);
      })
  );
}
function curUnit(u) {
  app.innerHTML = `<div class="crumb"><button class="ghost" id="bk">→ Team Together 4</button></div><h2><span class="en">${ u.id === "s" ? "Starter" : "Unit " + u.n }: ${esc(u.t)}</span></h2><p class="sub">${esc( u.ar )} — كل درس يراجع معك شي من الدروس اللي قبله.</p> <div class="lessons">${u.L.map( (L, i) => `<button class="les" data-i="${i}"><span class="i">${ L.k === "test" ? "🏆" : i + 1 }</span><span class="t"><span class="en">${esc(L.t)}</span><small>${esc( L.ar )}</small></span>${starHTML(bestOf(u.id + "-" + i))}</button>` ).join("")}</div>`;
  $("bk").onclick = () => go("cur-tt4");
  app
    .querySelectorAll("[data-i]")
    .forEach((b) => (b.onclick = () => go(`cur-${u.id}-${b.dataset.i}`)));
}
function curLesson(u, li) {
  const L = u.L[li];
  if (L.k === "test") return curQuiz(u, li);
  app.innerHTML = `<div class="crumb"><button class="ghost" id="bk">→ ${ u.id === "s" ? "Starter" : "Unit " + u.n }</button></div><h2 class="en" style="text-align:start">${esc( L.t )}</h2><p class="sub">${esc(L.ar)}</p> <div class="card"><h4>📘 الشرح</h4>${L.intro}</div> ${ L.W ? `<div class="card"><h4>🔊 اضغط على الكلمة واسمعها</h4><div class="words">${L.W.map( (w) => `<button class="w" data-say="${esc(w[0])}"><span class="e">${ w[2] }</span><span><b class="en">${esc(w[0])}</b><span>${esc( w[1] )}</span></span></button>` ).join("")}</div></div>` : "" } ${ L.E ? `<div class="card"><h4>💬 أمثلة</h4>${L.E.map( (e) => `<div class="ex"><div class="s"><div class="en">${esc( e[0] )}</div><small>${esc( e[1] )}</small></div><button class="say" data-say="${esc( e[0] )}" aria-label="استمع">🔊</button></div>` ).join("")}</div>` : "" } <div class="row"><button class="go" id="st">ابدأ التدريب ✏️</button></div>`;
  bindSay();
  $("bk").onclick = () => go("cur-" + u.id);
  $("st").onclick = () => curQuiz(u, li);
}

/* ========== منهجي: كتب المدرسة ========== */
const BOOKS = {};
const BOOKLIST = [
  { code: "tt4", n: "Team Together 4", g: "الرابع الابتدائي", gi: 3, e: "📗" },
  { code: "m2", n: "اللغة الإنجليزية", g: "الثاني المتوسط", gi: 7, e: "📘" },
  { code: "m3", n: "اللغة الإنجليزية", g: "الثالث المتوسط", gi: 8, e: "📙" },
];
const loaders = {};
function loadBook(code) {
  if (BOOKS[code]) return Promise.resolve(BOOKS[code]);
  if (!loaders[code])
    loaders[code] = new Promise((res, rej) => {
      const sc = document.createElement("script");
      sc.src = `js/data-${code}.js`;
      sc.onload = () => (BOOKS[code] ? res(BOOKS[code]) : rej());
      sc.onerror = () => {
        delete loaders[code];
        rej();
      };
      document.head.appendChild(sc);
    });
  return loaders[code];
}
const mastery = () => GL(K("sg"), {});
function mstat(Q, ms) {
  let c = 0,
    w = 0;
  for (const q of Q) {
    const v = ms[q[0]];
    if (v === 1) c++;
    else if (v === 0) w++;
  }
  return {
    c,
    w,
    n: Q.length,
    p: Q.length ? Math.round((c / Q.length) * 100) : 0,
  };
}
const unitQs = (un) => un.L.flatMap((l) => l.Q);
const bq = (q, rev) =>
  q[1] === 2
    ? { k: "fillin", q: esc(q[3]), a: q[5], pg: q[2], id: q[0], rev }
    : {
        k: "mc",
        q: esc(q[3]),
        o: q[1] === 1 ? ["صح", "خطأ"] : q[4],
        a: q[5],
        pg: q[2],
        id: q[0],
        rev,
      };
const shortUnit = (n) => n.replace(/^(Unit \d+):\s*/, "$1 · ");
function curHome() {
  const mine = BOOKLIST.find((b) => b.gi === P.grade);
  const list = mine ? [mine, ...BOOKLIST.filter((b) => b !== mine)] : BOOKLIST;
  app.innerHTML = `<h2>منهجي 📚</h2><p class="sub">تدرّب على كتاب الإنجليزي حق مدرستك، وحدة وحدة ودرس درس.</p> <div class="lessons">${list .map( (b) => `<button class="les" data-b="${b.code}" style="${ b === mine ? "border-color:var(--grn)" : "" }"><span class="i" style="font-size:26px">${ b.e }</span><span class="t"><b>${esc(b.n)}</b><small>${esc(b.g)}${ b.code === "tt4" ? " · Team Together (Saudi Edition)" : " · الفصلين الأول والثاني" }</small></span>${ b === mine ? '<span class="tag" style="background:var(--grn2)">صفك</span>' : "" }</button>` ) .join("")}</div> <p class="note">أسئلة كتب المتوسط مأخوذة من صفحات الكتاب نفسها، وجنب كل سؤال رقم صفحته عشان ترجع لها.</p>`;
  app
    .querySelectorAll("[data-b]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          go(b.dataset.b === "tt4" ? "cur-tt4" : "bk-" + b.dataset.b))
    );
}
function bookRoute(code, t, u, l) {
  app.innerHTML = "<p>جاري تحميل الكتاب… 📖</p>";
  loadBook(code)
    .then((B) => {
      const T = t === undefined ? GL(K("term-" + code), 0) : +t;
      if (!B.T[T]) return bookView(code, B, 0);
      if (u === undefined) return bookView(code, B, T);
      const un = B.T[T].U[+u];
      if (!un) return bookView(code, B, T);
      if (l === undefined) return bookUnit(code, B, T, +u);
      if (l === "99" || !un.L[+l]) return bookUnit(code, B, T, +u);
      return bookLesson(code, B, T, +u, +l);
    })
    .catch(() => {
      app.innerHTML = `<div class="card">ما قدرت أحمّل الكتاب. تأكد من الإنترنت وجرّب مرة ثانية.<div class="row"><button class="go" id="rt">🔁 إعادة المحاولة</button></div></div>`;
      $("rt").onclick = () => bookRoute(code, t, u, l);
    });
}
function bookView(code, B, T) {
  GS(K("term-" + code), T);
  const ms = mastery(),
    all = B.T[T].U.flatMap(unitQs),
    st = mstat(all, ms);
  app.innerHTML = `<div class="crumb"><button class="ghost" id="bk">→ منهجي</button></div><h2>اللغة الإنجليزية · ${esc( B.g )}</h2> <div class="chips">${B.T.map( (x, i) => `<button data-t="${i}" class="${i === T ? "on" : ""}">${esc( x.t )}</button>` ).join("")}</div> <div class="card"><div style="display:flex;justify-content:space-between;gap:10px"><b>إتقانك في ${esc( B.T[T].t )}</b><b>${ st.p }%</b></div><div class="bar" style="margin:8px 0 4px"><i style="width:${ st.p }%"></i></div><small class="sub">أتقنت ${st.c} من ${st.n} سؤال${ st.w ? ` · ${st.w} تحتاج مراجعة` : "" }</small></div> <div class="lessons">${B.T[T].U.map((un, u) => { const s = mstat(unitQs(un), ms); return `<button class="les" data-u="${u}"><span class="i">${ /^Unit/.test(un.n) ? un.n.match(/\d+/)[0] : "⭐" }</span><span class="t"><b class="en" style="display:block">${esc( un.n.replace(/^Unit \d+:\s*/, "") )}</b><small>${un.L.length} دروس · ${ s.n } سؤال</small><span class="bar" style="display:block;margin:6px 0 0;height:8px"><i style="width:${ s.p }%"></i></span></span><b>${s.p}%</b></button>`; }).join("")}</div>`;
  $("bk").onclick = () => go("cur");
  app
    .querySelectorAll("[data-t]")
    .forEach((b) => (b.onclick = () => go(`bk-${code}-${b.dataset.t}`)));
  app
    .querySelectorAll("[data-u]")
    .forEach((b) => (b.onclick = () => go(`bk-${code}-${T}-${b.dataset.u}`)));
}
function bookUnit(code, B, T, u) {
  const un = B.T[T].U[u],
    ms = mastery(),
    uq = unitQs(un),
    st = mstat(uq, ms);
  app.innerHTML = `<div class="crumb"><button class="ghost" id="bk">→ ${esc( B.T[T].t )}</button></div><h2 class="en" style="text-align:start">${esc(un.n)}</h2> <div class="card"><div style="display:flex;justify-content:space-between"><b>إتقان الوحدة</b><b>${ st.p }%</b></div><div class="bar" style="margin:8px 0 4px"><i style="width:${ st.p }%"></i></div> <div class="row" style="margin-top:10px"><button class="go" id="ut">🏆 اختبار الوحدة (١٥ سؤال)</button>${ st.w ? `<button id="uw">🔁 أخطائي في الوحدة (${st.w})</button>` : "" }</div></div> <div class="lessons">${un.L.map((l, i) => { const s = mstat(l.Q, ms); const pgs = l.Q.map((q) => q[2]).filter(Boolean); return `<button class="les" data-l="${i}"><span class="i">${ s.p === 100 ? "✅" : i + 1 }</span><span class="t"><span class="en" style="display:block">${esc( l.n )}</span><small>${s.c} / ${s.n} سؤال${ pgs.length ? ` · ص ${Math.min(...pgs)}${ Math.max(...pgs) !== Math.min(...pgs) ? " إلى " + Math.max(...pgs) : "" }` : "" }</small></span><b>${s.p}%</b></button>`; }).join("")}</div>`;
  $("bk").onclick = () => go(`bk-${code}-${T}`);
  app
    .querySelectorAll("[data-l]")
    .forEach(
      (b) => (b.onclick = () => go(`bk-${code}-${T}-${u}-${b.dataset.l}`))
    );
  const back = () => bookUnit(code, B, T, u);
  $("ut").onclick = () =>
    bookQuiz(pickBook(uq, 15), back, () => $("ut") && 0, code, B, T, u, null);
  if ($("uw"))
    $("uw").onclick = () =>
      bookQuiz(
        shuf(uq.filter((q) => mastery()[q[0]] === 0)).slice(0, 15),
        back,
        null,
        code,
        B,
        T,
        u,
        null
      );
}
function pickBook(Q, n) {
  const ms = mastery(),
    seen = GL(K("sgs"), {});
  const rank = (q) => (ms[q[0]] === undefined ? 0 : ms[q[0]] === 0 ? 1 : 2);
  return shuf(Q)
    .sort((a, b) => rank(a) - rank(b) || (seen[a[0]] || 0) - (seen[b[0]] || 0))
    .slice(0, n);
}
const VOCAB_L =
  /Listen and Discuss|Vocabulary|Quick Check|Pair Work|Chant|Conversation|Reading|Language in Context|After Reading|Feelings|Body Parts|Old and New|Great White|True\/False|Listening/i;
function trainFor(code, un, l) {
  const TD = TRAIN[code] || {};
  const num = (un.n.match(/^Unit (\d+)/) || [])[1];
  if (!num) {
    const r = un.n.match(/(\d+)\s*[-–]\s*(\d+)/);
    const parts = [];
    if (r) for (let i = +r[1]; i <= +r[2]; i++) if (TD[i]) parts.push(TD[i]);
    return {
      V: shuf(parts.flatMap((p) => p.V)).slice(0, 12),
      G: parts.flatMap((p) => p.G),
      rev: true,
    };
  }
  const d = TD[num];
  if (!d) return { V: [], G: [] };
  const m = d.G.filter((g) => new RegExp("\\b(" + g.k + ")", "i").test(l.n)),
    voc = VOCAB_L.test(l.n);
  if (m.length) return { V: voc || /Workbook/.test(l.n) ? d.V : [], G: m };
  if (voc) return { V: d.V, G: [] };
  return { V: d.V, G: d.G };
}
function trainHTML(tr) {
  return (
    (tr.V.length
      ? `<div class="card"><h4>🔤 كلمات ${ tr.rev ? "للمراجعة" : "الوحدة" } (اضغط واسمع)</h4><div class="words">${tr.V.map( (w) => `<button class="w" data-say="${esc(w[0])}"><span class="e">${ w[2] }</span><span><b class="en">${esc(w[0])}</b><span>${esc( w[1] )}</span></span></button>` ).join("")}</div></div>`
      : "") +
    tr.G.map(
      (g) =>
        `<div class="card"><h4>📘 <span class="en">${esc(g.t)}</span> — ${esc( g.ar )}</h4><div class="rule">${g.r}</div>${g.E.map( (e) => `<div class="ex"><div class="s"><div class="en">${esc( e[0] )}</div><small>${esc( e[1] )}</small></div><button class="say" data-say="${esc( e[0].replace(/ – .*/, "") )}" aria-label="استمع">🔊</button></div>` ).join("")}</div>`
    ).join("")
  );
}
function trainQs(tr) {
  let Q = tr.G.flatMap((g) => g.P.map((q) => ({ ...q })));
  tr.G.forEach((g) => {
    const e = g.E[0][0];
    if (!/ – /.test(e) && e.split(" ").length <= 9)
      Q.push({ k: "order", w: e.replace(/[.!?]$/, ""), ar: g.E[0][1] });
  });
  if (tr.V.length) Q = Q.concat(vocabQs(tr.V, tr.G.length ? 3 : 6));
  return tr.rev ? shuf(Q).slice(0, 12) : Q;
}
function bookLesson(code, B, T, u, li) {
  const un = B.T[T].U[u],
    l = un.L[li],
    st = mstat(l.Q, mastery());
  const pgs = l.Q.map((q) => q[2]).filter(Boolean);
  const key = `${code}-${T}-${u}-${li}`,
    trained = !!GL(K("trd"), {})[key],
    tr = trainFor(code, un, l);
  app.innerHTML = `<div class="crumb"><button class="ghost" id="bk">→ <span class="en">${esc( shortUnit(un.n) )}</span></button></div><h2 class="en" style="text-align:start">${esc( l.n )}</h2> <h3 style="margin:18px 0 8px">١. التدريب ${ trained ? "✅" : "" }</h3><p class="sub">افهم الدرس أول: اقرأ الشرح واسمع الأمثلة، وبعدها حل تمارين التدريب.</p> ${trainHTML( tr )}<div class="row" style="margin-bottom:24px"><button class="go" id="tq">${ trained ? "🔁 أعد تمارين التدريب" : "ابدأ تمارين التدريب ✏️" }</button></div> <h3 style="margin:8px 0" id="step2">٢. أسئلة الكتاب ${trained ? "" : "🔒"}</h3> <div class="card" style="${ trained ? "" : "opacity:.6" }"><div style="display:flex;justify-content:space-between"><b>أتقنت ${ st.c } من ${st.n}</b><b>${ st.p }%</b></div><div class="bar" style="margin:8px 0"><i style="width:${ st.p }%"></i></div> ${ trained ? "" : '<div class="tip">🔒 خلّص تمارين التدريب أول، وبعدها تنفتح لك أسئلة الكتاب.</div>' } ${ pgs.length ? `<div class="tip">📖 افتح كتابك على <b>صفحة ${Math.min(...pgs)}${ Math.max(...pgs) !== Math.min(...pgs) ? " إلى " + Math.max(...pgs) : "" }</b>. بعض الأسئلة عن نصوص ومحادثات في الكتاب.</div>` : "" } <div class="row"><button class="go" id="s10" ${ trained ? "" : "disabled" }>ابدأ (${Math.min(10, st.n)} أسئلة)</button>${ st.n > 10 ? `<button id="sall" ${trained ? "" : "disabled"}>كل الأسئلة (${ st.n })</button>` : "" }${ st.w ? `<button id="sw" ${trained ? "" : "disabled"}>🔁 أخطائي (${ st.w })</button>` : "" }</div></div>`;
  bindSay();
  const back = () => bookLesson(code, B, T, u, li);
  $("bk").onclick = () => go(`bk-${code}-${T}-${u}`);
  const withRev = (Q) => {
    const prev = un.L.slice(0, li).flatMap((x) => x.Q),
      ids = new Set(Q.map((q) => q[0]));
    return Q.map((q) => bq(q)).concat(
      pickBook(
        prev.filter((q) => !ids.has(q[0])),
        2
      ).map((q) => bq(q, 1))
    );
  };
  const start10 = () =>
    bookQuiz(withRev(pickBook(l.Q, 10)), back, true, code, B, T, u, li);
  const practice = () => {
    const Q = trainQs(tr);
    if (!Q.length) {
      const d = GL(K("trd"), {});
      d[key] = 1;
      GS(K("trd"), d);
      return back();
    }
    runQuiz(Q, {
      back,
      done: (r, t) => {
        const d = GL(K("trd"), {});
        d[key] = 1;
        GS(K("trd"), d);
        resultCard(r, t, {
          msg:
            r / t >= 0.7
              ? "فهمت الدرس! انفتحت لك أسئلة الكتاب 🔓"
              : "انفتحت لك أسئلة الكتاب 🔓، بس الأفضل تراجع الشرح وتعيد التدريب.",
          again: practice,
          up: back,
          upLabel: "رجوع للدرس",
          next: start10,
          nextLabel: "ابدأ أسئلة الكتاب ←",
        });
      },
    });
  };
  $("tq").onclick = practice;
  if (!trained) return;
  $("s10").onclick = start10;
  if ($("sall"))
    $("sall").onclick = () =>
      bookQuiz(
        shuf(l.Q).map((q) => bq(q)),
        back,
        true,
        code,
        B,
        T,
        u,
        li
      );
  if ($("sw"))
    $("sw").onclick = () =>
      bookQuiz(
        shuf(l.Q.filter((q) => mastery()[q[0]] === 0)).map((q) => bq(q)),
        back,
        true,
        code,
        B,
        T,
        u,
        li
      );
}
function bookQuiz(Q, back, _x, code, B, T, u, li) {
  Q = Q.map((q) => (Array.isArray(q) ? bq(q) : q));
  if (!Q.length) return back();
  const seen = GL(K("sgs"), {});
  Q.forEach((q) => (seen[q.id] = (seen[q.id] || 0) + 1));
  GS(K("sgs"), seen);
  runQuiz(Q, {
    back,
    onAnswer: (q, ok) => {
      const ms = mastery();
      ms[q.id] = ok ? 1 : 0;
      GS(K("sg"), ms);
    },
    done: (r, t) => {
      const un = B.T[T].U[u];
      const nx = li !== null && li + 1 < un.L.length ? li + 1 : null;
      resultCard(r, t, {
        msg: r === t ? "كلها صح! رهيب 🏆" : null,
        again: back,
        up: () => go(`bk-${code}-${T}-${u}`),
        upLabel: "دروس الوحدة",
        next: nx !== null ? () => go(`bk-${code}-${T}-${u}-${nx}`) : null,
        nextLabel: "الدرس التالي ←",
      });
    },
  });
}

/* ========== بنك الكلمات ========== */
U.forEach(
  (u) =>
    u.L &&
    u.L.forEach((L) => {
      if (L.W && L.k === "vocab")
        PACKS.push({
          n: (u.id === "s" ? "Starter" : "Unit " + u.n) + ": " + L.t,
          W: L.W,
        });
    })
);
COURSE.forEach((lv) =>
  PACKS.push({ n: "🚀 دورة " + lv.c, W: lv.U.flatMap((u) => u.W) })
);
let cards = {},
  mine = [],
  pk = "all";
const GAP = [0, 1, 3, 7, 14, 30];
function loadPlayer() {
  cards = P ? GL(K("cards"), {}) : {};
  mine = P ? GL(K("mine"), []) : [];
  pk = "all";
}
const saveW = () => GS(K("cards"), cards);
const getPacks = () =>
  mine.length ? PACKS.concat([{ n: "📓 دفتري", W: mine }]) : PACKS;
function words() {
  const Ps = getPacks(),
    m = new Map();
  (pk === "all" ? Ps : [Ps[+pk] || Ps[0]]).forEach((p) =>
    p.W.forEach((w) => {
      if (!m.has(w[0])) m.set(w[0], w);
    })
  );
  return [...m.values()];
}
function allWords() {
  const m = new Map();
  getPacks().forEach((p) =>
    p.W.forEach((w) => {
      if (!m.has(w[0])) m.set(w[0], w);
    })
  );
  return [...m.values()];
}
const learned = () =>
  allWords().filter((w) => (cards[w[0]] || {}).b >= 3).length;
function dueList() {
  const t = today(),
    W = words();
  const due = W.filter((w) => cards[w[0]] && cards[w[0]].d <= t);
  const fresh = W.filter((w) => !cards[w[0]]).slice(
    0,
    Math.max(0, 8 - due.length)
  );
  return shuf(due).concat(fresh);
}
function addMine(en, ar, e) {
  en = en.trim().toLowerCase();
  ar = (ar || "").trim();
  if (!en || mine.some((w) => w[0] === en)) return false;
  mine.unshift([en, ar || "—", e || "📝"]);
  GS(K("mine"), mine);
  return true;
}
function endCard(icon, title, msg, again) {
  bump();
  drawMe();
  app.innerHTML = `<div class="card" style="text-align:center"><p class="big">${icon}</p><h2>${title}</h2><p>${msg}</p><div class="row" style="justify-content:center">${ again ? '<button id="ag">🔁 مرة ثانية</button>' : "" }<button class="go" id="bk">رجوع لبنك الكلمات</button></div></div>`;
  if (again) $("ag").onclick = again;
  $("bk").onclick = wordsHome;
}
const topBar = (i, n) =>
  `<div class="crumb"><button class="ghost" id="bk">✕ خروج</button><span style="flex:1"></span><span class="en">${ i + 1 } / ${n}</span></div><div class="bar"><i style="width:${ (i / n) * 100 }%"></i></div>`;
const MODES = [
  ["flash", "🃏", "بطاقات المراجعة", "شف الكلمة، تذكّر معناها، واقلب البطاقة."],
  ["spell", "🔤", "لعبة التهجئة", "اسمع الكلمة ورتّب حروفها."],
  ["match", "🔗", "لعبة التوصيل", "وصّل كل كلمة بمعناها بأسرع وقت."],
  ["story", "📖", "قصص قصيرة", "اقرأ واسمع، واضغط أي كلمة تعرف معناها."],
  ["around", "🏠", "سمّ اللي حولك", "تحدي اليوم: اكتب ٥ أشياء تشوفها حولك."],
  [
    "family",
    "🌳",
    "عائلات الكلمات",
    "كلمة وحدة تعطيك ثلاث: happy · unhappy · happiness",
  ],
  ["opp", "↔️", "الأضداد والمترادفات", "big عكسها small، ومرادفها large."],
  ["note", "📓", "دفتر كلماتي", "أضف كلمة سمعتها في يوتيوب أو لعبة."],
  ["week", "🏆", "تحدي الأسبوع", "نافس إخوانك: مين يجمع XP أكثر؟"],
];
function wordsHome() {
  const W = allWords(),
    wod = W[(new Date().getDate() * 7) % W.length],
    due = dueList().length,
    Ps = getPacks();
  const ar = GL(K("around"), { d: "", w: [] });
  const aroundDone = ar.d === today() && ar.w.length >= 5;
  app.innerHTML = `<h2>بنك الكلمات 🧠</h2><p class="sub">٥ دقائق كل يوم تكفي. الكلمة اللي تعرفها ترجع لك بعد أيام، واللي تغلط فيها ترجع بسرعة.</p> <div class="stats"><div class="stat"><b>${learned()}</b><span>كلمة حفظتها من ${ W.length }</span></div><div class="stat"><b>${due}</b><span>للمراجعة اليوم</span></div><div class="stat"><b>${streakNow()} 🔥</b><span>أيام متتالية</span></div></div> <div class="card" style="display:flex;gap:14px;align-items:center"><span style="font-size:46px">${ wod[2] }</span><div style="flex:1"><h4 style="margin:0">كلمة اليوم</h4><b class="en" style="font-size:24px">${esc( wod[0] )}</b> — ${esc(wod[1])}</div><button class="say" data-say="${esc( wod[0] )}" aria-label="استمع">🔊</button></div> <div class="modes">${MODES.map( (m) => `<button class="mode" data-m="${m[0]}"><b>${m[1]} ${m[2]}${ m[0] === "flash" ? ` (${due})` : "" }${m[0] === "around" && aroundDone ? " ✅" : ""}${ m[0] === "note" ? ` (${mine.length})` : "" }</b><span>${m[3]}</span></button>` ).join("")}</div> <h4 style="margin:18px 0 0">المجموعة (للبطاقات والتهجئة والتوصيل)</h4><div class="chips"><button data-p="all" class="${ pk === "all" ? "on" : "" }">كل الكلمات</button>${Ps.map( (p, i) => `<button data-p="${i}" class="${pk === String(i) ? "on" : ""}">${esc( p.n )}</button>` ).join("")}</div>`;
  bindSay();
  app.querySelectorAll("[data-p]").forEach(
    (b) =>
      (b.onclick = () => {
        pk = b.dataset.p;
        wordsHome();
      })
  );
  const F = {
    flash,
    spell,
    match,
    story: storyList,
    around,
    family: famHome,
    opp: oppHome,
    note: notebook,
    week: weekly,
  };
  app.querySelectorAll("[data-m]").forEach(
    (b) =>
      (b.onclick = () => {
        scrollTo(0, 0);
        F[b.dataset.m]();
      })
  );
}
function flash() {
  let L = dueList(),
    i = 0,
    know = 0;
  const again = new Set();
  if (!L.length)
    return endCard(
      "✅",
      "خلصت مراجعة اليوم!",
      "ارجع بكرة، أو جرّب لعبة ثانية.",
      null
    );
  function show() {
    const w = L[i];
    speak(w[0]);
    app.innerHTML =
      topBar(i, L.length) +
      `<div class="card flash"><p class="big">${ w[2] }</p><div class="w1 en">${esc( w[0] )}</div><button class="say" style="margin-top:10px" id="sp" aria-label="استمع">🔊</button><div id="back"></div> <div class="row" style="justify-content:center" id="act"><button class="go" id="flip">اقلب البطاقة 🔄</button></div></div>`;
    $("bk").onclick = wordsHome;
    $("sp").onclick = () => speak(w[0]);
    $("flip").onclick = () => {
      $("back").innerHTML = `<div class="ar">${esc(w[1])}</div>`;
      $(
        "act"
      ).innerHTML = `<button id="no">✗ ما عرفتها</button><button class="go" id="yes">✓ عرفتها</button>`;
      $("yes").onclick = () => grade(true);
      $("no").onclick = () => grade(false);
    };
  }
  function grade(ok) {
    const w = L[i],
      c = cards[w[0]] || { b: 0 };
    if (ok && !again.has(w[0])) {
      c.b = Math.min(5, c.b + 1);
      know++;
      point();
    } else if (!ok) {
      c.b = 0;
      if (!again.has(w[0])) {
        again.add(w[0]);
        L.push(w);
      }
    }
    c.d = addDays(GAP[c.b]);
    cards[w[0]] = c;
    saveW();
    i++;
    i < L.length
      ? show()
      : endCard(
          "🧠",
          `${know} كلمة عرفتها`,
          again.size
            ? `و ${again.size} كلمة بترجع لك بكرة عشان تثبت.`
            : "ولا غلطة! برافو عليك 🎉",
          null
        );
  }
  show();
}
function spell() {
  const L = shuf(words().filter((w) => /^[a-z]+$/.test(w[0]))).slice(0, 6);
  let i = 0,
    right = 0;
  if (!L.length)
    return endCard(
      "🔤",
      "ما فيه كلمات مناسبة",
      "اختر مجموعة ثانية فيها كلمات مفردة.",
      null
    );
  function show() {
    const w = L[i];
    speak(w[0]);
    app.innerHTML =
      topBar(i, L.length) +
      `<div class="card" style="text-align:center"><p class="big">${ w[2] }</p><p style="margin:0">${esc( w[1] )}</p><button class="say" id="sp" style="margin:8px 0" aria-label="استمع">🔊</button> <div class="line" id="ln" style="justify-content:center"></div><div class="pool" id="pl" style="justify-content:center">${shuf( w[0].split("") ) .map((c) => `<button class="chip" data-c="${c}">${c}</button>`) .join("")}</div><div id="fb"></div></div>`;
    $("bk").onclick = wordsHome;
    $("sp").onclick = () => speak(w[0]);
    const ln = $("ln");
    app.querySelectorAll(".chip").forEach(
      (c) =>
        (c.onclick = () => {
          if (ln.dataset.done) return;
          (c.parentNode.id === "pl" ? ln : $("pl")).appendChild(c);
          const got = [...ln.children].map((x) => x.dataset.c).join("");
          if (got.length === w[0].length) {
            ln.dataset.done = 1;
            const ok = got === w[0];
            if (ok) {
              right++;
              point();
            }
            const fb = $("fb");
            fb.className = "fb " + (ok ? "ok" : "no");
            fb.innerHTML = `<b>${ ok ? rnd(PRAISE) : 'التهجئة الصحيحة: <span class="en">' + esc(w[0]) + "</span>" }</b><div class="row" style="justify-content:center"><button class="go" id="nx">${ i + 1 < L.length ? "التالي ←" : "النتيجة" }</button></div>`;
            if (!ok) {
              const c = cards[w[0]] || { b: 0 };
              c.b = 0;
              c.d = today();
              cards[w[0]] = c;
              saveW();
            }
            $("nx").onclick = () => {
              i++;
              i < L.length
                ? show()
                : endCard(
                    "🔤",
                    `${right} من ${L.length}`,
                    right === L.length
                      ? "تهجئة كاملة! كفو 🏆"
                      : "الكلمات اللي غلطت فيها انضافت لمراجعة اليوم.",
                    spell
                  );
            };
          }
        })
    );
  }
  show();
}
function match() {
  const L = shuf(words()).slice(0, 5),
    t0 = Date.now();
  let sel = null,
    left = L.length,
    miss = 0;
  if (L.length < 2)
    return endCard("🔗", "الكلمات قليلة", "اختر مجموعة فيها كلمات أكثر.", null);
  const en = shuf(L),
    ar = shuf(L);
  app.innerHTML = `<div class="crumb"><button class="ghost" id="bk">✕ خروج</button><span style="flex:1"></span><span id="tm">0 ث</span></div> <div class="card"><p class="q" style="margin-top:0">وصّل الكلمة بمعناها</p><div class="pairs">${en .map( (w, i) => `<button class="opt en" data-m="${esc(w[0])}" data-s="e">${esc( w[0] )}</button><button class="opt" data-m="${esc(ar[i][0])}" data-s="a">${ ar[i][2] } ${esc(ar[i][1])}</button>` ) .join("")}</div></div>`;
  const tk = setInterval(() => {
    const e = $("tm");
    if (!e) return clearInterval(tk);
    e.textContent = Math.round((Date.now() - t0) / 1000) + " ث";
  }, 500);
  $("bk").onclick = () => {
    clearInterval(tk);
    wordsHome();
  };
  app.querySelectorAll(".pairs button").forEach(
    (b) =>
      (b.onclick = () => {
        app
          .querySelectorAll(".pairs .no")
          .forEach((x) => x.classList.remove("no"));
        if (!sel || sel.dataset.s === b.dataset.s) {
          if (sel) sel.classList.remove("sel");
          sel = b;
          b.classList.add("sel");
          if (b.dataset.s === "e") speak(b.dataset.m);
          return;
        }
        if (sel.dataset.m === b.dataset.m) {
          sel.classList.add("done");
          b.classList.add("done");
          speak(b.dataset.m);
          point();
          left--;
          sel = null;
          if (!left) {
            clearInterval(tk);
            const s = Math.round((Date.now() - t0) / 1000);
            endCard(
              "⚡",
              `${s} ثانية`,
              miss
                ? `غلطت ${miss} مرة. جرّب تكسر رقمك!`
                : "بدون ولا غلطة! رهيب 🎉",
              match
            );
          }
        } else {
          miss++;
          sel.classList.remove("sel");
          sel.classList.add("no");
          b.classList.add("no");
          sel = null;
        }
      })
  );
}
const quizBack = (Q, back, msg) =>
  runQuiz(Q, {
    back,
    done: (r, t) =>
      resultCard(r, t, {
        msg: r === t ? "كلها صح! برافو عليك 🎉" : msg,
        again: () => quizBack(shuf(Q), back, msg),
        up: back,
        upLabel: "رجوع",
      }),
  });
function storyList() {
  const done = GL(K("story"), {});
  app.innerHTML = `<div class="crumb"><button class="ghost" id="bk">→ بنك الكلمات</button></div><h2>قصص قصيرة 📖</h2><p class="sub">اقرأ القصة واسمعها. أي كلمة ملوّنة اضغطها تعرف معناها وتقدر تضيفها لدفترك.</p> <div class="lessons">${STORIES.map( (s, i) => `<button class="les" data-i="${i}"><span class="i">${ s.e }</span><span class="t"><span class="en">${esc(s.t)}</span><small>${esc( s.ar )}</small></span>${done[i] ? "✅" : ""}</button>` ).join("")}</div>`;
  $("bk").onclick = wordsHome;
  app
    .querySelectorAll("[data-i]")
    .forEach((b) => (b.onclick = () => story(+b.dataset.i)));
}
function story(si) {
  const S = STORIES[si],
    G = [];
  const html = esc(S.x).replace(/\[([^|\]]+)\|([^\]]+)\]/g, (m, en, ar) => {
    G.push([en, ar]);
    return `<button class="tw" data-g="${G.length - 1}">${en}</button>`;
  });
  const plain = S.x.replace(/\[([^|\]]+)\|[^\]]+\]/g, "$1");
  app.innerHTML = `<div class="crumb"><button class="ghost" id="bk">→ القصص</button></div><h2 class="en" style="text-align:start">${ S.e } ${esc(S.t)}</h2> <div class="card"><div class="row" style="margin:0 0 12px"><button class="go" id="all">🔊 اسمع القصة</button></div><p class="en story">${html}</p></div> <div class="card" id="gl" hidden></div><div class="row"><button class="go" id="qz">أسئلة الفهم ✏️</button></div>`;
  $("bk").onclick = storyList;
  $("all").onclick = () => speak(plain);
  app.querySelectorAll(".tw").forEach(
    (b) =>
      (b.onclick = () => {
        const g = G[+b.dataset.g];
        speak(g[0]);
        const gl = $("gl");
        gl.hidden = false;
        gl.innerHTML = `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1"><b class="en" style="font-size:24px">${esc( g[0] )}</b><div>${esc( g[1] )}</div></div><button class="say" id="gs" aria-label="استمع">🔊</button><button id="ga">${ mine.some((w) => w[0] === g[0].toLowerCase()) ? "✓ في دفترك" : "＋ لدفتري" }</button></div>`;
        $("gs").onclick = () => speak(g[0]);
        $("ga").onclick = (e) => {
          addMine(g[0], g[1]);
          e.target.textContent = "✓ في دفترك";
        };
      })
  );
  $("qz").onclick = () => {
    const d = GL(K("story"), {});
    d[si] = 1;
    GS(K("story"), d);
    quizBack(
      S.Q.map((q) => ({ k: "mc", p: plain, q: esc(q[0]), o: [q[1], ...q[2]] })),
      () => story(si),
      "ارجع اقرأ القصة مرة ثانية وجرّب."
    );
  };
}
function around() {
  const t = today(),
    c = AROUND[Math.floor(Date.parse(t) / 864e5) % AROUND.length];
  let st = GL(K("around"), { d: "", w: [] });
  if (st.d !== t) st = { d: t, w: [] };
  const ok = new Set(c.w.split(" "));
  function draw(msg) {
    app.innerHTML = `<div class="crumb"><button class="ghost" id="bk">→ بنك الكلمات</button></div><h2>سمّ اللي حولك ${ c.e }</h2> <div class="card"><p class="q" style="margin-top:0">تحدي اليوم: اكتب بالإنجليزي <b>٥ أشياء</b> موجودة في <b>${ c.p }</b></p> <form id="f" class="row" style="margin:0"><input id="in" class="typein en" style="flex:1;font-size:18px;text-align:start" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="e.g. ${ [...ok][0] }"><button class="go">أضف</button></form> <div id="msg">${ msg || "" }</div><div class="bar" style="margin-top:14px"><i style="width:${Math.min( 100, (st.w.length / 5) * 100 )}%"></i></div><p style="margin:0">${st.w.length} / 5 ${ st.w.length >= 5 ? "— خلصت تحدي اليوم! 🎉 وتقدر تكمّل وتزيد" : "" }</p> <div class="pool">${st.w .map( (w) => `<button class="chip" data-say="${esc(w)}">🔊 ${esc(w)}</button>` ) .join("")}</div></div> <details class="card"><summary>محتاج مساعدة؟ شوف أمثلة</summary><p class="en">${shuf( [...ok] ) .slice(0, 8) .map(esc) .join(" · ")}</p></details>`;
    $("bk").onclick = wordsHome;
    bindSay();
    $("f").onsubmit = (e) => {
      e.preventDefault();
      const v = $("in").value.trim().toLowerCase().replace(/\s+/g, " ");
      if (!v) return;
      if (st.w.includes(v))
        return draw(
          `<div class="fb no"><b>كتبتها قبل 🙂 جرّب كلمة ثانية</b></div>`
        );
      if (ok.has(v)) {
        st.w.push(v);
        GS(K("around"), st);
        point();
        speak(v);
        draw(`<div class="fb ok"><b>${rnd(PRAISE)}</b></div>`);
      } else {
        draw(
          `<div class="fb no"><b>ما لقيت «<span class="en">${esc( v )}</span>» في قائمتي.</b>تأكد من التهجئة. وإذا متأكد إنها صح، أضفها لدفترك واكتب معناها هناك.<div class="row"><button id="am">＋ أضفها لدفتري</button></div></div>`
        );
        $("am").onclick = () => {
          addMine(v, "");
          $("am").textContent = "✓ انضافت لدفترك";
        };
      }
      $("in").focus();
    };
  }
  draw();
}
function famHome() {
  app.innerHTML = `<div class="crumb"><button class="ghost" id="bk">→ بنك الكلمات</button></div><h2>عائلات الكلمات 🌳</h2> <div class="card"><h4>الفكرة</h4>نحفظ الكلمة الأم، ونضيف لها بداية أو نهاية فتعطينا كلمات جديدة:<div class="rule"><span class="en"><b>un-</b></span> = عكس ← <span class="en">unhappy</span><br><span class="en"><b>-ful</b></span> = فيه ← <span class="en">helpful</span> · <span class="en"><b>-less</b></span> = بدون ← <span class="en">useless</span><br><span class="en"><b>-ness</b></span> = اسم ← <span class="en">kindness</span> · <span class="en"><b>-ly</b></span> = كيف ← <span class="en">happily</span> · <span class="en"><b>-er</b></span> = الشخص ← <span class="en">player</span></div></div> ${FAMS.map( (f) => `<div class="card"><h4><span class="en">🌱 ${ f[0] }</span> <small style="color:var(--mut)">— ${ f[1] }</small></h4><div class="words">${f[2] .map( (x) => `<button class="w" data-say="${x[0]}"><span><b class="en">${x[0]}</b><span>${x[1]}</span></span></button>` ) .join("")}</div></div>` ).join("")} <div class="row"><button class="go" id="qz">اختبر نفسك ✏️</button></div>`;
  $("bk").onclick = wordsHome;
  bindSay();
  $("qz").onclick = () =>
    quizBack(
      shuf(FAMQ)
        .slice(0, 6)
        .map((q) => ({ k: "fill", q: esc(q[0]), o: [q[1], ...q[2]] })),
      famHome,
      "راجع العائلات وجرّب مرة ثانية."
    );
}
function oppHome() {
  app.innerHTML = `<div class="crumb"><button class="ghost" id="bk">→ بنك الكلمات</button></div><h2>الأضداد والمترادفات ↔️</h2> <div class="card"><h4>↔️ الأضداد (عكس)</h4><div class="words">${OPP.map( (o) => `<button class="w" data-say="${o[0]}, ${o[2]}"><span><b class="en">${o[0]} ↔ ${o[2]}</b><span>${o[1]} ↔ ${o[3]}</span></span></button>` ).join("")}</div></div> <div class="card"><h4>🟰 المترادفات (نفس المعنى)</h4><div class="words">${SYN.map( (o) => `<button class="w" data-say="${o[0]}, ${o[1]}"><span><b class="en">${o[0]} = ${o[1]}</b><span>${o[2]}</span></span></button>` ).join("")}</div></div> <div class="row"><button class="go" id="qz">العب: عكس أو مرادف ✏️</button></div>`;
  $("bk").onclick = wordsHome;
  bindSay();
  $("qz").onclick = () => {
    const Q = [];
    shuf(OPP)
      .slice(0, 5)
      .forEach((o) =>
        Q.push({
          k: "mc",
          q: `وش <b>عكس</b> كلمة <span class="en">${o[0]}</span>؟`,
          o: [
            o[2],
            ...shuf(OPP.filter((x) => x !== o))
              .slice(0, 2)
              .map((x) => x[2]),
          ],
        })
      );
    shuf(SYN)
      .slice(0, 4)
      .forEach((o) =>
        Q.push({
          k: "mc",
          q: `وش <b>مرادف</b> كلمة <span class="en">${o[0]}</span>؟`,
          o: [
            o[1],
            ...shuf(SYN.filter((x) => x !== o))
              .slice(0, 2)
              .map((x) => x[1]),
          ],
        })
      );
    quizBack(shuf(Q), oppHome, "راجع القائمة وجرّب مرة ثانية.");
  };
}
function notebook() {
  let del = null;
  function draw(msg) {
    app.innerHTML = `<div class="crumb"><button class="ghost" id="bk">→ بنك الكلمات</button></div><h2>دفتر كلماتي 📓</h2><p class="sub">سمعت كلمة جديدة في يوتيوب أو لعبة أو المدرسة؟ اكتبها هنا وتدخل في البطاقات والألعاب تلقائيًا.</p> <form class="card" id="f"><div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px"><label class="field">بالإنجليزي<input id="en" class="en" autocomplete="off" autocapitalize="none" spellcheck="false" required></label><label class="field">معناها بالعربي<input id="ar" autocomplete="off" required></label></div> <div class="row" style="margin:0"><button class="go">＋ أضف لدفتري</button><span id="msg">${ msg || "" }</span></div></form> ${ mine.length ? `<div class="lessons">${mine .map( (w, i) => `<div class="les card" style="margin:0"><span class="i">${ w[2] }</span><span class="t"><b class="en">${esc(w[0])}</b><small>${esc( w[1] )}</small></span><button class="say" data-say="${esc( w[0] )}" aria-label="استمع">🔊</button><button data-d="${i}" style="${ del === i ? "border-color:var(--red);color:var(--red)" : "" }">${del === i ? "متأكد؟ احذف" : "🗑️"}</button></div>` ) .join("")}</div>` : '<div class="card" style="text-align:center;color:var(--mut)">دفترك فاضي. أول كلمة تضيفها تبدأ فيها مجموعتك الخاصة ✨</div>' }`;
    $("bk").onclick = wordsHome;
    bindSay();
    $("f").onsubmit = (e) => {
      e.preventDefault();
      const en = $("en").value,
        ar = $("ar").value;
      if (!/^[a-zA-Z' -]+$/.test(en.trim()))
        return draw("اكتب الكلمة بحروف إنجليزية");
      del = null;
      draw(addMine(en, ar) ? "✓ انضافت! 🎉" : "الكلمة موجودة في دفترك من قبل");
      speak(en);
    };
    app.querySelectorAll("[data-d]").forEach(
      (b) =>
        (b.onclick = () => {
          const i = +b.dataset.d;
          if (del !== i) {
            del = i;
            return draw();
          }
          mine.splice(i, 1);
          GS(K("mine"), mine);
          del = null;
          draw("انحذفت الكلمة");
        })
    );
  }
  draw();
}
function weekly() {
  scrollTo(0, 0);
  const rank = profiles
      .map((p) => ({ ...p, s: weekPts(p.id) }))
      .sort((a, b) => b.s - a.s),
    top = Math.max(1, rank[0].s),
    med = ["🥇", "🥈", "🥉"];
  app.innerHTML = `<div class="crumb"><button class="ghost" id="bk">→ بنك الكلمات</button></div><h2>تحدي الأسبوع 🏆</h2> <p class="sub">كل جواب صح في الدورة ومنهجي وبنك الكلمات = 10 XP. التحدي يبدأ من جديد كل أحد.</p> <div class="card">${rank .map( (p, i) => `<div class="ex" style="flex-wrap:wrap"><span style="font-size:26px;width:36px">${ med[i] || "⭐" }</span><span style="font-size:26px">${ p.av }</span><div class="s"><b>${esc(p.n)}${ p.id === cur ? " (أنت)" : "" }</b><div class="bar" style="margin:4px 0 0"><i style="width:${ (p.s / top) * 100 }%"></i></div></div><b style="font-size:20px;white-space:nowrap">${ p.s } XP</b></div>` ) .join("")}</div> <div class="row"><button id="pp">👥 الطلاب / إضافة طالب</button></div> <div class="card" style="margin-top:14px"><h4>📤 تنافسون من أجهزة مختلفة؟</h4>انسخ نتيجتك وأرسلها في قروب العائلة.<div class="row"><button class="go" id="cp">📋 انسخ نتيجتي</button></div><div id="cpo"></div></div>`;
  $("bk").onclick = wordsHome;
  $("pp").onclick = () => go("profile");
  $("cp").onclick = async (e) => {
    const t = `🏆 تحدي الأسبوع – أكاديمية Team Together\n${P.n}: ${weekPts( cur )} XP · 🔥 ${streakNow()} يوم متتالي\nمستواي: ${ P.pl ? PL_NAMES[Math.max(0, P.pl.r)] : "—" } · حفظت ${learned()} كلمة 🧠`;
    try {
      await navigator.clipboard.writeText(t);
      e.target.textContent = "✓ انسخت! الصقها في الواتساب";
    } catch (err) {
      $(
        "cpo"
      ).innerHTML = `<div class="fb ok" style="white-space:pre-line">${esc( t )}</div>انسخ النص من فوق`;
    }
  };
}

/* ========== التنقل ========== */
function go(h) {
  if (location.hash === "#" + h) route();
  else location.hash = h;
}
function setNav(sec) {
  document
    .querySelectorAll("nav [data-go]")
    .forEach((b) => b.classList.toggle("on", b.dataset.go === sec));
}
document
  .querySelectorAll("nav [data-go]")
  .forEach((b) => (b.onclick = () => go(b.dataset.go)));
function route() {
  scrollTo(0, 0);
  const h = location.hash.slice(1);
  document.body.classList.remove("bare");
  drawMe();
  if (!P) return onboarding(false);
  if (h === "profile") {
    setNav("");
    return profileView();
  }
  if (h === "level" || !P.pl) return placementIntro();
  let m;
  if (h === "course" || (m = h.match(/^course-(\d)$/))) {
    setNav("course");
    return courseHome(m ? +m[1] : undefined);
  }
  if ((m = h.match(/^c(\d)-(\d)-(\d)$/))) {
    setNav("course");
    const [L, u, i] = [+m[1], +m[2], +m[3]];
    if (COURSE[L] && COURSE[L].U[u] && LESSONS[i]) return courseLesson(L, u, i);
  }
  if (h === "cur") {
    setNav("cur");
    return curHome();
  }
  if (h === "cur-tt4") {
    setNav("cur");
    return tt4Home();
  }
  if ((m = h.match(/^bk-(m\d)(?:-(\d))?(?:-(\d+))?(?:-(\d+))?$/))) {
    setNav("cur");
    return bookRoute(m[1], m[2], m[3], m[4]);
  }
  if ((m = h.match(/^cur-([s0-9])(?:-(\d+))?$/))) {
    setNav("cur");
    const u = U.find((x) => x.id === m[1] && x.L);
    if (u) {
      if (m[2] !== undefined && u.L[+m[2]]) return curLesson(u, +m[2]);
      return curUnit(u);
    }
  }
  if (h === "words") {
    setNav("words");
    return wordsHome();
  }
  if (h === "week") {
    setNav("words");
    return weekly();
  }
  setNav("home");
  home();
}
addEventListener("hashchange", route);
loadPlayer();
drawMe();
route();
