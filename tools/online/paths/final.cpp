#include "core.h"
// in out tries maxsize budget seed : more tries for the short ones, hand better part-ways down, then one recipe for each item
int main(int c,char**v){vector<u>pr;{ifstream f("prim.txt");u x;while(f>>x)pr.push_back(x);}G g(pr);gp=&g;P.resize(g.V);has.assign(g.V,0);for(u p:pr)has[p]=1;loadPlans(v[1]);
 int T=atoi(v[3]);size_t MX=atoi(v[4]);double budget=atof(v[5]);auto t0=chrono::steady_clock::now();auto el=[&]{return chrono::duration<double>(chrono::steady_clock::now()-t0).count();};
 vector<W*> ws;vector<LS*> ls;for(int k=0;k<4;k++){ws.push_back(new W());ls.push_back(new LS(*ws[k],k+atoi(v[6])));}
 vector<vector<u>> lev;for(u i:g.order)if(g.depth[i]>0){if((int)lev.size()<=g.depth[i])lev.resize(g.depth[i]+1);lev[g.depth[i]].push_back(i);}
 for(int rd=0;rd<9&&T;rd++){size_t ch=0,gain=0;bool cut=false;for(auto&L:lev){if(el()>budget){cut=true;break;}vector<u> M;for(u i:L)if(has[i]&&P[i].size()<=MX)M.push_back(i);if(M.empty())continue;vector<S> nw(M.size());
   par4(M.size(),[&](int k,size_t j){u i=M[j];size_t cur=P[i].size();S b;if(ws[k]->one(i,b,4)&&b.size()<cur){cur=b.size();nw[j]=b;}if(cur<=2)return;S o;for(int z=0;z<T;z++)if(ls[k]->build(i,o,z==0?0:(z%5)*0.8+0.4)&&o.size()<cur){cur=o.size();nw[j]=o;}});
   for(size_t j=0;j<M.size();j++)if(nw[j].size()){ch++;gain+=P[M[j]].size()-nw[j].size();P[M[j]]=nw[j];}}
  // a part of a longer way may be a better way to that part
  vector<u> A;for(auto&L:lev)for(u i:L)if(P[i].size()&&P[i].size()<=MX)A.push_back(i);size_t in=0;vector<vector<pair<u,S>>> got(4);
  par4(A.size(),[&](int k,size_t j){S&s=P[A[j]];if(s.size()<4)return;for(u x:s)if(x!=A[j]&&P[x].size()>3){S q=s;if(ws[k]->shrink(q,x)&&q.size()<P[x].size())got[k].push_back({x,q});}});
  for(auto&gg:got)for(auto&q:gg)if(q.second.size()<P[q.first].size()){P[q.first]=q.second;in++;}
  fprintf(stderr,"round %d changed %zu gain %zu inherited %zu %.0fs\n",rd,ch,gain,in,el());if(cut||ch+in<50)break;}
 savePlans(v[2]);
 // one recipe each, pieces always settled before
 vector<u> num(g.V,0);for(u i=0;i<g.N;i++)num[i]=P[i].size();vector<int> way(g.N,-1);vector<char> done(g.V,0);for(u p:pr)done[p]=1;
 vector<u> A;for(u i:g.order)if(g.depth[i]>0&&P[i].size())A.push_back(i);stable_sort(A.begin(),A.end(),[&](u a,u b){return num[a]<num[b];});u o[5];size_t odd=0;
 for(int pass=0;pass<200;pass++){vector<u> later;for(u i:A){int br=-1;long bv=1e18;bool inP=false;for(u r=g.first[i];r<g.first[i+1];r++)if(g.ok[r]){int k=pcs(r,o);bool good=true,own=true;size_t un=0;for(int j=0;j<k;j++){if(!done[o[j]]){good=false;break;}if(g.depth[o[j]]&&!binary_search(P[i].begin(),P[i].end(),o[j]))own=false;un+=num[o[j]];}if(!good)continue;if(own&&!inP){inP=true;bv=1e18;}if(own==inP&&(long)un<bv){bv=un;br=r;}}
   if(br<0||(!inP&&pass<3)){later.push_back(i);continue;}int k=pcs(br,o);u mx=0;for(int j=0;j<k;j++)mx=max(mx,num[o[j]]);if(num[i]<=mx){num[i]=mx+1;odd++;}way[i]=br-g.first[i];done[i]=1;}
  if(later.empty()||later.size()==A.size()&&pass>3){A=later;break;}A=later;}
 size_t none=A.size(),far=0;u mxr=0;for(u i=0;i<g.N;i++)mxr=max(mxr,(u)max(way[i],0));
 fprintf(stderr,"no recipe %zu, number raised %zu, largest ordinal %u\n",none,odd,mxr);
 FILE*f=fopen("way.txt","w");for(u i=0;i<g.N;i++)fprintf(f,"%d %u %d\n",g.depth[i],way[i]<0?0:num[i],way[i]);fclose(f);
 {FILE*p=fopen("plans.bin","wb");for(u i=0;i<g.N;i++){u k=way[i]>=0&&P[i].size()<60?P[i].size():0;fwrite(&k,4,1,p);if(k)fwrite(P[i].data(),4,k,p);}fclose(p);}
 // how much the one-recipe way loses against the plan
 vector<int> mk(g.V,0);int e=0;map<int,array<double,3>> st;for(u i=0;i<g.N;i++)if(way[i]>=0&&num[i]<=100){e++;vector<u> q{i};mk[i]=e;for(size_t h=0;h<q.size();h++){int k=pcs(g.first[q[h]]+way[q[h]],o);for(int j=0;j<k;j++)if(g.depth[o[j]]&&mk[o[j]]!=e){mk[o[j]]=e;q.push_back(o[j]);}}auto&s=st[num[i]/10];s[0]++;s[1]+=num[i];s[2]+=q.size();}
 for(auto&s:st)printf("%d0s: n %.0f plan %.1f one-recipe %.1f\n",s.first,s.second[0],s.second[1]/s.second[0],s.second[2]/s.second[0]);
}
