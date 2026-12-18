// These details are for Ask Rito only. Keep them out of the public profile API.
const indiaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
});

function ageOn(birth, today) {
  const years = Number(today.slice(0, 4)) - Number(birth.slice(0, 4));
  return years - Number(today.slice(5) < birth.slice(5));
}

const pet = /\b(?:bono|dog|doggo|pet|pup|puppy|retriever|breed)\b/i;
const birthday = /\b(?:birthday|bday|birth(?:date|place)?|born|dob|age|how old|hometown|grew up|where (?:are you|r u) from)\b/i;
const school = /\b(?:schools?|schooling|education|studied|grades?|class|tenth|twelfth|10(?:th)?|12(?:th)?|boards?|cbse|dps|vagdevi|marks?|scores?|percentages?|maths?|mathematics|physics|chem(?:istry)?|hindi|english|social studies|science marks|scored in science)\b/i;

export function background(messages, raw, now = new Date()) {
  const today = indiaDate.format(now);
  const turns = messages.filter(m => m.role === "user").slice(-3).map(m => m.content);
  const topic = turns.join(" ");
  const facts = [];
  if (pet.test(topic)) {
    facts.push(`Bono is my golden retriever, born 2 February 2023. He's ${ageOn("2023-02-02", today)} years old. There's a photo of him in Gallery.`);
  }
  if (!raw) return facts;
  let info;
  try {
    info = JSON.parse(raw);
  } catch {
    return facts;
  }
  const personal = turns.some(line => birthday.test(line) && (!pet.test(line) || /\b(?:you and|and you|rito)\b/i.test(line)));
  if (personal && /^\d{4}-\d{2}-\d{2}$/.test(info?.birth)) {
    const born = new Date(info.birth);
    if (Number.isFinite(born.getTime()) && indiaDate.format(born) === info.birth && info.birth <= today) {
      const date = born.toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Asia/Kolkata" });
      const place = info.place ? " in " + info.place : "";
      facts.push(`I was born on ${date}${place}. I'm ${ageOn(info.birth, today)} years old.`);
    }
  }
  if (school.test(topic) && info?.class10 && info?.class12) {
    facts.push(
      "I studied through Class 10. " + info.class10,
      "Class 12 at " + info.class12,
      "Only give the subject breakdown when asked. Keep the classes separate.",
    );
  }
  return facts;
}

// Each configurable topic has pipe-separated phrases. No user-generated regexes.
const normalize = text => text.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim();

function topicNotes(config, line) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return [];
  return Object.entries(config)
    .filter(([key, value]) => key !== "voice" && typeof value === "string" && value.trim()
      && key.split("|").map(normalize).some(phrase => phrase && (" " + line + " ").includes(" " + phrase + " ")))
    .map(([, value]) => value);
}

export function personality(messages, raw) {
  const empty = { notes: [], reply: null };
  if (!raw) return empty;
  let topics;
  try {
    topics = JSON.parse(raw);
  } catch {
    return empty;
  }
  if (!topics || typeof topics !== "object" || Array.isArray(topics)) return empty;

  const turns = messages.filter(m => m.role === "user").slice(-2).map(m => normalize(m.content));
  const last = turns.at(-1) || "";
  const followUp = turns.length > 1 && /^(why|how so|tell me more|and|what about|what else|really|elaborate|does he|did you|what do you mean)\b/.test(last);
  const previous = turns.at(-2) || "";
  const style = typeof topics.voice === "string" ? [topics.voice] : [];
  let selected = topicNotes(topics, last);
  const replies = topicNotes(topics.replies, last);
  const reply = replies.length === 1 && messages.at(-2)?.content !== replies[0] ? replies[0] : null;
  if (!selected.length && !replies.length && followUp) {
    selected = [...topicNotes(topics.replies, previous), ...topicNotes(topics, previous)];
  }
  return { notes: [...style, ...replies, ...selected.slice(0, 3)], reply };
}
