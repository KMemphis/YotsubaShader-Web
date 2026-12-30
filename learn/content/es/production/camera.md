---
title: "La cámara: movimiento, enfoque y resplandor"
summary: Luces que dejan una estela, un fondo desenfocado y brillos que se extienden, para que la imagen parezca grabada con una cámara.
order: 16
---

**El problema:** la escena tiene buenos materiales, sombras y reflejos, pero todo se ve igual de nítido. Una cámara de verdad no graba así.

Una cámara tiene un cristal, un hueco por donde entra la luz y un tiempo durante el que la luz entra. Cada una de esas tres cosas cambia la imagen:

- **El tiempo:** si algo se mueve mientras entra la luz, deja una estela.
- **El hueco:** lo que está lejos del foco se desenfoca.
- **El cristal:** una luz fuerte se extiende un poco alrededor.

![La escena sin cámara y con los tres efectos](../../assets/production/lente.jpg)

Los tres efectos trabajan igual: leen muchos pixeles y los mezclan. **¿Qué cambia entre ellos?** De dónde leen y cuánto pesa cada lectura.

| Efecto | De dónde lee | De qué depende |
| --- | --- | --- |
| Estela | De una línea | De la velocidad |
| Enfoque | De un círculo | De la distancia |
| Resplandor | De una zona grande | De la luz |

## Algo que se mueva

Para ver una estela hace falta movimiento. Vas a dibujar 60 luces pequeñas que giran alrededor del dragón. Cada copia es un cuadrado que mira a la cámara, y el shader recorta un círculo.

La posición de una luz sale de una fórmula que recibe el tiempo. Eso resuelve la parte difícil.

**¿Qué necesito para la estela?** Saber cuánto se ha movido cada luz en la pantalla. **¿Y para eso?** Dos posiciones: la de ahora y la de un fotograma antes. **¿Y para eso?** Llamar dos veces a la misma fórmula: con `Time` y con `Time - 1/60`. Cada posición usa la cámara de su momento.

| Momento | Posición en la pantalla |
| --- | --- |
| Un fotograma antes | 0.300 |
| Ahora | 0.326 |
| Velocidad | 0.026 |

La velocidad se guarda en una imagen nueva, la cuarta de la escena. El cuarto número es 1 donde hay una luz.

Con un objeto que no sale de una fórmula, haces lo mismo con su matriz: guardas la matriz del fotograma anterior y calculas las dos posiciones.

Crea `Orbes.cs`:

