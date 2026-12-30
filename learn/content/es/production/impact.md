---
title: "El impacto: una décima de segundo"
summary: Las piedras salen despedidas, una onda dobla la imagen y el golpe se congela en dos tonos.
order: 21
---

**El problema:** la carga promete algo grande. Si después solo aparece una luz blanca, el ataque decepciona. El impacto dura muy poco, así que tiene que notarse en muchos sitios a la vez.

![El impacto: la onda, las piedras y la luz en el mismo momento](../../assets/production/impacto.jpg)

**¿Dónde puede notar el jugador un golpe?** Haz la lista antes de escribir código:

| Sitio | Qué ocurre | Pase |
| --- | --- | --- |
| Los objetos | Las piedras salen despedidas | `Fragmentos` |
| El espacio | Una onda recorre el patio y dobla la imagen | `OndaDeChoque` |
| La cámara | Tiembla | `ImagenDelAtaque` |
| La imagen entera | Se queda en dos tonos, y los colores se separan | `ImagenDelAtaque` |

Los cuatro empiezan en el mismo momento, porque los cuatro preguntan al `Plan`.

## Las piedras

![Las piedras suben durante la carga, tiemblan y salen despedidas](../../assets/production/fragmentos.jpg)

**¿Qué necesito?** Muchas piedras pequeñas. Cada una debe tener una forma distinta y su propio camino. **¿Necesito un modelo?** No. Una piedra sencilla tiene ocho caras, y puedes calcularlas.

### Ocho caras sin modelo

Imagina tres ejes que se cruzan. Pon una punta en cada extremo: dos en X, dos en Y y dos en Z. Son seis puntas. Cada cara une una punta de X, una de Y y una de Z. Con los dos signos de cada eje salen 2 × 2 × 2 = 8 caras.

El número del vértice dice qué cara y qué punta tocan:

| Vértice | Cara (`indice / 3`) | Punta (`indice % 3`) | Lugar |
| --- | --- | --- | --- |
| 0 | 0 | 0 | En X |
| 1 | 0 | 1 | En Y |
| 5 | 1 | 2 | En Z |
| 23 | 7 | 2 | En Z, la última |

Son 8 caras de 3 vértices: **24 vértices**. Después alargas cada eje con un número al azar, distinto en cada piedra. Ninguna es igual a otra.

### Dos momentos, dos fórmulas

**Durante la carga** la piedra sube despacio y tiembla. La altura usa la misma curva que la energía, avance por avance. El temblor es un seno muy rápido, y crece con `Plan.Carga`.

**Desde el impacto** hay dos fuerzas distintas, así que hay dos cuentas:

- **Hacia fuera:** sale muy rápida y el aire la frena. No se para de golpe: cada vez avanza menos.
- **Hacia arriba:** salta, y el peso tira de ella hacia abajo. El peso se multiplica por el tiempo dos veces, y por eso al final siempre gana.

| Segundos después | Camino hacia fuera | Altura |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0.25 | 0.74 | 0.43 |
| 0.5 | 1.24 | 0.59 |
| 1 | 1.8 | 0.05 |
| 2 | 2.16 | En el suelo |

`max` impide que la piedra atraviese el suelo.

Fíjate en que la fórmula no guarda nada de un fotograma a otro. Con el tiempo sabes dónde está cada piedra. Por eso puedes calcular también dónde estaba en el fotograma anterior, que es lo que necesita `Estela` para el movimiento.

Crea `Fragmentos.cs`:

