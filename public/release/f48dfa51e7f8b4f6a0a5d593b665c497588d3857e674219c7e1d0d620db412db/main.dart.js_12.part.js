((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var B,A={
b6F(d,e,f,g){var x,w=new B.ay($.av,y.B),v=b.G,u=v.document.createElement("input")
u.type="file"
u.multiple=e
x=B.a5(g).i("al<1,h>")
x=f?new B.al(g,new A.aU0(),x).iY(0).bX(0,","):new B.al(g,new A.aU1(),x).bX(0,",")
u.accept=x
u.style.display="none"
if(d)u.setAttribute("capture","environment")
v.document.body.append(u)
v=new A.aU4(new B.bu(w,y.d),u)
u.addEventListener("cancel",B.ig(new A.aU2(v)))
u.addEventListener("change",B.ig(new A.aU3(u,v)))
u.click()
return w},
aSm(d){var x=0,w=B.I(y.C),v,u,t,s,r,q,p,o,n
var $async$aSm=B.D(function(e,f){if(e===1)return B.F(f,w)
for(;;)switch(x){case 0:r=d.files
q=B.b([],y.s)
p=y.v
o=r==null
n=0
case 3:u=o?null:r.length
if(!(n<(u==null?0:u))){x=4
break}t=r.item(n)
u=t.name
x=5
return B.w(B.fo(t.arrayBuffer(),p),$async$aSm)
case 5:s=f
s=new Uint8Array(s,0)
q.push(new A.iG(u,s));++n
x=3
break
case 4:v=q
x=1
break
case 1:return B.G(v,w)}})
return B.H($async$aSm,w)},
iG:function iG(d,e){this.a=d
this.b=e},
aU0:function aU0(){},
aU1:function aU1(){},
aU4:function aU4(d,e){this.a=d
this.b=e},
aU2:function aU2(d){this.a=d},
aU3:function aU3(d,e){this.a=d
this.b=e},
aU_:function aU_(d){this.a=d}}
B=c[0]
A=a.updateHolder(c[16],A)
A.iG.prototype={}
var z=a.updateTypes([])
A.aU0.prototype={
$1(d){return d==="jpg"||d==="jpeg"?"image/jpeg":"image/"+d},
$S:39}
A.aU1.prototype={
$1(d){return"."+d},
$S:39}
A.aU4.prototype={
$1(d){var x=this.a
if((x.a.a&30)===0)x.hG(d)
this.b.remove()},
$S:136}
A.aU2.prototype={
$1(d){return this.a.$1(B.b([],y.s))},
$S:2}
A.aU3.prototype={
$1(d){var x=this.b
A.aSm(this.a).dD(x,new A.aU_(x),y.q)},
$S:43}
A.aU_.prototype={
$1(d){return this.a.$1(B.b([],y.s))},
$S:53};(function inheritance(){var x=a.inherit,w=a.inheritMany
x(A.iG,B.J)
w(B.eg,[A.aU0,A.aU1,A.aU4,A.aU2,A.aU3,A.aU_])})()
var y={s:B.V("m<iG>"),C:B.V("K<iG>"),v:B.V("nG"),d:B.V("bu<K<iG>>"),B:B.V("ay<K<iG>>"),q:B.V("~")}};
(a=>{a["HTctRRWv4ptks0Bzb81Krf/+Zbk="]=a.current})($__dart_deferred_initializers__);