```csharp title="Orbes.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

// Las tres imágenes del patio mojado y una cuarta: cuánto se mueve cada cosa en un fotograma.
public struct SalidaMovil
{
    [location(0)] public vec4 Luz;          // el color y la distancia a la cámara
    [location(1)] public vec4 Ambiente;     // la luz ambiente y la rugosidad
    [location(2)] public vec4 Normal;       // la normal; 0 donde no hay suelo mojado
    [location(3)] public vec4 Velocidad;    // el movimiento en la pantalla; el cuarto número es 1 si hay
}

public struct AjustesOrbes
{
    public mat4 PreviousViewProjection;
    public vec4 Uno;           // ui: color default 1,0.5,0.16
    public vec4 Otro;          // ui: color default 0.5,0.28,1
    public float Brillo;       // ui: 0..60 default 9
    public float Medida;       // ui: 0.005..0.2 default 0.024
    public float Rapidez;      // ui: 0..8 default 3
}

public struct PixelOrbe
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec3 Punto;
    [location(1)] public vec2 Lado;
    [location(2)] public vec3 Tono;
    [location(3)] public vec4 Ahora;
    [location(4)] public vec4 Antes;
}

public struct PixelOrbeIn
{
    [location(0)] public vec3 Punto;
    [location(1)] public vec2 Lado;
    [location(2)] public vec3 Tono;
    [location(3)] public vec4 Ahora;
    [location(4)] public vec4 Antes;
}

// Luces pequeñas que giran alrededor de la estatua. Cada copia es una luz.
public class Orbes : Escena
{
    [uniform, layout(0, 1)] protected AjustesOrbes Ajustes;

    // Dónde está una luz en un momento. Con dos momentos se sabe cuánto se ha movido.
    private vec3 Lugar(int cual, float t)
    {
        float n = (float)cual;
        float a = Ruido.Azar(new vec3(n, 1f, 5f));
        float b = Ruido.Azar(new vec3(n, 7f, 2f));
        float c = Ruido.Azar(new vec3(n, 4f, 9f));
        float vuelta = a * 6.2831853f + t * Ajustes.Rapidez * (0.5f + b);
        float lejos = 0.95f + 1.15f * c * c;
        float alto = mix(-0.72f, 0.85f, fract(a * 13f + b * 7f)) + 0.1f * sin(t * 1.7f + a * 20f);
        return new vec3(cos(vuelta) * lejos, alto, sin(vuelta) * lejos);
    }

    [ShaderStage(Stage.Vertex)]
    public PixelOrbe Vertex([gl_VertexIndex] int indice, [gl_InstanceIndex] int cual)
    {
        // Dos triángulos que siempre miran a la cámara.
        float x = indice == 1 || indice == 2 || indice == 4 ? 1f : -1f;
        float y = indice == 2 || indice == 4 || indice == 5 ? 1f : -1f;
        vec3 centro = Lugar(cual, Datos.Time);
        vec3 v = HaciaLaCamara(centro);
        vec3 lado = normalize(cross(new vec3(0f, 1f, 0f), v));
        vec3 alto = cross(v, lado);
        float azar = Ruido.Azar(new vec3((float)cual, 3f, 3f));

        PixelOrbe o;
        o.Punto = centro + (lado * x + alto * y) * (Ajustes.Medida * (0.4f + azar));
        o.Pantalla = Datos.ViewProjection * new vec4(o.Punto, 1f);
        o.Lado = new vec2(x, y);
        o.Tono = azar < 0.6f ? Tres(Ajustes.Uno) : Tres(Ajustes.Otro);
        // El centro ahora y el centro un fotograma antes, visto con la cámara de cada momento.
        o.Ahora = Datos.ViewProjection * new vec4(centro, 1f);
        vec3 anterior = Lugar(cual, Datos.Time - 1f / 60f);
        o.Antes = Ajustes.PreviousViewProjection * new vec4(anterior, 1f);
        return o;
    }

    [ShaderStage(Stage.Fragment)]
    public SalidaMovil Fragment(PixelOrbeIn pixel)
    {
        float r = length(pixel.Lado);
        if (r > 1f) { discard(); }

        SalidaMovil o;
        vec3 blanco = new vec3(1f);
        vec3 color = mix(pixel.Tono, blanco, 0.45f * (1f - r)) * Ajustes.Brillo;
        o.Luz = new vec4(color, distance(pixel.Punto, Tres(Datos.CameraPosition)));
        o.Ambiente = new vec4(0f, 0f, 0f, 1f);
        o.Normal = new vec4(0f);
        vec2 ahora = new vec2(pixel.Ahora.X, pixel.Ahora.Y) / pixel.Ahora.W;
        vec2 antes = new vec2(pixel.Antes.X, pixel.Antes.Y) / pixel.Antes.W;
        o.Velocidad = new vec4(ahora - antes, 0f, 1f);
        return o;
    }
}
```

## La estela

### El movimiento de la cámara

El patio está quieto y nadie ha escrito su velocidad. Pero si la cámara gira, el patio también se mueve en la imagen. **¿Cómo lo calculas?** Con lo que ya tienes:

1. La distancia guardada te da el punto del mundo.
2. `ViewProjection` dice dónde se ve ahora ese punto.
3. `PreviousViewProjection` dice dónde se veía un fotograma antes.
4. La resta es la velocidad.

`PreviousViewProjection` es la matriz de la cámara en el fotograma anterior. El Shader Viewer la da sola. Es necesaria la versión **1.4.2** o superior del Yotsuba Shader Hub.

### El tiempo abierto

El obturador es la parte de la cámara que deja entrar la luz. `Obturador` dice qué parte del fotograma está abierto. Una luz que avanza 10 pixeles por fotograma deja esta estela:

| `Obturador` | Largo de la estela |
| --- | --- |
| 0.5 | 5 pixeles |
| 1 | 10 pixeles |
| 2 | 20 pixeles |

El cine suele usar 0.5. Un valor mayor que 1 no existe en una cámara, pero se puede usar para exagerar un golpe.

![Obturador corto, obturador largo y la cámara girando](../../assets/production/estela.jpg)

### La estela sale del objeto