```csharp title="Fragmentos.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesFragmentos
{
    public mat4 PreviousViewProjection;
    public vec4 Tinte;         // ui: color default 0.5,0.28,1
    public float Medida;       // ui: 0.01..0.2 default 0.075
    public float Fuerza;       // ui: 0..8 default 3.6
    public float Peso;         // ui: 0..10 default 4.5
}

public struct PixelFragmento
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec4 Ahora;
    [location(3)] public vec4 Antes;
}

public struct PixelFragmentoIn
{
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec4 Ahora;
    [location(3)] public vec4 Antes;
}

// Trozos de piedra: flotan durante la carga y salen despedidos en el impacto.
public class Fragmentos : Escena
{
    [uniform, layout(0, 1)] protected AjustesFragmentos Ajustes;

    // Un número al azar distinto para cada piedra y para cada uso.
    private static float Suerte(int cual, float uso)
    {
        return Ruido.Azar(new vec3((float)cual, uso, 3f));
    }

    // Dónde está el centro de una piedra en un momento del ataque.
    private vec3 Lugar(int cual, float t)
    {
        float angulo = Suerte(cual, 1f) * 6.2831853f;
        float lejos = 0.45f + 1.25f * Suerte(cual, 2f);
        float azar = Suerte(cual, 5f);
        vec3 fuera = new vec3(cos(angulo), 0f, sin(angulo));
        float suelo = lejos < 1.35f ? -0.96f : -1.28f;

        // Durante la carga sube despacio y tiembla cada vez más.
        float sube = Plan.Avance(t, 0.5f + azar * 1.4f, 3.1f);
        float alto = sube * sube * (0.15f + 0.95f * Suerte(cual, 6f));
        float tiembla = sin(t * 31f + angulo * 9f) * 0.012f * Plan.Carga(t);
        vec3 inicio = fuera * lejos + new vec3(tiembla, suelo + alto, tiembla * 0.6f);

        // Desde el impacto: el aire frena lo que va hacia fuera y el peso tira hacia abajo.
        float x = max(t - 3.3f, 0f);
        float empuje = Ajustes.Fuerza * (0.45f + 0.8f * Suerte(cual, 7f));
        float avanza = empuje * (1f - exp(-1.6f * x)) / 1.6f;
        float salta = Ajustes.Fuerza * (0.35f + 0.6f * Suerte(cual, 8f)) * x - 0.5f * Ajustes.Peso * x * x;
        vec3 lugar = inicio + fuera * avanza + new vec3(0f, salta, 0f);
        return new vec3(lugar.X, max(lugar.Y, -1.27f), lugar.Z);
    }

    // Gira un punto alrededor de un eje.
    private static vec3 Girar(vec3 p, vec3 eje, float angulo)
    {
        float c = cos(angulo);
        float s = sin(angulo);
        return p * c + cross(eje, p) * s + eje * (dot(eje, p) * (1f - c));
    }

    [ShaderStage(Stage.Vertex)]
    public PixelFragmento Vertex([gl_VertexIndex] int indice, [gl_InstanceIndex] int cual)
    {
        float t = Plan.Reloj(Datos.Time);

        // Una piedra de ocho caras: cada cara mira hacia una combinación de signos.
        int cara = indice / 3;
        int punta = indice % 3;
        vec3 signo = new vec3(cara % 2 == 0 ? 1f : -1f, (cara / 2) % 2 == 0 ? 1f : -1f, cara / 4 == 0 ? 1f : -1f);
        vec3 forma = new vec3(0.6f, 1f, 0.7f) + new vec3(Suerte(cual, 10f), Suerte(cual, 11f), Suerte(cual, 12f)) * 0.8f;
        vec3 p = new vec3(0f);
        if (punta == 0) { p = new vec3(signo.X * forma.X, 0f, 0f); }
        if (punta == 1) { p = new vec3(0f, signo.Y * forma.Y, 0f); }
        if (punta == 2) { p = new vec3(0f, 0f, signo.Z * forma.Z); }

        // Aparece al empezar la carga y desaparece en la calma.
        float azar = Suerte(cual, 5f);
        float vive = Plan.Avance(t, 0.4f + azar * 1.4f, 0.9f + azar * 1.4f) * (1f - Plan.Avance(t, 5.8f + azar, 6.8f + azar));
        float medida = Ajustes.Medida * (0.25f + azar * azar) * vive;

        float x = max(t - 3.3f, 0f);
        float gira = t * 0.5f + (1f - exp(-1.3f * x)) * (4f + 10f * Suerte(cual, 9f));
        vec3 eje = normalize(new vec3(Suerte(cual, 13f), Suerte(cual, 14f), Suerte(cual, 15f)) - 0.5f);
        vec3 centro = Lugar(cual, t);

        PixelFragmento o;
        o.Punto = centro + Girar(p, eje, gira) * medida;
        o.Normal = Girar(normalize(signo / forma), eje, gira);
        o.Pantalla = Datos.ViewProjection * new vec4(o.Punto, 1f);
        o.Ahora = Datos.ViewProjection * new vec4(centro, 1f);
        vec3 anterior = Lugar(cual, max(t - 1f / 60f, 0f));
        o.Antes = Ajustes.PreviousViewProjection * new vec4(anterior, 1f);
        return o;
    }

    [ShaderStage(Stage.Fragment)]
    public SalidaMovil Fragment(PixelFragmentoIn pixel)
    {
        float t = Plan.Reloj(Datos.Time);
        vec3 n = normalize(pixel.Normal);
        vec3 v = HaciaLaCamara(pixel.Punto);

        // La piedra recibe el sol y un poco de cielo. La luz del ataque la pone otro pase.
        vec3 piedra = new vec3(0.2f, 0.18f, 0.19f);
        float sol = Saturar(dot(n, HaciaLaLuz()));
        vec3 ambiente = piedra * (0.18f + 0.12f * n.Y);
        vec3 luz = ambiente + piedra * Tres(Datos.LightColor) * (sol * 0.35f);

        // Los bordes se cargan de energía.
        float borde = pow(1f - Saturar(dot(n, v)), 2f);
        luz += Tres(Ajustes.Tinte) * (borde * (Plan.Carga(t) * 2f + Plan.Golpe(t) * 6f));

        SalidaMovil o;
        o.Luz = new vec4(luz, distance(pixel.Punto, Tres(Datos.CameraPosition)));
        o.Ambiente = new vec4(ambiente, 1f);
        o.Normal = new vec4(0f);
        vec2 ahora = new vec2(pixel.Ahora.X, pixel.Ahora.Y) / pixel.Ahora.W;
        vec2 antes = new vec2(pixel.Antes.X, pixel.Antes.Y) / pixel.Antes.W;
        o.Velocidad = new vec4(ahora - antes, 0f, 1f);
        return o;
    }
}
```

