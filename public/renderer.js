// Camera space uses +Y down and looks along -Z. Interpolate reciprocal
// distance in screen space to keep depth correct on sloping surfaces.
const near=3
const {sin,cos,hypot,PI}=Math
function mesh(n,profile,phase=0){
 const points=[],faces=[]
 for(const [y,r] of profile){
  const start=points.length
  for(let i=0;i<n;i++){
   const a=i*2*PI/n+phase
   points.push([r*cos(a),y,r*sin(a)])
   if(start){
    const p=start+i,q=start+(i+1)%n
    faces.push(p-n,p,q,q,q-n,p-n)
   }
  }
 }
 return {points,faces}
}
const sphere=mesh(14,Array.from({length:11},(_,i)=>[-cos(i*PI/10),sin(i*PI/10)]))
const bead=mesh(7,[[-1,0],[-.6,.8],[0,1],[.6,.8],[1,0]])
const roof=mesh(4,[[-1,0],[-1,.3*Math.SQRT2],[1,Math.SQRT2],[1,0]],PI/4)
const tube=mesh(10,[[-1,0],[-1,1],[1,1],[1,0]])
const cone=mesh(12,[[-1,0],[1,1],[1,0]])
const cube=mesh(4,[[-1,0],[-1,Math.SQRT2],[1,Math.SQRT2],[1,0]],PI/4)
const scratch=sphere.points.length*3
const projected=new Float64Array(scratch+12),camera=new Float64Array(scratch)

