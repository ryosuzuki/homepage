# Ryo Suzuki

## Installation

```sh
node server.js
```

```sh
npm run watch
```


## Full Papers: adding or correcting a publication

**A paper title is a citation, not a summary.** Keep the same title in Full Papers,
the detail heading, browser title, and citation. Never shorten, rewrite, translate,
or add a subtitle to fit a row. Let it wrap. Put explanations in the abstract.

1. Verify the final title, ordered authors, venue, year and version against the
   publisher's full-paper record (Crossref or DataCite), including the subtitle.
   Before publication use the latest accepted author record and decision notice,
   not a previous submission, video title, preprint or search snippet. Keep
   unpublished manuscripts, notices, reviews and private links out of Git.
2. In `content/projects/<id>.md`, set `title` verbatim, preserving case,
   punctuation and acronyms. Use the project name for `name`. The homepage
   derives line two from `title` using `lib/paper-subtitle.js`. If retaining
   `description`, it must equal that exact line:
   - `Name: Full Subtitle` → `Full Subtitle`; `Name with Examples` → `with Examples`.
   - If the name is the title, omit the second line. If the project label is
     separate, show the full title below it. Never invent a subtitle.
3. Open each DOI and publisher button. Match title, authors, venue and paper
   type, not merely the HTTP status. A related demo, companion paper or another
   paper by the same authors is not the full paper. Check external rows too.
   Use `https://doi.org/...` for `doi`. Leave unverified links out. Inspect the
   PDF's first page and DOI; mark an author preprint with `pdfLabel: Preprint PDF`.
   Do not edit a paper or present an old draft as the published PDF.
4. For new entries, register the ID in `pages/projects.js` and `next.config.js`.
   For local previews include the ID in `projectsWithLocalVideo`, and supply
   `static/video/<id>.mp4` and `static/posters/<id>.jpg`. Preserve existing URLs.
5. Run `npm run build:content`. Review the Markdown, generated project JSON and
   `content/output/summary.json` together. Exclude unrelated generator churn,
   especially unrelated video, poster and people changes.

### Publication checks and deployment

Use Node 18+ with the existing lockfile. From the source checkout:

```sh
node --test scripts/verify-publications.test.js
npm run verify:publications
npm run verify:publications -- --online
NODE_OPTIONS=--openssl-legacy-provider npm run build
PORT=3010 NODE_ENV=production NODE_OPTIONS=--openssl-legacy-provider node server.js
# In another terminal:
BASE_URL=http://127.0.0.1:3010 npm run verify
```

The local check rejects paraphrased descriptions, stale generated fields, duplicate
DOIs and conflicting DOI-based ACM links. The online check also verifies the title
of each configured DOI with Crossref or DataCite. It runs automatically before
`npm run deploy`. A registry outage is not a pass. Resolve any mismatch against
the primary record. Papers without DOIs, non-DOI links, PDF versions and authors
still need manual verification.

Check desktop and 390 px mobile views of each changed row and detail page,
including wraps, buttons, posters and playback. Before an approved deployment,
fetch both remotes and check both source and sibling `../gh-pages` worktrees.
The deploy script replaces the generated site and pushes the sibling repository;
never run it with unrelated work present. Verify the Pages build for the exact
commit, then fetch the live homepage, detail URLs and media with fresh requests.

## Change Log for gh-pages

Modify `env-config.js`

```
  'process.env.BACKEND_URL': prod ? '/gh-pages' : ''
```


Modify `next.config.js`

```
  assetPrefix: !debug ? '/gh-pages/' : '',
```




## Create Paper Thumbnails

Step 1:
Convert PDF to JPG with https://ezgif.com/pdf-to-jpg/

Step 2:
Run `node static/projects/convert.js [directory] paper`

Step 3:
Then, you can get `paper-01.jpg`, `paper-02.jpg`, `paper-03.jpg`, ....

Step 4:
Create `paper-original` directory and put them into it

Step 5:
Run `mkdir static/projects/[name]/paper`

Step 6:
Run `node static/project/resize.js static/projects/[name]/paper-original paper`

Step 7:
Then, you can get the resized paper images


## Create Slide Thumbnails

Step 1:
Convert PDF to JPG with https://ezgif.com/pdf-to-jpg/

Step 2:
Run `node static/projects/convert.js [directory] slide`

