const J = require('./lib/launcher.js').default;
const run = (code, input="") => new Promise(res => {
  let out="", err=null, done=false;
  const fin=()=>{ if(!done){done=true; res({out,err});} };
  let fed=false; const feed=()=>{ if(fed) return ""; fed=true; return input; };
  try { J.run(code, feed, { stdio:{ write:s=>out+=s, finishCallback:()=>fin(), promiseError:m=>{err=String(m);fin();} } }); }
  catch(e){ err=String(e.message||e); fin(); }
  setTimeout(fin, 4000);
});
const T = [];
const t=(n,c,exp,i="")=>T.push([n,c,exp,i]);

t("bank account: encapsulation + ctor + methods", `#include <iostream>
#include <string>
using namespace std;
class Account {
  private:
    string owner;
    double balance;
  public:
    Account(string o, double b) : owner(o), balance(b) { }
    void deposit(double amt) { balance = balance + amt; }
    bool withdraw(double amt) {
      if (amt > balance) { return false; }
      balance = balance - amt;
      return true;
    }
    double getBalance() const { return balance; }
    string getOwner() const { return owner; }
};
int main() {
  Account a("Ada", 100.0);
  a.deposit(50.5);
  if (!a.withdraw(500.0)) { cout << "declined "; }
  a.withdraw(0.5);
  cout << a.getOwner() << " " << a.getBalance() << endl;
  return 0;
}`, "declined Ada 150");

t("shapes: inheritance + override + array of base", `#include <iostream>
using namespace std;
class Shape {
  protected:
    int w;
    int h;
  public:
    void setDims(int a, int b) { w = a; h = b; }
    int area() { return 0; }
};
class Rect : public Shape {
  public:
    int area() { return w * h; }
};
class Tri : public Shape {
  public:
    int area() { return (w * h) / 2; }
};
int main() {
  Rect r; Tri t;
  r.setDims(4, 5);
  t.setDims(4, 5);
  cout << r.area() << " " << t.area() << endl;
  return 0;
}`, "20 10");

t("linked list with new/delete and ->", `#include <iostream>
using namespace std;
struct Node {
  int value;
  Node* next;
};
int main() {
  Node* head = new Node;
  head->value = 1;
  head->next = new Node;
  head->next->value = 2;
  head->next->next = new Node;
  head->next->next->value = 3;
  head->next->next->next = NULL;

  int sum = 0;
  Node* cur = head;
  while (cur != NULL) {
    sum = sum + cur->value;
    cur = cur->next;
  }
  cout << sum << endl;
  return 0;
}`, "6");

t("student records: class + vector + sort-ish logic", `#include <iostream>
#include <vector>
#include <string>
using namespace std;
class Student {
  private:
    string name;
    int score;
  public:
    Student(string n, int s) : name(n), score(s) { }
    int getScore() const { return score; }
    string getName() const { return name; }
};
int main() {
  vector<Student> v;
  v.push_back(Student("Ada", 88));
  v.push_back(Student("Bola", 95));
  v.push_back(Student("Chi", 72));

  int best = 0;
  for (int i = 1; i < v.size(); i++) {
    if (v[i].getScore() > v[best].getScore()) { best = i; }
  }
  cout << v[best].getName() << " " << v[best].getScore() << endl;
  return 0;
}`, "Bola 95");

t("counter with this + chained state", `#include <iostream>
using namespace std;
class Counter {
  private:
    int count;
  public:
    Counter() : count(0) { }
    void add(int count) { this->count = this->count + count; }
    int get() const { return count; }
};
int main() {
  Counter c;
  c.add(5); c.add(10); c.add(-3);
  cout << c.get() << endl;
  return 0;
}`, "12");

t("matrix class: 2D data + nested loops", `#include <iostream>
using namespace std;
class Matrix {
  private:
    int m[3][3];
  public:
    void fill() {
      for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 3; j++) { m[i][j] = i * 3 + j; }
      }
    }
    int trace() {
      int t = 0;
      for (int i = 0; i < 3; i++) { t = t + m[i][i]; }
      return t;
    }
};
int main() {
  Matrix mat;
  mat.fill();
  cout << mat.trace() << endl;
  return 0;
}`, "12");

t("inheritance 3 levels + ctor init lists", `#include <iostream>
using namespace std;
class Base { public: int a; Base() : a(1) { } int getA() { return a; } };
class Mid : public Base { public: int b; Mid() : b(2) { } int getB() { return b; } };
class Leaf : public Mid { public: int c; Leaf() : c(3) { } int total() { return getA() + getB() + c; } };
int main() { Leaf l; cout << l.total() << endl; return 0; }`, "6");

t("dynamic array of objects", `#include <iostream>
using namespace std;
class P { public: int v; void set(int x){ v = x; } int get(){ return v; } };
int main() {
  P* arr = new P[4];
  for (int i = 0; i < 4; i++) { arr[i].set(i * i); }
  int s = 0;
  for (int i = 0; i < 4; i++) { s = s + arr[i].get(); }
  delete[] arr;
  cout << s << endl;
  return 0;
}`, "14");

t("cin driven class program", `#include <iostream>
#include <string>
using namespace std;
class Greeter {
  private:
    string who;
  public:
    Greeter(string w) : who(w) { }
    void greet() { cout << "Hello, " << who << "!" << endl; }
};
int main() {
  string n;
  cin >> n;
  Greeter g(n);
  g.greet();
  return 0;
}`, "Hello, Ada!", "Ada\n");

t("overloaded methods inside a class", `#include <iostream>
using namespace std;
class Calc {
  public:
    int add(int a, int b) { return a + b; }
    double add(double a, double b) { return a + b; }
};
int main() {
  Calc c;
  cout << c.add(2, 3) << " " << c.add(1.5, 2.25) << endl;
  return 0;
}`, "5 3.75");

(async () => {
  let pass=0, fail=0;
  for (const [n,c,exp,i] of T) {
    const {out,err} = await run(c, i);
    let got = out.trim();
    if (i && got.startsWith(i.trim())) got = got.slice(i.trim().length).trim();
    if (err==null && got===exp) { pass++; console.log(`  PASS  ${n}`); }
    else { fail++; console.log(`  FAIL  ${n} -> ${err ? err.split("\n")[0].slice(0,70) : `got ${JSON.stringify(got)} want ${JSON.stringify(exp)}`}`); }
  }
  console.log(`\n  ${pass} pass / ${fail} fail`);
})();
