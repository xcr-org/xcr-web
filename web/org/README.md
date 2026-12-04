<p align="center"><img src="../../assets/brand/doc-banner.jpg" alt="Credits (XCR) — shield mark over vertical ∀ cryptographic and mathematical streams" width="100%" /></p>

# xcr-credits.org

The project site: what Credits is trying to do, the whitepaper, how it works, upgrades and
governance, privacy, safety, the roadmap, security, the licence and the brand kit. Its job and rules are in
[`docs/WEBSITES.md`](../../docs/WEBSITES.md); its look is [`docs/DESIGN.md`](../../docs/DESIGN.md)
and [`web/shared/credits.css`](../shared/credits.css).

## Layout

| Path | What it is |
| :--- | :--- |
| `index.html`, `*/index.html` | The generated pages. Committed, so the site is plain static files. |
| `src/_shell.html` | Head, site switcher, header and footer shared by every page. |
| `src/*.html` | Hand-written page bodies (home, how it works, privacy, safety, roadmap, brand kit), the intros shown above the security and upgrades documents, and the notices on the licence page. |
| `src/icons/*.svg` | Phosphor icons (regular weight, MIT), placed inline with `{{icon:name}}`. See `THIRD_PARTY.md`. |
| `site.css`, `site.js` | This site's own layout and small enhancements. Every page works without `site.js`. |
| `brand/credits-*.svg`, `brand/credits-*.png`, `brand/credit-symbol.svg` | Copies of the mark and symbol from `assets/brand/`, refreshed by each build. |
| `tools/build.rs` | The build tool. |

These pages are generated from Markdown documents in `xcr-core`, which stay the source of truth.
Edit the document, then rebuild; don't edit the generated HTML.

| Page | Source in `xcr-core` |
| :--- | :--- |
| `whitepaper/` | `docs/WHITEPAPER.md` |
| `how-it-works/consensus/` | `docs/CONSENSUS_PONC.md` |
| `how-it-works/quantum/` | `docs/QUANTUM_READINESS.md` |
| `how-it-works/privacy/` | `docs/ZK_COMPLIANCE.md` |
| `upgrades/` | `docs/UPGRADES.md` |
| `security/` | `docs/SECURITY.md` |
| `licence/` | `LICENSING.md` and `TRADEMARK.md` |

Page titles and descriptions are in `tools/build.rs`.

## Build and preview

The build tool is one Rust file with no dependencies beyond the standard library, and it makes no
network requests. It reads the documents from the `xcr-core` checkout named by `XCR_CORE_DIR`.
From the repository root:

```sh
rustc --edition 2021 -O web/org/tools/build.rs --out-dir target/org-build
XCR_CORE_DIR=../xcr-core target/org-build/build   # regenerate web/org/**/index.html
target/org-build/build serve      # preview web/ at http://127.0.0.1:8080/org/
```

`serve` serves `web/` (so `/shared/` resolves as it will in production) on 127.0.0.1 only, with
the production Content-Security-Policy. Any static server rooted at `web/` works too, for example
`python -m http.server` from `web/`.

Links inside the site are relative, so the pages work both under `/org/` locally and at the root
of xcr-credits.org. Shared files are referenced at `/shared/`, where the deployment copies
`web/shared/`.
