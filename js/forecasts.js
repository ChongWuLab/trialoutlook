// TrialOutlook trial forecasts: probabilities and verbatim rationales of the adjudicated trials.

(async function () {
  const rows = await loadJSON("data/forecasts.json");
  const M = [
    ["gpt5", "GPT 5 reasoning expert", "GPT 5"],
    ["opus", "Claude Opus 5.5 reasoning expert", "Opus 5.5"],
    ["fable", "Claude Fable 5.2 reasoning expert", "Fable 5.2"],
    ["opus_zs", "Claude Opus 5.5 zero shot", "Opus 5.5 zero shot"],
    ["gpt_zs", "GPT 6.1 Sol zero shot", "GPT 6.1 zero shot"],
  ];
  const GROUP = { benchmark: "Benchmark trials", initial: "Initial cohort" };
  const NOTE = {
    benchmark: "Forecasts locked on 6 Nov 2026, except Claude Fable 5.2, which was run on 18 and 19 Nov 2026, when 16 of the 45 outcomes were already public.",
    initial: "GPT 5 reasoning expert only. These forecasts come from the current prompt version, run in Nov 2026 on the dossiers built in Jul 2026, after the outcomes were public.",
  };
  const right = (p, r) => (p >= 0.5) === (r.outcome === "success");
  // escaped text; markdown links of the source text become real links
  const rich = (s) => esc(s).replace(/\[([^\[\]]+)\]\((https?:\/\/[^\s()]+(?:\([^\s()]*\)[^\s()]*)*)\)/g,
    '<a href="$2" target="_blank" rel="noopener nofollow">$1</a>');

  function chip(r, id, short) {
    const f = r.f[id];
    if (!f) return `<span class="fp none"></span>`;
    const ok = right(f.p, r);
    return `<span class="fp ${ok ? "" : "wrong"}"><i>${short}</i>${f.p.toFixed(2)}<em class="sr">${ok ? " correct" : " incorrect"}</em></span>`;
  }
  function reason(r, [id, name]) {
    const f = r.f[id];
    if (!f) return "";
    const ok = right(f.p, r);
    const body = id === "gpt5"
      ? f.why.map((w, i) => `<p><b>Run ${i + 1} · ${w.p.toFixed(2)}</b> ${rich(w.t)}</p>`).join("")
      : f.why.length > 1 ? `<ol>${f.why.map((w) => `<li>${rich(w)}</li>`).join("")}</ol>` : `<p>${rich(f.why[0])}</p>`;
    return `<section class="why"><h4>${name}<span class="${ok ? "ok" : "bad"}">${f.p.toFixed(2)} · predicted ${f.p >= 0.5 ? "success" : "failure"} ${ok ? "✓" : "✗"}</span></h4>${body}</section>`;
  }
  function fill(d, r) {
    if (d.dataset.done) return;
    d.dataset.done = 1;
    d.insertAdjacentHTML("beforeend", `<div class="ftbody">
      <p class="ftmeta">${nctLink(r.nct)} · ${esc(r.sponsor)}<br><b>Outcome:</b> ${esc(r.evidence)}
        ${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">Source ↗</a>` : ""}</p>
      ${M.map((m) => reason(r, m)).join("")}</div>`);
  }

  const list = document.getElementById("list"), cnt = document.getElementById("count");
  const q = document.getElementById("q"), out = document.getElementById("f-outcome"), ph = document.getElementById("f-phase");
  [...new Set(rows.map((r) => r.phase))].sort().forEach((v) => ph.insertAdjacentHTML("beforeend", `<option value="${v}">Phase ${v}</option>`));
  const byId = Object.fromEntries(rows.map((r) => [r.nct, r]));

  function draw() {
    const s = q.value.trim().toLowerCase();
    const keep = rows.filter((r) => (!ph.value || r.phase === ph.value) && (!out.value || r.outcome === out.value) &&
      (!s || [r.nct, r.intervention, r.sponsor, r.evidence].join(" ").toLowerCase().includes(s)));
    list.innerHTML = ["benchmark", "initial"].map((g) => {
      const G = keep.filter((r) => r.group === g).sort((a, b) => b.date.localeCompare(a.date));
      if (!G.length) return "";
      return `<h2 class="fth">${GROUP[g]} <span>${G.length} trials</span></h2><p class="note ftnote">${NOTE[g]}</p>
        <div class="ftlist">${G.map((r) => `<details class="ft" id="${r.nct}"><summary>
          <span class="ftid"><span class="mono">${r.nct}</span><small>Phase ${r.phase}</small><small>${fmtDate(r.date)}</small></span>
          <span class="ftname">${esc(r.intervention)}<small>${esc(r.sponsor)}</small></span>
          ${pill(r.outcome === "failure" ? "Failure" : "Success", r.outcome === "failure" ? "fail" : "success")}
          <span class="fps ${g}">${(g === "benchmark" ? M : M.slice(0, 1)).map((m) => chip(r, m[0], m[2])).join("")}</span>
        </summary></details>`).join("")}</div>`;
    }).join("") || `<p class="note">No trial matches.</p>`;
    cnt.textContent = `${keep.length} trials`;
  }
  list.addEventListener("toggle", (e) => { if (e.target.open) fill(e.target, byId[e.target.id]); }, true);
  [q, ph, out].forEach((e) => e.addEventListener(e === q ? "input" : "change", draw));
  draw();

  // direct link to one trial: forecasts.html#NCT01234567
  const openHash = () => {
    const d = document.getElementById(location.hash.slice(1));
    if (d && d.matches("details.ft")) { d.open = true; d.scrollIntoView(); }
  };
  window.addEventListener("hashchange", openHash);
  openHash();
})();
