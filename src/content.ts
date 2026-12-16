export const sectors = [
  "Agriculture",
  "Health",
  "Mining",
  "Basic Education",
  "Social Sector",
];
export const lessons = [
  [
    "Artificial Intelligence",
    "AI systems perform tasks that usually call for human judgement, such as recognising a pattern or choosing between alternatives.",
    "Can every automated task be called intelligent?",
    "A timer can follow a fixed schedule without interpreting any evidence.",
  ],
  [
    "Training Data",
    "Training data consists of examples a system uses to learn relationships. What those examples leave out matters as much as what they contain.",
    "Does a large sample guarantee fair coverage?",
    "Many examples from one group may still miss other groups.",
  ],
  [
    "Machine Learning",
    "Machine learning is a branch of artificial intelligence in which computer systems learn patterns from data to improve their performance on a task.",
    "Does a model understand why a pattern occurs?",
    "Finding an association does not establish its cause.",
  ],
  [
    "Computer Vision",
    "Computer vision helps computers interpret visual information in photographs and video.",
    "Will a camera see everything a professional would notice?",
    "Lighting, angle and context can all change the result.",
  ],
  [
    "Predictive Analytics",
    "Predictive analytics uses historical patterns to estimate an unknown or future outcome.",
    "Is a forecast a certainty?",
    "A change in local conditions may invalidate an estimate.",
  ],
  [
    "Algorithmic Bias",
    "Algorithmic bias occurs when a system systematically favours or disadvantages certain groups or situations.",
    "Does removing names eliminate bias?",
    "Location or language can still act as a proxy for identity.",
  ],
  [
    "Classification",
    "Classification assigns an input to one of a set of categories using its features.",
    "Is the highest scoring label always correct?",
    "The right category may be absent from the options.",
  ],
  [
    "Human Oversight",
    "Human oversight means people can question, correct or stop a system’s recommendations and remain accountable for decisions.",
    "Is a final click enough to ensure oversight?",
    "Reviewers need time, evidence and authority to intervene.",
  ],
];
const cases = [
  [
    "crop health",
    "leaf photos labelled by agronomists",
    "flag possible signs of crop disease",
    "unfamiliar varieties",
    "inspect the plant in person",
    "a field officer",
    "leaf discolouration",
    "demand for field visits",
    "healthy or potentially affected",
  ],
  [
    "clinic planning",
    "past appointment records",
    "anticipate busy clinic days",
    "people unable to book online",
    "check the estimate with clinic staff",
    "a clinic coordinator",
    "queue lengths",
    "appointment demand",
    "routine or extended visits",
  ],
  [
    "equipment maintenance",
    "vibration readings from haul trucks",
    "spot possible equipment faults",
    "newer machines",
    "ask a technician to verify the alert",
    "a maintenance planner",
    "belt wear",
    "inspection demand",
    "normal or unusual readings",
  ],
  [
    "learning support",
    "anonymous assessment results",
    "identify skills that need more practice",
    "multilingual classes",
    "review the work with a teacher",
    "a teacher",
    "handwritten numbers",
    "demand for tutoring",
    "skills mastered or needing practice",
  ],
  [
    "service planning",
    "anonymous service requests",
    "identify areas needing outreach",
    "residents without internet access",
    "consult local outreach teams",
    "a social worker",
    "damage in public facilities",
    "demand for support",
    "housing or transport requests",
  ],
];
export function example(i: number, field: string) {
  const c = cases[sectors.indexOf(field)];
  if (!c)
    return [
      "No field example has been reviewed yet.",
      "Suggest an example from your work.",
      "Use fictional information only.",
    ];
  const [topic, data, task, missing, check, person, image, future, label] = c;
  return [
    [
      "A tool for " + topic + " can help " + task + ".",
      "For " + topic + ", a team could train a model on " + data + ".",
      "A model learns from " + data + " to help " + task + ".",
      "A vision system could look for " + image + " in images.",
      "A team could estimate " + future + " from past activity.",
      "A system for " + topic + " may perform unevenly across groups.",
      "A tool could sort observations into categories such as " + label + ".",
      "A recommendation for " + topic + " needs someone who can challenge it.",
    ][i],
    [
      "Ask " +
        person +
        " to compare its suggestions with independent observations.",
      "Reserve examples from a different location to test how well the model transfers.",
      "Before acting on a new prediction, " + check + ".",
      "Compare results from two cameras under different lighting.",
      "Compare a forecast with next month’s actual workload before changing the schedule.",
      "Compare error rates on examples involving " +
        missing +
        " with the overall rate.",
      "Set aside ambiguous cases for " + person + " to classify independently.",
      "Give " + person + " a way to record why a suggestion was overruled.",
    ][i],
    "Results may be unreliable for " +
      missing +
      ". Always " +
      check +
      " and protect sensitive information.",
  ];
}
export const criteria = [
  "Factual accuracy",
  "Plain language",
  "Field relevance",
  "Practical value",
  "References",
  "Ethics",
  "Safety",
];
export const barriers = [
  "Technical language",
  "Limited time",
  "Lack of training",
  "Privacy concerns",
  "Connectivity",
  "None",
];
export const questions = [
  [
    "How does machine learning improve?",
    "By finding patterns in examples",
    "By storing only fixed instructions",
  ],
  [
    "A model performs well elsewhere. What should you do first?",
    "Use it immediately",
    "Test it with representative local examples",
  ],
  ["What can a strong prediction show?", "An association", "A proven cause"],
  [
    "A team wants to share records in a discussion. What should they use?",
    "Identifiable work records",
    "A fictional case",
  ],
];
export const focus = [
  [
    "Checking crop alerts",
    "Can a leaf photo confirm a disease?",
    "Drought and infection can look similar. Ask a field officer to check the plant.",
    "Uneven access to phones can leave small farms out of training data.",
    "A crop alert model was trained in another district.",
    "Check local varieties with an extension officer",
    "Send every alert to growers immediately",
    "How do we include farms with poor connectivity?",
  ],
  [
    "Planning clinic capacity",
    "Do low bookings mean low need?",
    "A booking system misses people without reliable phone access. Review walk-in demand as well.",
    "Privacy concerns may limit record sharing. Use anonymous counts.",
    "A clinic forecasts attendance from online bookings.",
    "Compare the estimate with walk-in counts",
    "Assume all patients book online",
    "How should clinics account for walk-in visits?",
  ],
  [
    "Prioritising equipment inspections",
    "Does a quiet dashboard mean every machine is working?",
    "A sensor can stop reporting. Keep independent checks in place.",
    "Old equipment may lack comparable sensor readings.",
    "An alert tool was trained on a different fleet.",
    "Compare alerts with independent inspections",
    "Treat every new reading as directly comparable",
    "How can experienced operators help interpret unusual readings?",
  ],
  [
    "Targeting extra practice",
    "Does a low score reveal a fixed ability?",
    "It reflects a particular task and context. Ask learners to explain their thinking.",
    "Limited devices and language differences can distort participation.",
    "An assessment flags a multilingual class for extra practice.",
    "Review the tasks and language with the teacher",
    "Assign permanent ability groups from the score",
    "How do we separate a language barrier from a gap in understanding?",
  ],
  [
    "Planning fair outreach",
    "Do fewer requests prove a community needs fewer services?",
    "Access barriers can hide unmet needs. Invite feedback from local groups.",
    "Fear of stigma may discourage residents from using named services.",
    "An outreach model uses online service requests.",
    "Consult groups without digital access",
    "Give priority only to the highest online counts",
    "How can we account for needs that never appear in service records?",
  ],
];
export const demoUsers = ["0", "6", "4", "3", "5"],
  demoReviewers = ["1", "7", "8", "9", "10"];
