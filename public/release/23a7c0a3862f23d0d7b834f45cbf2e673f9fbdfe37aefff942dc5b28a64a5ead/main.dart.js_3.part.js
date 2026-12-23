((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var J,A,C,E,F,B={aI7:function aI7(d){this.a=d},
aYM(){var x,w=$.b8_(),v=J.xD(16,y.w)
for(x=0;x<16;++x)v[x]="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"[w.t3(57)]
return C.c.rX(v)},
aUA(d,e){var x=null
return A.we(x,x,!1,x,new B.aUF(e),d,x,!0,y.v)},
El:function El(d,e){this.c=d
this.a=e},
alL:function alL(d){this.a=d},
alM:function alM(){},
or:function or(d,e,f){this.c=d
this.d=e
this.a=f},
Jd:function Jd(){var _=this
_.e=_.d=!1
_.c=_.a=null},
aDi:function aDi(d){this.a=d},
aDj:function aDj(d){this.a=d},
aUF:function aUF(d){this.a=d},
aUC:function aUC(){},
aUD:function aUD(d){this.a=d},
aUB:function aUB(){},
aUE:function aUE(d){this.a=d},
DA:function DA(d,e,f){this.c=d
this.d=e
this.a=f},
aiz:function aiz(d){this.a=d},
aiA:function aiA(d){this.a=d},
aiB:function aiB(d,e,f,g){var _=this
_.a=d
_.b=e
_.c=f
_.d=g},
aiy:function aiy(d,e,f){this.a=d
this.b=e
this.c=f},
aiw:function aiw(d,e){this.a=d
this.b=e},
aix:function aix(d,e){this.a=d
this.b=e},
bnT(d,e){var x=b.G,w=x.URL.createObjectURL(new x.Blob(A.b([e],y.x),{type:"text/csv;charset=utf-8"}))
A.aUc(w,d)
A.cv(D.SL,new B.aUr(w))},
aUr:function aUr(d){this.a=d},
vf:function vf(d,e,f,g,h,i){var _=this
_.c=d
_.d=e
_.e=f
_.f=g
_.r=h
_.a=i},
zj:function zj(d,e){this.c=d
this.a=e},
azi:function azi(d){this.a=d},
tG:function tG(d,e){this.c=d
this.a=e},
qh:function qh(d,e,f){this.c=d
this.d=e
this.a=f},
Bn(d){var x
switch(d){case 1:x="First Year"
break
case 2:x="Second Year"
break
case 3:x="Third Year"
break
default:x=""
break}return x},
Pq(d){var x
switch(d){case 1:x=C.lI
break
case 2:x=C.h9
break
default:x=C.ps
break}return x}},D,H,G,I,K
J=c[1]
A=c[0]
C=c[2]
E=c[22]
F=c[25]
B=a.updateHolder(c[8],B)
D=c[29]
H=c[26]
G=c[17]
I=c[42]
K=c[32]
B.aI7.prototype={
agm(){var x=self.crypto
if(x!=null)if(x.getRandomValues!=null)return
throw A.j(A.bJ("No source of cryptographically secure random numbers available."))},
t3(d){var x,w,v,u,t,s,r,q
if(d<=0||d>4294967296)throw A.j(A.ff("max must be in range 0 < max \u2264 2^32, was "+d))
if(d>255)if(d>65535)x=d>16777215?4:3
else x=2
else x=1
w=this.a
w.$flags&2&&A.az(w,11)
w.setUint32(0,0,!1)
v=4-x
u=A.d8(Math.pow(256,x))
for(t=d-1,s=(d&t)===0;;){crypto.getRandomValues(J.kz(C.bj.gdI(w),v,x))
r=w.getUint32(0,!1)
if(s)return(r&t)>>>0
q=r%d
if(r-q+d<u)return q}}}
B.El.prototype={
E(d){var x="Password",w=null,v=this.c,u=y.u
return new A.nz(x,"Use the generated password or enter your own (8\u2013100 characters).",A.aJ(A.b([A.aQ(w,w,w,new A.tE(A.ayD(!1,w,!1,w,!0,C.Y,w,A.aZ7(),v,w,w,w,w,w,2,C.uX,C.a0,!0,w,!1,w,!1,w,C.dW,w,w,w,w,w,w,w,w,1,w,w,!1,"\u2022",w,w,w,w,w,!1,w,w,!1,w,!0,w,C.fG,w,w,w,w,w,w,w,w,w,w,w,w,!0,C.aP,w,C.j7,w,w,w,w),w),!1,w,w,w,!1,w,!1,w,w,w,w,w,w,w,w,w,w,x,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,C.q,w),A.e6(C.aB,A.b([F.v6(D.UT,D.alk,new B.alL(this),A.qz(w,w,w,w,w,w,w,w,w,w,w,w,D.u4,w,w,w,w,w,w,w)),new A.om(v,new B.alM(),w,w,y.D)],u),C.aM,0,4)],u),C.T,C.l,C.o,0,C.p),w)}}
B.or.prototype={
aj(){return new B.Jd()}}
B.Jd.prototype={
aZ(d){var x=this
x.bv(d)
if(d.c!==x.a.c)x.d=x.e=!1},
EO(){var x=0,w=A.I(y.v),v,u=2,t=[],s=this,r,q,p
var $async$EO=A.D(function(d,e){if(d===1){t.push(e)
x=u}for(;;)switch(x){case 0:q=s.a.c
u=4
x=7
return A.w(A.rR(new A.n8(q)),$async$EO)
case 7:if(s.c==null||s.a.c!==q){x=1
break}s.U(new B.aDi(s))
u=2
x=6
break
case 4:u=3
p=t.pop()
if(s.c==null||s.a.c!==q){x=1
break}s.U(new B.aDj(s))
x=6
break
case 3:x=2
break
case 6:case 1:return A.G(v,w)
case 2:return A.F(t.at(-1),w)}})
return A.H($async$EO,w)},
E(d){var x,w=this,v=null,u=A.qz(v,v,v,v,v,v,v,v,v,v,v,v,D.u4,v,v,v,v,v,v,v),t=w.d,s=A.kO(t?D.uD:D.UE,v,v,17)
t=t?0:1
x=y.u
t=A.b([A.aqE(A.a2(w.a.d?"Copy all details":"Copy password",v,v,v,v,v,v,v,v),t)],x)
if(w.d)t.push(D.akQ)
t=A.aQ(v,v,v,A.iM(C.aN,t,C.Y,C.bR,v),!1,v,v,v,!1,v,!1,v,v,v,v,v,v,v,v,v,v,v,!0,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,C.q,v)
u=A.b([F.v6(s,t,w.a.c.length===0?v:w.gaBF(),u)],x)
if(w.e)u.push(D.akR)
return A.aJ(u,C.T,C.l,C.ay,0,C.p)}}
B.DA.prototype={
E(d){return new F.cN(new B.aiz(this),C.q7,H.eP,new B.aiA(this),null,y.C)}}
B.vf.prototype={
E(d){var x=this,w=null,v=x.f,u=v.a,t=y.u
return A.ex(!1,C.P,!0,A.fq(12),A.iz(!1,w,!0,new A.aA(D.TP,A.c4(A.b([A.cp(A.aJ(A.b([A.a2(x.c,w,w,w,w,A.h2(w,w,u,w,w,w,w,w,w,w,w,32,w,w,C.b1,w,1.15,!0,w,w,w,w,w,w,w,w),w,w,w),K.q4,A.a2(x.d,w,w,w,w,C.qo,w,w,w)],t),C.T,C.fY,C.o,0,C.p),1),A.kO(x.e,u,w,26)],t),C.L,C.l,C.o,0,w),w),w,!0,w,w,w,w,w,w,w,w,w,w,x.r,w,w,w,w,w,w,w),C.bJ,v.b,0,w,w,w,w,w,C.cd)}}
B.zj.prototype={
E(d){return new A.aA(H.tV,A.nA(new B.azi(this)),null)}}
B.tG.prototype={
E(d){var x=this.c
return new E.fN(B.Bn(x),C.er,B.Pq(x),null)}}
B.qh.prototype={
E(d){var x=null,w=A.a6(d,C.b0,y.A).w.a.a<1024?1/0:280,v=this.c
return A.cC(A.aQ(x,x,x,new A.tE(A.ayD(x,C.eh,!1,x,!0,C.Y,x,A.aZ7(),x,x,x,x,x,x,2,A.TQ(x,x,x,x,x,x,x,x,!0,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,v,x,x,x,x,x,x,x,x,x,!0,!0,!1,x,D.UY,x,x,x,x,x,x,x,x,x,x,x,x),C.a0,!0,x,!0,x,!1,x,C.dW,x,x,x,x,x,x,x,x,1,x,x,!1,"\u2022",x,this.d,x,x,x,!1,x,x,!1,x,!0,x,C.fG,x,x,x,x,x,x,x,x,x,x,x,x,!0,C.aP,x,C.j7,x,x,x,x),x),!1,x,x,x,!1,x,!1,x,x,x,x,x,x,x,x,x,x,v,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,C.q,x),x,w)}}
var z=a.updateTypes(["or(M,bv,e?)","Z<~>()","bT(M,K<W<h,@>>,Z<~>())"])
B.alL.prototype={
$0(){var x=B.aYM()
this.a.c.sdC(x)
return x},
$S:0}
B.alM.prototype={
$3(d,e,f){return new B.or(e.a,!1,null)},
$S:z+0}
B.aDi.prototype={
$0(){var x=this.a
x.d=!0
x.e=!1},
$S:0}
B.aDj.prototype={
$0(){var x=this.a
x.d=!1
x.e=!0},
$S:0}
B.aUF.prototype={
$1(d){var x,w,v,u,t=null,s="password",r=this.a,q=y.u,p=A.b([A.a2(r.length===1?"Save this password before closing. Share it privately with the account holder.":"Save these passwords before closing. Each student should receive only their own details.",t,t,t,t,t,t,t,t)],q)
for(x=r.length,w=0;w<r.length;r.length===x||(0,A.u)(r),++w){v=r[w]
u=new A.aD(8,8)
C.c.R(p,A.b([D.SF,G.avk(v.h(0,"name"),C.c4),G.avk(v.h(0,"email"),t),C.ds,A.dk(t,new A.hM(C.dX,8,0,C.d6,A.b([G.avk(v.h(0,s),D.ai1),new B.or(v.h(0,s),!1,t)],q),t),C.x,t,t,new A.cF(C.jH,t,t,new A.cc(u,u,u,u),t,t,C.al),t,t,t,C.TA,t,t,t)],q))}p=A.cC(A.aJ(p,C.M,C.l,C.o,0,C.p),t,460)
q=A.b([new B.or(new A.al(r,new B.aUC(),A.a5(r).i("al<1,h>")).bX(0,"\n"),!0,t)],q)
if(r.length>1)q.push(A.eo(D.akU,new B.aUD(r),t))
q.push(A.ph(C.M0,new B.aUE(d),t))
return A.aVi(q,p,C.i5,!0,D.alt)},
$S:125}
B.aUC.prototype={
$1(d){return A.f(d.h(0,"name"))+"\t"+A.f(d.h(0,"email"))+"\t"+A.f(d.h(0,"password"))},
$S:247}
B.aUD.prototype={
$0(){var x=this.a
return B.bnT("sign-in details.csv","Name,Email,Password\n"+new A.al(x,new B.aUB(),A.a5(x).i("al<1,h>")).bX(0,"\n"))},
$S:0}
B.aUB.prototype={
$1(d){var x=A.f(d.h(0,"name"))
return'"'+A.hw(x,'"','""')+'",'+A.f(d.h(0,"email"))+","+A.f(d.h(0,"password"))},
$S:247}
B.aUE.prototype={
$0(){A.ed(this.a,!1).io(null)
return null},
$S:0}
B.aiz.prototype={
$0(){var x=0,w=A.I(y.E),v,u=this,t
var $async$$0=A.D(function(d,e){if(d===1)return A.F(e,w)
for(;;)switch(x){case 0:t=A
x=3
return A.w($.bK().ec(A.ee("GET",A.dz().P("/api"+("/"+u.a.c+"/enrollments")))),$async$$0)
case 3:v=t.ct(e,!0,y.y)
x=1
break
case 1:return A.G(v,w)}})
return A.H($async$$0,w)},
$S:54}
B.aiA.prototype={
$3(d,e,f){var x,w,v,u,t,s,r,q,p,o=null,n=this.a,m=n.c==="admin",l=m?"teacher":"student",k=new B.aiB(n,d,m,f)
n=m?"Teacher":"Student"
x=J.b7(e)
w=x.gI(e)
v=F.v6(D.oE,D.ali,f,o)
if(x.gaf(e))x=new A.dI("No pending requests","New "+l+" sign-ups appear here for approval.",o,o)
else{u=y.u
t=A.b([A.a2("Review each "+l+"\u2019s details before granting access.",o,o,o,o,C.ak,o,o,o),C.d4],u)
for(x=x.gaa(e);x.q();){s=x.gO()
r=s.h(0,"name")
q=s.h(0,"email")
if(m){p=s.h(0,"department")
p="Department: "+A.f(p==null?"Not set":p)}else p="Roll: "+A.f(s.h(0,"rollNo"))+" \xb7 Class: "+A.f(s.h(0,"className"))
t.push(new A.aA(D.Ti,A.aJ(A.b([new A.l2(r,q,o),D.Lp,A.a2(p,o,o,o,o,C.ak,o,o,o),C.cF,new A.hM(C.aB,8,8,C.aM,A.b([G.jQ(D.UQ,D.M3,new B.aiw(k,s)),A.k6(D.M6,new B.aix(k,s),o)],u),o),K.nL],u),C.T,C.l,C.o,0,C.p),o))}x=A.aJ(t,C.M,C.l,C.o,0,C.p)}return new F.bT(n+" approval requests ("+w+")",v,x,C.ao,o)},
$S:z+2}
B.aiB.prototype={
a9g(d,e){var x=0,w=A.I(y.v),v=this,u,t,s,r
var $async$$2=A.D(function(f,g){if(f===1)return A.F(g,w)
for(;;)switch(x){case 0:r=e?"Approve "+A.f(d.h(0,"name"))+"?":"Decline "+A.f(d.h(0,"name"))+"?"
if(e)u=v.c?"Verify the teacher\u2019s identity, email and employment against college records. Approval grants teacher access. Email ownership has not been independently verified.":"Verify the student\u2019s identity, roll number, email and class against college records. Approving grants access to the class. Email ownership has not been independently verified."
else u="This request will be declined and the account will remain inactive."
t=e?"Approve":"Decline"
s=v.a
x=4
return A.w(G.w8(v.b,t,new B.aiy(s,d,e),u,r),$async$$2)
case 4:x=g?2:3
break
case 2:x=5
return A.w(v.d.$0(),$async$$2)
case 5:x=6
return A.w(s.d.$0(),$async$$2)
case 6:case 3:return A.G(null,w)}})
return A.H($async$$2,w)},
$2(d,e){return this.a9g(d,e)},
$S:660}
B.aiy.prototype={
$0(){var x=0,w=A.I(y.v),v=this,u,t,s,r
var $async$$0=A.D(function(d,e){if(d===1)return A.F(e,w)
for(;;)switch(x){case 0:u=$.bK()
t=A.f(v.b.h(0,"id"))
s=v.c?"approve":"reject"
r=y.w
x=2
return A.w(u.ex("POST","/"+v.a.c+"/enrollments/"+t,A.an(["decision",s],r,r)),$async$$0)
case 2:return A.G(null,w)}})
return A.H($async$$0,w)},
$S:2}
B.aiw.prototype={
$0(){return this.a.$2(this.b,!0)},
$S:0}
B.aix.prototype={
$0(){return this.a.$2(this.b,!1)},
$S:0}
B.aUr.prototype={
$0(){return b.G.URL.revokeObjectURL(this.a)},
$S:0}
B.azi.prototype={
$2(d,e){var x,w,v,u,t,s,r,q=this.a.c,p=q.length,o=p===3?218:155,n=e.b
if(!(n>=(o+16)*p-16))p=(p&1)===0&&n>=326?2:1
n=y.u
x=A.b([],n)
for(w=p===1,v=0;v<q.length;v+=p){u=A.b([],n)
if(v>0)u.push(C.d4)
if(w)u.push(q[v])
else{t=A.b([],n)
for(s=0;s<p;++s){r=A.b([],n)
if(s>0)r.push(C.q1)
r.push(new A.fb(1,C.bv,q[v+s],null))
C.c.R(t,r)}u.push(new A.TS(A.c4(t,C.M,C.l,C.o,0,null),null))}C.c.R(x,u)}return A.aJ(x,C.M,C.l,C.o,0,C.p)},
$S:248};(function installTearOffs(){var x=a._instance_0u
x(B.Jd.prototype,"gaBF","EO",1)})();(function inheritance(){var x=a.inherit,w=a.inheritMany
x(B.aI7,A.J)
w(A.X,[B.El,B.DA,B.vf,B.zj,B.tG,B.qh])
w(A.fr,[B.alL,B.aDi,B.aDj,B.aUD,B.aUE,B.aiz,B.aiy,B.aiw,B.aix,B.aUr])
w(A.e8,[B.alM,B.aUF,B.aUC,B.aUB,B.aiA])
x(B.or,A.Q)
x(B.Jd,A.U)
w(A.hx,[B.aiB,B.azi])})()
A.fk(b.typeUniverse,JSON.parse('{"or":{"Q":[],"e":[]},"El":{"X":[],"e":[]},"Jd":{"U":["or"]},"DA":{"X":[],"e":[]},"vf":{"X":[],"e":[]},"zj":{"X":[],"e":[]},"tG":{"X":[],"e":[]},"qh":{"X":[],"e":[]}}'))
var y={x:A.V("m<h>"),u:A.V("m<e>"),E:A.V("K<W<h,@>>"),C:A.V("cN<K<W<h,@>>>"),y:A.V("W<h,@>"),A:A.V("ey"),w:A.V("h"),D:A.V("om<bv>"),v:A.V("~")};(function constants(){D.n5=new E.c1("Class",3)
D.SF=new A.ng(28,null,null)
D.SL=new A.be(1e7)
D.Ti=new A.a9(0,0,0,15)
D.TP=new A.a9(20,18,16,18)
D.u4=new A.a9(6,0,6,0)
D.uD=new A.bO(57686,"MaterialIcons",null,!1)
D.UE=new A.bO(61311,"MaterialIcons",null,!1)
D.UQ=new A.cQ(D.uD,null,null,null,null)
D.UT=new A.cQ(I.oC,18,null,null,null)
D.oE=new A.cQ(I.oC,null,null,null,null)
D.UA=new A.bO(58727,"MaterialIcons",null,!1)
D.UY=new A.cQ(D.UA,19,C.b5,null,null)
D.uB=new A.bO(57415,"MaterialIcons",null,!1)
D.eX=new A.cQ(D.uB,18,null,null,null)
D.rV=new E.c1("Name",4)
D.n4=new E.c1("Roll number",2)
D.rW=new E.c1("Subject",4)
D.rT=new E.c1("Assignments",2)
D.G7=new A.cX([1,"First Year",2,"Second Year",3,"Third Year"],A.V("cX<n,h>"))
D.Lp=new A.cq(null,5,null,null)
D.ai1=new A.p(!0,null,null,null,null,null,16,C.b1,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null)
D.akQ=new A.aS("Copied",null,null,null,null,null,null,null,null,null,null)
D.aiy=new A.p(!0,C.e6,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null)
D.akR=new A.aS("Select the text and copy it manually.",null,D.aiy,null,null,null,null,null,null,null,null)
D.akU=new A.aS("Download CSV",null,null,null,null,null,null,null,null,null,null)
D.M1=new A.aS("Add subject",null,null,null,null,null,null,null,null,null,null)
D.M3=new A.aS("Approve",null,null,null,null,null,null,null,null,null,null)
D.ali=new A.aS("Refresh",null,null,null,null,null,null,null,null,null,null)
D.alk=new A.aS("Generate",null,null,null,null,null,null,null,null,null,null)
D.M6=new A.aS("Decline",null,null,null,null,null,null,null,null,null,null)
D.alt=new A.aS("Sign-in details",null,C.m8,null,null,null,null,null,null,null,null)})();(function lazyInitializers(){var x=a.lazyFinal
x($,"bq9","b8_",()=>{var w=new B.aI7(A.bes(8))
w.agm()
return w})})()};
(a=>{a["IkVzc90iLH7MFxOSJmgK93RAWzw="]=a.current})($__dart_deferred_initializers__);