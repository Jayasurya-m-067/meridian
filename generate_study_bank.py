import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
VIDEOS_JS = ROOT / "assets" / "js" / "videos.generated.js"
OUT_JS = ROOT / "assets" / "js" / "study_bank.generated.js"


def load_videos():
    txt = VIDEOS_JS.read_text(encoding="utf-8")
    m = re.search(r"GENERATED_VIDEOS\s*=\s*(\[.*?\]);", txt, re.S)
    return json.loads(m.group(1))


# Hand-crafted, domain-accurate question templates per syllabus topic/keyword
TOPIC_BANK = [
    # Excel & Spreadsheets
    ("DA · 01_Excel", "In Excel, which function replaces VLOOKUP with left/right lookup and exact-match default?",
     ["HLOOKUP", "XLOOKUP", "MATCH", "OFFSET"], 1, "XLOOKUP defaults to exact match and works in any direction."),
    ("DA · 01_Excel", "Which PivotTable setting turns raw sums into '% of Row Total' or 'Difference From'?",
     ["Conditional Formatting", "Value Field Settings → Show Values As", "Data Validation", "Goal Seek"], 1, "Show Values As computes percentages and running differences without helper columns."),
    ("DA · 01_Excel", "Which PivotTable Report Layout repeats labels cleanly for downstream CSV/deck exports?",
     ["Compact Form", "Tabular Form + Repeat All Item Labels", "Outline Form only", "Classic Print View"], 1, "Tabular Form with Repeat All Item Labels keeps every column self-contained."),
    ("DA · 01_Excel", "What is a Metric Tree used for in business analytics?",
     ["Sorting database indexes", "Decomposing a North-Star KPI into additive/multiplicative driver metrics", "Compressing Excel workbooks", "Normalizing SQL tables"], 1, "Metric trees link operational levers directly to top-level business outcomes."),
    ("DA · 01_Excel", "In Excel, what does SUMIFS(sum_range, criteria_range1, criteria1, ...) return?",
     ["Count of matching rows", "Sum of cells meeting multiple AND conditions", "Average of matching rows", "Maximum matching value"], 1, "SUMIFS aggregates values that satisfy all specified criteria."),
    ("DA · 01_Excel", "Which shortcut creates an Excel Table with structured references?",
     ["Ctrl + T", "Ctrl + Shift + V", "Alt + F11", "Ctrl + H"], 0, "Ctrl + T converts a range into a dynamic Excel Table."),

    # SQL & Git
    ("DA · 02_SQL", "Which SQL JOIN keeps all rows from the left table and fills unmatched right columns with NULL?",
     ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "SELF JOIN"], 1, "LEFT JOIN preserves every row from the left table."),
    ("DA · 02_SQL", "With ORDER BY inside OVER(...), what is the default window frame if no frame clause is written?",
     ["Entire partition", "RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW", "Previous row only", "Following row only"], 1, "The default frame with ORDER BY is UNBOUNDED PRECEDING to CURRENT ROW."),
    ("DA · 02_SQL", "Why prefer a CTE (WITH ...) over deeply nested subqueries?",
     ["CTEs bypass indexes", "CTEs read top-down and name intermediate steps clearly", "Subqueries cannot use WHERE", "CTEs persist permanently on disk"], 1, "CTEs make multi-step logic readable and reusable."),
    ("DA · 02_SQL", "What is the key difference between WHERE and HAVING in SQL?",
     ["WHERE filters rows before GROUP BY; HAVING filters groups after aggregation", "HAVING runs before FROM", "WHERE can filter aggregate functions like SUM()", "They are identical"], 0, "WHERE filters individual rows; HAVING filters aggregated groups."),
    ("DA · 02_SQL", "Which window function assigns consecutive ranks without gaps on ties (1, 1, 2)?",
     ["RANK()", "DENSE_RANK()", "ROW_NUMBER()", "NTILE()"], 1, "DENSE_RANK() leaves no gaps after tied values."),
    ("DA · 02_SQL", "What does EXPLAIN ANALYZE do that plain EXPLAIN does not?",
     ["Skips execution", "Actually executes the query and reports real timing and row counts", "Creates an index", "Deletes cached plans"], 1, "EXPLAIN ANALYZE runs the query to compare estimated vs actual rows/time."),
    ("DA · 02_Git", "Which Git command creates and switches to a new branch in one step?",
     ["git switch -c <branch>", "git fetch --all", "git merge --abort", "git status -s"], 0, "git switch -c (or git checkout -b) creates and checks out a new branch."),
    ("DA · 02_Git", "What does git stash do?",
     ["Deletes untracked files permanently", "Temporarily shelves uncommitted changes so you can switch branches cleanly", "Pushes tags to origin", "Rewrites commit history"], 1, "git stash saves dirty working-tree changes on a stack."),

    # Statistics & A/B Testing
    ("DA · 03_Statistics", "For a heavily right-skewed salary distribution, which center measure is more robust to outliers?",
     ["Arithmetic mean", "Median", "Range", "Variance"], 1, "The median depends on rank order, not extreme tail values."),
    ("DA · 03_Statistics", "What does the Central Limit Theorem (CLT) state?",
     ["All raw data is normal", "The sampling distribution of the sample mean approaches normal as sample size grows", "Variance always equals zero", "Outliers disappear in large samples"], 1, "CLT enables normal-theory inference on sample means for large n."),
    ("DA · 03_Statistics", "What is a p-value in hypothesis testing?",
     ["Probability the null hypothesis is true", "Probability of observing data at least as extreme as yours assuming H0 is true", "Probability the alternative hypothesis is false", "Effect size in percent"], 1, "p-value = P(data >= observed | H0)."),
    ("DA · 03_Statistics", "What is a Type I error (alpha)?",
     ["Failing to reject a false null hypothesis", "Rejecting a true null hypothesis (false positive)", "Using too large a sample", "Measuring variance instead of mean"], 1, "Type I error is a false positive; Type II (beta) is a false negative."),
    ("DA · 04_AB_Testing", "Why must you fix sample size (or use sequential testing) before running an A/B test instead of peeking early?",
     ["Peeking reduces server load", "Repeatedly checking and stopping early inflates false-positive rate (alpha)", "It makes variance negative", "Randomization fails after 24 hours"], 1, "Optional stopping inflates Type I error unless sequential boundaries are used."),
    ("DA · 04_AB_Testing", "What is Sample Ratio Mismatch (SRM) in an A/B test?",
     ["A bug where observed traffic split deviates significantly from the intended allocation", "When p < 0.05", "When conversion rate is 0%", "When two metrics are correlated"], 0, "SRM indicates broken randomization/logging and invalidates test results."),
    ("DA · 04_AB_Testing", "What does Minimum Detectable Effect (MDE) determine?",
     ["The smallest lift worth detecting, which drives required sample size", "The maximum server latency", "The p-value cutoff", "The number of variants allowed"], 0, "Smaller MDE requires larger sample size (inversely proportional to MDE^2)."),

    # Python & Power BI
    ("DA · 05_Python", "In Pandas, how does df.loc[] differ from df.iloc[]?",
     [".loc uses integer positions; .iloc uses labels", ".loc uses index labels (inclusive slice); .iloc uses 0-based integer positions", "Both are identical", ".iloc only works on strings"], 1, ".loc is label-based; .iloc is integer-position-based."),
    ("DA · 05_Python", "Which Pandas method groups rows and computes summary statistics per group?",
     ["df.pivot_longer()", "df.groupby(...).agg(...)", "df.melt()", "df.drop_duplicates()"], 1, "groupby().agg() splits, applies aggregations, and combines results."),
    ("DA · 06_PowerBI", "In Power BI DAX, which function modifies or overrides filter context?",
     ["SUMX()", "CALCULATE()", "RELATED()", "DISTINCTCOUNT()"], 1, "CALCULATE() evaluates an expression under modified filter context."),
    ("DA · 06_PowerBI", "Why is a Star Schema preferred over a single flat wide table in Power BI?",
     ["Flat tables cannot be saved", "Star schemas separate Fact and Dimension tables, simplifying DAX and improving compression/performance", "Star schemas remove all relationships", "DAX only works with 1 table"], 1, "Star schema (fact + dimensions) is the optimal data model for VertiPaq and DAX."),
    ("DA · 06_PowerBI", "When should you use a line chart instead of a bar chart?",
     ["Comparing unrelated categories", "Showing a continuous trend over time", "Showing parts of a whole with 15 categories", "Displaying a single KPI"], 1, "Line charts emphasize continuity and rate of change over ordered time."),

    # Business & Product Analytics + Storytelling
    ("DA · 07_Product_Analytics", "What is a Cohort Retention analysis?",
     ["Total revenue divided by headcount", "Tracking how a group of users who joined in the same period continues returning over time", "Sorting tables alphabetically", "A/B testing button colors"], 1, "Cohort retention reveals whether product stickiness is improving across user waves."),
    ("DA · 07_Product_Analytics", "Why are Funnel conversion rates broken down step-by-step?",
     ["To hide drop-offs", "To pinpoint the exact stage where users abandon the flow", "To replace SQL queries", "To increase chart colors"], 1, "Step-by-step funnels isolate the highest-leverage bottleneck."),
    ("DA · 08_Storytelling", "What makes an executive data slide effective?",
     ["Putting raw SQL in the title", "Leading with the insight/action in the title and highlighting only the supporting numbers", "Using 3D pie charts", "Showing every table column"], 1, "Action titles + clean visual hierarchy let decision-makers grasp the takeaway immediately."),

    # ML Foundations & Math
    ("ML · 02_Math", "Why fit StandardScaler on train data only, then transform validation/test?",
     ["To run faster", "To prevent data leakage from test statistics into training", "Because test sets have no mean", "To increase variance"], 1, "Fitting on test data leaks test distribution into scaling parameters."),
    ("ML · 02_Math", "What does the dot product of two orthogonal vectors equal?",
     ["1", "0", "-1", "Infinity"], 1, "Orthogonal vectors have cos(90°) = 0, so their dot product is 0."),
    ("ML · 02_Math", "What does PCA (Principal Component Analysis) maximize?",
     ["Class separability directly", "Variance along orthogonal principal axes", "Number of features", "Training loss"], 1, "PCA projects data onto orthogonal directions of maximum variance."),

    # Classical ML
    ("ML · 03_Classical_ML", "A model has 99% train accuracy and 62% validation accuracy. Which issue dominates?",
     ["High bias (underfitting)", "High variance (overfitting)", "Too much L2 penalty", "Under-sampling"], 1, "A wide train-val gap signals overfitting (high variance)."),
    ("ML · 03_Classical_ML", "Which regularisation penalty drives some weights to exact zero for feature selection?",
     ["L2 (Ridge)", "L1 (Lasso)", "Dropout", "BatchNorm"], 1, "L1 penalty produces sparse solutions with exact zero coefficients."),
    ("ML · 03_Classical_ML", "When false negatives are very costly (e.g. fraud/cancer screening), which metric is critical?",
     ["Precision", "Recall (Sensitivity)", "R-squared", "Silhouette score"], 1, "Recall = TP / (TP + FN) directly penalizes missed positives."),
    ("ML · 03_Classical_ML", "What does the sigmoid function output in Logistic Regression?",
     ["Unbounded log-odds", "A probability in (0, 1)", "Hard class 0 or 1", "Squared residual"], 1, "σ(z) = 1 / (1 + e^-z) maps log-odds to probability."),
    ("ML · 03_Classical_ML", "How does Gradient Boosting differ from Random Forest?",
     ["Random Forest is sequential; Boosting is parallel", "Gradient Boosting trains trees sequentially on residuals; Random Forest averages independent bootstrap trees", "Boosting cannot do regression", "Random Forest needs feature scaling"], 1, "Bagging reduces variance via parallel trees; boosting reduces bias via sequential residual trees."),
    ("ML · 03_Classical_ML", "Why use Stratified K-Fold on imbalanced classification?",
     ["Runs K times faster", "Preserves class proportions in every fold", "Deletes majority class rows", "Tunes learning rate"], 1, "Stratified K-Fold keeps minority class representation consistent across folds."),
    ("ML · 03_Classical_ML", "What does ROC-AUC measure?",
     ["Accuracy at threshold 0.5 only", "Probability a random positive ranks higher than a random negative across all thresholds", "Mean squared error", "Training time"], 1, "ROC-AUC is threshold-independent ranking quality."),
    ("ML · 03_Classical_ML", "Which algorithm is sensitive to feature scaling because it relies on Euclidean distance?",
     ["Decision Tree", "K-Nearest Neighbors (KNN) & SVM", "Random Forest", "XGBoost"], 1, "Distance/margin-based methods (KNN, SVM, K-Means) require scaled features."),
    ("ML · 03_Classical_ML", "In K-Means clustering, what does the Elbow Method plot?",
     ["Accuracy vs epochs", "Within-cluster sum of squares (inertia) vs number of clusters K", "Precision vs Recall", "Loss vs learning rate"], 1, "The elbow shows diminishing returns in inertia reduction as K increases."),

    # Deep Learning, RAG, GenAI
    ("ML · 04_Deep_Learning", "What problem do residual (skip) connections in ResNets solve?",
     ["Tokenization", "Vanishing gradients in very deep networks", "SQL injection", "Missing values"], 1, "Skip connections provide a direct gradient highway during backpropagation."),
    ("ML · 04_Deep_Learning", "Why does Scaled Dot-Product Attention divide QK^T by sqrt(d_k)?",
     ["To make weights negative", "To prevent large dot products from pushing softmax into tiny-gradient saturation", "To reduce batch size", "To remove positional encoding"], 1, "Scaling keeps variance near 1 so softmax gradients remain healthy."),
    ("ML · 04_RAG", "In a RAG pipeline, what is the role of the vector database?",
     ["Training the LLM weights", "Retrieving semantically similar document chunks via embedding similarity", "Compiling Python code", "Serving CSS"], 1, "Vector search grounds LLM responses in relevant retrieved context."),
    ("ML · 05_TensorFlow", "In Keras, what does model.compile(optimizer=..., loss=..., metrics=...) configure?",
     ["Dataset download", "The training optimizer, objective loss function, and evaluation metrics", "Docker networking", "GPU driver version"], 1, "compile() wires the learning algorithm before model.fit()."),
    ("ML · 06_GenAI", "What is the key difference between a plain LLM prompt and an Agentic system?",
     ["Agents cannot use prompts", "Agents can plan, call external tools/APIs, observe outputs, and iterate", "Agents never use memory", "Plain prompts run faster GPUs"], 1, "Tool use + iterative observation/planning turns an LLM into an agent."),

    # Software Eng, MLOps, Cloud
    ("ML · 07_Docker_API", "In a Dockerfile, why copy requirements.txt and pip install before copying source code?",
     ["Docker requires it", "To reuse cached dependency layers when only app code changes", "It shrinks Python", "It disables caching"], 1, "Layer ordering avoids reinstalling dependencies on every code edit."),
    ("ML · 07_Docker_API", "Why is FastAPI popular for serving ML models?",
     ["It only runs in browsers", "Automatic Pydantic request validation, OpenAPI docs, and async performance", "It replaces PyTorch", "It requires no Python"], 1, "FastAPI gives type-safe schemas and fast ASGI serving out of the box."),
    ("ML · 08_MLOps", "What is the difference between Data Drift and Concept Drift?",
     ["They are identical", "Data drift = P(X) shifts; Concept drift = P(y|X) relationship shifts", "Concept drift is only missing values", "Data drift only affects images"], 1, "Data drift changes input distributions; concept drift changes the target mapping."),
    ("ML · 08_MLOps", "What does MLflow Tracking primarily record?",
     ["Only HTML templates", "Parameters, metrics, artifacts, and model versions per experiment run", "Browser cookies", "Linux kernel logs"], 1, "MLflow provides reproducible experiment tracking and a model registry."),
    ("ML · 08_MLOps", "Why use Terraform in MLOps infrastructure?",
     ["To plot confusion matrices", "To define and version cloud infrastructure reproducibly as code (IaC)", "To clean CSVs", "To replace Git"], 1, "Infrastructure as Code makes environments repeatable and auditable."),
    ("ML · 08_MLOps", "What is the purpose of Evidently / data quality checks in an ML pipeline?",
     ["Training faster", "Detecting schema violations, missingness, and feature/target drift in production", "Minifying JS", "Replacing unit tests"], 1, "Monitoring catches silent degradation before business metrics drop."),
    ("ML · 09_Cloud", "In AWS Shared Responsibility Model, who is responsible for patching the guest OS on an EC2 instance?",
     ["AWS", "The customer", "DNS providers", "No one"], 1, "AWS secures the cloud infrastructure; the customer secures what runs on EC2 (OS, apps, IAM)."),
    ("ML · 09_Cloud", "Which AWS service provides object storage for datasets, model artifacts, and static assets?",
     ["Amazon RDS", "Amazon S3", "AWS Lambda", "Amazon Route 53"], 1, "Amazon S3 is durable, scalable object storage."),
]