La piedra no calcula la luz del ataque. `LuzDelAtaque` ilumina todo lo que está en pantalla, y también la ilumina a ella.

## La onda

![La onda crece, dobla la imagen y recorre el patio](../../assets/production/onda.jpg)

La onda tiene tres partes, y las tres leen el mismo radio: `Plan.Onda` multiplicado por 9 metros.

### Un anillo que dobla la imagen

El aire muy comprimido desvía la luz. Lo que está detrás se ve movido. **¿Cómo mueves algo que ya está dibujado?** Lees la imagen desde otro lugar.

Mide la distancia de cada pixel al anillo. En el centro del anillo la imagen no se mueve. Un poco hacia fuera se lee desde dentro, y un poco hacia dentro se lee desde fuera:

| Lugar en el anillo | Cuánto se mueve la lectura |
| --- | --- |
| Muy dentro (-2) | -0.04 |
| Un poco dentro (-0.5) | -0.39 |
| En el centro (0) | 0 |
| Un poco fuera (0.5) | 0.39 |
| Muy fuera (2) | 0.04 |

La cuenta es `x × exp(-x × x)`. Los bordes terminan en casi 0, así que no se ve dónde empieza el efecto.

**¿Y cuánto mide el anillo en la pantalla?** Lo que está lejos se ve más pequeño. Divide el radio entre la distancia a la cámara y multiplícalo por 2.41, que es el número de una cámara de 45 grados. Un anillo de 1 metro a 4.5 metros mide 0.54, un poco más de la mitad de la altura que hay desde el centro hasta el borde.

### Un frente que toca las cosas

El anillo es plano. Para que la onda pertenezca al patio, tiene que tocar las columnas y el suelo. Con la distancia sabes dónde está cada punto. Si está justo a la distancia de la onda, se ilumina:

```text
falta = distancia al centro - radio de la onda
luz = exp(-|falta| × 9)
```

El frente llega primero a las piedras cercanas y después a la pared. El jugador ve hasta dónde alcanza el ataque.

### Una columna de luz

La columna es una línea vertical que pasa por detrás del dragón. Cada mirada pasa a cierta distancia de esa línea: cuanto más cerca, más luz. Un ruido estirado hacia arriba y que se mueve muy rápido dibuja las vetas.

