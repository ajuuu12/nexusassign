((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var J,A,B,E,C={lR:function lR(d,e,f){this.c=d
this.d=e
this.a=f},ajc:function ajc(d,e,f,g){var _=this
_.a=d
_.b=e
_.c=f
_.d=g},aja:function aja(d,e){this.a=d
this.b=e},aj9:function aj9(d){this.a=d},ajb:function ajb(d,e){this.a=d
this.b=e},aj8:function aj8(d){this.a=d},
f1(d){var x
if(d==null)x=""
else x=d===B.e.hU(d)?B.f.k(B.e.dU(d)):B.d.tb(B.e.ap(d,2),A.bP("0$",!0,!1),"")
return x},
aYV(d){var x=A.eg(d.h(0,"graceHours")),w=A.eg(d.h(0,"penaltyPerDay")),v=A.eg(d.h(0,"maxPenaltyPct")),u=x>0,t=u?"Work handed in within "+E.iZ(x,"hour",null)+" after the deadline has no penalty. ":""
if(!J.c(d.h(0,"acceptLate"),!0))return x===0?"Submissions close at the deadline.":t+"After that the assignment closes."
if(w===0||v===0)return t+"Late work is accepted without a penalty."
u=u?"After that":"After the deadline"
return t+u+", each day late takes off "+C.f1(w)+"% of the marks awarded, up to "+C.f1(v)+"%."}},D
J=c[1]
A=c[0]
B=c[2]
E=c[25]
C=a.updateHolder(c[20],C)
D=c[41]
C.lR.prototype={
E(d){var x,w,v,u=null,t=this.c,s=A.f(t.h(0,"ext"))
if(t.h(0,"id")!=null)x=A.cI(["pdf","txt","md","csv"],y.g).m(0,s)||D.pM.m(0,s)
else x=!1
w=A.f(t.h(0,"name"))
v=A.fq(4)
v=A.dk(B.ad,A.a2(s.toUpperCase(),u,u,u,u,D.ahs,u,u,u),B.x,u,u,new A.cF(B.eK,u,u,v,u,u,B.al),u,u,u,D.Tv,u,u,38)
t=t.h(0,"size")
if(t==null)t=0
if(t<1024)t=A.f(t)+" B"
else t=t<1048576?""+B.e.b3(t/1024)+" KB":B.e.ap(t/1048576,1)+" MB"
return A.nA(new C.ajc(this,x,w,A.c4(A.b([v,B.Ll,A.cp(new E.jv(w,t,u),1)],y.e),B.L,B.l,B.o,0,u)))},
yc(d,e){return this.ayj(d,e)},
ayj(d,e){var x=0,w=A.I(y.f),v=1,u=[],t,s,r,q
var $async$yc=A.D(function(f,g){if(f===1){u.push(g)
x=v}for(;;)switch(x){case 0:v=3
x=6
return A.w(e.$0(),$async$yc)
case 6:v=1
x=5
break
case 3:v=2
q=u.pop()
t=A.ae(q)
if(d.e!=null){r=t
A.j1(d,r instanceof A.ik?r.a:"Something went wrong. Please try again.")}x=5
break
case 2:x=1
break
case 5:return A.G(null,w)
case 1:return A.F(u.at(-1),w)}})
return A.H($async$yc,w)}}
var z=a.updateTypes([])
C.ajc.prototype={
$2(d,e){var x,w,v,u=this,t=null,s=y.e,r=A.b([],s)
if(u.b)r.push(E.v6(D.UN,D.al6,new C.aja(u.a,d),t))
x=u.a
if(x.c.h(0,"id")!=null&&x.d==null)r.push(E.v6(D.UV,D.akT,new C.ajb(x,d),t))
x=x.d
if(x!=null)r.push(A.iw(t,t,t,D.V6,t,t,x,t,t,t,"Remove "+u.c))
x=A.fq(8)
w=A.adV(B.cS)
v=u.d
if(e.b<420){s=A.b([v],s)
if(r.length!==0)s.push(A.e6(B.qJ,r,B.aM,0,0))
s=A.aJ(s,B.M,B.l,B.o,0,B.p)}else{s=A.b([A.cp(v,1)],s)
B.c.R(s,r)
s=A.c4(s,B.L,B.l,B.o,0,t)}return A.dk(t,s,B.x,t,t,new A.cF(t,t,w,x,t,t,B.al),t,t,D.tW,D.Tx,t,t,t)},
$S:722}
C.aja.prototype={
$0(){var x=this.a
return x.yc(this.b,new C.aj9(x))},
$S:0}
C.aj9.prototype={
$0(){return $.bK().aIe(this.a.c)},
$S:2}
C.ajb.prototype={
$0(){var x=this.a
return x.yc(this.b,new C.aj8(x))},
$S:0}
C.aj8.prototype={
$0(){return $.bK().Fc(this.a.c)},
$S:2};(function inheritance(){var x=a.inherit,w=a.inheritMany
x(C.lR,A.X)
x(C.ajc,A.hx)
w(A.fr,[C.aja,C.aj9,C.ajb,C.aj8])})()
A.fk(b.typeUniverse,JSON.parse('{"lR":{"X":[],"e":[]}}'))
var y={e:A.V("m<e>"),g:A.V("h"),f:A.V("~")};(function constants(){D.tW=new A.a9(0,0,0,8)
D.Tv=new A.a9(0,5,0,5)
D.Tx=new A.a9(10,10,10,10)
D.uM=new A.bO(61426,"MaterialIcons",null,!1)
D.Uz=new A.bO(58460,"MaterialIcons",null,!0)
D.UN=new A.cQ(D.Uz,18,null,null,null)
D.UV=new A.cQ(D.uM,18,null,null,null)
D.V6=new A.cQ(B.kl,19,null,null,null)
D.a97={jpg:0,jpeg:1,png:2,webp:3}
D.pM=new A.dV(D.a97,4,A.V("dV<h>"))
D.ahs=new A.p(!0,B.b5,null,null,null,null,10.5,B.b1,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null)
D.akT=new A.aS("Download",null,null,null,null,null,null,null,null,null,null)
D.al6=new A.aS("Open",null,null,null,null,null,null,null,null,null,null)})()};
(a=>{a["KaGjxRHF/o4iDiKVzu5/nsu9sJg="]=a.current})($__dart_deferred_initializers__);