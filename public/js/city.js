/* GSM website: the market street in the opening journey.
   Surfaces, windows, trees and signs are all generated in code, so there is nothing extra to download. */
(function () {
  'use strict';
  var G, sub, cross, norm;

  /* ---------- surface textures: 8 layers, each holding surface direction, shade and roughness ---------- */
  var MAT_FS = [
    'in vec2 v;out vec4 o;uniform int uL,uO;',
    'float hs(vec2 p){p=fract((p+float(uL)*7.31)*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.7);}',
    'float pn(vec2 p,float r){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(mod(i,r)),hs(mod(i+vec2(1,0),r)),f.x),mix(hs(mod(i+vec2(0,1),r)),hs(mod(i+vec2(1,1),r)),f.x),f.y);}',
    'float pf(vec2 p,float r){float a=.5,s=0.;for(int i=0;i<uO;i++){s+=a*pn(p,r);p*=2.;r*=2.;a*=.5;}return s;}',
    'float crack(vec2 u,float r,float w){float d=abs(pf(u*r,r)-.5);return (1.-smoothstep(0.,w,d))*smoothstep(.45,.62,pn(u*3.,3.));}',
    'vec3 M(vec2 u){float h=0.,a=.5,r=.9;',
    ' if(uL==0){float n=pf(u*5.,5.),g=pf(u*40.,40.),k=crack(u,4.,.010);float st=pf(vec2(u.x*9.,u.y*2.),1.);h=n*.5+g*.22-k*.5;a=.5+(n-.5)*.34+(g-.5)*.12-k*.16;r=.86;}',
    ' else if(uL==1){vec2 b=u*vec2(8.,24.);float w=floor(b.y);b.x+=.5*mod(w,2.);vec2 id=vec2(mod(floor(b.x),8.),w),f=fract(b);float d=min(min(f.x,1.-f.x)*3.,min(f.y,1.-f.y));float wob=(pn(u*64.,64.)-.5)*.10;float m=smoothstep(.07,.17,d+wob);float n=pf(u*32.,32.);h=m*(.75+.25*hs(id))+n*.22;a=mix(.66,.30+.34*hs(id+3.)+(n-.5)*.22,m);r=.9;}',
    ' else if(uL==2){float n=pf(u*4.,4.),g=pf(u*48.,48.),k=crack(u,5.,.009);vec2 j=abs(fract(u*2.)-.5);float l=smoothstep(.488,.496,max(j.x,j.y));float w=smoothstep(.50,.62,n);h=g*.25+n*.2-k*.4-l*.6;a=.5+(n-.5)*.42+(g-.5)*.12-k*.16-l*.16-w*.05;r=mix(.92,.55,w);}',
    ' else if(uL==3){float g=pn(u*150.,150.),g2=pn(u*90.,90.),n=pf(u*4.,4.),k=crack(u,3.,.007);float s=smoothstep(.62,.9,g);h=s*.55+g2*.2-k*.8;a=.42+s*.28+(n-.5)*.35-k*.24+(g2-.5)*.1;r=.82-s*.2;}',
    ' else if(uL==4){vec2 b=u*vec2(6.,6.);float w=floor(b.y);b.x+=.5*mod(w,2.);vec2 id=vec2(mod(floor(b.x),6.),w),f=abs(fract(b)-.5);float m=1.-smoothstep(.462,.488,max(f.x,f.y));float n=pf(u*24.,24.);h=m*(.8+.2*hs(id))+n*.12;a=mix(.27,.44+.18*hs(id+9.)+(n-.5)*.18,m);r=.8;}',
    ' else if(uL==5){vec2 b=vec2(u.x,u.y*5.);float w=floor(b.y),f=fract(b.y);float g=pf(vec2(u.x*3.+hs(vec2(w,1.))*3.,u.y*60.),60.),e=min(f,1.-f);float m=smoothstep(.0,.035,e);float kn=pf(vec2(u.x*6.,u.y*18.),6.);h=m*.7+g*.26;a=mix(.18,.40+.16*hs(vec2(w,5.))+(g-.5)*.52+(kn-.5)*.18,m);r=.48+g*.3;}',
    ' else if(uL==6){float w=.5+.5*sin(u.x*6.28318*12.);float n=pf(u*6.,6.);h=w;a=.42+w*.13+(n-.5)*.3;r=.42+n*.3;}',
    ' else{vec2 b=u*48.;float w=.5+.5*sin(b.x*6.28318),q=.5+.5*sin(b.y*6.28318);float c=mod(floor(b.x*2.)+floor(b.y*2.),2.);h=mix(w,q,c)*.6+pf(u*6.,6.)*.6;a=.46+.08*mix(w,q,c)+(pf(u*5.,5.)-.5)*.18;r=.95;}',
    ' return vec3(h,a,r);}',
    /* first pass: height (in two bytes), shade, roughness */
    'void main(){vec3 m=M(v);float h=clamp(m.x*.5+.25,0.,.9999)*255.;o=vec4(floor(h)/255.,fract(h),clamp(m.y,0.,1.),clamp(m.z,0.,1.));}'].join('\n');
  /* second pass: turn height into surface direction */
  var NRM_FS = ['in vec2 v;out vec4 o;uniform int uL;uniform sampler2D uSrc;',
    'float H(ivec2 p){vec2 h=texelFetch(uSrc,p&511,0).rg;return (h.x*255.+h.y)/255.*2.;}',
    'void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 m=texelFetch(uSrc,p,0);float k=uL==1?1.3:uL==4?1.2:uL==5?.7:uL==6?1.6:uL==3?1.:uL==7?.5:.9;',
    ' vec2 g=vec2(H(p+ivec2(1,0))-H(p-ivec2(1,0)),H(p+ivec2(0,1))-H(p-ivec2(0,1)))*k*2.4;vec3 n=normalize(vec3(-g,1.));o=vec4(n.xy*.5+.5,m.b,m.a);}'].join('\n');

  var VS = [
    'layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in vec4 aU;',
    'uniform mat4 uVP,uLP;uniform vec4 uOff;uniform vec2 uRot;out vec3 vP,vN,vC;out vec4 vU,vL;invariant gl_Position;',
    'vec3 R(vec3 a){return vec3(a.x*uRot.x+a.z*uRot.y,a.y,-a.x*uRot.y+a.z*uRot.x);}',
    'void main(){vec3 p=R(aP)*uOff.w+uOff.xyz;vP=p;vN=R(aN);vC=aC;vU=aU;vL=uLP*vec4(p+vN*.09,1.);gl_Position=uVP*vec4(p,1.);}'].join('\n');
  var DEPTH_FS = 'in vec3 vP,vN,vC;in vec4 vU,vL;uniform sampler2D uLf;out vec4 o;void main(){int m=int(vU.z+.5);if(m==17&&texture(uLf,vU.xy).a<.42)discard;if(m==12)discard;o=vec4(0.);}';

  var FS = [
    'in vec3 vP,vN,vC;in vec4 vU,vL;out vec4 o;precision highp sampler2DArray;',
    'uniform vec3 uEye,uSun,uPage;uniform vec4 uHb;uniform sampler2DShadow uSh;uniform sampler2DArray uMt;uniform sampler2D uHt,uSg,uLf;uniform float uT,uPhone,uTex,uPin;uniform ivec3 uK;',
    'float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float ign(){return fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));}',
    'vec3 skyc(vec3 d){float s=max(dot(d,uSun),0.),y=clamp(d.y,0.,1.);vec3 c=mix(vec3(1.02,.80,.58),vec3(.42,.58,.82),pow(y,.5));return c+vec3(1.,.55,.22)*(pow(s,5.)*.42+pow(s,120.)*2.2);}',
    'vec3 env(vec3 d){float g=smoothstep(-.02,.10,d.y);vec3 b=mix(vec3(.30,.22,.16),vec3(.34,.27,.22),step(.5,fract(d.y*9.)));return mix(b*.8,skyc(vec3(d.x,abs(d.y),d.z)),smoothstep(.10,.34,d.y+.06*sin(d.z*14.)))*mix(.55,1.,g);}',
    'float box(vec2 p,vec2 a,vec2 b){vec2 w=fwidth(p)*.75+1e-4;vec2 e=smoothstep(a-w,a+w,p)*(1.-smoothstep(b-w,b+w,p));return e.x*e.y;}',
    'float in2(vec2 p,vec2 a,vec2 b){vec2 e=step(a,p)*step(p,b);return e.x*e.y;}',
    'float shadow(float j){vec3 l=vL.xyz/vL.w*.5+.5;if(l.x<0.||l.x>1.||l.y<0.||l.y>1.||l.z>1.)return 1.;float s=0.,a=j*6.28318;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));',
    ' for(int i=0;i<uK.x;i++){float k=(float(i)+.5)/float(uK.x);float q=float(i)*2.39996;s+=textureLod(uSh,vec3(l.xy+r*vec2(cos(q),sin(q))*sqrt(k)*uTex*3.4,l.z-.0007),0.);}return s/float(uK.x);}',
    'float Ht(vec2 p){vec2 q=(p-uHb.xy)/uHb.zw;vec2 e=step(vec2(0.),q)*step(q,vec2(1.));return (1.-textureLod(uHt,q,0.).r)*60.*e.x*e.y;}',
    /* how much open sky a point can see, from a height map of the whole street */
    'float skyvis(vec3 P,vec3 n,float j){float s=0.,w=0.;for(int i=0;i<uK.y;i++){float a=(float(i)+j)*6.28318/float(uK.y);vec2 d=vec2(cos(a),sin(a));float f=clamp(dot(d,n.xz)+.30+.7*max(n.y,0.),0.,1.);float hz=0.;',
    '  for(int k=0;k<uK.z;k++){float r=.5*exp(float(k)*1.15)*(.7+.6*j);float dh=Ht(P.xz+n.xz*.14+d*r)-P.y-.06;hz=max(hz,dh/sqrt(dh*dh+r*r));}s+=f*(1.-hz*.92);w+=f;}',
    ' float cv=Ht(P.xz+n.xz*.12)-P.y;return s/max(w,.01)*mix(1.,.55,smoothstep(.12,1.,cv));}',
    'void main(){',
    ' int m=int(vU.z+.5);float j=ign();',
    ' if(m==12){float r=length(vU.xy);o=vec4(vec3(.05,.035,.04),(1.-smoothstep(.25,1.,r))*.72);return;}',
    ' vec3 V=normalize(uEye-vP),n=normalize(vN);vec3 a=pow(vC,vec3(2.2)),em=vec3(0.);float rough=.9,wrap=0.,met=0.,ds=length(vP-uEye);',
    ' vec3 T=abs(n.y)>.6?vec3(1.,0.,0.):abs(n.x)>.6?vec3(0.,0.,1.):vec3(1.,0.,0.),B=abs(n.y)>.6?vec3(0.,0.,1.):vec3(0.,1.,0.);vec2 w2=abs(n.y)>.6?vP.xz:abs(n.x)>.6?vP.zy:vP.xy;',
    ' int L=-1;float sc=1.,st=1.;vec4 tx=vec4(.5,.5,.5,.9);vec3 gn=n;',
    '#ifdef FAC',
    ' L=m<5?0:1;sc=m<5?.36:.5;',
    '#else',
    ' if(m==21){L=2;sc=.25;}else if(m==2){L=3;sc=.33;}else if(m==8){L=4;sc=.42;}else if(m==10){L=5;sc=.75;st=.55;w2=w2.yx;vec3 t=T;T=B;B=t;}else if(m==22){L=6;sc=.6;}else if(m==5||m==19){L=7;sc=1.4;}else if(m==0){L=0;sc=.5;st=.5;}',
    '#endif',
    ' vec4 tq=texture(uMt,vec3(w2*sc,float(max(L,0))));vec4 sgx=texture(uSg,vU.xy),lfx=texture(uLf,vU.xy);',
    ' if(L>=0){tx=tq;vec2 g=(tx.xy*2.-1.)*st;if(m!=5&&m!=19)n=normalize(n+T*g.x+B*g.y);a*=tx.z*2.;rough=tx.w;}',
    ' float ao=1.,hole=0.;vec3 win=vec3(0.);',
    ' float sh=shadow(j);',
    '#ifdef FAC',
    ' {',
    /* streaks of weather down the walls */
    '  float dr=textureLod(uMt,vec3(vec2(w2.x*.55,w2.y*.035),0.),1.5).z;a*=mix(1.,.66,smoothstep(.52,.74,dr)*smoothstep(0.,.55,fract(vU.y)+.3));a*=mix(.62,1.,smoothstep(0.,.9,vP.y));',
    '  vec3 Tt=abs(gn.x)>.5?vec3(0.,0.,gn.x>0.?-1.:1.):vec3(gn.z>0.?1.:-1.,0.,0.);vec2 id=floor(vU.xy),q=fract(vU.xy),pm=q*vec2(2.9,3.4);float s=vU.w,r=h1(id+s*7.3);',
    '  bool shop=(m==4||m==14)&&id.y<.5;vec2 A=shop?vec2(.16,.14):vec2(.80,.86),Z=shop?vec2(2.74,2.58):vec2(2.10,2.74);float D=shop?.34:.22;',
    '  hole=box(pm,A,Z);',
    '  if(!shop){float sg=(box(pm,vec2(.26,.80),vec2(.74,2.80))+box(pm,vec2(2.16,.80),vec2(2.64,2.80)))*step(.5,fract(s*5.17));vec3 sc2=mix(mix(vec3(.05,.17,.16),vec3(.30,.10,.05),step(.4,fract(s*3.1))),vec3(.10,.17,.30),step(.75,fract(s*3.1)));float lv=fract(pm.y*13.);a=mix(a,sc2*(.45+.75*lv),sg);n=normalize(mix(n,normalize(gn+vec3(0.,.8-1.4*lv,0.)*.6),sg));rough=mix(rough,.6,sg);}',
    '  if(hole>.001){',
    '   vec3 d=-V;vec3 l=vec3(dot(d,Tt),d.y,max(-dot(d,gn),.03));vec2 p=pm+l.xy/l.z*D;float ins=in2(p,A,Z);',
    '   vec3 sl=vec3(dot(uSun,Tt),uSun.y,dot(uSun,gn));float lit=0.;if(sl.z>0.){vec2 e=clamp(p,A,Z)+sl.xy/sl.z*D;lit=in2(e,A,Z)*sh;}',
    '   if(ins<.5){vec3 wn=p.x<A.x?Tt:p.x>Z.x?-Tt:p.y<A.y?vec3(0.,1.,0.):vec3(0.,-1.,0.);win=pow(vC,vec3(2.2))*.85*(vec3(4.2,2.6,1.35)*max(dot(wn,uSun),0.)*sh+vec3(.20,.19,.22)*(p.y>Z.y?.45:1.));}',
    '   else{',
    '    float F=shop?.07:.075;float fr=1.-in2(p,A+F,Z-F);float mid=shop?step(abs(abs(p.x-1.45)-.62),.028):step(abs(p.x-1.45),.034);fr=max(fr,max(mid,step(abs(p.y-(shop?2.12:2.26)),.03)));if(shop)fr=max(fr,step(p.y,.42));',
    '    vec3 fc=shop?mix(vec3(.05,.055,.07),vec3(.32,.17,.08),step(.5,fract(s*2.7))):mix(vec3(.72,.70,.66),vec3(.18,.11,.07),step(.62,fract(s*4.3)));',
    '    float dp=shop?4.6:3.1,X=2.9;vec3 iv=1./max(abs(l),1e-3);float tx0=((l.x>0.?X:0.)-p.x)/l.x,ty=((l.y>0.?3.15:.04)-p.y)/l.y,tz=dp/l.z;tx0=abs(l.x)<1e-3?1e3:tx0;ty=abs(l.y)<1e-3?1e3:ty;float t=min(tx0,min(ty,tz));vec3 h=vec3(p,0.)+l*t;',
    '    vec3 rc=mix(vec3(.62,.50,.36),vec3(.42,.50,.48),step(.5,fract(r*7.)));vec3 ic;if(t==ty)ic=l.y>0.?vec3(.72,.68,.6):vec3(.30,.18,.10);else ic=rc;',
    '    if(t==tz){if(shop){vec2 g=vec2(h.x*3.4,h.y*2.3);vec2 gi=floor(g),gf=fract(g);float bk=h1(gi+s*3.);vec3 gc=.5+.5*cos(6.283*(bk+vec3(0.,.30,.55)));ic=mix(vec3(.22,.13,.07),gc*.75,in2(gf,vec2(.10,.10),vec2(.90,.45+.5*bk)));}else{float pic=in2(h.xy,vec2(1.,1.5),vec2(1.95,2.2));ic=mix(ic,mix(vec3(.75,.35,.12),vec3(.12,.25,.36),step(.5,fract(r*3.))),pic);}}',
    '    float lamp=shop?1.:step(.70,r);float dep=h.z/dp;vec3 li=vec3(1.,.66,.36)*lamp*(shop?.95:.80)*(1.15-.55*dep)+vec3(.30,.36,.46)*exp(-h.z*1.1)*.55;vec3 ins3=ic*li*(1.-.35*smoothstep(1.,3.,h.z));',
    '    if(!shop){float cu=step(.38,h1(id+s*1.7));float cw=.34+.26*h1(id+4.);float cx=min(p.x-A.x,Z.x-p.x);float fold=.72+.28*sin(p.x*46.);vec3 cc=mix(vec3(.80,.72,.60),mix(vec3(.62,.22,.12),vec3(.20,.34,.40),fract(r*5.)),step(.6,fract(r*11.)));ins3=mix(ins3,cc*fold*(vec3(.34,.32,.33)+lit*vec3(2.6,1.7,.95)*.55+lamp*.22),cu*step(cx,cw));}',
    '    vec3 R=reflect(-V,gn);float f=.06+.94*pow(1.-max(dot(gn,V),0.),5.);vec3 rf=env(R);win=mix(ins3,rf*.95,clamp(f+.07,0.,1.));win+=vec3(1.,.75,.45)*pow(max(dot(R,uSun),0.),420.)*7.*lit;',
    '    vec3 fs=fc*(vec3(4.2,2.6,1.35)*max(sl.z,0.)*lit+vec3(.24,.24,.28));win=mix(win,fs,fr);',
    '   }',
    '  }',
    ' }',
    '#else',
    ' if(m==2){',
    '  float d=abs(vP.x);float wear=.45+.55*smoothstep(.30,.62,textureLod(uMt,vec3(vP.xz*.11,2.),2.).z);float ln=box(vec2(d,0.),vec2(-1.,-1.),vec2(.075,1.))*step(.5,fract(vP.z/6.)),ed=box(vec2(abs(d-4.55),0.),vec2(-1.,-1.),vec2(.05,1.));',
    '  float zb=step(-9.6,vP.z)*step(vP.z,-6.6)*step(.5,fract(vP.x*.78))*step(d,4.3);float mk=clamp(ln+ed*.7+zb,0.,1.)*wear;float tr=exp(-pow((abs(d-2.45)-.78)*2.6,2.));a*=1.-.24*tr;',
    '  float pt=smoothstep(.02,.0,max(abs(vP.x-2.2)-1.1,abs(vP.z+27.)-2.3))+smoothstep(.02,.0,max(abs(vP.x+2.9)-.8,abs(vP.z-7.)-1.5));a=mix(a,a*.58,clamp(pt,0.,1.));',
    '  vec2 mh=vec2(vP.x+1.35,mod(vP.z+3.,23.)-11.5);float mr=length(mh);float mc=1.-smoothstep(.37,.39,mr);a=mix(a,vec3(.055)*(1.+.9*step(.5,fract(mh.x*11.))*step(.5,fract(mh.y*11.))),mc);',
    '  a=mix(a,vec3(.70,.68,.63),mk*.86);rough=mix(rough,.55,mk);a*=1.-.35*smoothstep(4.5,5.,d);',
    ' }else if(m==8){a*=1.-.3*smoothstep(.5,.0,abs(abs(vP.x)-8.55));}',
    ' else if(m==5){float k=step(.5,fract(vU.x));a=mix(a,vec3(.80,.76,.69)*tx.z*2.,k);wrap=.45;rough=.95;}',
    ' else if(m==19){wrap=1.;rough=1.;}',
    ' else if(m==6){em+=a*2.6;}',
    ' else if(m==15){vec4 g=sgx;a=pow(g.rgb,vec3(2.2));em+=a*.10;rough=.5;}',
    ' else if(m==16){met=1.;rough=.22;}',
    ' else if(m==23){met=.5;rough=.12;}',
    ' else if(m==20){rough=.34;a*=.8+.4*h1(floor(vP.xz*7.));}',
    ' else if(m==18){rough=.2;met=.6;em+=a*.42;}',
    ' else if(m==17){vec4 g=lfx;if(g.a<.42)discard;a*=g.rgb*1.7;wrap=.6;rough=.7;if(!gl_FrontFacing)n=normalize(n+V*.2);}',
    ' else if(m==7){',
    '  vec2 q=vU.xy;vec2 hs=vec2(.5,1.05);vec2 d=abs(q)-hs+.11;float sd=length(max(d,0.))+min(max(d.x,d.y),0.)-.11;float w=fwidth(sd);if(sd>w)discard;',
    '  float sc3=1.-smoothstep(-.045-w,-.045+w,sd);a=mix(vec3(.10,.10,.11),vec3(.004),sc3);float r=length(q),rg=0.;for(int i=0;i<3;i++){float k=fract(uT*.55+float(i)/3.);rg+=smoothstep(.05,.0,abs(r-k*1.05))*(1.-k);}',
    '  float dc=1.-smoothstep(.15,.17,r);vec3 lt=mix(uPage*1.02,vec3(1.,.39,.01),clamp(dc+rg*.7,0.,1.)*clamp(1.-smoothstep(.62,1.,uPhone),0.,1.));float on=smoothstep(.05,.45,uPhone);',
    '  if(sc3>0.){o=vec4(mix(vec3(.03,.03,.04)+env(reflect(-V,n))*.16,lt,sc3*on),1.);if(sc3<1.)o.rgb=mix(vec3(.12),o.rgb,sc3);return;}}',
    '#endif',
    ' if(L<0&&m!=17&&m!=16&&m!=23&&m!=18&&m!=15&&m!=20)rough=.8;',
    ' float inl=step(vP.x,-8.45)*step(-26.,vP.z)*step(vP.z,-14.)*step(vP.y,3.99)*step(-17.2,vP.x);',
    ' ao=mix(skyvis(vP,gn,j),.62,inl);if(m==17)ao=mix(ao,1.,.45);',
    ' float nl=dot(n,uSun),g0=dot(gn,uSun);float df=wrap>0.?max((nl+wrap)/(1.+wrap),0.):max(nl,0.)*smoothstep(-.05,.1,g0);df*=sh;',
    ' vec3 amb=mix(vec3(.52,.33,.20)*.62,vec3(.34,.43,.62),n.y*.5+.5);',
    ' vec3 ld=vec3(-11.2,2.55,vP.z>-18.7?-17.4:vP.z<-21.3?-22.6:-20.)-vP;vec3 lam=vec3(1.,.60,.29)*inl*max(dot(n,normalize(ld))*.65+.35,0.)*3.1/(1.+dot(ld,ld));',
    ' vec3 pd=vec3(-10.3,1.15,-20.2)-vP;lam+=vec3(1.,.93,.86)*uPhone*.05/(.03+dot(pd,pd))*inl;',
    ' vec3 c=a*(1.-met*.55)*(vec3(4.35,2.68,1.38)*df+amb*ao+lam)+em;',
    ' vec3 H=normalize(V+uSun),R=reflect(-V,n);float gl2=1.-rough,pw=mix(6.,420.,gl2*gl2);c+=vec3(1.,.72,.42)*pow(max(dot(n,H),0.),pw)*(pw+8.)*.006*sh*step(0.,nl)*mix(.35,1.4,gl2);',
    ' float fz=pow(1.-max(dot(n,V),0.),5.);if(met>0.)c+=env(R)*(.05+met*.14+fz*.75)*ao;else c+=env(R)*fz*gl2*.45*ao;',
    ' if(m==17)c+=a*vec3(2.4,1.9,.5)*pow(max(dot(-V,uSun),0.),3.)*sh*.5;if(m==19)c+=a*vec3(2.2,1.4,.8)*sh*.35;',
    ' if(hole>.001)c=mix(c,win*mix(.7,1.,ao),hole);',
    /* halftone ripple on the ground around the chosen shop */
    ' if((m==2||m==8)&&uPin>0.){vec2 g=vP.xz-vec2(-6.9,-20.);float r=length(g);vec2 q=fract(vP.xz*2.6)-.5;float rg=0.;for(int i=0;i<3;i++){float k=fract(uT*.26+float(i)/3.);rg+=smoothstep(1.5,0.,abs(r-k*13.))*(1.-k);}float dt=1.-smoothstep(rg*.42-.05,rg*.42+.05,length(q));c=mix(c,vec3(1.6,.42,.02),dt*step(.04,rg)*uPin*.9);}',
    ' vec3 vd=-V;float fg=1.-exp(-pow(ds*.0030,1.35)*mix(1.,.5,clamp(vP.y/40.,0.,1.)));float sa=max(dot(vd,uSun),0.);vec3 fc2=mix(vec3(.98,.74,.52),vec3(1.8,1.08,.46),pow(sa,2.));c=mix(c,fc2*.92,fg);',
    ' c*=.98;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));float lu=dot(c,vec3(.3,.59,.11));c=mix(vec3(lu),c,1.10);c+=(j-.5)*.010;',
    ' o=vec4(c,1.);',
    '}'].join('\n');

  var DOME_FS = [
    'in vec2 v;out vec4 o;uniform mat3 uCam;uniform vec2 uTan;uniform vec3 uSun;uniform float uT;',
    'void main(){vec3 d=normalize(uCam*vec3((v*2.-1.)*uTan,-1.));float s=max(dot(d,uSun),0.),y=clamp(d.y,0.,1.);',
    ' vec3 c=mix(mix(vec3(1.30,.80,.42),vec3(.98,.84,.72),smoothstep(0.,.13,y)),vec3(.24,.48,.90),smoothstep(.05,.62,y));vec2 q=d.xz/(d.y+.20);float w=fbm(vec3(q*.9,5.));float k=fbm(vec3(q*vec2(1.2,2.2)+w*1.4+uT*.008,2.));',
    ' vec3 cl=mix(vec3(.90,.68,.58),vec3(1.6,1.28,.96),smoothstep(.42,.80,k+s*.2));c=mix(c,cl,smoothstep(.44,.70,k)*.85*smoothstep(.0,.22,d.y));c+=vec3(1.,.58,.24)*(pow(s,5.)*.42+pow(s,160.)*2.6);',
    ' c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);o=vec4(pow(clamp(c,0.,1.),vec3(.50)),1.);}'].join('\n');

  /* ---------- shop signs and billboards, drawn as text ---------- */
  var NAMES = ['BAKERY', 'PHARMACY', 'TAILOR', 'CAFÉ', 'BOOKS', 'SALON', 'HOTEL', 'SPICES', 'ELECTRONICS', 'FABRICS', 'OPTICIAN', 'JEWELLERS', 'HARDWARE', 'MOBILE REPAIR', 'TRAVEL', 'FRESH FRUIT', 'PRINTERS', 'DENTAL CLINIC', 'SWEETS', 'FURNITURE', 'SPORTS', 'FLOWERS', 'TEA HOUSE', 'GROCERY'];
  function signs() {
    var c = document.createElement('canvas'); c.width = 2048; c.height = 1024; var x = c.getContext('2d'), F = ['Anton,Impact,sans-serif', 'Georgia,serif', '"Arial Black",Arial,sans-serif', '"Trebuchet MS",sans-serif'], C = [['#1F3A4D', '#F6E7C8'], ['#7C2F22', '#F9E3C0'], ['#F1E4C8', '#5B2A1A'], ['#2E4A3A', '#F4EAD2'], ['#E9DDC6', '#1D3550'], ['#40302A', '#F2C77A'], ['#C9A24B', '#2A1C12'], ['#D9D4C8', '#7A1F1F']];
    x.textAlign = 'center'; x.textBaseline = 'middle';
    NAMES.forEach(function (n, i) {
      var X = i % 4 * 512, Y = Math.floor(i / 4) * 80, k = C[(i * 5 + 1) % C.length]; x.fillStyle = k[0]; x.fillRect(X, Y, 512, 80); x.strokeStyle = k[1]; x.globalAlpha = .55; x.lineWidth = 3; x.strokeRect(X + 9, Y + 9, 494, 62); x.globalAlpha = 1;
      x.fillStyle = k[1]; var f = F[i % 4], s = 46; do { x.font = (i % 4 === 1 ? 'bold ' : '') + s + 'px ' + f; s -= 2; } while (x.measureText(n).width > 440); x.fillText(n, X + 256, Y + 43);
      for (var g = 0; g < 240; g++) { x.fillStyle = 'rgba(40,25,15,' + Math.random() * .16 + ')'; x.fillRect(X + Math.random() * 512, Y + Math.random() * 80, 1 + Math.random() * 5, 1 + Math.random() * 3); }
    });
    var D = window.GSM_DOTS || [];
    function swirl(cx, cy, R, col, b) { x.save(); x.beginPath(); x.rect(b[0], b[1], b[2], b[3]); x.clip(); x.fillStyle = col; for (var i = 0; i < D.length; i += 3) { x.beginPath(); x.arc(cx + D[i] * R, cy + D[i + 1] * R, D[i + 2] * R * 1.15, 0, 7); x.fill(); } x.restore(); }
    /* the chosen shop */
    x.fillStyle = '#FF5A00'; x.fillRect(0, 480, 1536, 96); swirl(1380, 528, 170, 'rgba(255,255,255,.8)', [1206, 480, 330, 96]); swirl(330, 528, 170, 'rgba(255,255,255,.8)', [0, 480, 330, 96]); x.fillStyle = '#FF5A00'; x.fillRect(330, 480, 876, 96); x.fillStyle = '#fff'; x.font = '74px Anton,Impact,sans-serif'; x.fillText('YOUR BRAND', 768, 532);
    /* billboards */
    x.fillStyle = '#FF5A00'; x.fillRect(0, 576, 1024, 448); swirl(850, 800, 270, '#fff', [560, 576, 464, 448]); x.fillStyle = '#0B1526'; x.textAlign = 'left'; x.font = '168px Anton,Impact,sans-serif'; x.fillText('BE FOUND', 52, 722); x.fillText('FIRST.', 52, 900);
    x.fillStyle = '#0E2038'; x.fillRect(1024, 576, 1024, 448); swirl(1880, 800, 250, '#FF6303', [1650, 576, 398, 448]); x.fillStyle = '#fff'; x.font = '146px Anton,Impact,sans-serif'; x.fillText('REAL', 1076, 722); x.fillText('INQUIRIES.', 1076, 890);
    return c;
  }
  /* leaf cluster (left) and palm leaf (right) */
  function leaves() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 256; var x = c.getContext('2d', { willReadFrequently: true }), R = G.rng(9);
    for (var i = 0; i < 190; i++) { var a = R() * 6.28, d = Math.pow(R(), .6) * 96, px = 128 + Math.cos(a) * d, py = 128 + Math.sin(a) * d, l = 80 + R() * 95; x.save(); x.translate(px, py); x.rotate(R() * 6.28); x.fillStyle = 'rgb(' + (l * .92 | 0) + ',' + (l | 0) + ',' + (l * .62 | 0) + ')'; x.beginPath(); x.moveTo(-17, 0); x.quadraticCurveTo(0, -11, 17, 0); x.quadraticCurveTo(0, 11, -17, 0); x.fill(); x.strokeStyle = 'rgba(210,220,150,.5)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-15, 0); x.lineTo(15, 0); x.stroke(); x.restore(); }
    for (var k = 0; k < 46; k++) { var X = 258 + k * 5.4, t = k / 46, len = 116 * Math.sin(Math.min(1, t * 3.2 + .25) * 1.57) * (1 - t * .55); [-1, 1].forEach(function (s) { var q = 95 + R() * 70; x.fillStyle = 'rgb(' + (q * .86 | 0) + ',' + (q | 0) + ',' + (q * .5 | 0) + ')'; x.beginPath(); x.moveTo(X, 128); x.lineTo(X + 24, 128 + s * len); x.lineTo(X + 6.4, 128); x.fill(); }); } x.fillStyle = 'rgb(150,150,80)'; x.fillRect(256, 125, 252, 6);
    var im = x.getImageData(0, 0, 512, 256), p = im.data; for (var n = 0; n < p.length; n += 4) if (p[n + 3] < 8) { p[n] = 112; p[n + 1] = 124; p[n + 2] = 72; } return new Uint8Array(p.buffer);
  }

  /* ---------- the model ---------- */
  function build(small) {
    var R = G.rng(71), D = [], LF = [], FB = [], P = D;
    function v(p, n, c, u) { var m = u[2], T = m === 1 || m === 4 || m === 13 || m === 14 ? FB : P; T.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], u[0], u[1], u[2], u[3]); }
    function quad(a, b, c, d, col, mat, uv, seed, nn) { var n = nn || norm(cross(sub(b, a), sub(d, a))), Q = [a, b, c, d]; uv = uv || [[0, 0], [1, 0], [1, 1], [0, 1]]; [0, 1, 2, 0, 2, 3].forEach(function (i) { v(Q[i], n, col, [uv[i][0], uv[i][1], mat, seed || 0]); }); }
    function box(x0, y0, z0, x1, y1, z1, col, mat, o) {
      o = o || {}; mat = mat || 0; var f = o.f || 'xXYzZ', s = o.seed || 0, win = mat === 1 || mat === 4 || mat === 13 || mat === 14;
      function uv(w) { if (!win) return null; var cx = Math.max(1, Math.round(w / 2.9)), b = o.base || 0; return [[0, b], [cx, b], [cx, b + (y1 - y0) / 3.4], [0, b + (y1 - y0) / 3.4]]; }
      function fm(face) { return mat === 4 || mat === 14 ? (o.front === face ? mat : mat === 4 ? 1 : 13) : mat; }
      if (f.indexOf('X') >= 0) quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col, fm('X'), uv(z1 - z0), s);
      if (f.indexOf('x') >= 0) quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col, fm('x'), uv(z1 - z0), s);
      if (f.indexOf('Z') >= 0) quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col, fm('Z'), uv(x1 - x0), s);
      if (f.indexOf('z') >= 0) quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col, fm('z'), uv(x1 - x0), s);
      if (f.indexOf('Y') >= 0) quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], o.top || col, win ? 21 : mat, null, s);
      if (f.indexOf('y') >= 0) quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col, win ? 0 : mat, null, s);
    }
    var ALL = 'xXYyzZ';
    /* turned shape: list of [radius, height] */
    function lathe(x, y, z, pr, col, mat, seg) {
      seg = seg || 12; for (var i = 0; i < seg; i++) for (var k = 0; k < pr.length - 1; k++) {
        var a = i / seg * 6.28318, b = (i + 1) / seg * 6.28318, p = pr[k], q = pr[k + 1], dy = q[1] - p[1], dr = p[0] - q[0], l = Math.hypot(dy, dr) || 1;
        var V = [[a, p], [a, q], [b, q], [b, p]].map(function (t) { return [[x + Math.cos(t[0]) * t[1][0], y + t[1][1], z + Math.sin(t[0]) * t[1][0]], [Math.cos(t[0]) * dy / l, dr / l, Math.sin(t[0]) * dy / l]]; });
        [0, 1, 2, 0, 2, 3].forEach(function (m) { v(V[m][0], V[m][1], col, [0, 0, mat || 0, 0]); });
      }
    }
    function cyl(x, y, z, r, h, col, mat, seg, r2) { lathe(x, y, z, [[r, 0], [r2 === undefined ? r : r2, h], [0, h]], col, mat, seg); }
    function extrude(pts, x0, x1, col, mat, inset) {
      var k = pts.length, i; for (i = 0; i < k; i++) { var a = pts[i], b = pts[(i + 1) % k]; quad([x1, a[1], a[0]], [x0, a[1], a[0]], [x0, b[1], b[0]], [x1, b[1], b[0]], col, mat); }
      for (i = 1; i < k - 1; i++) [[x1, [1, 0, 0]], [x0, [-1, 0, 0]]].forEach(function (s) { [pts[0], pts[i], pts[i + 1]].forEach(function (p) { v([s[0], p[1], p[0]], s[1], col, [0, 0, mat, 0]); }); });
    }
    var ico = (function () {
      var t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm);
      return [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]].map(function (f) { return f.map(function (i) { return V[i]; }); });
    })();
    function ball(x, y, z, r, col, mat) { ico.forEach(function (t) { if (t[0][1] + t[1][1] + t[2][1] < -.9) return; t.forEach(function (p) { v([x + p[0] * r, y + p[1] * r, z + p[2] * r], p, col, [0, 0, mat, 0]); }); }); }
    function beam(a, b, r, col, mat) { var d = norm(sub(b, a)), s = norm(cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), t = cross(s, d); [[s, t], [t, s.map(function (q) { return -q; })], [s.map(function (q) { return -q; }), t.map(function (q) { return -q; })], [t.map(function (q) { return -q; }), s]].forEach(function (e) { var o = function (p, i, j) { return [0, 1, 2].map(function (k) { return p[k] + (e[0][k] * i + e[1][k] * j) * r; }); }; quad(o(a, 1, -1), o(b, 1, -1), o(b, 1, 1), o(a, 1, 1), col, mat || 0, null, 0, e[0]); }); }
    /* a leafy tree: branches plus a cloud of leaf cards */
    function crown(cx, cy, cz, rx, ry, n, col, size) {
      P = LF; for (var i = 0; i < n; i++) {
        var u = R() * 2 - 1, a = R() * 6.28, q = Math.sqrt(1 - u * u), k = .55 + .45 * Math.sqrt(R()), nx = Math.cos(a) * q, nz = Math.sin(a) * q, lump = 1 + .22 * Math.sin(a * 3 + cx) * q, px = cx + nx * rx * k * lump, py = cy + u * ry * k * lump, pz = cz + nz * rx * k * lump;
        var s = size * (.75 + R() * .6), ax = norm([R() - .5, R() - .5, R() - .5]), bx = norm(cross(ax, norm([nx + R() * .8, u + .3, nz + R() * .8]))); ax = cross(bx, norm(cross(ax, bx)));
        var N = norm([nx, u * .9 + .35, nz]), sh = .62 + .5 * k * (.6 + .4 * u), c = col.map(function (t) { return Math.min(1, t * sh * (.88 + R() * .24)); });
        var o = function (i, j) { return [px + (ax[0] * i + bx[0] * j) * s, py + (ax[1] * i + bx[1] * j) * s, pz + (ax[2] * i + bx[2] * j) * s]; };
        quad(o(-1, -1), o(1, -1), o(1, 1), o(-1, 1), c, 17, [[.005, .01], [.495, .01], [.495, .99], [.005, .99]], 0, N);
      } P = D;
    }
    function tree(x, z, s, n) {
      var h = 2.2 * s, g = [[.33, .50, .20], [.40, .52, .19], [.52, .50, .18], [.27, .45, .22]][Math.floor(R() * 4)], br = [.33, .25, .18];
      lathe(x, 0, z, [[.19 * s, 0], [.12 * s, .5], [.10 * s, h]], br, 0, 7); for (var i = 0; i < 4; i++) { var a = i * 1.7 + R(); beam([x, h * .85, z], [x + Math.cos(a) * 1.05 * s, h + 1.2 * s, z + Math.sin(a) * 1.05 * s], .045 * s, br); }
      crown(x, h + 1.35 * s, z, 1.65 * s, 1.35 * s, n || 105, g, .52 * s);
      box(x - .7, .16, z - .7, x + .7, .30, z + .7, [.58, .50, .42], 8, { f: 'xXYzZ' }); box(x - .55, .2, z - .55, x + .55, .32, z + .55, [.26, .19, .14], 0, { f: 'Y' });
    }
    function palm(x, z, h) {
      var lx = (R() - .5) * 1.3, lz = (R() - .5) * 1.3, br = [.50, .42, .33], px = x, pz = z; for (var i = 0; i < 9; i++) { var t = (i + 1) / 9, nx = x + lx * t * t, nz = z + lz * t * t; beam([px, h * i / 9, pz], [nx, h * t + .04, nz], .17 - .07 * t, br); px = nx; pz = nz; }
      P = LF; var K = 17; for (var f = 0; f < K; f++) {
        var a = f / K * 6.28 + R() * .3, e = .75 - R() * .95, L = 2.7 + R() * .7, dx = Math.cos(a), dz = Math.sin(a), pr = [px, h, pz], S = 6; for (var k = 0; k < S; k++) {
          var t0 = (k + 1) / S, r = L * t0, y = h + Math.sin(e) * r * 1.0 - 1.35 * t0 * t0 * (1.2 - e * .4), nx2 = [px + dx * r * Math.cos(e * .6), y, pz + dz * r * Math.cos(e * .6)], w = .62;
          [-1, 1].forEach(function (s) { var sd = [-dz * w * s, -.24, dx * w * s], A = pr, B = nx2, C2 = [B[0] + sd[0], B[1] + sd[1], B[2] + sd[2]], Dd = [A[0] + sd[0], A[1] + sd[1], A[2] + sd[2]], u0 = .502 + .494 * k / S, u1 = .502 + .494 * (k + 1) / S, e1 = s > 0 ? .99 : .01; quad(A, B, C2, Dd, [.44, .56, .22], 17, [[u0, .5], [u1, .5], [u1, e1], [u0, e1]], 0, norm([dx * .5 + sd[0] * .4, .8, dz * .5 + sd[2] * .4])); });
          pr = nx2;
        }
      } P = D;
    }
    function sign(x, o, z0, z1, y, h, i) { /* board fixed to a wall that faces the street */
      var X = x + o * .20, a = o > 0 ? z1 : z0, b = o > 0 ? z0 : z1, u = (i % 4) / 4, w = Math.floor(i / 4) * 80 / 1024; box(Math.min(x, X), y, z0, Math.max(x, X), y + h, z1, [.25, .2, .17], 0, { f: ALL });
      quad([X + o * .012, y, a], [X + o * .012, y, b], [X + o * .012, y + h, b], [X + o * .012, y + h, a], [1, 1, 1], 15, [[u + .002, w + .0765], [u + .248, w + .0765], [u + .248, w + .0015], [u + .002, w + .0015]]);
    }
    function awning(fx, o, z0, z1, y, d, col) {
      var k = Math.max(3, Math.round((z1 - z0) * 1.6)), a = o > 0 ? z1 : z0, b = o > 0 ? z0 : z1, X = fx + o * d, uv = [[0, 0], [0, 1], [k, 1], [k, 0]];
      quad([fx, y + .6, a], [X, y, a], [X, y, b], [fx, y + .6, b], col, 5, uv); quad([fx, y + .59, b], [X, y - .01, b], [X, y - .01, a], [fx, y + .59, a], col.map(function (q) { return q * .75; }), 5, [[k, 0], [k, 1], [0, 1], [0, 0]]);
      var n = k * 2; for (var i = 0; i < n; i++) { var z = a + (b - a) * i / n, zz = a + (b - a) * (i + 1) / n, u = k * i / n + .01; quad([X, y - .20 - .07 * (i % 2), z], [X, y - .20 - .07 * (i % 2), zz], [X, y, zz], [X, y, z], col, 5, [[u, 0], [u, 0], [u, 1], [u, 1]]); }
      [a, b].forEach(function (z) { beam([fx, y - .1, z], [X, y - .02, z], .02, [.2, .2, .22]); });
    }

    /* ground */
    quad([-160, -.02, 75], [160, -.02, 75], [160, -.02, -330], [-160, -.02, -330], [.62, .54, .44], 21);
    quad([-5, 0, 75], [5, 0, 75], [5, 0, -330], [-5, 0, -330], [.37, .36, .38], 2);
    [-1, 1].forEach(function (s) { box(s < 0 ? -8.6 : 5.16, 0, -330, s < 0 ? -5.16 : 8.6, .16, 75, [.80, .72, .62], 8, { f: 'Y' }); box(s < 0 ? -5.16 : 5, 0, -330, s < 0 ? -5 : 5.16, .175, 75, [.70, .68, .64], 21, { f: 'xXY' }); });

    var pal = [[.80, .47, .32], [.90, .77, .57], [.94, .88, .77], [.90, .88, .84], [.88, .65, .34], [.62, .73, .78], [.86, .60, .51], [.95, .82, .58], [.72, .78, .66], [.80, .52, .42]], bricks = [[.74, .36, .25], [.66, .34, .26], [.80, .48, .33], [.62, .42, .34]];
    function rooftop(x0, x1, z0, z1, y, col, rich) {
      var c = col.map(function (q) { return q * .93; }), t = .24, w = x1 - x0, d = z1 - z0; box(x0, y, z0, x0 + t, y + .9, z1, c, 0); box(x1 - t, y, z0, x1, y + .9, z1, c, 0); box(x0, y, z0, x1, y + .9, z0 + t, c, 0); box(x0, y, z1 - t, x1, y + .9, z1, c, 0);
      [[x0 - .05, x1 + .05, z0 - .05, z0 + t + .05], [x0 - .05, x1 + .05, z1 - t - .05, z1 + .05], [x0 - .05, x0 + t + .05, z0, z1], [x1 - t - .05, x1 + .05, z0, z1]].forEach(function (b) { box(b[0], y + .9, b[2], b[1], y + .99, b[3], [.80, .76, .70], 21, { f: ALL }); });
      if (R() > .2) { var k = R() > .55 ? [.10, .10, .11] : [.20, .34, .46], tx = x0 + w * (.22 + R() * .2), tz = z0 + d * (.3 + R() * .4); [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]].forEach(function (q) { beam([tx + q[0], y, tz + q[1]], [tx + q[0], y + .7, tz + q[1]], .05, [.5, .45, .4]); }); lathe(tx, y + .7, tz, [[.78, 0], [.82, .3], [.76, .34], [.82, .7], [.76, .74], [.78, 1.1], [.5, 1.35], [.2, 1.42], [.2, 1.5], [0, 1.5]], k, 20, 16); }
      if (R() > .4) { var sx = x0 + w * .55, sz = z0 + d * .2; box(sx, y, sz, sx + w * .3, y + 2.4, sz + d * .35, c, 0, { top: [.7, .66, .6] }); box(sx - .12, y + 2.4, sz - .12, sx + w * .3 + .12, y + 2.52, sz + d * .35 + .12, [.74, .7, .64], 21, { f: ALL }); box(sx + .4, y, sz + d * .35, sx + 1.25, y + 1.95, sz + d * .35 + .03, [.24, .36, .40], 10, { f: 'Z' }); }
      if (!rich) return;
      if (R() > .45) for (var i = 0; i < 3; i++) { var px = x0 + w * .16 + i * 1.5, pz = z0 + d * .74; quad([px, y + .35, pz + 1.1], [px + 1.35, y + .35, pz + 1.1], [px + 1.35, y + .95, pz], [px, y + .95, pz], [.05, .09, .20], 23); beam([px + .1, y, pz], [px + .1, y + .93, pz], .03, [.6, .6, .62]); beam([px + 1.25, y, pz], [px + 1.25, y + .93, pz], .03, [.6, .6, .62]); }
      if (R() > .5) { var lx = x0 + w * .12, lz0 = z0 + 1, lz1 = z1 - 1; beam([lx, y, lz0], [lx, y + 2, lz0], .03, [.4, .3, .25]); beam([lx, y, lz1], [lx, y + 2, lz1], .03, [.4, .3, .25]); beam([lx, y + 1.95, lz0], [lx, y + 1.95, lz1], .012, [.8, .8, .8]); for (var q = lz0 + .3; q < lz1 - .9; q += .95) if (R() > .25) { var cc = [[.92, .90, .86], [.86, .32, .18], [.22, .40, .58], [.95, .70, .25], [.50, .62, .48]][Math.floor(R() * 5)], hh = .8 + R() * .5; quad([lx, y + 1.95 - hh, q + .75], [lx, y + 1.95 - hh, q], [lx, y + 1.95, q], [lx, y + 1.95, q + .75], cc, 19); } }
      if (R() > .5) { var ax = x1 - 1, az = z1 - 1.2; beam([ax, y, az], [ax, y + 1.6, az], .03, [.5, .5, .5]); lathe(ax, y + 1.35, az, [[0, 0], [.3, .06], [.46, .22]], [.86, .86, .84], 0, 14); }
    }
    function building(side, z0, z1, floors, depth, seed, near) {
      var brick = R() > .62, col = brick ? bricks[Math.floor(R() * 4)] : pal[Math.floor(R() * pal.length)], fx = side * 8.6, bx = side * (8.6 + depth), x0 = Math.min(fx, bx), x1 = Math.max(fx, bx), h = floors * 3.4, o = -side, w = z1 - z0, cells = Math.max(1, Math.round(w / 2.9)), cw = w / cells;
      box(x0, 0, z0, x1, h, z1, col, brick ? 14 : 4, { front: side < 0 ? 'X' : 'x', seed: seed, top: [.66, .61, .55] }); rooftop(x0, x1, z0, z1, h, col, near);
      var tr = brick ? [.86, .80, .70] : col.map(function (q) { return Math.min(1, q * 1.12); });
      function out(y0, y1, za, zb, d, c, m) { box(Math.min(fx, fx + o * d), y0, za, Math.max(fx, fx + o * d), y1, zb, c, m || 0, { f: ALL }); }
      out(h - .42, h - .12, z0, z1, .22, tr); out(h - .12, h + .02, z0 - .04, z1 + .04, .40, tr); out(3.30, 3.52, z0, z1, .20, tr); for (var q = z0 + .3; near && q < z1 - .3; q += .62) out(h - .60, h - .42, q, q + .2, .20, tr);
      var style = R(), i;
      for (var f = 1; f < floors; f++) for (var c = 0; c < cells; c++) {
        var zc = z0 + (c + .5) * cw, y = f * 3.4;
        if (near) { out(y + .74, y + .86, zc - .86 * cw / 2.9, zc + .86 * cw / 2.9, .16, tr); if (brick || seed % 2) out(y + 2.76, y + 2.95, zc - .82 * cw / 2.9, zc + .82 * cw / 2.9, .11, tr); }
        if (style > .45 && R() > .35) {
          var p = o * .95, X = fx + p; box(Math.min(fx, X), y + .48, zc - cw * .40, Math.max(fx, X), y + .62, zc + cw * .40, [.80, .75, .68], 21, { f: ALL });
          if (near) { var bn = 9; for (i = 0; i <= bn; i++) { var bz = zc - cw * .39 + cw * .78 * i / bn; beam([X - o * .05, y + .62, bz], [X - o * .05, y + 1.45, bz], .016, [.12, .12, .14]); } [zc - cw * .39, zc + cw * .39].forEach(function (z) { beam([fx, y + 1.45, z], [X - o * .05, y + 1.45, z], .026, [.12, .12, .14]); }); beam([X - o * .05, y + 1.47, zc - cw * .40], [X - o * .05, y + 1.47, zc + cw * .40], .034, [.30, .18, .11], 10); if (R() > .4) { box(X - o * .38, y + .62, zc - cw * .3, X - o * .12, y + .86, zc - cw * .08, [.76, .38, .22], 0, { f: ALL }); crown(X - o * .25, y + 1.08, zc - cw * .19, .32, .24, 9, [.42, .60, .22], .22); } }
          else box(Math.min(X, X - o * .05), y + .62, zc - cw * .40, Math.max(X, X - o * .05), y + 1.45, zc + cw * .40, [.22, .20, .20], 0, { f: ALL });
        } else if (R() > .72) { out(y + .22, y + .80, zc + .62, zc + 1.38, .42, [.88, .87, .84]); if (near) lathe(0, 0, 0, [], [0, 0, 0]); }
      }
      for (var a = 0; a < cells; a += 2) { var n = Math.min(2, cells - a), za = z0 + a * cw + .12, zb = z0 + (a + n) * cw - .12; sign(fx, o, za, zb, 2.66, .62, Math.floor(R() * 24)); if (near && R() > .35) { var ac = [[.96, .36, .06], [.12, .30, .42], [.70, .15, .11], [.14, .38, .28], [.90, .56, .12]][Math.floor(R() * 5)]; awning(fx + o * .05, o, za + .1, zb - .1, 2.36, 1.45, ac); } }
      if (near && R() > .4) { var sz = z0 + .5 + R() * (w - 1), k2 = Math.floor(R() * 24), u = (k2 % 4) / 4, vv = Math.floor(k2 / 4) * 80 / 1024, xo = fx + o * 1.25; [1, -1].forEach(function (s) { quad([s > 0 ? Math.min(fx, xo) : Math.max(fx, xo), 3.95, sz + .05 * s], [s > 0 ? Math.max(fx, xo) : Math.min(fx, xo), 3.95, sz + .05 * s], [s > 0 ? Math.max(fx, xo) : Math.min(fx, xo), 4.25, sz + .05 * s], [s > 0 ? Math.min(fx, xo) : Math.max(fx, xo), 4.25, sz + .05 * s], [1, 1, 1], 15, [[u + .002, vv + .0765], [u + .248, vv + .0765], [u + .248, vv + .0015], [u + .002, vv + .0015]]); }); beam([fx, 4.3, sz], [xo, 4.3, sz], .03, [.12, .12, .14]); }
    }
    function stall(x, z, side, um) { /* market stall with crates of fruit under a parasol */
      var FR = [[.96, .50, .06], [.80, .12, .07], [.94, .76, .14], [.42, .60, .14], [.50, .12, .26]], i, k; box(x - .62, .16, z - 1.25, x + .62, .74, z + 1.25, [.62, .44, .29], 10);
      for (i = 0; i < 4; i++) { var cz = z - .93 + i * .62, c = FR[Math.floor(R() * 5)]; for (k = 0; k < 2; k++) { var cx = x - .30 + k * .60; box(cx - .27, .74, cz - .27, cx + .27, .90, cz + .27, [.72, .54, .36], 10); for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) ball(cx - .19 + a * .126, .93 + R() * .05, cz - .19 + b * .126, .07, c.map(function (q) { return q * (.88 + R() * .2); }), 20); } }
      if (um) { beam([x, .1, z], [x, 2.75, z], .028, [.82, .78, .7]); var n = 8, uc = [[.96, .38, .05], [.16, .36, .46], [.76, .18, .12]][um % 3]; for (i = 0; i < n; i++) { var p = i / n * 6.283, q = (i + 1) / n * 6.283, r2 = 1.55, y = 2.25, col = i % 2 ? [.92, .88, .80] : uc; quad([x + Math.cos(p) * r2, y, z + Math.sin(p) * r2], [x, 2.85, z], [x, 2.85, z], [x + Math.cos(q) * r2, y, z + Math.sin(q) * r2], col, 19, null, 0, norm([Math.cos((p + q) / 2) * .45, .9, Math.sin((p + q) / 2) * .45])); quad([x + Math.cos(p) * r2, y - .16, z + Math.sin(p) * r2], [x + Math.cos(p) * r2, y, z + Math.sin(p) * r2], [x + Math.cos(q) * r2, y, z + Math.sin(q) * r2], [x + Math.cos(q) * r2, y - .16, z + Math.sin(q) * r2], col, 19, null, 0, [Math.cos((p + q) / 2), .2, Math.sin((p + q) / 2)]); } }
    }

    var seed = 1;
    [-1, 1].forEach(function (side) {
      var z = 58; while (z > -250) {
        var w = 8.7 + Math.floor(R() * 3) * 2.9, z0 = z - w; if (side < 0 && z > -14 && z0 < -14) { w = z + 14; z0 = -14; } if (side < 0 && z <= -14 && z > -26) { z = -26; continue; }
        if (w > 4) building(side, z0 + .02, z - .02, 2 + Math.floor(R() * (z < -60 ? 4 : 3)), 10 + R() * 4, seed++, z > -92); z = z0; if (R() > .84 && z < -30) z -= 5;
      }
      [31, 47, 64, 84].forEach(function (cx, row) { for (var k = 0; k < 17; k++) { if (R() > .88) continue; var x = side * (cx + R() * 4), zz = 52 - k * 14.2 - R() * 3, ww = 8.7 + Math.floor(R() * 2) * 2.9, dd = 8.7 + Math.floor(R() * 2) * 2.9, hh = (2 + Math.floor(R() * (row ? 4 : 3))) * 3.4, br = R() > .7, c = br ? bricks[k % 4] : pal[Math.floor(R() * pal.length)]; box(x - ww / 2, 0, zz - dd / 2, x + ww / 2, hh, zz + dd / 2, c, br ? 13 : 1, { seed: seed++, top: [.66, .61, .55] }); rooftop(x - ww / 2, x + ww / 2, zz - dd / 2, zz + dd / 2, hh, c, row === 0 && k < 8); if (R() > .35) tree(x + (ww / 2 + 1.6) * (R() > .5 ? 1 : -1), zz + 5 - R() * 8, 1.2 + R() * .8, row ? 26 : 44); } });
      for (var t = 0; t < 27; t++) { var tz = 50 - t * 10.5 + R() * 2; if (side < 0 && tz < -9 && tz > -30) continue; if (R() > .10) { if (R() > .62) palm(side * 6.2, tz, 6 + R() * 2.2); else tree(side * 6.2, tz, 1.05 + R() * .4, tz < -70 ? 50 : 0); } }
      for (var l = 0; l < 11; l++) { var lz = 42 - l * 24; lathe(side * 5.6, .16, lz, [[.13, 0], [.13, .5], [.07, .6], [.05, 5.7]], [.15, .16, .19], 0, 8); beam([side * 5.6, 5.75, lz], [side * 4.0, 5.95, lz], .035, [.15, .16, .19]); box(side * 4 - .34, 5.86, lz - .13, side * 4 + .34, 5.96, lz + .13, [.18, .19, .22], 0, { f: 'xXYzZ' }); box(side * 4 - .30, 5.84, lz - .10, side * 4 + .30, 5.86, lz + .10, [1, .86, .6], 6, { f: 'y' }); }
      for (var pz = 47; pz > -170; pz -= 26) { var X = side * 8.0; if (side > 0) { lathe(X, .1, pz, [[.13, 0], [.09, 9.2]], [.34, .25, .19], 10, 8); beam([X - .9, 8.7, pz], [X + .4, 8.7, pz], .05, [.34, .25, .19]); [-.8, -.3, .3].forEach(function (dx, n) { for (var s2 = 0; s2 < 9; s2++) { var a = s2 / 9, b = (s2 + 1) / 9, sag = function (q) { return 8.78 - (1.0 + n * .12) * 4 * q * (1 - q); }; beam([X + dx, sag(a), pz - 26 * a], [X + dx, sag(b), pz - 26 * b], .014, [.06, .06, .07]); } }); } }
    });
    /* flags strung across the street */
    [-10.5, -33, -56, -80].forEach(function (z, k) { var n = 34, y = function (q) { return 7.0 - 1.5 * 4 * q * (1 - q); }; for (var i = 0; i < n; i++) { var a = i / n, b = (i + 1) / n, x0 = -8.6 + 17.2 * a, x1 = -8.6 + 17.2 * b; beam([x0, y(a), z], [x1, y(b), z], .012, [.8, .78, .74]); var c = [[1, .40, .04], [.95, .92, .86], [.98, .66, .18], [.12, .22, .36]][(i + k) % 4], xm = (x0 + x1) / 2, ym = y((a + b) / 2) - .42; [1, -1].forEach(function (s) { v([s > 0 ? x0 + .04 : x1 - .04, y(a), z + .004 * s], [0, 0, s], c, [0, 0, 19, 0]); v([xm, ym, z + .004 * s], [0, 0, s], c, [0, 0, 19, 0]); v([s > 0 ? x1 - .04 : x0 + .04, y(b), z + .004 * s], [0, 0, s], c, [0, 0, 19, 0]); }); } });
    /* market */
    stall(-7.35, 8, -1, 1); stall(-7.3, 3.2, -1, 2); stall(-7.35, -2.2, -1, 3); stall(-7.3, -29.6, -1, 1); stall(-7.3, -34.5, -1, 2); stall(7.35, -13, 1, 1); stall(7.35, -18, 1, 3); stall(7.3, -24, 1, 2); stall(7.3, -39, 1, 1); stall(7.3, 12, 1, 2);
    for (var bb = 0; bb < 16; bb++) { var bx = (R() > .5 ? 1 : -1) * (7.9 - R() * .3), bz = 30 - R() * 80; if (bx < 0 && bz < -12 && bz > -28) continue; var bh = .3 + R() * .3; box(bx - .3, .16, bz - .3, bx + .3, .16 + bh, bz + .3, [.70, .52, .34], 10); }
    /* rooftop billboards */
    [[13.2, 13.9, -44, 0], [-14, 11.6, -66, 1], [13, 15.4, -98, 1]].forEach(function (q) { var x = q[0], y = q[1], z = q[2], w = 5.2, h = 4.55; box(x - w - .1, y, z - .22, x + w + .1, y + h + .1, z, [.18, .19, .22], 0, { f: ALL }); quad([x - w, y + .05, z + .012], [x + w, y + .05, z + .012], [x + w, y + h, z + .012], [x - w, y + h, z + .012], [1, 1, 1], 15, [[q[3] / 2 + .001, .999], [q[3] / 2 + .499, .999], [q[3] / 2 + .499, .5635], [q[3] / 2 + .001, .5635]]); [-4, -1.4, 1.4, 4].forEach(function (d) { beam([x + d, y - 4.6, z - .3], [x + d, y + h * .8, z - .3], .07, [.24, .25, .28]); beam([x + d, y - 4.4, z - 2.6], [x + d, y + h * .6, z - .3], .05, [.24, .25, .28]); }); });

    /* the shop we fly into */
    var X0 = -8.6, bk = -17, z0 = -26, z1 = -14, wall = [.95, .89, .78];
    box(-19.5, 3.95, z0, X0, 10.75, z1, wall, 1, { f: 'xXYzZy', seed: 3.7, base: 1, top: [.66, .61, .55] }); rooftop(-19.5, X0, z0, z1, 10.75, wall, true);
    box(X0, 10.2, z0, X0 + .24, 10.6, z1, wall, 0, { f: ALL }); box(X0, 10.6, z0 - .04, X0 + .42, 10.78, z1 + .04, wall, 0, { f: ALL });
    for (var f2 = 0; f2 < 2; f2++) for (var c2 = 0; c2 < 4; c2++) { var zc2 = z1 - 1.5 - c2 * 3, y2 = 3.95 + f2 * 3.4; box(X0, y2 + .72, zc2 - .9, X0 + .18, y2 + .86, zc2 + .9, [1, .95, .86], 0, { f: ALL }); box(X0 + .03, y2 + .86, zc2 - .6, X0 + .27, y2 + 1.08, zc2 + .6, [.80, .40, .22], 0, { f: ALL }); crown(X0 + .18, y2 + 1.26, zc2, .55, .24, 15, [.44, .62, .22], .24); }
    box(-19.5, 0, z0, bk, 3.95, z1, [.84, .70, .54], 0); box(-19.5, 0, z0, X0, 3.95, z0 + .3, wall, 0, { f: 'xXYzZ' }); box(-19.5, 0, z1 - .3, X0, 3.95, z1, wall, 0, { f: 'xXYzZ' });
    quad([bk, .17, z1], [X0, .17, z1], [X0, .17, z0], [bk, .17, z0], [.70, .52, .38], 10); quad([bk, 3.94, z0], [X0, 3.94, z0], [X0, 3.94, z1], [bk, 3.94, z1], [.90, .84, .74], 0);
    box(X0 - .3, 0, z0 + 3.2, X0, 3.3, z0 + 3.5, wall, 0); box(X0 - .3, 0, z1 - .9, X0, 3.3, z1 - .3, wall, 0); box(X0 - .3, 0, z0 + .3, X0, 1.0, z0 + 3.2, [.66, .36, .25], 13);
    box(X0 - .3, 3.0, z0, X0 + .16, 3.95, z1, [.95, .36, .03], 0, { f: ALL }); quad([X0 + .175, 3.02, z1 - .1], [X0 + .175, 3.02, z0 + .1], [X0 + .175, 3.93, z0 + .1], [X0 + .175, 3.93, z1 - .1], [1, 1, 1], 15, [[.001, .5615], [.749, .5615], [.749, .4695], [.001, .4695]]);
    awning(X0 + .16, 1, z0 + .4, z1 - .4, 2.55, 1.5, [.96, .33, .02]);
    for (var r = 0; r < 4; r++) { var sy = .75 + r * .72; box(bk, sy, z0 + .6, bk + .5, sy + .05, z1 - .6, [.50, .34, .22], 10, { f: 'XYyzZ' }); var sz2 = z0 + .8; while (sz2 < z1 - 1.2) { var bw = .16 + R() * .34, bh2 = .2 + R() * .34, bc = [[1, .45, .1], [.93, .88, .8], [.18, .28, .42], [.80, .33, .22], [.42, .55, .42], [.95, .72, .3]][Math.floor(R() * 6)]; if (R() > .14) { if (R() > .45) box(bk + .06, sy + .05, sz2, bk + .42, sy + .05 + bh2, sz2 + bw, bc, 0); else lathe(bk + .24, sy + .05, sz2 + bw / 2, [[bw * .42, 0], [bw * .46, bh2 * .55], [bw * .2, bh2 * .8], [bw * .2, bh2]], bc, 20, 10); } sz2 += bw + .05 + R() * .1; } }
    box(-13.6, .17, -25, -12.4, .95, -22.8, [.60, .42, .28], 10); lathe(-13, .95, -23.9, [[.18, 0], [.26, .36], [.22, .36]], [.84, .42, .26], 0, 14); crown(-13, 1.62, -23.9, .5, .42, 46, [.40, .58, .24], .26);
    [-22.6, -20, -17.4].forEach(function (lz) { beam([-11.2, 2.8, lz], [-11.2, 3.94, lz], .010, [.1, .1, .1]); lathe(-11.2, 2.6, lz, [[.26, 0], [.20, .10], [.07, .20], [.03, .26]], [.96, .42, .08], 20, 18); lathe(-11.2, 2.53, lz, [[0, 0], [.07, .03], [.09, .09], [.05, .14]], [1, .78, .48], 6, 12); });
    box(-11.35, .92, -22.1, -9.35, 1.0, -17.9, [.80, .55, .35], 10, { f: ALL }); box(-11.2, .17, -21.9, -9.5, .92, -18.1, [.56, .38, .25], 10);
    lathe(-10.75, 1.0, -20.75, [[.045, 0], [.062, .02], [.068, .11], [.062, .115], [.058, .10], [0, .10]], [.95, .93, .9], 20, 26); lathe(-10.75, 1.101, -20.75, [[.058, 0], [0, .001]], [.30, .17, .09], 20, 20); lathe(-10.75, 1.0, -20.75, [[.11, .0], [.115, .012], [.05, .008]], [.95, .93, .9], 20, 26);
    box(-10.95, 1.0, -20.35, -10.62, 1.022, -19.92, [.16, .26, .40], 0); box(-10.93, 1.022, -20.33, -10.64, 1.03, -19.94, [.95, .94, .91], 0); beam([-10.9, 1.04, -20.0], [-10.68, 1.04, -20.2], .006, [.95, .4, .05], 20);
    lathe(-10.02, 1.0, -20.72, [[.075, 0], [.10, .13], [.085, .13], [.08, .11], [0, .11]], [.87, .45, .27], 0, 20); crown(-10.02, 1.22, -20.72, .13, .11, 34, [.42, .62, .26], .075);
    var pc = [-10.3, 1.0, -20.2], ph = .42, hw = .125, hl = .2625, U = [Math.cos(ph), 0, Math.sin(ph)], WW = [Math.sin(ph), 0, -Math.cos(ph)], th = 1.026; function pp(a, b, y) { return [pc[0] + U[0] * a + WW[0] * b, y, pc[2] + U[2] * a + WW[2] * b]; }
    [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].forEach(function (e) { quad(pp(e[0] * hw * .9, e[1] * hl * .9, 1.0), pp(e[2] * hw * .9, e[3] * hl * .9, 1.0), pp(e[2] * hw * .9, e[3] * hl * .9, th - .001), pp(e[0] * hw * .9, e[1] * hl * .9, th - .001), [.12, .12, .14], 16); });

    var solid = D.length / 13, parts = [];
    function part(fn) { var s = D.length / 13; fn(); parts.push([s, D.length / 13 - s]); }
    function wheel(x, z, r, w) { var s = x > 0 ? 1 : -1, k = 16; for (var i = 0; i < k; i++) { var a = i / k * 6.283, b = (i + 1) / k * 6.283, A = [Math.cos(a), Math.sin(a)], B = [Math.cos(b), Math.sin(b)], X = x + s * w; quad([x - s * w, r + A[1] * r, z + A[0] * r], [X, r + A[1] * r, z + A[0] * r], [X, r + B[1] * r, z + B[0] * r], [x - s * w, r + B[1] * r, z + B[0] * r], [.05, .05, .055], 0, null, 0, [0, (A[1] + B[1]) / 2, (A[0] + B[0]) / 2]); [[1, .62, [.05, .05, .055], 0], [.60, 0, [.72, .72, .74], 16]].forEach(function (g) { quad([X, r + A[1] * r * g[0], z + A[0] * r * g[0]], [X, r + B[1] * r * g[0], z + B[0] * r * g[0]], [X, r + B[1] * r * g[1], z + B[0] * r * g[1]], [X, r + A[1] * r * g[1], z + A[0] * r * g[1]], g[2], g[3], null, 0, [s, 0, 0]); }); } }
    function blobShadow(w, l) { quad([-w, .02, l], [w, .02, l], [w, .02, -l], [-w, .02, -l], [0, 0, 0], 12, [[-1, -1], [1, -1], [1, 1], [-1, 1]]); }
    /* body built from cross-sections so the panels curve: [z, half width, bottom, side height, top height, top half width] */
    function hull(S, col, mat) { for (var i = 0; i < S.length - 1; i++) { var a = S[i], b = S[i + 1]; var rg = function (s) { return [[-s[1], s[2]], [-s[1] * 1.02, (s[2] + s[3]) / 2], [-s[1] * .97, s[3]], [-s[5], s[4]], [s[5], s[4]], [s[1] * .97, s[3]], [s[1] * 1.02, (s[2] + s[3]) / 2], [s[1], s[2]]].map(function (p) { return [p[0], p[1], s[0]]; }); }, A = rg(a), B = rg(b); for (var k = 0; k < 7; k++) quad(A[k], B[k], B[k + 1], A[k + 1], col, mat); if (i === 0) for (k = 1; k < 7; k++) quad(A[0], A[k], A[k + 1], A[0], col, mat, null, 0, [0, 0, -1]); if (i === S.length - 2) for (k = 1; k < 7; k++) quad(B[0], B[k], B[k + 1], B[0], col, mat, null, 0, [0, 0, 1]); } }
    function car(col) { return function () {
      blobShadow(1.35, 2.75); hull([[-2.12, .78, .34, .70, .86, .60], [-2.0, .86, .30, .74, .96, .70], [-1.35, .88, .28, .78, 1.00, .74], [0, .89, .28, .78, .99, .76], [1.0, .88, .28, .76, .95, .74], [1.8, .85, .30, .68, .82, .68], [2.12, .76, .34, .58, .68, .56]], col, 16);
      hull([[-1.62, .70, .94, .97, .98, .66], [-1.05, .70, .94, 1.24, 1.40, .56], [.15, .70, .94, 1.25, 1.44, .57], [1.02, .70, .92, .95, .96, .66]], [.03, .04, .055], 23); hull([[-1.02, .57, 1.37, 1.40, 1.43, .50], [-.4, .60, 1.39, 1.43, 1.48, .52], [.12, .57, 1.40, 1.44, 1.47, .50]], col, 16);
      [[-.79, 1.32], [.79, 1.32], [-.79, -1.32], [.79, -1.32]].forEach(function (w) { wheel(w[0], w[1], .33, .11); }); [-1, 1].forEach(function (s) { box(s * .60 - .16, .56, 2.02, s * .60 + .16, .68, 2.13, [1, .95, .85], 6, { f: ALL }); box(s * .62 - .14, .68, -2.14, s * .62 + .14, .80, -2.02, [.75, .05, .03], 6, { f: ALL }); box(s * .90 - .06, .98, .62, s * .90 + .06, 1.10, .80, col, 16, { f: ALL }); }); box(-.32, .46, 2.1, .32, .56, 2.14, [.1, .1, .1], 0, { f: ALL }); box(-.24, .46, -2.15, .24, .57, -2.11, [.9, .88, .8], 0, { f: ALL });
    }; }
    part(car([.90, .89, .86])); part(car([.08, .15, .26])); part(car([.62, .08, .05]));
    part(function () { /* three-wheeler */
      blobShadow(1.05, 1.75); hull([[-1.30, .58, .34, .80, .98, .56], [-1.1, .63, .30, .82, 1.0, .60], [-.45, .63, .30, .70, .78, .60], [.45, .60, .30, .56, .60, .56], [.85, .50, .32, .80, .98, .42], [1.18, .32, .42, .78, .92, .24], [1.30, .18, .50, .70, .80, .12]], [.96, .62, .05], 16);
      hull([[-1.32, .62, 1.52, 1.62, 1.66, .56], [-1.1, .65, 1.55, 1.70, 1.76, .58], [.5, .62, 1.56, 1.70, 1.77, .55], [.86, .54, 1.52, 1.60, 1.64, .46]], [.06, .20, .14], 19); quad([-.44, .96, .92], [.44, .96, .92], [.46, 1.58, .74], [-.46, 1.58, .74], [.05, .07, .09], 23); [-1, 1].forEach(function (s) { beam([s * .60, .9, -1.2], [s * .60, 1.6, -1.2], .025, [.1, .1, .1]); beam([s * .46, .95, .90], [s * .48, 1.6, .74], .025, [.1, .1, .1]); wheel(s * .54, -.85, .24, .08); }); quad([.60, .98, -1.24], [-.60, .98, -1.24], [-.58, 1.56, -1.28], [.58, 1.56, -1.28], [.06, .20, .14], 19);
      box(-.52, .62, -.98, .52, .82, -.42, [.16, .12, .11], 0, { f: ALL }); box(-.52, .82, -1.05, .52, 1.25, -.92, [.16, .12, .11], 0, { f: ALL }); wheel(.05, 1.02, .24, .05); wheel(-.05, 1.02, .24, .05); lathe(0, .68, 1.24, [[0, 0], [.09, .02], [.09, .12], [0, .14]], [1, .95, .8], 6, 10);
    });
    function pin(col, hc) { return function () { /* map pin with its point at the origin */ lathe(0, 0, 0, [[0, 0], [.07, .30], [.20, .75], [.42, 1.25], [.70, 1.72], [.90, 2.10], [1.0, 2.50], [.95, 2.88], [.76, 3.20], [.45, 3.42], [0, 3.50]], col, 18, 32); [1, -1].forEach(function (s) { for (var i = 0; i < 24; i++) { var a = i / 24 * 6.283, b = (i + 1) / 24 * 6.283, z = 1.0 * s, c = 2.50; quad([0, c, z], [Math.cos(a) * .46 * s, c + Math.sin(a) * .46, z], [Math.cos(b) * .46 * s, c + Math.sin(b) * .46, z], [0, c, z], hc, 20, null, 0, [0, 0, s]); } }); }; }
    part(pin([1, .30, .01], [1, .97, .92])); part(pin([.86, .86, .88], [.45, .48, .54]));
    part(function () { quad(pp(-hw, -hl, th), pp(hw, -hl, th), pp(hw, hl, th), pp(-hw, hl, th), [.1, .1, .1], 7, [[-.5, -1.05], [.5, -1.05], [.5, 1.05], [-.5, 1.05]]); });
    var n0 = D.length, n1 = n0 + LF.length, a32 = new Float32Array(n1 + FB.length); a32.set(D); a32.set(LF, n0); a32.set(FB, n1);
    return { data: a32, solid: solid, parts: parts, leaf: [n0 / 13, LF.length / 13], wall: [n1 / 13, FB.length / 13] };
  }

  var PATH = [
    [0, [17, 47, 62], [-3, 0, -30], 40], [.20, [13, 36, 48], [-3, 1, -32], 41], [.46, [4.2, 13, 20], [-2.8, 4.6, -30], 45],
    [.64, [1.2, 3.6, -4.5], [-6.6, 3.0, -24], 50], [.76, [-4.2, 2.15, -15.6], [-11.0, 1.35, -20.9], 46],
    [.86, [-8.75, 1.86, -18.75], [-10.36, .99, -20.3], 40], [.93, [-9.62, 1.52, -19.45], [-10.31, 1.02, -20.21], 36], [1, [-10.265, 1.085, -20.15], [-10.30, 1.02, -20.20], 34]
  ];
  function pathAt(u) {
    var n = PATH.length, i = 0; while (i < n - 2 && u > PATH[i + 1][0]) i++; var a = PATH[i], b = PATH[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (u - a[0]) / h));
    function herm(g) { function sl(k) { if (k === 0 || k === n - 1) { var p = k === 0 ? 0 : n - 2; return (g(PATH[p + 1]) - g(PATH[p])) / (PATH[p + 1][0] - PATH[p][0]); } var x = (g(PATH[k]) - g(PATH[k - 1])) / (PATH[k][0] - PATH[k - 1][0]), y = (g(PATH[k + 1]) - g(PATH[k])) / (PATH[k + 1][0] - PATH[k][0]); return x * y <= 0 ? 0 : 2 * x * y / (x + y); } var t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * g(a) + (t3 - 2 * t2 + t) * sl(i) * h + (-2 * t3 + 3 * t2) * g(b) + (t3 - t2) * sl(i + 1) * h; }
    var e = [0, 1, 2].map(function (k) { return herm(function (q) { return q[1][k]; }); }), l = [0, 1, 2].map(function (k) { return herm(function (q) { return q[2][k]; }); });
    return { eye: e, look: l, fov: herm(function (q) { return q[3]; }), dist: Math.hypot(e[0] - l[0], e[1] - l[1], e[2] - l[2]) };
  }

  function create(gl, opt) {
    G = window.GSMGL; sub = G.sub; cross = G.cross; norm = G.norm; var small = opt.small, H = G.HEAD, SUN = norm([.62, .47, -.56]), m, S, LP, hb = [-62, -150, 124, 220], TA = gl.TEXTURE_2D_ARRAY, du, vao;
    var P = { wall: G.prog(gl, H + VS, H + '#define FAC\n' + FS), city: G.prog(gl, H + VS, H + FS), dep: G.prog(gl, H + VS, H + DEPTH_FS), mat: G.prog(gl, G.QUAD_VS, H + MAT_FS), nrm: G.prog(gl, G.QUAD_VS, H + NRM_FS), dome: G.prog(gl, G.QUAD_VS, H + G.NOISE + DOME_FS) }, empty = gl.createVertexArray();
    var af = gl.getExtension('EXT_texture_filter_anisotropic'), an = af ? Math.min(3, gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 0;
    function tex(unit, target, min, wrap) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(target, t); gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, min === gl.NEAREST ? gl.NEAREST : gl.LINEAR); gl.texParameteri(target, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(target, gl.TEXTURE_WRAP_T, wrap); if (an && min === gl.LINEAR_MIPMAP_LINEAR) gl.texParameterf(target, af.TEXTURE_MAX_ANISOTROPY_EXT, unit === 6 ? 1 : an); return t; }
    function depthTarget(unit, w, h, cmp) { var t = tex(unit, gl.TEXTURE_2D, cmp ? gl.LINEAR : gl.NEAREST, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); if (cmp) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); } var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
    function depthPass(M, w, h) { du = P.dep.u; gl.viewport(0, 0, w, h); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(P.dep.p); gl.uniformMatrix4fv(du.uVP, false, M); if (du.uLP) gl.uniformMatrix4fv(du.uLP, false, M); gl.uniform4f(du.uOff, 0, 0, 0, 1); gl.uniform2f(du.uRot, 1, 0); gl.uniform1i(du.uLf, 6); gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, m.wall[0], m.wall[1]); gl.drawArrays(gl.TRIANGLES, 0, m.solid); gl.drawArrays(gl.TRIANGLES, m.leaf[0], m.leaf[1]); }
    function solidState() { gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); }
    var steps = [
      function () { m = build(small); },
      function () { vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, m.data, gl.STATIC_DRAW); m.data = null; [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 4, 36]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 52, a[2]); }); },
      function () { tex(5, gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, signs()); gl.generateMipmap(gl.TEXTURE_2D); },
      function () { tex(6, gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 512, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, leaves()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, 4); },
      function () {
        gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); var tm = tex(3, TA, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT); gl.texStorage3D(TA, 10, gl.RGBA8, 512, 512, 8); gl.viewport(0, 0, 512, 512); gl.bindVertexArray(empty);
        var tmp = tex(7, gl.TEXTURE_2D, gl.NEAREST, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 512, 512, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); var fa = gl.createFramebuffer(), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fa); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tmp, 0);
        for (var i = 0; i < 8; i++) {
          gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fa); gl.useProgram(P.mat.p); gl.uniform1i(P.mat.u.uL, i); gl.uniform1i(P.mat.u.uO, 5); gl.drawArrays(gl.TRIANGLES, 0, 3);
          gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tm, 0, i); gl.bindTexture(gl.TEXTURE_2D, tmp); gl.useProgram(P.nrm.p); gl.uniform1i(P.nrm.u.uL, i); gl.uniform1i(P.nrm.u.uSrc, 7); gl.drawArrays(gl.TRIANGLES, 0, 3);
        } gl.deleteTexture(tmp); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE3); gl.generateMipmap(TA);
      },
      function () { solidState(); S = small ? 2048 : Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)); var c = [-2, 0, -28]; LP = G.mul(G.ortho(70, 1, 330), G.lookAt([c[0] + SUN[0] * 170, c[1] + SUN[1] * 170, c[2] + SUN[2] * 170], c, [0, 1, 0])); depthTarget(2, S, S, true); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.8, 4); depthPass(LP, S, S); gl.disable(gl.POLYGON_OFFSET_FILL); },
      function () { solidState(); var w = small ? 512 : 1024; depthTarget(4, w, w * 2, false); depthPass(new Float32Array([2 / hb[2], 0, 0, 0, 0, 0, -2 / 60, 0, 0, 2 / hb[3], 0, 0, -1 - 2 * hb[0] / hb[2], -1 - 2 * hb[1] / hb[3], 1, 1]), w, w * 2); }
    ], at = 0;

    var CARS = [[0, 2.4, 0, 30, 5.2], [3, 2.6, 0, 86, 4.0], [1, -2.4, 1, 10, 5.6], [3, -2.5, 1, 62, 4.3], [2, 2.4, 0, 140, 5.0], [0, -2.4, 1, 116, 5.1], [3, 2.5, 0, 176, 4.2], [1, -2.4, 1, 170, 5.4]], PARK = [[3, 4.05, 0, -16], [2, 4.0, 0, -30], [3, -4.05, 1, 4], [1, -4.0, 1, -36], [0, 4.0, 0, 16], [3, 4.05, 0, -48]];
    var RIVAL = [[-11, 10.8, 6], [12.5, 14.4, -8], [12.5, 11.4, -26], [-12, 14.6, -44], [12, 14.8, -60], [-12.5, 11.8, -86]];
    function common(q, VP, eye, s, on) {
      gl.useProgram(q.p); var u = q.u; gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uLP, false, LP); gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uSun, SUN); gl.uniform4fv(u.uHb, hb); gl.uniform1i(u.uSh, 2); gl.uniform1i(u.uMt, 3); gl.uniform1i(u.uHt, 4); gl.uniform1i(u.uSg, 5); gl.uniform1i(u.uLf, 6);
      if (u.uPage) gl.uniform3fv(u.uPage, opt.page); gl.uniform1f(u.uT, s.t); gl.uniform1f(u.uPhone, s.phone); gl.uniform1f(u.uTex, 1 / S); gl.uniform1f(u.uPin, on); gl.uniform3i(u.uK, 5, 5, small ? 2 : 3); gl.uniform4f(u.uOff, 0, 0, 0, 1); gl.uniform2f(u.uRot, 1, 0); return u;
    }
    return {
      /* does one piece of the setup; true once the street is ready to draw */
      prepare: function () { if (at >= steps.length) return true; if (at > 3 && !(P.wall.ready() && P.city.ready() && P.dep.ready() && P.mat.ready() && P.nrm.ready() && P.dome.ready())) return false; steps[at++](); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return at >= steps.length; },
      render: function (s, W, Hh) {
      var q = pathAt(s.u), asp = W / Hh, fov = q.fov * Math.PI / 180; if (asp < 1) fov = 2 * Math.atan(Math.tan(fov / 2) * Math.min(1.55, 1 / Math.pow(asp, .72)));
      var sw = Math.min(1, q.dist / 12), eye = [q.eye[0] + s.px * 1.1 * sw, q.eye[1] - s.py * .6 * sw, q.eye[2]], f = norm(sub(q.look, eye)), up = Math.abs(f[1]) > .8 ? norm([-.3, .7, -.5]) : [0, 1, 0];
      var V = G.lookAt(eye, q.look, up), VP = G.mul(G.persp(fov, asp, Math.max(.012, Math.min(.5, q.dist * .05)), 460), V), tn = Math.tan(fov / 2), u;
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(P.dome.p); u = P.dome.u; gl.uniformMatrix3fv(u.uCam, false, new Float32Array([V[0], V[4], V[8], V[1], V[5], V[9], V[2], V[6], V[10]])); gl.uniform2f(u.uTan, tn * asp, tn); gl.uniform3fv(u.uSun, SUN); gl.uniform1f(u.uT, s.t); gl.uniform1i(u.uN, 0); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
      /* depth first, so each pixel is only shaded once */
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.colorMask(false, false, false, false); depthPass(VP, W, Hh); gl.colorMask(true, true, true, true);
      var on = Math.min(1, Math.max(0, (s.u - .10) / .14)) * (1 - Math.min(1, Math.max(0, (s.u - .70) / .06)));
      gl.bindVertexArray(vao); common(P.wall, VP, eye, s, on); gl.enable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, m.wall[0], m.wall[1]); gl.disable(gl.CULL_FACE); u = common(P.city, VP, eye, s, on);
      function put(p, x, y, z, k, a) { gl.uniform4f(u.uOff, x, y, z, k); gl.uniform2f(u.uRot, Math.cos(a), Math.sin(a)); gl.drawArrays(gl.TRIANGLES, m.parts[p][0], m.parts[p][1]); }
      gl.drawArrays(gl.TRIANGLES, 0, m.solid); gl.drawArrays(gl.TRIANGLES, m.leaf[0], m.leaf[1]); put(6, 0, 0, 0, 1, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      if (s.u < .87) { PARK.forEach(function (p) { put(p[0], p[1], 0, p[3], 1, p[2] ? 0 : Math.PI); }); CARS.forEach(function (p) { var d = (p[3] + s.t * p[4]) % 210; put(p[0], p[1] * .62, 0, p[2] ? -160 + d : 50 - d, 1, p[2] ? 0 : Math.PI); }); }
      if (on > .01) { var b = Math.sin(s.t * 1.6) * .22, e = on * on * (3 - 2 * on); put(4, -7.4, 11.4 + b + (1 - e) * 16, -20, 1.5, .25 + Math.sin(s.t * .7) * .45); RIVAL.forEach(function (r, i) { put(5, r[0], r[1] + (1 - e) * 10, r[2], .55, Math.sin(i * 2 + s.t * .5) * .5); }); }
      gl.disable(gl.DEPTH_TEST);
    } };
  }
  window.GSMCity = { create: create };
})();