Aquí aparece una dificultad. Piensa en un pixel del muro, quieto, al lado de una luz que pasa. Su velocidad es 0. Si solo mira su propia velocidad, no lee nada, y la estela se corta en el borde de la luz.

**¿Qué necesita saber ese pixel?** Si cerca hay algo rápido. Por eso hay dos pases:

1. `MovimientoCercano` busca la velocidad más grande de la zona. Se dibuja a un octavo del tamaño: cada pixel resume un cuadro.
2. `Estela` lee 16 pixeles a lo largo de esa velocidad.

### Cuánto pesa cada lectura

Cada lectura está a cierta distancia de tu pixel. Pregunta quién está delante:

| Lo que lees está | Cuenta si |
| --- | --- |
| Delante de ti | Su movimiento llega hasta tu pixel |
| Detrás de ti | Tu movimiento es lo bastante largo para dejarlo ver |

Si cuentan 4 lecturas de 16, la luz tapó tu pixel durante una cuarta parte del tiempo. El resultado es 4 partes de luz y 12 partes de lo que ya había. Por eso una estela rápida es más transparente que una lenta.

Crea `Estela.cs`:

```csharp title="Estela.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesEstela
{
    public mat4 ViewProjection;
    public mat4 InverseViewProjection;
    public mat4 PreviousViewProjection;
    public vec4 CameraPosition;
    public float Obturador;    // ui: 0..2 default 1
    public float Tope;         // ui: 0.005..0.2 default 0.08
    public int Muestras;       // ui: 1..32 default 16
    public int Vista;          // ui: 0..1 default 0
}

// Lo que comparten los pases que trabajan con el movimiento.
public abstract class LienzoConMovimiento : LienzoConFondo
{
    [uniform, layout(0, 1)] protected AjustesEstela Ajustes;
    [layout(0, 2)] protected sampler2D Imagen;
    [layout(0, 3)] protected sampler2D Velocidades;

    // De unidades de pantalla a posiciones de la imagen, mientras el obturador está abierto.
    protected vec2 EnPasos(vec2 v)
    {
        vec2 paso = EnLaImagen(new vec4(v.X, v.Y, 0f, 1f)) - EnLaImagen(new vec4(0f, 0f, 0f, 1f));
        return paso * Ajustes.Obturador;
    }

    // Cuánto se ha movido en la imagen lo que se ve en ese lugar.
    protected vec2 Movimiento(vec2 uv, float distancia)
    {
        vec4 propio = textureLod(Velocidades, uv, 0f);
        vec2 v = new vec2(propio.X, propio.Y);
        if (propio.W < 0.5f)
        {
            // Lo que está quieto solo se mueve porque se mueve la cámara.
            vec3 punto = PuntoEn(uv, distancia, Ajustes.InverseViewProjection, Tres(Ajustes.CameraPosition));
            vec4 ahora = Ajustes.ViewProjection * new vec4(punto, 1f);
            vec4 antes = Ajustes.PreviousViewProjection * new vec4(punto, 1f);
            v = new vec2(ahora.X, ahora.Y) / ahora.W - new vec2(antes.X, antes.Y) / antes.W;
        }
        return EnPasos(v);
    }

    // El largo de un movimiento, medido en alturas de la imagen. Así vale lo mismo a lo ancho y a lo alto.
    protected float Largo(vec2 paso)
    {
        return length(new vec2(paso.X * Datos.Resolution.X / Datos.Resolution.Y, paso.Y));
    }
}

// Busca el movimiento más grande que hay cerca. Se dibuja muy pequeño: un pixel resume un cuadro.
public class MovimientoCercano : LienzoConMovimiento
{
    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 mayor = new vec2(0f);
        float largo = 0f;
        // La cámara mueve la imagen de forma parecida en toda la zona: bastan nueve lugares.
        for (int i = 0; i < 9; i++)
        {
            vec2 q = new vec2((float)(i % 3), (float)(i / 3)) - 1f;
            vec2 uv = clamp(pixel.Uv + EnUv(q * Ajustes.Tope), new vec2(0f), new vec2(1f));
            vec4 datos = textureLod(Imagen, uv, 0f);
            vec2 v = Movimiento(uv, datos.W);
            float cuanto = Largo(v);
            if (cuanto > largo) { largo = cuanto; mayor = v; }
        }
        // Un objeto pequeño cabe entre dos de esos lugares: a los objetos se los busca más de cerca.
        for (int i = 0; i < 144; i++)
        {
            vec2 q = (new vec2((float)(i % 12), (float)(i / 12)) + 0.5f) / 6f - 1f;
            vec2 uv = clamp(pixel.Uv + EnUv(q * Ajustes.Tope), new vec2(0f), new vec2(1f));
            vec4 propio = textureLod(Velocidades, uv, 0f);
            if (propio.W > 0.5f)
            {
                vec2 v = EnPasos(new vec2(propio.X, propio.Y));
                float cuanto = Largo(v);
                if (cuanto > largo) { largo = cuanto; mayor = v; }
            }
        }
        // Un movimiento enorme se recorta: si no, las muestras quedarían muy separadas.
        mayor = mayor * (min(largo, Ajustes.Tope) / max(largo, 0.00001f));
        return new vec4(mayor.X, mayor.Y, 0f, 1f);
    }
}

// Reparte cada cosa por el camino que recorrió mientras el obturador estaba abierto.
public class Estela : LienzoConMovimiento
{
    [layout(0, 5)] protected sampler2D Cercano;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    // 1 si un movimiento de ese largo llega hasta esa distancia.
    private float Llega(float largo, float lejos)
    {
        return clamp((largo * 0.5f - lejos) * Datos.Resolution.Y + 1f, 0f, 1f);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 escena = textureLod(Imagen, AlCentro(pixel.Uv), 0f);
        vec4 cercano = textureLod(Cercano, pixel.Uv, 0f);
        vec2 camino = new vec2(cercano.X, cercano.Y);
        float largo = Largo(camino);
        if (Ajustes.Vista == 1) { return new vec4(new vec3(abs(camino.X), abs(camino.Y), 0f) * 20f, escena.W); }
        if (largo * Datos.Resolution.Y < 1f) { return new vec4(Tres(escena), escena.W); }

        float mio = Largo(Movimiento(pixel.Uv, escena.W));
        float empezar = (EnElCuadro(pixel.Uv) + 0.5f) / 16f;
        vec3 suma = new vec3(0f);
        float pesos = 0f;
        float cerca = escena.W;
        for (int i = 0; i < Ajustes.Muestras; i++)
        {
            float t = ((float)i + empezar) / (float)Ajustes.Muestras - 0.5f;
            vec2 uv = AlCentro(pixel.Uv + camino * t);
            vec4 datos = textureLod(Imagen, uv, 0f);
            float lejos = abs(t) * largo;

            // Lo que está delante me tapa si su movimiento llega hasta aquí. Lo que está detrás se ve si yo me aparto.
            float delante = clamp(1f + (escena.W - datos.W) / (escena.W * 0.05f), 0f, 1f);
            float suyo = Largo(Movimiento(uv, datos.W));
            float peso = mix(Llega(mio, lejos), Llega(suyo, lejos), delante);
            suma += Tres(datos) * peso;
            pesos += peso;
            if (peso > 0.5f) { cerca = min(cerca, datos.W); }
        }
        // El tiempo que nadie ocupó este pixel, se ve lo que ya había. La estela conserva la distancia de su objeto.
        float cuantas = (float)Ajustes.Muestras;
        return new vec4(suma / cuantas + Tres(escena) * (1f - pesos / cuantas), cerca);
    }
}
```

