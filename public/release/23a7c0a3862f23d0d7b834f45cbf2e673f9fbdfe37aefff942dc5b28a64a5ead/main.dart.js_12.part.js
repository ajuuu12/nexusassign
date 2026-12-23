((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var B,A={
b6N(d,e,f,g){var x,w=new B.ay($.av,y.B),v=b.G,u=v.document.createElement("input")
u.type="file"
u.multiple=e
x=B.a5(g).i("al<1,h>")
x=f?new B.al(g,new A.aUf(),x).iY(0).bX(0,","):new B.al(g,new A.aUg(),x).bX(0,",")
u.accept=x
u.style.display="none"
if(d)u.setAttribute("capture","environment")
v.document.body.append(u)
v=new A.aUj(new B.bu(w,y.d),u)
u.addEventListener("cancel",B.ih(new A.aUh(v)))
u.addEventListener("change",B.ih(new A.aUi(u,v)))
u.click()
return w},
aSv(d){var x=0,w=B.I(y.C),v,u,t,s,r,q,p,o,n
var $async$aSv=B.D(function(e,f){if(e===1)return B.F(f,w)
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
return B.w(B.fo(t.arrayBuffer(),p),$async$aSv)
case 5:s=f
s=new Uint8Array(s,0)
q.push(new A.iG(u,s));++n
x=3
break
case 4:v=q
x=1
break
case 1:return B.G(v,w)}})
return B.H($async$aSv,w)},
iG:function iG(d,e){this.a=d
this.b=e},
aUf:function aUf(){},
aUg:function aUg(){},
aUj:function aUj(d,e){this.a=d
this.b=e},
aUh:function aUh(d){this.a=d},
aUi:function aUi(d,e){this.a=d
this.b=e},
aUe:function aUe(d){this.a=d}}
B=c[0]
A=a.updateHolder(c[16],A)
A.iG.prototype={}
var z=a.updateTypes([])
A.aUf.prototype={
$1(d){return d==="jpg"||d==="jpeg"?"image/jpeg":"image/"+d},
$S:39}
A.aUg.prototype={
$1(d){return"."+d},
$S:39}
A.aUj.prototype={
$1(d){var x=this.a
if((x.a.a&30)===0)x.hG(d)
this.b.remove()},
$S:136}
A.aUh.prototype={
$1(d){return this.a.$1(B.b([],y.s))},
$S:3}
A.aUi.prototype={
$1(d){var x=this.b
A.aSv(this.a).dD(x,new A.aUe(x),y.q)},
$S:43}
A.aUe.prototype={
$1(d){return this.a.$1(B.b([],y.s))},
$S:53};(function inheritance(){var x=a.inherit,w=a.inheritMany
x(A.iG,B.J)
w(B.e8,[A.aUf,A.aUg,A.aUj,A.aUh,A.aUi,A.aUe])})()
var y={s:B.V("m<iG>"),C:B.V("K<iG>"),v:B.V("nG"),d:B.V("bu<K<iG>>"),B:B.V("ay<K<iG>>"),q:B.V("~")}};
(a=>{a["g7+XdDhIxIKfLCKTir1ehef1csU="]=a.current})($__dart_deferred_initializers__);