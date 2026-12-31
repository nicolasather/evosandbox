#pragma once
#include <bits/stdc++.h>
using namespace std; typedef unsigned u;
struct G{ vector<u> first,start,piece; u N,R,V; vector<int> depth; vector<u> order,mk; vector<vector<u>> uses; vector<char> ok;
 static vector<u> rd(const char*f){FILE*h=fopen(f,"rb");fseek(h,0,2);long n=ftell(h);rewind(h);vector<u>v(n/4);if(fread(v.data(),4,n/4,h)){};fclose(h);return v;}
 vector<u> prim;
 G(vector<u> pr){first=rd("first.bin");start=rd("start.bin");piece=rd("piece.bin");N=first.size()-1;R=start.size()-1;V=0;for(u p:piece)V=max(V,p+1);V=max(V,N);prim=pr;
  mk.resize(R);for(u i=0;i<N;i++)for(u r=first[i];r<first[i+1];r++)mk[r]=i;
  uses.resize(V);for(u r=0;r<R;r++){set<u>s(piece.begin()+start[r],piece.begin()+start[r+1]);for(u p:s)uses[p].push_back(r);}
  depth.assign(V,-1);vector<int> need(R);for(u r=0;r<R;r++){set<u>s(piece.begin()+start[r],piece.begin()+start[r+1]);need[r]=s.size();}
  deque<u>q;for(u p:prim){depth[p]=0;q.push_back(p);}
  ok.assign(R,0);
  while(q.size()){u i=q.front();q.pop_front();order.push_back(i);for(u r:uses[i])if(--need[r]==0){ok[r]=1;u m=mk[r];if(depth[m]<0){depth[m]=depth[i]+1;q.push_back(m);}}}
  // self-using recipes are no way in
  for(u r=0;r<R;r++)for(u k=start[r];k<start[r+1];k++)if(piece[k]==mk[r])ok[r]=0;
 }
};
