---
title: "La carga: reunir la energía"
summary: Las luces entran en espiral, el dragón se llena de venas de luz y un solo punto ilumina todo el patio.
order: 20
---

**El problema:** durante tres segundos no hay ningún golpe. Aun así, el jugador tiene que sentir que la energía crece. Si no pasa nada en ese tiempo, el impacto llega sin aviso.

El plan dice tres cosas sobre la carga: las luces van hacia el dragón, el dragón se llena de energía y la luz cambia todo el patio. Cada una es un shader, y los tres preguntan a `Plan.Carga`.

## Las luces entran en espiral

**¿Qué necesito?** Que cada luz pase de su camino normal al pecho del dragón. **¿Y para eso?** Un número para cada luz: 0 cuando está en su sitio y 1 cuando ha llegado.

Podrías mezclar los dos lugares con ese número. Pero entonces todas irían en línea recta. Una espiral se consigue cambiando dos cosas a la vez: el radio se hace pequeño y el ángulo crece.

| Número | Distancia al centro | Ángulo que ha girado |
| --- | --- | --- |
| 0 | 1.5 | 0° |
| 0.5 | 0.75 | 143° |
| 0.9 | 0.15 | 258° |
| 1 | 0 | 286° |

El número es el avance multiplicado por sí mismo tres veces. Al principio las luces casi no se mueven, y al final caen muy rápido hacia el centro.

**¿Y si llegan todas a la vez?** Se ve como un solo movimiento. Por eso cada luz espera un tiempo distinto, entre 0 y 1 segundos, que sale de un número al azar.

Crea `LucesDeCarga.cs`. Sustituye a `Orbes`, así que usa sus mismas entradas y salidas:

