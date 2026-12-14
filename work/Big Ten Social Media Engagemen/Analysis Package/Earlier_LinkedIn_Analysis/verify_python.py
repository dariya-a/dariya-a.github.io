"""Independent check of bdi513_analysis.nb (second method for the verification appendix).
Run from the folder holding the three cleaned CSVs:  python verify_python.py
Needs pandas, numpy, scipy, statsmodels. Cleaned files are read only, never modified."""
import pandas as pd, numpy as np
import statsmodels.formula.api as smf
from scipy.stats import spearmanr

master = pd.read_csv("LinkedIn_Master_Cleaned.csv", na_values=["NA"])
orig   = pd.read_csv("LinkedIn_Original_Posts.csv", na_values=["NA"])
comp   = pd.read_csv("LinkedIn_Original_Posts_Complete_ER.csv", na_values=["NA"])
print("rows: master", len(master), "| original", len(orig), "| complete-ER", len(comp))

# 1. Overall counts and content types (master file)
sch = master.groupby("school").agg(posts=("post_url", "size"), reshares=("reshare", "sum"))
sch["original"] = sch.posts - sch.reshares
sch.loc["Total"] = sch.sum()
print("\n== Posts per school (master) ==\n", sch.astype(int).to_string())
content = []
for col in ["format", "topic", "face", "cta"]:
    t = master[col].value_counts().rename("posts").to_frame()
    t["share_%"] = (100 * t.posts / len(master)).round(1)
    t.insert(0, "factor", col); content.append(t.rename_axis("group").reset_index())
content = pd.concat(content); content.to_csv("results_content_types.csv", index=False)
print("\n== Content types (master, n=%d) ==\n" % len(master), content.to_string(index=False))

# 2. Engagement-rate comparisons (complete-ER file, engagement_rate_linkedin)
ER = "engagement_rate_linkedin"
comp["rel_er"] = comp[ER] / comp.groupby("school")[ER].transform("median")
tabs = []
for col in ["topic", "format", "face", "cta"]:
    t = comp.groupby(col).agg(n=(ER, "size"), median_ER_pct=(ER, lambda s: 100 * s.median()),
                              median_relative_to_school=("rel_er", "median"))
    t.insert(0, "factor", col); tabs.append(t.rename_axis("group").reset_index())
tabs = pd.concat(tabs).round(3); tabs.to_csv("results_er_groups.csv", index=False)
print("\n== Engagement rate by group (complete-ER, n=%d) ==\n" % len(comp), tabs.to_string(index=False))

formula = "np.log({y}) ~ C(topic, Treatment('event')) + C(format, Treatment('photo')) + face + cta + C(school)"
def effects(df, y):
    std = smf.ols(formula.format(y=y), data=df).fit()
    rob = std.get_robustcov_results(cov_type="HC1")
    names = std.params.index
    out = pd.DataFrame({"pct_difference": (100 * (np.exp(std.params) - 1)).round(0),
                        "p_standard": std.pvalues.round(3),
                        "p_robust": pd.Series(rob.pvalues, index=names).round(3)})
    return out[~out.index.str.contains("school|Intercept")], std
main, m = effects(comp, ER)
main.to_csv("results_model_complete_er.csv")
print("\n== Model, complete-ER (n=%d, R2=%.2f) ==\n" % (m.nobs, m.rsquared), main.to_string())

# 3. Robustness: likes rate on all 396 original posts (computed in memory only)
orig["likes_rate"] = orig.likes_clean / orig.followers_at_capture
rob, m2 = effects(orig, "likes_rate")
rob.to_csv("results_model_likes_rate_robustness.csv")
print("\n== Robustness: likes rate, all original posts (n=%d, R2=%.2f) ==\n" % (m2.nobs, m2.rsquared), rob.to_string())
for col in ["topic", "format"]:
    a = comp.groupby(col)[ER].median(); b = orig.groupby(col).likes_rate.median()
    print(col, "rank agreement (Spearman) complete-ER vs likes rate:", round(spearmanr(a, b[a.index]).correlation, 2))
