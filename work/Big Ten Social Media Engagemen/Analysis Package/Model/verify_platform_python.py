"""Instagram model and LinkedIn-Instagram comparison (Python cross-check of bdi513_platform_comparison.nb).
Run in the folder that holds Combined_Cleaned_Updated.xlsx:  python verify_platform_python.py
Reads the workbook only; never modifies it. "NA" stays missing (never zero)."""
import pandas as pd, numpy as np, warnings
from scipy import stats
warnings.filterwarnings("ignore")

d = pd.read_excel("Combined_Cleaned_Updated.xlsx", na_values=["NA"])

# ---- provisional alignment (documented; cross-platform codebook alignment is still open) ----
TOPIC_MAP = {"Rankings & Accolades": "achievement", "Campus Life & Events": "event",
             "Career & Networking": "careers", "Faculty & Research": "research",
             "Student & Alumni Stories": "student life", "Brand & Campus Vibes": "other",
             "Admissions & Recruiting": "other"}
li = d[(d.platform == "linkedin") & (d.reshare == 0) & d.engagement_rate_common.notna()].copy()
ig = d[(d.platform == "instagram") & d.topic_ig.notna() & d.cta_level_ig.notna()].copy()
li["topic_x"], li["cta_x"] = li.topic, li.cta.astype(int)
ig["topic_x"] = ig.topic_ig.map(TOPIC_MAP)
ig["cta_x"] = (ig.cta_level_ig >= 1).astype(int)          # provisional: any CTA level 1-3 = CTA
for t in (li, ig): t["ly"] = np.log(t.engagement_rate_common)
print(f"Samples: LinkedIn original posts with common ER = {len(li)}, Instagram posts with topic and CTA = {len(ig)}")

TOPICS = ["achievement", "careers", "other", "research", "student life"]          # base: event
FORMATS = ["carousel", "video", "link", "document"]                                 # base: photo
def design(df, topics, topic_col, formats, extra=()):
    cols = {"const": np.ones(len(df))}
    for t in topics:  cols[f"topic: {t}"] = (df[topic_col] == t).astype(float).values
    for f in formats: cols[f"format: {f}"] = (df.format == f).astype(float).values
    cols["call to action"] = df.cta_x.astype(float).values
    for e in extra: cols[e] = df[e].astype(float).values
    for s in sorted(df.school.unique())[1:]: cols[f"school: {s}"] = (df.school == s).astype(float).values
    X = pd.DataFrame(cols, index=df.index)
    return X.loc[:, X.abs().sum() > 0]
def ols_hc1(X, y):
    Xv, yv = X.values, y.values; n, k = Xv.shape
    XtXi = np.linalg.inv(Xv.T @ Xv); b = XtXi @ Xv.T @ yv; e = yv - Xv @ b
    V = XtXi @ (Xv.T * e**2) @ Xv @ XtXi * n / (n - k)
    r2 = 1 - (e**2).sum() / ((yv - yv.mean())**2).sum()
    return pd.Series(b, X.columns), pd.DataFrame(V, X.columns, X.columns), n, k, r2
def table(b, V, n, k, keep):
    se = np.sqrt(np.diag(V)); s = pd.Series(se, b.index); tcrit = stats.t.ppf(0.975, n - k)
    out = pd.DataFrame({"pct_difference": 100*(np.exp(b)-1), "ci95_low": 100*(np.exp(b - tcrit*s)-1),
                        "ci95_high": 100*(np.exp(b + tcrit*s)-1), "p_value": 2*stats.t.sf(np.abs(b/s), n-k)})
    return out.loc[[c for c in out.index if c.split(":")[0] in keep]].round(3)
KEEP = ("topic", "format", "call to action", "face shown")

# 1. LinkedIn (common ER, same outcome as Instagram)
bL, VL, nL, kL, r2L = ols_hc1(design(li, TOPICS, "topic_x", FORMATS), li.ly)
tL = table(bL, VL, nL, kL, KEEP); print(f"\n== LinkedIn (n={nL}, R2={r2L:.2f}) ==\n", tL.to_string())
# 2a. Instagram, native topic codes (base: Campus Life & Events)
IGT = ["Rankings & Accolades", "Career & Networking", "Faculty & Research", "Student & Alumni Stories",
       "Brand & Campus Vibes", "Admissions & Recruiting"]
bN, VN, nN, kN, r2N = ols_hc1(design(ig, IGT, "topic_ig", FORMATS), ig.ly)
tN = table(bN, VN, nN, kN, KEEP); print(f"\n== Instagram, native topics (n={nN}, R2={r2N:.2f}) ==\n", tN.to_string())
# 2b. Instagram, provisional LinkedIn-aligned topics
bI, VI, nI, kI, r2I = ols_hc1(design(ig, TOPICS, "topic_x", FORMATS), ig.ly)
tI = table(bI, VI, nI, kI, KEEP); print(f"\n== Instagram, aligned topics (n={nI}, R2={r2I:.2f}) ==\n", tI.to_string())