```csharp title="LucesDeCarga.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesLuces
{
    public mat4 PreviousViewProjection;
    public vec4 Uno;           // ui: color default 1,0.5,0.16
    public vec4 Otro;          // ui: color default 0.5,0.28,1
    public float Brillo;       // ui: 0..60 default 9
    public float Medida;       // ui: 0.005..0.2 default 0.024
    public float Vueltas;      // ui: 0..12 default 5
}

// Las luces del patio. Durante la carga entran en espiral en el pecho del dragón.
public class LucesDeCarga : Escena
{
    [uniform, layout(0, 1)] protected AjustesLuces Ajustes;

    // 0 en su camino normal, 1 dentro del dragón. Cada luz sale en un momento distinto.
    private static float Junta(float n, float t)
    {
        float espera = Ruido.Azar(new vec3(n, 4f, 9f));
        float a = Plan.Avance(t, 0.2f + espera, 2f + espera);
        return a * a * a * (1f - Plan.Calma(t));
    }

    private vec3 Lugar(int cual, float segundos)
    {
        float n = (float)cual;
        float a = Ruido.Azar(new vec3(n, 1f, 5f));
        float b = Ruido.Azar(new vec3(n, 7f, 2f));
        float c = Ruido.Azar(new vec3(n, 4f, 9f));
        float junta = Junta(n, Plan.Reloj(segundos));

        // El radio se hace pequeño a la vez que el ángulo crece: eso es una espiral.
        float vuelta = a * 6.2831853f + segundos * (0.5f + b) + junta * Ajustes.Vueltas;
        float lejos = (0.95f + 1.15f * c * c) * (1f - junta);
        float alto = mix(-0.72f, 0.85f, fract(a * 13f + b * 7f)) + 0.1f * sin(segundos * 1.7f + a * 20f);
        vec3 centro = Plan.Centro() * junta;
        return new vec3(cos(vuelta) * lejos, alto * (1f - junta), sin(vuelta) * lejos) + centro;
    }

    [ShaderStage(Stage.Vertex)]
    public PixelOrbe Vertex([gl_VertexIndex] int indice, [gl_InstanceIndex] int cual)
    {
        float x = indice == 1 || indice == 2 || indice == 4 ? 1f : -1f;
        float y = indice == 2 || indice == 4 || indice == 5 ? 1f : -1f;
        vec3 centro = Lugar(cual, Datos.Time);
        vec3 v = HaciaLaCamara(centro);
        vec3 lado = normalize(cross(new vec3(0f, 1f, 0f), v));
        vec3 alto = cross(v, lado);
        float azar = Ruido.Azar(new vec3((float)cual, 3f, 3f));

        // Al llegar al centro la luz se apaga: el dragón se la queda.
        float junta = Junta((float)cual, Plan.Reloj(Datos.Time));
        float medida = Ajustes.Medida * (0.4f + azar) * (1f - smoothstep(0.92f, 1f, junta));

        PixelOrbe o;
        o.Punto = centro + (lado * x + alto * y) * medida;
        o.Pantalla = Datos.ViewProjection * new vec4(o.Punto, 1f);
        o.Lado = new vec2(x, y);
        vec3 tono = azar < 0.6f ? Tres(Ajustes.Uno) : Tres(Ajustes.Otro);
        vec3 violeta = Tres(Ajustes.Otro);
        o.Tono = mix(tono, violeta, junta) * (1f + junta * 2f);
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

## El dragón se llena

![La energía sube por el cuerpo y deja las venas encendidas](../../assets/production/venas.jpg)

**¿Cómo le añades luz a un modelo que ya está dibujado?** Lo dibujas otra vez en el mismo sitio, y **sumas** el resultado. Este segundo dibujo solo contiene la energía. El material del dragón no cambia, y puedes usar el mismo shader con cualquier otro modelo.

La energía tiene tres partes.

### De abajo arriba

`altura` vale 0 en los pies y 1 en los cuernos. `nivel` sube con el tiempo. Donde la altura es menor que el nivel, el cuerpo ya está lleno. Justo en el nivel hay una banda de luz: es la parte que se está llenando ahora.

### Las venas

**¿Cómo sacas una línea de un ruido?** El ruido da un valor distinto en cada punto, casi siempre entre 0 y 1. Busca los puntos donde vale 0.5. Esos puntos están juntos y forman líneas curvas.

| Ruido | Distancia a 0.5, por 2 | 1 − distancia × 9 | Vena |
| --- | --- | --- | --- |
| 0.5 | 0 | 1 | Encendida |
| 0.52 | 0.04 | 0.64 | A medias |
| 0.56 | 0.12 | -0.08 | Apagada |
| 0.9 | 0.8 | -6.2 | Apagada |

El 9 es el ancho: con un número mayor, la línea es más fina. El ruido baja despacio con el tiempo, y por eso las venas se mueven.

### El pecho

Cerca del punto central se suma un poco más de luz. El jugador ve dónde se junta la energía, y sabe de dónde saldrá el golpe.

### Sumar sin estropear la distancia

En esta escena, el alfa de la primera imagen guarda la distancia a la cámara. El enfoque y los reflejos la necesitan.

El modo `Add` hace dos cuentas: multiplica la luz por el alfa y la suma, y también suma el alfa. Si escribes alfa 1, la distancia crece un metro. Si escribes 0, no llega ninguna luz. La solución es usar un alfa muy pequeño y una luz mucho mayor:

| Escribes | Luz que se suma | Cambio en la distancia |
| --- | --- | --- |
| Luz × 1, alfa 1 | Luz | 1, se estropea |
| Luz × 1, alfa 0 | 0, no se ve | 0 |
| Luz × 1000, alfa 0.001 | Luz | 0.001, no se nota |

Crea `EnergiaDelDragon.cs`:

```csharp title="EnergiaDelDragon.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;
public struct AjustesEnergia
{
    public vec4 Tinte;         // ui: color default 0.5,0.28,1
    public float Brillo;       // ui: 0..30 default 10
    public float Venas;        // ui: 1..12 default 4.5
    public float Alto;         // ui: 0.5..3 default 1.9
}

