#pragma once
#include "g.h"
#include <thread>
#include <atomic>
typedef vector<u> S;
G*gp;vector<S> P;vector<char> has;
static void uni(S&a,const S&b,S&t){t.clear();set_union(a.begin(),a.end(),b.begin(),b.end(),back_inserter(t));a.swap(t);}
// distinct pieces of a recipe
static inline int pcs(u r,u*o){G&g=*gp;int n=0;for(u k=g.start[r];k<g.start[r+1];k++){u p=g.piece[k];bool d=false;for(int j=0;j<n;j++)if(o[j]==p)d=true;if(!d)o[n++]=p;}return n;}
static int BIG=220;
struct Rx{int m,n,p[5];};
struct W{ vector<int> loc; S a,t; vector<int> cnt; vector<u> ruse,rat,q; vector<char> on,held; vector<Rx> R; vector<int> why;
 W(){loc.assign(gp->V,-1);}
 bool shrink(S&s,u target,const vector<char>*freeIt=nullptr){G&g=*gp;int n=s.size();for(int i=0;i<n;i++)loc[s[i]]=i;R.clear();u o[5];
  for(int i=0;i<n;i++){u m=s[i];for(u r=g.first[m];r<g.first[m+1];r++)if(g.ok[r]){int k=pcs(r,o);Rx x;x.m=i;x.n=0;bool good=true;for(int j=0;j<k;j++){u p=o[j];if(g.depth[p]==0||(freeIt&&(*freeIt)[p]))continue;if(loc[p]<0){good=false;break;}x.p[x.n++]=loc[p];}if(good)R.push_back(x);}}
  int m=R.size();rat.assign(n+1,0);for(auto&r:R)for(int k=0;k<r.n;k++)rat[r.p[k]+1]++;for(int i=0;i<n;i++)rat[i+1]+=rat[i];ruse.resize(rat[n]);{vector<u> nx(rat.begin(),rat.end()-1);for(int j=0;j<m;j++)for(int k=0;k<R[j].n;k++)ruse[nx[R[j].p[k]]++]=j;}
  vector<int> need0(m),free0;for(int j=0;j<m;j++){need0[j]=R[j].n;if(!need0[j])free0.push_back(j);}
  on.assign(n,1);int T=loc[target];why.assign(n,0);
  auto run=[&](int out)->bool{cnt=need0;held.assign(n,0);q.clear();auto add=[&](int i,int j){if(i!=out&&on[i]&&!held[i]){held[i]=1;why[i]=j;q.push_back(i);}};
   for(int j:free0)add(R[j].m,j);for(size_t h=0;h<q.size();h++){int i=q[h];if(i==T)return true;for(u z=rat[i];z<rat[i+1];z++)if(--cnt[ruse[z]]==0)add(R[ruse[z]].m,ruse[z]);}return held[T];};
  auto keep=[&]{vector<char> k(n,0);vector<int> st{T};k[T]=1;while(st.size()){int i=st.back();st.pop_back();Rx&x=R[why[i]];for(int z=0;z<x.n;z++)if(!k[x.p[z]]){k[x.p[z]]=1;st.push_back(x.p[z]);}}on=k;};
  if(!run(-1)){for(u x:s)loc[x]=-1;return false;}keep();
  int left=0;for(int i=0;i<n;i++)left+=on[i];vector<int> ord;if(left<=BIG)for(int i=0;i<n;i++)if(on[i]&&i!=T)ord.push_back(i);stable_sort(ord.begin(),ord.end(),[&](int x,int y){return g.depth[s[x]]>g.depth[s[y]];});
  for(int i:ord)if(on[i]&&run(i))keep();
  S w;for(int i=0;i<n;i++)if(on[i])w.push_back(s[i]);for(u x:s)loc[x]=-1;s.swap(w);return true;}
 bool one(u i,S&best,int tryN){G&g=*gp;vector<pair<u,u>> c;size_t cur=has[i]?P[i].size():SIZE_MAX;u o[5];
  for(u r=g.first[i];r<g.first[i+1];r++)if(g.ok[r]){int k=pcs(r,o);bool good=true;for(int j=0;j<k;j++)if(!has[o[j]]||binary_search(P[o[j]].begin(),P[o[j]].end(),i))good=false;if(!good)continue;
   a=P[o[0]];for(int j=1;j<k;j++)uni(a,P[o[j]],t);c.push_back({a.size()+1,r});}
  if(c.empty())return false;sort(c.begin(),c.end());bool ch=false;
  for(size_t z=0;z<c.size()&&(int)z<tryN;z++){if(cur!=SIZE_MAX&&c[z].first>cur*2+4)break;int k=pcs(c[z].second,o);a=P[o[0]];for(int j=1;j<k;j++)uni(a,P[o[j]],t);a.insert(lower_bound(a.begin(),a.end(),i),i);if(shrink(a,i)&&a.size()<cur){cur=a.size();best=a;ch=true;}}
  return ch;}
};
struct LS{ W&w; mt19937 rng; vector<int> cov,st,seen,mk2; vector<vector<u>> par; int ep=0,e2=0;
 LS(W&w,int seed):w(w),rng(seed){cov.assign(gp->V,0);st.assign(gp->V,0);seen.assign(gp->V,0);mk2.assign(gp->V,0);par.resize(gp->V);}
 bool build(u t,S&out,double noise){G&g=*gp;vector<u> O{t},C;auto put=[&](u x,int d){for(u y:P[x])cov[y]+=d;};st[t]=1;put(t,1);bool good=true;par[t].clear();u o[5];
  while(O.size()){int bi=0;for(size_t i=1;i<O.size();i++)if(g.depth[O[i]]>g.depth[O[bi]])bi=i;u x=O[bi];O[bi]=O.back();O.pop_back();put(x,-1);st[x]=2;C.push_back(x);
   ep++;vector<u> q{x};seen[x]=ep;while(q.size()){u y=q.back();q.pop_back();for(u z:par[y])if(seen[z]!=ep){seen[z]=ep;q.push_back(z);}}
   double best=1e18;int br=-1;for(u r=g.first[x];r<g.first[x+1];r++){if(!g.ok[r])continue;int k=pcs(r,o);bool gd=true;for(int j=0;j<k;j++)if(!has[o[j]]||seen[o[j]]==ep)gd=false;if(!gd)continue;
     e2++;int c=0;for(int j=0;j<k;j++){u z=o[j];if(st[z])continue;for(u y:P[z])if(mk2[y]!=e2){mk2[y]=e2;if(!cov[y]&&!st[y])c++;}}
     double f=c+noise*(rng()%1000)/1000.0;if(f<best){best=f;br=r;}}
   if(br<0){good=false;break;}int k=pcs(br,o);
   for(int j=0;j<k;j++){u p=o[j];if(g.depth[p]==0)continue;if(!st[p]){st[p]=1;par[p].clear();O.push_back(p);put(p,1);}par[p].push_back(x);}
  }
  for(u z:O){put(z,-1);st[z]=0;}for(u c:C)st[c]=0;if(!good)return false;out=C;sort(out.begin(),out.end());return w.shrink(out,t);}
};
template<class F> void par4(size_t n,F f){atomic<size_t> at(0);vector<thread> th;for(int k=0;k<4;k++)th.emplace_back([&,k]{for(;;){size_t j=at++;if(j>=n)break;f(k,j);}});for(auto&t:th)t.join();}
static void savePlans(const char*n){FILE*p=fopen(n,"wb");for(u i=0;i<gp->N;i++){u k=P[i].size();fwrite(&k,4,1,p);fwrite(P[i].data(),4,k,p);}fclose(p);}
static bool loadPlans(const char*n){FILE*f=fopen(n,"rb");if(!f)return false;for(u i=0;i<gp->N;i++){u k;if(fread(&k,4,1,f)!=1)break;P[i].resize(k);if(fread(P[i].data(),4,k,f)!=k&&k)break;if(k)has[i]=1;}fclose(f);return true;}