## El enfoque

Un cristal solo puede enfocar a una distancia. Un punto que está en otra distancia no llega a la imagen como un punto: llega como un círculo. Cuanto más lejos del foco, más grande es el círculo.

**¿Cuánto mide?** `Apertura * |distancia - Foco| / distancia`. Con `Foco` en 4.6, `Apertura` en 0.05 y una imagen de 768 pixeles de alto:

| Distancia | Cuenta | Radio |
| --- | --- | --- |
| 3.7 | 0.05 × 0.9 / 3.7 = 0.012 | 9 pixeles |
| 4.6 | 0 | Nítido |
| 6 | 0.05 × 1.4 / 6 = 0.012 | 9 pixeles |
| 20 | 0.05 × 15.4 / 20 = 0.039 | 17 pixeles, el máximo |

`Tope` pone ese máximo. Sin él, un objeto pegado a la cámara necesitaría un círculo enorme y las lecturas quedarían muy separadas.

![El foco cerca, el foco en el dragón y el tamaño del círculo](../../assets/production/foco.jpg)

En la tercera imagen, lo azul está delante del foco, lo naranja está detrás y lo negro está nítido.

### Repartir las lecturas

Hay que llenar un círculo con 48 puntos, sin huecos ni montones. **¿Cómo?** Con una espiral: cada punto gira 137.5 grados respecto al anterior. Con ese ángulo, los puntos nunca se ponen en fila.

