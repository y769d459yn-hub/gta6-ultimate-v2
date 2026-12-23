import json,subprocess,sys
def side(s): return json.loads(subprocess.run(['git','show',f':{s}:rapports/seo-suivi/registre/autorisations.json'],capture_output=True,text=True).stdout)
o,a,b=side(1),side(2),side(3)
def L(x): return x if isinstance(x,list) else x['autorisations']
res=L(a)+[e for e in L(b) if e not in L(a)]
if isinstance(a,dict): a['autorisations']=res; res=a
open('rapports/seo-suivi/registre/autorisations.json','w',encoding='utf8').write(json.dumps(res,ensure_ascii=False,indent=2)+'\n')
