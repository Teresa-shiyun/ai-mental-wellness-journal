import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type Phase = "stress" | "recovery" | "stable";

const STRESS_TEMPLATES = [
  `Long day. The deadline felt like a wall today and I kept circling the same problem without traction. Skipped lunch again. My shoulders are tight. I keep telling myself it's temporary but I'm not sure I believe it tonight.`,
  `Couldn't sleep last night and it showed in every meeting today. Snapped at a colleague over something tiny. I felt the irritation flare up before I could catch it. Not proud of that. Going to try to log off earlier tomorrow.`,
  `That review went worse than I hoped. The feedback wasn't unfair but it stings. I've been spinning on it all evening, replaying things I should have said. Trying to remember this is one moment, not a verdict.`,
  `Anxiety has been humming under everything this week. Hard to name what's underneath it. Maybe it's the project, maybe it's the news, maybe it's that I haven't seen anyone in days. The body keeps score.`,
  `Felt drained by 2pm and just powered through with caffeine. Productivity was okay but I can feel the cost. Need to stop running on borrowed energy.`,
  `Worry is loud tonight. Convinced something is wrong and I can't pinpoint what. My mind keeps offering worst-case scenarios like a vending machine.`,
  `Cried in the bathroom at work. Don't want to make it a thing. Came back to my desk and finished the slides. Maybe that counts as resilience, maybe it's something else.`,
  `Tired in a way that sleep doesn't seem to fix. Too many threads to hold. I keep dropping the smaller ones — names, details, where I put my keys.`,
  `Got passed over for the project I wanted. Doing my best to be a good sport about it. Underneath that I feel small and overlooked.`,
  `Stress headache all afternoon. Tried to push through and ended up making a careless mistake on the report. Will fix it in the morning. Tonight I just want quiet.`,
];

const RECOVERY_TEMPLATES = [
  `Slept eight hours last night. Walked to the cafe instead of taking the bus. The sun was sharp and clean and for the first time in a week my chest felt looser.`,
  `Texted with a friend I'd been meaning to reach out to. We both apologized for being slow and then laughed about it. Connection is medicine I keep underestimating.`,
  `Tried that breathing exercise the app suggested. Felt silly at first then surprisingly calm. Going to do it again tomorrow before opening my laptop.`,
  `Cooked instead of ordering in. Just a simple pasta but the rhythm of chopping and stirring slowed me down. Ate at the table without the laptop. Small thing, big difference.`,
  `Closed the laptop at 6pm sharp. Read fiction for an hour. Remembered that I am a person, not just a series of deliverables.`,
  `Went for a run. The first kilometer was awful, then something settled. By the end my mind felt scrubbed. Endorphins are real and I should not forget that.`,
  `Laughed at something my partner said and realized it had been a few days since I'd really laughed. The laugh kind of took me by surprise.`,
  `Got the apology email I needed. Doesn't fix everything but it loosened a knot I'd been carrying. I feel like I can move forward now.`,
  `Made a list of three things I'm proud of this week. Felt corny writing it. Felt a little better after.`,
  `Helped a colleague with their slides and got into flow. Useful and seen — turns out that combination is one of my favorites.`,
];

const STABLE_TEMPLATES = [
  `Quiet day. Nothing dramatic. Worked steadily, took the dog for a walk, made dinner. The kind of day I sometimes mistake for boring but probably is actually called peace.`,
  `Decent meeting day. Got through my list. Didn't accomplish anything spectacular and didn't lose ground either. Equilibrium has its own rewards.`,
  `Read a long article that made me think. Sent it to a friend. Sometimes a good thought is enough to make a day feel worthwhile.`,
  `Had to push through a frustrating bug for two hours. Solved it eventually. Felt the satisfaction of a small win.`,
  `Plain Tuesday. Nothing to report. Sometimes that's exactly what I need.`,
  `Worked from a cafe today. The background hum of other people's lives is oddly soothing.`,
  `One of those days where nothing went wrong and nothing went spectacularly right. I'm learning to be okay with that being most days.`,
  `Caught up on emails I'd been avoiding. The dread of doing them was bigger than the doing. As usual.`,
  `Had a hard moment this evening — felt overwhelmed by a chore that should have been easy. Sat with it, made tea, kept going. Small wave, small recovery.`,
  `Quietly grateful tonight. For the people I texted with, for the bed I'm about to climb into, for tomorrow being available.`,
];

const PHASE_FOR_DAY = (i: number): Phase => {
  if (i < 10) return "stress";
  if (i < 20) return "recovery";
  return "stable";
};

const MOOD_BY_PHASE: Record<Phase, [number, number]> = {
  stress: [-4, -1],
  recovery: [0, 4],
  stable: [-1, 3],
};

