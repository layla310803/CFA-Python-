# Python for CFA Candidates

An introduction to Python for CFA candidates with no programming background. The examples are built on curriculum formulas and run in the browser through [Pyodide](https://pyodide.org), so nothing needs to be installed. Exercises check their own output, and progress is stored in the browser.

**Live site:** https://layla310803.github.io/CFA-Python-/

## Lessons

Part 1 (lessons 1–10) covers Python foundations, roughly CFA's *Python Programming Fundamentals* module. Part 2 (lessons 11–16) covers the topics of the Level II module *Python, Data Science, and AI*.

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
| 11 | Loading & Cleaning Data | read_csv, cleaning, merge, resample | data preparation for big data projects |
| 12 | Charts with matplotlib | line, histogram, scatter, bar | fat tails, drawdowns, beta |
| 13 | Regression with statsmodels | OLS, formulas, diagnostics, logit | Level II multiple regression, heteroskedasticity, serial correlation, multicollinearity |
| 14 | Machine Learning | scikit-learn workflow, metrics, CV, LASSO, PCA, k-means | Level II machine learning |
| 15 | Neural Networks | MLPRegressor, MLPClassifier | forecasting EPS changes, classification |
| 16 | Text & Sentiment | bag of words, TF-IDF, dictionaries | Level II big data projects (text analysis) |

## Run locally

Plain static files, no build step:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

An internet connection is needed to load Python in the browser.

---
This is an independent study aid. It is not affiliated with or endorsed by CFA Institute. CFA® and Chartered Financial Analyst® are trademarks owned by CFA Institute.