La distancia al centro es `sqrt(i / 48)`. La raíz es necesaria porque los anillos de fuera son más grandes y necesitan más puntos.

### Quién entra en tu pixel

Una lectura cuenta si su círculo llega hasta ti. Es la misma pregunta que en la estela, con un círculo en lugar de una línea.

Hay un caso especial. El dragón está nítido y el cielo de detrás está desenfocado. El círculo del cielo llega hasta el dragón, pero el dragón lo tapa. Por eso, para lo que está detrás, se usa el círculo más pequeño de los dos.

### Dos pases para llegar a 768 lecturas

Con 48 lecturas, una luz pequeña y fuerte se ve punteada. Con 768 se vería bien, pero cuesta demasiado. **¿Cómo consigues las dos cosas?** Ya lo hiciste en SSAO: los 16 pixeles de cada cuadro leen lugares distintos y el pase siguiente los junta. 16 × 48 son 768.

`Enfoque` escribe una segunda imagen con dos números: cuánto se desenfoca el pixel y cuánto lo tapa algo de delante. `JuntarEnfoque` los usa para no mezclar lo nítido con lo borroso.

Crea `Enfoque.cs`:

```csharp title="Enfoque.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesEnfoque
{
    public float Foco;         // ui: 0.2..20 default 4.6
    public float Apertura;     // ui: 0..0.2 default 0.05
    public float Tope;         // ui: 0.002..0.08 default 0.022
    public int Muestras;       // ui: 4..128 default 48
    public int Vista;          // ui: 0..1 default 0
}

// La imagen desenfocada y dos números que el pase siguiente necesita.
public struct SalidaEnfoque
{
    [location(0)] public vec4 Luz;      // el color y la distancia a la cámara
    [location(1)] public vec4 Borroso;  // cuánto desenfoque tiene lo mío y cuánto me tapa lo de delante
}

// Lo que está lejos del foco se reparte en un círculo, como en una cámara de verdad.
public class Enfoque : LienzoConFondo
{
    [uniform, layout(0, 1)] protected AjustesEnfoque Ajustes;
    [layout(0, 2)] protected sampler2D Imagen;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    // El radio del círculo para una distancia, medido en alturas de la imagen.
    private float Circulo(float distancia)
    {
        return min(Ajustes.Apertura * abs(distancia - Ajustes.Foco) / max(distancia, 0.05f), Ajustes.Tope);
    }

    [ShaderStage(Stage.Fragment)]
    public SalidaEnfoque Fragment(PixelLienzoIn pixel)
    {
        SalidaEnfoque o;
        vec4 escena = textureLod(Imagen, AlCentro(pixel.Uv), 0f);
        float mio = Circulo(escena.W);
        if (Ajustes.Vista == 1)
        {
            // Azul: delante del foco. Naranja: detrás. Negro: nítido.
            vec3 tono = escena.W < Ajustes.Foco ? new vec3(0.1f, 0.35f, 1f) : new vec3(1f, 0.45f, 0.08f);
            o.Luz = new vec4(tono * (mio / Ajustes.Tope), escena.W);
            o.Borroso = new vec4(0f);
            return o;
        }

        // Los 16 pixeles de cada cuadro miran lugares distintos. El pase siguiente los junta.
        float cuadro = EnElCuadro(pixel.Uv);
        float borde = 1f / Datos.Resolution.Y;
        vec3 suma = Tres(escena);
        float pesos = 1f;
        float tapado = 0f;
        for (int i = 0; i < Ajustes.Muestras; i++)
        {
            float r = sqrt(((float)i + (cuadro + 0.5f) / 16f) / (float)Ajustes.Muestras) * Ajustes.Tope;
            float a = (float)i * 2.39996f + cuadro * 2.7f;
            vec4 datos = textureLod(Imagen, AlCentro(pixel.Uv + EnUv(new vec2(cos(a), sin(a)) * (r * 2f))), 0f);

            // Lo de detrás no puede invadir lo nítido: su círculo se queda en el mío.
            float suyo = Circulo(datos.W);
            if (datos.W > escena.W * 1.02f) { suyo = min(suyo, mio); }
            float peso = clamp((suyo - r) / borde + 0.5f, 0f, 1f);
            suma += Tres(datos) * peso;
            pesos += peso;
            if (datos.W < escena.W * 0.98f) { tapado += peso; }
        }
        o.Luz = new vec4(suma / pesos, escena.W);
        o.Borroso = new vec4(mio * Datos.Resolution.Y, tapado / pesos, 0f, 1f);
        return o;
    }
}

// Junta los 16 pixeles de cada cuadro, solo donde la imagen está desenfocada.
public class JuntarEnfoque : Lienzo
{
    [layout(0, 2)] protected sampler2D Imagen;
    [layout(0, 3)] protected sampler2D Borroso;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    // Uno de los 16 pixeles del cuadro que rodea a este.
    private vec2 Vecino(vec2 uv, int i)
    {
        vec2 q = new vec2((float)(i % 4), (float)(i / 4)) - 2f;
        return uv + EnUv(q * 2f / Datos.Resolution.Y);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 aqui = textureLod(Imagen, pixel.Uv, 0f);
        vec4 mio = textureLod(Borroso, pixel.Uv, 0f);

        // Cuánto tapa lo de delante, mirando el cuadro entero: un pixel solo puede no haberlo visto.
        float tapado = 0f;
        for (int i = 0; i < 16; i++)
        {
            vec4 otro = textureLod(Borroso, Vecino(pixel.Uv, i), 0f);
            tapado += otro.Y / 16f;
        }
        tapado = clamp(tapado * 8f, 0f, 1f);
        float cuanto = max(clamp(mio.X - 0.5f, 0f, 1f), tapado);
        if (cuanto <= 0f) { return new vec4(Tres(aqui), aqui.W); }

        vec3 suma = new vec3(0f);
        float pesos = 0.0001f;
        for (int i = 0; i < 16; i++)
        {
            // Un vecino nítido no se mezcla con lo borroso, salvo donde algo de delante los tapa a los dos.
            vec2 uv = Vecino(pixel.Uv, i);
            vec4 otro = textureLod(Imagen, uv, 0f);
            vec4 suyo = textureLod(Borroso, uv, 0f);
            float peso = clamp(suyo.X + tapado, 0f, 1f);
            suma += Tres(otro) * peso;
            pesos += peso;
        }
        vec3 junto = suma / pesos;
        return new vec4(mix(Tres(aqui), junto, cuanto), aqui.W);
    }
}
```

