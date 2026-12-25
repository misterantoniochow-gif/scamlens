# ScamLens

[Launch the checker](https://misterantoniochow-gif.github.io/scamlens/) · [Watch the demo](https://misterantoniochow-gif.github.io/scamlens/demo.html) · [Test screenshot](examples/bank.png)

A message appears to come from your child. Their phone broke and they need $450. How do you check the request without sending a family conversation to an online chatbot?

ScamLens runs on your device. Paste an English message, drop in a screenshot or explore five built-in examples. Select a finding to see the wording or screenshot line behind it. The next step suggests a separate way to verify the request. A recovery panel covers what to do if you already responded.

## Try it in one minute

1. Choose **Family**. Select **Unverified identity** and compare the highlighted text with the payment request.
2. Use **Upload screenshot** with the sample PNG above. Review the extracted text and use **Edit text** to correct recognition mistakes.
3. Switch to **Everyday**. A lack of signals does not establish authenticity.

## Implementation

- Static HTML, CSS and ES modules. GitHub Pages serves main from the root. Start a local server with `python3 -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/.
- Run `node --test test.mjs` with Node 20 or newer. The tests check behavior on synthetic examples, not real-world accuracy.
- Screenshot reading uses Tesseract.js in a Web Worker. The browser loads the engine and English data from this site on demand. See [dependencies and notices](vendor/NOTICE.md).
- [The classifier](engine.mjs) learns seven normalized TF-IDF centroids from 64 synthetic texts at startup. It compares unigrams and adjacent word pairs by cosine similarity. It abstains below 0.15 or when the lead is at most 0.045. These are heuristic thresholds.
- Twelve rules surface phrases. A sensitive request, payment redirection, unrealistic return or combination of action and pressure can trigger high concern. A model match alone can prompt review, never high concern. No score represents a probability.
- The app renders user input as text, keeps it in memory and makes no requests containing it. There is no analytics or account system. The hosting provider still receives ordinary page and asset requests. Clear the message before sharing your screen.

## Scope and credits

English prototype for the Global FinTech Innovation Challenge 2026. Cropped, stylized or low-contrast screenshots can be misread. The small synthetic corpus can miss unfamiliar wording, irony, negation or other languages. A legitimate request may also trigger warnings. No verification of links or sender identity is performed.

OpenAI Codex assisted substantially with ideation, implementation, training examples, tests and presentation. The web version replaces a local Apple Vision experiment developed for this project. Recovery and verification guidance draws on the US FTC's [phishing](https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams) and [recovery](https://consumer.ftc.gov/articles/what-do-if-you-were-scammed) resources.
