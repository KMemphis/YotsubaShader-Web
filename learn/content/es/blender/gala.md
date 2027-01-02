---
title: Ropa de gala, coronas y armaduras
summary: Saca un peto de un pecho, copia láminas para los hombros y pinta terciopelo, brocado y acero pulido.
order: 42
part: Personajes y criaturas
---

**El problema:** un vestido de gala y una armadura no se distinguen solo por la forma. Si pintas el terciopelo de rojo y el acero de gris, los dos parecen plástico.

Lo que cambia es cómo responde cada material a la luz. Hoy harás las piezas duras en Blender, y después tres materiales que no se parecen en nada.

![Un vestido de gala y una armadura](../../assets/blender/gala-two.jpg)

## Antes de modelar: ¿por dónde se dobla?

Una armadura es metal, y el metal no se dobla. Pero la persona que la lleva sí. ¿Cómo lo resuelven?

Mira tu brazo y dóblalo. Hay zonas que no cambian de forma, y otras que sí.

| Zona | Qué hace | Qué pieza lleva |
| --- | --- | --- |
| Pecho, antebrazo, muslo | No cambia | Una placa entera |
| Hombro, cintura, pie | Se dobla poco a poco | Láminas, una debajo de otra |
| Axila, cuello | Se dobla mucho | Cota de malla: anillos unidos |

Con esas tres ideas puedes diseñar cualquier armadura, aunque nunca haya existido.

## Un peto sacado del pecho

La placa sigue el cuerpo. Así que la sacas del cuerpo, como la gorra del capítulo 40.

1. Abre [armour-start.blend](/assets/blender/files/armour-start.blend). El torso trae un grupo de vértices, `Chest`.
2. Entra con `Tab` y quita la selección con `Alt + A`.
3. En **Object Data Properties**, elige el grupo y pulsa **Select**.
4. Con el ratón en la vista, pulsa `Shift + D` y después `Esc`. La copia se queda en el mismo sitio.
5. Pulsa `P` y elige **Selection**. Sal con `Tab`.
6. Elige el objeto nuevo y llámalo `Breastplate` (peto).
7. Entra con `Tab`, elige todo con `A`, pulsa `Alt + S` y escribe `0.02`. Sal con `Tab`.
8. Añade el modificador **Smooth** y pon **Repeat** a `30`.
9. Añade **Solidify** y pon **Thickness** a `0.004`.

![El pecho se convierte en una placa](../../assets/blender/clips/c42-plate.mp4)

**¿Por qué dos centímetros?** Debajo del metal hay una tela acolchada. Si la placa toca la piel, parece pintura.

**¿Por qué suavizar tanto?** Un herrero golpea una chapa por dentro hasta curvarla. Puede copiar la forma general, pero no cada músculo. **Smooth** borra los músculos y deja la curva. También endereza el borde.

## Láminas para el hombro

Cada lámina es igual que la anterior, un poco más abajo y un poco más pequeña. Eso es un trabajo para **Array**.

1. Abre [plate-start.blend](/assets/blender/files/plate-start.blend). Hay una sola lámina curva.
2. Añade el modificador **Array** (repetir).
3. En **Offset**, pon **X** a `0`, **Y** a `0` y **Z** a `-0.62`.
4. Pon **Count** a `4`.
5. En **Scale**, pon **X** e **Y** a `0.94`.
6. Añade **Solidify** y pon **Thickness** a `0.003`.

![Cuatro láminas que se solapan](../../assets/blender/clips/c42-lames.mp4)

**¿Por qué -0.62 y no -1?** Con `-1`, cada lámina empieza donde acaba la anterior. Al doblar el brazo, se abriría un hueco. Con `-0.62`, más de un tercio queda escondido debajo de la de arriba. Ese trozo es lo que permite el movimiento.

**¿Por qué la de abajo es más pequeña?** Para que entre en la de arriba. Además, el brazo se estrecha.

## El borde doblado

Mira una lata o una olla: el borde nunca está cortado sin más. Está doblado hacia fuera. Así no corta y no se deforma.