// Suma luz encima del dragón: unas venas que se encienden de abajo arriba y se enfrían después del impacto.
public class EnergiaDelDragon : Material
{
    [uniform, layout(0, 1)] protected AjustesEnergia Ajustes;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice);
    }

    [ShaderStage(Stage.Fragment)]
    public SalidaMovil Fragment(PixelIn pixel)
    {
        float t = Plan.Reloj(Datos.Time);
        vec3 n = normalize(pixel.Normal);
        float nv = Saturar(dot(n, HaciaLaCamara(pixel.Punto)));

        // 0 en los pies y 1 en los cuernos. La energía llena el cuerpo desde abajo.
        float altura = (pixel.Punto.Y + 0.98f) / Ajustes.Alto;
        float nivel = Plan.Avance(t, 0.3f, 2.8f) * 1.15f;
        float lleno = t > 3.3f ? 1f : 1f - smoothstep(nivel - 0.12f, nivel, altura);
        float frente = exp(-abs(altura - nivel) * 30f) * Plan.Carga(t);

        // El ruido vale 0.5 en una línea fina: ahí están las venas.
        float ruido = Ruido.Capas(pixel.Punto * Ajustes.Venas - new vec3(0f, Datos.Time * 0.4f, 0f), 3);
        float vena = Saturar(1f - abs(ruido * 2f - 1f) * 9f);
        float borde = pow(1f - nv, 3f);

        // El pecho es el centro: ahí se junta la energía.
        vec3 lejos = pixel.Punto - Plan.Centro();
        float pecho = exp(-dot(lejos, lejos) * 12f);

        float carga = Plan.Carga(t);
        float golpe = Plan.Golpe(t);
        float calor = Plan.Calor(t);
        float fuerza = lleno * (vena * vena + borde * 0.2f) * (carga + calor * 0.8f) + pecho * carga * 0.16f + frente * 0.6f + borde * golpe * 2f;

        // En el cuadro del impacto el cuerpo entero tiene luz: así queda una silueta.
        fuerza += Plan.Cuadro(t) * 0.2f;

        // La energía es violeta, blanca en el impacto y naranja cuando se enfría.
        vec3 tinte = Tres(Ajustes.Tinte);
        vec3 naranja = new vec3(1f, 0.3f, 0.05f);
        tinte = mix(tinte, naranja, Plan.Avance(t, 3.4f, 4.1f));
        vec3 blanco = new vec3(1f);
        vec3 color = mix(tinte, blanco, Saturar(golpe * 0.8f + vena * 0.15f)) * (fuerza * Ajustes.Brillo);

        // El modo Add multiplica la luz por el alfa, y suma el alfa a la distancia que ya está guardada.
        // Con un alfa muy pequeño la distancia no cambia, y la luz se multiplica por 1000 para que llegue entera.
        // Los ceros dejan las otras imágenes como estaban.
        SalidaMovil o;
        o.Luz = new vec4(color * 1000f, 0.001f);
        o.Ambiente = new vec4(0f);
        o.Normal = new vec4(0f);
        o.Velocidad = new vec4(0f);
        return o;
    }
}
```

## Una luz que cambia el patio

El dragón brilla, pero el suelo sigue igual. Si un objeto muy brillante no ilumina lo que tiene cerca, parece pegado encima de la imagen.

**¿Tienes que cambiar los materiales del patio?** No. En pantalla ya está el color de cada punto, y con la distancia puedes saber dónde está ese punto en el mundo. Con eso, un solo pase puede iluminar toda la escena.

![Primero la escena oscurecida, después la luz sobre las piedras, la luz del aire y el círculo](../../assets/production/luz-ataque.jpg)

El pase hace cuatro cosas, en este orden:

1. **Oscurece** la escena con `Plan.Sombra`. Lo que ya brilla mucho, como las venas, se conserva.
2. **Ilumina** cada punto desde el pecho. La luz se divide entre la distancia multiplicada por sí misma, y depende de hacia dónde mira la superficie.
3. **Ilumina el aire** entre la cámara y ese punto.
4. **Dibuja** el círculo en el suelo.

### ¿Hacia dónde mira la superficie?

Nadie ha guardado la normal en esta imagen, pero puedes calcularla. Toma el punto, uno que esté a su derecha y otro que esté encima. Los dos caminos están sobre la superficie, y el producto vectorial da la dirección que sale de ella.

En el borde de un objeto, el punto de la derecha puede ser de otro objeto, mucho más lejos. Por eso el código mira a los dos lados y se queda con el camino más corto.

### La luz del aire

En el aire hay polvo y agua. La luz choca con ellos y una parte llega a la cámara. **¿Cuánta?** Hay que sumar la luz de todos los puntos del camino. En el capítulo de la niebla diste pasos para hacer esa suma. Aquí la luz es un solo punto, y para ese caso existe una cuenta exacta. Solo depende de lo cerca que pasa la mirada de la luz:

| La mirada pasa a | Luz del aire |
| --- | --- |
| 0.1 | 30.9 |
| 0.5 | 5.8 |
| 2 | 1.1 |

Sale un resplandor alrededor del pecho, con una sola operación por pixel.

### El círculo del suelo

![El círculo crece y se hace más brillante con la carga](../../assets/production/circulo.jpg)

Para dibujar un círculo necesitas dos números: la distancia al centro y el ángulo. Los anillos dependen de la distancia. Las marcas y los rayos se repiten con el ángulo: `fract(vuelta * 36)` divide la vuelta en 36 partes.

El círculo solo aparece en lo que mira hacia arriba y está cerca del suelo. Así sigue los escalones y no pinta las columnas.

Crea `LuzDelAtaque.cs`:

```csharp title="LuzDelAtaque.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;
public struct AjustesLuzAtaque
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public vec4 Tinte;         // ui: color default 0.5,0.28,1
    public float Brillo;       // ui: 0..12 default 4
    public float Niebla;       // ui: 0..1 default 0.35
    public float Circulo;      // ui: 0..12 default 4
}