## El resplandor

El cristal de una cámara no es perfecto. Una pequeña parte de la luz se desvía y cae alrededor. Ocurre con toda la luz, pero solo se nota junto a lo que brilla mucho.

**¿Qué necesito?** Mezclar cada pixel con una zona grande que lo rodea. **¿Cuántas lecturas son?** Una zona de 64 × 64 son 4096 lecturas por pixel. Es demasiado.

**¿Cómo lo haces con pocas?** Reduce la imagen. En una imagen pequeña, un pixel ya contiene la mezcla de muchos:

| Copia | Un pixel contiene | Pixeles que se dibujan |
| --- | --- | --- |
| Mitad | 2 × 2 | 25 % |
| Cuarto | 4 × 4 | 6 % |
| Octavo | 8 × 8 | 1.6 % |
| Dieciseisavo | 16 × 16 | 0.4 % |

Las cuatro copias juntas son un tercio de la imagen. Todas usan el mismo shader, `BajarLuz`: cada una reduce la anterior.

`BajarLuz` lee 13 lugares y no solo 4. Con 4, una luz de un pixel cambiaría de brillo al moverse y el resplandor parpadearía.

### Sumar las copias

`SumarLuz` lee las cuatro copias y las mezcla. `Ancho` decide cuál pesa más:

![Ancho en 0, en 0.4 y en 1](../../assets/production/ancho.jpg)

Después mezcla el resultado con la escena: `mix(escena, luz, 0.12)`. El 88 % es la imagen nítida y el 12 % es la luz desviada.

### Sin límite de brillo