**¿Por qué detrás?** Si la pones delante, tapa al dragón. Detrás, dibuja su silueta, y el protagonista se ve mejor justo en el momento más importante.

Crea `OndaDeChoque.cs`:

```csharp title="OndaDeChoque.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesOnda
{
    public mat4 ViewProjection;
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public vec4 Tinte;         // ui: color default 0.5,0.28,1
    public float Doblar;       // ui: 0..0.4 default 0.16
    public float Brillo;       // ui: 0..20 default 5
    public float Pilar;        // ui: 0..30 default 10
}

// La onda del impacto: un anillo que dobla la imagen, un frente que recorre el patio y una columna de luz.
public class OndaDeChoque : LienzoConFondo
{
    [uniform, layout(0, 1)] protected AjustesOnda Ajustes;
    [layout(0, 2)] protected sampler2D Imagen;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        float t = Plan.Reloj(Datos.Time);
        float onda = Plan.Onda(t);
        float queda = (1f - onda) * step(3.3f, t);
        vec4 recta = textureLod(Imagen, pixel.Uv, 0f);
        if (t < 3.3f || t > 5f) { return new vec4(Tres(recta), recta.W); }

        // El radio de la onda en el patio, y ese mismo radio medido en la pantalla.
        vec3 foco = Plan.Centro();
        vec3 camara = Tres(Ajustes.CameraPosition);
        float radio = onda * 9f;
        vec4 donde = Ajustes.ViewProjection * new vec4(foco, 1f);
        vec2 p = Centrar(pixel.Uv) - Centrar(EnLaImagen(donde));
        float enPantalla = radio * 2.41f / donde.W;

        // Cerca del anillo, la imagen se lee desde un lugar movido: eso la dobla.
        float d = length(p);
        float ancho = 0.05f + 0.25f * onda;
        float cerca = (d - enPantalla) / ancho;
        float anillo = exp(-cerca * cerca) * queda;
        vec2 hacia = p / max(d, 0.001f);
        vec2 uv = pixel.Uv - EnUv(hacia * (anillo * cerca * Ajustes.Doblar));
        vec4 escena = textureLod(Imagen, uv, 0f);

        // El frente: los puntos del patio que están justo a la distancia de la onda.
        vec3 punto = PuntoEn(uv, escena.W, Ajustes.InverseViewProjection, camara);
        float falta = distance(punto, foco) - radio;
        float frente = exp(-abs(falta) * 9f) + exp(-max(-falta, 0f) * 1.6f) * step(falta, 0f) * 0.25f;
        frente = escena.W < 500f ? frente : 0f;

        // La columna sale detrás del dragón: cuánto se acerca la mirada a esa línea vertical.
        vec3 mira = normalize(PuntoEn(pixel.Uv, 1f, Ajustes.InverseViewProjection, camara) - camara);
        vec2 plano = new vec2(mira.X, mira.Z);
        vec2 ida = new vec2(foco.X - camara.X, foco.Z - 0.75f - camara.Z);
        float largo = dot(ida, plano) / max(dot(plano, plano), 0.0001f);
        vec2 lado = plano * largo - ida;
        float alto = camara.Y + mira.Y * largo;
        float grueso = 0.06f + 0.5f * Plan.Golpe(t);
        float vetas = 0.55f + 0.9f * Ruido.Capas(new vec3(lado.X * 9f, alto * 1.3f - t * 9f, lado.Y * 9f), 3);
        float columna = exp(-dot(lado, lado) / (grueso * grueso)) * vetas * Plan.Golpe(t);
        columna = columna * smoothstep(-1.3f, -0.9f, alto) * step(largo, escena.W);

        vec3 blanco = new vec3(1f);
        vec3 tinte = Tres(Ajustes.Tinte);
        vec3 claro = mix(tinte, blanco, 0.65f);
        vec3 color = Tres(escena);
        color += tinte * (frente * queda * Ajustes.Brillo);
        color += claro * (columna * Ajustes.Pilar + anillo * 0.5f);
        return new vec4(color, recta.W);
    }
}
```

## La imagen que recibe el golpe

![La misma décima de segundo: en dos tonos, después el destello y a la derecha sin estos efectos](../../assets/production/golpe.jpg)

### El temblor

