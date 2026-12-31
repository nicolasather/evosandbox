"""The real shapes of the molecules in the scale. Needs rdkit (BSD licence). Run: python3 tools/scale/molecules.py"""
import json
from rdkit import Chem
from rdkit.Chem import AllChem
M={'hydrogen_gas':'[H][H]','oxygen':'O=O','nitrogen':'N#N','co2':'O=C=O','co':'[C-]#[O+]','ozone':'[O-][O+]=O','methane':'C','ammonia':'N','peroxide':'OO','propane':'CCC','ethanol':'CCO','vinegar':'CC(=O)O','acetone':'CC(=O)C','benzene':'c1ccccc1','urea':'NC(=O)N','glycine':'NCC(=O)O','nitrous':'[N-]=[N+]=O','lactic':'CC(O)C(=O)O','octane':'CCCCCCCC','naphthalene':'c1ccc2ccccc2c1',
'glucose':'OC[C@H]1OC(O)[C@H](O)[C@@H](O)[C@@H]1O','sucrose':'OC[C@H]1O[C@@](CO)(O[C@H]2O[C@H](CO)[C@@H](O)[C@H](O)[C@H]2O)[C@@H](O)[C@@H]1O','caffeine':'Cn1cnc2c1c(=O)n(C)c(=O)n2C','theobromine':'Cn1cnc2c1c(=O)[nH]c(=O)n2C','aspirin':'CC(=O)Oc1ccccc1C(=O)O','paracetamol':'CC(=O)Nc1ccc(O)cc1','adrenaline':'CNC[C@H](O)c1ccc(O)c(O)c1','dopamine':'NCCc1ccc(O)c(O)c1','serotonin':'NCCc1c[nH]c2ccc(O)cc12','melatonin':'CC(=O)NCCc1c[nH]c2ccc(OC)cc12',
'vanillin':'COc1cc(C=O)ccc1O','capsaicin':'COc1cc(CNC(=O)CCCC/C=C/C(C)C)ccc1O','menthol':'CC(C)[C@@H]1CC[C@@H](C)C[C@H]1O','limonene':'CC1=CCC(CC1)C(C)=C','cinnamal':'O=C/C=C/c1ccccc1','allicin':'C=CCSS(=O)CC=C','cholesterol':'CC(C)CCC[C@@H](C)[C@H]1CC[C@H]2[C@@H]3CC=C4C[C@@H](O)CC[C@]4(C)[C@H]3CC[C@]12C','testosterone':'C[C@]12CC[C@H]3[C@@H](CCC4=CC(=O)CC[C@@]34C)[C@@H]1CC[C@@H]2O','estradiol':'C[C@]12CC[C@H]3[C@@H](CCc4cc(O)ccc34)[C@@H]1CC[C@@H]2O',
'vitamin_c':'OC[C@H](O)[C@H]1OC(=O)C(O)=C1O','retinal':'CC1=C(C(C)(C)CCC1)/C=C/C(C)=C/C=C/C(C)=C/C=O','carotene':'CC1=C(C(C)(C)CCC1)/C=C/C(C)=C/C=C/C(C)=C/C=C/C=C(C)/C=C/C=C(C)/C=C/C1=C(C)CCCC1(C)C','penicillin':'CC1(C)S[C@@H]2[C@H](NC(=O)Cc3ccccc3)C(=O)N2[C@H]1C(=O)O','atp':'Nc1ncnc2c1ncn2[C@@H]1O[C@H](COP(=O)(O)OP(=O)(O)OP(=O)(O)O)[C@@H](O)[C@H]1O','adenine':'Nc1ncnc2[nH]cnc12','guanine':'Nc1nc2[nH]cnc2c(=O)[nH]1','cytosine':'Nc1cc[nH]c(=O)n1','thymine':'Cc1c[nH]c(=O)[nH]c1=O','oleic':'CCCCCCCC/C=C\\CCCCCCCC(=O)O','indigo':'O=C1/C(=C2/Nc3ccccc3C2=O)Nc2ccccc12','ddt':'ClC(Cl)(Cl)C(c1ccc(Cl)cc1)c1ccc(Cl)cc1','teflon':'FC(F)(F)C(F)(F)C(F)(F)C(F)(F)C(F)(F)C(F)(F)C(F)(F)C(F)(F)F','polythene':'C'*24,'saccharin':'O=C1NS(=O)(=O)c2ccccc12','geosmin':'C[C@H]1CCC[C@@]2(C)CCCC[C@]12O','chloroform':'ClC(Cl)Cl','freon':'FC(F)(Cl)Cl','ferrocene_like':'c1ccc2cc3ccccc3cc2c1','quinine':'COc1ccc2nccc([C@@H](O)[C@@H]3CC4CCN3C[C@@H]4C=C)c2c1','resveratrol':'Oc1ccc(/C=C/c2cc(O)cc(O)c2)cc1','oxytocin':None}
o={}
for n,s in M.items():
    if not s: continue
    m=Chem.AddHs(Chem.MolFromSmiles(s)); ok=AllChem.EmbedMolecule(m,randomSeed=7)
    if ok<0: AllChem.EmbedMolecule(m,randomSeed=7,useRandomCoords=True)
    try: AllChem.MMFFOptimizeMolecule(m,maxIters=2000)
    except Exception: pass
    p=m.GetConformer().GetPositions(); p=p-p.mean(0)
    import numpy as np
    u,sg,vt=np.linalg.svd(p,full_matrices=False); 
    if len(p)>2: p=p@vt.T
    span=p.max(0)-p.min(0)
    o[n]={'a':[[a.GetSymbol(),*[round(float(x),2) for x in p[i]]] for i,a in enumerate(m.GetAtoms())],'b':[[b.GetBeginAtomIdx(),b.GetEndAtomIdx(),int(b.GetBondTypeAsDouble()+.5)] for b in m.GetBonds()],'w':round(float(span.max())+2.2,1)}
print({k:v['w'] for k,v in o.items()}); import pathlib; pathlib.Path(__file__).resolve().parents[2].joinpath('data/scale/molecules.json').write_text(json.dumps(o,separators=(',',':')))
