"""Independent checks for the submitted snapshot; no source workbook is modified.
Run with pandas, numpy, openpyxl. Default: ../03_Analysis_Package/Model relative to this script.
Uses numpy.linalg.lstsq rather than the supplied verification script's normal-equation inverse.
Checks estimates, not HC1 confidence intervals/p-values or live social-media records.
"""
from pathlib import Path
import sys, json, hashlib
import pandas as pd
import numpy as np
ROOT=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parent.parent/'03_Analysis_Package/Model'
d=pd.read_excel(ROOT/'Combined_Cleaned_Updated.xlsx',na_values=['NA'])
li=d.loc[(d.platform=='linkedin')&(d.reshare==0)&d.engagement_rate_common.notna()].copy()
ig=d.loc[(d.platform=='instagram')&d.topic_ig.notna()&d.cta_level_ig.notna()].copy()
cross={'Rankings & Accolades':'achievement','Campus Life & Events':'event','Career & Networking':'careers','Faculty & Research':'research','Student & Alumni Stories':'student life','Brand & Campus Vibes':'other','Admissions & Recruiting':'other'}
li['topic_x']=li.topic;li['cta_x']=li.cta
ig['topic_x']=ig.topic_ig.map(cross);ig['cta_x']=(ig.cta_level_ig>=1).astype(int)
r={}; r['counts']={'master':len(d),'linkedin':sum(d.platform=='linkedin'),'instagram':sum(d.platform=='instagram'),'li_model':len(li),'ig_model':len(ig),'schools':d.school.nunique(),'ig_face_coded':int(d.loc[d.platform=='instagram','face_ig'].notna().sum()),'ig_face_missing':int(d.loc[d.platform=='instagram','face_ig'].isna().sum())}
r['dates']=[str(d.publication_date.min()),str(d.publication_date.max())]
r['duplicate_keys']=int(d.duplicated(['platform','school','post_key']).sum())
valid=d[['likes_clean','comments_clean','followers_at_capture','engagement_rate_common']].notna().all(axis=1)
calc=(d.loc[valid,'likes_clean']+d.loc[valid,'comments_clean'])/d.loc[valid,'followers_at_capture']
r['rate_check']={'n':int(valid.sum()),'max_absolute_error':float(abs(calc-d.loc[valid,'engagement_rate_common']).max())}
r['rates_missing_inputs_but_stored']=int((~d[['likes_clean','comments_clean','followers_at_capture']].notna().all(axis=1)&d.engagement_rate_common.notna()).sum())
r['models']={};r['schools']={};r['achievement_share']={}
for label,df,sheet in [('LI',li,'LinkedIn_model'),('IG',ig,'Instagram_model_aligned')]:
 cols={'const':np.ones(len(df))}
 for t in ['achievement','careers','other','research','student life']: cols['topic: '+t]=(df.topic_x==t).astype(float).to_numpy()
 for f in ['carousel','video','link','document']:
  if (df.format==f).any():cols['format: '+f]=(df.format==f).astype(float).to_numpy()
 cols['call to action']=df.cta_x.to_numpy(float)
 for s in sorted(df.school.unique())[1:]: cols['school: '+s]=(df.school==s).astype(float).to_numpy()
 X=np.column_stack(list(cols.values())); b=np.linalg.lstsq(X,np.log(df.engagement_rate_common.to_numpy(float)),rcond=None)[0]
 estimates=dict(zip(cols,100*np.expm1(b)))
 w=pd.read_excel(ROOT/'results_platform_comparison.xlsx',sheet,index_col=0)
 out=[]
 for row in w.index:out.append({'term':row,'workbook_pct':float(w.loc[row,'pct_difference']),'independent_pct':float(estimates[row]),'difference_pp':float(estimates[row]-w.loc[row,'pct_difference']),'source_cell':f'{sheet}!B{w.index.get_loc(row)+2}'})
 r['models'][label]=out
 r['schools'][label]={k:float(v*100) for k,v in df.groupby('school').engagement_rate_common.median().items()}
 r['achievement_share'][label]={'n':int((df.topic_x=='achievement').sum()),'denominator':len(df),'pct':float(100*(df.topic_x=='achievement').mean())}
 sc=df.groupby('school').agg(followers=('followers_at_capture','median'),rate=('engagement_rate_common','median'))
 r.setdefault('spearman',{})[label]=float(np.corrcoef(sc.followers.rank(),sc.rate.rank())[0,1])
f=ig.loc[ig.school=='Ohio State - Fisher'];r['fisher']={'n':len(f),'median_interactions':float((f.likes_clean+f.comments_clean).median()),'followers':sorted(f.followers_at_capture.unique().tolist()),'direct_median_er_pct':float(f.engagement_rate_common.median()*100),'hand_formula_pct':float(552/13855*100)}
r['input_sha256']={n:hashlib.sha256((ROOT/n).read_bytes()).hexdigest() for n in ['Combined_Cleaned_Updated.xlsx','results_platform_comparison.xlsx']}
print(json.dumps(r,indent=2,default=lambda x:int(x)))