// La luz que sale del pecho del dragón: oscurece la escena, ilumina el patio y dibuja el círculo del suelo.
public class LuzDelAtaque : LienzoConFondo
{
    [uniform, layout(0, 1)] protected AjustesLuzAtaque Ajustes;
    [layout(0, 2)] protected sampler2D Imagen;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    private vec3 Leer(vec2 uv)
    {
        vec2 centro = AlCentro(uv);
        float distancia = textureLod(Imagen, centro, 0f).W;
        return PuntoEn(centro, distancia, Ajustes.InverseViewProjection, Tres(Ajustes.CameraPosition));
    }

    // De los dos lados, el más corto: el otro puede ser de otro objeto.
    private static vec3 Corto(vec3 a, vec3 b)
    {
        return dot(a, a) < dot(b, b) ? a : b;
    }

    // La normal sale de los puntos que están a cuatro pixeles, en las cuatro direcciones.
    private vec3 Normal(vec2 uv, vec3 punto)
    {
        vec2 px = new vec2(4f / Datos.Resolution.X, 0f);
        vec2 py = new vec2(0f, 4f / Datos.Resolution.Y);
        vec3 ancho = Corto(Leer(uv + px) - punto, punto - Leer(uv - px));
        vec3 alto = Corto(Leer(uv + py) - punto, punto - Leer(uv - py));
        return normalize(cross(ancho, alto));
    }

    // La luz que hay en el aire entre la cámara y un punto. Es la suma exacta de 1 / distancia² en todo el camino.
    private static float EnElAire(vec3 camara, vec3 mira, float largo, vec3 foco)
    {
        vec3 hacia = foco - camara;
        float cerca = dot(hacia, mira);
        float lado = sqrt(max(dot(hacia, hacia) - cerca * cerca, 0.0004f));
        return (atan((largo - cerca) / lado) + atan(cerca / lado)) / lado;
    }

    private static float Linea(float r, float radio, float ancho)
    {
        return 1f - smoothstep(ancho * 0.5f, ancho, abs(r - radio));
    }

    // Anillos, una fila de marcas que gira y rayos entre los dos últimos.
    private static float Dibujo(vec2 p, float t)
    {
        float r = length(p);
        float vuelta = atan(p.Y, p.X) / 6.2831853f;
        float crece = 0.6f + 0.4f * Plan.Avance(t, 0f, 2.6f);
        r = r / crece;
        float linea = Linea(r, 0.85f, 0.02f) + Linea(r, 1.3f, 0.03f) + Linea(r, 1.36f, 0.012f) + Linea(r, 2.05f, 0.035f);
        float marca = step(0.35f, fract(vuelta * 36f + t * 0.5f)) * step(1.42f, r) * step(r, 1.52f);
        float rayo = step(0.9f, fract(vuelta * 12f - t * 0.12f)) * step(1.6f, r) * step(r, 2.05f);
        float triangulo = abs(fract(vuelta * 6f - t * 0.06f) - 0.5f) * 2f;
        float punta = Linea(r, mix(0.85f, 1.3f, triangulo), 0.03f);
        return Saturar(linea + marca + rayo + punta);
    }

