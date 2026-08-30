const J = require('./lib/launcher.js').default;
const t=(n,c,i="")=>{let o="";try{J.run(c,()=>i,{stdio:{write:s=>o+=s}});
  // Empty output means the program never reached its cout: the interpreter
  // reports some failures without throwing, so silence is a failure here.
  if(!o.trim()) { console.log(`  FAIL  ${n}  ->  (no output)`); return; }
  console.log(`  PASS  ${n}  ->  ${JSON.stringify(o.trim().slice(0,50))}`);}
  catch(e){console.log(`  FAIL  ${n}  ->  ${String(e.message||e).split("\n").slice(0,2).join(" | ").slice(0,95)}`);}};

t('two objects independent', `#include <iostream>
using namespace std;
class C { public: int n; void set(int x){ n=x; } int get(){ return n; } };
int main(){ C a,b; a.set(1); b.set(9); cout<<a.get()<<b.get()<<endl; return 0; }`);

t('method calls method', `#include <iostream>
using namespace std;
class C { public: int n;
  void inc(){ n=n+1; }
  void twice(){ inc(); inc(); }
  int get(){ return n; } };
int main(){ C c; c.n=0; c.twice(); cout<<c.get()<<endl; return 0; }`);

t('method with params + return', `#include <iostream>
using namespace std;
class Rect { public: int w,h;
  void set(int a,int b){ w=a; h=b; }
  int area(){ return w*h; } };
int main(){ Rect r; r.set(3,4); cout<<r.area()<<endl; return 0; }`);

t('param shadows member', `#include <iostream>
using namespace std;
class C { public: int n;
  void set(int n2){ n=n2; }
  int get(){ return n; } };
int main(){ C c; c.set(5); cout<<c.get()<<endl; return 0; }`);

t('class holding a string', `#include <iostream>
#include <string>
using namespace std;
class P { public: string name;
  void set(string s){ name=s; }
  string get(){ return name; } };
int main(){ P p; p.set("Ada"); cout<<p.get()<<endl; return 0; }`);

t('class in a vector', `#include <iostream>
#include <vector>
using namespace std;
class C { public: int n; };
int main(){ vector<C> v; C a; a.n=7; v.push_back(a);
 cout<<v[0].n<<endl; return 0; }`);

t('array of class objects', `#include <iostream>
using namespace std;
class C { public: int n; void set(int x){ n=x; } };
int main(){ C arr[3]; for(int i=0;i<3;i++) arr[i].set(i*2);
 cout<<arr[0].n<<arr[1].n<<arr[2].n<<endl; return 0; }`);

t('struct with method (C++ legal)', `#include <iostream>
using namespace std;
struct S { int n; void inc(){ n=n+1; } };
int main(){ S s; s.n=1; s.inc(); cout<<s.n<<endl; return 0; }`);

t('new with class type', `#include <iostream>
using namespace std;
class C { public: int n; };
int main(){ C* p = new C; p[0].n = 5; cout<<p[0].n<<endl; delete p; return 0; }`);

t('bool + comparison method', `#include <iostream>
using namespace std;
class C { public: int n; bool big(){ return n > 10; } };
int main(){ C c; c.n=20; if(c.big()) cout<<"big"<<endl; return 0; }`);