En una armadura hace otra cosa más: atrapa la luz. Una placa lisa refleja una sola zona de la sala. El borde, que es redondo, refleja muchas, y siempre tiene una línea clara.

En el modelo final, cada placa termina en cuatro filas de caras que dan la vuelta. Para hacerlo tú, elige el borde con `Alt + clic`, extruye con `E`, y sepáralo con `Alt + S`. Repite hasta que gire.

## La corona

Una corona es un anillo con la mitad de los puntos levantados.

1. En un archivo vacío, añade un `mesh cylinder` y abre su panel.
2. Pon **Vertices** a `16`, **Radius** a `0.1` y **Depth** a `0.05`. En **Cap Fill Type**, elige **Nothing**.
3. Entra con `Tab`, quita la selección con `Alt + A` y haz `Alt + clic` en el borde de arriba.
4. Pulsa `F3` y busca `checker deselect`. Se quita un punto sí y otro no.
5. Pulsa `G`, `Z` y escribe `0.05`. Después `S` y `1.12`.
6. Sal con `Tab`, añade **Solidify** y pon **Thickness** a `0.004`.

Ahora las piedras. Son iguales y están en círculo:

1. Añade un `mesh ico sphere`. En su panel, pon **Radius** a `0.009` y **Location Z** a `0.025`.
2. Añade **Array** y, en **Shape**, elige **Circle** (círculo).
3. Pon **Count** a `8` y **Radius** a `0.1`.

![Ocho puntas y ocho piedras](../../assets/blender/clips/c42-crown.mp4)

**¿Por qué no suavizar las piedras?** Una piedra tallada tiene caras planas. Cada cara refleja una cosa distinta, y por eso destella. Si usas `shade smooth`, parece un caramelo.

![La corona terminada](../../assets/blender/gala-crown.jpg)

## Con shaders: tres preguntas a la luz

Antes de escribir un material, hazte tres preguntas:

| Pregunta | Terciopelo | Brocado | Acero |
| --- | --- | --- | --- |
| ¿Dónde brilla? | En los bordes | Según la dirección del hilo | Donde refleja algo claro |
| ¿De qué color es el brillo? | Del color de la tela | Del color del hilo | De lo que refleja |
| ¿Cambia al moverte tú? | Sí | Sí | Sí, mucho |

### Terciopelo

Es un campo de pelitos de punta, muy juntos. Si miras de frente, miras entre ellos, hacia el fondo oscuro. Si miras de lado, ves sus costados, que están iluminados.

Así que el centro es oscuro y el borde, claro. Es lo contrario de una pelota de plástico.

![Sin terciopelo y con terciopelo](../../assets/blender/gala-velvet.jpg)

**¿Cómo se escribe?** `1 - dot(pelo, ojo)` vale `0` de frente y `1` de lado. Ese número aclara el color de la tela.

### Brocado

El dibujo y el fondo pueden ser del mismo hilo. Lo que cambia es la dirección: en el fondo, los hilos van a lo largo; en el dibujo, a lo ancho.

Un hilo brilla en una banda que lo cruza, como el pelo. Cuando la luz da de un lado, brilla el dibujo. Cuando da del otro, se apaga.

![La misma flor con la luz en dos sitios](../../assets/blender/gala-silk.jpg)

### Acero

El metal pulido casi no tiene color propio. Lo que ves es la sala. Si la sala es gris y vacía, el acero parece gris y vacío.

Por eso el shader inventa una sala: suelo oscuro, cielo claro y cuatro ventanas. La función `Sala` recibe una dirección y devuelve un color.

![Acero pulido y bordes grabados](../../assets/blender/gala-steel.jpg)

**¿Y el oro?** Es el mismo acero, con otro tono. El metal multiplica la sala por su color. El plástico no: su brillo siempre es blanco.

Exporta como `gala.glb` y crea `Gala.cs`:

