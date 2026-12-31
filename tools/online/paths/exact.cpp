#include "core.h"
// plans in, node budget, largest number, seconds : is there any way with one craft less?
vector<int> lb,ubn;
struct B{G&g;int L;long nodes,maxn;vector<char> st;vector<vector<u>> par;vector<u> all,O;unordered_set<unsigned long long> seen;vector<int> lev;W&w;bool found=false,out=false;u t;vector<unsigned long long> z,zr;S best;
 B(W&w):g(*gp),w(w){st.assign(g.V,0);par.resize(g.V);lev.assign(8000,0);mt19937_64 r(9);z.resize(2*g.V);for(auto&x:z)x=r();zr.resize(g.R);for(auto&x:zr)x=r();}
 unsigned long long hs=0;
 bool dfs(){if(++nodes>maxn){out=true;return false;}
  if(O.empty()){S s=all;sort(s.begin(),s.end());S q=s;if(w.shrink(q,t)&&(int)q.size()<=L){found=true;best=q;return true;}return false;}
  // bounds
  int bi=0,D=0;for(size_t i=0;i<O.size();i++){if(g.depth[O[i]]>g.depth[O[bi]]||(g.depth[O[i]]==g.depth[O[bi]]&&lb[O[i]]>lb[O[bi]]))bi=i;}D=g.depth[O[bi]];
  int miss=0;for(int l=1;l<D;l++)if(!lev[l])miss++;if((int)all.size()+miss>L)return false;
  for(u o:O){if(lb[o]+1>L)return false;vector<u> q{o};vector<u> sn{o};for(size_t h=0;h<q.size();h++)for(u y:par[q[h]]){bool d=false;for(u s:sn)if(s==y)d=true;if(!d){sn.push_back(y);q.push_back(y);}}if((int)sn.size()-1+lb[o]>L)return false;}
  if(!seen.insert(hs).second)return false;
  u x=O[bi];O[bi]=O.back();O.pop_back();unsigned long long h0=hs;hs^=z[2*x]^z[2*x+1];
  vector<u> an{x};for(size_t h=0;h<an.size();h++)for(u y:par[an[h]])if(find(an.begin(),an.end(),y)==an.end())an.push_back(y);
  u o[5];vector<pair<int,u>> rs;for(u r=g.first[x];r<g.first[x+1];r++)if(g.ok[r]){int k=pcs(r,o),c=0,mx=0;bool good=true;for(int j=0;j<k;j++){if(find(an.begin(),an.end(),o[j])!=an.end())good=false;if(g.depth[o[j]]&&!st[o[j]]){c++;}if(g.depth[o[j]])mx=max(mx,lb[o[j]]);}if(!good||(int)all.size()+c>L||mx+(int)an.size()>L)continue;rs.push_back({c*100+mx,r});}
  sort(rs.begin(),rs.end());bool res=false;
  for(auto&pr:rs){int k=pcs(pr.second,o);vector<u> add;auto O0=O;for(int j=0;j<k;j++){u p=o[j];if(!g.depth[p])continue;if(!st[p]){st[p]=1;add.push_back(p);all.push_back(p);O.push_back(p);lev[g.depth[p]]++;hs^=z[2*p];par[p].clear();}par[p].push_back(x);}
   hs^=zr[pr.second];res=dfs();
   for(int j=0;j<k;j++)if(g.depth[o[j]])par[o[j]].pop_back();for(u p:add){st[p]=0;lev[g.depth[p]]--;}all.resize(all.size()-add.size());O=O0;hs=h0^z[2*x]^z[2*x+1];if(res||out)break;}
  hs=h0;O.push_back(x);swap(O[bi],O.back());return res;}
 // 1 = shorter exists, 0 = proven none, -1 = gave up
 int ask(u i,int lim,long mx){t=i;L=lim;maxn=mx;nodes=0;found=out=false;seen.clear();hs=z[2*i];all={i};O={i};st[i]=1;par[i].clear();lev[g.depth[i]]++;bool r=dfs();st[i]=0;lev[g.depth[i]]--;return r?1:out?-1:0;}
};
int main(int c,char**v){vector<u>pr;{ifstream f("prim.txt");u x;while(f>>x)pr.push_back(x);}G g(pr);gp=&g;P.resize(g.V);has.assign(g.V,0);for(u p:pr)has[p]=1;loadPlans(v[1]);long mx=atol(v[2]);int top=atoi(v[3]);double budget=atof(v[4]);auto t0=chrono::steady_clock::now();auto el=[&]{return chrono::duration<double>(chrono::steady_clock::now()-t0).count();};
 lb.assign(g.V,0);for(u i=0;i<g.V;i++)lb[i]=max(0,g.depth[i]);auto prop=[&]{bool ch=true;u o[5];for(int k=0;k<8&&ch;k++){ch=false;for(u i:g.order)if(g.depth[i]>0&&g.depth[i]<40){int b=1e9;for(u r=g.first[i];r<g.first[i+1];r++)if(g.ok[r]){int n=pcs(r,o),m=0;for(int j=0;j<n;j++)m=max(m,lb[o[j]]);b=min(b,m+1);}if(b<1e9&&b>lb[i]){lb[i]=b;ch=true;}}}};
 vector<W*> ws;vector<B*> bs;for(int k=0;k<4;k++){ws.push_back(new W());bs.push_back(new B(*ws[k]));}
 vector<vector<u>> by(top+1);for(u i=0;i<g.N;i++)if(P[i].size()&&(int)P[i].size()<=top)by[P[i].size()].push_back(i);
 FILE*f=fopen("exact.txt","w");
 for(int n=1;n<=top;n++){atomic<int> pv(0),sh(0),gu(0),nr(0);vector<int> res(by[n].size(),-2);par4(by[n].size(),[&](int k,size_t j){if(el()>budget){nr++;return;}u i=by[n][j];if(lb[i]>=n){res[j]=0;pv++;return;}int r=bs[k]->ask(i,n-1,mx);while(r==1){P[i]=bs[k]->best;r=bs[k]->ask(i,(int)P[i].size()-1,mx);if(r!=1){r=r==0?2:3;}}res[j]=r;(r>=2?sh:r==0?pv:gu)++;});
  for(size_t j=0;j<by[n].size();j++){u i=by[n][j];int m=P[i].size();bool pr=res[j]==0||res[j]==2;if(pr)lb[i]=max(lb[i],m);if(res[j]>-2)fprintf(f,"%u %d %d\n",i,m,pr?1:0);}prop();
  printf("%d: %zu items, proven %d, shorter exists %d, gave up %d, not looked at %d  %.0fs\n",n,by[n].size(),(int)pv,(int)sh,(int)gu,(int)nr,el());fflush(stdout);}
 fclose(f);savePlans(v[5]);}
