import { describe, expect, it } from 'vitest'
import { classify } from '@/lib/classify'

describe('classify: routing', () => {
  it.each([
    ['There is a huge pothole on the main road', 'pothole', 'Roads & Bridges'],
    ['The street light near my house is not working', 'streetlight', 'Electricity Board'],
    ['A clogged drain is causing waterlogging here', 'drainage', 'Water & Sewage'],
    ['Uncollected garbage is lying next to the market', 'waste', 'Municipal Corp'],
    ['The zebra crossing outside school has faded', 'zebra-crossing', 'PWD'],
  ])('routes "%s"', (text, category, department) => {
    const result = classify(text, false)
    expect(result.category?.key).toBe(category)
    expect(result.category?.department).toBe(department)
  })

  it('matches whole words only', () => {
    expect(classify('We travelled abroad and saw adaptation work', false).category).toBeNull()
  })

  it('sends unrecognised text to manual review', () => {
    expect(classify('Something odd happened yesterday', false)).toMatchObject({ category: null, needsReview: true, confidence: 38, tenderId: null })
  })
})

describe('classify: confidence', () => {
  const text = 'pipe burst near the school'

  it('adds a fixed bonus for an attached photo', () => {
    const weak = 'there is a leak'
    expect(classify(weak, true).confidence - classify(weak, false).confidence).toBe(9)
  })

  it('stays between 35 and 97', () => {
    expect(classify(`${text} leak water supply tap valve leaking seepage wastage pipeline leak`, true).confidence).toBeLessThanOrEqual(97)
    expect(classify('the tap is fixed', false).confidence).toBeGreaterThanOrEqual(35)
  })
})

describe('classify: resolved-issue detection', () => {
  const flagged = (text: string) => classify(text, false).rationale.includes('already be resolved')

  it.each(['the pothole has been fixed', 'streetlight is working fine now', 'the water leak is no longer there'])('flags "%s"', (text) => {
    expect(flagged(text)).toBe(true)
  })

  it.each(['the pothole is still unresolved', 'the pothole has not been fixed', 'streetlight is no longer working', 'the drain was never repaired'])(
    'does not flag "%s"',
    (text) => {
      expect(flagged(text)).toBe(false)
    },
  )
})
