// Auto-generated from M:\projecto1 syllabus
export const GENERATED_REVISION_CARDS = [
  {
    "id": 1,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 01_Excel",
    "question": "In Excel, which function replaces VLOOKUP with left/right lookup and exact-match default?",
    "options": [
      {
        "k": "A",
        "text": "HLOOKUP"
      },
      {
        "k": "B",
        "text": "XLOOKUP"
      },
      {
        "k": "C",
        "text": "MATCH"
      },
      {
        "k": "D",
        "text": "OFFSET"
      }
    ],
    "answer": 1,
    "explain": "XLOOKUP defaults to exact match and works in any direction."
  },
  {
    "id": 2,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 01_Excel",
    "question": "Which PivotTable setting turns raw sums into '% of Row Total' or 'Difference From'?",
    "options": [
      {
        "k": "A",
        "text": "Conditional Formatting"
      },
      {
        "k": "B",
        "text": "Value Field Settings → Show Values As"
      },
      {
        "k": "C",
        "text": "Data Validation"
      },
      {
        "k": "D",
        "text": "Goal Seek"
      }
    ],
    "answer": 1,
    "explain": "Show Values As computes percentages and running differences without helper columns."
  },
  {
    "id": 3,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 01_Excel",
    "question": "Which PivotTable Report Layout repeats labels cleanly for downstream CSV/deck exports?",
    "options": [
      {
        "k": "A",
        "text": "Compact Form"
      },
      {
        "k": "B",
        "text": "Tabular Form + Repeat All Item Labels"
      },
      {
        "k": "C",
        "text": "Outline Form only"
      },
      {
        "k": "D",
        "text": "Classic Print View"
      }
    ],
    "answer": 1,
    "explain": "Tabular Form with Repeat All Item Labels keeps every column self-contained."
  },
  {
    "id": 4,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 01_Excel",
    "question": "What is a Metric Tree used for in business analytics?",
    "options": [
      {
        "k": "A",
        "text": "Sorting database indexes"
      },
      {
        "k": "B",
        "text": "Decomposing a North-Star KPI into additive/multiplicative driver metrics"
      },
      {
        "k": "C",
        "text": "Compressing Excel workbooks"
      },
      {
        "k": "D",
        "text": "Normalizing SQL tables"
      }
    ],
    "answer": 1,
    "explain": "Metric trees link operational levers directly to top-level business outcomes."
  },
  {
    "id": 5,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 01_Excel",
    "question": "In Excel, what does SUMIFS(sum_range, criteria_range1, criteria1, ...) return?",
    "options": [
      {
        "k": "A",
        "text": "Count of matching rows"
      },
      {
        "k": "B",
        "text": "Sum of cells meeting multiple AND conditions"
      },
      {
        "k": "C",
        "text": "Average of matching rows"
      },
      {
        "k": "D",
        "text": "Maximum matching value"
      }
    ],
    "answer": 1,
    "explain": "SUMIFS aggregates values that satisfy all specified criteria."
  },
  {
    "id": 6,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 01_Excel",
    "question": "Which shortcut creates an Excel Table with structured references?",
    "options": [
      {
        "k": "A",
        "text": "Ctrl + T"
      },
      {
        "k": "B",
        "text": "Ctrl + Shift + V"
      },
      {
        "k": "C",
        "text": "Alt + F11"
      },
      {
        "k": "D",
        "text": "Ctrl + H"
      }
    ],
    "answer": 0,
    "explain": "Ctrl + T converts a range into a dynamic Excel Table."
  },
  {
    "id": 7,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 02_SQL",
    "question": "Which SQL JOIN keeps all rows from the left table and fills unmatched right columns with NULL?",
    "options": [
      {
        "k": "A",
        "text": "INNER JOIN"
      },
      {
        "k": "B",
        "text": "LEFT JOIN"
      },
      {
        "k": "C",
        "text": "CROSS JOIN"
      },
      {
        "k": "D",
        "text": "SELF JOIN"
      }
    ],
    "answer": 1,
    "explain": "LEFT JOIN preserves every row from the left table."
  },
  {
    "id": 8,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 02_SQL",
    "question": "With ORDER BY inside OVER(...), what is the default window frame if no frame clause is written?",
    "options": [
      {
        "k": "A",
        "text": "Entire partition"
      },
      {
        "k": "B",
        "text": "RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW"
      },
      {
        "k": "C",
        "text": "Previous row only"
      },
      {
        "k": "D",
        "text": "Following row only"
      }
    ],
    "answer": 1,
    "explain": "The default frame with ORDER BY is UNBOUNDED PRECEDING to CURRENT ROW."
  },
  {
    "id": 9,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 02_SQL",
    "question": "Why prefer a CTE (WITH ...) over deeply nested subqueries?",
    "options": [
      {
        "k": "A",
        "text": "CTEs bypass indexes"
      },
      {
        "k": "B",
        "text": "CTEs read top-down and name intermediate steps clearly"
      },
      {
        "k": "C",
        "text": "Subqueries cannot use WHERE"
      },
      {
        "k": "D",
        "text": "CTEs persist permanently on disk"
      }
    ],
    "answer": 1,
    "explain": "CTEs make multi-step logic readable and reusable."
  },
  {
    "id": 10,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 02_SQL",
    "question": "What is the key difference between WHERE and HAVING in SQL?",
    "options": [
      {
        "k": "A",
        "text": "WHERE filters rows before GROUP BY; HAVING filters groups after aggregation"
      },
      {
        "k": "B",
        "text": "HAVING runs before FROM"
      },
      {
        "k": "C",
        "text": "WHERE can filter aggregate functions like SUM()"
      },
      {
        "k": "D",
        "text": "They are identical"
      }
    ],
    "answer": 0,
    "explain": "WHERE filters individual rows; HAVING filters aggregated groups."
  },
  {
    "id": 11,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 02_SQL",
    "question": "Which window function assigns consecutive ranks without gaps on ties (1, 1, 2)?",
    "options": [
      {
        "k": "A",
        "text": "RANK()"
      },
      {
        "k": "B",
        "text": "DENSE_RANK()"
      },
      {
        "k": "C",
        "text": "ROW_NUMBER()"
      },
      {
        "k": "D",
        "text": "NTILE()"
      }
    ],
    "answer": 1,
    "explain": "DENSE_RANK() leaves no gaps after tied values."
  },
  {
    "id": 12,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 02_SQL",
    "question": "What does EXPLAIN ANALYZE do that plain EXPLAIN does not?",
    "options": [
      {
        "k": "A",
        "text": "Skips execution"
      },
      {
        "k": "B",
        "text": "Actually executes the query and reports real timing and row counts"
      },
      {
        "k": "C",
        "text": "Creates an index"
      },
      {
        "k": "D",
        "text": "Deletes cached plans"
      }
    ],
    "answer": 1,
    "explain": "EXPLAIN ANALYZE runs the query to compare estimated vs actual rows/time."
  },
  {
    "id": 13,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 02_Git",
    "question": "Which Git command creates and switches to a new branch in one step?",
    "options": [
      {
        "k": "A",
        "text": "git switch -c <branch>"
      },
      {
        "k": "B",
        "text": "git fetch --all"
      },
      {
        "k": "C",
        "text": "git merge --abort"
      },
      {
        "k": "D",
        "text": "git status -s"
      }
    ],
    "answer": 0,
    "explain": "git switch -c (or git checkout -b) creates and checks out a new branch."
  },
  {
    "id": 14,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 02_Git",
    "question": "What does git stash do?",
    "options": [
      {
        "k": "A",
        "text": "Deletes untracked files permanently"
      },
      {
        "k": "B",
        "text": "Temporarily shelves uncommitted changes so you can switch branches cleanly"
      },
      {
        "k": "C",
        "text": "Pushes tags to origin"
      },
      {
        "k": "D",
        "text": "Rewrites commit history"
      }
    ],
    "answer": 1,
    "explain": "git stash saves dirty working-tree changes on a stack."
  },
  {
    "id": 15,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 03_Statistics",
    "question": "For a heavily right-skewed salary distribution, which center measure is more robust to outliers?",
    "options": [
      {
        "k": "A",
        "text": "Arithmetic mean"
      },
      {
        "k": "B",
        "text": "Median"
      },
      {
        "k": "C",
        "text": "Range"
      },
      {
        "k": "D",
        "text": "Variance"
      }
    ],
    "answer": 1,
    "explain": "The median depends on rank order, not extreme tail values."
  },
  {
    "id": 16,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 03_Statistics",
    "question": "What does the Central Limit Theorem (CLT) state?",
    "options": [
      {
        "k": "A",
        "text": "All raw data is normal"
      },
      {
        "k": "B",
        "text": "The sampling distribution of the sample mean approaches normal as sample size grows"
      },
      {
        "k": "C",
        "text": "Variance always equals zero"
      },
      {
        "k": "D",
        "text": "Outliers disappear in large samples"
      }
    ],
    "answer": 1,
    "explain": "CLT enables normal-theory inference on sample means for large n."
  },
  {
    "id": 17,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 03_Statistics",
    "question": "What is a p-value in hypothesis testing?",
    "options": [
      {
        "k": "A",
        "text": "Probability the null hypothesis is true"
      },
      {
        "k": "B",
        "text": "Probability of observing data at least as extreme as yours assuming H0 is true"
      },
      {
        "k": "C",
        "text": "Probability the alternative hypothesis is false"
      },
      {
        "k": "D",
        "text": "Effect size in percent"
      }
    ],
    "answer": 1,
    "explain": "p-value = P(data >= observed | H0)."
  },
  {
    "id": 18,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 03_Statistics",
    "question": "What is a Type I error (alpha)?",
    "options": [
      {
        "k": "A",
        "text": "Failing to reject a false null hypothesis"
      },
      {
        "k": "B",
        "text": "Rejecting a true null hypothesis (false positive)"
      },
      {
        "k": "C",
        "text": "Using too large a sample"
      },
      {
        "k": "D",
        "text": "Measuring variance instead of mean"
      }
    ],
    "answer": 1,
    "explain": "Type I error is a false positive; Type II (beta) is a false negative."
  },
  {
    "id": 19,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 04_AB_Testing",
    "question": "Why must you fix sample size (or use sequential testing) before running an A/B test instead of peeking early?",
    "options": [
      {
        "k": "A",
        "text": "Peeking reduces server load"
      },
      {
        "k": "B",
        "text": "Repeatedly checking and stopping early inflates false-positive rate (alpha)"
      },
      {
        "k": "C",
        "text": "It makes variance negative"
      },
      {
        "k": "D",
        "text": "Randomization fails after 24 hours"
      }
    ],
    "answer": 1,
    "explain": "Optional stopping inflates Type I error unless sequential boundaries are used."
  },
  {
    "id": 20,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 04_AB_Testing",
    "question": "What is Sample Ratio Mismatch (SRM) in an A/B test?",
    "options": [
      {
        "k": "A",
        "text": "A bug where observed traffic split deviates significantly from the intended allocation"
      },
      {
        "k": "B",
        "text": "When p < 0.05"
      },
      {
        "k": "C",
        "text": "When conversion rate is 0%"
      },
      {
        "k": "D",
        "text": "When two metrics are correlated"
      }
    ],
    "answer": 0,
    "explain": "SRM indicates broken randomization/logging and invalidates test results."
  },
  {
    "id": 21,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 04_AB_Testing",
    "question": "What does Minimum Detectable Effect (MDE) determine?",
    "options": [
      {
        "k": "A",
        "text": "The smallest lift worth detecting, which drives required sample size"
      },
      {
        "k": "B",
        "text": "The maximum server latency"
      },
      {
        "k": "C",
        "text": "The p-value cutoff"
      },
      {
        "k": "D",
        "text": "The number of variants allowed"
      }
    ],
    "answer": 0,
    "explain": "Smaller MDE requires larger sample size (inversely proportional to MDE^2)."
  },
  {
    "id": 22,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 05_Python",
    "question": "In Pandas, how does df.loc[] differ from df.iloc[]?",
    "options": [
      {
        "k": "A",
        "text": ".loc uses integer positions; .iloc uses labels"
      },
      {
        "k": "B",
        "text": ".loc uses index labels (inclusive slice); .iloc uses 0-based integer positions"
      },
      {
        "k": "C",
        "text": "Both are identical"
      },
      {
        "k": "D",
        "text": ".iloc only works on strings"
      }
    ],
    "answer": 1,
    "explain": ".loc is label-based; .iloc is integer-position-based."
  },
  {
    "id": 23,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 05_Python",
    "question": "Which Pandas method groups rows and computes summary statistics per group?",
    "options": [
      {
        "k": "A",
        "text": "df.pivot_longer()"
      },
      {
        "k": "B",
        "text": "df.groupby(...).agg(...)"
      },
      {
        "k": "C",
        "text": "df.melt()"
      },
      {
        "k": "D",
        "text": "df.drop_duplicates()"
      }
    ],
    "answer": 1,
    "explain": "groupby().agg() splits, applies aggregations, and combines results."
  },
  {
    "id": 24,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 06_PowerBI",
    "question": "In Power BI DAX, which function modifies or overrides filter context?",
    "options": [
      {
        "k": "A",
        "text": "SUMX()"
      },
      {
        "k": "B",
        "text": "CALCULATE()"
      },
      {
        "k": "C",
        "text": "RELATED()"
      },
      {
        "k": "D",
        "text": "DISTINCTCOUNT()"
      }
    ],
    "answer": 1,
    "explain": "CALCULATE() evaluates an expression under modified filter context."
  },
  {
    "id": 25,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 06_PowerBI",
    "question": "Why is a Star Schema preferred over a single flat wide table in Power BI?",
    "options": [
      {
        "k": "A",
        "text": "Flat tables cannot be saved"
      },
      {
        "k": "B",
        "text": "Star schemas separate Fact and Dimension tables, simplifying DAX and improving compression/performance"
      },
      {
        "k": "C",
        "text": "Star schemas remove all relationships"
      },
      {
        "k": "D",
        "text": "DAX only works with 1 table"
      }
    ],
    "answer": 1,
    "explain": "Star schema (fact + dimensions) is the optimal data model for VertiPaq and DAX."
  },
  {
    "id": 26,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 06_PowerBI",
    "question": "When should you use a line chart instead of a bar chart?",
    "options": [
      {
        "k": "A",
        "text": "Comparing unrelated categories"
      },
      {
        "k": "B",
        "text": "Showing a continuous trend over time"
      },
      {
        "k": "C",
        "text": "Showing parts of a whole with 15 categories"
      },
      {
        "k": "D",
        "text": "Displaying a single KPI"
      }
    ],
    "answer": 1,
    "explain": "Line charts emphasize continuity and rate of change over ordered time."
  },
  {
    "id": 27,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 07_Product_Analytics",
    "question": "What is a Cohort Retention analysis?",
    "options": [
      {
        "k": "A",
        "text": "Total revenue divided by headcount"
      },
      {
        "k": "B",
        "text": "Tracking how a group of users who joined in the same period continues returning over time"
      },
      {
        "k": "C",
        "text": "Sorting tables alphabetically"
      },
      {
        "k": "D",
        "text": "A/B testing button colors"
      }
    ],
    "answer": 1,
    "explain": "Cohort retention reveals whether product stickiness is improving across user waves."
  },
  {
    "id": 28,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 07_Product_Analytics",
    "question": "Why are Funnel conversion rates broken down step-by-step?",
    "options": [
      {
        "k": "A",
        "text": "To hide drop-offs"
      },
      {
        "k": "B",
        "text": "To pinpoint the exact stage where users abandon the flow"
      },
      {
        "k": "C",
        "text": "To replace SQL queries"
      },
      {
        "k": "D",
        "text": "To increase chart colors"
      }
    ],
    "answer": 1,
    "explain": "Step-by-step funnels isolate the highest-leverage bottleneck."
  },
  {
    "id": 29,
    "bucket": "new",
    "type": "Recall",
    "source": "DA · 08_Storytelling",
    "question": "What makes an executive data slide effective?",
    "options": [
      {
        "k": "A",
        "text": "Putting raw SQL in the title"
      },
      {
        "k": "B",
        "text": "Leading with the insight/action in the title and highlighting only the supporting numbers"
      },
      {
        "k": "C",
        "text": "Using 3D pie charts"
      },
      {
        "k": "D",
        "text": "Showing every table column"
      }
    ],
    "answer": 1,
    "explain": "Action titles + clean visual hierarchy let decision-makers grasp the takeaway immediately."
  },
  {
    "id": 30,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 02_Math",
    "question": "Why fit StandardScaler on train data only, then transform validation/test?",
    "options": [
      {
        "k": "A",
        "text": "To run faster"
      },
      {
        "k": "B",
        "text": "To prevent data leakage from test statistics into training"
      },
      {
        "k": "C",
        "text": "Because test sets have no mean"
      },
      {
        "k": "D",
        "text": "To increase variance"
      }
    ],
    "answer": 1,
    "explain": "Fitting on test data leaks test distribution into scaling parameters."
  },
  {
    "id": 31,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 02_Math",
    "question": "What does the dot product of two orthogonal vectors equal?",
    "options": [
      {
        "k": "A",
        "text": "1"
      },
      {
        "k": "B",
        "text": "0"
      },
      {
        "k": "C",
        "text": "-1"
      },
      {
        "k": "D",
        "text": "Infinity"
      }
    ],
    "answer": 1,
    "explain": "Orthogonal vectors have cos(90°) = 0, so their dot product is 0."
  },
  {
    "id": 32,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 02_Math",
    "question": "What does PCA (Principal Component Analysis) maximize?",
    "options": [
      {
        "k": "A",
        "text": "Class separability directly"
      },
      {
        "k": "B",
        "text": "Variance along orthogonal principal axes"
      },
      {
        "k": "C",
        "text": "Number of features"
      },
      {
        "k": "D",
        "text": "Training loss"
      }
    ],
    "answer": 1,
    "explain": "PCA projects data onto orthogonal directions of maximum variance."
  },
  {
    "id": 33,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 03_Classical_ML",
    "question": "A model has 99% train accuracy and 62% validation accuracy. Which issue dominates?",
    "options": [
      {
        "k": "A",
        "text": "High bias (underfitting)"
      },
      {
        "k": "B",
        "text": "High variance (overfitting)"
      },
      {
        "k": "C",
        "text": "Too much L2 penalty"
      },
      {
        "k": "D",
        "text": "Under-sampling"
      }
    ],
    "answer": 1,
    "explain": "A wide train-val gap signals overfitting (high variance)."
  },
  {
    "id": 34,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 03_Classical_ML",
    "question": "Which regularisation penalty drives some weights to exact zero for feature selection?",
    "options": [
      {
        "k": "A",
        "text": "L2 (Ridge)"
      },
      {
        "k": "B",
        "text": "L1 (Lasso)"
      },
      {
        "k": "C",
        "text": "Dropout"
      },
      {
        "k": "D",
        "text": "BatchNorm"
      }
    ],
    "answer": 1,
    "explain": "L1 penalty produces sparse solutions with exact zero coefficients."
  },
  {
    "id": 35,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 03_Classical_ML",
    "question": "When false negatives are very costly (e.g. fraud/cancer screening), which metric is critical?",
    "options": [
      {
        "k": "A",
        "text": "Precision"
      },
      {
        "k": "B",
        "text": "Recall (Sensitivity)"
      },
      {
        "k": "C",
        "text": "R-squared"
      },
      {
        "k": "D",
        "text": "Silhouette score"
      }
    ],
    "answer": 1,
    "explain": "Recall = TP / (TP + FN) directly penalizes missed positives."
  },
  {
    "id": 36,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 03_Classical_ML",
    "question": "What does the sigmoid function output in Logistic Regression?",
    "options": [
      {
        "k": "A",
        "text": "Unbounded log-odds"
      },
      {
        "k": "B",
        "text": "A probability in (0, 1)"
      },
      {
        "k": "C",
        "text": "Hard class 0 or 1"
      },
      {
        "k": "D",
        "text": "Squared residual"
      }
    ],
    "answer": 1,
    "explain": "σ(z) = 1 / (1 + e^-z) maps log-odds to probability."
  },
  {
    "id": 37,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 03_Classical_ML",
    "question": "How does Gradient Boosting differ from Random Forest?",
    "options": [
      {
        "k": "A",
        "text": "Random Forest is sequential; Boosting is parallel"
      },
      {
        "k": "B",
        "text": "Gradient Boosting trains trees sequentially on residuals; Random Forest averages independent bootstrap trees"
      },
      {
        "k": "C",
        "text": "Boosting cannot do regression"
      },
      {
        "k": "D",
        "text": "Random Forest needs feature scaling"
      }
    ],
    "answer": 1,
    "explain": "Bagging reduces variance via parallel trees; boosting reduces bias via sequential residual trees."
  },
  {
    "id": 38,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 03_Classical_ML",
    "question": "Why use Stratified K-Fold on imbalanced classification?",
    "options": [
      {
        "k": "A",
        "text": "Runs K times faster"
      },
      {
        "k": "B",
        "text": "Preserves class proportions in every fold"
      },
      {
        "k": "C",
        "text": "Deletes majority class rows"
      },
      {
        "k": "D",
        "text": "Tunes learning rate"
      }
    ],
    "answer": 1,
    "explain": "Stratified K-Fold keeps minority class representation consistent across folds."
  },
  {
    "id": 39,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 03_Classical_ML",
    "question": "What does ROC-AUC measure?",
    "options": [
      {
        "k": "A",
        "text": "Accuracy at threshold 0.5 only"
      },
      {
        "k": "B",
        "text": "Probability a random positive ranks higher than a random negative across all thresholds"
      },
      {
        "k": "C",
        "text": "Mean squared error"
      },
      {
        "k": "D",
        "text": "Training time"
      }
    ],
    "answer": 1,
    "explain": "ROC-AUC is threshold-independent ranking quality."
  },
  {
    "id": 40,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 03_Classical_ML",
    "question": "Which algorithm is sensitive to feature scaling because it relies on Euclidean distance?",
    "options": [
      {
        "k": "A",
        "text": "Decision Tree"
      },
      {
        "k": "B",
        "text": "K-Nearest Neighbors (KNN) & SVM"
      },
      {
        "k": "C",
        "text": "Random Forest"
      },
      {
        "k": "D",
        "text": "XGBoost"
      }
    ],
    "answer": 1,
    "explain": "Distance/margin-based methods (KNN, SVM, K-Means) require scaled features."
  },
  {
    "id": 41,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 03_Classical_ML",
    "question": "In K-Means clustering, what does the Elbow Method plot?",
    "options": [
      {
        "k": "A",
        "text": "Accuracy vs epochs"
      },
      {
        "k": "B",
        "text": "Within-cluster sum of squares (inertia) vs number of clusters K"
      },
      {
        "k": "C",
        "text": "Precision vs Recall"
      },
      {
        "k": "D",
        "text": "Loss vs learning rate"
      }
    ],
    "answer": 1,
    "explain": "The elbow shows diminishing returns in inertia reduction as K increases."
  },
  {
    "id": 42,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 04_Deep_Learning",
    "question": "What problem do residual (skip) connections in ResNets solve?",
    "options": [
      {
        "k": "A",
        "text": "Tokenization"
      },
      {
        "k": "B",
        "text": "Vanishing gradients in very deep networks"
      },
      {
        "k": "C",
        "text": "SQL injection"
      },
      {
        "k": "D",
        "text": "Missing values"
      }
    ],
    "answer": 1,
    "explain": "Skip connections provide a direct gradient highway during backpropagation."
  },
  {
    "id": 43,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 04_Deep_Learning",
    "question": "Why does Scaled Dot-Product Attention divide QK^T by sqrt(d_k)?",
    "options": [
      {
        "k": "A",
        "text": "To make weights negative"
      },
      {
        "k": "B",
        "text": "To prevent large dot products from pushing softmax into tiny-gradient saturation"
      },
      {
        "k": "C",
        "text": "To reduce batch size"
      },
      {
        "k": "D",
        "text": "To remove positional encoding"
      }
    ],
    "answer": 1,
    "explain": "Scaling keeps variance near 1 so softmax gradients remain healthy."
  },
  {
    "id": 44,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 04_RAG",
    "question": "In a RAG pipeline, what is the role of the vector database?",
    "options": [
      {
        "k": "A",
        "text": "Training the LLM weights"
      },
      {
        "k": "B",
        "text": "Retrieving semantically similar document chunks via embedding similarity"
      },
      {
        "k": "C",
        "text": "Compiling Python code"
      },
      {
        "k": "D",
        "text": "Serving CSS"
      }
    ],
    "answer": 1,
    "explain": "Vector search grounds LLM responses in relevant retrieved context."
  },
  {
    "id": 45,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 05_TensorFlow",
    "question": "In Keras, what does model.compile(optimizer=..., loss=..., metrics=...) configure?",
    "options": [
      {
        "k": "A",
        "text": "Dataset download"
      },
      {
        "k": "B",
        "text": "The training optimizer, objective loss function, and evaluation metrics"
      },
      {
        "k": "C",
        "text": "Docker networking"
      },
      {
        "k": "D",
        "text": "GPU driver version"
      }
    ],
    "answer": 1,
    "explain": "compile() wires the learning algorithm before model.fit()."
  },
  {
    "id": 46,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 06_GenAI",
    "question": "What is the key difference between a plain LLM prompt and an Agentic system?",
    "options": [
      {
        "k": "A",
        "text": "Agents cannot use prompts"
      },
      {
        "k": "B",
        "text": "Agents can plan, call external tools/APIs, observe outputs, and iterate"
      },
      {
        "k": "C",
        "text": "Agents never use memory"
      },
      {
        "k": "D",
        "text": "Plain prompts run faster GPUs"
      }
    ],
    "answer": 1,
    "explain": "Tool use + iterative observation/planning turns an LLM into an agent."
  },
  {
    "id": 47,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 07_Docker_API",
    "question": "In a Dockerfile, why copy requirements.txt and pip install before copying source code?",
    "options": [
      {
        "k": "A",
        "text": "Docker requires it"
      },
      {
        "k": "B",
        "text": "To reuse cached dependency layers when only app code changes"
      },
      {
        "k": "C",
        "text": "It shrinks Python"
      },
      {
        "k": "D",
        "text": "It disables caching"
      }
    ],
    "answer": 1,
    "explain": "Layer ordering avoids reinstalling dependencies on every code edit."
  },
  {
    "id": 48,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 07_Docker_API",
    "question": "Why is FastAPI popular for serving ML models?",
    "options": [
      {
        "k": "A",
        "text": "It only runs in browsers"
      },
      {
        "k": "B",
        "text": "Automatic Pydantic request validation, OpenAPI docs, and async performance"
      },
      {
        "k": "C",
        "text": "It replaces PyTorch"
      },
      {
        "k": "D",
        "text": "It requires no Python"
      }
    ],
    "answer": 1,
    "explain": "FastAPI gives type-safe schemas and fast ASGI serving out of the box."
  },
  {
    "id": 49,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 08_MLOps",
    "question": "What is the difference between Data Drift and Concept Drift?",
    "options": [
      {
        "k": "A",
        "text": "They are identical"
      },
      {
        "k": "B",
        "text": "Data drift = P(X) shifts; Concept drift = P(y|X) relationship shifts"
      },
      {
        "k": "C",
        "text": "Concept drift is only missing values"
      },
      {
        "k": "D",
        "text": "Data drift only affects images"
      }
    ],
    "answer": 1,
    "explain": "Data drift changes input distributions; concept drift changes the target mapping."
  },
  {
    "id": 50,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 08_MLOps",
    "question": "What does MLflow Tracking primarily record?",
    "options": [
      {
        "k": "A",
        "text": "Only HTML templates"
      },
      {
        "k": "B",
        "text": "Parameters, metrics, artifacts, and model versions per experiment run"
      },
      {
        "k": "C",
        "text": "Browser cookies"
      },
      {
        "k": "D",
        "text": "Linux kernel logs"
      }
    ],
    "answer": 1,
    "explain": "MLflow provides reproducible experiment tracking and a model registry."
  },
  {
    "id": 51,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 08_MLOps",
    "question": "Why use Terraform in MLOps infrastructure?",
    "options": [
      {
        "k": "A",
        "text": "To plot confusion matrices"
      },
      {
        "k": "B",
        "text": "To define and version cloud infrastructure reproducibly as code (IaC)"
      },
      {
        "k": "C",
        "text": "To clean CSVs"
      },
      {
        "k": "D",
        "text": "To replace Git"
      }
    ],
    "answer": 1,
    "explain": "Infrastructure as Code makes environments repeatable and auditable."
  },
  {
    "id": 52,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 08_MLOps",
    "question": "What is the purpose of Evidently / data quality checks in an ML pipeline?",
    "options": [
      {
        "k": "A",
        "text": "Training faster"
      },
      {
        "k": "B",
        "text": "Detecting schema violations, missingness, and feature/target drift in production"
      },
      {
        "k": "C",
        "text": "Minifying JS"
      },
      {
        "k": "D",
        "text": "Replacing unit tests"
      }
    ],
    "answer": 1,
    "explain": "Monitoring catches silent degradation before business metrics drop."
  },
  {
    "id": 53,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 09_Cloud",
    "question": "In AWS Shared Responsibility Model, who is responsible for patching the guest OS on an EC2 instance?",
    "options": [
      {
        "k": "A",
        "text": "AWS"
      },
      {
        "k": "B",
        "text": "The customer"
      },
      {
        "k": "C",
        "text": "DNS providers"
      },
      {
        "k": "D",
        "text": "No one"
      }
    ],
    "answer": 1,
    "explain": "AWS secures the cloud infrastructure; the customer secures what runs on EC2 (OS, apps, IAM)."
  },
  {
    "id": 54,
    "bucket": "new",
    "type": "Recall",
    "source": "ML · 09_Cloud",
    "question": "Which AWS service provides object storage for datasets, model artifacts, and static assets?",
    "options": [
      {
        "k": "A",
        "text": "Amazon RDS"
      },
      {
        "k": "B",
        "text": "Amazon S3"
      },
      {
        "k": "C",
        "text": "AWS Lambda"
      },
      {
        "k": "D",
        "text": "Amazon Route 53"
      }
    ],
    "answer": 1,
    "explain": "Amazon S3 is durable, scalable object storage."
  },
  {
    "id": 55,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 01_Excel_and_Spreadsheet_Analytics",
    "question": "Which roadmap & phase does lesson 01 (\"Excel-Full for DataAnalyst\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 04_Experiments_and_AB_Testing/01_Hypothesis_Testing_and_Experiment_Design"
      }
    ],
    "answer": 0,
    "explain": "Lesson 01 (Excel-Full for DataAnalyst, 10:59:43) is in Data-Analyst → 01_Excel_and_Spreadsheet_Analytics."
  },
  {
    "id": 56,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 02_SQL_and_Git",
    "question": "Which roadmap & phase does lesson 03 (\"SQL-Intermediate &Project course\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 04_Experiments_and_AB_Testing/01_Hypothesis_Testing_and_Experiment_Design"
      }
    ],
    "answer": 0,
    "explain": "Lesson 03 (SQL-Intermediate &Project course, 06:26:16) is in Data-Analyst → 02_SQL_and_Git."
  },
  {
    "id": 57,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 03_Statistics_Foundations",
    "question": "Which roadmap & phase does lesson 01 (\"vidssave.com Statistics - A Full University Course on Data Science Basics 720P\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 04_Experiments_and_AB_Testing/01_Hypothesis_Testing_and_Experiment_Design"
      }
    ],
    "answer": 0,
    "explain": "Lesson 01 (vidssave.com Statistics - A Full University Course on Data Science Basics 720P, 08:15:04) is in Data-Analyst → 03_Statistics_Foundations."
  },
  {
    "id": 58,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 03_Statistics_Foundations",
    "question": "Which roadmap & phase does lesson 05 (\"Sampling from a Distribution, Clearly Explained!!!_480p\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 04_Experiments_and_AB_Testing/01_Hypothesis_Testing_and_Experiment_Design"
      }
    ],
    "answer": 0,
    "explain": "Lesson 05 (Sampling from a Distribution, Clearly Explained!!!_480p, 00:03:48) is in Data-Analyst → 03_Statistics_Foundations."
  },
  {
    "id": 59,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 04_Experiments_and_AB_Testing/01_Hypothesis_Testing_and_Experiment_Design",
    "question": "Which roadmap & phase does lesson 01 (\"p-values_ What they are and how to interpret them_720p\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 04_Experiments_and_AB_Testing/01_Hypothesis_Testing_and_Experiment_Design"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 01 (p-values_ What they are and how to interpret them_720p, 00:11:21) is in Data-Analyst → 04_Experiments_and_AB_Testing/01_Hypothesis_Testing_and_Experiment_Design."
  },
  {
    "id": 60,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 04_Experiments_and_AB_Testing/01_Hypothesis_Testing_and_Experiment_Design",
    "question": "Which roadmap & phase does lesson 05 (\"A_B Testing Made Easy_ Real-Life Example and Step-by-Step Walkthrough for Data Scientists!_1080p\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 04_Experiments_and_AB_Testing/01_Hypothesis_Testing_and_Experiment_Design"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 05 (A_B Testing Made Easy_ Real-Life Example and Step-by-Step Walkthrough for Data Scientists!_1080p, 00:13:39) is in Data-Analyst → 04_Experiments_and_AB_Testing/01_Hypothesis_Testing_and_Experiment_Design."
  },
  {
    "id": 61,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 06_Power_BI_and_Data_Visualization",
    "question": "Which roadmap & phase does lesson 02 (\"Data Modeling Best Practices in Power BI_ Avoid Wide Tables & Use Star Schemas_1080p\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 06_Power_BI_and_Data_Visualization"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 02 (Data Modeling Best Practices in Power BI_ Avoid Wide Tables & Use Star Schemas_1080p, 00:10:05) is in Data-Analyst → 06_Power_BI_and_Data_Visualization."
  },
  {
    "id": 62,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 07_Business_and_Product_Analytics/01_Business_Analytics",
    "question": "Which roadmap & phase does lesson 03 (\"Business  Analytical Video-3\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 07_Business_and_Product_Analytics/01_Business_Analytics"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 03 (Business  Analytical Video-3, 00:05:46) is in Data-Analyst → 07_Business_and_Product_Analytics/01_Business_Analytics."
  },
  {
    "id": 63,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 07_Business_and_Product_Analytics/02_Product_Analytics_and_Data_Quality",
    "question": "Which roadmap & phase does lesson 07 (\"How to Set a Great North Star Metric_720p\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 07_Business_and_Product_Analytics/02_Product_Analytics_and_Data_Quality"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 07 (How to Set a Great North Star Metric_720p, 00:05:26) is in Data-Analyst → 07_Business_and_Product_Analytics/02_Product_Analytics_and_Data_Quality."
  },
  {
    "id": 64,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 07_Business_and_Product_Analytics/02_Product_Analytics_and_Data_Quality",
    "question": "Which roadmap & phase does lesson 11 (\"Rethink Attribution_ How Modern Marketers Measure What Matters_1080p\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 07_Business_and_Product_Analytics/02_Product_Analytics_and_Data_Quality"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 11 (Rethink Attribution_ How Modern Marketers Measure What Matters_1080p, 00:23:08) is in Data-Analyst → 07_Business_and_Product_Analytics/02_Product_Analytics_and_Data_Quality."
  },
  {
    "id": 65,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 08_Storytelling_and_Capstone",
    "question": "Which roadmap & phase does lesson 02 (\"02_Data_Storytelling\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 08_Storytelling_and_Capstone"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 02 (02_Data_Storytelling, 00:12:55) is in Data-Analyst → 08_Storytelling_and_Capstone."
  },
  {
    "id": 66,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 09_Practice_Review_and_Interview/01_Foundations_Review",
    "question": "Which roadmap & phase does lesson 03 (\"Statistics-Standard-deviation-SnapYT.App\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 09_Practice_Review_and_Interview/01_Foundations_Review"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 03 (Statistics-Standard-deviation-SnapYT.App, 00:13:07) is in Data-Analyst → 09_Practice_Review_and_Interview/01_Foundations_Review."
  },
  {
    "id": 67,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 09_Practice_Review_and_Interview/01_Foundations_Review",
    "question": "Which roadmap & phase does lesson 07 (\"videoplayback\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 09_Practice_Review_and_Interview/01_Foundations_Review"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 07 (videoplayback, 00:08:17) is in Data-Analyst → 09_Practice_Review_and_Interview/01_Foundations_Review."
  },
  {
    "id": 68,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 04 (\"004 - Machine Learning Fundamentals： Sensitivity and Specificity\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 04 (004 - Machine Learning Fundamentals： Sensitivity and Specificity, 00:11:46) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 69,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 08 (\"008 - Mutual Information, Clearly Explained!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 08 (008 - Mutual Information, Clearly Explained!!!, 00:16:14) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 70,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 102 (\"102 - Coding a ChatGPT Like Transformer From Scratch in PyTorch\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 102 (102 - Coding a ChatGPT Like Transformer From Scratch in PyTorch, 00:31:11) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 71,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 106 (\"106 - Reinforcement Learning with Human Feedback (RLHF), Clearly Explained!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 106 (106 - Reinforcement Learning with Human Feedback (RLHF), Clearly Explained!!!, 00:18:01) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 72,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 11 (\"011 - Multiple Regression, Clearly Explained!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 11 (011 - Multiple Regression, Clearly Explained!!!, 00:05:25) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 73,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 15 (\"015 - Odds Ratios and Log(Odds Ratios), Clearly Explained!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 15 (015 - Odds Ratios and Log(Odds Ratios), Clearly Explained!!!, 00:16:20) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 74,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 19 (\"019 - Logistic Regression Details Pt 3： R-squared and p-value\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 19 (019 - Logistic Regression Details Pt 3： R-squared and p-value, 00:15:25) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 75,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 23 (\"023 - ROC and AUC, Clearly Explained!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 23 (023 - ROC and AUC, Clearly Explained!, 00:16:17) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 76,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 27 (\"027 - Ridge vs Lasso Regression, Visualized!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 27 (027 - Ridge vs Lasso Regression, Visualized!!!, 00:09:05) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 77,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 31 (\"031 - StatQuest： PCA main ideas in only 5 minutes!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 31 (031 - StatQuest： PCA main ideas in only 5 minutes!!!, 00:06:04) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 78,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 35 (\"035 - StatQuest： Linear Discriminant Analysis (LDA) clearly explained.\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 35 (035 - StatQuest： Linear Discriminant Analysis (LDA) clearly explained., 00:15:12) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 79,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 39 (\"039 - StatQuest： t-SNE, Clearly Explained\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 39 (039 - StatQuest： t-SNE, Clearly Explained, 00:11:47) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 80,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 43 (\"043 - StatQuest： K-nearest neighbors, Clearly Explained\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 43 (043 - StatQuest： K-nearest neighbors, Clearly Explained, 00:05:30) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 81,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 47 (\"047 - StatQuest： Decision Trees, Part 2 - Feature Selection and Missing Data\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 47 (047 - StatQuest： Decision Trees, Part 2 - Feature Selection and Missing Data, 00:05:16) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 82,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 51 (\"051 - Classification Trees in Python from Start to Finish\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 51 (051 - Classification Trees in Python from Start to Finish, 01:06:23) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 83,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 55 (\"055 - The Chain Rule, Clearly Explained!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 55 (055 - The Chain Rule, Clearly Explained!!!, 00:18:23) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 84,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 59 (\"059 - Gradient Boost Part 1 (of 4)： Regression Main Ideas\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 59 (059 - Gradient Boost Part 1 (of 4)： Regression Main Ideas, 00:15:52) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 85,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 63 (\"063 - Troll 2, Clearly Explained!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 63 (063 - Troll 2, Clearly Explained!!!, 00:05:05) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 86,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 67 (\"067 - XGBoost Part 4 (of 4)： Crazy Cool Optimizations\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 67 (067 - XGBoost Part 4 (of 4)： Crazy Cool Optimizations, 00:24:26) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 87,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 71 (\"071 - Cosine Similarity, Clearly Explained!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 71 (071 - Cosine Similarity, Clearly Explained!!!, 00:10:13) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 88,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 75 (\"075 - Support Vector Machines in Python from Start to Finish.\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 75 (075 - Support Vector Machines in Python from Start to Finish., 00:44:48) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 89,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 79 (\"079 - Backpropagation Details Pt. 2： Going bonkers with The Chain Rule\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 79 (079 - Backpropagation Details Pt. 2： Going bonkers with The Chain Rule, 00:13:08) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 90,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 83 (\"083 - The SoftMax Derivative, Step-by-Step!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 83 (083 - The SoftMax Derivative, Step-by-Step!!!, 00:07:12) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 91,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 87 (\"087 - Recurrent Neural Networks (RNNs), Clearly Explained!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 87 (087 - Recurrent Neural Networks (RNNs), Clearly Explained!!!, 00:16:37) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 92,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 91 (\"091 - Attention for Neural Networks, Clearly Explained!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 91 (091 - Attention for Neural Networks, Clearly Explained!!!, 00:15:50) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 93,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 95 (\"095 - Tensors for Neural Networks, Clearly Explained!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 95 (095 - Tensors for Neural Networks, Clearly Explained!!!, 00:09:40) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 94,
    "bucket": "new",
    "type": "Syllabus",
    "source": "DA · 10_Optional_ML_for_Data_Analysts",
    "question": "Which roadmap & phase does lesson 99 (\"099 - Introduction to Coding Neural Networks with PyTorch and Lightning\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Data-Analyst · 10_Optional_ML_for_Data_Analysts"
      },
      {
        "k": "B",
        "text": "Machine-Learning · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Data-Analyst · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Machine-Learning · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 99 (099 - Introduction to Coding Neural Networks with PyTorch and Lightning, 00:20:43) is in Data-Analyst → 10_Optional_ML_for_Data_Analysts."
  },
  {
    "id": 95,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 01_Core_Fundamentals",
    "question": "Which roadmap & phase does lesson 04 (\"SQL-Intermediate &Project course\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 01_Core_Fundamentals"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 04 (SQL-Intermediate &Project course, 06:26:16) is in Machine-Learning → 01_Core_Fundamentals."
  },
  {
    "id": 96,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 01_Core_Fundamentals",
    "question": "Which roadmap & phase does lesson 08 (\"vidssave.com Introduction to Linux – Full Course for Beginners 720P\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 01_Core_Fundamentals"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 08 (vidssave.com Introduction to Linux – Full Course for Beginners 720P, 06:07:31) is in Machine-Learning → 01_Core_Fundamentals."
  },
  {
    "id": 97,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 02_Mathematics_and_Preprocessing",
    "question": "Which roadmap & phase does lesson 02 (\"Calculus for Machine Learning _ Mathematics for Machine Learning Part 2_720p\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 02_Mathematics_and_Preprocessing"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 02 (Calculus for Machine Learning _ Mathematics for Machine Learning Part 2_720p, 03:20:29) is in Machine-Learning → 02_Mathematics_and_Preprocessing."
  },
  {
    "id": 98,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 01 (\"001 - A Gentle Introduction to Machine Learning\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 01 (001 - A Gentle Introduction to Machine Learning, 00:12:45) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 99,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 05 (\"005 - The Sensitivity, Specificity, Precision, Recall Sing-a-Long!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 05 (005 - The Sensitivity, Specificity, Precision, Recall Sing-a-Long!!!, 00:00:42) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 100,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 09 (\"009 - The Main Ideas of Fitting a Line to Data (The Main Ideas of Least Squares and Linear Regression.)\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 09 (009 - The Main Ideas of Fitting a Line to Data (The Main Ideas of Least Squares and Linear Regression.), 00:09:21) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 101,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 13 (\"013 - Design Matrices For Linear Models, Clearly Explained!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 13 (013 - Design Matrices For Linear Models, Clearly Explained!!!, 00:14:39) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 102,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 17 (\"017 - Logistic Regression Details Pt1： Coefficients\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 17 (017 - Logistic Regression Details Pt1： Coefficients, 00:19:02) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 103,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 21 (\"021 - Logistic Regression in R, Clearly Explained!!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 21 (021 - Logistic Regression in R, Clearly Explained!!!!, 00:17:15) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 104,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 25 (\"025 - Regularization Part 1： Ridge (L2) Regression\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 25 (025 - Regularization Part 1： Ridge (L2) Regression, 00:20:26) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 105,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 29 (\"029 - Ridge, Lasso and Elastic-Net Regression in R\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 29 (029 - Ridge, Lasso and Elastic-Net Regression in R, 00:17:51) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 106,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 33 (\"033 - StatQuest： PCA in R\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 33 (033 - StatQuest： PCA in R, 00:08:57) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 107,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 37 (\"037 - StatQuest： MDS and PCoA\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 37 (037 - StatQuest： MDS and PCoA, 00:08:18) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 108,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 41 (\"041 - StatQuest： K-means clustering\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 41 (041 - StatQuest： K-means clustering, 00:08:30) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 109,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 45 (\"045 - Gaussian Naive Bayes, Clearly Explained!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 45 (045 - Gaussian Naive Bayes, Clearly Explained!!!, 00:09:26) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 110,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 49 (\"049 - How to Prune Regression Trees, Clearly Explained!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 49 (049 - How to Prune Regression Trees, Clearly Explained!!!, 00:16:15) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 111,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 53 (\"053 - StatQuest： Random Forests Part 2： Missing data and clustering\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 53 (053 - StatQuest： Random Forests Part 2： Missing data and clustering, 00:10:47) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 112,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 57 (\"057 - Stochastic Gradient Descent, Clearly Explained!!!\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 57 (057 - Stochastic Gradient Descent, Clearly Explained!!!, 00:10:53) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 113,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 61 (\"061 - Gradient Boost Part 3 (of 4)： Classification\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 61 (061 - Gradient Boost Part 3 (of 4)： Classification, 00:17:02) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 114,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 65 (\"065 - XGBoost Part 2 (of 4)： Classification\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 65 (065 - XGBoost Part 2 (of 4)： Classification, 00:25:17) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 115,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 69 (\"069 - CatBoost Part 1： Ordered Target Encoding\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 69 (069 - CatBoost Part 1： Ordered Target Encoding, 00:08:32) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 116,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 73 (\"073 - Support Vector Machines Part 2： The Polynomial Kernel (Part 2 of 3)\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 73 (073 - Support Vector Machines Part 2： The Polynomial Kernel (Part 2 of 3), 00:07:15) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 117,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 77 (\"The Central Limit Theorem, Clearly Explained!!!_720p\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 77 (The Central Limit Theorem, Clearly Explained!!!_720p, 00:07:35) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 118,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 81 (\"vidssave.com How to calculate p-values 480P\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 81 (vidssave.com How to calculate p-values 480P, 00:25:15) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 119,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "question": "Which roadmap & phase does lesson 85 (\"A_B Testing Made Easy_ Real-Life Example and Step-by-Step Walkthrough for Data Scientists!_1080p\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 03_ML_Fundamentals_and_Classical_ML"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 85 (A_B Testing Made Easy_ Real-Life Example and Step-by-Step Walkthrough for Data Scientists!_1080p, 00:13:39) is in Machine-Learning → 03_ML_Fundamentals_and_Classical_ML."
  },
  {
    "id": 120,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 04_Model_Building_Deep_Learning_and_RAG",
    "question": "Which roadmap & phase does lesson 02 (\"02_Machine_Learning_with_Python_and_Scikit_Learn\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 04_Model_Building_Deep_Learning_and_RAG"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 02 (02_Machine_Learning_with_Python_and_Scikit_Learn, 18:00:34) is in Machine-Learning → 04_Model_Building_Deep_Learning_and_RAG."
  },
  {
    "id": 121,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 04_Model_Building_Deep_Learning_and_RAG",
    "question": "Which roadmap & phase does lesson 06 (\"vidssave.com Harvard CS50’s Artificial Intelligence with Python – Full University Course 720P\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 04_Model_Building_Deep_Learning_and_RAG"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 06 (vidssave.com Harvard CS50’s Artificial Intelligence with Python – Full University Course 720P, 11:51:22) is in Machine-Learning → 04_Model_Building_Deep_Learning_and_RAG."
  },
  {
    "id": 122,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 04_Model_Building_Deep_Learning_and_RAG",
    "question": "Which roadmap & phase does lesson 10 (\"The spelled-out intro to neural networks and backpropagation： building micrograd\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 04_Model_Building_Deep_Learning_and_RAG"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 10 (The spelled-out intro to neural networks and backpropagation： building micrograd, 02:25:52) is in Machine-Learning → 04_Model_Building_Deep_Learning_and_RAG."
  },
  {
    "id": 123,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 04_Model_Building_Deep_Learning_and_RAG",
    "question": "Which roadmap & phase does lesson 14 (\"CS231n_Lecture_04 - Introduction to Neural Networks\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 04_Model_Building_Deep_Learning_and_RAG"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 14 (CS231n_Lecture_04 - Introduction to Neural Networks, 01:13:59) is in Machine-Learning → 04_Model_Building_Deep_Learning_and_RAG."
  },
  {
    "id": 124,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 04_Model_Building_Deep_Learning_and_RAG",
    "question": "Which roadmap & phase does lesson 18 (\"CS231n_Lecture_08 - Deep Learning Software\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 04_Model_Building_Deep_Learning_and_RAG"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 18 (CS231n_Lecture_08 - Deep Learning Software, 01:18:07) is in Machine-Learning → 04_Model_Building_Deep_Learning_and_RAG."
  },
  {
    "id": 125,
    "bucket": "new",
    "type": "Syllabus",
    "source": "ML · 04_Model_Building_Deep_Learning_and_RAG",
    "question": "Which roadmap & phase does lesson 22 (\"CS231n_Lecture_12 - Visualizing and Understanding\") belong to?",
    "options": [
      {
        "k": "A",
        "text": "Machine-Learning · 04_Model_Building_Deep_Learning_and_RAG"
      },
      {
        "k": "B",
        "text": "Data-Analyst · 01_Excel_and_Spreadsheet_Analytics"
      },
      {
        "k": "C",
        "text": "Machine-Learning · 02_SQL_and_Git"
      },
      {
        "k": "D",
        "text": "Data-Analyst · 03_Statistics_Foundations"
      }
    ],
    "answer": 0,
    "explain": "Lesson 22 (CS231n_Lecture_12 - Visualizing and Understanding, 01:15:47) is in Machine-Learning → 04_Model_Building_Deep_Learning_and_RAG."
  }
];

export const GENERATED_NOTES = [
  {
    "id": 1,
    "title": "01 Excel and Spreadsheet Analytics",
    "tags": [
      "da",
      "01",
      "syllabus"
    ],
    "when": "2026-11-30",
    "track": "DA · 01_Excel_and_Spreadsheet_Analytics",
    "excerpt": "2 lessons (11.9 h). Starts with Excel-Full for DataAnalyst…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **DA** roadmap contains **2 video lessons** totaling **11.94 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · Excel-Full for DataAnalyst (10:59:43)",
      "02 · Metric Trees_ Building a Tree Live_1080p (00:56:41)",
      {
        "callout": "Active recall tip: after watching each lesson in 01_Excel_and_Spreadsheet_Analytics, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 2,
    "title": "02 SQL and Git",
    "tags": [
      "da",
      "02",
      "syllabus"
    ],
    "when": "2026-12-01",
    "track": "DA · 02_SQL_and_Git",
    "excerpt": "6 lessons (19.6 h). Starts with Git&Github for DataAnalyst…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **DA** roadmap contains **6 video lessons** totaling **19.61 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · Git&Github for DataAnalyst (00:14:32)",
      "02 · SQL-Basic &Project course (04:08:40)",
      "03 · SQL-Intermediate &Project course (06:26:16)",
      "04 · Window Functions in MySQL _ Intermediate MySQL_1080p (00:13:28)",
      "05 · SQL_ Explain Plan for knowing the Query performance_720p (00:05:17)",
      {
        "callout": "Active recall tip: after watching each lesson in 02_SQL_and_Git, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 3,
    "title": "03 Statistics Foundations",
    "tags": [
      "da",
      "03",
      "syllabus"
    ],
    "when": "2026-12-05",
    "track": "DA · 03_Statistics_Foundations",
    "excerpt": "8 lessons (9.1 h). Starts with vidssave.com Statistics - A Full University Course on Data Science Basics 720P…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **DA** roadmap contains **8 video lessons** totaling **9.14 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · vidssave.com Statistics - A Full University Course on Data Science Basics 720P (08:15:04)",
      "02 · StatQuest_ Histograms, Clearly Explained_720p (00:03:42)",
      "03 · Boxplots are Awesome!!!_720p (00:02:33)",
      "04 · Calculating the Mean, Variance and Standard Deviation, Clearly Explained!!!_720p (00:14:22)",
      "05 · Sampling from a Distribution, Clearly Explained!!!_480p (00:03:48)",
      {
        "callout": "Active recall tip: after watching each lesson in 03_Statistics_Foundations, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 4,
    "title": "04 Experiments and AB Testing/01 Hypothesis Testing and Experiment Design",
    "tags": [
      "da",
      "04",
      "syllabus"
    ],
    "when": "2026-12-06",
    "track": "DA · 04_Experiments_and_AB_Testing/01_Hypothesis_Testing_and_Experiment_Design",
    "excerpt": "5 lessons (1.0 h). Starts with p-values_ What they are and how to interpret them_720p…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **DA** roadmap contains **5 video lessons** totaling **1.01 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · p-values_ What they are and how to interpret them_720p (00:11:21)",
      "02 · StatQuickie_ Which t test to use_480p (00:05:10)",
      "03 · Power Analysis, Clearly Explained!!!_1080p (00:16:44)",
      "04 · p-hacking_ What it is and how to avoid it!_1080p (00:13:44)",
      "05 · A_B Testing Made Easy_ Real-Life Example and Step-by-Step Walkthrough for Data Scientists!_1080p (00:13:39)",
      {
        "callout": "Active recall tip: after watching each lesson in 04_Experiments_and_AB_Testing/01_Hypothesis_Testing_and_Experiment_Design, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 5,
    "title": "04 Experiments and AB Testing/02 AB Testing",
    "tags": [
      "da",
      "04",
      "syllabus"
    ],
    "when": "2026-12-06",
    "track": "DA · 04_Experiments_and_AB_Testing/02_AB_Testing",
    "excerpt": "1 lessons (0.2 h). Starts with A_B Testing Made Easy_ Real-Life Example and Step-by-Step Walkthrough for Data Scientists!_1080p…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **DA** roadmap contains **1 video lessons** totaling **0.23 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "06 · A_B Testing Made Easy_ Real-Life Example and Step-by-Step Walkthrough for Data Scientists!_1080p (00:13:39)",
      {
        "callout": "Active recall tip: after watching each lesson in 04_Experiments_and_AB_Testing/02_AB_Testing, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 6,
    "title": "05 Python for Data Analysis/01 Python for Data Analyst",
    "tags": [
      "da",
      "05",
      "syllabus"
    ],
    "when": "2026-12-06",
    "track": "DA · 05_Python_for_Data_Analysis/01_Python_for_Data_Analyst",
    "excerpt": "1 lessons (11.2 h). Starts with Python-Full for Data Analyst…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **DA** roadmap contains **1 video lessons** totaling **11.16 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · Python-Full for Data Analyst (11:09:41)",
      {
        "callout": "Active recall tip: after watching each lesson in 05_Python_for_Data_Analysis/01_Python_for_Data_Analyst, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 7,
    "title": "06 Power BI and Data Visualization",
    "tags": [
      "da",
      "06",
      "syllabus"
    ],
    "when": "2026-12-08",
    "track": "DA · 06_Power_BI_and_Data_Visualization",
    "excerpt": "3 lessons (10.4 h). Starts with Power-BI for DataAnalyst…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **DA** roadmap contains **3 video lessons** totaling **10.39 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · Power-BI for DataAnalyst (08:24:31)",
      "02 · Data Modeling Best Practices in Power BI_ Avoid Wide Tables & Use Star Schemas_1080p (00:10:05)",
      "03 · Power BI Data Modeling & Star Schema _ Complete Data Modeling Project _ 2 Hour Full Course [2026]_1080p (01:48:59)",
      {
        "callout": "Active recall tip: after watching each lesson in 06_Power_BI_and_Data_Visualization, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 8,
    "title": "07 Business and Product Analytics/01 Business Analytics",
    "tags": [
      "da",
      "07",
      "syllabus"
    ],
    "when": "2026-12-10",
    "track": "DA · 07_Business_and_Product_Analytics/01_Business_Analytics",
    "excerpt": "6 lessons (2.9 h). Starts with Business Analytical Video-1…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **DA** roadmap contains **6 video lessons** totaling **2.89 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · Business Analytical Video-1 (00:04:54)",
      "02 · Business Analytical Video-2 (00:04:18)",
      "03 · Business  Analytical Video-3 (00:05:46)",
      "04 · Business Analytical Video-3 (00:11:20)",
      "05 · Business Analytical Video-4 (00:31:30)",
      {
        "callout": "Active recall tip: after watching each lesson in 07_Business_and_Product_Analytics/01_Business_Analytics, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 9,
    "title": "07 Business and Product Analytics/02 Product Analytics and Data Quality",
    "tags": [
      "da",
      "07",
      "syllabus"
    ],
    "when": "2026-12-11",
    "track": "DA · 07_Business_and_Product_Analytics/02_Product_Analytics_and_Data_Quality",
    "excerpt": "7 lessons (2.0 h). Starts with How to Set a Great North Star Metric_720p…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **DA** roadmap contains **7 video lessons** totaling **1.95 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "07 · How to Set a Great North Star Metric_720p (00:05:26)",
      "08 · Pirate Metrics for Startups - AARRR Framework by Dave McClure_1080p (00:14:56)",
      "09 · Build Your First Tracking Plan _ Product Analytics Basics_1080p60 (00:15:38)",
      "10 · Learn to Use Mixpanel_ Users and Cohorts_720p (00:05:34)",
      "11 · Rethink Attribution_ How Modern Marketers Measure What Matters_1080p (00:23:08)",
      {
        "callout": "Active recall tip: after watching each lesson in 07_Business_and_Product_Analytics/02_Product_Analytics_and_Data_Quality, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 10,
    "title": "08 Storytelling and Capstone",
    "tags": [
      "da",
      "08",
      "syllabus"
    ],
    "when": "2026-12-11",
    "track": "DA · 08_Storytelling_and_Capstone",
    "excerpt": "3 lessons (39.4 h). Starts with 01_Full_Data_Analyst_Course_Capstone…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **DA** roadmap contains **3 video lessons** totaling **39.42 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · 01_Full_Data_Analyst_Course_Capstone (35:37:05)",
      "02 · 02_Data_Storytelling (00:12:55)",
      "03 · 03_ChatGPT_for_Data_Analysts (03:35:30)",
      {
        "callout": "Active recall tip: after watching each lesson in 08_Storytelling_and_Capstone, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 11,
    "title": "09 Practice Review and Interview/01 Foundations Review",
    "tags": [
      "da",
      "09",
      "syllabus"
    ],
    "when": "2026-12-17",
    "track": "DA · 09_Practice_Review_and_Interview/01_Foundations_Review",
    "excerpt": "7 lessons (1.4 h). Starts with Introduction-to-the-SnapYT.App…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **DA** roadmap contains **7 video lessons** totaling **1.40 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · Introduction-to-the-SnapYT.App (00:26:24)",
      "02 · Statistics-The-average-SnapYT.App (00:12:34)",
      "03 · Statistics-Standard-deviation-SnapYT.App (00:13:07)",
      "04 · vidssave.com Judging outliers in a dataset _ Summarizing quantitative data _ AP Statistics _ Khan Academy 720P (00:08:20)",
      "05 · Probability-with-permutations-SnapYT.App (00:03:45)",
      {
        "callout": "Active recall tip: after watching each lesson in 09_Practice_Review_and_Interview/01_Foundations_Review, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 12,
    "title": "10 Optional ML for Data Analysts",
    "tags": [
      "da",
      "10",
      "syllabus"
    ],
    "when": "2026-12-18",
    "track": "DA · 10_Optional_ML_for_Data_Analysts",
    "excerpt": "108 lessons (31.0 h). Starts with 001 - A Gentle Introduction to Machine Learning…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **DA** roadmap contains **108 video lessons** totaling **31.02 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · 001 - A Gentle Introduction to Machine Learning (00:12:45)",
      "02 · 002 - Machine Learning Fundamentals： Cross Validation (00:06:04)",
      "03 · 003 - Machine Learning Fundamentals： The Confusion Matrix (00:07:12)",
      "04 · 004 - Machine Learning Fundamentals： Sensitivity and Specificity (00:11:46)",
      "05 · 005 - The Sensitivity, Specificity, Precision, Recall Sing-a-Long!!! (00:00:42)",
      {
        "callout": "Active recall tip: after watching each lesson in 10_Optional_ML_for_Data_Analysts, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 13,
    "title": "01 Core Fundamentals",
    "tags": [
      "ml",
      "01",
      "syllabus"
    ],
    "when": "2026-11-30",
    "track": "ML · 01_Core_Fundamentals",
    "excerpt": "10 lessons (58.6 h). Starts with vidssave.com Learn Python for Data Science – Full Course for Beginners 720P…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **ML** roadmap contains **10 video lessons** totaling **58.63 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · vidssave.com Learn Python for Data Science – Full Course for Beginners 720P (17:03:32)",
      "02 · Git & GitHub Crash Course for Beginners [2026] (01:21:19)",
      "03 · SQL-Basic &Project course (04:08:40)",
      "04 · SQL-Intermediate &Project course (06:26:16)",
      "05 · Window Functions in MySQL _ Intermediate MySQL_1080p (00:13:28)",
      {
        "callout": "Active recall tip: after watching each lesson in 01_Core_Fundamentals, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 14,
    "title": "02 Mathematics and Preprocessing",
    "tags": [
      "ml",
      "02",
      "syllabus"
    ],
    "when": "2026-12-05",
    "track": "ML · 02_Mathematics_and_Preprocessing",
    "excerpt": "5 lessons (20.1 h). Starts with vidssave.com Linear Algebra for Machine Learning _ Mathematics for Machine Learning Part 1 480P…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **ML** roadmap contains **5 video lessons** totaling **20.07 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · vidssave.com Linear Algebra for Machine Learning _ Mathematics for Machine Learning Part 1 480P (03:45:50)",
      "02 · Calculus for Machine Learning _ Mathematics for Machine Learning Part 2_720p (03:20:29)",
      "03 · Probability Must-Knows for Machine Learning _ Math for ML (Part 1)_1080p60 (00:41:07)",
      "04 · Statistics & PCA for Machine Learning _ Mathematics for Machine Learning Part 3_720p (02:20:06)",
      "05 · vidssave.com Data Analysis with Python Course - Numpy, Pandas, Data Visualization 480P (09:56:22)",
      {
        "callout": "Active recall tip: after watching each lesson in 02_Mathematics_and_Preprocessing, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 15,
    "title": "03 ML Fundamentals and Classical ML",
    "tags": [
      "ml",
      "03",
      "syllabus"
    ],
    "when": "2026-12-07",
    "track": "ML · 03_ML_Fundamentals_and_Classical_ML",
    "excerpt": "87 lessons (29.7 h). Starts with 001 - A Gentle Introduction to Machine Learning…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **ML** roadmap contains **87 video lessons** totaling **29.73 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · 001 - A Gentle Introduction to Machine Learning (00:12:45)",
      "02 · 002 - Machine Learning Fundamentals： Cross Validation (00:06:04)",
      "03 · 003 - Machine Learning Fundamentals： The Confusion Matrix (00:07:12)",
      "04 · 004 - Machine Learning Fundamentals： Sensitivity and Specificity (00:11:46)",
      "05 · 005 - The Sensitivity, Specificity, Precision, Recall Sing-a-Long!!! (00:00:42)",
      {
        "callout": "Active recall tip: after watching each lesson in 03_ML_Fundamentals_and_Classical_ML, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 16,
    "title": "04 Model Building Deep Learning and RAG",
    "tags": [
      "ml",
      "04",
      "syllabus"
    ],
    "when": "2026-12-10",
    "track": "ML · 04_Model_Building_Deep_Learning_and_RAG",
    "excerpt": "31 lessons (109.1 h). Starts with 01_Machine_Learning_for_Everybody…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **ML** roadmap contains **31 video lessons** totaling **109.08 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · 01_Machine_Learning_for_Everybody (03:53:53)",
      "02 · 02_Machine_Learning_with_Python_and_Scikit_Learn (18:00:34)",
      "03 · 03_DBSCAN_Clustering_with_Scikit_Learn (00:40:30)",
      "04 · 04_Time_Series_Forecasting_in_Python (01:33:01)",
      "05 · AI Foundations Course – Python, Machine Learning, Deep Learning, Data Science (10:22:26)",
      {
        "callout": "Active recall tip: after watching each lesson in 04_Model_Building_Deep_Learning_and_RAG, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 17,
    "title": "05 TensorFlow and Keras",
    "tags": [
      "ml",
      "05",
      "syllabus"
    ],
    "when": "2026-12-21",
    "track": "ML · 05_TensorFlow_and_Keras",
    "excerpt": "2 lessons (4.4 h). Starts with 01_Keras_with_TensorFlow…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **ML** roadmap contains **2 video lessons** totaling **4.39 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · 01_Keras_with_TensorFlow (02:47:54)",
      "02 · Natural Language Processing with TensorFlow 2 - Beginner's Course (01:35:43)",
      {
        "callout": "Active recall tip: after watching each lesson in 05_TensorFlow_and_Keras, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 18,
    "title": "06 Generative AI and Agentic Systems",
    "tags": [
      "ml",
      "06",
      "syllabus"
    ],
    "when": "2026-12-22",
    "track": "ML · 06_Generative_AI_and_Agentic_Systems",
    "excerpt": "10 lessons (65.8 h). Starts with Natural Language Processing with spaCy & Python - Course for Beginners…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **ML** roadmap contains **10 video lessons** totaling **65.77 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · Natural Language Processing with spaCy & Python - Course for Beginners (03:02:32)",
      "02 · Let's build GPT： from scratch, in code, spelled out. (01:56:20)",
      "03 · Prompt Engineering for Web Devs - ChatGPT and Bard Tutorial (03:13:13)",
      "04 · Vector Databases Full Course for Beginners – Embeddings, Similarity Search & ChromaDB (01:39:32)",
      "05 · 01_Production_RAG_with_LangChain_and_Vector_Databases (07:38:38)",
      {
        "callout": "Active recall tip: after watching each lesson in 06_Generative_AI_and_Agentic_Systems, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 19,
    "title": "07 Software Engineering API and Docker",
    "tags": [
      "ml",
      "07",
      "syllabus"
    ],
    "when": "2026-12-28",
    "track": "ML · 07_Software_Engineering_API_and_Docker",
    "excerpt": "3 lessons (32.4 h). Starts with Python API Development - Comprehensive Course for Beginners…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **ML** roadmap contains **3 video lessons** totaling **32.45 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · Python API Development - Comprehensive Course for Beginners (19:00:27)",
      "02 · Learn Docker – Full DevOps Course for Deploying Containerized Apps (07:29:48)",
      "03 · Docker Containers and Kubernetes Fundamentals – Full Hands-On Course (05:56:36)",
      {
        "callout": "Active recall tip: after watching each lesson in 07_Software_Engineering_API_and_Docker, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 20,
    "title": "08 MLOps Pipelines and Monitoring",
    "tags": [
      "ml",
      "08",
      "syllabus"
    ],
    "when": "2027-01-01",
    "track": "ML · 08_MLOps_Pipelines_and_Monitoring",
    "excerpt": "45 lessons (16.8 h). Starts with MLOps Zoomcamp 1.1 - Introduction…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **ML** roadmap contains **45 video lessons** totaling **16.77 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · MLOps Zoomcamp 1.1 - Introduction (00:03:34)",
      "02 · MLOps Zoomcamp 1.2 - Configuring Environment with GitHub Codespaces (00:15:48)",
      "03 · MLOps Zoomcamp 1.2 - Environment preparation (00:15:53)",
      "04 · MLOps Zoomcamp 1.3 - (Optional) Training a ride duration prediction model (00:40:56)",
      "05 · MLOps Zoomcamp 1.3 - Reading Parquet files instead of CSV (00:03:28)",
      {
        "callout": "Active recall tip: after watching each lesson in 08_MLOps_Pipelines_and_Monitoring, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  },
  {
    "id": 21,
    "title": "09 Cloud Deployment",
    "tags": [
      "ml",
      "09",
      "syllabus"
    ],
    "when": "2027-01-02",
    "track": "ML · 09_Cloud_Deployment",
    "excerpt": "3 lessons (14.0 h). Starts with vidssave.com AWS Certified Cloud Practitioner Certification Course 2026 (CLF-C02) - Pass the Exam! 360P…",
    "body": [
      {
        "h": "Phase overview"
      },
      "This phase in the **ML** roadmap contains **3 video lessons** totaling **13.96 hours**.",
      {
        "h": "Key lessons in this module"
      },
      "01 · vidssave.com AWS Certified Cloud Practitioner Certification Course 2026 (CLF-C02) - Pass the Exam! 360P (13:46:27)",
      "02 · Getting started with Notebooks for machine learning (00:04:27)",
      "03 · How to get predictions from an ML model (00:06:27)",
      {
        "callout": "Active recall tip: after watching each lesson in 09_Cloud_Deployment, add 1–2 recall cards in Revision so retention sticks."
      }
    ]
  }
];
