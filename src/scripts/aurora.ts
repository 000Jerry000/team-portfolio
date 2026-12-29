import type { Weather } from './page-sky';

/** The pattern that moves on its own: aurora curtains, folding slowly whether or not the page scrolls. */
const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uT, uStr; uniform vec3 uA, uB, uC;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
float curtain(vec2 uv, float seed, float base, out float h){
  float x = uv.x * 1.25;
  float w = noise(vec2(x*1.15 + seed*7.1 + uT*.045, uT*.05 + seed)) + .42*noise(vec2(x*2.9 - uT*.07, seed*3.3 + uT*.04));
  h = uv.y - (base + (w - .7) * .5);
  float fold = x*5. + w*8.;
  float rays = .5 + .5*noise(vec2(fold*1.5 + uT*.16, uT*.11 + seed));
  rays *= .72 + .28*noise(vec2(fold*7. - uT*.2, uT*.16 + seed*2.));
  return smoothstep(-.015, .05, h) * exp(-max(h, 0.) * 3.1) * rays;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; uv.x *= min(uRes.x / uRes.y, 2.2);
  float h1, h2, h3;
  float a = curtain(uv, 1., .34, h1), b = curtain(uv, 2., .52, h2), c = curtain(uv, 3., .16, h3);
  vec4 o = vec4(0.);
  vec3 col; float al;
  col = mix(uB, uC, smoothstep(0., .5, h2)); al = b * .7;  o = vec4(col*al, al) + o*(1.-al);
  col = mix(uA, uB, smoothstep(0., .42, h1)); al = a * .9; o = vec4(col*al, al) + o*(1.-al);
  col = mix(uC, uB, smoothstep(0., .5, h3)); al = c * .5;  o = vec4(col*al, al) + o*(1.-al);
  o *= uStr;
  o.rgb += (hash(gl_FragCoord.xy + fract(uT)) - .5) / 255. * o.a;
  gl_FragColor = o;
}`;

export function createAurora(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;

  let at: Record<string, WebGLUniformLocation | null> = {};
  const setup = () => {
    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    at = Object.fromEntries(['uRes', 'uT', 'uStr', 'uA', 'uB', 'uC'].map((n) => [n, gl.getUniformLocation(prog, n)]));
    return true;
  };
  if (!setup()) return null;
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', setup);

  return {
    /** Curtains are soft, so a half-resolution buffer looks the same and costs a quarter. */
    resize(w: number, h: number, scale = 0.5) {
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(time: number, w: Weather) {
      gl.uniform2f(at.uRes, canvas.width, canvas.height);
      gl.uniform1f(at.uT, time);
      gl.uniform1f(at.uStr, w.strength);
      gl.uniform3fv(at.uA, w.aurora[0]);
      gl.uniform3fv(at.uB, w.aurora[1]);
      gl.uniform3fv(at.uC, w.aurora[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
