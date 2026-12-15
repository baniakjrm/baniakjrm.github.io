# Art Tech launch checklist

## Build and publish

Use Python 3.10+ from the repository root. No package installation is needed. Edit the shared templates, service data and generator in arttechbeta/_build, plus arttechbeta/style.css. Keep local assets in arttechbeta/assets.

- Run `python -B arttechbeta/_build/build.py` to rebuild the public beta. Commit generated pages with their sources. Test with `python -m http.server 8000` at http://localhost:8000/arttechbeta/. All 14 pages allow crawling and declare noindex. There is no staging canonical or staging sitemap. Never submit staging to search engines. Public files are not confidential.
- Run `python -B arttechbeta/_build/build.py --production ../arttech-release` to create a **new** directory outside the repo. Choose another unused name for each export. Preview with `python -m http.server 8001 --directory ../arttech-release`. Only this mode removes noindex, sets self-canonicals and social URLs on https://arttechauto.com/ and writes root robots.txt and sitemap.xml. The export excludes source files and the original large PNG.
- Do not upload this export until the checks below are complete. Merge robots and sitemap requirements with any retained CMS routes. Keep the current host backed up with a tested rollback. Deploy only the export contents to the production root once approved. Never put production robots or DNS settings in the personal site.

## Owner review before launch

- Confirm public name, street address, phone, inbox, holiday hours and closing time. The home page says 5:30 PM and legacy contact says 5 PM. Update hours in build.py and add verified openingHours to AutoRepair only after confirmation.
- Verify every listed service, supported vehicles, pre-purchase checks, swaps and limits on insurance coordination, towing and rentals. Confirm exhaust separately. Verify credentials, warranty terms and any claims before publishing them.
- Supply licensed photos of the actual shop, technicians and completed work with consent. Existing illustrative assets and fonts need rights review. Replace both hero sizes and social preview if needed.
- Test calls, directions and email on real devices. Confirm staff handle requests. There is no form endpoint. A future form needs a monitored backend, consent and retention policy, validation, spam protection, delivery monitoring and error handling. A received request still needs scheduling confirmation.
- Match Google Business Profile name, primary and secondary categories, contact details, hours and production URL to verified facts. Request genuine feedback from all customers consistently without incentives or filtering.

## Preserve existing traffic

- migration.csv combines a local production crawl with 11 live sitemap files from /wp-sitemap.xml. The inventory has 126 path strings, including an encoded gallery case variant. Service detail titles were checked live. Repeated generic oil-change text makes navigation and body copy unreliable. Candidate destinations are proposals only.
- Get Search Console page and query exports, analytics, server logs, incoming links and the CMS URL inventory. Check HTTP/HTTPS, host variants, parameters and omitted URLs. Record baseline calls, direction clicks, email requests and confirmed appointments with consent. Traffic and indexing are unknown.
- Keep useful posts such as heater problems, headlight care and describing symptoms on their original URLs through CMS routing until reviewed and migrated. The static export does not contain the old blog or commerce flows. Confirm rights, accuracy, traffic and whether any shop or estimate features are used. Preserve valuable content before switching hosts.
- Review DNS, TLS, root and trailing-slash routing with hosting staff. Implement approved permanent 301/308 rules at the server or CDN in one hop. Test status and final content for every mapped URL. Use 404/410 only for reviewed removals with no equivalent. Avoid blanket home redirects and HTML substitutes.
- Before launch verify every production canonical and sitemap URL returns 200 on the final host. Check crawl permissions, structured data in Schema Validator and Google tools, analytics and conversion events. After launch inspect important URLs and submit only the final sitemap to Search Console. Monitor errors, search performance and appointment quality.

## Local QA, 15 December 2026

- Both builds passed checks for 14 distinct titles and descriptions, one H1 each, image alt attributes, internal page and asset paths, JSON-LD parsing, breadcrumb destinations, social URLs, staging noindex and production canonicals. Production XML parsed and matched all 14 routes.
- Headless Edge tested all beta pages at 375, 768 and 1440 px for overflow, visible phone actions and mobile keyboard navigation including Escape focus return. Both builds rendered with JavaScript disabled at 375 px. Inspected home and brake screenshots and focus styling. No real contact submissions.
- Local unthrottled home LCP was 412/176/180 ms respectively. Home CLS was below 0.001 in that run. These are short local lab observations with no field INP or Lighthouse score. Test production-like mobile networking, contrast over photos, assistive technology and field Core Web Vitals before making performance claims.