```csharp title="Gala.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesGala
{
    public float Girar;            // ui: 0..1 default 0.1
    public float Terciopelo;       // ui: 0..1 default 0.7
    public float Brocado;          // ui: 0..1 default 0.7
    public float Motivo;           // ui: 0..1 default 0.4
    public float Pulido;           // ui: 0..1 default 0.7
    public float Grabado;          // ui: 0..1 default 0.6
    public float Uso;              // ui: 0..1 default 0.35
    public vec4 ColorTerciopelo;   // ui: color default 0.2,0.01,0.02
    public vec4 ColorSeda;         // ui: color default 0.34,0.27,0.17
}

public class Gala : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesGala Ajustes;

    protected static float Azar(vec3 p)
    {
        return fract(sin(p.X * 127.1f + p.Y * 311.7f + p.Z * 74.7f) * 4375.5f);
    }

    // Manchas suaves en el espacio: las ocho esquinas de un cubo, mezcladas.
    protected static float Manchas(vec3 p)
    {
        vec3 i = floor(p);
        vec3 f = fract(p);
        vec3 s = f * f * (new vec3(3f, 3f, 3f) - f * 2f);
        float a = mix(Azar(i), Azar(i + new vec3(1f, 0f, 0f)), s.X);
        float b = mix(Azar(i + new vec3(0f, 1f, 0f)), Azar(i + new vec3(1f, 1f, 0f)), s.X);
        float c = mix(Azar(i + new vec3(0f, 0f, 1f)), Azar(i + new vec3(1f, 0f, 1f)), s.X);
        float d = mix(Azar(i + new vec3(0f, 1f, 1f)), Azar(i + new vec3(1f, 1f, 1f)), s.X);
        return mix(mix(a, b, s.Y), mix(c, d, s.Y), s.Z);
    }

    // Vale 1 cuando la pieza es de esta clase y 0 en las demás.
    protected static float Es(float clase, float numero)
    {
        return step(abs(clase - numero), 0.5f);
    }

    // El resto de una división, siempre positivo.
    protected static float Resto(float a, float b)
    {
        return a - b * floor(a / b);
    }

    // Una dirección escrita en los ejes de la tela (a lo ancho, a lo largo, hacia fuera), girada al mundo.
    protected static vec3 DeTelaAMundo(vec3 n, vec3 punto, vec2 uv, vec3 local)
    {
        vec3 puntoX = dFdx(punto);
        vec3 puntoY = dFdy(punto);
        vec2 uvX = dFdx(uv);
        vec2 uvY = dFdy(uv);
        vec3 ladoY = cross(puntoY, n);
        vec3 ladoX = cross(n, puntoX);
        vec3 t = ladoY * uvX.X + ladoX * uvY.X;
        vec3 b = ladoY * uvX.Y + ladoX * uvY.Y;
        float largo = sqrt(max(max(dot(t, t), dot(b, b)), 1e-20f));
        float signo = sign(dot(puntoX, ladoY));
        return (t * local.X + b * local.Y) * (signo / largo) + n * local.Z;
    }

    // Lo que refleja el metal: suelo oscuro, una franja clara a la altura de los ojos y cielo arriba.
    protected static vec3 Sala(vec3 d, float borroso)
    {
        float y = d.Y;
        vec3 suelo = mix(new vec3(0.1f, 0.085f, 0.075f), new vec3(0.04f, 0.035f, 0.035f), Saturar(-y));
        vec3 techo = mix(new vec3(0.75f, 0.78f, 0.85f), new vec3(0.16f, 0.2f, 0.3f), Saturar(y * 1.3f));
        float ancho = 0.05f + borroso * 0.5f;
        vec3 color = mix(suelo, techo, smoothstep(-ancho, ancho, y + 0.04f));
        float ventana = smoothstep(0.35f - ancho, 0.35f + ancho, sin(atan(d.X, d.Z) * 4f)) * smoothstep(0.05f - ancho, 0.05f + ancho, y) * smoothstep(0.75f + ancho, 0.75f - ancho, y);
        return color + new vec3(1.5f, 1.4f, 1.25f) * (ventana * (1f - borroso * 0.6f));
    }

    // El motivo del brocado: una flor dentro de una red de curvas. Vale 1 dentro del dibujo.
    protected static float MotivoDeFlor(vec2 uv)
    {
        float fila = floor(uv.Y);
        float mitad = Resto(fila, 2f) * 0.5f;
        float x = fract(uv.X + mitad) - 0.5f;
        float y = fract(uv.Y) - 0.5f;
        float r = sqrt(x * x + y * y);
        float a = atan(x, y + 0.0001f);
        float petalos = 0.2f + 0.085f * cos(a * 6f);
        float flor = smoothstep(0.012f, -0.012f, r - petalos);
        flor = flor * smoothstep(-0.01f, 0.012f, abs(r - 0.105f) - 0.014f);
        float red = abs(abs(x) - 0.5f + 0.24f * cos(y * 6.2832f) * 0.5f + 0.12f);
        float rama = smoothstep(0.034f, 0.018f, red);
        float hx = abs(x) - 0.33f;
        float hy = abs(y) - 0.3f;
        float hoja = smoothstep(0.012f, -0.012f, sqrt(hx * hx * 3.2f + hy * hy) + hx * hy * 2f - 0.095f);
        return max(flor, max(rama, hoja));
    }

    // El brillo de un hilo, como en el pelo: una banda que cruza el hilo.
    protected static float BrilloDeHilo(vec3 hilo, vec3 medio, float dureza)
    {
        float cruce = dot(hilo, medio);
        return pow(sqrt(max(1f - cruce * cruce, 0f)), dureza);
    }

    [ShaderStage(Stage.Vertex)]
    public PixelMalla Vertex(VerticeMalla vertice)
    {
        vec4 mundo = Datos.World * new vec4(vertice.Position, 1f);
        PixelMalla pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(mundo);
        pixel.Normal = Tres(Datos.World * new vec4(vertice.Normal, 0f));
        pixel.Uv = new vec2(vertice.Uv.X, 1f - vertice.Uv.Y);
        pixel.Color = vertice.Color;
        pixel.Lados = new vec2(vertice.Uv1.X, 1f - vertice.Uv1.Y);
        return pixel;
    }

    // 1. Terciopelo: miles de pelos de punta. De frente ves los huecos entre ellos; de lado, su costado.
    protected vec3 PintarTerciopelo(vec3 n, vec3 punto, vec3 ojo, vec3 luz, float aire)
    {
        vec3 tono = Tres(Ajustes.ColorTerciopelo);
        vec3 peinado = new vec3(Manchas(punto * 7f) - 0.5f, Manchas(punto * 7f + new vec3(9f, 4f, 2f)) - 0.5f, Manchas(punto * 7f + new vec3(3f, 8f, 5f)) - 0.5f);
        vec3 pelo = normalize(n + peinado * (0.9f * Ajustes.Uso + 0.25f));
        float frente = Saturar(dot(pelo, ojo));
        float costado = pow(1f - frente, 1.6f);
        float claro = mix(0.55f, 0.1f + 1.7f * costado, Ajustes.Terciopelo);
        float directa = Saturar((dot(n, luz) + 0.3f) / 1.3f) * (0.25f + 0.75f * aire);
        vec3 brillo = (tono * 1.5f + new vec3(0.06f, 0.05f, 0.055f)) * (pow(1f - frente, 4f) * Ajustes.Terciopelo * (0.4f + directa) * aire);
        return tono * (claro * (directa * 1.9f + 0.5f * aire * aire)) + brillo;
    }

    // 2. Brocado: el fondo lleva los hilos a lo largo y el dibujo, a lo ancho. El mismo giro apaga uno y enciende el otro.
    protected vec3 PintarBrocado(vec3 n, vec3 punto, vec2 uv, vec3 ojo, vec3 luz, float aire)
    {
        vec3 tono = Tres(Ajustes.ColorSeda);
        float tamano = mix(0.07f, 0.26f, Ajustes.Motivo);
        float dibujo = MotivoDeFlor(uv / tamano) * step(0.001f, Ajustes.Brocado);
        vec3 medio = normalize(luz + ojo);
        vec3 largo = normalize(DeTelaAMundo(n, punto, uv, new vec3(0f, 1f, 0f)));
        vec3 ancho = normalize(DeTelaAMundo(n, punto, uv, new vec3(1f, 0f, 0f)));
        float fondo = BrilloDeHilo(largo, medio, 22f);
        float oro = BrilloDeHilo(ancho, medio, 30f);
        vec3 hiloDeOro = new vec3(0.62f, 0.38f, 0.12f);
        vec3 deDibujo = mix(tono, hiloDeOro, Ajustes.Brocado);
        vec3 color = mix(tono, deDibujo, dibujo);
        float directa = Saturar((dot(n, luz) + 0.15f) / 1.15f) * (0.2f + 0.8f * aire);
        float frente = Saturar(dot(n, medio));
        float brillo = mix(fondo * 0.35f, oro * 0.9f, dibujo) * frente;
        return color * (directa * 1.15f + 0.3f * aire * aire) + (color + new vec3(0.06f, 0.05f, 0.03f)) * (brillo * aire);
    }

    // 3. Metal: casi todo su color es lo que refleja.
    protected vec3 PintarMetal(vec3 n, vec3 punto, vec2 uv, vec3 ojo, vec3 luz, vec3 tono, float borde, float aire)
    {
        // Los golpes del martillo inclinan un poco la superficie.
        vec3 q = punto * 26f;
        vec3 golpe = new vec3(Manchas(q) - 0.5f, Manchas(q + new vec3(7f, 1f, 3f)) - 0.5f, Manchas(q + new vec3(2f, 6f, 9f)) - 0.5f);
        vec3 fina = normalize(n + golpe * (0.22f * Ajustes.Uso));

        // El grabado: una franja de hojas a un par de centímetros del borde.
        float franja = smoothstep(0.011f, 0.013f, borde) * smoothstep(0.032f, 0.03f, borde);
        float onda = sin(uv.X * 130f + sin(borde * 300f) * 1.6f);
        float hojas = smoothstep(-0.15f, 0.15f, onda * cos((borde - 0.0215f) * 260f));
        float filo = smoothstep(0.0016f, 0.0006f, abs(borde - 0.011f)) + smoothstep(0.0016f, 0.0006f, abs(borde - 0.032f));
        float surco = Saturar(franja * (1f - hojas) + filo) * Ajustes.Grabado;

        // Arañazos: líneas finas en una dirección, distintas en cada zona.
        float raya = Manchas(new vec3(uv.X * 900f, uv.Y * 14f, 1f)) * Manchas(punto * 8f + new vec3(4f, 4f, 4f));
        float borroso = mix(0.75f, 0.06f, Ajustes.Pulido) + 0.5f * surco + 0.55f * raya * Ajustes.Uso;
        vec3 refleja = reflect(-ojo, fina);
        float canto = pow(1f - Saturar(dot(fina, ojo)), 5f);
        vec3 color = mix(tono, new vec3(1f, 1f, 1f), canto * 0.7f);
        vec3 medio = normalize(luz + ojo);
        float punta = pow(Saturar(dot(fina, medio)), mix(20f, 260f, Ajustes.Pulido)) * mix(0.6f, 3f, Ajustes.Pulido);
        float suciedad = mix(1f, aire * aire, 0.75f);
        vec3 salida = color * (Sala(refleja, Saturar(borroso)) + new vec3(1f, 0.97f, 0.9f) * punta) * suciedad;
        salida = salida + tono * (Saturar(dot(fina, luz)) * 0.28f * aire);
        return salida * (1f - 0.7f * surco);
    }

    // 4. Cota de malla: filas de anillos, cada una desplazada medio anillo.
    protected static vec3 PintarMalla(vec3 n, vec2 uv, vec3 ojo, vec3 luz, float aire)
    {
        vec2 q = uv / 0.011f;
        float fila = floor(q.Y);
        float x = fract(q.X + Resto(fila, 2f) * 0.5f) - 0.5f;
        float y = fract(q.Y) - 0.5f;
        float r = sqrt(x * x + y * y * 0.8f);
        float anillo = smoothstep(0.17f, 0.06f, abs(r - 0.38f));
        float luzDeAnillo = 0.55f + 0.9f * Saturar(y + 0.25f) + 0.3f * x;
        vec2 cambio = fwidth(q);
        float cerca = 1f - smoothstep(0.4f, 1.3f, max(cambio.X, cambio.Y));
        float forma = mix(0.42f, anillo * luzDeAnillo, cerca);
        float directa = Saturar(dot(n, luz)) * (0.2f + 0.8f * aire);
        float brillo = pow(Saturar(dot(n, normalize(luz + ojo))), 14f);
        return new vec3(0.36f, 0.37f, 0.4f) * (forma * (directa * 1.5f + brillo * 0.9f + 0.28f * aire));
    }

    // 5. Piedras: la cara refleja la sala, y el fondo devuelve la luz con su color.
    protected static vec3 PintarGema(vec3 n, vec3 ojo, vec3 luz, vec3 tono)
    {
        vec3 dentro = refract(-ojo, n, 0.6f);
        vec3 vuelve = new vec3(dentro.X, -dentro.Y, -dentro.Z);
        float destello = pow(Saturar(dot(vuelve, luz) * 0.5f + 0.5f), 4f);
        float canto = 0.06f + 0.94f * pow(1f - Saturar(dot(n, ojo)), 5f);
        vec3 fuera = Sala(reflect(-ojo, n), 0.05f);
        return tono * (0.25f + destello * 2.4f) + fuera * (canto * 1.3f);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelMallaIn pixel)
    {
        vec3 P = pixel.Punto;
        vec3 ojo = HaciaLaCamara(P);
        vec3 n = normalize(pixel.Normal);
        n = n * mix(-1f, 1f, step(0f, dot(n, ojo)));
        float vuelta = Ajustes.Girar * 6.2832f;
        vec3 luz = normalize(new vec3(sin(vuelta), 0.7f, cos(vuelta)));
        float aire = pixel.Color.Y;
        float clase = floor(pixel.Lados.X);
        float borde = pixel.Lados.Y * 0.25f;
        vec3 medio = normalize(luz + ojo);

        // 6. Lo que no es gala: lino, tela blanca, cuero, madera y mármol.
        vec3 tono = mix(new vec3(0.5f, 0.41f, 0.3f), new vec3(0.72f, 0.69f, 0.62f), Es(clase, 1f));
        tono = mix(tono, new vec3(0.09f, 0.04f, 0.02f), Es(clase, 7f));
        float veta = Manchas(new vec3(P.X * 40f, P.Y * 90f, P.Z * 12f));
        tono = mix(tono, new vec3(0.24f, 0.11f, 0.045f) * (0.7f + 0.6f * veta), Es(clase, 8f));
        float agua = abs(Manchas(P * 5f) + 0.5f * Manchas(P * 11f) - 0.75f);
        vec3 marmol = mix(new vec3(0.3f, 0.3f, 0.33f), new vec3(0.72f, 0.7f, 0.67f), smoothstep(0f, 0.09f, agua));
        tono = mix(tono, marmol, Es(clase, 13f));
        tono = tono * (1f - Es(clase, 14f) * 0.97f);
        float directa = Saturar((dot(n, luz) + 0.15f) / 1.15f) * (0.2f + 0.8f * aire);
        float liso = step(6.5f, clase) * (1f - Es(clase, 14f));
        vec3 salida = tono * (directa * 1.3f + 0.3f * aire * aire) + new vec3(0.2f, 0.2f, 0.19f) * (pow(Saturar(dot(n, medio)), 50f) * liso);

        // 7. Cada clase de pieza se pinta con su propia función.
        vec3 terciopelo = PintarTerciopelo(n, P, ojo, luz, aire);
        vec3 brocado = PintarBrocado(n, P, pixel.Uv, ojo, luz, aire);
        float esOro = max(Es(clase, 4f), Es(clase, 9f));
        vec3 tonoMetal = mix(new vec3(0.56f, 0.57f, 0.6f), new vec3(0.95f, 0.62f, 0.24f), esOro);
        vec3 metal = PintarMetal(n, P, pixel.Uv, ojo, luz, tonoMetal, mix(borde, 1f, esOro), aire);
        vec3 malla = PintarMalla(n, pixel.Uv, ojo, luz, aire);
        vec3 tonoGema = mix(new vec3(0.55f, 0.008f, 0.025f), new vec3(0.012f, 0.06f, 0.5f), Es(clase, 11f));
        vec3 gema = PintarGema(n, ojo, luz, tonoGema);
        float perfil = 1f - Saturar(dot(n, ojo));
        vec3 perla = mix(new vec3(0.72f, 0.66f, 0.6f), new vec3(0.55f, 0.6f, 0.66f), perfil) * (directa * 1.1f + 0.35f) + new vec3(0.8f, 0.8f, 0.8f) * pow(Saturar(dot(n, medio)), 70f);
        salida = mix(salida, brocado, Es(clase, 2f));
        salida = mix(salida, terciopelo, Es(clase, 3f));
        salida = mix(salida, metal, max(Es(clase, 5f), esOro));
        salida = mix(salida, malla, Es(clase, 6f));
        salida = mix(salida, gema, max(Es(clase, 10f), Es(clase, 11f)));
        salida = mix(salida, perla, Es(clase, 12f));
        salida = salida * 1.35f / (salida * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(salida, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**¿Cómo sabe el grabado dónde está el borde?** El segundo UV guarda la distancia al borde de cada placa, igual que en la ropa del capítulo 41. El grabado va entre uno y tres centímetros del borde.

**¿Por qué la cota de malla no está modelada?** Tendría miles de anillos. Debajo de las placas solo se ven trozos pequeños. El shader dibuja filas de anillos, y cada fila se mueve medio anillo.

### Míralo

1. Elige **Gala** y arrastra `gala.glb`.
2. Baja **Terciopelo** a `0` y vuelve a subirlo. Mira el borde de la falda.
3. Mueve **Girar**. Las flores se encienden y se apagan.
4. Cambia **Motivo**. La flor crece.
5. Baja **Pulido**. Las ventanas se vuelven borrosas.
6. Sube **Grabado** y mira los bordes.
7. Cambia **ColorTerciopelo**.
8. Arrastra `crown.glb`. El mismo shader pinta la corona.

![Terciopelo, brocado, acero y corona](../../assets/blender/es/see-gala.mp4)

## Errores comunes

| Qué ves | Por qué | Cómo se arregla |
| --- | --- | --- |
| La armadura parece de tela | La placa sigue cada músculo | Sube **Repeat** en **Smooth** |
| Las láminas dejan huecos | No se solapan | Un **Offset Z** más cerca de `0` |
| El metal parece plástico gris | No refleja nada | Dale una sala, o sube **Pulido** |
| El terciopelo parece satén | Brilla en el centro | El brillo va en el borde: `1 - dot` |
| Las piedras parecen bolas | Están suavizadas | `shade flat` |
| El dibujo sale torcido en la manga | Sus UV no están en metros | Escálalos como en el capítulo 41 |

## Retos

1. Haz las láminas de la cintura: anillos enteros, cada uno más ancho que el de arriba. ¿Cuál va por encima?
2. Haz una corona con puntas de dos alturas.
3. Cambia la sala: una puesta de sol, con una franja naranja. ¿Qué le pasa al acero?
4. Añade **Óxido**: naranja, sin brillo y solo en los huecos.
5. Diseña un guante de metal. Dibuja primero por dónde se dobla la mano.

## Archivos

- [armour-start.blend](/assets/blender/files/armour-start.blend): el torso con su grupo.
- [plate-start.blend](/assets/blender/files/plate-start.blend): una lámina.
- [gala.blend](/assets/blender/files/gala.blend): el vestido y la armadura terminados.
- [crown.blend](/assets/blender/files/crown.blend): la corona y su cojín.
- [gala.glb](/assets/blender/files/gala.glb) y [crown.glb](/assets/blender/files/crown.glb): para el visor.

## Explícalo tú

Tienes una cuchara de metal y una de plástico gris, del mismo color. ¿Qué mirarías para saber cuál es cuál? Explícalo con las tres preguntas.
