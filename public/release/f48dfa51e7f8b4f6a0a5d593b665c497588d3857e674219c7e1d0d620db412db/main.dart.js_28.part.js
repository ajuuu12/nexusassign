((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var J,A,C,F,E,G,H,B={DG:function DG(d,e,f,g,h){var _=this
_.c=d
_.d=e
_.e=f
_.f=g
_.a=h},aj0:function aj0(){},aiZ:function aiZ(d,e,f,g,h,i){var _=this
_.a=d
_.b=e
_.c=f
_.d=g
_.e=h
_.f=i},aj_:function aj_(){},aj1:function aj1(d,e){this.a=d
this.b=e},aj2:function aj2(d){this.a=d},aj3:function aj3(d){this.a=d},aj4:function aj4(d){this.a=d}},D
J=c[1]
A=c[0]
C=c[2]
F=c[16]
E=c[19]
G=c[20]
H=c[41]
B=a.updateHolder(c[11],B)
D=c[44]
B.DG.prototype={
E(d){var x,w,v,u,t,s,r,q,p,o,n=this,m=null,l=$.dB(),k=l.c.h(0,"maxFileMb"),j=A.ef(k==null?20:k),i=A.abZ(l.c.h(0,"maxUploadMb")),h=n.e
if(h.length===0){l=l.c.h(0,"types")
if(l==null)l=[]
h=A.ct(l,!0,y.w)}l=A.a5(h).i("aG<1>")
x=A.Y(new A.aG(h,new B.aj0(),l),l.i("B.E"))
w=new B.aiZ(n,x,h,d,j,i)
l=y.u
k=A.b([],l)
if(i!=null)k.push(new A.aA(H.tU,A.a4("Up to "+A.f(i)+" MB total per upload.",m,m,m,m,C.ak,m,m,m),m))
for(v=n.c,u=J.c7(v),t=u.ga9(v),s=y.w,r=y.b;t.q();){q=t.gO()
p=q.a
o=C.d.m(p,".")?C.c.gaq(p.split(".")).toLowerCase():""
k.push(new G.lR(A.am(["name",p,"ext",o,"size",q.b.length],s,r),new B.aj1(n,q),m))}l=A.b([E.WJ(D.Vd,A.a4(u.gaf(v)?n.f:"Add more files",m,m,m,m,m,m,m,m),new B.aj2(w))],l)
if(x.length!==0)l.push(E.WJ(D.UQ,D.alL,new B.aj3(w)))
if(x.length!==0&&A.a7(d,C.b2,y.A).w.a.a<1024)l.push(E.WJ(D.UY,D.alx,new B.aj4(w)))
k.push(A.e6(C.aB,l,C.aM,8,8))
return A.aJ(k,C.M,C.l,C.o,0,C.p)}}
var z=a.updateTypes([])
B.aj0.prototype={
$1(d){return C.c.m(A.b(["jpg","jpeg","png","webp"],y.x),d)},
$S:29}
B.aiZ.prototype={
a9g(d,e){var x=0,w=A.I(y.v),v,u=this,t,s,r,q,p,o,n,m,l,k,j,i,h,g,f
var $async$$2$camera$pictures=A.D(function(a0,a1){if(a0===1)return A.F(a1,w)
for(;;)switch(x){case 0:g=e?u.b:u.c
x=3
return A.w(F.b6F(d,!d,e,g),$async$$2$camera$pictures)
case 3:f=a1
g=u.d
if(g.e==null){x=1
break}t=u.a
s=t.c
r=A.Y(s,y.z)
for(q=J.b8(f),p=u.f,o=p!=null,n=u.e,m=n*1048576,l=u.c,n=A.f(n),k=null;q.q();){j=q.gO()
i=j.a
if(!C.c.m(l,C.d.m(i,".")?C.c.gaq(i.split(".")).toLowerCase():""))k='"'+i+'" is not an accepted file type. Use JPG, PNG or WebP for photos.'
else{h=j.b.length
if(h>m)k='"'+i+'" is larger than '+n+" MB."
else if(h===0)k='"'+i+'" is empty.'
else if(r.length>=10)k="You can add up to 10 files."
else if(o&&C.c.jd(r,h,new B.aj_())>p*1e6)k="The total upload must be "+A.f(p)+" MB or less. Choose fewer or smaller files."
else r.push(j)}}if(k!=null&&g.e!=null)A.j0(g,k)
if(r.length!==J.c6(s))t.d.$1(r)
case 1:return A.G(v,w)}})
return A.H($async$$2$camera$pictures,w)},
$2$camera$pictures(d,e){return this.a9g(d,e)},
$0(){return this.$2$camera$pictures(!1,!1)},
$1$pictures(d){return this.$2$camera$pictures(!1,d)},
$S:723}
B.aj_.prototype={
$2(d,e){return d+e.b.length},
$S:238}
B.aj1.prototype={
$0(){var x=this.a,w=A.Y(x.c,y.z)
C.c.H(w,this.b)
return x.d.$1(w)},
$S:0}
B.aj2.prototype={
$0(){return this.a.$0()},
$S:0}
B.aj3.prototype={
$0(){return this.a.$1$pictures(!0)},
$S:0}
B.aj4.prototype={
$0(){return this.a.$2$camera$pictures(!0,!0)},
$S:0};(function inheritance(){var x=a.inherit,w=a.inheritMany
x(B.DG,A.X)
w(A.eg,[B.aj0,B.aiZ])
x(B.aj_,A.hw)
w(A.fr,[B.aj1,B.aj2,B.aj3,B.aj4])})()
A.fk(b.typeUniverse,JSON.parse('{"DG":{"X":[],"e":[]}}'))
var y={x:A.V("m<h>"),u:A.V("m<e>"),A:A.V("ey"),z:A.V("iG"),w:A.V("h"),b:A.V("@"),v:A.V("~")};(function constants(){D.UH=new A.bQ(62109,"MaterialIcons",null,!1)
D.UQ=new A.cQ(D.UH,18,null,null,null)
D.UG=new A.bQ(62107,"MaterialIcons",null,!1)
D.UY=new A.cQ(D.UG,18,null,null,null)
D.Us=new A.bQ(57521,"MaterialIcons",null,!1)
D.Vd=new A.cQ(D.Us,18,null,null,null)
D.alx=new A.aL("Take photo",null,null,null,null,null,null,null,null,null,null)
D.alL=new A.aL("Add photos",null,null,null,null,null,null,null,null,null,null)})()};
(a=>{a["K0IWNlIHHHktoxzzxQzWNR3Rv0Q="]=a.current})($__dart_deferred_initializers__);