const EMOTIONS_BY_PHASE: Record<Phase, () => Record<string, number>> = {
  stress: () => ({
    joy: rand(0, 0.15),
    calm: rand(0, 0.2),
    surprise: rand(0, 0.1),
    sadness: rand(0.3, 0.6),
    fear: rand(0.4, 0.7),
    anger: rand(0.1, 0.4),
  }),
  recovery: () => ({
    joy: rand(0.3, 0.6),
    calm: rand(0.3, 0.6),
    surprise: rand(0.05, 0.2),
    sadness: rand(0.05, 0.25),
    fear: rand(0.05, 0.25),
    anger: rand(0, 0.15),
  }),
  stable: () => ({
    joy: rand(0.2, 0.5),
    calm: rand(0.4, 0.7),
    surprise: rand(0.05, 0.15),
    sadness: rand(0.05, 0.2),
    fear: rand(0.05, 0.2),
    anger: rand(0, 0.15),
  }),
};

const NOTES_BY_PHASE: Record<Phase, string[]> = {
  stress: [
    "Heavy day. You showed up — that matters.",
    "Tender day. Be gentle with yourself.",
    "A lot to carry. Worth naming.",
  ],
  recovery: [
    "A lighter breath today. Hold it.",
    "Something is shifting. Notice it.",
    "Small win, real win.",
  ],
  stable: [
    "Steady day. Roots grow here.",
    "An ordinary, honest day.",
    "Quiet wins also count.",
  ],
};

const REFLECTIONS_BY_PHASE: Record<Phase, string[]> = {
  stress: [
    "There's weight in today's words. You let yourself say what was heavy, and that honesty is its own act of care. Tomorrow doesn't need to be a triumph — just one breath, one small kindness toward yourself. What's one thing you could put down for tonight?",
    "I notice you carrying a lot — work, body, mind, all asking for attention at once. That's exhausting in a way that isn't your fault. The fact that you wrote it down is part of how it gets metabolized. What would the smallest possible rest look like?",
    "This is a hard stretch. You're describing it without sugar-coating, which takes courage. Underneath all of it, you're still showing up to the page. What have you been telling yourself that might not be entirely fair?",
  ],
  recovery: [
    "Something is loosening. You're noticing brightness without dismissing it, and that's a meaningful shift. The body remembers what helps. What conditions made this possible — and how could you protect a little of that tomorrow?",
    "There's a quiet hopefulness here. Not loud, not naive — just real. Recovery isn't linear, but moments like this are evidence. What did past-you do that present-you wants to thank?",
    "A small reset is happening. The friend, the walk, the meal — none of it is dramatic, all of it is real. What would it look like to let that be enough today?",
  ],
  stable: [
    "Today reads as steady. Not flashy, not painful — the kind of page that often gets overlooked but often holds the most. What were you quietly tending to today?",
    "An ordinary day, named honestly. There's a lot to be said for the rhythm of showing up without drama. What's one thing about today you'd want to remember a year from now?",
    "You're describing equilibrium. It's underrated. The systems and small habits doing the work in the background — they count. What's one of them worth thanking?",
  ],
};

const QUICK_MOOD_BY_PHASE: Record<Phase, () => number> = {
  stress: () => Math.random() < 0.5 ? 1 : 2,
  recovery: () => Math.random() < 0.5 ? 4 : 5,
  stable: () => Math.random() < 0.6 ? 3 : 4,
};

const DOMINANT_BY_PHASE: Record<Phase, () => string> = {
  stress: () => choose(["fear", "sadness", "anger"]),
  recovery: () => choose(["joy", "calm"]),
  stable: () => choose(["calm", "joy"]),
};

function rand(lo: number, hi: number) {
  return +(lo + Math.random() * (hi - lo)).toFixed(2);
}
function randInt(lo: number, hi: number) {
  return Math.floor(lo + Math.random() * (hi - lo + 1));
}
function choose<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function main() {
  await prisma.weeklyReflection.deleteMany();
  await prisma.entry.deleteMany();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const phase = PHASE_FOR_DAY(29 - i);
    const [moodLo, moodHi] = MOOD_BY_PHASE[phase];
    let moodScore = randInt(moodLo, moodHi);

    // Insert one bad day in the stable phase for variance.
    if (phase === "stable" && (29 - i) === 24) moodScore = -3;

    const template = choose(
      phase === "stress" ? STRESS_TEMPLATES :
      phase === "recovery" ? RECOVERY_TEMPLATES :
      STABLE_TEMPLATES
    );

    await prisma.entry.create({
      data: {
        date,
        content: template,
        quickMood: QUICK_MOOD_BY_PHASE[phase](),
        moodScore,
        dominantEmotion: DOMINANT_BY_PHASE[phase](),
        emotions: JSON.stringify(EMOTIONS_BY_PHASE[phase]()),
        aiNote: choose(NOTES_BY_PHASE[phase]),
        reflection: choose(REFLECTIONS_BY_PHASE[phase]),
        alertLevel: "none",
      },
    });
  }

  console.log("Seeded 30 entries spanning a stress → recovery → stable arc.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
