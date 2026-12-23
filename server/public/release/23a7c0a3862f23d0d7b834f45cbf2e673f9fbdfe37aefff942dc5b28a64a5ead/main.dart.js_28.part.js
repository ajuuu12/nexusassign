((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var J,A,C,F,E,G,H,B={DH:function DH(d,e,f,g,h){var _=this
_.c=d
_.d=e
_.e=f
_.f=g
_.a=h},aj3:function aj3(){},aj1:function aj1(d,e,f,g,h,i){var _=this
_.a=d
_.b=e
_.c=f
_.d=g
_.e=h
_.f=i},aj2:function aj2(){},aj4:function aj4(d,e){this.a=d
this.b=e},aj5:function aj5(d){this.a=d},aj6:function aj6(d){this.a=d},aj7:function aj7(d){this.a=d}},D
J=c[1]
A=c[0]
C=c[2]
F=c[16]
E=c[19]
G=c[20]
H=c[41]
B=a.updateHolder(c[11],B)
D=c[44]
B.DH.prototype={
E(d){var x,w,v,u,t,s,r,q,p,o,n=this,m=null,l=$.dC(),k=l.c.h(0,"maxFileMb"),j=A.eg(k==null?20:k),i=A.ac0(l.c.h(0,"maxUploadMb")),h=n.e
if(h.length===0){l=l.c.h(0,"types")
if(l==null)l=[]
h=A.ct(l,!0,y.w)}l=A.a5(h).i("aG<1>")
x=A.Y(new A.aG(h,new B.aj3(),l),l.i("B.E"))
w=new B.aj1(n,x,h,d,j,i)
l=y.u
k=A.b([],l)
if(i!=null)k.push(new A.aA(H.tW,A.a2("Up to "+A.f(i)+" MB total per upload.",m,m,m,m,C.ak,m,m,m),m))
for(v=n.c,u=J.c7(v),t=u.gaa(v),s=y.w,r=y.b;t.q();){q=t.gO()
p=q.a
o=C.d.m(p,".")?C.c.gaq(p.split(".")).toLowerCase():""
k.push(new G.lR(A.an(["name",p,"ext",o,"size",q.b.length],s,r),new B.aj4(n,q),m))}l=A.b([E.WL(D.Ve,A.a2(u.gaf(v)?n.f:"Add more files",m,m,m,m,m,m,m,m),new B.aj5(w))],l)
if(x.length!==0)l.push(E.WL(D.US,D.alI,new B.aj6(w)))
if(x.length!==0&&A.a6(d,C.b0,y.A).w.a.a<1024)l.push(E.WL(D.UZ,D.alu,new B.aj7(w)))
k.push(A.e6(C.aB,l,C.aM,8,8))
return A.aJ(k,C.M,C.l,C.o,0,C.p)}}
var z=a.updateTypes([])
B.aj3.prototype={
$1(d){return C.c.m(A.b(["jpg","jpeg","png","webp"],y.x),d)},
$S:29}
B.aj1.prototype={
a9h(d,e){var x=0,w=A.I(y.v),v,u=this,t,s,r,q,p,o,n,m,l,k,j,i,h,g,f
var $async$$2$camera$pictures=A.D(function(a0,a1){if(a0===1)return A.F(a1,w)
for(;;)switch(x){case 0:g=e?u.b:u.c
x=3
return A.w(F.b6N(d,!d,e,g),$async$$2$camera$pictures)
case 3:f=a1
g=u.d
if(g.e==null){x=1
break}t=u.a
s=t.c
r=A.Y(s,y.z)
for(q=J.b5(f),p=u.f,o=p!=null,n=u.e,m=n*1048576,l=u.c,n=A.f(n),k=null;q.q();){j=q.gO()
i=j.a
if(!C.c.m(l,C.d.m(i,".")?C.c.gaq(i.split(".")).toLowerCase():""))k='"'+i+'" is not an accepted file type. Use JPG, PNG or WebP for photos.'
else{h=j.b.length
if(h>m)k='"'+i+'" is larger than '+n+" MB."
else if(h===0)k='"'+i+'" is empty.'
else if(r.length>=10)k="You can add up to 10 files."
else if(o&&C.c.jd(r,h,new B.aj2())>p*1e6)k="The total upload must be "+A.f(p)+" MB or less. Choose fewer or smaller files."
else r.push(j)}}if(k!=null&&g.e!=null)A.j1(g,k)
if(r.length!==J.c6(s))t.d.$1(r)
case 1:return A.G(v,w)}})
return A.H($async$$2$camera$pictures,w)},
$2$camera$pictures(d,e){return this.a9h(d,e)},
$0(){return this.$2$camera$pictures(!1,!1)},
$1$pictures(d){return this.$2$camera$pictures(!1,d)},
$S:723}
B.aj2.prototype={
$2(d,e){return d+e.b.length},
$S:238}
B.aj4.prototype={
$0(){var x=this.a,w=A.Y(x.c,y.z)
C.c.H(w,this.b)
return x.d.$1(w)},
$S:0}
B.aj5.prototype={
$0(){return this.a.$0()},
$S:0}
B.aj6.prototype={
$0(){return this.a.$1$pictures(!0)},
$S:0}
B.aj7.prototype={
$0(){return this.a.$2$camera$pictures(!0,!0)},
$S:0};(function inheritance(){var x=a.inherit,w=a.inheritMany
x(B.DH,A.X)
w(A.e8,[B.aj3,B.aj1])
x(B.aj2,A.hx)
w(A.fr,[B.aj4,B.aj5,B.aj6,B.aj7])})()
A.fk(b.typeUniverse,JSON.parse('{"DH":{"X":[],"e":[]}}'))
var y={x:A.V("m<h>"),u:A.V("m<e>"),A:A.V("ey"),z:A.V("iG"),w:A.V("h"),b:A.V("@"),v:A.V("~")};(function constants(){D.UJ=new A.bO(62109,"MaterialIcons",null,!1)
D.US=new A.cQ(D.UJ,18,null,null,null)
D.UI=new A.bO(62107,"MaterialIcons",null,!1)
D.UZ=new A.cQ(D.UI,18,null,null,null)
D.Ut=new A.bO(57521,"MaterialIcons",null,!1)
D.Ve=new A.cQ(D.Ut,18,null,null,null)
D.alu=new A.aS("Take photo",null,null,null,null,null,null,null,null,null,null)
D.alI=new A.aS("Add photos",null,null,null,null,null,null,null,null,null,null)})()};
(a=>{a["nRmOJlfyB3oQCHuGMcHdSGvpd6g="]=a.current})($__dart_deferred_initializers__);