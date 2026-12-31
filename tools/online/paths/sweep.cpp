#include "core.h"
// args: maxDepth in out  then tries per sweep, comma list; time budget s
int main(int c,char**v){vector<u>pr;{ifstream f("prim.txt");u x;while(f>>x)pr.push_back(x);}int MAXD=atoi(v[1]);G g(pr);gp=&g;P.resize(g.V);has.assign(g.V,0);for(u p:pr)has[p]=1;if(string(v[2])!="-")loadPlans(v[2]);
 double budget=atof(v[5]);auto t0=chrono::steady_clock::now();auto el=[&]{return chrono::duration<double>(chrono::steady_clock::now()-t0).count();};
 vector<vector<u>> lev;for(u i:g.order)if(g.depth[i]>0&&g.depth[i]<=MAXD){if((int)lev.size()<=g.depth[i])lev.resize(g.depth[i]+1);lev[g.depth[i]].push_back(i);}
 vector<W*> ws;vector<LS*> ls;for(int k=0;k<4;k++){ws.push_back(new W());ls.push_back(new LS(*ws[k],k+atoi(v[6])));}
 stringstream ss(v[4]);string tk;int rd=0;while(getline(ss,tk,',')){int T=stoi(tk);size_t ch=0,tot=0;int dn=0;for(auto&L:lev)if(L.size()){if(el()>budget)break;dn++;vector<S> nw(L.size());
   par4(L.size(),[&](int k,size_t j){u i=L[j];S b;if(ws[k]->one(i,b,3))nw[j]=b;size_t cur=nw[j].size()?nw[j].size():has[i]?P[i].size():SIZE_MAX;if(cur==SIZE_MAX||cur<=3)return;int q=cur>(size_t)BIG?0:T;bool fresh=!has[i];if(fresh)P[i]=nw[j];S o;for(int z=0;z<q;z++)if(ls[k]->build(i,o,z==0?0:(z%4)*0.9+0.5)&&o.size()<cur){cur=o.size();nw[j]=o;}});
   if(dn%25==0)fprintf(stderr,"level %d %.0fs\n",dn,el());
   for(size_t j=0;j<L.size();j++)if(nw[j].size()){if(!has[L[j]]||nw[j].size()<P[L[j]].size())ch++;P[L[j]]=nw[j];P[L[j]].shrink_to_fit();has[L[j]]=1;}}
  for(auto&s:P)tot+=s.size();fprintf(stderr,"sweep %d (x%d) changed %zu ints %zu levels %d  %.0fs\n",rd++,T,ch,tot,dn,el());}
 savePlans(v[3]);FILE*f=fopen((string(v[3])+".txt").c_str(),"w");for(u i=0;i<g.N;i++)fprintf(f,"%d %zu\n",g.depth[i],P[i].size());fclose(f);}
