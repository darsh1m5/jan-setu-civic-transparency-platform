# Complaint Classification

[`lib/classify.ts`](../lib/classify.ts) is a **rule-based keyword heuristic**. It is not a
trained model, it has no measured accuracy, and it never looks at image pixels.

## Categories

| Category | Department | Severity |
|---|---|---|
| Streetlight outage | Electricity Board | High |
| Pothole / road damage | Roads & Bridges | High |
| Drainage obstruction | Water & Sewage | High |
| Waste management | Municipal Corp | Medium |
| Water supply leak | Water & Sewage | Medium |
| Fallen tree / obstruction | Municipal Corp | High |
| Zebra crossing / signage | PWD | Medium |
| Footpath damage | Municipal Corp | Medium |

Each category has *strong* and *weak* phrase lists in `lib/data.ts`.

## Scoring

Phrases match on word boundaries, so `road` does not match `abroad`. Each listed phrase counts once.

```
score      = 34 × strong hits + 11 × weak hits + 6 if the file name contains a phrase
confidence = round(55 + 0.7 × score
                   + min(14, max(0, words − 4) × 1.5)   detail bonus
                   + 9 if a photo is attached
                   − 16 if the top two scores differ by < 12 (both above 0)
                   − 30 if the text suggests the issue is resolved)
confidence is clamped to 35–97
```

If nothing matches, or the text has fewer than two words, there is no category and
confidence is fixed at 54 with a photo or 38 without.

A report **needs review** when confidence is below 62 or it looks resolved. The
highest-scoring category wins; on a tie, the one listed first.

**"Confidence" is a hand-tuned score, not a probability.** A 90% result does not mean
it is right nine times in ten.

## Resolved-issue detection

Words such as "fixed" or "resolved" flag a report, except when directly negated
("not fixed", "never repaired") or in "no longer working".

## What is stored

The server re-runs the classifier and stores title, category, department and priority
(`medium` when review is needed). Confidence, rationale and the suggested demo tender
are not stored, and there is no review queue: an unmatched report goes to Municipal Corp.

## Limitations

- English only; no Hindi or Hinglish.
- No stemming or spelling correction.
- Negation handling covers simple adjacent forms only.
- A photo raises the score whatever it shows.
- No labelled evaluation set exists.

A sensible next step is to collect labelled, consented reports, measure this baseline,
and only then compare a trained model against it.