Mueve toda la imagen con dos senos: uno para lo ancho y otro para lo alto. Usan velocidades distintas, 71 y 53, para que el camino no sea una línea que se repite. La fuerza es `Plan.Golpe`, así que se apaga sola.

Al mover la imagen aparecería un borde vacío. Para evitarlo, la imagen crece un poco mientras tiembla.

### Los colores se separan

El rojo se lee un poco más lejos del centro y el azul un poco más cerca. En el centro no cambia nada y en los bordes aparecen líneas de color. Sirve una décima de segundo. Si dura más, cansa la vista.

### El cuadro de dos tonos

En la animación dibujada a mano, el instante del golpe se pinta a veces con solo dos colores. El ojo no tiene tiempo de ver los detalles, pero sí nota que todo ha cambiado.

**¿Cómo lo haces?** Mide el brillo de cada pixel y compáralo con un límite. Lo que está por encima pasa a tinta oscura, y lo que está por debajo a papel claro. El patio estaba casi negro, así que la pantalla se vuelve clara.

**¿Y el dragón?** En ese cuadro `EnergiaDelDragon` llena de luz todo su cuerpo, no solo las venas. Todo el cuerpo pasa el límite y queda una silueta de tinta. Las venas brillan mucho más que el resto, así que un segundo límite las devuelve al papel. Sin esas líneas claras, el dragón sería una mancha.

| Brillo | Antes | En el cuadro |
| --- | --- | --- |
| 0.02, el patio | Casi negro | Papel claro |
| 0.6, el cuerpo | Claro | Tinta oscura |
| 0.9, las venas | Casi blanco | Papel claro |

Dura 0.1 segundos: seis fotogramas a 60 por segundo.

### Cuida a quien juega

Los destellos rápidos pueden hacer daño a personas con epilepsia fotosensible. Sigue estas tres reglas:

- No pongas más de **tres destellos en un segundo**. Este ataque tiene uno cada ocho segundos.
- Añade una opción para reducirlos. Aquí es `Destello`: con 0, el cuadro desaparece y el ataque se entiende igual.
- No uses destellos rojos que llenen la pantalla.

### El color cambia con el ataque

En el capítulo 18 pasaste de una tabla a otra con un número. Ahora ese número lo da el `Plan`: la segunda tabla entra con la carga y sale con la calma.

`ImagenDelAtaque` hereda de `ImagenGraduada`, igual que `ImagenConColor`. Ya tiene la nitidez, las esquinas, el grano y la búsqueda en las tablas. Solo escribe lo nuevo.

Crea `ImagenDelAtaque.cs`:

```csharp title="ImagenDelAtaque.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesFinalAtaque
{
    public float Nitidez;      // ui: 0..1 default 0.3
    public float Esquinas;     // ui: 0..1 default 0.35
    public float Grano;        // ui: 0..1 default 0.15
    public float Temblor;      // ui: 0..0.1 default 0.022
    public float Separar;      // ui: 0..0.05 default 0.014
    public float Destello;     // ui: 0..1 default 1
    public float Corte;        // ui: 0..1 default 0.4
}

// La imagen final del ataque: tiembla, separa los colores y congela el impacto en dos tonos.
public class ImagenDelAtaque : ImagenGraduada
{
    [uniform, layout(0, 1)] protected AjustesFinalAtaque Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        float t = Plan.Reloj(Datos.Time);
        float golpe = Plan.Golpe(t);

        // El temblor: dos ondas rápidas que se apagan. La imagen crece un poco para no enseñar el borde.
        float fuerza = (golpe + Plan.Carga(t) * 0.12f) * Ajustes.Temblor;
        vec2 mueve = EnUv(new vec2(sin(t * 71f), sin(t * 53f + 1f)) * (fuerza * 2f));
        vec2 uv = (pixel.Uv - 0.5f) * (1f - fuerza * 2f) + 0.5f + mueve;

        // El rojo se lee un poco más lejos del centro y el azul un poco más cerca.
        vec2 fuera = (uv - 0.5f) * (golpe * Ajustes.Separar);
        vec3 luz = Afilar(uv, Ajustes.Nitidez);
        float rojo = textureLod(Luz, uv + fuera, 0f).X;
        float azul = textureLod(Luz, uv - fuera, 0f).Z;
        float parte = clamp(golpe * 4f, 0f, 1f);
        luz = new vec3(mix(luz.X, rojo, parte), luz.Y, mix(luz.Z, azul, parte));
        luz = Oscurecer(luz, pixel.Uv, Ajustes.Esquinas);

        // La segunda tabla entra con la carga y sale con la calma.
        float cambio = clamp(Plan.Avance(t, 0.5f, 2.8f) - Plan.Avance(t, 4.2f, 6.6f), 0f, 1f);
        vec3 color = Color.APantalla(Consultar(luz, cambio));

        // Durante 0.1 segundos la imagen tiene dos tonos: lo oscuro pasa a papel y lo claro a tinta.
        // Lo que brilla más que todo lo demás también es papel: son las venas.
        float dos = Plan.Cuadro(t) * Ajustes.Destello;
        float brillo = Color.Brillo(color);
        float corte = smoothstep(Ajustes.Corte - 0.03f, Ajustes.Corte + 0.03f, brillo) - smoothstep(0.78f, 0.84f, brillo);
        vec3 tinta = new vec3(0.03f, 0.01f, 0.08f);
        vec3 papel = new vec3(0.93f, 0.9f, 1f);
        vec3 plana = mix(papel, tinta, corte);
        color = mix(color, plana, dos);
        return new vec4(PonerGrano(color, pixel.Uv, Ajustes.Grano), 1f);
    }
}
```

