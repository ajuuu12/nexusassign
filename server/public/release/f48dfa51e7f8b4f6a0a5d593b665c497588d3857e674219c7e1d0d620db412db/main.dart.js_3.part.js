((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var J,A,C,E,F,B={aI5:function aI5(d){this.a=d},
aYE(){var x,w=$.b7S(),v=J.xC(16,y.w)
for(x=0;x<16;++x)v[x]="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"[w.t3(57)]
return C.c.rX(v)},
aUl(d,e){var x=null
return A.we(x,x,!1,x,new B.aUq(e),d,x,!0,y.v)},
Ek:function Ek(d,e){this.c=d
this.a=e},
alI:function alI(d){this.a=d},
alJ:function alJ(){},
or:function or(d,e,f){this.c=d
this.d=e
this.a=f},
Jc:function Jc(){var _=this
_.e=_.d=!1
_.c=_.a=null},
aDg:function aDg(d){this.a=d},
aDh:function aDh(d){this.a=d},
aUq:function aUq(d){this.a=d},
aUn:function aUn(){},
aUo:function aUo(d){this.a=d},
aUm:function aUm(){},
aUp:function aUp(d){this.a=d},
Dz:function Dz(d,e,f){this.c=d
this.d=e
this.a=f},
aiw:function aiw(d){this.a=d},
aix:function aix(d){this.a=d},
aiy:function aiy(d,e,f){this.a=d
this.b=e
this.c=f},
aiv:function aiv(d,e,f){this.a=d
this.b=e
this.c=f},
ait:function ait(d,e){this.a=d
this.b=e},
aiu:function aiu(d,e){this.a=d
this.b=e},
bnK(d,e){var x=b.G,w=x.URL.createObjectURL(new x.Blob(A.b([e],y.x),{type:"text/csv;charset=utf-8"}))
A.aTY(w,d)
A.cv(D.SJ,new B.aUc(w))},
aUc:function aUc(d){this.a=d},
vf:function vf(d,e,f,g,h,i){var _=this
_.c=d
_.d=e
_.e=f
_.f=g
_.r=h
_.a=i},
zi:function zi(d,e){this.c=d
this.a=e},
azf:function azf(d){this.a=d},
tF:function tF(d,e){this.c=d
this.a=e},
qg:function qg(d,e,f){this.c=d
this.d=e
this.a=f},
Bl(d){var x
switch(d){case 1:x="First Year"
break
case 2:x="Second Year"
break
case 3:x="Third Year"
break
default:x=""
break}return x},
Po(d){var x
switch(d){case 1:x=C.lH
break
case 2:x=C.h8
break
default:x=C.pq
break}return x}},D,K,G,H,I
J=c[1]
A=c[0]
C=c[2]
E=c[22]
F=c[25]
B=a.updateHolder(c[8],B)
D=c[28]
K=c[32]
G=c[17]
H=c[42]
I=c[31]
B.aI5.prototype={
agl(){var x=self.crypto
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
for(t=d-1,s=(d&t)===0;;){crypto.getRandomValues(J.ky(C.bj.gdI(w),v,x))
r=w.getUint32(0,!1)
if(s)return(r&t)>>>0
q=r%d
if(r-q+d<u)return q}}}
B.Ek.prototype={
E(d){var x="Password",w=null,v=this.c,u=y.u
return new A.nz(x,"Use the generated password or enter your own (8\u2013100 characters).",A.aJ(A.b([A.aR(w,w,w,new A.tD(A.ayA(!1,w,!1,w,!0,C.Y,w,A.aZ_(),v,w,w,w,w,w,2,C.uV,C.a0,!0,w,!1,w,!1,w,C.dW,w,w,w,w,w,w,w,w,1,w,w,!1,"\u2022",w,w,w,w,w,!1,w,w,!1,w,!0,w,C.fF,w,w,w,w,w,w,w,w,w,w,w,w,!0,C.aP,w,C.j6,w,w,w,w),w),!1,w,w,w,!1,w,!1,w,w,w,w,w,w,w,w,w,w,x,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,w,C.q,w),A.e6(C.aB,A.b([F.v6(D.UR,D.all,new B.alI(this),A.qy(w,w,w,w,w,w,w,w,w,w,w,w,D.u2,w,w,w,w,w,w,w)),new A.om(v,new B.alJ(),w,w,y.D)],u),C.aM,0,4)],u),C.T,C.l,C.o,0,C.p),w)}}
B.or.prototype={
aj(){return new B.Jc()}}
B.Jc.prototype={
aZ(d){var x=this
x.bv(d)
if(d.c!==x.a.c)x.d=x.e=!1},
EO(){var x=0,w=A.I(y.v),v,u=2,t=[],s=this,r,q,p
var $async$EO=A.D(function(d,e){if(d===1){t.push(e)
x=u}for(;;)switch(x){case 0:q=s.a.c
u=4
x=7
return A.w(A.rQ(new A.n8(q)),$async$EO)
case 7:if(s.c==null||s.a.c!==q){x=1
break}s.U(new B.aDg(s))
u=2
x=6
break
case 4:u=3
p=t.pop()
if(s.c==null||s.a.c!==q){x=1
break}s.U(new B.aDh(s))
x=6
break
case 3:x=2
break
case 6:case 1:return A.G(v,w)
case 2:return A.F(t.at(-1),w)}})
return A.H($async$EO,w)},
E(d){var x,w=this,v=null,u=A.qy(v,v,v,v,v,v,v,v,v,v,v,v,D.u2,v,v,v,v,v,v,v),t=w.d,s=A.kN(t?D.uB:D.UC,v,v,17)
t=t?0:1
x=y.u
t=A.b([A.aqB(A.a4(w.a.d?"Copy all details":"Copy password",v,v,v,v,v,v,v,v),t)],x)
if(w.d)t.push(D.akQ)
t=A.aR(v,v,v,A.iM(C.aN,t,C.Y,C.bR,v),!1,v,v,v,!1,v,!1,v,v,v,v,v,v,v,v,v,v,v,!0,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,v,C.q,v)
u=A.b([F.v6(s,t,w.a.c.length===0?v:w.gaBE(),u)],x)
if(w.e)u.push(D.akR)
return A.aJ(u,C.T,C.l,C.ay,0,C.p)}}
B.Dz.prototype={
E(d){return new F.cN(new B.aiw(this),C.q5,new B.aix(this),null,y.C)}}
B.vf.prototype={
E(d){var x=this,w=null,v=x.f,u=v.a,t=y.u
return A.ex(!1,C.P,!0,A.fq(12),A.iz(!1,w,!0,new A.aA(D.TO,A.c4(A.b([A.cp(A.aJ(A.b([A.a4(x.c,w,w,w,w,A.h1(w,w,u,w,w,w,w,w,w,w,w,32,w,w,C.b0,w,1.15,!0,w,w,w,w,w,w,w,w),w,w,w),I.q2,A.a4(x.d,w,w,w,w,C.qm,w,w,w)],t),C.T,C.fX,C.o,0,C.p),1),A.kN(x.e,u,w,26)],t),C.L,C.l,C.o,0,w),w),w,!0,w,w,w,w,w,w,w,w,w,w,x.r,w,w,w,w,w,w,w),C.bJ,v.b,0,w,w,w,w,w,C.cd)}}
B.zi.prototype={
E(d){return new A.aA(K.tT,A.nA(new B.azf(this)),null)}}
B.tF.prototype={
E(d){var x=this.c
return new E.fN(B.Bl(x),C.er,B.Po(x),null)}}
B.qg.prototype={
E(d){var x=null,w=A.a7(d,C.b2,y.A).w.a.a<1024?1/0:280,v=this.c
return A.cJ(A.aR(x,x,x,new A.tD(A.ayA(x,C.eh,!1,x,!0,C.Y,x,A.aZ_(),x,x,x,x,x,x,2,A.TO(x,x,x,x,x,x,x,x,!0,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,v,x,x,x,x,x,x,x,x,x,!0,!0,!1,x,D.UX,x,x,x,x,x,x,x,x,x,x,x,x),C.a0,!0,x,!0,x,!1,x,C.dW,x,x,x,x,x,x,x,x,1,x,x,!1,"\u2022",x,this.d,x,x,x,!1,x,x,!1,x,!0,x,C.fF,x,x,x,x,x,x,x,x,x,x,x,x,!0,C.aP,x,C.j6,x,x,x,x),x),!1,x,x,x,!1,x,!1,x,x,x,x,x,x,x,x,x,x,v,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,C.q,x),x,w)}}
var z=a.updateTypes(["or(M,bv,e?)","Z<~>()","bT(M,K<W<h,@>>,Z<~>())"])
B.alI.prototype={
$0(){var x=B.aYE()
this.a.c.sdC(x)
return x},
$S:0}
B.alJ.prototype={
$3(d,e,f){return new B.or(e.a,!1,null)},
$S:z+0}
B.aDg.prototype={
$0(){var x=this.a
x.d=!0
x.e=!1},
$S:0}
B.aDh.prototype={
$0(){var x=this.a
x.d=!1
x.e=!0},
$S:0}
B.aUq.prototype={
$1(d){var x,w,v,u,t=null,s="password",r=this.a,q=y.u,p=A.b([A.a4(r.length===1?"Save this password before closing. Share it privately with the account holder.":"Save these passwords before closing. Each student should receive only their own details.",t,t,t,t,t,t,t,t)],q)
for(x=r.length,w=0;w<r.length;r.length===x||(0,A.u)(r),++w){v=r[w]
u=new A.aD(8,8)
C.c.R(p,A.b([D.SD,G.avh(v.h(0,"name"),C.c4),G.avh(v.h(0,"email"),t),C.ds,A.dk(t,new A.hL(C.dX,8,0,C.d6,A.b([G.avh(v.h(0,s),D.ai1),new B.or(v.h(0,s),!1,t)],q),t),C.x,t,t,new A.cE(C.jG,t,t,new A.cc(u,u,u,u),t,t,C.al),t,t,t,C.Tz,t,t,t)],q))}p=A.cJ(A.aJ(p,C.M,C.l,C.o,0,C.p),t,460)
q=A.b([new B.or(new A.al(r,new B.aUn(),A.a5(r).i("al<1,h>")).bX(0,"\n"),!0,t)],q)
if(r.length>1)q.push(A.eo(D.akU,new B.aUo(r),t))
q.push(A.ph(C.LZ,new B.aUp(d),t))
return A.aVa(q,p,C.i4,!0,D.alw)},
$S:125}
B.aUn.prototype={
$1(d){return A.f(d.h(0,"name"))+"\t"+A.f(d.h(0,"email"))+"\t"+A.f(d.h(0,"password"))},
$S:247}
B.aUo.prototype={
$0(){var x=this.a
return B.bnK("sign-in details.csv","Name,Email,Password\n"+new A.al(x,new B.aUm(),A.a5(x).i("al<1,h>")).bX(0,"\n"))},
$S:0}
B.aUm.prototype={
$1(d){var x=A.f(d.h(0,"name"))
return'"'+A.hu(x,'"','""')+'",'+A.f(d.h(0,"email"))+","+A.f(d.h(0,"password"))},
$S:247}
B.aUp.prototype={
$0(){A.ec(this.a,!1).io(null)
return null},
$S:0}
B.aiw.prototype={
$0(){var x=0,w=A.I(y.E),v,u=this,t
var $async$$0=A.D(function(d,e){if(d===1)return A.F(e,w)
for(;;)switch(x){case 0:t=A
x=3
return A.w($.bK().ec(A.ed("GET",A.dy().P("/api"+("/"+u.a.c+"/enrollments")))),$async$$0)
case 3:v=t.ct(e,!0,y.y)
x=1
break
case 1:return A.G(v,w)}})
return A.H($async$$0,w)},
$S:54}
B.aix.prototype={
$3(d,e,f){var x,w,v,u=null,t=new B.aiy(this.a,d,f),s=J.b6(e),r=s.gI(e),q=F.v6(D.UW,D.alj,f,u)
if(s.gaf(e))s=D.a8P
else{x=y.u
w=A.b([D.al9,C.d3],x)
for(s=s.ga9(e);s.q();){v=s.gO()
w.push(new A.aA(D.Th,A.aJ(A.b([new A.l1(v.h(0,"name"),v.h(0,"email"),u),D.Ln,A.a4("Roll: "+A.f(v.h(0,"rollNo"))+" \xb7 Class: "+A.f(v.h(0,"className")),u,u,u,u,C.ak,u,u,u),C.d4,new A.hL(C.aB,8,8,C.aM,A.b([G.jO(D.UO,D.M1,new B.ait(t,v)),A.k5(D.M4,new B.aiu(t,v),u)],x),u),I.nK],x),C.T,C.l,C.o,0,C.p),u))}s=A.aJ(w,C.M,C.l,C.o,0,C.p)}return new F.bT("Enrollment requests ("+r+")",q,s,C.ao,u)},
$S:z+2}
B.aiy.prototype={
a9f(d,e){var x=0,w=A.I(y.v),v=this,u,t,s,r
var $async$$2=A.D(function(f,g){if(f===1)return A.F(g,w)
for(;;)switch(x){case 0:u=e?"Approve "+A.f(d.h(0,"name"))+"?":"Decline "+A.f(d.h(0,"name"))+"?"
t=e?"Verify the student\u2019s identity, roll number, email and class against college records. Approving grants access to the class. Email ownership has not been independently verified.":"This request will be declined and the account will remain inactive."
s=e?"Approve":"Decline"
r=v.a
x=4
return A.w(G.w8(v.b,s,new B.aiv(r,d,e),t,u),$async$$2)
case 4:x=g?2:3
break
case 2:x=5
return A.w(v.c.$0(),$async$$2)
case 5:x=6
return A.w(r.d.$0(),$async$$2)
case 6:case 3:return A.G(null,w)}})
return A.H($async$$2,w)},
$2(d,e){return this.a9f(d,e)},
$S:660}
B.aiv.prototype={
$0(){var x=0,w=A.I(y.v),v=this,u,t,s,r
var $async$$0=A.D(function(d,e){if(d===1)return A.F(e,w)
for(;;)switch(x){case 0:u=$.bK()
t=A.f(v.b.h(0,"id"))
s=v.c?"approve":"reject"
r=y.w
x=2
return A.w(u.ex("POST","/"+v.a.c+"/enrollments/"+t,A.am(["decision",s],r,r)),$async$$0)
case 2:return A.G(null,w)}})
return A.H($async$$0,w)},
$S:3}
B.ait.prototype={
$0(){return this.a.$2(this.b,!0)},
$S:0}
B.aiu.prototype={
$0(){return this.a.$2(this.b,!1)},
$S:0}
B.aUc.prototype={
$0(){return b.G.URL.revokeObjectURL(this.a)},
$S:0}
B.azf.prototype={
$2(d,e){var x,w,v,u,t,s,r,q=this.a.c,p=q.length,o=p===3?218:155,n=e.b
if(!(n>=(o+16)*p-16))p=(p&1)===0&&n>=326?2:1
n=y.u
x=A.b([],n)
for(w=p===1,v=0;v<q.length;v+=p){u=A.b([],n)
if(v>0)u.push(C.d3)
if(w)u.push(q[v])
else{t=A.b([],n)
for(s=0;s<p;++s){r=A.b([],n)
if(s>0)r.push(C.q_)
r.push(new A.fb(1,C.bv,q[v+s],null))
C.c.R(t,r)}u.push(new A.TQ(A.c4(t,C.M,C.l,C.o,0,null),null))}C.c.R(x,u)}return A.aJ(x,C.M,C.l,C.o,0,C.p)},
$S:248};(function installTearOffs(){var x=a._instance_0u
x(B.Jc.prototype,"gaBE","EO",1)})();(function inheritance(){var x=a.inherit,w=a.inheritMany
x(B.aI5,A.J)
w(A.X,[B.Ek,B.Dz,B.vf,B.zi,B.tF,B.qg])
w(A.fr,[B.alI,B.aDg,B.aDh,B.aUo,B.aUp,B.aiw,B.aiv,B.ait,B.aiu,B.aUc])
w(A.eg,[B.alJ,B.aUq,B.aUn,B.aUm,B.aix])
x(B.or,A.Q)
x(B.Jc,A.U)
w(A.hw,[B.aiy,B.azf])})()
A.fk(b.typeUniverse,JSON.parse('{"or":{"Q":[],"e":[]},"Ek":{"X":[],"e":[]},"Jc":{"U":["or"]},"Dz":{"X":[],"e":[]},"vf":{"X":[],"e":[]},"zi":{"X":[],"e":[]},"tF":{"X":[],"e":[]},"qg":{"X":[],"e":[]}}'))
var y={x:A.V("m<h>"),u:A.V("m<e>"),E:A.V("K<W<h,@>>"),C:A.V("cN<K<W<h,@>>>"),y:A.V("W<h,@>"),A:A.V("ey"),w:A.V("h"),D:A.V("om<bv>"),v:A.V("~")};(function constants(){D.n4=new E.c1("Class",3)
D.SD=new A.ng(28,null,null)
D.SJ=new A.be(1e7)
D.Th=new A.a9(0,0,0,15)
D.TO=new A.a9(20,18,16,18)
D.u2=new A.a9(6,0,6,0)
D.uB=new A.bQ(57686,"MaterialIcons",null,!1)
D.UC=new A.bQ(61311,"MaterialIcons",null,!1)
D.UO=new A.cQ(D.uB,null,null,null,null)
D.UR=new A.cQ(H.oB,18,null,null,null)
D.UW=new A.cQ(H.oB,null,null,null,null)
D.Uz=new A.bQ(58727,"MaterialIcons",null,!1)
D.UX=new A.cQ(D.Uz,19,C.b5,null,null)
D.uz=new A.bQ(57415,"MaterialIcons",null,!1)
D.eW=new A.cQ(D.uz,18,null,null,null)
D.rT=new E.c1("Name",4)
D.n3=new E.c1("Roll number",2)
D.rU=new E.c1("Subject",4)
D.rR=new E.c1("Assignments",2)
D.G5=new A.cX([1,"First Year",2,"Second Year",3,"Third Year"],A.V("cX<n,h>"))
D.a8P=new A.dH("No pending requests","New student sign-ups appear here for approval.",null,null)
D.Ln=new A.cq(null,5,null,null)
D.ai1=new A.p(!0,null,null,null,null,null,16,C.b0,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null)
D.akQ=new A.aL("Copied",null,null,null,null,null,null,null,null,null,null)
D.aiy=new A.p(!0,C.e6,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null)
D.akR=new A.aL("Select the text and copy it manually.",null,D.aiy,null,null,null,null,null,null,null,null)
D.akU=new A.aL("Download CSV",null,null,null,null,null,null,null,null,null,null)
D.M_=new A.aL("Add subject",null,null,null,null,null,null,null,null,null,null)
D.M1=new A.aL("Approve",null,null,null,null,null,null,null,null,null,null)
D.al9=new A.aL("Review each student\u2019s details before granting access.",null,C.ak,null,null,null,null,null,null,null,null)
D.alj=new A.aL("Refresh",null,null,null,null,null,null,null,null,null,null)
D.all=new A.aL("Generate",null,null,null,null,null,null,null,null,null,null)
D.M4=new A.aL("Decline",null,null,null,null,null,null,null,null,null,null)
D.alw=new A.aL("Sign-in details",null,C.m7,null,null,null,null,null,null,null,null)})();(function lazyInitializers(){var x=a.lazyFinal
x($,"bq1","b7S",()=>{var w=new B.aI5(A.bek(8))
w.agl()
return w})})()};
(a=>{a["KSM2ExTdCVYEmj6MQNSAsI2OOO8="]=a.current})($__dart_deferred_initializers__);