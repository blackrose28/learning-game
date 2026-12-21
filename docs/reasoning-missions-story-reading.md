# Truyện ngắn (story reading) family

Status: engineering implemented and verified locally. Parent review of the story
bank beyond the first three samples, and the child pilot, remain pending.

## Why

The child (grade 2) has thin Vietnamese vocabulary and stalls on comprehension
questions about short stories: "What did you learn after reading this?", "Why
did the pig feel shame?", "What did you like about the story and why?". Those
questions climb a ladder — literal recall, inference about feelings, lesson,
opinion with a reason — so the family trains that ladder directly, with new
words learned in context instead of from lists.

## Shape

- Family `story_reading`, template `story_reading_v1`, in the same mission
  loop as every other family: same attempt ledger, offline queue, API, D1
  table, parent panel, Training/Adventure/Challenge screens. No D1 migration:
  the ledger payload already stores the mission definition.
- The bank (`STORY_BANK` in `missions/storyReading.ts`) holds 24 reviewed
  stories, 4–6 short sentences each, teaching two new words that appear
  verbatim in the text and are highlighted in the passage. The first three
  stories are the parent-reviewed level sample; the first mission in the
  family is always the first sample (Hạt đậu của An) with its base questions.
- Every story carries a variant question set — the other new word, a
  different detail, a different "why" — and the seed picks which set a
  mission asks (`variantIndex` rides in the parameters). A repeated story
  therefore asks different questions, and the distinct-mission retry treats
  the two sets as different missions. Later stories deliberately reuse
  earlier target words in new contexts (kiên nhẫn, nhường nhịn, đoàn kết,
  tự hào, lo lắng, yêu thương…) for spaced repetition. 24 stories × 2 sets
  is 48 distinct missions before any question repeats.
- The whole story definition rides in the mission parameters, so a stored
  attempt stays valid even if the bank is edited later. Parameters are copied
  field by field and validated (target words and the inference evidence
  sentence must appear in the text; each scored question has exactly three
  choices with one correct).
- Guided steps climb the ladder: `word_meaning` (new word from context),
  `recall` (what happened), `inference` (why the character felt that way),
  `lesson` (what the story teaches), `final` (favourite part plus a reason).
  The opinion step lists every choice in `acceptedChoiceIds` — there is no
  wrong opinion, only the shape of an answer with a reason.
- Independent support keeps only the lesson question as the final step, the
  same fade the other families use. Challenge therefore asks for the lesson
  with no scaffold and no hints.
- Hints: strategy names the new words and where answers hide; partial quotes
  the inference evidence sentence to re-read; worked is the lesson sentence,
  which is also the completion message. Step feedback points back at the
  evidence sentence for inference, and at the highlighted word for meaning.
- Objectives `story_word_meaning`, `story_recall`, `story_inference`,
  `story_lesson`, `story_opinion` feed the Reasoning tab and the focus
  recommendation, so the parent can see which rung of the ladder breaks.
- Parent opt-in like every family: Settings tab toggle "Short stories
  (Truyện ngắn)"; Adventure inclusion follows the same enablement and
  five-arrow cadence. Default settings enable no families, so nothing changes
  until the parent turns it on.

## Verification

- Engine: `storyReading.test.ts` — bank integrity (24 stories, unique ids and
  prompts, two target words and both evidence sentences in text, variant asks
  about the other word), guided ladder order and objectives, opinion accepts
  every choice, independent keeps only the lesson, determinism per seed, seed
  picks the question set, unreviewed definitions rejected, full attempt flow
  with restore, hint/feedback content.
- Web: `ReasoningTraining.test.tsx` story block — passage renders with new
  words highlighted, story hint labels, all five steps answerable, completion
  shows the lesson, progress records family and inference/word objectives.
