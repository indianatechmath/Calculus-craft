# Pixel Quarry: dig into calculus

A practice site for derivatives and antiderivatives. It has a blocky, pixel-art landscape look with three original characters (Pix the miner, Moss the stone cube and Ember the fox), and it runs **completely offline**.

- **Two modes:** Derivatives and Antiderivatives
- **Four levels each, 100 questions per level** (800 total)
- **Five multiple-choice answers.** The wrong answers are common student mistakes (sign errors, a missing chain-rule factor, the power rule used where it doesn't apply, and so on).
- **Three tries per question.** Right or wrong, the student then sees the correct answer and a worked solution.
- **Score tracking:** points per round (3 / 2 / 1 for a correct answer on try 1 / 2 / 3). Personal bests are saved on the device.
- Rounds of 10, 20, 50 or all 100 questions, shuffled every time
- **A coach cheers you on:** Pix coaches Derivatives and Moss coaches Antiderivatives. A correct answer makes the coach jump, play a short 8-bit jingle and say "Excellent!" or "Good job!" out loud. A wrong answer gets a gentle "Hmm, try again!" and a soft bonk sound.
- **Sound button** (🔊, top right) turns all sound on or off. The choice is saved on the device.
- Works on phones and computers. Keys **1–5** pick an answer and **Enter** goes to the next question.

| Level | Derivatives | Antiderivatives |
|---|---|---|
| 1 | Power rule, constants, sums, roots | Power rule, constants, sums, roots |
| 2 | Product & quotient rules, trig, eˣ, ln x | Basic trig, eˣ, 1/x, trig identities |
| 3 | Chain rule | u-substitution |
| 4 | Inverse trig, logarithmic & implicit differentiation | Integration by parts, partial fractions, trig integrals |

## Run it offline

1. Download **`pixel-quarry.zip`**. On the live site, click **⬇ Download for offline use** at the bottom of the home page. You can also download it from the file list on the GitHub repository page.
2. Unzip it.
3. Open the `pixel-quarry` folder and double-click **`index.html`**.

The download button is hidden in the offline copy, since that copy has no zip next to it.

You don't need internet, an install, or a server. The site is plain HTML, CSS and JavaScript. Every graphic is drawn as inline SVG from small pixel grids, the jingles are made live with the Web Audio API, and the spoken cheers use the browser's built-in voice (so the voice sounds a little different on each device). It uses no image or audio files, no web fonts and no CDN links.

## Files

| File | What it is |
|---|---|
| `index.html` | The page |
| `styles.css` | All styling |
| `pixels.js` | Pixel art: the characters, pixel font, block textures and background landscape |
| `sound.js` | 8-bit jingles (Web Audio) and the characters' spoken cheers (speech synthesis) |
| `app.js` | Quiz logic: modes, levels, tries, scoring, saved progress |
| `problems.js` | The 800-question bank, organized by mode and level |
| `tests.js` / `tests.html` | Answer-key tests |
| `pixel-quarry.zip` | The site files bundled for students to download and use offline |

### How the question bank works

`problems.js` builds every question from a template, using a **fixed random seed**. That means the same 800 questions come out every time, on every computer. Each expression is stored as a small expression tree, so the exact formula shown on screen is also the one that gets evaluated numerically. That lets the bank check itself:

- A **derivative** answer must match a numerical derivative of f(x) at several points.
- An **antiderivative** answer is differentiated numerically and must match the integrand.
- An **implicit** answer must match −Gₓ/G_y.
- **Every wrong choice** must actually be wrong: not equal to the right answer, and not equal to another choice.

## Run the tests

In a terminal (needs [Node.js](https://nodejs.org)):

```
node tests.js
```

Or just open **`tests.html`** in a browser. Expected result: `ALL PASSED: 6408 checks on 800 questions`.

### Rebuilding the zip

If you change any site file, rebuild `pixel-quarry.zip` so the download matches. Put the 9 site files (`index.html`, `styles.css`, `app.js`, `pixels.js`, `sound.js`, `problems.js`, `tests.html`, `tests.js`, `README.md`) in a folder named `pixel-quarry`, then right-click that folder and choose **Compress to ZIP file** (Windows) or **Compress** (Mac).

## Publish on GitHub Pages

1. Create a new **public** repository on GitHub, for example `calculus-practice`.
2. Upload the files, either:
   - **In the browser:** on the new repo page, click **uploading an existing file**, drag in `index.html`, `styles.css`, `app.js`, `pixels.js`, `sound.js`, `problems.js`, `tests.js`, `tests.html`, `README.md` and `pixel-quarry.zip`, then click **Commit changes**; or
   - **With Git:** follow the commands in the section below.
3. In the repository, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to *Deploy from a branch*. Choose branch **main**, folder **/ (root)**, then click **Save**.
5. After a minute or two the site is live at `https://<your-username>.github.io/calculus-practice/`.

### With Git (command line)

```
git init
git add .
git commit -m "Pixel Quarry calculus practice site"
git branch -M main
git remote add origin https://github.com/<your-username>/calculus-practice.git
git push -u origin main
```

## Credits

All characters, artwork, sounds, names and wording are original. Nothing is taken from any existing game.