Muchos tutoriales eligen un límite: lo que brilla más de 1 resplandece y lo demás no. El problema es que un objeto que pasa de 0.9 a 1.1 empieza a resplandecer de golpe.

Aquí no hace falta un límite. Mira qué le ocurre a un pixel que está al lado de otro:

| El vecino | Luz que llega con un 12 %, como mucho | Cómo se ve |
| --- | --- | --- |
| Piedra, 0.2 | 0.02 | No se nota |
| Cielo, 1 | 0.12 | Un poco |
| Luz, 9 | 1.08 | Resplandece |

La luz tiene su brillo real, 9, y eso basta. Por eso es importante que las imágenes guarden números mayores que 1 hasta el final.

![Sin resplandor, con resplandor y la luz desviada sola](../../assets/production/resplandor.jpg)

Crea `Resplandor.cs`:

```csharp title="Resplandor.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesBajar
{
    public float Tope;         // ui: 1..200 default 60
}

// Guarda la imagen a la mitad de tamaño, sin perder ninguna luz pequeña.
public class BajarLuz : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesBajar Ajustes;
    [layout(0, 2)] protected sampler2D Imagen;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    private vec3 Leer(vec2 uv)
    {
        return min(Tres(textureLod(Imagen, uv, 0f)), new vec3(Ajustes.Tope));
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec2 px = new vec2(0.5f) / Datos.Resolution;
        vec3 suma = new vec3(0f);
        // Nueve lecturas en cuadro: el centro cuenta más que las esquinas.
        for (int i = 0; i < 9; i++)
        {
            vec2 q = new vec2((float)(i % 3), (float)(i / 3)) - 1f;
            float peso = (2f - abs(q.X)) * (2f - abs(q.Y)) / 32f;
            suma += Leer(pixel.Uv + q * 2f * px) * peso;
        }
        // Y cuatro más cerca, que son la otra mitad del total.
        for (int i = 0; i < 4; i++)
        {
            vec2 q = new vec2((float)(i % 2), (float)(i / 2)) * 2f - 1f;
            suma += Leer(pixel.Uv + q * px) * 0.125f;
        }
        return new vec4(suma, 1f);
    }
}

public struct AjustesSumar
{
    public float Cantidad;     // ui: 0..1 default 0.12
    public float Ancho;        // ui: 0..1 default 0.6
    public int Vista;          // ui: 0..1 default 0
}

// Mezcla la escena con sus cuatro copias pequeñas, cada una más borrosa que la anterior.
public class SumarLuz : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesSumar Ajustes;
    [layout(0, 2)] protected sampler2D Imagen;
    [layout(0, 3)] protected sampler2D Mitad;
    [layout(0, 4)] protected sampler2D Cuarto;
    [layout(0, 5)] protected sampler2D Octavo;
    [layout(0, 6)] protected sampler2D Dieciseis;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 escena = textureLod(Imagen, pixel.Uv, 0f);
        vec2 px = new vec2(1f) / Datos.Resolution;
        vec3 a = new vec3(0f);
        vec3 b = new vec3(0f);
        vec3 c = new vec3(0f);
        vec3 d = new vec3(0f);
        for (int i = 0; i < 9; i++)
        {
            // Las mismas nueve lecturas, separadas según el tamaño de cada copia.
            vec2 q = new vec2((float)(i % 3), (float)(i / 3)) - 1f;
            float peso = (2f - abs(q.X)) * (2f - abs(q.Y)) / 16f;
            a += Tres(textureLod(Mitad, pixel.Uv + q * 2f * px, 0f)) * peso;
            b += Tres(textureLod(Cuarto, pixel.Uv + q * 4f * px, 0f)) * peso;
            c += Tres(textureLod(Octavo, pixel.Uv + q * 8f * px, 0f)) * peso;
            d += Tres(textureLod(Dieciseis, pixel.Uv + q * 16f * px, 0f)) * peso;
        }
        // Con Ancho en 0 manda la copia más nítida; en 1, la más borrosa.
        float w = Ajustes.Ancho;
        float n = 1f - w;
        float t = n * n * n + n * n * w + n * w * w + w * w * w;
        vec3 luz = (a * (n * n * n) + b * (n * n * w) + c * (n * w * w) + d * (w * w * w)) / t;
        if (Ajustes.Vista == 1) { return new vec4(luz * Ajustes.Cantidad, escena.W); }
        vec3 junto = mix(Tres(escena), luz, Ajustes.Cantidad);
        return new vec4(junto, escena.W);
    }
}
```

