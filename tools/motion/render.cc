#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <vector>
using namespace std;
struct V{double x,y,z;V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}V operator*(double k)const{return{x*k,y*k,z*k};}};
double dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
V unit(V a){return a*(1/sqrt(max(1e-10,dot(a,a))));}
V mix(V a,V b,double t){return a*(1-t)+b*t;}
constexpr int N=288;
double z[N*N],sc,cx,cy;
uint8_t g[N*N*3];
V light=unit({-.58,-.78,1.35}), rim=unit({1.,-.45,-.35}),halfL=unit(light+V{0,0,1});
double sq(double a){return a*a;}
double X(int i){return (i-(N-1)*.5)/sc+cx;}double Y(int i){return (i-(N-1)*.5)/sc+cy;}
double px(double i){return (i-cx)*sc+(N-1)*.5;}double py(double i){return (i-cy)*sc+(N-1)*.5;}
int channel(double v){return int(clamp(v,0.,255.)+.5);}
void color(int i,double l){g[3*i]=channel(l*.98-.9);g[3*i+1]=channel(l);g[3*i+2]=channel(l*1.029+1.);}
double shade(V n,double base){return base*(.41+.58*max(0.,dot(n,light))+.18*max(0.,dot(n,rim)))+14*pow(max(0.,dot(n,halfL)),20);}
void bg(const vector<V>&p,double floor){
 for(int j=0;j<N;j++)for(int i=0;i<N;i++){
  int k=j*N+i;z[k]=-1e9; double x=X(i),y=Y(j),u=(i-N*.50)/N,v=(j-N*.58)/N;
  double bl=1/(1+exp(-(y-floor+28)*.125));
  double l=(25+10*exp(-8*u*u-2*v*v))*(1-bl)+(33+21*exp(-4*u*u-3*v*v))*bl;
  double sh=0;
  if(y>floor-25) for(int h:{1,2,4,6,8,10}){
   V b=p[h];double up=clamp(floor-b.y,0.,110.);
   sh+=exp(-sq((x-b.x-4-up*.10)/(8+up*.19))-sq((y-floor-b.z*.15-2)/(2.4+up*.067)))*(1-up*.008);
  }
  color(k,l*(1-min(.50,sh*.26)));
 }
}
void ell(V c,V e,V b,V d,double a,double r,double s,double grey){
 e=unit(e);b=unit(b);d=unit(d);
 double rx=sqrt(sq(a*e.x)+sq(r*b.x)+sq(s*d.x)),ry=sqrt(sq(a*e.y)+sq(r*b.y)+sq(s*d.y));
 double h=e.z/a,k=b.z/r,l=d.z/s,A=h*h+k*k+l*l;
 for(int j=max(0,(int)floor(py(c.y-ry)));j<=min(N-1,(int)ceil(py(c.y+ry)));j++){
  const double yy=Y(j)-c.y;
  for(int i=max(0,(int)floor(px(c.x-rx)));i<=min(N-1,(int)ceil(px(c.x+rx)));i++){
   double xx=X(i)-c.x,u=(xx*e.x+yy*e.y)/a,v=(xx*b.x+yy*b.y)/r,w=(xx*d.x+yy*d.y)/s;
   double B=u*h+v*k+w*l,C=u*u+v*v+w*w-1,F=B*B-A*C;
   if(F<0)continue;
   double D=(sqrt(F)-B)/A;int o=j*N+i;
   if(D+c.z<z[o])continue;
   z[o]=D+c.z;
   V n=unit(e*((u+h*D)/a)+b*((v+k*D)/r)+d*((w+l*D)/s));
   color(o,shade(n,grey));
  }
 }
}
void orb(V c,double x,double y,double z,double v){ell(c,{1,0,0},{0,1,0},{0,0,1},x,y,z,v);}
void bone(V a,V b,double w,double d,double ex,double v){
 V e=unit(b-a),f=unit(cross(e,{0,0,1}));
 if(dot(f,f)<.5)f=unit(cross(e,{1,0,0}));
 ell(mix(a,b,.5),e,f,cross(e,f),sqrt(dot(b-a,b-a))*.5+ex,w,d,v);
}
void triangle(V a,V b,V c,double col){
 double d=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);
 if(abs(d)<1e-7)return;
 V n=unit(cross(b-a,c-a));if(n.z<0)n=n*(-1);col=shade(n,col);
 for(int j=max(0,(int)floor(py(min({a.y,b.y,c.y}))));j<=min(N-1,(int)ceil(py(max({a.y,b.y,c.y}))));j++)for(int i=max(0,(int)floor(px(min({a.x,b.x,c.x}))));i<=min(N-1,(int)ceil(px(max({a.x,b.x,c.x}))));i++){
  double x=X(i)-c.x,y=Y(j)-c.y,u=((b.y-c.y)*x+(c.x-b.x)*y)/d,v=((c.y-a.y)*x+(a.x-c.x)*y)/d,w=1-u-v;
  if(min({u,v,w})<-.0001)continue;
  double zz=u*a.z+v*b.z+w*c.z;int k=j*N+i;
  if(zz<z[k])continue;
  z[k]=zz;color(k,col);
 }
}
void quad(V a,V b,V c,V d,double q){triangle(a,b,c,q);triangle(a,c,d,q);}
void box(double x0,double y0,double x1,double y1,double z0,double z1,double c){
 auto p=[](double x,double y,double z){return V{x+z*.24,y+z*.13,z};};
 V a=p(x0,y0,z1),b=p(x1,y0,z1),d=p(x0,y1,z1),g=p(x1,y1,z1);
 V A=p(x0,y0,z0),B=p(x1,y0,z0),D=p(x0,y1,z0),G=p(x1,y1,z0);
 quad(a,b,g,d,c);quad(A,B,b,a,c*1.20);quad(a,A,D,d,c*.9);quad(B,b,g,G,c*.83);
}
void props(int p){
 switch(p){
 case 1:box(68,95,131,98,-21,16,91);box(69,61,74,97,-21,16,81);box(70,98,74,127,-21,15,75);box(122,98,126,127,-21,15,74);break;
 case 2:box(149,95,193,127,-22,15,91);break;
 case 3:box(61,23,69,128,-24,10,87);break;
 case 4:box(192,22,201,128,-26,10,85);break;
 case 5:box(172,79,222,86,-25,15,93);box(176,86,181,127,-21,10,73);box(213,86,218,127,-21,10,73);break;
 case 6:box(23,86,56,127,-25,15,89);break;
 case 8:box(43,97,87,103,-26,16,95);box(46,103,50,127,-23,10,71);box(77,103,81,127,-23,10,71);break;
 case 9:box(53,83,117,127,-26,12,88);break;
 case 10:box(44,113,79,127,-25,10,88);break;
 case 11:box(70,54,170,60,-26,15,86);box(73,60,77,127,-24,-12,74);box(162,60,166,127,-24,-12,74);break;
 case 12:box(88,15,171,129,-34,-20,66);break;
 case 13:{
  // A mat on the actual floor plane, with the same projection as the limbs.
  auto w=[](double xx,double ll){double a=-.94,c=cos(a),s=sin(a);
   double d=-xx*s+(ll-60)*c;
   return V{130+xx*c+(ll-60)*s,108+d*.44,d*.90-.15};};
  V a=w(-40,-4),b=w(40,-4),c=w(40,122),d=w(-40,122);
  quad(a,b,c,d,65);quad(a+V{0,2,-1},b+V{0,2,-1},b,a,48);
  quad(b+V{0,2,-1},c+V{0,2,-1},c,b,47);break;
 }
 }
}
void body(const vector<V>& q,int m,double face){
 V h=q[0],s=q[1],p=q[2],sa=q[11],sb=q[12],pa=q[13],pb=q[14];
 V spine=unit(s-p),lat=unit(sa-sb),ch=unit(cross(spine,lat));
 if(ch.z<0)ch=ch*(-1);
 lat=unit(cross(ch,spine));
 auto sides=[&](V a,V el,V ha,V b,V kn,V ft,int j){
  bone(a,el,3.95,4.25,4.6,165);
  orb(el,2.8,2.8,2.9,163);
  bone(mix(el,ha,.035),ha,3.12,3.2,2.5,172);
  V palm=ha+unit(ha-el)*1.05;orb(palm,2.6,2.22,2.8,173);
  bone(b,mix(b,kn,.53),5.33,5.21,6.1,98);
  bone(mix(b,kn,.37),kn,4.52,4.59,3.9,166);
  orb(kn,3.5,3.42,3.62,163);
  bone(mix(kn,ft,.08),ft,3.77,3.96,3.5,169);
  V f=unit(V{face,.02,.37});
  if(m==1)f=unit({.25*j,.035,.95});
  if(m==2)f=unit(ft-kn);
  if(m==3)f=unit({-.4*face,.42,.39});
  V w=unit(cross({0,1,0},f));if(dot(w,w)<.1)w={1,0,0};
  ell(ft+f*3.,f,w,cross(f,w),6.1,2.66,2.6,106);
 };
 sides(sb,q[5],q[6],pb,q[9],q[10],-1);
 double length=sqrt(dot(s-p,s-p));
 ell(mix(p,s,.08),spine,lat,ch,9.9,m==1?10.4:8.35,7.98,101);
 ell(mix(p,s,.43),spine,lat,ch,length*.45+2,m==1?10.3:8.8,8.6,153);
 ell(mix(p,s,.73),spine,lat,ch,length*.30+1.6,m==1?12.1:9.45,8.34,158);
 orb(sa,4.45,4.35,4.45,170);
 orb(sb,4.35,4.26,4.35,157);
 V hs=unit(h-s),hx=unit(cross(hs,{0,0,1})),hz=cross(hs,hx);
 bone(s+spine*1.8,h-hs*4.6,4.15,4.15,2.95,172);
 ell(h,hs,hx,hz,7.6,5.64,5.82,176);
 if(m==0&&abs(face)>.3)orb(h+V{face*4.5,.25,2.0},1.76,1.18,1.64,169);
 sides(sa,q[3],q[4],pa,q[7],q[8],1);
}
int main(){
 int frames,prop,mode;double face,floor;
 if(scanf("%d%d%d%lf%lf%lf%lf%lf",&frames,&prop,&mode,&face,&floor,&sc,&cx,&cy)!=8)return 1;
 vector<V> p(15);
 for(int j=0;j<frames;j++){
  for(auto &v:p)if(scanf("%lf%lf%lf",&v.x,&v.y,&v.z)!=3)return 2;
  bg(p,floor);props(prop);body(p,mode,face);
  fwrite(g,1,sizeof(g),stdout);
 }
}
