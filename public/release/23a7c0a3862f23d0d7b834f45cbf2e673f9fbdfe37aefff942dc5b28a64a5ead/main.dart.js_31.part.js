((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var J,A,B,F,O,H,E,I,P,G,Q,L,K,C={
aUI(d){var x
switch(d.h(0,"state")){case"graded":x=K.K6
break
case"submitted":x=D.abC
break
case"missed":x=D.abW
break
case"overdue":x=J.c(J.c8(d.h(0,"now"),"timing"),"grace")?"In grace period":"Overdue"
x=new A.a8(x,J.c(J.c8(d.h(0,"now"),"timing"),"grace")?B.bk:B.cK)
break
default:x=B.f.cZ(A.cV(d.h(0,"dueAt")).dE().h8(new A.bN(Date.now(),0,!1)).a,36e8)<24?D.abD:D.abr
break}return x},
bgY(){return new C.uX(null)},
bdW(){return new C.tS(null)},
bgX(d){return new C.qs(d,null)},
uX:function uX(d){this.a=d},
axS:function axS(){},
axT:function axT(){},
axN:function axN(){},
axO:function axO(d){this.a=d},
axU:function axU(d){this.a=d},
axR:function axR(d,e){this.a=d
this.b=e},
axP:function axP(){},
axQ:function axQ(d){this.a=d},
tS:function tS(d){this.a=d},
an4:function an4(){},
an5:function an5(){},
an0:function an0(){},
an1:function an1(){},
an2:function an2(){},
an3:function an3(d,e){this.a=d
this.b=e},
qs:function qs(d,e){this.c=d
this.a=e},
a9c:function a9c(d,e){var _=this
_.d=d
_.e=e
_.f=!1
_.r=$
_.c=_.a=_.w=null},
aNV:function aNV(d){this.a=d},
aNO:function aNO(d,e,f,g){var _=this
_.a=d
_.b=e
_.c=f
_.d=g},
aNN:function aNN(d,e){this.a=d
this.b=e},
aNM:function aNM(d,e){this.a=d
this.b=e},
aNP:function aNP(d,e,f){this.a=d
this.b=e
this.c=f},
aNT:function aNT(d){this.a=d},
aNU:function aNU(d){this.a=d},
aNR:function aNR(d,e,f){this.a=d
this.b=e
this.c=f},
aNQ:function aNQ(){},
aNS:function aNS(d){this.a=d},
aNL:function aNL(d,e){this.a=d
this.b=e},
aNK:function aNK(d,e){this.a=d
this.b=e},
aNH:function aNH(d){this.a=d},
aNG:function aNG(d,e){this.a=d
this.b=e},
aNI:function aNI(d,e,f){this.a=d
this.b=e
this.c=f},
aNF:function aNF(){},
aNJ:function aNJ(d){this.a=d},
aNE:function aNE(d){this.a=d},
aNC:function aNC(){},
aND:function aND(d,e,f){this.a=d
this.b=e
this.c=f},
a5W:function a5W(d,e){this.c=d
this.a=e},
aJh:function aJh(d,e){this.a=d
this.b=e}},D,R,M,S,T,N
J=c[1]
A=c[0]
B=c[2]
F=c[22]
O=c[10]
H=c[30]
E=c[25]
I=c[33]
P=c[24]
G=c[20]
Q=c[11]
L=c[12]
K=c[34]
C=a.updateHolder(c[7],C)
D=c[31]
R=c[15]
M=c[26]
S=c[21]
T=c[32]
N=c[28]
C.uX.prototype={
E(d){return new E.cN(new C.axS(),B.cG,null,new C.axT(),null,y.r)}}
C.tS.prototype={
E(d){return new E.cN(new C.an4(),B.cG,null,new C.an5(),null,y.r)}}
C.qs.prototype={
aj(){var x=A.b([],y.A)
return new C.a9c(x,new A.bW(B.a7,$.a3()))}}
C.a9c.prototype={
aC(){var x,w=this
w.bb()
x=A.a_6(M.eP,new C.aNV(w))
w.r!==$&&A.b8()
w.r=x},
l(){var x=this.r
x===$&&A.a()
x.bE()
x=this.e
x.S$=$.a3()
x.L$=0
this.aB()},
yy(d,e){return this.aAB(d,e)},
aAB(d,e){var x=0,w=A.I(y.H),v=this,u,t,s,r,q
var $async$yy=A.D(function(f,g){if(f===1)return A.F(g,w)
for(;;)switch(x){case 0:t={}
s=A.cV(d.h(0,"dueAt")).dE()
r=s.pM(new A.bN(Date.now(),0,!1))?s:new A.bN(Date.now(),0,!1)
q=new A.bW(B.a7,$.a3())
t.a=null
u=v.c
u.toString
x=4
return A.w(A.hv(u,"Send request",!1,new C.aNO(t,d,r,q),new C.aNP(t,d,q),"Ask for more time"),$async$yy)
case 4:x=g?2:3
break
case 2:x=5
return A.w(e.$0(),$async$yy)
case 5:t=v.c
if(t!=null)A.j1(t,"Request sent.")
case 3:return A.G(null,w)}})
return A.H($async$yy,w)},
E(d){return new E.cN(new C.aNT(this),B.hf,null,new C.aNU(this),null,y.J)},
axo(d,e,f){var x,w,v,u=null,t=A.b([],y.p)
for(x=A.ct(e.h(0,"files"),!0,y.P),w=x.length,v=0;v<w;++v)t.push(new G.lR(x[v],u,u))
t.push(B.j3)
x=E.mT(e.h(0,"submittedAt"))
w=J.hS(e.h(0,"version"),1)?" (version "+A.f(e.h(0,"version"))+")":""
t.push(A.a2("Submitted "+x+w,u,u,u,u,B.ak,u,u,u))
switch(e.h(0,"timing")){case"late":x=E.iZ(e.h(0,"daysLate"),"day",u)
w=J.c(e.h(0,"waived"),!0)?"Penalty waived.":"Penalty: "+G.f1(e.h(0,"penaltyPct"))+"%."
w=x+" late. "+w
x=w
break
case"grace":x="Submitted in the grace period, no penalty."
break
default:x="Submitted on time."
break}t.push(A.a2(x,u,u,u,u,A.h2(u,u,J.c(e.h(0,"timing"),"late")?B.e6:B.b5,u,u,u,u,u,u,u,u,u,u,u,u,u,u,!0,u,u,u,u,u,u,u,u),u,u,u))
if(A.f(e.h(0,"comment")).length!==0)t.push(new A.aA(H.u2,A.a2("Your comment: "+A.f(e.h(0,"comment")),u,u,u,u,u,u,u,u),u))
if(e.h(0,"marks")==null&&!J.c(d.h(0,"closed"),!0)&&!this.f)t.push(new A.aA(D.To,new A.db(B.aN,u,u,A.k6(D.alH,new C.aNL(this,e),u),u),u))
return new E.bT("Your work",u,A.aJ(t,B.M,B.l,B.o,0,B.p),B.ao,u)},
axn(d,e,f){var x,w,v,u,t=this,s=null,r="penaltyPct",q="maxUploadMb",p=A.ct(d.h(0,"allowedTypes"),!0,y.N),o=y.P.a(d.h(0,"now")),n=e==null,m=n?"Submit your work":"Replace your work",l=y.p,k=A.b([],l)
if(J.c(o.h(0,"timing"),"late")&&J.hS(o.h(0,r),0))k.push(new A.eJ("The deadline has passed. Submitting now costs "+G.f1(o.h(0,r))+"% of your marks.",B.cK,s,s))
if(J.c(o.h(0,"timing"),"grace"))k.push(new A.eJ("The deadline has passed, but there is no penalty until "+E.mT(o.h(0,"graceEndsAt"))+".",B.bk,s,s))
x=!n
if(x)k.push(D.Ny)
w=p.length===0?"Most file types are accepted.":"Accepted: "+B.c.bX(p,", ")+"."
v=$.dC()
u=v.c.h(0,q)
v=v.c
v=u!=null?"Up to "+A.f(v.h(0,q))+" MB total.":"Up to "+A.f(v.h(0,"maxFileMb"))+" MB each."
k.push(A.a2(w+" "+v,s,s,s,s,B.ak,s,s,s))
k.push(B.d4)
k.push(new Q.DH(t.d,new C.aNH(t),p,"Choose files",s))
k.push(B.cp)
k.push(A.cH("Comment for your teacher",t.e,s,!1,"Optional",s,2,!1,s,s,!1))
n=n?"Submit":"Replace files"
n=A.b([new A.h8(n,J.e2(t.d)?s:new C.aNI(t,d,f),!0,!1,s,s)],l)
if(x)n.push(A.eo(D.alj,new C.aNJ(t),s))
k.push(A.e6(B.aB,n,B.aM,10,10))
return new E.bT(m,s,A.aJ(k,B.M,B.l,B.o,0,B.p),B.ao,s)},
akH(d,e,f,g){var x,w,v,u,t,s,r=null,q="EEE d MMM, h:mm a",p="d MMM yyyy, h:mm a",o=y.p,n=A.b([],o)
for(x=f.length,w=0;w<f.length;f.length===x||(0,A.u)(f),++w){v=f[w]
switch(v.h(0,"status")){case"approved":u=v.h(0,"newDueAt")
if(u==null)u=""
else u=A.he(A.aP(A.cV(u).dE())===A.aP(new A.bN(Date.now(),0,!1))?q:p,r).e9(A.cV(u).dE())
u="Approved until "+u
break
case"declined":u="Declined"
break
default:u="Waiting for an answer"
break}switch(v.h(0,"status")){case"approved":t=B.hm
break
case"declined":t=B.cK
break
default:t=B.bk
break}s=v.h(0,"requestedDueAt")
if(s==null)s=""
else s=A.he(A.aP(A.cV(s).dE())===A.aP(new A.bN(Date.now(),0,!1))?q:p,r).e9(A.cV(s).dE())
s=A.b([new F.fN(u,t,r,r),B.j3,A.a2("You asked for "+s+": "+A.f(v.h(0,"reason")),r,r,r,r,B.ak,r,r,r)],o)
if(A.f(v.h(0,"note")).length!==0)s.push(A.a2("Reply: "+A.f(v.h(0,"note")),r,r,r,r,r,r,r,r))
n.push(new A.aA(B.nQ,A.aJ(s,B.T,B.l,B.o,0,B.p),r))}if(e==null&&!B.c.ee(f,new C.aNC())){o=A.b([],o)
if(f.length===0)o.push(D.aad)
o.push(A.k6(D.alS,new C.aND(this,d,g),r))
B.c.R(n,o)}return new E.bT("Deadline extension",r,A.aJ(n,B.T,B.l,B.o,0,B.p),B.ao,r)}}
C.a5W.prototype={
E(d){var x=null,w=this.c,v=y.p,u=A.aJ(A.b([A.a2(J.c(w.h(0,"state"),"pending")?"Next deadline, "+A.Br(w.h(0,"dueAt")):C.aUI(w).a,x,x,x,x,D.aiu,x,x,x),B.j3,A.a2(A.f(w.h(0,"title")),x,x,x,x,D.ajE,x,x,x),T.q4,A.a2(A.f(w.h(0,"subjectName"))+". Due "+E.mT(w.h(0,"dueAt"))+". "+G.f1(w.h(0,"maxMarks"))+" marks.",x,x,x,x,x,x,x,x)],v),B.T,B.l,B.o,0,B.p),t=A.ph(D.al9,new C.aJh(this,d),x)
w=A.fq(12)
v=A.a6(d,B.b0,y.w).w.a.a<1024?A.aJ(A.b([u,B.cp,t],v),B.T,B.l,B.o,0,B.p):A.c4(A.b([A.cp(u,1),B.Ln,t],v),B.L,B.l,B.o,0,x)
return A.dk(x,v,B.x,x,x,new A.cF(B.e7,x,x,w,x,x,B.al),x,x,M.tV,B.fG,x,x,x)}}
var z=a.updateTypes(["dZ(M,K<W<h,@>>,Z<~>())","dZ(M,W<h,@>,Z<~>())"])
C.axS.prototype={
$0(){return E.fP("/student/assignments")},
$S:54}
C.axT.prototype={
$3(d,e,f){var x,w,v,u,t,s=null,r=J.c7(e),q=r.ft(e,new C.axN()),p=A.Y(q,q.$ti.i("B.E"))
r=r.ft(e,new C.axO(p))
r=A.Y(r,r.$ti.i("B.E"))
q=A.a5(r).i("bV<1>")
x=A.Y(new A.bV(r,q),q.i("aC.E"))
r=$.dC()
q=r.b
q=q==null?s:q.h(0,"name")
w=B.c.gak(A.f(q==null?"":q).split(" "))
q=new C.axU(d)
v=R.aYO()
u=p.length
u=u===0?"You have nothing left to submit.":E.iZ(u,"assignment",s)+" left to submit."
t=A.b([],y.p)
r=r.b
r=r==null?s:r.h(0,"className")
if(A.f(r==null?"":r).length===0)t.push(D.Nz)
if(p.length!==0)t.push(new C.a5W(B.c.Fz(p,new C.axP(),new C.axQ(p)),s))
t.push(new E.bT("To submit",s,p.length===0?D.a8V:q.$2$open(p,!0),I.dh,s))
if(x.length!==0)t.push(new E.bT("Submitted and closed",s,q.$2$open(x,!1),I.dh,s))
return E.fG(s,B.dn,t,1240,u,v+", "+w)},
$S:z+0}
C.axN.prototype={
$1(d){return J.c(d.h(0,"state"),"pending")||J.c(d.h(0,"state"),"overdue")},
$S:8}
C.axO.prototype={
$1(d){return!B.c.m(this.a,d)},
$S:8}
C.axU.prototype={
$2$open(d,e){var x,w,v,u,t,s,r,q,p,o,n,m=null,l="dueAt",k="EEE d MMM, h:mm a",j="d MMM yyyy, h:mm a",i=A.b([H.rS,new F.c1(e?"Due":"Deadline",3),N.hK],y.j),h=A.b([],y.G)
for(x=d.length,w=y.p,v=this.a,u=0;u<d.length;d.length===x||(0,A.u)(d),++u){t=d[u]
s=A.c4(A.b([new O.D3(t.h(0,l),m),H.Lm,new A.fb(1,B.bv,new E.jv(t.h(0,"title"),t.h(0,"subjectName"),m),m)],w),B.L,B.l,B.o,0,m)
if(e){r=t.h(0,l)
if(r==null)r=""
else r=A.he(A.aP(A.cV(r).dE())===A.aP(new A.bN(Date.now(),0,!1))?k:j,m).e9(A.cV(r).dE())
r=new E.jv(r,A.Br(t.h(0,l)),m)}else{r=t.h(0,l)
if(r==null)r=""
else r=A.he(A.aP(A.cV(r).dE())===A.aP(new A.bN(Date.now(),0,!1))?k:j,m).e9(A.cV(r).dE())
r=A.a2(r,m,m,m,m,m,m,m,m)}q=A.b([new F.fN(C.aUI(t).a,C.aUI(t).b,m,m)],w)
if(J.c(t.h(0,"state"),"graded")){p=J.c8(t.h(0,"submission"),"final")
if(p==null)p=""
else if(p===B.e.hU(p))p=B.f.k(B.e.dU(p))
else{p=B.e.ap(p,2)
o=A.bP("0$",!0,!1)
p=A.oQ(p,o,"",0)}o=t.h(0,"maxMarks")
if(o==null)o=""
else if(o===B.e.hU(o))o=B.f.k(B.e.dU(o))
else{o=B.e.ap(o,2)
n=A.bP("0$",!0,!1)
o=A.oQ(o,n,"",0)}q.push(A.a2(p+" / "+o,m,m,m,m,B.c4,m,m,m))}h.push(new F.eB(A.b([s,r,new A.hM(B.aB,8,0,B.d6,q,m)],w),new C.axR(v,t),m))}return new F.hz(i,h,m)},
$S:714}
C.axR.prototype={
$0(){var x=A.f(this.b.h(0,"id"))
return A.cA(this.a).d6("/student/assignments/"+x,null)},
$S:0}
C.axP.prototype={
$1(d){return J.c(d.h(0,"state"),"pending")},
$S:8}
C.axQ.prototype={
$0(){return B.c.gak(this.a)},
$S:715}
C.an4.prototype={
$0(){return E.fP("/student/assignments")},
$S:54}
C.an5.prototype={
$3(a3,a4,a5){var x,w,v,u,t,s,r,q,p,o,n,m,l,k,j,i,h,g,f=null,e="0$",d="submission",a0="penaltyPct",a1="feedback",a2=J.wj(a4,new C.an0())
a2=A.Y(a2,a2.$ti.i("B.E"))
x=A.a5(a2).i("bV<1>")
w=A.Y(new A.bV(a2,x),x.i("aC.E"))
v=A.o(y.N,y.D)
for(a2=w.length,x=y.t,u=0;t=w.length,u<t;w.length===a2||(0,A.u)(w),++u){s=w[u]
t=s.h(0,"subjectName")
r=v.h(0,t)
if(r==null){r=A.b([],x)
v.n(0,t,r)
t=r}else t=r
J.dr(t,s)}a2=t===0?f:E.iZ(t,"assignment",f)+" graded"
x=y.p
t=A.b([],x)
if(w.length===0)t.push(D.aao)
for(r=new A.cY(v,v.$ti.i("cY<1,2>")).gaa(0),q=y.G;r.q();){p=r.d
o=p.a
n=p.b
m=J.c7(n)
l=m.jd(n,0,new C.an1())
if(l==null)l=""
else if(l===B.e.hU(l))l=B.f.k(B.e.dU(l))
else{l=B.e.ap(l,2)
k=A.bP(e,!0,!1)
l=A.oQ(l,k,"",0)}k=m.jd(n,0,new C.an2())
if(k==null)k=""
else if(k===B.e.hU(k))k=B.f.k(B.e.dU(k))
else{k=B.e.ap(k,2)
j=A.bP(e,!0,!1)
k=A.oQ(k,j,"",0)}k=A.a2(l+" / "+k,f,f,f,f,B.c4,f,f,f)
l=A.b([],q)
for(n=m.gaa(n);n.q();){m=n.gO()
j=A.a2(A.f(m.h(0,"title")),f,f,f,f,B.c4,f,f,f)
i=J.c8(m.h(0,d),"final")
if(i==null)i=""
else if(i===B.e.hU(i))i=B.f.k(B.e.dU(i))
else{i=B.e.ap(i,2)
h=A.bP(e,!0,!1)
i=A.oQ(i,h,"",0)}h=m.h(0,"maxMarks")
if(h==null)h=""
else if(h===B.e.hU(h))h=B.f.k(B.e.dU(h))
else{h=B.e.ap(h,2)
g=A.bP(e,!0,!1)
h=A.oQ(h,g,"",0)}h=A.a2(i+" / "+h,f,f,f,f,B.c4,f,f,f)
if(J.c(J.c8(m.h(0,d),"waived"),!0)||J.c(J.c8(m.h(0,d),a0),0))i="None"
else{i=J.c8(m.h(0,d),a0)
if(i==null)i=""
else if(i===B.e.hU(i))i=B.f.k(B.e.dU(i))
else{i=B.e.ap(i,2)
g=A.bP(e,!0,!1)
i=A.oQ(i,g,"",0)}i+="%"}i=A.a2(i,f,f,f,f,f,f,f,f)
l.push(new F.eB(A.b([j,h,i,A.a2(A.f(J.c8(m.h(0,d),a1)).length===0?"No written feedback":A.f(J.c8(m.h(0,d),a1)),2,B.aY,f,f,f,f,f,f)],x),new C.an3(a3,m),f))}t.push(new E.bT(o,new A.aA(B.tY,k,f),new F.hz(D.a4E,l,f),I.dh,f))}return E.fG(f,B.dn,t,1240,a2,"Marks")},
$S:z+0}
C.an0.prototype={
$1(d){return J.c(d.h(0,"state"),"graded")},
$S:8}
C.an1.prototype={
$2(d,e){return d+J.c8(e.h(0,"submission"),"final")},
$S:134}
C.an2.prototype={
$2(d,e){return d+e.h(0,"maxMarks")},
$S:134}
C.an3.prototype={
$0(){var x=A.f(this.b.h(0,"id"))
return A.cA(this.a).d6("/student/assignments/"+x,null)},
$S:0}
C.aNV.prototype={
$1(d){var x=this.a.w
return x==null?null:x.$0()},
$S:70}
C.aNO.prototype={
$1(d){var x=this,w=null,v=x.b,u=x.a
return A.b([A.a2("Current deadline: "+E.mT(v.h(0,"dueAt")),w,w,w,w,B.ak,w,w,w),B.eq,S.RU("New deadline",x.c,w,new C.aNN(u,d),!0,u.a),A.cH("Reason",x.d,w,!1,"Write at least 10 characters for "+A.f(v.h(0,"teacherName"))+" to review.",w,3,!1,w,w,!1)],y.p)},
$S:26}
C.aNN.prototype={
$1(d){return this.b.$1(new C.aNM(this.a,d))},
$S:67}
C.aNM.prototype={
$0(){return this.a.a=this.b},
$S:0}
C.aNP.prototype={
$0(){var x=0,w=A.I(y.H),v=this,u,t
var $async$$0=A.D(function(d,e){if(d===1)return A.F(e,w)
for(;;)switch(x){case 0:t=v.a
if(t.a==null)throw A.j(A.lz("Choose the new deadline you need.",0))
u=y.N
x=2
return A.w($.bK().ex("POST","/student/assignments/"+A.f(v.b.h(0,"id"))+"/extension",A.an(["requestedDueAt",t.a.wc().wb(),"reason",v.c.a.a],u,u)),$async$$0)
case 2:return A.G(null,w)}})
return A.H($async$$0,w)},
$S:2}
C.aNT.prototype={
$0(){var x=0,w=A.I(y.P),v,u=this,t,s
var $async$$0=A.D(function(d,e){if(d===1)return A.F(e,w)
for(;;)switch(x){case 0:t=$.bK()
s=u.a.a.c
x=3
return A.w(t.ec(A.ee("GET",A.dz().P("/api"+("/student/assignments/"+s)))),$async$$0)
case 3:v=e
x=1
break
case 1:return A.G(v,w)}})
return A.H($async$$0,w)},
$S:45}
C.aNU.prototype={
$3(a1,a2,a3){var x,w,v,u,t,s,r,q,p,o,n,m,l=null,k="marks",j="penaltyPct",i="maxMarks",h="feedback",g="instructions",f=y.h.a(a2.h(0,"submission")),e=y.P,d=A.ct(a2.h(0,"extensions"),!0,e),a0=A.ct(a2.h(0,"files"),!0,e)
e=this.a
e.w=new C.aNR(e,a2,a3)
x=C.aUI(a2)
w=y.p
v=A.b([],w)
u=f==null
if((u?l:f.h(0,k))!=null){t=J.c(f.h(0,"waived"),!0)?0:A.eg(f.h(0,j))
s=A.b([A.ZO(A.d_(A.b([A.d_(l,l,l,l,l,l,l,l,l,D.aht,G.f1(f.h(0,"final"))),A.d_(l,l,l,l,l,l,l,l,l,D.agN," / "+G.f1(a2.h(0,i)))],y.R),l,l,l,l,l,l,l,l,l,l),l,l)],w)
if(t>0)s.push(A.a2(G.f1(f.h(0,k))+" awarded, less "+G.f1(t)+"% for "+E.iZ(f.h(0,"daysLate"),"day",l)+" late.",l,l,l,l,B.ak,l,l,l))
if(J.c(f.h(0,"waived"),!0)&&J.hS(f.h(0,j),0))s.push(D.alR)
s.push(B.eq)
s.push(D.akZ)
s.push(L.avl(A.a2(A.f(f.h(0,h)).length===0?"No written feedback.":A.f(f.h(0,h)),l,l,l,l,l,l,l,l)))
v.push(new E.bT("Marks",l,A.aJ(s,B.T,B.l,B.o,0,B.p),B.ao,l))}s=!u
if(s)v.push(e.axo(a2,f,a3))
if(J.c(a2.h(0,"closed"),!0)&&u)v.push(D.aam)
r=!1
if(!J.c(a2.h(0,"closed"),!0))if((u?l:f.h(0,k))==null)r=!s||e.f
if(r)v.push(e.axn(a2,f,a3))
if(!s||d.length!==0)v.push(e.akH(a2,f,d,a3))
q=A.aJ(v,B.M,B.l,B.o,0,B.p)
e=A.f(a2.h(0,g)).length===0?"No written instructions.":A.f(a2.h(0,g))
e=A.b([new E.bT("Instructions",l,L.avl(A.a2(e,l,l,l,l,A.O(a1).ok.y,l,l,l)),B.ao,l)],w)
v=a0.length
if(v!==0){s=A.b([],w)
for(p=0;p<v;++p)s.push(new G.lR(a0[p],l,l))
e.push(new E.bT("Reference material",l,A.aJ(s,B.L,B.l,B.o,0,B.p),D.TN,l))}e.push(new E.bT("Late work",l,A.a2(G.aYV(a2),l,l,l,l,l,l,l,l),B.ao,l))
o=A.aJ(e,B.M,B.l,B.o,0,B.p)
e=a2.h(0,"title")
v=A.f(a2.h(0,"subjectName"))
s=A.f(a2.h(0,"subjectCode"))
r=A.f(a2.h(0,"teacherName"))
n=y.R
m=A.b([D.agc,A.d_(l,l,l,l,l,l,l,l,l,B.c4,E.mT(a2.h(0,"dueAt")))],n)
if(u)m.push(A.d_(l,l,l,l,l,l,l,l,l,B.ak,"  "+A.Br(a2.h(0,"dueAt"))))
u=A.b([new F.fN(x.a,x.b,l,l),A.ZO(A.d_(m,l,l,l,l,l,l,l,l,l,l),l,l),A.ZO(A.d_(A.b([D.aga,A.d_(l,l,l,l,l,l,l,l,l,B.c4,G.f1(a2.h(0,i)))],n),l,l,l,l,l,l,l,l,l,l),l,l)],w)
if(J.c(a2.h(0,"extended"),!0))u.push(new F.fN("Extended from "+E.mT(a2.h(0,"classDueAt")),B.qt,l,l))
u=A.b([A.e6(B.aB,u,B.d6,12,28),B.lZ],w)
if(A.a6(a1,B.b0,y.w).w.a.a<1024)B.c.R(u,A.b([q,o],w))
else u.push(A.c4(A.b([A.cp(o,6),N.lY,A.cp(q,5)],w),B.T,B.l,B.o,0,l))
return E.fG(new P.n0("Assignments",new C.aNS(a1),l),B.dn,u,1240,v+" ("+s+"), "+r,e)},
$S:z+1}
C.aNR.prototype={
$0(){var x="timing",w=new A.bN(Date.now(),0,!1),v=this.b,u=v.h(0,"now"),t=w.h8(A.cV(v.h(0,"graceEndsAt")).dE()),s=J.b7(u),r=!0
if(!(J.c(s.h(u,x),"on_time")&&w.pM(A.cV(v.h(0,"dueAt")).dE())))if(!(J.c(s.h(u,x),"grace")&&t.a>0))v=J.c(s.h(u,x),"late")&&B.f.cZ(t.a,864e8)>=s.h(u,"daysLate")
else v=r
else v=r
if(v)this.c.$0()
else this.a.U(new C.aNQ())},
$S:0}
C.aNQ.prototype={
$0(){},
$S:0}
C.aNS.prototype={
$0(){return A.cA(this.a).d6("/student",null)},
$S:0}
C.aNL.prototype={
$0(){var x=this.a
return x.U(new C.aNK(x,this.b))},
$S:0}
C.aNK.prototype={
$0(){var x=this.a,w=this.b.h(0,"comment")
if(w==null)w=""
x.e.sdC(w)
x.f=!0},
$S:0}
C.aNH.prototype={
$1(d){var x=this.a
return x.U(new C.aNG(x,d))},
$S:136}
C.aNG.prototype={
$0(){return this.a.d=this.b},
$S:0}
C.aNI.prototype={
$0(){var x=0,w=A.I(y.H),v,u=this,t,s
var $async$$0=A.D(function(d,e){if(d===1)return A.F(e,w)
for(;;)switch(x){case 0:t=u.a
s=t.e
x=3
return A.w($.bK().a90("POST","/student/assignments/"+A.f(u.b.h(0,"id"))+"/submit",A.an(["comment",s.a.a],y.N,y.z),t.d),$async$$0)
case 3:if(t.c==null){x=1
break}t.d=A.b([],y.A)
t.f=!1
s.lz(B.afS)
x=4
return A.w(u.c.$0(),$async$$0)
case 4:if(t.c!=null){t.U(new C.aNF())
t=t.c
t.toString
A.j1(t,"Submitted. Your teacher can now see your work.")}case 1:return A.G(v,w)}})
return A.H($async$$0,w)},
$S:2}
C.aNF.prototype={
$0(){},
$S:0}
C.aNJ.prototype={
$0(){var x=this.a
return x.U(new C.aNE(x))},
$S:0}
C.aNE.prototype={
$0(){var x=this.a
x.f=!1
x.d=A.b([],y.A)},
$S:0}
C.aNC.prototype={
$1(d){return J.c(d.h(0,"status"),"pending")},
$S:8}
C.aND.prototype={
$0(){return this.a.yy(this.b,this.c)},
$S:0}
C.aJh.prototype={
$0(){var x=A.f(this.a.c.h(0,"id"))
return A.cA(this.b).d6("/student/assignments/"+x,null)},
$S:0};(function inheritance(){var x=a.inheritMany,w=a.inherit
x(A.X,[C.uX,C.tS,C.a5W])
x(A.fr,[C.axS,C.axR,C.axQ,C.an4,C.an3,C.aNM,C.aNP,C.aNT,C.aNR,C.aNQ,C.aNS,C.aNL,C.aNK,C.aNG,C.aNI,C.aNF,C.aNJ,C.aNE,C.aND,C.aJh])
x(A.e8,[C.axT,C.axN,C.axO,C.axU,C.axP,C.an5,C.an0,C.aNV,C.aNO,C.aNN,C.aNU,C.aNH,C.aNC])
x(A.hx,[C.an1,C.an2])
w(C.qs,A.Q)
w(C.a9c,A.U)})()
A.fk(b.typeUniverse,JSON.parse('{"uX":{"X":[],"e":[]},"tS":{"X":[],"e":[]},"qs":{"Q":[],"e":[]},"a9c":{"U":["qs"]},"a5W":{"X":[],"e":[]}}'))
var y=(function rtii(){var x=A.V
return{j:x("m<c1>"),R:x("m<eO>"),t:x("m<W<h,@>>"),A:x("m<iG>"),G:x("m<eB>"),p:x("m<e>"),D:x("K<W<h,@>>"),r:x("cN<K<W<h,@>>>"),J:x("cN<W<h,@>>"),P:x("W<h,@>"),w:x("ey"),N:x("h"),z:x("@"),h:x("W<h,@>?"),H:x("~")}})();(function constants(){var x=a.makeConstList
D.Ny=new A.eJ("New files replace everything you submitted before, and the submission time changes to now.",B.bk,null,null)
D.Nz=new A.eJ("You are not in a class yet. Ask your administrator to add you.",B.bk,null,null)
D.To=new A.a9(0,14,0,0)
D.TN=new A.a9(20,14,20,12)
D.Qt=new F.c1("Late penalty",2)
D.Qy=new F.c1("Feedback",4)
D.a4E=x([K.rR,K.rU,D.Qt,D.Qy],y.j)
D.a8V=new A.dI("All caught up","New assignments will appear here.",null,null)
D.alG=new A.aS("If you cannot finish in time, ask your teacher as early as you can.",null,null,null,null,null,null,null,null,null,null)
D.aad=new A.aA(B.nP,D.alG,null)
D.akX=new A.aS("This assignment is closed. You did not submit anything before it closed.",null,null,null,null,null,null,null,null,null,null)
D.aam=new E.bT("Your work",null,D.akX,B.ao,null)
D.a8R=new A.dI("No marks yet","Marks and feedback appear here as soon as your teacher releases them.",null,null)
D.aao=new E.bT(null,null,D.a8R,B.ao,null)
D.abr=new A.a8("To do",B.er)
D.abC=new A.a8("Submitted",B.qt)
D.abD=new A.a8("Due soon",B.bk)
D.abW=new A.a8("Closed, not submitted",B.cK)
D.aga=new A.dJ("Marks ",null,null,B.av,null,null,null,null,null,null,B.ak)
D.agc=new A.dJ("Due ",null,null,B.av,null,null,null,null,null,null,B.ak)
D.agN=new A.p(!0,B.b5,null,null,null,null,18,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null)
D.aht=new A.p(!0,null,null,null,null,null,32,B.b1,null,null,null,null,1.2,null,null,null,null,null,null,null,null,null,null,null,null,null)
D.aiu=new A.p(!0,B.bu,null,null,null,null,null,B.b1,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null)
D.ajE=new A.p(!0,null,null,null,null,null,21,B.b1,null,null,null,null,1.3,null,null,null,null,null,null,null,null,null,null,null,null,null)
D.akZ=new A.aS("Feedback",null,B.c4,null,null,null,null,null,null,null,null)
D.al9=new A.aS("Open assignment",null,null,null,null,null,null,null,null,null,null)
D.alj=new A.aS("Keep the old files",null,null,null,null,null,null,null,null,null,null)
D.alH=new A.aS("Replace files",null,null,null,null,null,null,null,null,null,null)
D.alR=new A.aS("Your teacher waived the late penalty.",null,B.ak,null,null,null,null,null,null,null,null)
D.alS=new A.aS("Ask for more time",null,null,null,null,null,null,null,null,null,null)})()};
(a=>{a["BvhgWsnUiNj/PRTestmoRCjjukc="]=a.current})($__dart_deferred_initializers__);