    private static float Saturar(float x)
    {
        return clamp(x, 0f, 1f);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 escena = textureLod(Imagen, AlCentro(pixel.Uv), 0f);
        vec3 camara = Tres(Ajustes.CameraPosition);
        vec3 punto = PuntoEn(pixel.Uv, escena.W, Ajustes.InverseViewProjection, camara);

        vec3 v = normalize(camara - punto);
        vec3 n = Normal(pixel.Uv, punto);
        if (dot(n, v) < 0f) { n = n * -1f; }

        float t = Plan.Reloj(Datos.Time);
        float fuerza = Plan.Carga(t) + Plan.Golpe(t) * 5f + Plan.Calor(t) * 0.25f;
        vec3 foco = Plan.Centro();
        vec3 blanco = new vec3(1f);
        vec3 tinte = Tres(Ajustes.Tinte);
        tinte = mix(tinte, blanco, Saturar(Plan.Golpe(t) * 0.6f));
        vec3 naranja = new vec3(1f, 0.35f, 0.08f);
        tinte = mix(tinte, naranja, Plan.Avance(t, 3.7f, 4.8f));

        // La escena se apaga y la piedra recibe la luz nueva. Lo que ya brilla se conserva.
        vec3 color = Tres(escena);
        float brilla = smoothstep(1.5f, 4f, Color.Brillo(color));
        vec3 apagado = color * (1f - Plan.Sombra(t) * (1f - brilla));
        if (escena.W < 500f)
        {
            vec3 hacia = foco - punto;
            float d2 = dot(hacia, hacia);
            float cara = Saturar(dot(n, hacia / sqrt(d2)) * 0.75f + 0.25f);
            apagado += (color + 0.02f) * tinte * (fuerza * Ajustes.Brillo * cara / (0.3f + d2));

            // El círculo solo se dibuja en lo que mira hacia arriba y está cerca del suelo.
            float suelo = smoothstep(0.7f, 0.9f, n.Y) * step(punto.Y, -0.9f);
            float circulo = Dibujo(new vec2(punto.X, punto.Z), t) * suelo * (Plan.Carga(t) + Plan.Golpe(t));
            apagado += tinte * (circulo * Ajustes.Circulo);
        }

        float aire = EnElAire(camara, v * -1f, min(escena.W, 20f), foco);
        float enAire = Plan.Carga(t) + Plan.Golpe(t) * 1.2f + Plan.Calor(t) * 0.1f;
        apagado += tinte * (aire * enAire * Ajustes.Niebla * 0.12f);
        return new vec4(apagado, escena.W);
    }
}
```

## Míralo

1. Abre la escena del capítulo 18. En `ImagenConColor`, pon `Cambio` y `Comparar` en 0.
2. Añade `LucesDeCarga`. En `Drawing`, pon **Vertices** 6, **Instances** 60 y `Draws on` en **The same scene, with its depth**.
3. Muévelo con la flecha `Run earlier` hasta que quede justo antes de `Orbes`. Después selecciona `Orbes` y quítalo. Las texturas que lo usaban pasan a `LucesDeCarga`.
4. Añade `EnergiaDelDragon`. En `Model`, elige `dragon.glb`. Pon `Draws on` en **The same scene, with its depth** y `Blending` en **Add**. Muévelo hasta que quede antes de `LucesDeCarga`.
5. Añade `LuzDelAtaque` y muévelo hasta que quede después de `PonerReflejo`.
6. En `Enfoque`, baja `Apertura` a 0.018. Así se ve también el suelo.
7. Mira la carga completa. En `EnergiaDelDragon`, mueve `Venas` y `Brillo`.
8. En `LuzDelAtaque`, baja `Circulo` a 0 y después `Brillo`. Fíjate en cuánto cambia el patio. Vuelve a los valores de antes.

![Se añaden los tres pases y el dragón reúne la energía del patio](../../assets/production/es/see-charge.mp4)

Después del segundo 3.3 la imagen vuelve de golpe a la luz normal. Es correcto: el impacto todavía no existe.

## Cuánto cuesta

| Pase | Tiempo |
| --- | --- |
| `LucesDeCarga` | Igual que `Orbes` |
| `EnergiaDelDragon` | **0.1** ms |
| `LuzDelAtaque` | **0.09** ms |

`LuzDelAtaque` lee cinco veces la imagen en cada pixel. Aun así es barato, porque sustituye a una luz nueva en todos los materiales del patio.

## Cuándo usarlo y cuándo no

- **La luz en pantalla sirve para un efecto que dura poco.** No tiene sombras. En una lámpara que siempre está encendida, usa las luces del capítulo 4.
- **Dibujar el modelo otra vez** cuesta sus triángulos otra vez. Con un personaje está bien. Con cien enemigos, pon la energía dentro de su material.
- **No llenes la pantalla durante la carga.** Si ya está todo muy brillante, el impacto no tiene a dónde crecer.

## Retos

1. Haz que las venas empiecen en el pecho y se extiendan hacia los pies y los cuernos. ¿Qué distancia usas en lugar de la altura?
2. Cambia el dibujo del círculo: quita las puntas y añade una segunda fila de marcas que gire al revés.
3. Haz que el patio reciba luz naranja de las luces que todavía no han llegado. ¿Cuántas luces puedes añadir antes de pasar de 0.3 ms?

## Explícalo tú

Explica por qué el pase de la energía escribe la luz multiplicada por 1000 y un alfa de 0.001.
