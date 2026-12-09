# Agent log

A record of coding-agent sessions used to build this site.

## 2026-12-09: Planning and Round 1 scaffold

- **Tool:** Claude Code on the web
- **Model:** Haiku 5.5
- **Session:** https://claude.ai/code/session_01WzkVH4de7Ct5DGrrM12qBd
- **What happened:**
  - Read the project brief, resume, notebooks, and spreadsheets for the analytics items, plus the campustown repository and its README.
  - Agreed on a plan: static multi-page site, two visual themes (analytics and creative), and a home page with Analytics and Creative filters.
  - Built the Round 1 scaffold: home page, about page, two work pages, shared styles, and two small scripts.
- **Changes:** `index.html`, `about.html`, `work/linkedin-vs-instagram.html`, `work/campustown-home-sales.html`, `css/`, `js/`, `README.md`, `AGENT_LOG.md`.
- **Open items before the final merge:**
  - Confirm the team and course credits for the LinkedIn vs. Instagram data.
  - Confirm the campustown data source for its credits.
  - Confirm the professional email and the Goldman Sachs title.
  - Add the remaining work items.

## 2026-12-09: Photos, cooking page, and credits

- **Tool:** Claude Code on the web
- **Model:** Haiku 5.5
- **Session:** https://claude.ai/code/session_01WzkVH4de7Ct5DGrrM12qBd
- **What happened:**
  - Used the owner's approval to add a profile photo to the home and About pages.
  - Added a cooking page with three photos of homemade dumplings. Photos that show other people were left out until consent is confirmed.
  - Stripped location metadata from every photo before adding it to the repo.
  - Updated the About wording to "Master in Business Analytics student at UIUC" and added course credit to the LinkedIn vs. Instagram page.
- **Changes:** `index.html`, `about.html`, `work/cooking-dumplings.html`, `work/linkedin-vs-instagram.html`, `css/base.css`, `images/`, `AGENT_LOG.md`.
- **Open items before the final merge:**
  - Campustown data source name for the credits.
  - Dish name and recipe details for the dumplings page.
  - Consent for any photo that shows other people.

## 2026-12-09: Credits and community photos

- **Tool:** Claude Code on the web
- **Model:** Haiku 5.5
- **Session:** https://claude.ai/code/session_01WzkVH4de7Ct5DGrrM12qBd
- **What happened:**
  - Read the campustown starter template to credit it and its dataset citation.
  - Renamed the cooking page to "Manty," using the dish name the owner gave.
  - Added two group photos approved by the owner to the About page, with metadata stripped.
  - Could not open the manty reference page or the YouTube channel from this environment, so neither is reflected on the site yet.
- **Changes:** `about.html`, `index.html`, `work/campustown-home-sales.html`, `work/cooking-dumplings.html`, `images/life/`, `AGENT_LOG.md`.
- **Open items:** YouTube channel details for the creative work; manty dish details if the reference page becomes readable.

## 2026-12-09: Manty background

- **Tool:** Claude Code on the web
- **Model:** Haiku 5.5
- **Session:** https://claude.ai/code/session_01WzkVH4de7Ct5DGrrM12qBd
- **What happened:**
  - The owner pasted the text of the About Kazakhstan manty article. Added a short "About the dish" section to the cooking page, paraphrased in our own words and credited to the article and the sources it cites.
  - The owner will add the YouTube link personally, so no video page was built yet.
- **Changes:** `work/cooking-dumplings.html`, `AGENT_LOG.md`.
- **Open items:** YouTube channel link (owner to add); design Round 2.

## 2026-12-09: Design round 2

- **Tool:** Claude Code on the web
- **Model:** Haiku 5.5
- **Session:** https://claude.ai/code/session_01WzkVH4de7Ct5DGrrM12qBd
- **What happened:**
  - Phone layout: the LinkedIn vs. Instagram p-value table now stacks into labeled rows on small screens, so nothing scrolls sideways.
  - About page: the two community photos share one frame, so the grid lines up.
  - Checked all five pages at phone width for sideways scrolling. None found.
- **Changes:** `css/base.css`, `work/linkedin-vs-instagram.html`, `about.html`, `AGENT_LOG.md`.

## 2026-12-09: YouTube channel and Spanish pages

- **Tool:** Claude Code on the web
- **Model:** Haiku 5.5
- **Session:** https://claude.ai/code/session_01WzkVH4de7Ct5DGrrM12qBd
- **What happened:**
  - Added a YouTube channel page from the owner's channel link and a screenshot of the channel. It lists the channel's subscriber and video counts and three recent videos, with view counts as captured.
  - Added a short Spanish page from the owner's note. It is thin and needs more detail from the owner before the final merge.
  - Added both to the home grid as Creative items.
