// Stage of "Draw with distances": the line, the distance of each shape, the polygon by sectors, the marks and the finished seal.
import { L, cs, kick, say, slot, row, model, clip } from '../../lib/stage-kit.mjs';
const mono = (at, t, x) => ({ k: 'text', cls: 's-mono', text: t, at, ...x });
const seal = (x = {}) => ({ k: 'model', geo: 'quad', w: 86, h: 52, aspect: 1.5, spin: 0, cam: { yaw: 0, pitch: 0.95, dist: 6.4, y: -0.95 }, layers: [{ fx: 'seal', params: { A: 1 } }], ...x });
const P = 'vec2 p=(U-.5)*2.2;float r=length(p);';
const flat = (frag, x = {}) => ({ k: 'plane', w: 60, h: 42, aspect: 1, frag: P + frag, ...x });
export default [
  { id: 'goal', from: '#0', items: [
    kick('Draw with distances', 'Dibujar con distancias'), seal(),
    slot(say('Sharp at any size, and animated', 'Nítido a cualquier tamaño, y animado', '#2', { out: '#3' }), say('The area of an ability, and how much is left', 'La zona de una habilidad y cuánto falta', '#3.1')),
  ] },
  { id: 'line', from: '#4', items: [
    kick('One idea: the distance to the shape', 'Una idea: la distancia a la forma'),
    flat('float d=abs(r-.7);vec3 c=vec3(d);c=mix(c,vec3(.45,.7,1.)*ln(r-.7,.03),A);return raw(c);', { h: 32, params: { A: [0, ['#5.1', 1, 1.6]] } }),
    { k: 'graph', w: 84, h: 26, aspect: 2.1, at: '#5', x: [0, 1.2], tx: [0, 0.7, 1.2], curves: [{ f: 'abs(x-0.7)', at: '#5', color: 'violet' }, { f: 'min(1,(1-smooth(0.009,0.03,abs(x-0.7)))+0.35*exp(-abs(x-0.7)*28))', at: '#5.1' }], probe: { at: '#5', x: [0.2, ['#5~0.5', 0.7, 2]] } },
    slot(say('Distance almost zero: paint', 'Distancia casi cero: se pinta', '#5.1', { out: '#6' }), { k: 'rows', at: '#6', cols: '1fr 1.4fr', w: 74, rows: [{ at: '#6', c: [L('circle', 'círculo'), 'length(p) - r'] }, { at: '#6+0.8', c: [L('straight line', 'recta'), 'p.Y'] }] }),
  ] },
  { id: 'polygon', from: '#7', items: [
    kick('The polygon', 'El polígono'),
    flat('float s=6.2831853/3.,a=atan(p.y,p.x),k=floor(a/s+.5),d=a-s*k;vec3 z=k==0.?vec3(1.,.48,.7):k==1.?vec3(.38,.94,.82):vec3(.77,.64,1.);vec3 c=z*(.27*step(.5,A))*(1.+step(1.5,A)*step(A,2.5)*(abs(d)*1.2));float t=ln(poly(p,3.,.42),.022),on=(A<.5||A>2.5)?1.:step(abs(k),.1);c+=mix(vec3(.9),z,step(.5,A))*t*on;float u=ln(poly(rot(p,1.0472),3.,.42),.022);c+=vec3(.9)*u*step(3.5,A);return raw(c);', { params: { A: [0, ['#8.1', 1, 0.3], ['#9', 2, 0.3], ['#11', 3, 0.5], ['#12', 4, 0.6]] } }),
    { k: 'rows', cols: '1.7fr 1fr', w: 88, rows: [{ at: '#9', c: ['atan(p.Y, p.X)', L('the angle', 'el ángulo')], hl: [['#9', '#10']] }, { at: '#10', c: [L('angle - sector * floor(…)', 'angulo - sector * floor(…)'), L('inside its sector', 'dentro de su sector')], hl: [['#10', '#11']] }, { at: '#11', c: [L('length(p) * cos(inside)', 'length(p) * cos(dentro)'), L('distance to the side', 'distancia al lado')], hl: [['#11', '#12']] }] },
    slot(say('Solve one side. The others repeat', 'Resuelve un lado. Los otros se repiten', '#8.2', { out: '#12' }), say('Two triangles: a six-pointed star', 'Dos triángulos: una estrella de seis puntas', '#12')),
  ] },
  { id: 'marks', from: '#13', items: [
    kick('The marks', 'Las marcas'),
    flat('float n=40.,a=(atan(p.y,p.x)/6.2831853+.5)*n,k=floor(a),z=fract(sin(k*12.9898)*43758.547),b=smoothstep(.1,.08,abs(r-.8));vec3 c=vec3(k/n)*b;c=mix(c,vec3(fract(a))*b,step(.5,A));c=mix(c,vec3(z)*b,step(1.5,A));float w=.08+z*.3,m=smoothstep(w,w-.06,abs(fract(a)-.5))*b;c=mix(c,vec3(.55,.75,1.)*m,step(2.5,A));return raw(c);', { params: { A: [0, ['#14.2~0.6', 1, 0.3], ['#14.3', 2, 0.3], ['#14.3~0.6', 3, 0.3]] } }),
    { k: 'rows', cols: '1fr 1.4fr', w: 80, rows: [{ at: '#14.2', c: ['⟦floor⟧', L('which mark you are in', 'en qué marca estás')] }, { at: '#14.2~0.6', c: ['⟦fract⟧', L('which part of it', 'en qué parte de ella')] }, { at: '#14.3', c: [L('random', 'azar'), L('a different width for each one', 'un ancho distinto para cada una')] }] },
    say('Repeat, and make each repetition different', 'Repetir, y que cada repetición sea diferente', '#15'),
  ] },
  { id: 'build', from: '#16', items: [
    { k: 'model', geo: 'quad', w: 86, h: 44, aspect: 1.5, spin: 0, cam: { yaw: 0, pitch: [1.45, ['#18', 0.75, 2]], dist: 7.2, y: -0.95 }, layers: [{ fx: 'seal', params: { A: 1, B: [1, ['#19', 1, 0.1], ['#19+1', 2, 0.6], ['#19+2', 3, 0.6], ['#19+3', 4, 0.6]] }, views: [{ frag: 'vec2 p=L.xy;float r=length(p),d=0.;d+=ln(r-.92,.008)+ln(r-.76,.005)+ln(r-.36,.006);d+=(ln(poly(rot(p,T*.25),3.,.37),.006)+ln(poly(rot(p,T*.25+1.0472),3.,.37),.006))*step(r,.76)*sat(B-1.);d+=ln(poly(rot(p,-T*.4),4.,.25),.005)*step(r,.36)*sat(B-2.);d+=(marks(rot(p,-T*.15),40.,.84,.045)*1.1+marks(rot(p,T*.3),12.,.56,.02))*sat(B-3.);return (CA*d*1.3+CB*exp(-r*2.6)*.4)*(1.-smoothstep(.93,1.,r));' }] }] },
    { k: 'code', at: '#17', type: '#17', cls: 's-small', cps: 80, code: L(cs('Seal.cs', 'drawing += Line(r - 0.92f, 0.008f);\ndrawing += Line(Polygon(Rotate(p, t * 0.25f), 3f, 0.37f));\ndrawing += Line(Polygon(Rotate(p, -t * 0.4f), 4f, 0.25f));\ndrawing += Marks(Rotate(p, -t * 0.15f), 40f);'), cs('Sello.cs', 'dibujo += Linea(r - 0.92f, 0.008f);\ndibujo += Linea(Poligono(Girar(p, t * 0.25f), 3f, 0.37f));\ndibujo += Linea(Poligono(Girar(p, -t * 0.4f), 4f, 0.25f));\ndibujo += Marcas(Girar(p, -t * 0.15f), 40f);')), hl: [{ at: '#19', until: '#19+1', lines: [0] }, { at: '#19+1', until: '#19+2', lines: [1] }, { at: '#19+2', until: '#19+3', lines: [2] }, { at: '#19+3', until: '#19.2', lines: [3] }] },
    slot(say('The rectangle lies on the ground', 'El rectángulo se tumba en el suelo', '#18', { out: '#19' }), say('Each line adds one shape', 'Cada línea suma una forma', '#19', { out: '#19.1' }), say('Turn the point, then measure', 'Gira el punto y después mide', '#19.1')),
  ] },
  { id: 'see', from: '#21', items: [clip('seal', [['#22', 'choose'], ['#22.1', 'Model'], ['#22.2', 'Drawing'], ['#22.3', 'turn'], ['#23', 'plus'], ['#24', 'slide']])] },
  { id: 'game', from: '#26', items: [
    kick('In a game', 'En un juego'),
    seal({ layers: [{ fx: 'seal', params: { A: { loop: [0, 1.15, 4], at: 0 } } }] }),
    { k: 'dial', at: '#27', label: L('Appearance', 'Aparicion'), range: [0, 1.15], fix: 2, v: { loop: [0, 1.15, 4], at: 0 } },
    say('The radius must match the real reach of the attack', 'El radio debe coincidir con el alcance real', '#27.2'),
  ] },
  { id: 'try', from: '#28', items: [
    kick('Challenges', 'Retos'),
    flat('vec3 b=vec3(.45,.7,1.);if(A<1.5)return b*(ln(r-.92,.012)+(ln(poly(rot(p,T*.25),5.,.6),.01)+ln(poly(rot(p,T*.25+.628),5.,.6),.01))*step(r,.92)+ln(r-.3,.01))*1.3;if(A<2.5)return vec3(.38,1.,.75)*(ln(r-.95,.012)+ln(poly(rot(p,T*.2),6.,.7),.01)+ln(poly(rot(p,-T*.3),4.,.4),.01)+marks(rot(p,-T*.2),24.,.86,.04)+ln(r-.2,.01))*1.3;vec2 q=abs(p);float l=ln(min(q.x,q.y),.014)*step(.38,max(q.x,q.y))*step(max(q.x,q.y),.75);return vec3(1.,.3,.35)*(ln(r-.55,.016)+smoothstep(.05,.035,r)+l)*1.4;', { w: 74, h: 50, params: { A: [1, ['#30', 2, 0.01], ['#31', 3, 0.01]] }, cap: [{ at: 0, text: '&nbsp;' }, { at: '#29', text: L('Pentagons', 'Pentágonos') }, { at: '#30', text: L('Your own seal', 'Un sello propio') }, { at: '#31', text: L('A crosshair', 'Una mira') }] }),
  ] },
];
