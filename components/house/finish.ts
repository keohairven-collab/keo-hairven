import * as T from "three";

// Coordinates in metres keep the grain continuous across adjacent panels.
// The same shader shades repeated instances and the winding ceiling fixtures.
const vertex = `
varying vec3 p,n;
varying vec2 v;
void main(){
  vec4 q=vec4(position,1.);
  vec3 norm=normal;
  #ifdef USE_INSTANCING
    q=instanceMatrix*q;
    mat3 im=mat3(instanceMatrix);
    norm=im*(normal / vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])));
  #endif
  p=(modelMatrix*q).xyz;
  n=normalize(inverseTransformDirection(normalMatrix*norm,viewMatrix));
  v=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const noise = `
float hash(vec2 p){
  vec3 v=fract(p.xyx*.1031);
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
float grain(vec2 p){ return noise(p)*.54 + noise(p*2.13)*.27 + noise(p*4.32)*.14+noise(p*9.01)*.05; }
`;

export function finishes(museum: boolean, light: { value: number }) {
  const materials = new Map<string, T.ShaderMaterial>();
  function surface(hex: string, mode = 0) {
    const key = hex + mode;
    let material = materials.get(key);
    if (!material) {
      material = new T.ShaderMaterial({
        uniforms: {
          base: { value: new T.Color(hex).convertLinearToSRGB() },
          mode: { value: mode },
          day: light,
          art: { value: museum ? 1 : 0 },
        },
        vertexShader: "#include <common>\n" + vertex,
        fragmentShader:
          noise +
          `
       varying vec3 p,n;
       varying vec2 v;
       uniform vec3 base;
       uniform float day, mode,art;
       void main(){
         vec3 N=normalize(n), V=normalize(cameraPosition-p);
         vec3 R=reflect(-V,N);
         float h=p.y,axis=p.x+p.z;
         float side=min(1.,abs(p.x)*.25);
         float dz=mod(p.z-mix(2.15,-.45,art)+1.975,3.95)-1.975;
         float beam=exp(-.60*dz*dz-0.46*pow(abs(h-2.65),2.));
         float fill=.64+.18*N.y+.12*N.z-.03*N.x+.22*day;
         float fall=max(.58,1.-.009*distance(p,cameraPosition));
         float l=fill + side*(.72*beam+.2*exp(-4.*abs(h-.48)));
         l+=.55*(1.-side)*exp(-.32*pow(abs(p.z-4.23),2.));
         vec3 c=base*l;
         float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
         if(mode==1.){ // walnut
           float g=grain(vec2(axis*9.,h*.6));
           float thin=sin(140.*axis + 12.*g+noise(vec2(axis*80.,h*5.))*2.);
           c*=.64+.55*g+.15*thin+.11*hash(gl_FragCoord.xy);
           c+=base*.19*rim;
         }
         if(mode==2.){ // brushed metal
           float r=R.x+R.z*.49;
           float band=.5+.5*sin(10.*r+3.*R.y);
           float streak=smoothstep(.81,1.,band)+.34*smoothstep(.83,1.,cos(49.*r));
           float sky=smoothstep(-.32,.15,R.y);
           c=base*(.37+.24*sky+.24*l+.45*streak-.21*sin(R.y*9.)) +vec3(.28,.25,.20)*(streak+rim);
         }
         if(mode==3.){ // stone
           vec2 st=vec2(axis*1.4,h*3.+p.z*.5);
           float g=grain(st);
           c*=.7+.45*g+.04*noise(st*98.)-.09*smoothstep(.92,1.,sin(26.*g+st.y));
         }
         if(mode==4.){ // lightbox
           vec2 d=abs(v-.5)*2.;
           float corner=pow(d.x,6.)+pow(d.y,8.);
           c=base*(.72+.22*v.y+day*.20+corner*.28-.18*pow(1.-v.y,4.));
           c+=.1*vec3(1.,.81,.55)*smoothstep(.44,.50,abs(v.x-.5));
         }
         if(mode==5.)c=base;
         if(mode==6.){ // pool of light over plaster
           vec2 a=(v-vec2(.5,.87))*vec2(3.3,1.52);
           float g=exp(-dot(a,a)*1.3);
           c=base*(.68+.67*g+.19*day+.13*noise(v*370.))+vec3(1.,.86,.68)*g*.42;
         }
         if(mode==7.){ // gathered velvet
           float f=cos(27.*axis+sin(4.*axis)*1.8+.07*h);
           c*=.68+.38*f+.08*cos(64.*axis)+.1*hash(gl_FragCoord.xy);
         }
         if(mode!=5.) {
           c*=fall*mix(vec3(1.,.91,.84),vec3(1.,1.,1.),day);
           c*=.71+.29*smoothstep(0.,.32,h);
         }
         gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(2.2)),1.);
         #include <colorspace_fragment>
       }`,
      });
      materials.set(key, material);
    }
    return material;
  }
  return surface;
}

export function terrazzo(
  target: T.WebGLRenderTarget,
  size: T.Vector2,
  museum: boolean,
  light: { value: number },
) {
  return new T.ShaderMaterial({
    uniforms: {
      echo: { value: target.texture },
      size: { value: size },
      day: light,
      art: { value: museum ? 1 : 0 },
    },
    vertexShader: "#include <common>\n" + vertex,
    fragmentShader:
      noise +
      `
    varying vec3 p;
    uniform float day,art;
    uniform vec2 size;
    uniform sampler2D echo;
    void main(){
      vec2 st=p.xz;
      vec2 q=gl_FragCoord.xy/size;
      q.y=1.-q.y;
      float g=grain(st*1.8);
      float vein=abs(sin(9.*g+st.x+st.y*1.3));
      float fres=1.-max(0.,normalize(cameraPosition-p).y);
      vec2 off=vec2(.003,.008)*(1.2-fres);
      q+=off*(g-.5);
      vec3 reflected=texture2D(echo,q).rgb*2.;
      reflected+=texture2D(echo,q+off).rgb+texture2D(echo,q-off).rgb;
      reflected+=texture2D(echo,q+off*vec2(1.,-1.)).rgb+texture2D(echo,q-off*vec2(1.,-1.)).rgb;
      vec2 joint=abs(fract((st+1.)/2.)-.5);
      float seam=1.-smoothstep(.001,.003,min(joint.x,joint.y));
      vec3 stone=mix(vec3(.58,.45,.36),vec3(.19,.26,.26),art);
      stone*=.76+.3*g+.08*noise(54.*st)+.09*smoothstep(.89,1.,vein)-seam*.29+.31*day;
      float r=length((st-vec2(0.,4.23))*vec2(.64,1.));
      float ring=min(abs(r-1.57),abs(r-1.63));
      if(art==0.)stone=mix(stone,vec3(.9,.72,.43),1.-smoothstep(.005,.014,ring));
      float shadow=mix(smoothstep(.90,1.34,r),smoothstep(.14,.8,length((st-vec2(0.,-1.14))*vec2(.38,1.))),art);
      float contact=clamp(4.12-abs(p.x),.05,1.)*(.30+.70*shadow);
      vec3 c=mix(stone,pow(reflected/6.,vec3(.455)),.20+fres*.38)*(.53+.47*contact);
      gl_FragColor=vec4(pow(c,vec3(2.2)),1.);
      #include <colorspace_fragment>
    }`,
  });
}
