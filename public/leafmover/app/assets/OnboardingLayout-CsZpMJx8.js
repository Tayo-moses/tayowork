import{r as v,j as o,h,L as y,n as N,E as R}from"./index-Gij-O5Qr.js";import{i as S}from"./AuthParts-DAktgV5j.js";import{L as j}from"./LeafmoverLogo-BND5An3c.js";import{u as F}from"./use-reduced-motion-0Z7wdeZG.js";const E=["About you","Your shop","Location"],T=`
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`,L=`
precision mediump float;
uniform vec2 uRes;
uniform float uTime;

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}
float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(dot(hash2(i), f), dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
             mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)), dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x), u.y);
}
// Three octaves only: large, smooth, silky shapes rather than detailed clouds.
float fbm(vec2 p) {
  float total = 0.0;
  float amp = 0.5;
  mat2 turn = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 3; i++) { total += amp * gnoise(p); p = turn * p; amp *= 0.5; }
  return total;
}

void main() {
  vec2 uv01 = gl_FragCoord.xy / uRes;
  vec2 uv = gl_FragCoord.xy / uRes.y * 0.62;
  float t = uTime * 0.035;

  // The flow: the field is pushed around by itself, so it folds slowly like liquid.
  vec2 q = vec2(fbm(uv + vec2(0.0, t)), fbm(uv + vec2(5.2, 1.3) - 0.8 * t));
  vec2 r = vec2(fbm(uv + 2.4 * q + vec2(1.7, 9.2) + 0.4 * t), fbm(uv + 2.4 * q + vec2(8.3, 2.8) - 0.35 * t));
  float v = clamp(fbm(uv + 2.0 * r) * 1.9 + 0.5, 0.0, 1.0);

  vec3 deep  = vec3(0.027, 0.031, 0.000);
  vec3 base  = vec3(0.110, 0.125, 0.020);
  vec3 olive = vec3(0.192, 0.220, 0.043);
  vec3 moss  = vec3(0.361, 0.412, 0.086);
  vec3 sage  = vec3(0.500, 0.570, 0.140);
  vec3 mist  = vec3(0.788, 0.886, 0.353);

  // Silky tonal field.
  vec3 col = mix(deep, base, smoothstep(0.0, 0.5, v));
  col = mix(col, olive, smoothstep(0.4, 0.95, v) * 0.85);

  // The winding band: one soft-edged river running top to bottom and swaying with the flow, like smoke.
  float river = abs(fbm(uv * 0.8 + 1.4 * q) * 1.5 + (uv01.x - 0.55) * 0.5);
  col = mix(col, moss, smoothstep(0.2, 0.0, river) * 0.48);
  col = mix(col, sage, smoothstep(0.07, 0.0, river) * 0.22);

  // A soft lift of light from the lower left, kept restrained.
  float glow = smoothstep(1.15, 0.0, distance(uv01, vec2(0.12, 0.1)));
  col = mix(col, mist, glow * smoothstep(0.5, 0.95, v) * 0.14);
  // Slightly darker edges.
  float edge = smoothstep(0.35, 1.0, distance(uv01, vec2(0.5)) * 1.3);
  col = mix(col, deep, edge * 0.3);

  gl_FragColor = vec4(col, 1.0);
}
`,A=.5;function k(a){const e=a.getContext("webgl",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!e||e.isContextLost())return null;const s=(u,f)=>{const c=e.createShader(u);return e.shaderSource(c,f),e.compileShader(c),e.getShaderParameter(c,e.COMPILE_STATUS)?c:null},r=s(e.VERTEX_SHADER,T),m=s(e.FRAGMENT_SHADER,L);if(!r||!m)return null;const t=e.createProgram();if(e.attachShader(t,r),e.attachShader(t,m),e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))return null;e.useProgram(t);const i=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,i),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);const n=e.getAttribLocation(t,"aPos");return e.enableVertexAttribArray(n),e.vertexAttribPointer(n,2,e.FLOAT,!1,0,0),{gl:e,resolution:e.getUniformLocation(t,"uRes"),time:e.getUniformLocation(t,"uTime")}}function _({className:a}){const e=v.useRef(null),s=F(),[r,m]=v.useState(!1);return v.useEffect(()=>{const t=e.current;if(!t)return;const i=k(t);if(m(!i),!i)return;const{gl:n}=i;let u=0,f=!0;const c=performance.now()-4e4,p=l=>{n.uniform1f(i.time,(l-c)/1e3),n.drawArrays(n.TRIANGLES,0,3)},g=()=>{const l=Math.max(1,Math.round(t.clientWidth*A)),d=Math.max(1,Math.round(t.clientHeight*A));(t.width!==l||t.height!==d)&&(t.width=l,t.height=d,n.viewport(0,0,l,d),n.uniform2f(i.resolution,l,d)),s&&p(c+4e4)},x=l=>{f&&!document.hidden&&p(l),u=requestAnimationFrame(x)},b=new ResizeObserver(g);b.observe(t);const w=new IntersectionObserver(([l])=>{f=l.isIntersecting});return w.observe(t),g(),s?p(c+4e4):u=requestAnimationFrame(x),()=>{cancelAnimationFrame(u),b.disconnect(),w.disconnect()}},[s]),o.jsx("canvas",{ref:e,"aria-hidden":"true",className:h("block h-full w-full",r&&"hidden",a)})}function P({className:a}){return o.jsxs("aside",{className:h("relative hidden overflow-hidden bg-surface-dark lg:block",a),children:[o.jsx(_,{className:"absolute inset-0"}),o.jsx(y,{to:"/login","aria-label":"Leafmover",className:h("absolute left-10 top-10 rounded-sm",N),children:o.jsx(j,{className:"h-8 w-auto",textColor:"#FFFFFF",leafColor:"var(--lm-primary-6)"})})]})}function C({step:a,total:e}){return o.jsx("div",{className:"mb-10 flex items-center gap-1.5",role:"img","aria-label":`Step ${a} of ${e}`,children:Array.from({length:e},(s,r)=>o.jsx("span",{className:h("h-2 rounded-full transition-all duration-300",r+1===a?"w-6 bg-action-primary":"w-2 bg-surface-tile-active")},r))})}function q({children:a,step:e=1,title:s,description:r,showSteps:m=!0}){const t=R(n=>n.signup),i=v.useId();return o.jsxs("div",{className:"flex min-h-screen flex-col bg-surface",children:[o.jsx(S,{className:"!static lg:hidden",action:o.jsx("p",{className:"min-w-0 max-w-[180px] truncate text-app-body sm:max-w-xs",title:t.email||void 0,children:t.email||"Set up your account"})}),o.jsxs("div",{className:"grid flex-1 lg:min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",children:[o.jsxs("section",{"aria-labelledby":s?i:void 0,className:"relative flex justify-center px-6 pb-16 pt-10 lg:items-center lg:px-12 lg:py-16",children:[o.jsx("p",{className:"absolute right-8 top-8 hidden max-w-xs truncate text-app-body text-ink-secondary lg:block",title:t.email||void 0,children:t.email||"Set up your account"}),o.jsxs("div",{className:"w-full min-w-0 max-w-[460px]",children:[m&&o.jsx(C,{step:e,total:E.length}),s&&o.jsxs("header",{className:"mb-8 flex flex-col gap-4",children:[o.jsx("h1",{id:i,className:"text-app-stat text-ink-title",children:s}),r&&o.jsx("p",{className:"text-b3 text-ink-secondary",children:r})]}),o.jsx("div",{className:"flex flex-col gap-6",children:a})]})]}),o.jsx(P,{className:"lg:order-first"})]})]})}export{q as O};