## El orden

Los tres efectos van después de los reflejos y antes de `ImagenFinal`:

1. **La estela** primero, porque ocurre en la escena.
2. **El enfoque** después. Una estela que está lejos del foco también se desenfoca.
3. **El resplandor** al final. Una luz desenfocada también resplandece.

`ImagenFinal` va siempre la última: convierte los números grandes en colores de la pantalla. Si la pones antes, una luz de 9 se convierte en 1, y ya no puede resplandecer.

## Míralo

1. Abre la escena del capítulo anterior. En el menú del entorno, baja `Light` a 0.4. En `Estatua` y en `PatioMojado`, baja `Sol` a 0.35.
2. Añade `Orbes` y muévelo con la flecha `Run earlier` hasta que quede después de `PatioMojado`. Escribe 6 en `Vertices` y 60 en `Instances`, y elige `The same scene, with its depth` en `Draws on`.
3. Los pases que leían la imagen de `PatioMojado` ahora leen las de `Orbes`: `Oclusion`, `AplicarOclusion`, `ReflejoEnPantalla` y `PonerReflejo`. Así las luces se reflejan en el agua.
4. Los pases nuevos van justo antes de `ImagenFinal`: usa la misma flecha. Añade `MovimientoCercano`. Elige `Orbes, output 4` en `Velocidades` y `Eighth` en `Resolution`. Verás la imagen casi negra: son las velocidades.
5. Añade `Estela`. Elige `PonerReflejo` en `Imagen`, `Orbes, output 4` en `Velocidades` y `MovimientoCercano` en `Cercano`.
6. Añade `Enfoque` y `JuntarEnfoque`. En el segundo, elige `Enfoque, output 2` en `Borroso`.
7. Añade `BajarLuz` cuatro veces. En `Resolution`, elige `Half`, `Quarter`, `Eighth` y `Sixteenth`.
8. Añade `SumarLuz`. Elige `JuntarEnfoque` en `Imagen` y las cuatro copias, de la más grande a la más pequeña.
9. En `Estela`, mueve `Obturador`. Después gira la cámara rápido: el patio entero deja estela.
10. En `Enfoque`, pon `Vista` en 1 y mueve `Foco`. Lo negro es lo que queda nítido.
11. Vuelve `Vista` a 0 y mueve `Foco` otra vez.
12. En `SumarLuz`, mueve `Cantidad` y `Ancho`.

![Las luces dejan estela, el foco cambia y la luz se extiende](../../assets/production/es/see-camera.mp4)

## Cuánto cuesta

En el equipo donde se hizo este tutorial, con una ventana de 1376 × 768:

| Pase | Tiempo |
| --- | --- |
| `MovimientoCercano` | menos de **0.45** ms |
| `Estela`, 16 lecturas | **0.10** ms |
| `Enfoque`, 48 lecturas | **0.31** ms |
| `JuntarEnfoque` | **0.13** ms |
| `BajarLuz`, las cuatro | **0.10** ms |
| `SumarLuz` | **0.10** ms |

El resplandor es barato y mejora casi cualquier imagen. El enfoque es el más caro de los tres: en un equipo modesto, baja `Muestras` a 24.

## Cuándo usarlo y cuándo no

| Efecto | Úsalo | No lo uses |
| --- | --- | --- |
| Estela | Golpes, carreras, giros rápidos | Si el jugador tiene que apuntar mientras gira |
| Enfoque | Diálogos, menús, escenas grabadas | Durante el combate: el jugador necesita ver el fondo |
| Resplandor | Casi siempre, con poca cantidad | Con mucha cantidad: la imagen pierde contraste |

Da al jugador una opción para apagar la estela y el enfoque. A algunas personas les producen mareo.

## Retos

1. Haz que el foco siga al dragón: lee la distancia en el centro de la imagen y úsala como `Foco`.
2. Cambia la forma del desenfoque: en lugar de un círculo, reparte las lecturas en un hexágono.
3. Haz que `Obturador` suba a 2 durante un golpe y vuelva a 0.5 poco a poco.

## Explícalo tú

Explica por qué el resplandor no necesita un límite de brillo si la imagen guarda números mayores que 1.
