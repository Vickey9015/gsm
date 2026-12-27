/* GSM website: the 3D journey behind the opening scroll.
   Sky and dotted globe, then clouds, then a city street (see city.js), then a phone.
   Everything is drawn in code (plain WebGL2), so there are no video or image files to load. */
(function () {
  'use strict';

  /* ---------- small maths helpers ---------- */
  var sub = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; };
  var cross = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
  var dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
  var norm = function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  function mul(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  }
  function lookAt(e, t, up) {
    var z = norm(sub(e, t)), x = norm(cross(up, z)), y = cross(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]);
  }
  function persp(fov, asp, n, f) {
    var t = 1 / Math.tan(fov / 2);
    return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
  }
  function ortho(s, n, f) {
    return new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (f + n) / (n - f), 1]);
  }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var RAD = Math.PI / 180;

  /* ---------- simplified coastlines, [longitude, latitude] pairs ---------- */
  var LAND = [
    /* Africa */[-6,35.8,-2,35.1,3,36.9,10,37.3,11,35,10.2,34,12,32.9,15.2,32.3,19,30.3,20,32.5,23,32.6,25,31.6,29,30.9,32.3,31.2,32.6,29.9,34,27,35.5,24,37.2,21,37.4,18.8,39.5,15.5,43,12.5,43.3,11.4,45,10.5,51.2,11.8,50.8,9.5,48,4.5,45,2,42,-1,40,-3,39,-5,39.5,-7,40.5,-10.5,40.6,-15,37,-17.8,35,-20,35.5,-24,32.8,-26,32.5,-28.5,30.5,-31,27,-33.5,22,-34.2,18.5,-34.3,18,-31.5,15.2,-27,14.5,-22.5,12,-18,13.5,-12.5,13,-8.8,12,-5.5,9,-1,9.5,3.8,8.5,4.6,6,4.3,4,6.3,1,6,-2,4.8,-7.5,4.4,-11,6.5,-13.3,9,-15,11,-16.8,13,-17.4,14.7,-16.3,17,-17,21,-14.5,26,-11.5,28.3,-9.7,30,-9.2,32.5],
    /* Madagascar */[49.3,-12,50.4,-15.8,47.5,-24.8,45,-25.5,43.5,-22,44.4,-19.8,44.5,-16.2,47,-15.3],
    /* Eurasia */[32.6,29.9,35,29.5,34.9,28,38.5,22,42.7,16.5,43.4,12.7,45,12.9,52.2,15.6,55,17,57.8,19,59.8,22.5,56.4,24.9,56.3,26.3,54,24.2,51.6,24.3,51.3,26.1,50.2,26.6,48.5,28.5,48,30,50.8,29,52.5,27.5,56.5,27,57.5,25.6,61.6,25.1,66.5,25.3,67.5,23.8,69,22.4,72.5,21.5,72.8,19,73.5,16,74.8,12.9,76.3,9.8,77.5,8.1,78.2,8.9,79.8,10.3,80.2,13,80.3,15.5,82.3,16.6,85,19.5,87,21.4,89,21.8,91.8,22.4,92.3,20.8,94.3,16,97.3,16.5,98.6,12,98.3,8,100.4,5.5,103.5,1.3,103.4,4.5,100.3,8.5,99.3,11,100.5,13.4,102.5,12,105,8.6,106.8,10.5,109.3,12,108.5,15.5,105.8,19,108,21.6,113.5,22.2,117,23.6,120,26.5,122,30,120.5,34,119.3,35,122.4,37,118,38.5,121.5,40.8,125,39.7,126.5,37,126.3,34.5,129.2,35.3,129.3,37.5,127.5,39.7,131,43,135.5,44.5,140.5,49,141,53,137,54,142.5,59.2,155,59.3,163,62.5,157,57.5,156.7,51.1,162,56,164,60,170,60,177,62.5,180,65,180,69,170,70,160,69.7,150,71.5,140,72.5,130,71,113,74,105,77.5,95,76,80,72.5,72,73,68,68.5,55,68.5,44,68,41,66.5,37,64,34.5,64.5,33,67,41,66.7,37,69,28,71,20,70,14,67,11,64.5,5,62,5.5,59,8,58,10.8,59,12.5,56,14.3,55.5,16.5,57,19,60,17.3,61.5,21.5,64,24.5,65.8,25,65,21.5,62.5,22.5,60,28.5,60.2,24,59.4,23.5,58,21.3,57,20,54.8,14,54,11,54.2,10.7,57.5,8.2,57,8.6,54,4.5,52.5,1.6,50.7,-1.5,49.6,-4.7,48.5,-1.5,46,-1.6,43.4,-9,43,-9.3,39,-8.8,37,-6.2,36.6,-5.4,36,-2,36.8,0,38.7,0.5,40.5,3.2,42.2,4,43.5,7.5,43.8,10.3,43.8,12.5,41.5,15.7,40,16,38,17,39,16.6,40.3,18.4,40.2,16,41.8,13.6,43.5,12.4,45,13.7,45.6,15,44.5,19.4,41.8,20,39.5,22.5,36.5,24,38,23,40.3,26.2,40.8,28.5,41.2,28,43.5,30.5,46,33,46.2,33.6,44.5,36.5,45.3,39,47.2,37.5,44.8,41.5,42,41.5,41.4,36,41.5,31.5,41.3,29,41,26.5,39.5,27.5,37,30.6,36.7,36,36.6,35.5,33.5,34.3,31.3],
    [-5.5,50,1.3,51.2,1.6,52.7,-2,55.8,-2,57.6,-5,58.6,-6,56.5,-3,54,-4.8,53,-5,51.7,-3,51.4],[-10,52,-6.3,52.2,-6,54.5,-8,55.2,-10,54],[-22,64,-14,64.8,-16,66.4,-22.5,66.3],
    /* Sri Lanka */[80,9.6,81.8,7.5,80.6,6,79.8,7.5],
    [130,31.5,131.5,34.5,136,35.7,140,41,142,45,145,43.5,141.5,41,141,37,139,35,135,33.7],[95.3,5.5,100,1,104,-2,106,-5.8,102,-4,98,.5],[105.2,-6.5,110,-6.7,114.3,-7.8,114,-8.6,106.5,-7.4],[109,1.5,111.5,2.5,115,5,117,7,119,5,117.8,1,116,-4,110.5,-3],[119.5,-5.5,119.5,.5,125,1.5,121,-1,123,-4.5],[131,-.8,138,-1.6,145,-4.5,150.5,-10.5,143,-9,138,-8.3,133,-4],[120.5,18.5,122.3,18,124,13,126.5,7,125.5,6,122,7,122,11,120,14],[120.2,23,121.5,25.2,121,22],
    /* Australia, New Zealand */[114,-22,114.5,-34,118,-35,124,-33,131,-31.5,135.5,-34.8,138,-33,140.5,-38,146.5,-39,150,-37,153.5,-28,149,-21,145.5,-15,142.5,-10.8,141,-17,136,-15.5,136.8,-12,131,-11.5,129,-15,125,-14.5,122,-18],[172.7,-34.5,178.5,-37.8,175.3,-41.5,174,-41.7,171,-45.8,168.5,-46.6,166.5,-45.8,172,-41,174.7,-39,174.8,-37],
    /* Americas */[-168,65.7,-166,60.5,-158,58.5,-164,54.6,-152,59,-146,60.8,-138,59,-131,54,-124.5,48.5,-124,40.5,-120.7,34.6,-117,32.5,-112.5,27,-109.5,23,-112,28.5,-114.7,31.7,-109.5,26,-105.5,20.5,-97,15.8,-94,16.2,-87.7,13,-85.8,10,-83,8.3,-79.5,7.4,-77.3,8.5,-79.5,9.5,-83.3,10.5,-83.5,15,-88.5,15.8,-87,21.4,-90.4,21,-91.5,18.5,-95.5,18.7,-97.5,22.5,-97.2,27.5,-94,29.6,-89.3,29.2,-84,30,-82.7,27.7,-81,25.2,-80.2,27,-81.2,31.5,-75.6,35.3,-74,40.5,-70,41.7,-70,43.7,-66,44.2,-60.5,46.8,-65,48.8,-59,50,-55.7,53,-61.5,57,-65,60,-70,61,-78,62.3,-78,58.5,-76.5,56,-79.5,51.5,-82.3,55,-92,57,-94.5,59,-93,62,-87,64,-86,67.5,-95,68,-108,68,-125,70,-140,69.6,-156,71.3,-166,68.3,-161,66.3],
    [-73,78,-60,82.5,-30,83.5,-18,80,-20,73,-24,69.5,-40,65,-43.5,60,-51,63,-54,69,-58,75],[-65,62.5,-62,67,-72,71.5,-88,73.5,-80,69.5,-73,65],[-117,70,-105,69,-102,72,-117,73],[-90,77,-78,76.5,-65,82,-85,82.5],[-84.5,22,-80,23.1,-74.3,20.2,-77.5,19.9],[-74,19.8,-69,19.5,-68.5,18.3,-74,18.2],
    [-77.3,8.5,-72,12,-67,10.6,-61.8,10.7,-57,6,-51.5,4.2,-50,0,-44,-2.5,-39,-3,-35.2,-5.5,-35,-9,-39,-13.5,-39.3,-18,-41,-22,-48,-26,-49,-29,-53.5,-34,-58,-34.3,-57,-37,-62,-39,-65,-42,-66,-46,-68.5,-50.5,-66,-55,-72,-53.5,-75,-48,-73,-41,-73.5,-37,-71.5,-31,-70.3,-18.5,-76,-14,-81,-6,-80,-2.5,-78.8,1.5,-77.5,4,-77.8,7],
    [-180,-78,-150,-76,-100,-73,-65,-66,-60,-75,-20,-72,20,-70,60,-67,110,-66,150,-69,180,-78,180,-90,-180,-90]
  ];
  var CASPIAN = [47,45,51,46.7,53,45,51,43,53.5,40,54,37,50,37.3,49.2,40.5,47.5,43];

  function landCanvas(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
    function poly(p, col) {
      x.fillStyle = col; x.beginPath();
      for (var i = 0; i < p.length; i += 2) x.lineTo((p[i] + 180) / 360 * w, (90 - p[i + 1]) / 180 * h);
      x.closePath(); x.fill();
    }
    LAND.forEach(function (p) { poly(p, '#fff'); });
    poly(CASPIAN, '#000');
    return c;
  }

  /* ---------- shaders ---------- */
  var HEAD = '#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\n';
  var NOISE =
    'uniform sampler2D uN;\n' +
    'float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 u=i.xy+vec2(37.,239.)*i.z+f.xy;vec2 g=textureLod(uN,(u+.5)/256.,0.).xy;return mix(g.x,g.y,f.z);}\n' +
    'float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}\n';
  var QUAD_VS = HEAD + 'out vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=p;gl_Position=vec4(p*2.-1.,0.,1.);}';

  var SKY_FS = HEAD + NOISE + [
    'in vec2 v;out vec4 o;uniform vec2 uRes;uniform float uT,uR,uMist,uRush,uMY;uniform vec2 uC;uniform mat3 uRot;uniform sampler2D uLand;uniform vec3 uPage;',
    'void main(){',
    ' vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;',
    ' vec2 q=p/(1.+uRush*1.4);',
    ' float t=uT*.012;',
    ' float w=fbm(vec3(q*1.5+vec2(t,0.),t*.6));',
    ' float c=fbm(vec3(q*2.1+vec2(w*1.5+t*1.4,w*.8),3.+t));',
    ' float d=smoothstep(.27,.66,c);',
    ' vec3 deep=mix(vec3(.60,.69,.82),vec3(.72,.79,.89),v.y);',
    ' vec3 sky=mix(deep,vec3(.985,.985,.99),d);',
    ' float sun=exp(-2.6*length(p-vec2(.62,.36)));',
    ' sky=mix(sky,vec3(1.,.90,.79),sun*.62);',
    ' float mist=smoothstep(.12,-.42,p.y-uMY+.05*(c-.5))*uMist;',
    ' sky=mix(sky,uPage,mist);',
    ' vec3 col=sky;',
    ' vec2 g=(p-uC)/uR;float r=length(g);',
    ' float px=1.5/(uR*uRes.y);',
    ' float halo=exp(-max(r-1.,0.)*7.)*.55;',
    ' col=mix(col,vec3(1.,.74,.50),halo*step(1.,r)*.55*(1.-.55*mist));',
    ' float cover=1.-smoothstep(1.-px,1.+px,r);',
    ' if(cover>0.){',
    '  vec3 n=vec3(g,sqrt(max(0.,1.-r*r)));vec3 ob=n*uRot;',
    '  vec2 uv=vec2(atan(ob.x,ob.z)/6.2831853+.5,.5-asin(clamp(ob.y,-1.,1.))/3.14159265);',
    '  float land=textureLod(uLand,uv,0.).r;',
    '  float li=clamp(dot(n,normalize(vec3(-.52,.55,.66))),0.,1.);',
    '  vec3 sea=mix(vec3(.020,.052,.105),vec3(.085,.20,.37),li);',
    '  sea+=vec3(.12,.24,.36)*pow(clamp(dot(n,normalize(vec3(-.3,.36,.88))),0.,1.),18.)*.5;',
    '  vec3 gr=mix(vec3(.05,.075,.12),vec3(.17,.22,.31),li);',
    '  vec3 s=mix(sea,gr,smoothstep(.35,.65,land)*.85);',
    '  float f=pow(1.-n.z,2.6);',
    '  s=mix(s,vec3(1.,.62,.34),f*.62*(.35+li));',
    '  s=mix(s,sky,smoothstep(.0,1.,mist)*.96);',
    '  col=mix(col,s,cover);',
    ' }',
    ' o=vec4(col,1.);',
    '}'].join('\n');

  var DOT_VS = HEAD + [
    'layout(location=0) in vec4 aP;uniform vec2 uRes,uC,uM;uniform float uR,uS,uA,uT;uniform mat3 uRot;out vec4 vC;',
    'void main(){',
    ' vec3 n=uRot*aP.xyz;vec2 p=uC+uR*n.xy;',
    ' float li=clamp(dot(n,normalize(vec3(-.62,.42,.55)))*.62+.45,0.,1.);',
    ' float m=exp(-dot(p-uM,p-uM)/(.012+uR*uR*.010));',
    ' p+=normalize(p-uM+1e-4)*m*uS*uR*.55;',
    ' float s=uS*uR*uRes.y*mix(.34,.96,li)*(1.+m*.7)*smoothstep(.02,.32,n.z);',
    ' float a=smoothstep(.03,.22,n.z)*uA;',
    ' vec3 c=mix(vec3(.98,.36,.02),vec3(1.,.66,.30),li*li);',
    ' vC=vec4(mix(c,vec3(1.,.90,.74),m*.7),a);',
    ' gl_PointSize=max(s,1.2);',
    ' gl_Position=vec4(p.x*2.*uRes.y/uRes.x,p.y*2.,0.,n.z>0.?1.:0.);if(n.z<=0.)gl_Position=vec4(2.,2.,2.,1.);',
    '}'].join('\n');
  var DOT_FS = HEAD + 'in vec4 vC;out vec4 o;uniform vec2 uRes;uniform float uMist,uMY;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);float w=fwidth(r);float a=1.-smoothstep(1.-w*1.2,1.,r);float y=(gl_FragCoord.y-.5*uRes.y)/uRes.y;a*=1.-smoothstep(.10,-.34,y-uMY)*uMist;o=vec4(vC.rgb,vC.a*a);}';

  /* cloud layer over the globe, and the cloud rush between scenes */
  var VEIL_FS = HEAD + NOISE + [
    'in vec2 v;out vec4 o;uniform vec2 uRes,uC;uniform float uT,uR,uAmt,uZoom,uGlobe,uWhite,uWarm,uMist,uMY;uniform mat3 uRot;uniform vec3 uPage;',
    'void main(){',
    ' vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;float a=0.;vec3 c=vec3(1.);',
    ' if(uGlobe>0.){vec2 g=(p-uC)/uR;float r2=dot(g,g);if(r2<1.){',
    '  vec3 n=vec3(g,sqrt(1.-r2));vec3 ob=n*uRot;float t=uT*.006;',
    '  float w=fbm(ob*2.4+vec3(0.,t,4.));float k=fbm(ob*4.6+w*2.4+vec3(t*2.,0.,1.));',
    '  float cl=smoothstep(.50,.80,k)*smoothstep(1.,.86,r2);float li=clamp(dot(n,normalize(vec3(-.52,.55,.66)))*.7+.42,0.,1.);',
    '  float ms=smoothstep(.10,-.34,p.y-uMY)*uMist;',
    '  a=cl*.80*uGlobe*(1.-ms);c=mix(vec3(.55,.62,.74),vec3(1.),li);}}',
    ' if(uAmt>0.){',
    '  float e=0.;vec3 s=vec3(p,0.);float z=exp(-uZoom*.8);',
    '  float w=fbm(vec3(p*z*3.4,uZoom*.5));',
    '  float k1=fbm(vec3(p*z*4.2+w*2.6,uZoom*.9+7.));float k2=fbm(vec3(p*z*1.2-w*.8,uZoom*.6+2.));',
    '  float k=k1*.55+k2*.55;e=smoothstep(1.02-uAmt*1.12,1.36-uAmt*1.30,k+length(p)*.10);',
    '  vec3 cc=mix(vec3(.66,.72,.81),vec3(1.),smoothstep(.26,.62,k1));cc=mix(cc,mix(vec3(.93,.80,.66),vec3(1.,.965,.91),smoothstep(.22,.58,k1)),uWarm);',
    '  c=mix(c,cc,max(e,step(a,.001)));a=a+(1.-a)*e;',
    ' }',
    ' c=mix(c,uPage,uWhite);a=max(a,uWhite);',
    ' o=vec4(c,a);',
    '}'].join('\n');

  /* starts a shader compiling and returns at once; ready() turns true when the graphics card has finished */
  function prog(gl, vs, fs) {
    var p = gl.createProgram(), par = gl.getExtension('KHR_parallel_shader_compile'), sh = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); gl.attachShader(p, o); return o; });
    gl.linkProgram(p);
    var q = { p: p, u: null, ready: function () {
      if (q.u) return true; if (par && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) return false;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Shader: ' + (gl.getShaderInfoLog(sh[0]) || '') + (gl.getShaderInfoLog(sh[1]) || '') + (gl.getProgramInfoLog(p) || ''));
      q.u = {}; for (var i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { var a = gl.getActiveUniform(p, i); q.u[a.name] = gl.getUniformLocation(p, a.name); } return true;
    } };
    return q;
  }
  window.GSMGL = { sub: sub, cross: cross, dot: dot, norm: norm, mul: mul, lookAt: lookAt, persp: persp, ortho: ortho, rng: rng, prog: prog, HEAD: HEAD, NOISE: NOISE, QUAD_VS: QUAD_VS };

  /* ---------- renderer ---------- */
  function create(canvas, opt) {
    opt = opt || {};
    var gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.keep });
    if (!gl) return null;
    var small = !!opt.small;

    var P;
    P = { sky: prog(gl, QUAD_VS, SKY_FS), dot: prog(gl, DOT_VS, DOT_FS), veil: prog(gl, QUAD_VS, VEIL_FS) };

    /* noise and land textures */
    var N = 256, R = rng(5), A = new Uint8Array(N * N); for (var i = 0; i < A.length; i++) A[i] = R() * 256;
    var nd = new Uint8Array(N * N * 2); for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) { nd[(y * N + x) * 2] = A[y * N + x]; nd[(y * N + x) * 2 + 1] = A[((y + 239) % N) * N + (x + 37) % N]; }
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    var tN = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tN);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, N, N, 0, gl.RG, gl.UNSIGNED_BYTE, nd);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    var LW = 1024, LH = 512, lc = landCanvas(LW, LH), px = lc.getContext('2d').getImageData(0, 0, LW, LH).data;
    var tL = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tL);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lc);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    /* land dots at two densities, evenly spread over the sphere */
    function dots(n) {
      var o = [], g = Math.PI * (3 - Math.sqrt(5));
      for (var i = 0; i < n; i++) {
        var yy = 1 - (i + .5) / n * 2, r = Math.sqrt(1 - yy * yy), th = i * g, xx = Math.sin(th) * r, zz = Math.cos(th) * r;
        var lon = Math.atan2(xx, zz) / 6.2831853 + .5, lat = .5 - Math.asin(yy) / Math.PI;
        if (px[(Math.min(LH - 1, lat * LH | 0) * LW + Math.min(LW - 1, lon * LW | 0)) * 4] > 127) o.push(xx, yy, zz, 1);
      }
      var vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      return { vao: vao, n: o.length / 4, s: Math.sqrt(4 * Math.PI / n) };
    }
    var dA = dots(small ? 9000 : 13000), dB = dots(small ? 42000 : 64000), empty = gl.createVertexArray();
    var city = null, PAGE = [.969, .973, .984], cityOk = false, bad = false;
    function base() { if (bad) return false; try { return P.sky.ready() && P.dot.ready() && P.veil.ready(); } catch (e) { bad = true; if (window.console) console.warn(e.message); return false; } }
    /* call once per frame until it returns true; each call does a small piece of the street's setup */
    function prepare() {
      if (cityOk || (city && city.bad)) return true;
      try { if (!city) city = window.GSMCity.create(gl, { small: small, page: PAGE }); else cityOk = city.prepare(); } catch (e) { if (window.console) console.warn(e.message); city = { bad: true }; }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); return cityOk || !!city.bad;
    }

    var W = 1, H = 1, scale = 1;
    function resize(w, h, dpr) { W = Math.max(2, Math.round(w * dpr * scale)); H = Math.max(2, Math.round(h * dpr * scale)); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } }
    function rot(lon, lat) {
      var a = -lon * RAD, b = lat * RAD, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      /* row-major: Rx(lat) * Ry(-lon) */ return [ca, 0, sa, sb * sa, cb, -sb * ca, -cb * sa, sb, cb * ca];
    }
    function colMajor(m) { return new Float32Array([m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]); }
    function quad(p) { gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function render(s) {
      if (!base()) return false;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.CULL_FACE);
      var u, t = s.t, m = null;
      if (s.scene === 'globe') {
        m = rot(s.lon, s.lat); var M = colMajor(m);
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
        gl.useProgram(P.sky.p); u = P.sky.u; gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uT, t); gl.uniform1f(u.uR, s.r); gl.uniform2f(u.uC, s.x, s.y); gl.uniform1f(u.uMist, s.mist); gl.uniform1f(u.uMY, s.my0 || 0); gl.uniform1f(u.uRush, s.rush || 0);
        gl.uniformMatrix3fv(u.uRot, false, M); gl.uniform1i(u.uN, 0); gl.uniform1i(u.uLand, 1); gl.uniform3fv(u.uPage, PAGE); quad();
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(P.dot.p); u = P.dot.u; gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uT, t); gl.uniform1f(u.uR, s.r); gl.uniform2f(u.uC, s.x, s.y); gl.uniform1f(u.uMist, s.mist); gl.uniform1f(u.uMY, s.my0 || 0); gl.uniformMatrix3fv(u.uRot, false, M); gl.uniform2f(u.uM, s.mx, s.my);
        var k = Math.min(1, Math.max(0, (s.r - .5) / .5)); k = k * k * (3 - 2 * k);
        [[dA, 1 - k], [dB, k]].forEach(function (d) { if (d[1] <= .01) return; gl.uniform1f(u.uS, d[0].s); gl.uniform1f(u.uA, d[1]); gl.bindVertexArray(d[0].vao); gl.drawArrays(gl.POINTS, 0, d[0].n); });
      } else if (s.scene === 'city' && cityOk) {
        city.render(s, W, H);
      } else { gl.clearColor(PAGE[0], PAGE[1], PAGE[2], 1); gl.clear(gl.COLOR_BUFFER_BIT); }
      if (s.veil > .001 || s.white > .001 || s.scene === 'globe') {
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(P.veil.p); u = P.veil.u;
        gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uT, t); gl.uniform1f(u.uAmt, s.veil); gl.uniform1f(u.uZoom, s.vz || 0); gl.uniform1f(u.uWhite, s.white); gl.uniform1f(u.uWarm, s.scene === 'city' ? 1 : 0); gl.uniform3fv(u.uPage, PAGE); gl.uniform1i(u.uN, 0);
        gl.uniform1f(u.uGlobe, s.scene === 'globe' ? 1 : 0); gl.uniform1f(u.uMist, s.mist || 0); gl.uniform1f(u.uMY, s.my0 || 0); if (m) { gl.uniformMatrix3fv(u.uRot, false, colMajor(m)); gl.uniform1f(u.uR, s.r); gl.uniform2f(u.uC, s.x, s.y); }
        quad();
      }
    }
    /* where a place on the globe lands on screen, as fractions of the stage */
    function project(s, lon, lat) {
      var cl = Math.cos(lat * RAD), p = [cl * Math.sin(lon * RAD), Math.sin(lat * RAD), cl * Math.cos(lon * RAD)], m = rot(s.lon, s.lat);
      var X = m[0] * p[0] + m[1] * p[1] + m[2] * p[2], Y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2], Z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2];
      return { x: .5 + (s.x + s.r * X) * H / W, y: .5 - (s.y + s.r * Y), z: Z };
    }
    return { render: render, resize: resize, project: project, prepare: prepare, ready: base, cityReady: function () { return cityOk; }, failed: function () { return bad; }, setScale: function (k) { scale = k; }, getScale: function () { return scale; }, gl: gl };
  }
  window.GSMScene = { create: create };
})();
