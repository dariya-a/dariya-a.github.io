# dariya-a.github.io

Personal portfolio website for Dariya Alibi: business analytics projects and creative work.

Live site: https://dariya-a.github.io

## Structure

```
index.html            Home: profile, education, work experience, contact
projects.html         Projects: analytics work (links to work/ pages)
work.html             Work: creative work (links to work/ pages)
activities.html       Activities: leadership, interests, community photos
about.html            redirects to index.html (kept so old links still work)
work/                 one page per work item
images/               profile, cooking, life, and travel photos (metadata stripped)
videos/               travel aesthetic video (compressed MP4)
css/
  base.css            layout, type, components (shared)
  theme-analytics.css navy and cool neutrals (data and business work)
  theme-creative.css  pastel palette and tilted cards (creative work)
js/
  nav.js              mobile menu
  filter.js           filter tabs on the home page
```

Plain HTML, CSS, and JavaScript with no build step. Publish from the `main` branch, root folder, with GitHub Pages.

## Status

Seven work items are live: three analytics (LinkedIn vs Instagram, Campustown home sales, AWG pricing in progress) and four creative (Manty, YouTube channel, Instagram reels, travel). The site needs one more work item to reach eight. The AWG slides and filming videos are still to come.

Checks run on every page at 320, 375, 768, and 1280 px: no sideways scrolling, no console errors, no broken images, alt text on every image, and all local links resolve.

The Grace Hopper group photo was removed from the Activities page because it shows people who have not consented to it being posted.

Still to do: one more work item, the AWG slides, a decision on the CSE group photo in the Activities leadership collage, and team credits for the LinkedIn vs. Instagram study.
