// Small, synthetic English training corpus. Each row represents one class.
const corpus = {
  "Family impersonation": [
    "Mom I dropped my phone please save this temporary contact",
    "Hi dad this is my new number can you cover a bill for me",
    "Hey mum I lost my mobile please pay my rent I will pay you back",
    "I am your daughter using a friend's phone and I need a favor",
    "Hello grandma I'm in trouble please don't tell my parents",
    "Dad my screen broke can't call can you help with a transfer",
    "Mom my old phone is broken need help paying a supplier",
    "It's your son I changed my number please send money to this account",
  ],
  "Account impersonation": [
    "Bank security we noticed a suspicious charge call us now",
    "Fraud department we need you to move funds to a secure account",
    "Your online banking has been frozen verify your identity",
    "Your debit card is locked reply with your security code",
    "Bank support confirm the login pin to stop this transfer",
    "Unauthorized payment detected secure your balance now",
    "Our fraud team needs your passcode to cancel a transaction",
    "Sign in via this link to restore your account access",
  ],
  "Prize or advance fee": [
    "You are our lucky winner pay the release fee",
    "Congratulations you have won a cash award",
    "Collect your giveaway prize with a small deposit",
    "You have been selected to receive a holiday bonus",
    "Claim your reward pay a processing fee to release the money",
    "Your lottery winnings are waiting for a tax payment",
    "Your grant was approved pay an upfront charge",
    "Receive free cash after a small handling fee",
  ],
  "Investment pitch": [
    "Join our crypto trading group for daily gains",
    "Risk free profit from our exclusive investment strategy",
    "Guaranteed returns on your deposit with our broker",
    "Double your money this week investing in bitcoin",
    "Earn passive income every day from trading signals",
    "Invest today our fund has no downside",
    "Weekly profits with our trading bot",
    "Deposit crypto to unlock your investment profits",
  ],
  "Workplace impersonation": [
    "I'm in a meeting please get gift cards for a client",
    "This is the CEO I need a quick favor keep it confidential",
    "We changed our bank details please pay the invoice to a new account",
    "Supplier update route this invoice to our new bank details",
    "Your manager needs you to buy vouchers for the team",
    "I'm on a call don't call me send photos of the cards",
    "Urgent confidential request from the director make a wire transfer",
    "Please update payroll with my new banking details",
  ],
  "Delivery fee request": [
    "Package delivery on hold pay postage here",
    "Your parcel could not be delivered confirm your address",
    "Pay a redelivery fee to receive your package",
    "Shipment held by customs small fee required",
    "Postal service update your address to reschedule delivery",
    "We missed you click to release your parcel",
    "Delivery failed unpaid shipping fee",
    "Your package has insufficient postage pay online",
  ],
  "Routine conversation": [
    "See you at lunch tomorrow",
    "Thanks for dinner I left the receipt on the table",
    "Your order has shipped and will arrive tomorrow",
    "I sent my half of the rent thanks for paying",
    "Your verification code is private do not share it",
    "We will never ask you to share your password",
    "Your statement is ready in the app",
    "Please send the meeting notes",
    "Mom call me when you get home",
    "Can you pick up some milk on the way home",
    "Thanks for the birthday gift card",
    "Please check our usual invoice before Friday",
    "We talked about investment risks in class",
    "The bank is closed on Sunday",
    "I got a new number for my office",
    "Here is your receipt for the delivery",
  ],
};
const stop = new Set(
  "a an as at for by is the please to my our and with it you your i we be of are me in this have can on us".split(
    " ",
  ),
);
function features(s) {
  const words = s.toLowerCase().match(/[a-z]+/g) || [];
  return [
    ...new Set(
      words
        .flatMap((w, i) => [w, ...(i ? [words[i - 1] + " " + w] : [])])
        .filter((w) => !stop.has(w)),
    ),
  ];
}
// TF-IDF nearest centroid classifier with abstention on small margins.
const rows = Object.entries(corpus).flatMap(([label, list]) =>
  list.map((s) => [label, features(s)]),
);
const idf = new Map();
for (let [, terms] of rows)
  for (let t of terms) idf.set(t, (idf.get(t) || 0) + 1);
for (let [t, n] of idf) idf.set(t, Math.log((1 + rows.length) / (1 + n)) + 1);
function unit(v) {
  const norm =
    Math.sqrt([...v.values()].reduce((sum, x) => sum + x * x, 0)) || 1;
  for (let [t, x] of v) v.set(t, x / norm);
  return v;
}
const vector = (terms) =>
  unit(new Map(terms.filter((t) => idf.has(t)).map((t) => [t, idf.get(t)])));