Step 3:
Then, you can get `slide-01.jpg`, `slide-02.jpg`, `slide-03.jpg`, ....

Step 4:
Create `slide-original` directory and put them into it

Step 5:
Run `mkdir static/projects/[name]/slide`

Step 6:
Run `node static/project/resize.js static/projects/[name]/slide-original slide`

Step 7:
Then, you can get the resized paper images


## Prepare for the Videos

The homepage cover opens the video; the paper title still opens the project.
Keep the lazy, muted list player separate from the video a visitor chooses to watch.

- For a newly accepted paper without a public video, use a web copy of the
  latest author-approved **full** video in `static/video/full/<id>.mp4` as
  `video`. Preserve sound and the entire timeline. Check the frame count, audio,
  duration, fast start, playback and seeking. The muted 360p list copy at
  `static/video/<id>.mp4` is **never** the Video link. Keep private sources out of Git.
- For older work use verified YouTube watch links. Look for the Programmable
  Reality Lab full version, ACM SIGCHI, then other official author/publisher
  copies. Check the actual video ID, title, authors, channel, playability and
  duration; a project page can call a 30-second teaser the full video.
  Do not use a general lab reel or a different paper with a similar name.
- Put a full demo in `video` and a separate paper presentation in `talk`.
  If the talk is the only long video, use it for `video`. Use `short-video`
  for an official 30-second fallback, not a second copy of the Video link.
  Keep a longer non-YouTube version on the detail page if available. If no
  exact match is verified, leave the link unset. Check both the cover and
  detail links after export, including projects with external title links.

Keep the authoritative source outside this repository. Create a muted web-preview derivative locally with ffmpeg; do not upload private or unpublished source video to third-party compression sites.

```sh
ffmpeg -i input.mp4 -an \
  -vf "scale=640:360:force_original_aspect_ratio=decrease,pad=640:360:(ow-iw)/2:(oh-ih)/2" \
  -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p \
  -movflags +faststart static/video/project-id.mp4
```

This 360p/CRF 28 profile is intentionally lossy and is only for small autoplaying project-list previews. For a primary or downloadable video, preserve the source resolution and begin at CRF 18-22.

For an existing H.264 preview that only needs its silent audio track removed and fast-start enabled, copy the video stream without re-encoding:

```sh
ffmpeg -i input.mp4 -map 0:v:0 -c:v copy -an -movflags +faststart output.mp4
```

Verify codec, dimensions, duration, pixel format, size, and zero audio streams with `ffprobe`, then inspect playback in the browser.

---

To convert from mp4 to webm
https://www.zamzar.com/
https://www.ps2pdf.com/convert-video-to-webm

## Optimize Web Images

Optimage is installed on the site-maintenance Mac. Use its bundled CLI for lossless PNG/JPEG optimization and preserve decoded pixels and dimensions:

```sh
/Applications/Optimage.app/Contents/MacOS/cli/optimage \
  --strip-meta=most static/posters/project-id.jpg
```

Use `--lossy` only after explicit visual comparison. For paper-page conversion, use local `pdftoppm` rather than uploading unpublished papers to third-party sites.

To create a video poster

```
ffmpeg -i static/video/top.mp4 image.jpg -map 1 -map 0 -c copy
```

```
defaults write com.apple.screencapture disable-shadow -bool true
killall SystemUIServer
```

Compress with 30% and 360p

## Source Asset Archive Policy

Keep only files referenced by the current build and verified deployment tree in Git. Authoritative source videos, full-resolution paper/slide renders, superseded PDFs, and duplicate media belong in the OneDrive archive, not in this repository.

The pre-cleanup repository, complete Git history, removal manifest, and 2,436 excluded static files from the 2026-08-08 cleanup are stored under `Media/Website Backups/homepage-2026-08-08-pre-cleanup` in the CU OneDrive. Verify that archive with its `SHA256SUMS` file before restoring anything.

Run the following before committing a cleanup:

```sh
NODE_OPTIONS=--openssl-legacy-provider npm run build
NODE_OPTIONS=--openssl-legacy-provider npm run export
node scripts/create-deploy-tree.js
```

Then serve `deploy-out` and run `npm run verify` with `BASE_URL` pointing at that server. Do not treat a successful compile alone as proof that an asset is unused.