export class Renderer{
 constructor(width,height,data){
  this.density=1
  this.width=width
  this.height=height
  this.pixels=new Uint32Array(data.buffer)
  this.depth=new Float32Array(width*height)
 }
 clear(){
  this.pixels.fill(0)
  this.depth.fill(-Infinity)
 }
 lens(cx,cy,focal,pan=0,tilt=0,seatX=0,seatZ=0){
  this.seatX=seatX
  this.seatZ=seatZ
  const a=cos(pan),b=sin(pan),c=cos(tilt),d=sin(tilt)
  this.rotation=[a,0,-b,-b*d,c,-a*d,b*c,d,a*c]
  this.cx=cx*this.density
  this.cy=cy*this.density
  this.focal=focal*this.density
 }
 // Project a world-space marker through the same camera as the mesh.
 marker(x,y,z){
  const m=this.rotation
  x-=this.seatX
  z+=this.seatZ
  const depth=-(m[6]*x+m[7]*y+m[8]*z)
  const s=this.focal/this.density/Math.max(near,depth)
  return {x:this.cx/this.density+(m[0]*x+m[1]*y+m[2]*z)*s,
   y:this.cy/this.density+(m[3]*x+m[4]*y+m[5]*z)*s,s}
 }
 // Translation in camera coordinates, followed by local model rotations.
 view(x,y,z,yaw=0,pitch=0,scale=1){
  x-=this.seatX
  z+=this.seatZ
  const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch)
  const local=[a,0,-b,b*d,c,a*d,b*c,-d,a*c]
  const m=this.rotation
  this.origin=[]
  this.axes=[]
  for(let i=0;i<9;i+=3){
   this.origin.push(m[i]*x+m[i+1]*y+m[i+2]*z)
   for(let j=0;j<3;j++)this.axes.push(scale*(m[i]*local[j]+m[i+1]*local[j+3]+m[i+2]*local[j+6]))
  }
 }
 project(k,x,y,z){
  const inv=-1/z
  projected[k]=this.cx+x*this.focal*inv
  projected[k+1]=this.cy+y*this.focal*inv
  projected[k+2]=inv
 }
 shape(model,color,x,y,z,w,h,l,basis){
  const m=this.axes,[ox,oy,oz]=this.origin,v=camera
  let k=0
  for(const point of model.points){
   let a=point[0]*w,b=point[1]*h,c=point[2]*l
   if(basis){
    const [i,j,k,u,v,r,p,q,t]=basis
    const X=a*i+b*u+c*p,Y=a*j+b*v+c*q
    c=a*k+b*r+c*t;a=X;b=Y
   }
   a+=x;b+=y;c+=z
   const X=ox+m[0]*a+m[1]*b+m[2]*c
   const Y=oy+m[3]*a+m[4]*b+m[5]*c
   const Z=oz+m[6]*a+m[7]*b+m[8]*c
   if(Z<=-near)this.project(k,X,Y,Z)
   v[k++]=X;v[k++]=Y;v[k++]=Z
  }
  const faces=model.faces
  for(let f=0;f<faces.length;f+=3){
   const i=faces[f]*3,j=faces[f+1]*3,k=faces[f+2]*3
   if(Math.min(v[i+2],v[j+2],v[k+2])>-near)continue
   const ax=v[j]-v[i],ay=v[j+1]-v[i+1],az=v[j+2]-v[i+2]
   const bx=v[k]-v[i],by=v[k+1]-v[i+1],bz=v[k+2]-v[i+2]
   const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
   if(nx*v[i]+ny*v[i+1]+nz*v[i+2]>=0)continue
   const light=(-.45*nx-.74*ny+.5*nz)/Math.sqrt(nx*nx+ny*ny+nz*nz)
   if(Math.max(v[i+2],v[j+2],v[k+2])<=-near)this.triangle(i,j,k,color,light)
   else this.clip(i,j,k,color,light)
  }
 }
 // Faces crossing the eye plane can become a triangle or a quad.
 clip(i,j,k,color,light){
  const v=camera
  let n=scratch,a=k
  for(const b of [i,j,k]){
   const inside=v[b+2]<=-near
   if(inside!==(v[a+2]<=-near)){
    const t=(-near-v[a+2])/(v[b+2]-v[a+2])
    this.project(n,v[a]+t*(v[b]-v[a]),v[a+1]+t*(v[b+1]-v[a+1]),-near)
    n+=3
   }
   if(inside){
    this.project(n,v[b],v[b+1],v[b+2])
    n+=3
   }
   a=b
  }
  for(let b=scratch+6;b<n;b+=3)this.triangle(scratch,b-3,b,color,light)
 }
 triangle(i,j,k,color,light){
  const p=projected,x=p[i],y=p[i+1],z=p[i+2]
  const ax=p[j]-x,ay=p[j+1]-y,az=p[j+2]-z,bx=p[k]-x,by=p[k+1]-y,bz=p[k+2]-z
  const nz=ax*by-ay*bx
  if(nz<=.00001)return
  const W=this.width
  const left=Math.max(0,Math.ceil(Math.min(x,p[j],p[k]))),right=Math.min(W-1,Math.floor(Math.max(x,p[j],p[k])))
  const top=Math.max(0,Math.ceil(Math.min(y,p[j+1],p[k+1]))),bottom=Math.min(this.height-1,Math.floor(Math.max(y,p[j+1],p[k+1])))
  if(left>right||top>bottom)return
  const shade=light>.82?1.09:light>.34?1:light>-.12?.84:.65
  const rgb=0xff000000|Math.min(255,(color>>16)*shade)|Math.min(255,((color>>8)&255)*shade)<<8|Math.min(255,(color&255)*shade+12*(1-shade))<<16
  for(let row=top;row<=bottom;row++){
   let u=(left-x)*by-(row-y)*bx,v=(row-y)*ax-(left-x)*ay
   for(let col=left;col<=right;col++,u+=by,v-=ay){
    if(u<-.00001||v<-.00001||u+v>nz+.00001)continue
    const index=row*W+col,depth=z+(u*az+v*bz)/nz
    if(depth>this.depth[index]){
     this.depth[index]=depth
     this.pixels[index]=rgb
    }
   }
  }
 }
 ball(color,x,y,z,w,h=w,l=w){this.shape(w<=6?bead:sphere,color,x,y,z,w,h,l)}
 roof(color,y,w,l){this.shape(roof,color,0,y,0,w,18,l)}
 box(color,x,y,z,w,h,l){this.shape(cube,color,x,y,z,w/2,h/2,l/2)}
 cone(color,x,y,z,r,h){this.shape(cone,color,x,y,z,r,h/2,r)}
 drum(color,x,y,z,r,h){this.shape(tube,color,x,y,z,r,h/2,r)}
 rod(color,r,x,y,z,X,Y,Z){
  const length=hypot(X-x,Y-y,Z-z)
  if(!length)return
  const a=(X-x)/length,b=(Y-y)/length,c=(Z-z)/length
  const d=hypot(a,b),i=d?b/d:1,j=d?-a/d:0
  this.shape(tube,color,(x+X)/2,(y+Y)/2,(z+Z)/2,r,length/2,r,[i,j,0,a,b,c,j*c,-i*c,d])
 }
}
