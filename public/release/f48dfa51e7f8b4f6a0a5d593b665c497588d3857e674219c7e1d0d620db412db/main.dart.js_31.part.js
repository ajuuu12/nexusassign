((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var J,A,B,F,N,H,E,I,O,G,P,L,K,C={
aUz(d){var x
switch(d.h(0,"state")){case"graded":x=K.K4
break
case"submitted":x=D.abC
break
case"missed":x=D.abW
break
case"overdue":x=J.c(J.c8(d.h(0,"now"),"timing"),"grace")?"In grace period":"Overdue"
x=new A.a8(x,J.c(J.c8(d.h(0,"now"),"timing"),"grace")?B.bk:B.cJ)
break
default:x=B.f.cZ(A.cV(d.h(0,"dueAt")).dE().h8(new A.bN(Date.now(),0,!1)).a,36e8)<24?D.abD:D.abr
break}return x},
bgQ(){return new C.uX(null)},
bdO(){return new C.tR(null)},
bgP(d){return new C.qr(d,null)},
uX:function uX(d){this.a=d},
axP:function axP(){},
axQ:function axQ(){},
axK:function axK(){},
axL:function axL(d){this.a=d},
axR:function axR(d){this.a=d},
axO:function axO(d,e){this.a=d
this.b=e},
axM:function axM(){},
axN:function axN(d){this.a=d},
tR:function tR(d){this.a=d},
an1:function an1(){},
an2:function an2(){},
amY:function amY(){},
amZ:function amZ(){},
an_:function an_(){},
an0:function an0(d,e){this.a=d
this.b=e},
qr:function qr(d,e){this.c=d
this.a=e},
a9a:function a9a(d,e){var _=this
_.d=d
_.e=e
_.f=!1
_.r=$
_.c=_.a=_.w=null},
aNN:function aNN(d){this.a=d},
aNG:function aNG(d,e,f,g){var _=this
_.a=d
_.b=e
_.c=f
_.d=g},
aNF:function aNF(d,e){this.a=d
this.b=e},
aNE:function aNE(d,e){this.a=d
this.b=e},
aNH:function aNH(d,e,f){this.a=d
this.b=e
this.c=f},
aNL:function aNL(d){this.a=d},
aNM:function aNM(d){this.a=d},
aNJ:function aNJ(d,e,f){this.a=d
this.b=e
this.c=f},
aNI:function aNI(){},
aNK:function aNK(d){this.a=d},
aND:function aND(d,e){this.a=d
this.b=e},
aNC:function aNC(d,e){this.a=d
this.b=e},
aNz:function aNz(d){this.a=d},
aNy:function aNy(d,e){this.a=d
this.b=e},
aNA:function aNA(d,e,f){this.a=d
this.b=e
this.c=f},
aNx:function aNx(){},
aNB:function aNB(d){this.a=d},
aNw:function aNw(d){this.a=d},
aNu:function aNu(){},
aNv:function aNv(d,e,f){this.a=d
this.b=e
this.c=f},
a5U:function a5U(d,e){this.c=d
this.a=e},
aJd:function aJd(d,e){this.a=d
this.b=e}},D,Q,R,S,T,M
J=c[1]
A=c[0]
B=c[2]
F=c[22]
N=c[10]
H=c[30]
E=c[25]
I=c[33]
O=c[24]
G=c[20]
P=c[11]
L=c[12]
K=c[34]
C=a.updateHolder(c[7],C)
D=c[29]
Q=c[15]
R=c[32]
S=c[21]
T=c[31]
M=c[27]
C.uX.prototype={
E(d){return new E.cN(new C.axP(),B.cF,new C.axQ(),null,y.r)}}
C.tR.prototype={
E(d){return new E.cN(new C.an1(),B.cF,new C.an2(),null,y.r)}}
C.qr.prototype={
aj(){var x=A.b([],y.A)
return new C.a9a(x,new A.bZ(B.a8,$.a2()))}}
C.a9a.prototype={
aC(){var x,w=this
w.bb()
x=A.azi(D.SY,new C.aNN(w))
w.r!==$&&A.b7()
w.r=x},
l(){var x=this.r
x===$&&A.a()
x.bG()
x=this.e
x.S$=$.a2()
x.L$=0
this.aB()},
yy(d,e){return this.aAA(d,e)},
aAA(d,e){var x=0,w=A.I(y.H),v=this,u,t,s,r,q
var $async$yy=A.D(function(f,g){if(f===1)return A.F(g,w)
for(;;)switch(x){case 0:t={}
s=A.cV(d.h(0,"dueAt")).dE()
r=s.pM(new A.bN(Date.now(),0,!1))?s:new A.bN(Date.now(),0,!1)
q=new A.bZ(B.a8,$.a2())
t.a=null
u=v.c
u.toString
x=4
return A.w(A.ht(u,"Send request",!1,new C.aNG(t,d,r,q),new C.aNH(t,d,q),"Ask for more time"),$async$yy)
case 4:x=g?2:3
break
case 2:x=5
return A.w(e.$0(),$async$yy)
case 5:t=v.c
if(t!=null)A.j0(t,"Request sent.")
case 3:return A.G(null,w)}})
return A.H($async$yy,w)},
E(d){return new E.cN(new C.aNL(this),B.he,new C.aNM(this),null,y.J)},
axn(d,e,f){var x,w,v,u=null,t=A.b([],y.p)
for(x=A.ct(e.h(0,"files"),!0,y.P),w=x.length,v=0;v<w;++v)t.push(new G.lR(x[v],u,u))
t.push(B.j2)
x=E.mT(e.h(0,"submittedAt"))
w=J.hR(e.h(0,"version"),1)?" (version "+A.f(e.h(0,"version"))+")":""
t.push(A.a4("Submitted "+x+w,u,u,u,u,B.ak,u,u,u))
switch(e.h(0,"timing")){case"late":x=E.ih(e.h(0,"daysLate"),"day",u)
w=J.c(e.h(0,"waived"),!0)?"Penalty waived.":"Penalty: "+G.f1(e.h(0,"penaltyPct"))+"%."
w=x+" late. "+w
x=w
break
case"grace":x="Submitted in the grace period, no penalty."
break
default:x="Submitted on time."
break}t.push(A.a4(x,u,u,u,u,A.h1(u,u,J.c(e.h(0,"timing"),"late")?B.e6:B.b5,u,u,u,u,u,u,u,u,u,u,u,u,u,u,!0,u,u,u,u,u,u,u,u),u,u,u))
if(A.f(e.h(0,"comment")).length!==0)t.push(new A.aA(H.u0,A.a4("Your comment: "+A.f(e.h(0,"comment")),u,u,u,u,u,u,u,u),u))
if(e.h(0,"marks")==null&&!J.c(d.h(0,"closed"),!0)&&!this.f)t.push(new A.aA(D.Tn,new A.db(B.aN,u,u,A.k5(D.alK,new C.aND(this,e),u),u),u))
return new E.bT("Your work",u,A.aJ(t,B.M,B.l,B.o,0,B.p),B.ao,u)},
axm(d,e,f){var x,w,v,u,t=this,s=null,r="penaltyPct",q="maxUploadMb",p=A.ct(d.h(0,"allowedTypes"),!0,y.N),o=y.P.a(d.h(0,"now")),n=e==null,m=n?"Submit your work":"Replace your work",l=y.p,k=A.b([],l)
if(J.c(o.h(0,"timing"),"late")&&J.hR(o.h(0,r),0))k.push(new A.eJ("The deadline has passed. Submitting now costs "+G.f1(o.h(0,r))+"% of your marks.",B.cJ,s,s))
if(J.c(o.h(0,"timing"),"grace"))k.push(new A.eJ("The deadline has passed, but there is no penalty until "+E.mT(o.h(0,"graceEndsAt"))+".",B.bk,s,s))
x=!n
if(x)k.push(D.Nw)
w=p.length===0?"Most file types are accepted.":"Accepted: "+B.c.bX(p,", ")+"."
v=$.dB()
u=v.c.h(0,q)
v=v.c
v=u!=null?"Up to "+A.f(v.h(0,q))+" MB total.":"Up to "+A.f(v.h(0,"maxFileMb"))+" MB each."
k.push(A.a4(w+" "+v,s,s,s,s,B.ak,s,s,s))
k.push(B.d3)
k.push(new P.DG(t.d,new C.aNz(t),p,"Choose files",s))
k.push(B.cp)
k.push(A.cM("Comment for your teacher",t.e,s,!1,"Optional",s,2,!1,s,s,!1))
n=n?"Submit":"Replace files"
n=A.b([new A.hv(n,J.e2(t.d)?s:new C.aNA(t,d,f),!0,!1,s,s)],l)
if(x)n.push(A.eo(D.alk,new C.aNB(t),s))
k.push(A.e6(B.aB,n,B.aM,10,10))
return new E.bT(m,s,A.aJ(k,B.M,B.l,B.o,0,B.p),B.ao,s)},
akG(d,e,f,g){var x,w,v,u,t,s,r=null,q="EEE d MMM, h:mm a",p="d MMM yyyy, h:mm a",o=y.p,n=A.b([],o)
for(x=f.length,w=0;w<f.length;f.length===x||(0,A.u)(f),++w){v=f[w]
switch(v.h(0,"status")){case"approved":u=v.h(0,"newDueAt")
if(u==null)u=""
else u=A.hc(A.aQ(A.cV(u).dE())===A.aQ(new A.bN(Date.now(),0,!1))?q:p,r).e9(A.cV(u).dE())
u="Approved until "+u
break
case"declined":u="Declined"
break
default:u="Waiting for an answer"
break}switch(v.h(0,"status")){case"approved":t=B.hl
break
case"declined":t=B.cJ
break
default:t=B.bk
break}s=v.h(0,"requestedDueAt")
if(s==null)s=""
else s=A.hc(A.aQ(A.cV(s).dE())===A.aQ(new A.bN(Date.now(),0,!1))?q:p,r).e9(A.cV(s).dE())
s=A.b([new F.fN(u,t,r,r),B.j2,A.a4("You asked for "+s+": "+A.f(v.h(0,"reason")),r,r,r,r,B.ak,r,r,r)],o)
if(A.f(v.h(0,"note")).length!==0)s.push(A.a4("Reply: "+A.f(v.h(0,"note")),r,r,r,r,r,r,r,r))
n.push(new A.aA(B.nP,A.aJ(s,B.T,B.l,B.o,0,B.p),r))}if(e==null&&!B.c.ee(f,new C.aNu())){o=A.b([],o)
if(f.length===0)o.push(D.aad)
o.push(A.k5(D.alV,new C.aNv(this,d,g),r))
B.c.R(n,o)}return new E.bT("Deadline extension",r,A.aJ(n,B.T,B.l,B.o,0,B.p),B.ao,r)}}
C.a5U.prototype={
E(d){var x=null,w=this.c,v=y.p,u=A.aJ(A.b([A.a4(J.c(w.h(0,"state"),"pending")?"Next deadline, "+A.Bp(w.h(0,"dueAt")):C.aUz(w).a,x,x,x,x,D.aiu,x,x,x),B.j2,A.a4(A.f(w.h(0,"title")),x,x,x,x,D.ajE,x,x,x),T.q2,A.a4(A.f(w.h(0,"subjectName"))+". Due "+E.mT(w.h(0,"dueAt"))+". "+G.f1(w.h(0,"maxMarks"))+" marks.",x,x,x,x,x,x,x,x)],v),B.T,B.l,B.o,0,B.p),t=A.ph(D.ala,new C.aJd(this,d),x)
w=A.fq(12)
v=A.a7(d,B.b2,y.w).w.a.a<1024?A.aJ(A.b([u,B.cp,t],v),B.T,B.l,B.o,0,B.p):A.c4(A.b([A.cp(u,1),B.Ll,t],v),B.L,B.l,B.o,0,x)
return A.dk(x,v,B.x,x,x,new A.cE(B.e7,x,x,w,x,x,B.al),x,x,R.tT,B.fF,x,x,x)}}
var z=a.updateTypes(["dZ(M,K<W<h,@>>,Z<~>())","dZ(M,W<h,@>,Z<~>())"])
C.axP.prototype={
$0(){return E.fP("/student/assignments")},
$S:54}
C.axQ.prototype={
$3(d,e,f){var x,w,v,u,t,s=null,r=J.c7(e),q=r.fQ(e,new C.axK()),p=A.Y(q,q.$ti.i("B.E"))
r=r.fQ(e,new C.axL(p))
r=A.Y(r,r.$ti.i("B.E"))
q=A.a5(r).i("bV<1>")
x=A.Y(new A.bV(r,q),q.i("aC.E"))
r=$.dB()
q=r.b
q=q==null?s:q.h(0,"name")
w=B.c.gak(A.f(q==null?"":q).split(" "))
q=new C.axR(d)
v=Q.aYG()
u=p.length
u=u===0?"You have nothing left to submit.":E.ih(u,"assignment",s)+" left to submit."
t=A.b([],y.p)
r=r.b
r=r==null?s:r.h(0,"className")
if(A.f(r==null?"":r).length===0)t.push(D.Nx)
if(p.length!==0)t.push(new C.a5U(B.c.Fz(p,new C.axM(),new C.axN(p)),s))
t.push(new E.bT("To submit",s,p.length===0?D.a8V:q.$2$open(p,!0),I.dh,s))
if(x.length!==0)t.push(new E.bT("Submitted and closed",s,q.$2$open(x,!1),I.dh,s))
return E.fG(s,B.dn,t,1240,u,v+", "+w)},
$S:z+0}
C.axK.prototype={
$1(d){return J.c(d.h(0,"state"),"pending")||J.c(d.h(0,"state"),"overdue")},
$S:8}
C.axL.prototype={
$1(d){return!B.c.m(this.a,d)},
$S:8}
C.axR.prototype={
$2$open(d,e){var x,w,v,u,t,s,r,q,p,o,n,m=null,l="dueAt",k="EEE d MMM, h:mm a",j="d MMM yyyy, h:mm a",i=A.b([H.rQ,new F.c1(e?"Due":"Deadline",3),M.hJ],y.j),h=A.b([],y.G)
for(x=d.length,w=y.p,v=this.a,u=0;u<d.length;d.length===x||(0,A.u)(d),++u){t=d[u]
s=A.c4(A.b([new N.D2(t.h(0,l),m),H.Lk,new A.fb(1,B.bv,new E.ju(t.h(0,"title"),t.h(0,"subjectName"),m),m)],w),B.L,B.l,B.o,0,m)
if(e){r=t.h(0,l)
if(r==null)r=""
else r=A.hc(A.aQ(A.cV(r).dE())===A.aQ(new A.bN(Date.now(),0,!1))?k:j,m).e9(A.cV(r).dE())
r=new E.ju(r,A.Bp(t.h(0,l)),m)}else{r=t.h(0,l)
if(r==null)r=""
else r=A.hc(A.aQ(A.cV(r).dE())===A.aQ(new A.bN(Date.now(),0,!1))?k:j,m).e9(A.cV(r).dE())
r=A.a4(r,m,m,m,m,m,m,m,m)}q=A.b([new F.fN(C.aUz(t).a,C.aUz(t).b,m,m)],w)
if(J.c(t.h(0,"state"),"graded")){p=J.c8(t.h(0,"submission"),"final")
if(p==null)p=""
else if(p===B.e.hU(p))p=B.f.k(B.e.dU(p))
else{p=B.e.ap(p,2)
o=A.bO("0$",!0,!1)
p=A.oQ(p,o,"",0)}o=t.h(0,"maxMarks")
if(o==null)o=""
else if(o===B.e.hU(o))o=B.f.k(B.e.dU(o))
else{o=B.e.ap(o,2)
n=A.bO("0$",!0,!1)
o=A.oQ(o,n,"",0)}q.push(A.a4(p+" / "+o,m,m,m,m,B.c4,m,m,m))}h.push(new F.eB(A.b([s,r,new A.hL(B.aB,8,0,B.d6,q,m)],w),new C.axO(v,t),m))}return new F.hy(i,h,m)},
$S:714}
C.axO.prototype={
$0(){var x=A.f(this.b.h(0,"id"))
return A.cA(this.a).d6("/student/assignments/"+x,null)},
$S:0}
C.axM.prototype={
$1(d){return J.c(d.h(0,"state"),"pending")},
$S:8}
C.axN.prototype={
$0(){return B.c.gak(this.a)},
$S:715}
C.an1.prototype={
$0(){return E.fP("/student/assignments")},
$S:54}
C.an2.prototype={
$3(a3,a4,a5){var x,w,v,u,t,s,r,q,p,o,n,m,l,k,j,i,h,g,f=null,e="0$",d="submission",a0="penaltyPct",a1="feedback",a2=J.BA(a4,new C.amY())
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
J.dL(t,s)}a2=t===0?f:E.ih(t,"assignment",f)+" graded"
x=y.p
t=A.b([],x)
if(w.length===0)t.push(D.aao)
for(r=new A.cY(v,v.$ti.i("cY<1,2>")).ga9(0),q=y.G;r.q();){p=r.d
o=p.a
n=p.b
m=J.c7(n)
l=m.jd(n,0,new C.amZ())
if(l==null)l=""
else if(l===B.e.hU(l))l=B.f.k(B.e.dU(l))
else{l=B.e.ap(l,2)
k=A.bO(e,!0,!1)
l=A.oQ(l,k,"",0)}k=m.jd(n,0,new C.an_())
if(k==null)k=""
else if(k===B.e.hU(k))k=B.f.k(B.e.dU(k))
else{k=B.e.ap(k,2)
j=A.bO(e,!0,!1)
k=A.oQ(k,j,"",0)}k=A.a4(l+" / "+k,f,f,f,f,B.c4,f,f,f)
l=A.b([],q)
for(n=m.ga9(n);n.q();){m=n.gO()
j=A.a4(A.f(m.h(0,"title")),f,f,f,f,B.c4,f,f,f)
i=J.c8(m.h(0,d),"final")
if(i==null)i=""
else if(i===B.e.hU(i))i=B.f.k(B.e.dU(i))
else{i=B.e.ap(i,2)
h=A.bO(e,!0,!1)
i=A.oQ(i,h,"",0)}h=m.h(0,"maxMarks")
if(h==null)h=""
else if(h===B.e.hU(h))h=B.f.k(B.e.dU(h))
else{h=B.e.ap(h,2)
g=A.bO(e,!0,!1)
h=A.oQ(h,g,"",0)}h=A.a4(i+" / "+h,f,f,f,f,B.c4,f,f,f)
if(J.c(J.c8(m.h(0,d),"waived"),!0)||J.c(J.c8(m.h(0,d),a0),0))i="None"
else{i=J.c8(m.h(0,d),a0)
if(i==null)i=""
else if(i===B.e.hU(i))i=B.f.k(B.e.dU(i))
else{i=B.e.ap(i,2)
g=A.bO(e,!0,!1)
i=A.oQ(i,g,"",0)}i+="%"}i=A.a4(i,f,f,f,f,f,f,f,f)
l.push(new F.eB(A.b([j,h,i,A.a4(A.f(J.c8(m.h(0,d),a1)).length===0?"No written feedback":A.f(J.c8(m.h(0,d),a1)),2,B.aY,f,f,f,f,f,f)],x),new C.an0(a3,m),f))}t.push(new E.bT(o,new A.aA(B.tW,k,f),new F.hy(D.a4D,l,f),I.dh,f))}return E.fG(f,B.dn,t,1240,a2,"Marks")},
$S:z+0}
C.amY.prototype={
$1(d){return J.c(d.h(0,"state"),"graded")},
$S:8}
C.amZ.prototype={
$2(d,e){return d+J.c8(e.h(0,"submission"),"final")},
$S:134}
C.an_.prototype={
$2(d,e){return d+e.h(0,"maxMarks")},
$S:134}
C.an0.prototype={
$0(){var x=A.f(this.b.h(0,"id"))
return A.cA(this.a).d6("/student/assignments/"+x,null)},
$S:0}
C.aNN.prototype={
$1(d){var x=this.a.w
return x==null?null:x.$0()},
$S:92}
C.aNG.prototype={
$1(d){var x=this,w=null,v=x.b,u=x.a
return A.b([A.a4("Current deadline: "+E.mT(v.h(0,"dueAt")),w,w,w,w,B.ak,w,w,w),B.eq,S.RS("New deadline",x.c,w,new C.aNF(u,d),!0,u.a),A.cM("Reason",x.d,w,!1,"Write at least 10 characters for "+A.f(v.h(0,"teacherName"))+" to review.",w,3,!1,w,w,!1)],y.p)},
$S:26}
C.aNF.prototype={
$1(d){return this.b.$1(new C.aNE(this.a,d))},
$S:67}
C.aNE.prototype={
$0(){return this.a.a=this.b},
$S:0}
C.aNH.prototype={
$0(){var x=0,w=A.I(y.H),v=this,u,t
var $async$$0=A.D(function(d,e){if(d===1)return A.F(e,w)
for(;;)switch(x){case 0:t=v.a
if(t.a==null)throw A.j(A.lz("Choose the new deadline you need.",0))
u=y.N
x=2
return A.w($.bK().ex("POST","/student/assignments/"+A.f(v.b.h(0,"id"))+"/extension",A.am(["requestedDueAt",t.a.wc().wb(),"reason",v.c.a.a],u,u)),$async$$0)
case 2:return A.G(null,w)}})
return A.H($async$$0,w)},
$S:3}
C.aNL.prototype={
$0(){var x=0,w=A.I(y.P),v,u=this,t,s
var $async$$0=A.D(function(d,e){if(d===1)return A.F(e,w)
for(;;)switch(x){case 0:t=$.bK()
s=u.a.a.c
x=3
return A.w(t.ec(A.ed("GET",A.dy().P("/api"+("/student/assignments/"+s)))),$async$$0)
case 3:v=e
x=1
break
case 1:return A.G(v,w)}})
return A.H($async$$0,w)},
$S:45}
C.aNM.prototype={
$3(a1,a2,a3){var x,w,v,u,t,s,r,q,p,o,n,m,l=null,k="marks",j="penaltyPct",i="maxMarks",h="feedback",g="instructions",f=y.h.a(a2.h(0,"submission")),e=y.P,d=A.ct(a2.h(0,"extensions"),!0,e),a0=A.ct(a2.h(0,"files"),!0,e)
e=this.a
e.w=new C.aNJ(e,a2,a3)
x=C.aUz(a2)
w=y.p
v=A.b([],w)
u=f==null
if((u?l:f.h(0,k))!=null){t=J.c(f.h(0,"waived"),!0)?0:A.ef(f.h(0,j))
s=A.b([A.ZM(A.d_(A.b([A.d_(l,l,l,l,l,l,l,l,l,D.aht,G.f1(f.h(0,"final"))),A.d_(l,l,l,l,l,l,l,l,l,D.agN," / "+G.f1(a2.h(0,i)))],y.R),l,l,l,l,l,l,l,l,l,l),l,l)],w)
if(t>0)s.push(A.a4(G.f1(f.h(0,k))+" awarded, less "+G.f1(t)+"% for "+E.ih(f.h(0,"daysLate"),"day",l)+" late.",l,l,l,l,B.ak,l,l,l))
if(J.c(f.h(0,"waived"),!0)&&J.hR(f.h(0,j),0))s.push(D.alU)
s.push(B.eq)
s.push(D.akZ)
s.push(L.avi(A.a4(A.f(f.h(0,h)).length===0?"No written feedback.":A.f(f.h(0,h)),l,l,l,l,l,l,l,l)))
v.push(new E.bT("Marks",l,A.aJ(s,B.T,B.l,B.o,0,B.p),B.ao,l))}s=!u
if(s)v.push(e.axn(a2,f,a3))
if(J.c(a2.h(0,"closed"),!0)&&u)v.push(D.aam)
r=!1
if(!J.c(a2.h(0,"closed"),!0))if((u?l:f.h(0,k))==null)r=!s||e.f
if(r)v.push(e.axm(a2,f,a3))
if(!s||d.length!==0)v.push(e.akG(a2,f,d,a3))
q=A.aJ(v,B.M,B.l,B.o,0,B.p)
e=A.f(a2.h(0,g)).length===0?"No written instructions.":A.f(a2.h(0,g))
e=A.b([new E.bT("Instructions",l,L.avi(A.a4(e,l,l,l,l,A.O(a1).ok.y,l,l,l)),B.ao,l)],w)
v=a0.length
if(v!==0){s=A.b([],w)
for(p=0;p<v;++p)s.push(new G.lR(a0[p],l,l))
e.push(new E.bT("Reference material",l,A.aJ(s,B.L,B.l,B.o,0,B.p),D.TM,l))}e.push(new E.bT("Late work",l,A.a4(G.aYN(a2),l,l,l,l,l,l,l,l),B.ao,l))
o=A.aJ(e,B.M,B.l,B.o,0,B.p)
e=a2.h(0,"title")
v=A.f(a2.h(0,"subjectName"))
s=A.f(a2.h(0,"subjectCode"))
r=A.f(a2.h(0,"teacherName"))
n=y.R
m=A.b([D.agc,A.d_(l,l,l,l,l,l,l,l,l,B.c4,E.mT(a2.h(0,"dueAt")))],n)
if(u)m.push(A.d_(l,l,l,l,l,l,l,l,l,B.ak,"  "+A.Bp(a2.h(0,"dueAt"))))
u=A.b([new F.fN(x.a,x.b,l,l),A.ZM(A.d_(m,l,l,l,l,l,l,l,l,l,l),l,l),A.ZM(A.d_(A.b([D.aga,A.d_(l,l,l,l,l,l,l,l,l,B.c4,G.f1(a2.h(0,i)))],n),l,l,l,l,l,l,l,l,l,l),l,l)],w)
if(J.c(a2.h(0,"extended"),!0))u.push(new F.fN("Extended from "+E.mT(a2.h(0,"classDueAt")),B.qr,l,l))
u=A.b([A.e6(B.aB,u,B.d6,12,28),B.lY],w)
if(A.a7(a1,B.b2,y.w).w.a.a<1024)B.c.R(u,A.b([q,o],w))
else u.push(A.c4(A.b([A.cp(o,6),M.lX,A.cp(q,5)],w),B.T,B.l,B.o,0,l))
return E.fG(new O.n0("Assignments",new C.aNK(a1),l),B.dn,u,1240,v+" ("+s+"), "+r,e)},
$S:z+1}
C.aNJ.prototype={
$0(){var x="timing",w=new A.bN(Date.now(),0,!1),v=this.b,u=v.h(0,"now"),t=w.h8(A.cV(v.h(0,"graceEndsAt")).dE()),s=J.b6(u),r=!0
if(!(J.c(s.h(u,x),"on_time")&&w.pM(A.cV(v.h(0,"dueAt")).dE())))if(!(J.c(s.h(u,x),"grace")&&t.a>0))v=J.c(s.h(u,x),"late")&&B.f.cZ(t.a,864e8)>=s.h(u,"daysLate")
else v=r
else v=r
if(v)this.c.$0()
else this.a.U(new C.aNI())},
$S:0}
C.aNI.prototype={
$0(){},
$S:0}
C.aNK.prototype={
$0(){return A.cA(this.a).d6("/student",null)},
$S:0}
C.aND.prototype={
$0(){var x=this.a
return x.U(new C.aNC(x,this.b))},
$S:0}
C.aNC.prototype={
$0(){var x=this.a,w=this.b.h(0,"comment")
if(w==null)w=""
x.e.sdC(w)
x.f=!0},
$S:0}
C.aNz.prototype={
$1(d){var x=this.a
return x.U(new C.aNy(x,d))},
$S:136}
C.aNy.prototype={
$0(){return this.a.d=this.b},
$S:0}
C.aNA.prototype={
$0(){var x=0,w=A.I(y.H),v,u=this,t,s
var $async$$0=A.D(function(d,e){if(d===1)return A.F(e,w)
for(;;)switch(x){case 0:t=u.a
s=t.e
x=3
return A.w($.bK().a9_("POST","/student/assignments/"+A.f(u.b.h(0,"id"))+"/submit",A.am(["comment",s.a.a],y.N,y.z),t.d),$async$$0)
case 3:if(t.c==null){x=1
break}t.d=A.b([],y.A)
t.f=!1
s.lz(B.afS)
x=4
return A.w(u.c.$0(),$async$$0)
case 4:if(t.c!=null){t.U(new C.aNx())
t=t.c
t.toString
A.j0(t,"Submitted. Your teacher can now see your work.")}case 1:return A.G(v,w)}})
return A.H($async$$0,w)},
$S:3}
C.aNx.prototype={
$0(){},
$S:0}
C.aNB.prototype={
$0(){var x=this.a
return x.U(new C.aNw(x))},
$S:0}
C.aNw.prototype={
$0(){var x=this.a
x.f=!1
x.d=A.b([],y.A)},
$S:0}
C.aNu.prototype={
$1(d){return J.c(d.h(0,"status"),"pending")},
$S:8}
C.aNv.prototype={
$0(){return this.a.yy(this.b,this.c)},
$S:0}
C.aJd.prototype={
$0(){var x=A.f(this.a.c.h(0,"id"))
return A.cA(this.b).d6("/student/assignments/"+x,null)},
$S:0};(function inheritance(){var x=a.inheritMany,w=a.inherit
x(A.X,[C.uX,C.tR,C.a5U])
x(A.fr,[C.axP,C.axO,C.axN,C.an1,C.an0,C.aNE,C.aNH,C.aNL,C.aNJ,C.aNI,C.aNK,C.aND,C.aNC,C.aNy,C.aNA,C.aNx,C.aNB,C.aNw,C.aNv,C.aJd])
x(A.eg,[C.axQ,C.axK,C.axL,C.axR,C.axM,C.an2,C.amY,C.aNN,C.aNG,C.aNF,C.aNM,C.aNz,C.aNu])
x(A.hw,[C.amZ,C.an_])
w(C.qr,A.Q)
w(C.a9a,A.U)})()
A.fk(b.typeUniverse,JSON.parse('{"uX":{"X":[],"e":[]},"tR":{"X":[],"e":[]},"qr":{"Q":[],"e":[]},"a9a":{"U":["qr"]},"a5U":{"X":[],"e":[]}}'))
var y=(function rtii(){var x=A.V
return{j:x("m<c1>"),R:x("m<eO>"),t:x("m<W<h,@>>"),A:x("m<iG>"),G:x("m<eB>"),p:x("m<e>"),D:x("K<W<h,@>>"),r:x("cN<K<W<h,@>>>"),J:x("cN<W<h,@>>"),P:x("W<h,@>"),w:x("ey"),N:x("h"),z:x("@"),h:x("W<h,@>?"),H:x("~")}})();(function constants(){var x=a.makeConstList
D.Nw=new A.eJ("New files replace everything you submitted before, and the submission time changes to now.",B.bk,null,null)
D.Nx=new A.eJ("You are not in a class yet. Ask your administrator to add you.",B.bk,null,null)
D.SY=new A.be(3e7)
D.Tn=new A.a9(0,14,0,0)
D.TM=new A.a9(20,14,20,12)
D.Qr=new F.c1("Late penalty",2)
D.Qw=new F.c1("Feedback",4)
D.a4D=x([K.rP,K.rS,D.Qr,D.Qw],y.j)
D.a8V=new A.dH("All caught up","New assignments will appear here.",null,null)
D.alJ=new A.aL("If you cannot finish in time, ask your teacher as early as you can.",null,null,null,null,null,null,null,null,null,null)
D.aad=new A.aA(B.nO,D.alJ,null)
D.akX=new A.aL("This assignment is closed. You did not submit anything before it closed.",null,null,null,null,null,null,null,null,null,null)
D.aam=new E.bT("Your work",null,D.akX,B.ao,null)
D.a8R=new A.dH("No marks yet","Marks and feedback appear here as soon as your teacher releases them.",null,null)
D.aao=new E.bT(null,null,D.a8R,B.ao,null)
D.abr=new A.a8("To do",B.er)
D.abC=new A.a8("Submitted",B.qr)
D.abD=new A.a8("Due soon",B.bk)
D.abW=new A.a8("Closed, not submitted",B.cJ)
D.aga=new A.dI("Marks ",null,null,B.av,null,null,null,null,null,null,B.ak)
D.agc=new A.dI("Due ",null,null,B.av,null,null,null,null,null,null,B.ak)
D.agN=new A.p(!0,B.b5,null,null,null,null,18,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null)
D.aht=new A.p(!0,null,null,null,null,null,32,B.b0,null,null,null,null,1.2,null,null,null,null,null,null,null,null,null,null,null,null,null)
D.aiu=new A.p(!0,B.bu,null,null,null,null,null,B.b0,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null)
D.ajE=new A.p(!0,null,null,null,null,null,21,B.b0,null,null,null,null,1.3,null,null,null,null,null,null,null,null,null,null,null,null,null)
D.akZ=new A.aL("Feedback",null,B.c4,null,null,null,null,null,null,null,null)
D.ala=new A.aL("Open assignment",null,null,null,null,null,null,null,null,null,null)
D.alk=new A.aL("Keep the old files",null,null,null,null,null,null,null,null,null,null)
D.alK=new A.aL("Replace files",null,null,null,null,null,null,null,null,null,null)
D.alU=new A.aL("Your teacher waived the late penalty.",null,B.ak,null,null,null,null,null,null,null,null)
D.alV=new A.aL("Ask for more time",null,null,null,null,null,null,null,null,null,null)})()};
(a=>{a["TYXJ09igBLESQfYBRUq0GlvUvMc="]=a.current})($__dart_deferred_initializers__);