// TrialOutlook results: the readout ledger of the adjudicated prospective trials, benchmark readouts first, then the
// initial cohort.

(async function () {
  const rows = await loadJSON("data/readouts.json");

  const GROUP = {
    benchmark: "Benchmark trials · first disclosed 7 Nov to 29 Dec 2026",
    initial: "Initial cohort · adjudicated by 20 Oct 2026",
  };
  const table = new Tabulator("#grid", {
    data: rows, layout: "fitDataStretch", columnDefaults: { headerWordWrap: true }, height: "680px",
    initialSort: [{ column: "date", dir: "desc" }],
    groupBy: "group", groupValues: [["benchmark", "initial"]], groupToggleElement: false,
    groupHeader: (v, n) => `${GROUP[v] || v}<span class="gcount">${n} readouts</span>`,
    columns: [
      { title: "NCT ID", field: "nct", width: 128, frozen: true, formatter: (c) => nctLink(c.getValue()) },
      { title: "Readout", field: "date", width: 116, formatter: (c) => `<span class="mono">${fmtDate(c.getValue())}</span>` },
      { title: "Outcome", field: "outcome", width: 112, hozAlign: "center",
        formatter: (c) => (c.getValue() === "failure" ? pill("Failure", "fail") : pill("Success", "success")) },
      { title: "Phase", field: "phase", width: 76 },
      { title: "Adjudication evidence", field: "evidence", width: 360, cssClass: "wrap", headerSort: false },
      { title: "Source", field: "url", width: 150, headerSort: false,
        formatter: (c) => (c.getValue() ? `<a href="${esc(c.getValue())}" target="_blank" rel="noopener">${hostOf(c.getValue())} ↗</a>` : "") },
      { title: "Intervention (registry)", field: "intervention", width: 220, cssClass: "wrap" },
      { title: "Sponsor", field: "sponsor", width: 180, cssClass: "wrap" },
    ],
  });
  table.on("tableBuilt", () => {
    const ph = document.getElementById("f-phase");
    [...new Set(rows.map((r) => r.phase))].sort().forEach((v) => ph.insertAdjacentHTML("beforeend", `<option value="${v}">Phase ${v}</option>`));
    const q = document.getElementById("q"), out = document.getElementById("f-outcome"), cnt = document.getElementById("count");
    const apply = () => {
      const s = q.value.trim().toLowerCase();
      table.setFilter((r) => (!ph.value || r.phase === ph.value) && (!out.value || r.outcome === out.value) &&
        (!s || [r.nct, r.intervention, r.sponsor, r.evidence].join(" ").toLowerCase().includes(s)));
    };
    [q, ph, out].forEach((e) => e.addEventListener(e === q ? "input" : "change", apply));
    table.on("dataFiltered", (f, rs) => { cnt.textContent = `${rs.length} readouts`; });
    cnt.textContent = `${rows.length} readouts`;
  });
})();
