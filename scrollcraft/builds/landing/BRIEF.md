# BRIEF: AU Resume Creator landing page

Partly interviewed, partly authored. The user answered two of the eight topics
(quoted below). The rest were decided by Claude and are marked **Authored**.
The visuals question was skipped, so the build uses the zero-cost default
(CSS and real markup, no generated images).

## 1. Vibe
User: **"Premium minimal"**.
Authored detail: quiet, exact, confident. References: a well-set A4 page, a
proofreader's marked-up galley, the calm of a good passport office form.

## 2. The scroll journey (authored)
1. See both versions of a resume side by side at once.
2. Watch the messy one get rewritten into the Australian one, line by line.
3. Understand what you do and what the tool does.
4. Trust it: what it never does, what you get back.
5. The Australian side wins the page, and you convert yours.

## 3. Energy curve (authored)
Calm open, rising through the rewrite, quiet in the middle, resolved and still at the end.

## 4. Feeling curve and peak (authored)
| Act | Feeling | What causes it |
|---|---|---|
| Split open | Recognition | Their own kind of resume on the left, the target on the right, both readable at once |
| The rewrite | Relief, then satisfaction | Each flaw is struck out on the left as its fix sets on the right, and the divider names the rule |
| How it works | Ease | Three plain steps against three things it does for you |
| Trust | Reassurance | Specific promises: nothing stored, no invented facts |
| Collapse | Resolve | The divider sweeps away, the Australian side takes the whole page, one button |

**Peak:** "It fixed my resume one line at a time while I scrolled, and told me why
each change was made." Lives in act 2, which gets the most scroll room.

**Tell-someone sentence:** It's the site where you watch your resume become an
Australian one, rule by rule.

## 5. The one thing no other site does (authored)
The divider is a proofreader. As each line pair crosses it, the divider stamps
the rule that changed it ("Date of birth removed", "Australian spelling",
"Dates as month and year") and leaves the stamp in a running tally on the divider.

## 6. Range
User: **"Premium minimal"**.

## 7. One world or distinct scenes
User: **"Distinct scenes"**.

## 8. Assets
None supplied (question skipped). Authored: no generation, no spend. Visuals
are real typeset resume sheets in HTML, so the before and after are real text.
The sample resume is fictional and labelled "Sample".

## Grammar
Split stage (uniqueness.md 2.7). Before/after is literally the product.
- Filmic one-shot lost: user asked for distinct scenes, and hides the comparison.
- Chaptered editorial lost: no long-form argument to read.
- Live surface lost: the converter UI lives at /convert; the landing argues the change.
- Continuous world lost: no geography.
- Typographic poster lost: the resume itself is the imagery.
- Gallery lost: there are no options to browse.
- Rhythmic cutlist lost: wrong energy for premium minimal.

## Authored silence
None. Every act has content in both columns.

## Implementation note
The site is a Next.js app, so the scroll mechanics are a small React hook that
writes a progress value per act, rather than the vanilla scrollcraft engine.
