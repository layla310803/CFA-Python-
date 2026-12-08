# Python for CFA Candidates

A free, beginner-friendly course that teaches Python from absolute zero using the finance you study for the CFA exams. Every code example runs **in your browser** (via [Pyodide](https://pyodide.org)), so there's nothing to install. Exercises check your answers automatically, and your progress is saved in your browser.

**Live site:** https://layla310803.github.io/CFA-Python-/

## Lessons

| # | Lesson | Python | CFA topics |
|---|--------|--------|-----------|
| 1 | Hello, Finance | print, variables, f-strings | position value, coupons |
| 2 | Math & Returns | operators, `math` | HPR, FV/PV, continuous compounding, EAR |
| 3 | Making Decisions | if / elif / else | NPV rule, margin calls, premium/discount bonds |
| 4 | Loops & Time Value | for, while, break | annuities, doubling time, amortization |
| 5 | Lists & Dictionaries | lists, dicts, comprehensions | arithmetic vs geometric mean, portfolio weights |
| 6 | Functions | def, return, defaults | PV, FV, annuity payments, NPV, IRR |
| 7 | Fixed Income | functions together | bond price, YTM, Macaulay/modified duration |
| 8 | Statistics & Risk | `statistics`, zip | variance, covariance, correlation, portfolio SD, Sharpe |
| 9 | NumPy & pandas | arrays, DataFrames | matrix portfolio variance, returns, beta |
| 10 | Capstone | everything | annualized return/vol, max drawdown, tracking error, IR |

## Run locally

It's a plain static site with no build step:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

An internet connection is needed to load Python in the browser.

---
This is an independent study aid. It is not affiliated with or endorsed by CFA Institute. CFA® and Chartered Financial Analyst® are trademarks owned by CFA Institute.