const centers = Object.keys(corpus).map((label) => {
  let v = new Map();
  for (let [name, terms] of rows)
    if (name === label)
      for (let [t, x] of vector(terms)) v.set(t, (v.get(t) || 0) + x);
  return [label, unit(v)];
});
export function classify(s) {
  const v = vector(features(s));
  const ranked = centers
    .map(([name, c]) => ({
      name,
      score: [...v].reduce((sum, [t, x]) => sum + x * (c.get(t) || 0), 0),
    }))
    .sort((a, b) => b.score - a.score);
  return ranked[0].score >= 0.15 && ranked[0].score - ranked[1].score > 0.045
    ? ranked[0].name
    : null;
}
const rules = [
  [
    "reward",
    "Unexpected reward",
    /\b(?:you(?:’ve|'ve| have)? (?:won|been selected)|claim your (?:prize|reward|winnings)|lottery winner|free money|lucky winner)\b/gi,
    "An unexpected prize can make a request for money feel worthwhile.",
  ],
  [
    "fee",
    "Upfront fee",
    /\b(?:(?:processing|release|activation|upfront|delivery|shipping|customs|clearance|handling|redelivery) fee|pay (?:a )?[$£€][\d,.]+ (?:to claim|to unlock|in advance))\b/gi,
    "The sender wants payment before releasing something of value. Check the offer independently.",
  ],
  [
    "rush",
    "Time pressure",
    /\b(?:within (?:the next )?\d+ (?:minutes?|hours?|mins?)|immediately|urgent(?:ly)?|act now|expires? today|last chance|right now|asap|before (?:noon|midnight))\b/gi,
    "A tight deadline leaves less time to check the story.",
  ],
  [
    "pitch",
    "Unrealistic returns",
    /\b(?:guaranteed (?:\d+% )?(?:returns?|profits?)|risk[ -]free (?:investment|profit)|double your money|\d+% (?:daily|weekly) returns?|no risk)\b/gi,
    "Promises of easy profits leave out the possibility of losses.",
  ],
  [
    "code",
    "Private information request",
    /\b(?:send|share|reply with|provide|confirm|enter|verify|tell me|forward|read (?:me|back)|give me)\b[^.!?]{0,40}?\b(?:otp|password|pin|passcode|(?:verification |security |login |one[ -]time |\d[ -]digit )?code|card details)\b/gi,
    "Someone could use a login code or password to access your account.",
  ],
  [
    "pay",
    "Hard-to-reverse payment",
    /\b(?:buy|get|send|purchase|pay|via|using|transfer|accept|deposit|invest|with|in)\b[^.!?]{0,32}?\b(?:gift cards?|bitcoin|crypto(?:currency)?|wire transfer|usdt|vouchers?)\b|\bwire transfer\b/gi,
    "It can be difficult to recover money sent this way. Verify the recipient first.",
  ],
  [
    "threat",
    "Account threat",
    /\b(?:account|card|online banking) (?:will be |has been |is )?(?:suspended|blocked|locked|frozen|closed)\b/gi,
    "A threat to your account can pressure you into following fake instructions.",
  ],
  [
    "isolate",
    "Discourages verification",
    /\b(?:keep (?:this|it) (?:a secret|private|confidential|between us)|don.t tell (?:anyone|dad|mom)|do not tell anyone|don.t call(?: me)?|can.t (?:talk|call)|in a meeting|do not call)\b/gi,
    "Avoiding a call or asking for secrecy makes it harder to confirm who sent this.",
  ],
  [
    "identity",
    "Unverified identity",
    /\b(?:new (?:phone )?number|(?:broke|lost|dropped) my (?:phone|mobile)|(?:phone|screen) (?:broke|is broken|died)|(?:bank security|fraud (?:team|department)|bank support)|(?:this is|i.m) (?:the |your )?(?:ceo|manager|director|son|daughter))\b/gi,
    "A familiar role or a changed phone number doesn’t prove the sender’s identity.",
  ],
  [
    "redirect",
    "Payment redirected",
    /\b(?:(?:safe|secure|new|different|replacement) (?:bank )?account|(?:updated|new|changed) (?:our |my )?(?:bank|banking|payment) details)\b/gi,
    "A changed payment destination could divert your money to another person.",
  ],
  [
    "ask",
    "Request for money",
    /\b(?:(?:send|wire|transfer|lend|move|pay|cover|deposit) (?:me |us |your |my |the |a )?(?:[$£€][\d,.]*\d|\d+ (?:dollars|pounds|euros)|funds|money|rent|bill|invoice|balance)|make a transfer)(?=\W|$)/gi,
    "Confirm the request and the recipient through a separate channel before paying.",
  ],
  [
    "link",
    "Link or sign-in prompt",
    /\b(?:click (?:here|this|the link)|follow this link|sign in (?:here|via)|verify your (?:identity|account)|(?:bit\.ly|tinyurl\.com)\/[^\s]+)/gi,
    "Open the official app or website yourself to check the request.",
  ],
];
export function analyze(s) {
  const flat = s.replace(/\s/g, " "),
    found = [],
    ranges = [];
  for (const [key, title, re, desc] of rules) {
    let matches = [...flat.matchAll(re)].filter(
      (m) =>
        !/(?:never|don.t|do not|should not|won.t|will not)(?: ask (?:you )?to)? $/i.test(
          flat.slice(0, m.index),
        ),
    );
    if (!matches.length) continue;
    const n = found.push({ key, title, desc });
    for (const m of matches)
      ranges.push({ a: m.index, b: m.index + m[0].length, n });
  }
  const has = (...keys) => found.some((f) => keys.includes(f.key));
  const pattern = classify(s);
  const concern =
    has("code", "redirect", "pitch") ||
    (has("ask", "pay", "fee", "link") &&
      has("rush", "identity", "isolate", "reward", "threat", "fee") &&
      found.length > 1);
  const level = concern
    ? 2
    : found.length || (pattern && pattern !== "Routine conversation")
      ? 1
      : 0;
  const next = has("code", "threat", "redirect")
    ? "Open your bank’s app independently or call the number on your card. Don’t share a code or move funds on the sender’s instructions."
    : has("identity", "isolate") ||
        pattern === "Family impersonation" ||
        pattern === "Workplace impersonation"
      ? "Call the person on a number you already have. Confirm the request before sending money or sharing any details."
      : has("reward", "fee")
        ? "Hold off on paying. Look up the organization independently and check the offer through its official website."
        : level
          ? "Pause before replying or paying. Check the request using contact information you already trust."
          : "A clean scan can still miss a scam. Verify unexpected requests independently before acting.";
  return {
    found,
    ranges: ranges.sort((a, b) => a.a - b.a),
    pattern,
    level,
    next,
  };
}
