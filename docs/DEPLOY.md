# Publish and submit

1. Create a **new** public GitHub repository for HW6. Add the contents of this source folder, including `package-lock.json`, `README.md`, `netlify.toml`, and `docs/ai-review.png`. Do not push over HW5. Do not commit `node_modules/` or `_site/`.
2. From Netlify, import the HW6 repository. The checked-in `netlify.toml` sets the build command (`npm run build`) and the output folder (`_site`). If you use a manual static upload instead, build the site first and upload the **contents of** `_site/`, not the source files.
3. In a private browser window, confirm that the GitHub repository, deployed homepage, Projects index, and Portfolio Capstone detail are accessible without signing in. Open About and Web Analytics directly and verify the styles and links load. From the capstone page, load GitHub changes, block the GitHub API in DevTools, refresh the widget, unblock and retry, then verify the static fallback with JavaScript off. Check the live site at a narrow width and with the keyboard.
4. In the root README, add the actual deployed hyperlinks to the rebuild checks, replace the walkthrough’s public-site pending note with actual results, and commit the final README. Review the walkthrough and make it reflect what you can explain. The included screenshot is a capture of the review transcript; if staff expect the chat UI itself, replace it with a screenshot of Huebert’s Question 5 reply.
5. Create `links.txt` with exactly four complete HTTPS URLs, one per line, no labels:
   1. New GitHub repository root
   2. Public portfolio homepage
   3. The homepage URL with `projects/` appended
   4. The homepage URL with `projects/portfolio-capstone/` appended

Only upload `links.txt` to Gradescope. Do not reuse the HW5 URLs or send a placeholder file. Keep the repository and site accessible through grading.
