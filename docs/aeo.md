# AEO: discovery and content negotiation

## Implemented

- Root `src/.htaccess` is copied to `public/.htaccess` for the existing FTP deployment. The existing `src/static/.htaccess` applies only to `/static/` and is preserved.
- HTTP `Link` headers advertise real public resources: `/llms.txt`, `/sitemap.xml`, and the homepage Markdown alternative (PL/EN).
- After every Eleventy build, `scripts/build-discovery.cjs` generates Markdown from the rendered main content of public pages with `index.html`, plus Apache type maps. Source changes therefore update both representations. No extra public API is invented.
- Requests to generated content pages containing `Accept: text/markdown` use Apache content negotiation. HTML is preferred when client qualities are equal; an explicit Markdown-only request gets Markdown. Native negotiation respects `q=0`. Both HTML and Markdown responses vary on `Accept` to avoid mixing cached representations.
- `/.well-known/poppy.json` declares the public, signed-out website only. It advertises no API, agent, account sign-in, or browser-session endpoint. The current specification is version 1.0; a scanner requiring exactly 0.1 needs an updated check.
- `robots.txt`: `search=yes, ai-input=yes, ai-train=no` allows indexing and use in generated answers, while declining model training. These are declared preferences, not access controls.

## Hosting requirements and release verification

Apache 2.4 or compatible hosting must support `.htaccess`, `AllowOverride FileInfo`, `mod_headers`, `mod_mime`, `mod_negotiation`, and `mod_rewrite`. If an existing root `.htaccess` is managed outside this repository, merge its redirects/security rules with this file before release. Do not overwrite unrelated hosting rules. CDN caches must respect `Vary: Accept` (or bypass cache for negotiated requests). Purge old homepage/robots caches after release.

Run `npm run build`, then deploy through the existing GitHub Actions FTP workflow. No DNS changes are made by that workflow. An Eleventy development server does not execute Apache configuration.

Run `node scripts/verify-aeo.cjs https://jusndesigneurope.com` after deployment. It checks the homepage in both languages, MIME types, Link and Vary headers, q=0, HTML preference, and reachability of advertised resources. Then repeat the original external AEO scan. The script can also run against an Apache staging origin. There is no claim of a passing live scan until these checks run on the deployed host.

## Other findings in the supplied scan

Priority for the five reported checks:

1. Deploy the Markdown negotiation change and verify it on the public Apache origin. The local build produces `index.md` and `index.var` for 176 pages; this does not prove that the live host executes `.htaccess`. Check both `curl -i -H "Accept: text/markdown" https://jusndesigneurope.com/` and the same request for a product URL. Expect `200`, `Content-Type: text/markdown`, `Vary: Accept`, and Markdown body. With `Accept: text/html`, expect HTML. A CDN must cache these variants separately. `x-markdown-tokens` is optional and is not emitted because the build does not calculate token counts.
2. Deploy `/.well-known/poppy.json` and confirm `200` with `application/json`, version `1.0`, matching hostname and `web: {}`. The supplied scanner's version `0.1` requirement is older than the current 1.0 specification; a version-specific scan may still fail. No OAuth metadata is needed for this website-only declaration.
3. API Catalog: first implement a real documented public API with a stable HTTPS base URL, a reachable OpenAPI document, human documentation, and a health endpoint. Then publish `/.well-known/api-catalog` as `application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"` with a `linkset` entry whose `anchor` is the API URL and whose `service-desc`, `service-doc`, and `status` relations point to those real resources. The current PHP contact form is not such an API.
4. Auth.md: first implement an authorization server and a working agent registration flow. Only then publish `/auth.md`, RFC 9728 protected resource metadata, and RFC 8414 authorization server metadata with an extension describing actual registration and credential flows. Test the registration, token, and revocation endpoints end to end. Publishing invented metadata would send clients to nonfunctional security endpoints.
5. A2A Agent Card: first deploy an A2A runtime endpoint that can actually receive and answer protocol requests. Then publish `/.well-known/agent-card.json` following the current A2A schema, with `supportedInterfaces`, `capabilities`, and `skills` matching that runtime. Verify a client can discover the card and invoke one advertised skill.

| Check | Applicability / next step |
| --- | --- |
| DNS-AID and DNSSEC | Requires DNS provider access and a real agent service to advertise. Do not publish fictional `_agents` endpoints. DNSSEC must be enabled with matching registrar DS records. |
| API Catalog | No public API is implemented here; `contactForm.php` is a website form handler. Add a catalog only when a supported public API and documentation exist. |
| OAuth/OIDC, protected resource, auth.md registration | No agent login/registration or OAuth authorization server exists. Do not publish fabricated issuer/token/JWKS endpoints. |
| MCP Server Card, A2A Agent Card | No corresponding runtime exists. A JSON card alone would falsely advertise capabilities. |
| Agent Skills index | No executable agent skills are distributed by this site. |
| WebMCP | No WebMCP tools are implemented. A separate functional integration would be needed; do not expose the contact form as unattended message sending merely to pass a scan. |
| ARD | Optional discovery protocol, not implemented in this change. |

These checks are not all prerequisites for a product website. Mark inapplicable service checks as N/A where the scanner permits it.

References: [Web Linking (RFC 8288)](https://www.rfc-editor.org/info/rfc8288/), [Apache content negotiation](https://httpd.apache.org/docs/2.4/content-negotiation.html), [Content Signals](https://contentsignals.org/).