## Míralo

1. Abre la escena del capítulo anterior y añade `Fragmentos`. En `Drawing`, pon **Vertices** 24, **Instances** 140 y `Draws on` en **The same scene, with its depth**. Muévelo hasta que quede antes de `LucesDeCarga`.
2. Pulsa `Start again` y mira cómo suben las piedras y salen despedidas.
3. Añade `OndaDeChoque` y muévelo hasta que quede después de `SuavizarBordes`. En `Estela`, elige `OndaDeChoque` en `Imagen`.
4. Selecciona la segunda `TablaDeColor`. Pon `Temperatura` en 0, `Realce` en 1, y `Contraste` y `Saturacion` en 1.15. Elige un violeta en `Sombras` y colores claros en `Medios` y `Luces`.
5. Quita `ImagenConColor` y añade `ImagenDelAtaque`. En `Textures`, elige `SumarLuz` en `Luz`, la primera tabla en `Tabla` y la segunda en `TablaNueva`.
6. Mira el ataque entero.
7. Elige la velocidad `0.25×`, arriba, junto a `Start again`, para ver el impacto despacio. Verás el cuadro de dos tonos, la onda y la silueta del dragón.
8. Pon `Destello` en 0 y mira el ataque otra vez. Vuelve a 1.

![Las piedras, la onda y el golpe, primero a su velocidad y después despacio](../../assets/production/es/see-impact.mp4)

## Cuánto cuesta

| Pase | Tiempo |
| --- | --- |
| `Fragmentos`, 140 piedras | **0.01** ms |
| `OndaDeChoque` | **0.03** ms, y casi nada cuando no hay onda |
| `ImagenDelAtaque` | **0.08** ms, igual que `ImagenConColor` |

El impacto es la parte más llamativa del ataque y una de las más baratas. Casi todo es leer la misma imagen de otra forma.

## Cuándo usarlo y cuándo no

- **Guarda el cuadro de dos tonos para un solo ataque.** Si lo usa cada golpe normal, deja de sorprender.
- **El temblor debe depender de la distancia.** Un golpe lejos del jugador mueve menos la cámara.
- **La onda en pantalla solo funciona si ves el centro.** Si el ataque ocurre detrás de la cámara, no dibujes el anillo. El frente sí funciona, porque usa los puntos del mundo.

## Retos

1. Haz que las piedras vuelvan al centro en lugar de caer. ¿Qué curva del capítulo 19 usas?
2. Convierte la onda en una cúpula de escudo: el frente se queda quieto a 2 metros y el anillo dobla la imagen sin parar.
3. Añade un segundo cuadro de dos tonos, con los colores al revés, justo después del primero. Comprueba que sigues por debajo de tres destellos en un segundo.

## Explícalo tú

Explica por qué la columna de luz pasa por detrás del dragón, y qué cambia en la imagen si la pones delante.
