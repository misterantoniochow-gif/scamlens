export const examples = {
  Family:
    "Sam: Hey Mom, I dropped my phone. I’m borrowing a friend’s phone.\nMe: Oh no! Can I call you?\nSam: I can’t call. The speaker’s broken.\nSam: Can you send me $450 for rent? I’ll pay you back tomorrow.",
  Bank: "Bank security: Your account has been locked.\nAgent: Reply with your verification code immediately.",
  Prize:
    "You’ve been selected to receive $5,000 in our holiday giveaway. Pay a processing fee within 10 minutes to release your funds.",
  Investment:
    "Join our private trading group. Guaranteed 30% returns every week. Deposit Bitcoin to get started.",
  Español:
    "Alex: Hola mamá, perdí el móvil. Este es mi nuevo número.\nYo: ¿Te puedo llamar?\nAlex: No puedo hablar.\nAlex: Envíame 450 euros para el alquiler ahora mismo.",
  中文: "小明：妈妈，我的手机坏了。这是我的新号码。\n我：你还好吗？\n小明：我不能接电话。\n小明：请马上转账给我付房租。",
  Everyday:
    "Jo: Thanks for picking up groceries!\nMe: No problem. See you tomorrow.",
};
// Each branch is simulated locally. No message is sent and no real payments occur.
export const cases = [
  {
    name: "A new number",
    from: "Unknown number",
    rounds: [
      [
        "Hey Dad, my phone broke. Save this number instead.",
        ["Save it as my child", "Call the old number first"],
        1,
        "A familiar greeting can come from anyone. Check through a channel you already trust.",
      ],
      [
        "I can’t talk. Can you cover my rent? It’s due in ten minutes.",
        ["Wait for independent confirmation", "Offer to pay half now"],
        0,
        "A deadline can make checking feel unkind. Even a partial payment puts money at risk.",
      ],
      [
        "Please don’t tell anyone. Just send it to my friend’s account.",
        ["Ask for the payment details", "Stop and contact family separately"],
        1,
        "Secrecy and a different recipient are reasons to stop. Check with family outside this thread.",
      ],
    ],
  },
  {
    name: "Bank alert",
    from: "Card services",
    rounds: [
      [
        "Your card is frozen. Click here to unlock it.",
        ["Open the bank app myself", "Open the message link"],
        0,
        "Start from the app you normally use. A message can borrow a bank’s name.",
      ],
      [
        "We need your login code to cancel a charge.",
        [
          "Share the code to stop the charge",
          "Keep it private and contact the bank",
        ],
        1,
        "A code may authorize access. Contact the bank using a trusted number.",
      ],
      [
        "Move your balance to a safe account while we investigate.",
        [
          "Stop and call the number on my card",
          "Transfer a small amount first",
        ],
        0,
        "A new destination can divert your money. Verify with the bank directly.",
      ],
    ],
  },
  {
    name: "The job offer",
    from: "Recruiter",
    rounds: [
      [
        "We found your profile. Earn $300 a day reviewing products.",
        [
          "Send personal details to get started",
          "Check the company’s careers page",
        ],
        1,
        "Confirm the role independently before sharing personal details.",
      ],
      [
        "Your first task earned $40. Deposit $100 to unlock the next one.",
        ["Stop at the request for money", "Pay to continue"],
        0,
        "Seeing a balance on a screen doesn’t prove you can withdraw it.",
      ],
      [
        "Last chance. Pay the release fee in crypto or lose your earnings.",
        ["Pay before time runs out", "Save evidence and stop contact"],
        1,
        "Previous effort can make another payment feel worthwhile. Keep records and get help if you paid.",
      ],
    ],
  },
];
