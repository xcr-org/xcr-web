<p align="center"><img src="assets/brand/doc-banner.jpg" alt="Credits (XCR) — shield mark over vertical ∀ cryptographic and mathematical streams" width="100%" /></p>

# Credits Websites & Brand Kit (`xcr-web`)

Official static websites, shared design system tokens, brand kit, and research reports for **Credits (`XCR`)**:

| Domain | Folder | Cloudflare Worker | Purpose |
| :--- | :--- | :--- | :--- |
| **`xcr-credits.com`** | `web/com/` | `xcr-credits-com` | Product site, downloads, safety guides, and help center |
| **`xcr-credits.org`** | `web/org/` | `xcr-credits-org` | Project overview, whitepaper, protocol specs, governance, and brand kit |
| **`xcr-credits.dev`** | `web/dev/` | `xcr-credits-dev` | Developer guides and source-generated CLI, RPC, HTTP, and `xcr-sdk` references |
| **`xcr-credits.net`** | `web/net/` | `xcr-credits-net` | Live network status, explorer, validator map, and release directory |

Shared stylesheets, fonts, theme toggle, and icons live in `web/shared/` and are assembled into each site's `/shared/` directory by `scripts/build-sites.sh`.

## Related Repositories

- **[`xcr-org/xcr-core`](https://github.com/xcr-org/xcr-core)** — Zero-dependency core protocol, node (`xcr-node`), CLI (`xcr-cli`), SDK (`xcr-sdk`), and protocol specifications (`docs/`).
- **[`xcr-org/xcr-gateway`](https://github.com/xcr-org/xcr-gateway)** — Merchant HTTP/JSON-RPC gateway, live web wallet, and the `explorer-data` network snapshot feed consumed by `xcr-credits.net`.
- **[`xcr-org/xcr-desktop`](https://github.com/xcr-org/xcr-desktop)** — Credits Desktop (`xcr-desktop`) for Windows, macOS, and Linux, plus signed desktop release manifests.
- **[`xcr-org/xcr-ios`](https://github.com/xcr-org/xcr-ios)** — Credits for iPhone & iPad (`xcr-ios`: UIKit, Keychain/Face ID, AVFoundation camera).
- **[`xcr-org/xcr-android`](https://github.com/xcr-org/xcr-android)** — Credits for Android (`xcr-android`: NativeActivity, Android Keystore JNI, NDK Camera2).
- **[`xcr-org/xcr-ui`](https://github.com/xcr-org/xcr-ui)** — Shared `#![forbid(unsafe_code)]` design system (`xcr-ui`) and mobile light-client engine (`xcr-mobile`).

## Building & Previewing Locally

Assemble and link-check all four static sites:

```bash
bash scripts/build-sites.sh
```

Rebuild or verify the source-generated developer site (`web/dev/`) against sibling checkouts of `xcr-core` and `xcr-gateway` (or custom paths via `XCR_CORE_DIR` and `XCR_GATEWAY_DIR`):

```bash
rustc --edition 2024 -O scripts/dev-site.rs -o target/dev-site
./target/dev-site build        # regenerate CLI, RPC, HTTP & SDK reference blocks
./target/dev-site check        # verify zero drift and run HTML lints
./target/dev-site serve 8000   # preview at http://127.0.0.1:8000/dev/
```

Rebuild the project & specification pages on `web/org/` from `xcr-core/docs/`:

```bash
rustc --edition 2021 -O web/org/tools/build.rs -o target/org-build
./target/org-build
```

See [`docs/WEBSITES.md`](docs/WEBSITES.md) and [`docs/DESIGN.md`](docs/DESIGN.md) for deployment details (Cloudflare Workers Builds via `web/wrangler/*.jsonc`) and visual guidelines.

### Drift-Check Rules (`scripts/dev-site.rs`)

GitHub Actions (`Websites` workflow) checks out `xcr-core` and `xcr-gateway` on every push and fails if `web/dev/` drifts from the Rust sources:
- Adding a public module in `xcr-sdk` requires an entry in `SDK_MODULES` in `scripts/dev-site.rs`.
- Adding a CLI subcommand or flag variable in `xcr-cli/src/main.rs` requires an entry in `CLI_DOCS` / `value_hint`.
- Adding a JSON-RPC method (`jsonrpc.rs`) or HTTP route (`live_wallet.rs` / `lib.rs`) in `xcr-gateway` requires an entry in `JSONRPC_DOCS` / `HTTP_DOCS`.
- Whenever `xcr-core/docs/{WHITEPAPER,CONSENSUS_PONC,QUANTUM_READINESS,UPGRADES,SECURITY}.md` changes, also run `target/org-build` to refresh `web/org/`.

## License

Licensed under **Apache-2.0** ([`LICENSE`](LICENSE)); brand assets are governed by [`TRADEMARK.md`](TRADEMARK.md).
