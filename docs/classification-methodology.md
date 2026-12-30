# Complaint Classification Methodology

The implementation in `lib/classify.ts` is a deterministic, rule-based text heuristic. It defines civic issue categories and department mappings, searches descriptions for strong and weak phrases, compares category scores, and adjusts confidence using description detail, whether an evidence image URL is present, category ambiguity, and negation/resolution language. Low-confidence or negated reports are flagged for review.

The image is not analysed by a vision model: the current implementation only checks whether an image URL is present. The output should be described as heuristic categorisation, not AI image recognition or a trained ML classifier.
