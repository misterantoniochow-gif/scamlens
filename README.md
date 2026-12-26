# ScamLens

[Open ScamLens](https://misterantoniochow-gif.github.io/scamlens/) · [Try a screenshot](examples/bank.png) · [Evaluation and limitations](evaluation/README.md)

A family member has a broken phone, cannot call, and needs $450 for rent. Which part of the conversation makes you pause?

ScamLens connects warning signs across a chat. It runs entirely in the browser and shows where each cue came from. A practice simulator lets people try responses before money is at stake.

## Try it in one minute

1. Open **Try an example**, choose **Family** and select the three timeline entries in order. Notice that message two is your own reply.
2. Paste a chat with one message per line. Label your replies with Me:, You:, Yo: or 我：. Other lines are analyzed together. Keep each check to a single conversation.
3. Select a screenshot language and try a PNG, JPEG or WebP up to 12 MB. All screenshot text is scanned together. **Edit** lets you correct recognition mistakes or add speaker labels.
4. Wait for **Offline ready**, disconnect and reload. Try the Español and 中文 samples. The first load needs a connection.
5. Open **Practice** and play through a family request, bank alert or job offer. All replies are simulated. Nothing is sent.

## Interface

The checker opens with an empty input. Choose **Try an example** to see a sample analysis, or paste a chat and select **Check message**. Select a warning to locate the matching words. Choose **Edit** to revise your input or **New check** to clear it. Brief transitions follow the system reduced-motion preference. You can also control them under **How it works**.

## Local processing

The service worker caches the app, models and example image (about 15 MB). Uploaded images, messages and results stay in memory. No sign-in, backend or analytics. The host receives normal asset requests. Browser storage eviction or private browsing may require a fresh download. When shipping asset changes, bump the cache version in sw.js.

An English SMS model, a multilingual pattern classifier and twelve rule categories supply distinct evidence. The model can prompt review but cannot trigger high concern by itself. Sensitive requests, redirected payments, unrealistic returns or actions combined with pressure can raise high concern. Select a warning to see the supporting text. The dial describes caution levels, not a probability.

English, Spanish and Simplified Chinese detection is experimental. The interface and simulation are in English. The tool cannot authenticate senders, evaluate links or guarantee safety. Language, screenshots and speaker labels can be misunderstood. The [evaluation](evaluation/README.md) explains what has actually been measured.

## Development

Static ES modules served from the root of main on GitHub Pages. Locally run `python3 -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/. Run `node --test test.mjs` with Node 20+. No build step or keys required.

## Credits

Built for the Global FinTech Innovation Challenge 2026. OpenAI Codex assisted substantially with ideation, implementation, synthetic examples, tests, deployment and presentation. This browser version replaces a Mac-only Apple Vision prototype created for the challenge. See the [Tesseract.js and data notices](vendor/NOTICE.md) and [UCI dataset attribution](evaluation/README.md). Recovery guidance draws on the US FTC’s [phishing](https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams) and [recovery](https://consumer.ftc.gov/articles/what-do-if-you-were-scammed) resources.