def build_cards(videos):
    cards = []
    cid = 1

    # 1. Add all 55+ core syllabus cards
    for src, q, opts, ans, exp in TOPIC_BANK:
        cards.append({
            "id": cid,
            "bucket": "new",
            "type": "Recall",
            "source": src,
            "question": q,
            "options": [{"k": k, "text": t} for k, t in zip(["A", "B", "C", "D"], opts)],
            "answer": ans,
            "explain": exp,
        })
        cid += 1

    # 2. Generate lesson-anchored cards from real M:\projecto1 videos so total > 120
    # Pick evenly across both tracks and all phases
    step = max(1, len(videos) // 75)
    for v in videos[::step]:
        if len(cards) >= 125:
            break
        track_label = "Machine-Learning" if v["track"] == "ML" else "Data-Analyst"
        other_track = "Data-Analyst" if v["track"] == "ML" else "Machine-Learning"
        folder = v["folder"]
        title = v["t"]
        # Pick 3 distractor folders from other videos
        distractors = []
        for ov in videos:
            if ov["folder"] != folder and ov["folder"] not in distractors:
                distractors.append(ov["folder"])
            if len(distractors) == 3:
                break
        opts = [
            f"{track_label} · {folder}",
            f"{other_track} · {distractors[0] if len(distractors) > 0 else 'General'}",
            f"{track_label} · {distractors[1] if len(distractors) > 1 else 'Archive'}",
            f"{other_track} · {distractors[2] if len(distractors) > 2 else 'Misc'}",
        ]
        cards.append({
            "id": cid,
            "bucket": "new",
            "type": "Syllabus",
            "source": f"{v['track']} · {folder}",
            "question": f'Which roadmap & phase does lesson {v["n"]} ("{title}") belong to?',
            "options": [{"k": k, "text": t} for k, t in zip(["A", "B", "C", "D"], opts)],
            "answer": 0,
            "explain": f'Lesson {v["n"]} ({title}, {v["dur"]}) is in {track_label} → {folder}.',
        })
        cid += 1

    return cards


def build_notes(videos):
    # Group videos by (track, folder) to create 24+ structured notes tied to real phases
    groups = {}
    for v in videos:
        key = (v["track"], v["folder"])
        groups.setdefault(key, []).append(v)

    notes = []
    nid = 1
    for (track, folder), vids in groups.items():
        if len(notes) >= 24:
            break
        total_h = sum(v["durSec"] for v in vids) / 3600
        sample_titles = [f'{v["n"]} · {v["t"]} ({v["dur"]})' for v in vids[:5]]
        first_date = next((v["dateStart"] for v in vids if v.get("dateStart")), "Scheduled")
        notes.append({
            "id": nid,
            "title": f"{folder.replace('_', ' ')}",
            "tags": [track.lower(), folder.split("_")[0].lower(), "syllabus"],
            "when": first_date,
            "track": f"{track} · {folder}",
            "excerpt": f"{len(vids)} lessons ({total_h:.1f} h). Starts with {vids[0]['t']}…",
            "body": [
                {"h": "Phase overview"},
                f"This phase in the **{track}** roadmap contains **{len(vids)} video lessons** totaling **{total_h:.2f} hours**.",
                {"h": "Key lessons in this module"},
                *sample_titles,
                {"callout": f"Active recall tip: after watching each lesson in {folder}, add 1–2 recall cards in Revision so retention sticks."},
            ],
        })
        nid += 1

    return notes


def main():
    videos = load_videos()
    cards = build_cards(videos)
    notes = build_notes(videos)
    content = (
        "// Auto-generated from M:\\projecto1 syllabus\n"
        f"export const GENERATED_REVISION_CARDS = {json.dumps(cards, ensure_ascii=False, indent=2)};\n\n"
        f"export const GENERATED_NOTES = {json.dumps(notes, ensure_ascii=False, indent=2)};\n"
    )
    OUT_JS.write_text(content, encoding="utf-8")
    print(f"Generated {len(cards)} revision cards and {len(notes)} notes -> {OUT_JS}")


if __name__ == "__main__":
    main()
