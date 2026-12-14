"""
BDI 513 Data Storytelling, Team Connect 4
Research subtypes and Illinois Gies figures (deck slide 9, executive summary, recommendations)

Input : Combined_Cleaned_Updated.xlsx (same folder). Read only, never modified.
Output: research_gies_figures.csv     (every figure, with the sample it uses)
        research_subtype_posts.csv    (each research post, its subtype and index, for auditing)

Engagement index = median of (post ER / median ER of all posts by the same school on the same platform) x 100.
100 = a typical post at that school. ER = (likes + comments) / followers_at_capture.

Samples (same as the regression models unless noted):
  LinkedIn  : original posts (reshare == 0) with an engagement rate, n = 252
  Instagram : posts with topic and CTA coding and an engagement rate, n = 322
  Note A    : the Gies research share on LinkedIn (27%) uses all 507 LinkedIn posts, reshares included.
  Note B    : the Gies Instagram topic indices (research 21, achievement 274) use all 328 Instagram posts.

Research subtypes are keyword-coded from the caption text and are exploratory (small n).
Rules are applied in order; the first match wins; anything left is a research finding.
"""
import re
import pandas as pd

d = pd.read_excel("Combined_Cleaned_Updated.xlsx", keep_default_na=False)
for c in ["reshare", "cta_level_ig", "engagement_rate_common"]:
    d[c] = pd.to_numeric(d[c], errors="coerce")          # "NA" becomes missing, never zero

CROSSWALK = {"Rankings & Accolades": "achievement", "Faculty & Research": "research",
             "Career & Networking": "careers", "Campus Life & Events": "event",
             "Student & Alumni Stories": "student life", "Brand & Campus Vibes": "other",
             "Admissions & Recruiting": "other"}

def add_index(x):
    x = x.copy()
    x["index"] = x.engagement_rate_common / x.groupby("school").engagement_rate_common.transform("median") * 100
    return x

LI_all = d[d.platform == "linkedin"].copy(); LI_all["topic_x"] = LI_all.topic
IG_all = d[d.platform == "instagram"].copy(); IG_all["topic_x"] = IG_all.topic_ig.map(CROSSWALK)
li = add_index(LI_all[(LI_all.reshare == 0) & LI_all.engagement_rate_common.notna()])
ig = add_index(IG_all[IG_all.topic_ig.isin(CROSSWALK) & IG_all.cta_level_ig.notna()
                      & IG_all.engagement_rate_common.notna()])
ig_all_idx = add_index(IG_all[IG_all.engagement_rate_common.notna()])
assert (len(li), len(ig)) == (252, 322)

SUBTYPES = [  # (name, regex on lower-case caption), first match wins
    ("Podcast promotion",       r"podcast|episode|\bologies\b"),
    ("Faculty recognition",     r"honou?red|award|investiture|reappoint|medal|recipient|congratulat"
                                r"|published in|featured in|celebrate|chair"),
    ("Student or advice story", r"student|alum|graduated|advice"),
]
def subtype(caption):
    c = str(caption).lower()
    for name, pat in SUBTYPES:
        if re.search(pat, c):
            return name
    return "Research finding"

rows, posts = [], []
def add(fig, platform, value, n, sample):
    rows.append({"figure": fig, "platform": platform, "value": round(value, 1), "n": n, "sample": sample})

for plat, x in [("LinkedIn", li), ("Instagram", ig)]:
    r = x[x.topic_x == "research"].copy()
    r["subtype"] = r.caption.map(subtype)
    for s, g in r.groupby("subtype"):
        add(f"Research subtype index: {s}", plat, g["index"].median(), len(g), "model sample")
    for f, g in r.groupby("format"):
        add(f"Research index by format: {f}", plat, g["index"].median(), len(g), "model sample")
    add("Research index, all schools", plat, r["index"].median(), len(r), "model sample")
    posts.append(r.assign(platform=plat)[["platform", "school", "format", "subtype", "index", "caption"]])

gies = lambda x: x.school.str.contains("Gies")
# Gies research share
for plat, x, smp in [("LinkedIn", LI_all, "all 507 LinkedIn posts (Note A)"), ("Instagram", ig, "model sample")]:
    add("Research share of posts: Gies (%)", plat, 100 * (x[gies(x)].topic_x == "research").mean(), int(gies(x).sum()), smp)
    add("Research share of posts: other schools (%)", plat, 100 * (x[~gies(x)].topic_x == "research").mean(), int((~gies(x)).sum()), smp)
# Gies topic indices
for plat, x, smp in [("LinkedIn", li, "model sample"), ("Instagram", ig_all_idx, "all 328 Instagram posts (Note B)")]:
    for t in ["research", "achievement"]:
        g = x[gies(x) & (x.topic_x == t)]
        add(f"Gies {t} index", plat, g["index"].median(), len(g), smp)
# Gies format mix on LinkedIn
g = li[gies(li)]
for f in ["link", "carousel"]:
    add(f"Gies share of {f} posts (%)", "LinkedIn", 100 * (g.format == f).mean(), len(g), "model sample")
# research index by school
for plat, x in [("LinkedIn", li), ("Instagram", ig)]:
    for s, gg in x[x.topic_x == "research"].groupby("school"):
        add(f"Research index by school: {s}", plat, gg["index"].median(), len(gg), "model sample")

out = pd.DataFrame(rows)
out.to_csv("research_gies_figures.csv", index=False)
pd.concat(posts).to_csv("research_subtype_posts.csv", index=False)
pd.set_option("display.width", 200, "display.max_rows", 200)
print(out.to_string(index=False))
