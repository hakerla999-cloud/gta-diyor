#include <math.h>
#include <stdlib.h>
typedef float f;
/* ambient occlusion: nv points, rays per point, nt triangles */
void ao(const f*P,const f*N,int nv,const f*T,int nt,int nr,f maxd,f*out){
  f *E=malloc(sizeof(f)*nt*9);
  for(int t=0;t<nt;t++){const f*a=T+t*9;for(int k=0;k<3;k++){E[t*9+k]=a[k];E[t*9+3+k]=a[3+k]-a[k];E[t*9+6+k]=a[6+k]-a[k];}}
  for(int v=0;v<nv;v++){
    f nx=N[v*3],ny=N[v*3+1],nz=N[v*3+2];
    f tx,ty,tz;if(fabsf(nx)<.8f){tx=0;ty=nz;tz=-ny;}else{tx=-nz;ty=0;tz=nx;}
    f l=1/sqrtf(tx*tx+ty*ty+tz*tz+1e-12f);tx*=l;ty*=l;tz*=l;f bx=ny*tz-nz*ty,by=nz*tx-nx*tz,bz=nx*ty-ny*tx;
    f ox=P[v*3]+nx*.006f,oy=P[v*3+1]+ny*.006f,oz=P[v*3+2]+nz*.006f;int hit=0;
    for(int r=0;r<nr;r++){
      f u=(r+.5f)/nr,ph=r*2.39996323f,s=sqrtf(u),c=sqrtf(1-u);f a=s*cosf(ph),b=s*sinf(ph);
      f dx=tx*a+bx*b+nx*c,dy=ty*a+by*b+ny*c,dz=tz*a+bz*b+nz*c;int h=0;
      for(int t=0;t<nt&&!h;t++){const f*e=E+t*9;
        f px=dy*e[8]-dz*e[7],py=dz*e[6]-dx*e[8],pz=dx*e[7]-dy*e[6];f det=e[3]*px+e[4]*py+e[5]*pz;if(fabsf(det)<1e-12f)continue;f id=1/det;
        f sx=ox-e[0],sy=oy-e[1],sz=oz-e[2];f uu=(sx*px+sy*py+sz*pz)*id;if(uu<0||uu>1)continue;
        f qx=sy*e[5]-sz*e[4],qy=sz*e[3]-sx*e[5],qz=sx*e[4]-sy*e[3];f vv=(dx*qx+dy*qy+dz*qz)*id;if(vv<0||uu+vv>1)continue;
        f d=(e[6]*qx+e[7]*qy+e[8]*qz)*id;if(d>1e-4f&&d<maxd)h=1;}
      hit+=h;}
    out[v]=1-(f)hit/nr;}
  free(E);}
/* farthest hit along rays from one origin */
void far_hit(const f*O,const f*D,int nr,const f*T,int nt,f*out){
  for(int r=0;r<nr;r++){f best=0;f dx=D[r*3],dy=D[r*3+1],dz=D[r*3+2];
    for(int t=0;t<nt;t++){const f*a=T+t*9;f e1[3]={a[3]-a[0],a[4]-a[1],a[5]-a[2]},e2[3]={a[6]-a[0],a[7]-a[1],a[8]-a[2]};
      f px=dy*e2[2]-dz*e2[1],py=dz*e2[0]-dx*e2[2],pz=dx*e2[1]-dy*e2[0];f det=e1[0]*px+e1[1]*py+e1[2]*pz;if(fabsf(det)<1e-12f)continue;f id=1/det;
      f sx=O[0]-a[0],sy=O[1]-a[1],sz=O[2]-a[2];f u=(sx*px+sy*py+sz*pz)*id;if(u<0||u>1)continue;
      f qx=sy*e1[2]-sz*e1[1],qy=sz*e1[0]-sx*e1[2],qz=sx*e1[1]-sy*e1[0];f v=(dx*qx+dy*qy+dz*qz)*id;if(v<0||u+v>1)continue;
      f d=(e2[0]*qx+e2[1]*qy+e2[2]*qz)*id;if(d>best)best=d;}
    out[r]=best;}}
