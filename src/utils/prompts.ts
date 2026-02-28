export const RUBIN_PROMPTS = [
  "What are you noticing today that you haven't noticed before?",
  "What wants to exist through you?",
  "Describe beauty you encountered today.",
  "What rule are you ready to break?",
  "What would you create if no one would ever see it?",
  "What does your intuition know that your mind hasn't admitted yet?",
  "What are you afraid to make?",
  "Where is nature showing you something right now?",
  "What's the most honest thing you could say today?",
  "What are you trying too hard at?",
  "What would feel effortless to create?",
  "What idea keeps returning to you?",
  "Describe a moment of aliveness from today.",
  "What is trying to be born through your work?",
  "What old idea are you still carrying that no longer serves the work?",
  "What would you make if you had no fear of failure?",
  "What constraints are secretly liberating you?",
  "What are you not saying in your work?",
]

export const LAWS_OF_NATURE_PROMPTS = [
  { type: 'emotional', text: "What emotion drove most of my decisions today? What was underneath it?", tag: 'emotional-audit' },
  { type: 'shadow', text: "What did I deflect, avoid, or project onto others today?", tag: 'shadow' },
  { type: 'rationality', text: "Where did I let emotion masquerade as reason?", tag: 'rationality' },
  { type: 'role', text: "What role did I play today — performer, victim, rescuer? Was it conscious?", tag: 'roles' },
  { type: 'grandiosity', text: "Where did ego inflate my sense of importance today?", tag: 'grandiosity' },
  { type: 'envy', text: "Was there a moment of envy today? What does it reveal about my deepest desires?", tag: 'envy' },
  { type: 'covetous', text: "What did I observe that I want to understand rather than acquire?", tag: 'observation' },
  { type: 'mortality', text: "If this were my last month, would today's actions align with my deepest values?", tag: 'mortality' },
  { type: 'conformity', text: "Where did I conform when I wanted to diverge? What held me back?", tag: 'conformity' },
  { type: 'aggression', text: "Where did passive aggression or repressed anger surface today?", tag: 'aggression' },
  { type: 'gender', text: "What masculine and feminine energies were at play in my interactions today?", tag: 'gender-dynamics' },
  { type: 'resentment', text: "What resentment am I carrying? What is it really about?", tag: 'resentment' },
  { type: 'narcissism', text: "Where did I need validation today that I could have given myself?", tag: 'narcissism' },
  { type: 'compulsive', text: "What compulsive behavior surfaced? What need was it serving?", tag: 'compulsion' },
  { type: 'generational', text: "What patterns from my upbringing did I repeat without awareness today?", tag: 'generational' },
  { type: 'sublime', text: "Did I experience any moment that made me feel small in the best way?", tag: 'sublime' },
]

export const LAWS_OF_POWER_PROMPTS = [
  { text: "Did I say more than necessary today? What would silence have accomplished?", law: "Law 4: Always Say Less Than Necessary" },
  { text: "Who held the most power in my interactions today? What gave them that power?", law: "Law 1: Never Outshine the Master" },
  { text: "Where could I have been more strategic about timing?", law: "Law 35: Master the Art of Timing" },
  { text: "Did I act from a position of strength or desperation?", law: "Law 28: Enter Action with Boldness" },
  { text: "Where did I let others dictate the terms? How could I have set them myself?", law: "Law 31: Control the Options" },
  { text: "What reputation am I building, intentionally or not?", law: "Law 5: So Much Depends on Reputation" },
  { text: "Did I conceal any intentions today — or reveal them prematurely?", law: "Law 3: Conceal Your Intentions" },
  { text: "Where could I have used absence to increase my value?", law: "Law 16: Use Absence to Increase Respect" },
]

export const MASTERY_REFLECTIONS = [
  "What would your future master self think of today's effort?",
  "Where did you resist the discomfort of learning?",
  "What feedback did you receive (explicitly or implicitly) today?",
  "What would it mean to go 10x deeper into your craft?",
  "Who is the mentor (alive, dead, or imagined) who would push you furthest right now?",
]

export const getDailyReflectionPrompt = (date: string): typeof LAWS_OF_NATURE_PROMPTS[0] => {
  const dayOfYear = Math.floor(
    (new Date(date).getTime() - new Date(new Date(date).getFullYear(), 0, 0).getTime()) / 86400000
  )
  return LAWS_OF_NATURE_PROMPTS[dayOfYear % LAWS_OF_NATURE_PROMPTS.length]
}

export const getDailyRubinPrompt = (date: string): string => {
  const dayOfYear = Math.floor(
    (new Date(date).getTime() - new Date(new Date(date).getFullYear(), 0, 0).getTime()) / 86400000
  )
  return RUBIN_PROMPTS[dayOfYear % RUBIN_PROMPTS.length]
}
