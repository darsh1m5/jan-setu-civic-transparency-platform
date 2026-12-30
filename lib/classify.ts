import { CATEGORY_CONFIG, NEGATIONS, TENDERS, type CategoryConfig } from './data'

export type ClassificationResult = {
  title: string
  category: CategoryConfig | null
  severity: 'High' | 'Medium' | 'Low' | 'Needs review'
  confidence: number
  rationale: string
  tenderId: string | null
  tenderLabel: string
  needsReview: boolean
}

// Image filenames rarely carry real content signal, but many phone cameras
// and quick web saves embed a hint (e.g. "streetlight_pole.jpg" or a screen
// capture named after the issue). We treat that as a small corroborating
// signal on top of the text model rather than a primary signal, since a
// production system would replace this with a real vision-model call.
function imageFilenameSignal(fileName: string | null, category: CategoryConfig) {
  if (!fileName) return 0
  const normalized = fileName.toLowerCase()
  const hit = [...category.strong, ...category.weak].some((phrase) => normalized.includes(phrase.replace(/\s+/g, '')) || normalized.includes(phrase.replace(/\s+/g, '_')) || normalized.includes(phrase.replace(/\s+/g, '-')))
  return hit ? 6 : 0
}

// Cache compiled word-boundary regexes per phrase so repeated classify()
// calls (e.g. while a citizen is typing) don't recompile them every time.
const phraseRegexCache = new Map<string, RegExp>()

function phraseRegex(phrase: string) {
  let re = phraseRegexCache.get(phrase)
  if (!re) {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    // \b works for single words; multi-word phrases just need boundaries at
    // the outer edges so "not working" doesn't also match inside a longer word.
    re = new RegExp(`\\b${escaped}\\b`, 'i')
    phraseRegexCache.set(phrase, re)
  }
  return re
}

// Real word-boundary matching — a plain substring check previously let short
// weak phrases like "road" or "tap" match inside unrelated words such as
// "broad", "abroad", or "adaptation", which silently corrupted scores and
// hurt classification accuracy. Boundary-anchored matching removes those
// false positives.
function countPhraseHits(normalized: string, phrases: string[]) {
  return phrases.filter((phrase) => phraseRegex(phrase).test(normalized)).length
}

export function classify(text: string, hasPhoto: boolean, fileName: string | null = null): ClassificationResult {
  const normalized = ` ${text.toLowerCase().trim()} `
  const wordCount = normalized.trim().split(/\s+/).filter(Boolean).length
  const hasNegation = NEGATIONS.some((n) => normalized.includes(n))

  const scored = CATEGORY_CONFIG.map((category) => {
    const strongHits = countPhraseHits(normalized, category.strong)
    const weakHits = countPhraseHits(normalized, category.weak)
    const imageBonus = imageFilenameSignal(fileName, category)
    const score = strongHits * 34 + weakHits * 11 + imageBonus
    return { category, score, strongHits, weakHits }
  }).sort((a, b) => b.score - a.score)

  const best = scored[0]
  const runnerUp = scored[1]
  const ambiguous = best.score > 0 && runnerUp.score > 0 && best.score - runnerUp.score < 12

  if (!best || best.score === 0 || wordCount < 2) {
    return {
      title: 'Civic issue requiring review',
      category: null,
      severity: 'Needs review',
      confidence: hasPhoto ? 54 : 38,
      rationale: 'The description did not contain enough signal to confidently match a known category. A department reviewer should verify the evidence before a tender is linked.',
      tenderId: null,
      tenderLabel: 'Will be recommended after review',
      needsReview: true,
    }
  }

  const detailBonus = Math.min(14, Math.max(0, wordCount - 4) * 1.5)
  const photoBonus = hasPhoto ? 9 : 0
  const ambiguityPenalty = ambiguous ? 16 : 0
  const negationPenalty = hasNegation ? 30 : 0
  let confidence = Math.round(55 + best.score * 0.7 + detailBonus + photoBonus - ambiguityPenalty - negationPenalty)
  confidence = Math.max(35, Math.min(97, confidence))

  const needsReview = confidence < 62 || hasNegation
  const rationaleParts = [best.category.rationale]
  if (ambiguous) rationaleParts.push('Signals overlapped with another category, so confidence was reduced.')
  if (!hasPhoto) rationaleParts.push('Add a photo to strengthen the evidence trail and raise confidence.')
  else rationaleParts.push('The attached photo is included in the evidence trail and contributed to the score.')
  if (hasNegation) rationaleParts.push('The description suggests the issue may already be resolved; flagged for confirmation.')

  const matchingTender = TENDERS.filter((t) => t.category.key === best.category.key).sort((a, b) => a.progress - b.progress)[0]

  return {
    title: needsReview ? `${best.category.label} (unconfirmed)` : best.category.label,
    category: best.category,
    severity: needsReview ? 'Needs review' : best.category.severity,
    confidence,
    rationale: rationaleParts.join(' '),
    tenderId: needsReview ? null : matchingTender?.id ?? null,
    tenderLabel: needsReview ? 'Will be recommended after review' : matchingTender ? `${matchingTender.id} — ${matchingTender.title}` : 'No active tender for this asset yet',
    needsReview,
  }
}