- **Changes:** `work/youtube-channel.html`, `work/learning-spanish.html`, `index.html`, `AGENT_LOG.md`.
- **Open items:** Spanish page details; three more work items for the eight-item minimum; design Round 3.

## 2026-12-09: Leadership, AWG, and Instagram reels

- **Tool:** Claude Code on the web
- **Model:** Haiku 5.5
- **Session:** https://claude.ai/code/session_01WzkVH4de7Ct5DGrrM12qBd
- **What happened:**
  - Added a leadership section to the About page from the owner's LinkedIn experience: SWE roles and the CSE Ambassador role.
  - Added an AWG pricing page with the project description only. Slides are not used until the owner confirms they can be shared.
  - Added an Instagram reels page from the owner's account screenshot. It lists five reels with captions and view counts as captured, and no screenshots, since they show other people.
  - Removed the Society of Women Engineers bullet from Interests, since the leadership section covers it.
- **Changes:** `about.html`, `index.html`, `work/awg-pricing.html`, `work/instagram-reels.html`, `AGENT_LOG.md`.
- **Open items:** AWG slides (owner to confirm); filming videos (owner to add); a photo from Grace Hopper Celebration needs consent confirmed before use; two more work items to reach eight.

## 2026-12-09: Design round 3 (proofreading and checks)

- **Tool:** Claude Code on the web
- **Model:** Haiku 5.5
- **Session:** https://claude.ai/code/session_01WzkVH4de7Ct5DGrrM12qBd
- **What happened:**
  - Checked every internal link and image, and confirmed every image has alt text. All resolve.
  - Checked the numbers on each page against the source notebooks, spreadsheets, resume, and channel and account screenshots.
  - Softened three statements that went beyond the sources: authorship of the campustown questions, the coding of posts in the LinkedIn study, and a claim about cooking recipes.
  - Checked all eight pages at 320, 375, 768, and 1280 pixels, including touch target size and sideways scrolling. No problems found.
- **Changes:** `about.html`, `work/campustown-home-sales.html`, `work/linkedin-vs-instagram.html`, `AGENT_LOG.md`.
- **Open items:** confirm who wrote the campustown business questions (the starter template may supply them); AWG slides; two more work items to reach eight; the Software Engineering Analyst title.

## 2026-12-09: Campustown authorship and title wording

- **Tool:** Claude Code on the web
- **Model:** Haiku 5.5
- **Session:** https://claude.ai/code/session_01WzkVH4de7Ct5DGrrM12qBd
- **What happened:**
  - Confirmed with the owner that the campustown assignment was required by the course and built in collaboration with Claude. The starter template does not include business questions, so the campustown page now says the owner wrote the questions with Claude.
  - Updated the title wording on the home and About pages to "Master's student in Business Analytics at UIUC," per the owner's instruction.
  - Removed the language-practice reference from the home intro, since Spanish is no longer on the site.
- **Changes:** `work/campustown-home-sales.html`, `index.html`, `about.html`, `AGENT_LOG.md`.

## 2026-12-09: Travel work item

- **Tool:** Claude Code on the web
- **Session:** https://claude.ai/code/session_01WzkVH4de7Ct5DGrrM12qBd
- **What happened:**
  - Added a travel page with 15 photos (8 Florida, 7 Tennessee) and a six-second aesthetic video. The owner said the beach photos are in Florida and the rest are in Tennessee.
  - Left out the indoor flower photo, a photo of children playing on a field, a parking lot photo, and a near-duplicate aquarium photo.
  - Removed metadata from every photo. Resized to 1200 px or less and saved as JPEG at quality 82.
  - Compressed the video to 1080 px high H.264 (1.8 MB, no audio). The original is 40 MB.
  - Captions name the state only, except where the place is recognizable (St. Petersburg, Nashville).
  - Checked the page at 375 and 1280 px: no sideways scrolling, no console errors, all images load, every image has alt text.
- **Changes:** `work/travel.html`, `images/travel/` (15 photos), `videos/travel-clip.mp4`, `index.html`, `css/base.css`, `AGENT_LOG.md`.
- **Open items:** confirm the aquarium photo is in Tennessee; confirm the video is `IMG_2623.MOV`; dates for each trip; consent for any identifiable people (none of the selected photos show identifiable people other than the owner); the page has not been committed yet.
