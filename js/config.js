// ============================================================================
// TrialOutlook: site configuration
// Everything that identifies this deployment lives HERE and only here.
//
// To change the domain later:
//   1. Edit baseUrl below.
//   2. Add a CNAME file (containing the bare domain) to the repo root and
//      point DNS at GitHub Pages. The old github.io URL will 301-redirect.
// Nothing else in the site references an absolute URL.
// ============================================================================
window.SITE = {
  name: "TrialOutlook",
  tagline: "Prospective benchmark for clinical trial outcome forecasts",

  // Public origin of this deployment (no trailing slash). Used only for the
  // citation box and canonical links — all internal links are relative.
  baseUrl: "https://trialoutlook.com",

  // GitHub repository of this site (submissions and issues go here).
  repoUrl: "https://github.com/ChongWuLab/trialoutlook",

  // Optional contact e-mail shown on the Contribute page. Leave "" to hide.
  contactEmail: "",

  // Data cut of the results shown on the site (readout ledger and benchmark status, 29 Dec 2026; the paper's data
  // cut for the initial cohort is 20 Oct 2026).
  snapshotDate: "2026-12-29",

  // -------- Paper --------
  paper: {
    status: "published",
    citation: "Xu J, Zhang W, Yuan Y, Wu C. Prospective prediction of clinical trial outcomes " +
              "from public evidence. medRxiv 2026.11.17.26368242 (2026).",
    url: "https://www.medrxiv.org/content/10.64898/2026.11.17.26368242v1"
  }
};
