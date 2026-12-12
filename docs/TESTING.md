# HW6 verification notes

Tested against generated static files served locally. Public hosting and public-route checks are separate from these results.

| Check | Result |
| --- | --- |
| Eleventy build | One build outputs Home, About, Projects, Experience, Contact, and four project details. |
| One shared edit | An isolated footer edit propagated to all nine generated pages. |
| Collection rebuild | Updating only projects.json added Web Analytics Platform to the index and made its detail page. |
| Nested paths | All generated asset and navigation targets resolve, and an isolated path-prefix build kept the correct prefix. |
| HTML and links | The generated documents passed the configured HTML validator and internal target checks. The UI validator excludes the optional SRI rule for same-origin static assets. |
| Narrow screens and keyboard | Projects and the detail links were usable at 320 px; the skip link received visible focus. Kurimanju’s mug was tested at 375 px using clicks and keyboard activation. |
| Live and simulated requests | Chromium rendered a real GitHub API result. Mocked responses tested loading, success, unsafe-text display, aborted request, retry, HTTP 404, and malformed responses. |
| Preferences and themes | One/three results survived a reload. The automated axe check reported no violations on the tested pages in both themes. This does not substitute for a screen-reader usability test. |
| No JavaScript | Home, Projects, and case study links worked, and the GitHub fallback was visible. |
| Reduced motion | Kurimanju’s four reactions kept their text feedback without running animations. |

Commands: `npm ci`, `npm run build`, `npm test`, `npm run test:rebuild`, `npm run test:browser`. The optional live test requires internet access and `TEST_LIVE_API=1`. The automated failure tests intercept only the GitHub API and do not send any test data to it.