# 3. Pooled model: school-by-platform fixed effects, every effect allowed to differ by platform
p = pd.concat([li.assign(ig=0), ig.assign(ig=1)])
cols = {}
for sp in sorted((p.school + " | " + p.platform).unique()): cols[f"fe: {sp}"] = ((p.school + " | " + p.platform) == sp).astype(float).values
for t in TOPICS:  cols[f"topic: {t}"] = (p.topic_x == t).astype(float).values
for f in FORMATS: cols[f"format: {f}"] = (p.format == f).astype(float).values
cols["call to action"] = p.cta_x.astype(float).values
for t in TOPICS:  cols[f"IG x topic: {t}"] = ((p.topic_x == t) & (p.ig == 1)).astype(float).values
for f in ["carousel", "video"]: cols[f"IG x format: {f}"] = ((p.format == f) & (p.ig == 1)).astype(float).values
cols["IG x call to action"] = (p.cta_x * p.ig).astype(float).values
XP = pd.DataFrame(cols, index=p.index)
bP, VP, nP, kP, r2P = ols_hc1(XP, p.ly)
inter = table(bP, VP, nP, kP, ("IG x topic", "IG x format", "IG x call to action"))
inter.columns = ["ratio_pct (IG effect vs LI effect)", "ci95_low", "ci95_high", "p_value"]
print(f"\n== Pooled interaction model (n={nP}, R2={r2P:.2f}) ==\n", inter.to_string())
def wald(prefix):
    idx = [c for c in XP.columns if c.startswith(prefix)]; b = bP[idx].values; V = VP.loc[idx, idx].values
    F = b @ np.linalg.inv(V) @ b / len(idx); return len(idx), F, stats.f.sf(F, len(idx), nP - kP)
waldt = pd.DataFrame([(lab, *wald(pre)) for lab, pre in
        [("Topic effects differ by platform", "IG x topic"), ("Format effects differ by platform", "IG x format"),
         ("CTA effect differs by platform", "IG x call to action")]], columns=["test", "df", "F", "p_value"]).round(4)
print("\n== Joint tests ==\n", waldt.to_string(index=False))

# 4. Checks: face on the coded subset; CTA defined as level >= 3 only
igf = ig[ig.face_ig.notna()].copy(); igf["face shown"] = igf.face_ig
bF, VF, nF, kF, _ = ols_hc1(design(igf, TOPICS, "topic_x", FORMATS, extra=("face shown",)), igf.ly)
print(f"\n== Check: Instagram with face, coded posts only (n={nF}) ==\n", table(bF, VF, nF, kF, KEEP).to_string())
ig3 = ig.copy(); ig3["cta_x"] = (ig3.cta_level_ig >= 3).astype(int)
b3, V3, n3, k3, _ = ols_hc1(design(ig3, TOPICS, "topic_x", FORMATS), ig3.ly)
print(f"\n== Check: Instagram with CTA = level 3 only (n={n3}) ==\n", table(b3, V3, n3, k3, KEEP).to_string())

# 5. Descriptive: medians by aligned topic and format, and rank agreement across platforms
med = lambda df, c: df.groupby(c).engagement_rate_common.agg(n="size", median_pct=lambda s: 100*s.median())
mt = med(li, "topic_x").join(med(ig, "topic_x"), lsuffix="_LI", rsuffix="_IG").round(3)
mf = med(li, "format").join(med(ig, "format"), lsuffix="_LI", rsuffix="_IG", how="outer").round(3)
print("\n== Medians by aligned topic ==\n", mt.to_string(), "\nSpearman rank (topics):",
      round(stats.spearmanr(mt.median_pct_LI, mt.median_pct_IG).correlation, 2))
print("\n== Medians by format ==\n", mf.to_string())

with pd.ExcelWriter("results_platform_comparison.xlsx") as w:
    tL.to_excel(w, "LinkedIn_model"); tI.to_excel(w, "Instagram_model_aligned"); tN.to_excel(w, "Instagram_model_native")
    inter.to_excel(w, "Platform_differences"); waldt.to_excel(w, "Joint_tests", index=False)
    mt.to_excel(w, "Medians_topic"); mf.to_excel(w, "Medians_format")
    pd.DataFrame({"Instagram topic_ig": list(TOPIC_MAP), "aligned LinkedIn topic (provisional)": list(TOPIC_MAP.values())}).to_excel(w, "Provisional_crosswalk", index=False)
