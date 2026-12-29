# Internal Medicine Clinic modules

- `index.html`, `common.css`, `app.js` are the shared shell. Do not modify these for ordinary module additions.
- `modules.json` is the manifest. The site requests it on every page load without using a cached response. Add an entry with unique lowercase id (letters, digits, hyphens), Korean display label, description and version.
- Each module uses `modules/<id>/view.html` (exactly one main element, unique IDs) and `modules/<id>/logic.js` (call `ClinicModule.register('<id>', function(){ /* initialize only this module */ })`).
- Load is on demand; once initialized, a module stays in memory until reload. No patient data in URLs, local/session storage, cookies, analytics or network requests. Use form autocomplete=off and do not add identifiable patient fields.
- For a module update, change only its files and bump its version in the manifest in the same commit. For a new module, add its files and append its entry. Preserve existing module versions and content. Update header/title automatically via manifest.
- Verify guideline, reimbursement and label dates before medical changes; do not infer uncertain coverage. Run clinical boundary and navigation regression tests before publishing.
- Initial extraction baseline: aff171b91af463b0e1b541ae12386e96586ada21.
