# Analytics

> Every figure in the Overview, Data Explorer, Aggregation, Regression and Tender Ledger
> views is **synthetic**. None of it is government data.

## Data source

`lib/data.ts` generates the dataset with a seeded pseudo-random generator (mulberry32,
seed `20260906`), so it is identical on every load: **136 complaints and 38 tenders**
across 19 named Dehradun localities. Contractor names, budgets, spending, statuses,
resolution times and warranty dates are invented. Coordinates are approximate.

- Sanctioned amounts are random between ₹1.8 lakh and ₹49 lakh per complaint.
- Spend is 70–100% of that for resolved records and 15–85% otherwise.
- Tenders group complaints by category and city and sum their amounts.
- The "repeat-defect flag" is set at random (8% chance). **No repeat detection is performed.**

## Aggregation

Group by department, category, status, city or priority, then take a count, a sum of
sanctioned or spent amounts, the difference (sanctioned − spent), or the mean
resolution time. The overall average is computed over records, not over group averages.

## Linear regression

Ordinary least squares with one predictor:

```
slope     = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)²
intercept = ȳ − slope × x̄
R²        = [Σ(x − x̄)(y − ȳ)]² / [Σ(x − x̄)² × Σ(y − ȳ)²]
```

Fit labels are fixed thresholds: Strong ≥ 0.7, Moderate ≥ 0.4, Weak ≥ 0.15, otherwise Negligible.

## Reading the results carefully

- Relationships reflect how the generator was written. Spend is derived from the sanctioned amount, so they correlate by construction.
- Regression is descriptive only: no causation, significance tests or residual checks.
- "Resolution time" also has values for unresolved records, and averages include them.
- With this seed no tender meets the "low utilisation" rule, so that panel is empty.
