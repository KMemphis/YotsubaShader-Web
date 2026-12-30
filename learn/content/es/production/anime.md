---
title: Estilo anime
summary: Dos tonos con un límite claro, sombras con color, una línea de luz en la silueta y un contorno que mide lo mismo en toda la pantalla.
order: 5
---

**El problema:** los materiales de los capítulos anteriores imitan la realidad. Un personaje de anime no busca eso. Su sombra tiene un borde claro, su color sigue vivo en la sombra y una línea oscura lo separa del fondo.

Si le pones el material realista, la cara se llena de grises y el dibujo pierde su fuerza. Necesita **otra forma de convertir la luz en color**.

## El personaje

Descarga [elf.glb](/assets/production/elf.glb). Es un modelo de VRoid Project con licencia CC0: puedes usarlo, cambiarlo y publicarlo. Para este tutorial tiene dos animaciones nuevas y dos datos más en cada vértice.

**¿Por qué dos datos más?** Todo el personaje se dibuja con un solo shader. Ese shader tiene que saber si un pixel es piel, pelo o ropa, porque cada parte sigue una regla distinta. El modelo lo dice en el **color del vértice**:

| Número | Qué guarda | Valores |
| --- | --- | --- |
| `Color.X` | Qué parte es | 0 ropa, 0.25 piel, 0.5 cara, 0.75 pelo, 1 ojos |
| `Color.Y` | Grosor del contorno | 0 sin contorno, 1 grosor completo |
| `Color.Z` | Zona fina, por donde pasa la luz. En los ojos, qué partes se ven a través del pelo | 0 a 1 |
| `Color.W` | Cuánto lo mueve el viento | 0 a 1 |

Nadie ve ese color. Son cuatro números que viajan con el modelo. Muchos juegos de anime guardan sus datos así, porque no cuesta ninguna textura.

`Personaje.cs` lee esos datos. Los capítulos 5 a 8 lo usan:

```csharp title="Personaje.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

// El personaje trae dos datos más en cada vértice.
public struct VerticePersonaje
{
    [location(0)] public vec3 Position;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Color;     // X: qué parte es. Y: grosor del contorno. Z: zona fina, o parte del ojo que se ve sobre el pelo. W: cuánto se mueve
    [location(4)] public vec4 Tangent;   // la normal suave, para el contorno
}

public struct PixelPersonaje
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Parte;
}

public struct PixelPersonajeIn
{
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Parte;
}

// Lo que comparten todos los shaders del personaje.
public abstract class Personaje : Escena
{
    [layout(0, 2)] protected sampler2D ColorBase;
    [layout(0, 3)] protected sampler2D MapaMetal;

    protected PixelPersonaje ColocarPersonaje(VerticePersonaje v)
    {
        vec4 mundo = Datos.World * new vec4(v.Position, 1f);

        PixelPersonaje o;
        o.Pantalla = Datos.ViewProjection * mundo;
        o.Punto = Tres(mundo);
        o.Normal = Tres(Datos.World * new vec4(v.Normal, 0f));
        o.Uv = v.Uv;
        o.Parte = v.Color;
        return o;
    }

    // El color de la textura, en luz. Los huecos de la textura no se dibujan.
    protected vec3 LeerColor(vec2 uv)
    {
        vec4 c = texture(ColorBase, uv);
        if (c.W < 0.5f) { discard(); }
        return Color.ALuz(Tres(c));
    }

    // 1 si el pixel pertenece a esa parte: 0 ropa, 1 piel, 2 cara, 3 pelo, 4 ojos.
    protected static float Es(float parte, float cual)
    {
        return step(abs(parte * 4f - cual), 0.5f);
    }
}
```

`Es` responde una pregunta: ¿este pixel pertenece a esa parte? Devuelve 1 si la respuesta es sí y 0 si es no. Después multiplicas un efecto por ese número, y el efecto solo aparece en su sitio.

## De una luz suave a dos tonos

**¿Qué necesito?** Que un pixel esté en la luz o en la sombra, sin nada en medio.

**¿Y para eso?** Un número que diga cuánta luz recibe, y un corte que lo separe en dos.

El número ya lo conoces: `dot(n, l)`. Vale 1 si la superficie mira a la luz, 0 si está de lado y -1 si le da la espalda. Con `* 0.5 + 0.5` pasa a ir de 0 a 1, y así puedes poner el corte en cualquier lugar, también en la zona que mira hacia atrás.

El corte es ⟦smoothstep⟧ con dos valores muy cercanos. Con `Limite` 0.5 y `Suavidad` 0.03:

| Ángulo con la luz | `dot(n, l)` | `media` | `luz` |
| --- | --- | --- | --- |
| 0° | 1 | 1 | 1 |
| 60° | 0.5 | 0.75 | 1 |
| 88° | 0.03 | 0.52 | 0.89 |
| 92° | -0.03 | 0.48 | 0.11 |
| 120° | -0.5 | 0.25 | 0 |

Casi todos los ángulos dan 0 o 1. Solo cambian los que están cerca de 90°.

**¿Por qué no usar un corte exacto?** Con ⟦step⟧, un pixel pasa de 0 a 1 de golpe y el borde se ve con escalones. `Suavidad` deja un paso muy corto, y el borde queda limpio.

## Una sombra con color

La forma fácil de hacer una sombra es multiplicar por un gris. El color pierde fuerza y el personaje se ve sucio.

Un dibujante no usa gris. Elige un color más frío para la sombra: violeta sobre el blanco, azul sobre el azul. **¿Cómo se hace con números?** Multiplicando cada canal por un valor distinto. El tinte `0.55, 0.45, 0.75` conserva más azul que verde:

| Color | En la luz | En la sombra | Qué se ve |
| --- | --- | --- | --- |
| Pelo | 0.8, 0.7, 0.75 | 0.44, 0.32, 0.56 | Violeta |
| Abrigo | 0.05, 0.05, 0.15 | 0.03, 0.02, 0.11 | Azul más oscuro |

La sombra queda más oscura y además **cambia de color**. Por eso no parece sucia.

## La línea de luz

Un personaje oscuro sobre un fondo oscuro se pierde. **¿Qué necesito?** Separarlo del fondo. **¿Y para eso?** Luz justo en la silueta.

En la silueta, la superficie está de lado respecto a la cámara: `dot(n, v)` es casi 0. Entonces `1 - dot(n, v)` es casi 1. Otro corte, entre 0.74 y 0.82, convierte ese valor en una línea con borde claro, igual que la sombra.

La línea es más fuerte en el lado de la luz: `mix(0.15, 1, luz)`. Y no aparece en la cara ni en los ojos, porque ahí parecería otra cosa.

```csharp title="Anime.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesAnime
{
    public vec4 TinteSombra;   // ui: color default 0.55,0.45,0.75
    public float Limite;       // ui: 0..1 default 0.5
    public float Suavidad;     // ui: 0.001..0.5 default 0.03
    public float Borde;        // ui: 0..2 default 1
    public int Vista;          // ui: 0..3 default 0
}

// Dos tonos con un límite claro y una línea de luz en la silueta.
public class Anime : Personaje
{
    [uniform, layout(0, 1)] protected AjustesAnime Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelPersonaje Vertex(VerticePersonaje vertice)
    {
        return ColocarPersonaje(vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelPersonajeIn pixel)
    {
        vec3 color = LeerColor(pixel.Uv);
        vec3 n = normalize(pixel.Normal);
        vec3 v = HaciaLaCamara(pixel.Punto);
        vec3 l = HaciaLaLuz();

        // De -1..1 a 0..1, y después un corte.
        float media = dot(n, l) * 0.5f + 0.5f;
        float luz = smoothstep(Ajustes.Limite - Ajustes.Suavidad, Ajustes.Limite + Ajustes.Suavidad, media);

        // La sombra es el mismo color multiplicado por un tinte: nunca es negra.
        vec3 total = mix(color * Tres(Ajustes.TinteSombra), color, luz) * Tres(Datos.LightColor);

        // La línea de luz: solo en la silueta, y sobre todo del lado de la luz.
        float silueta = smoothstep(0.74f, 0.82f, 1f - Saturar(dot(n, v)));
        total += (color + 0.12f) * silueta * mix(0.15f, 1f, luz) * Ajustes.Borde * (1f - Es(pixel.Parte.X, 4f)) * (1f - Es(pixel.Parte.X, 2f));

        if (Ajustes.Vista == 1) { total = new vec3(media); }
        if (Ajustes.Vista == 2) { total = new vec3(luz); }
        if (Ajustes.Vista == 3) { total = new vec3(silueta); }
        return new vec4(total, 1f);
    }
}
```

## El contorno

**¿Qué necesito?** Una línea oscura alrededor del personaje. **¿Y para eso?** Dibujar el modelo dos veces: la segunda vez, un poco más grande y oscuro.

Si lo haces así, el modelo grande tapa al normal. **¿Cómo evito que lo tape?** Dibujando solo las caras que miran hacia atrás. En el centro quedan detrás del personaje y no se ven. En el borde sobresalen, y eso es la línea.

### Hacia dónde crece

Cada vértice se mueve en la dirección de su normal. Aquí aparece un problema: en una esquina, el modelo tiene varios vértices en el mismo punto, cada uno con una normal distinta. Cada uno se va por su lado y la línea **se abre**.

La solución es una segunda normal, igual para todos los vértices que comparten el punto: la media de todas. El modelo la trae guardada en `Tangent`, porque este estilo no usa la tangente para nada más.

### Cuánto crece

Si el modelo crece un centímetro, la línea es gruesa de cerca y desaparece de lejos. Es mejor medir en **pixeles**.

La pantalla va de -1 a 1, y eso son 2 unidades. En una ventana de 1000 pixeles, un pixel mide `2 / 1000 = 0.002`. Para 2.2 pixeles, `2.2 * 0.002 = 0.0044`.

Falta un detalle. Después del método `Vertex`, la tarjeta gráfica divide la posición entre `W`. Si multiplicas el desplazamiento por `W`, esa división lo deja como estaba:

| Distancia (`W`) | Sumas | Después de dividir |
| --- | --- | --- |
| 1 | 0.0044 | 0.0044 |
| 5 | 0.022 | 0.0044 |
| 20 | 0.088 | 0.0044 |

La línea mide lo mismo cerca y lejos.

```csharp title="Contorno.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesContorno
{
    public vec2 Resolution;
    public float Grosor;     // ui: 0..8 default 2.2
    public float Oscuro;     // ui: 0..1 default 0.25
}

// El modelo otra vez, un poco más grande y visto por dentro: solo asoma alrededor.
public abstract class Silueta : Personaje
{
    [uniform, layout(0, 1)] protected AjustesContorno Ajustes;

    protected PixelPersonaje Ensanchar(VerticePersonaje vertice)
    {
        PixelPersonaje o = ColocarPersonaje(vertice);

        // Hacia dónde apunta la normal suave, medido en la pantalla.
        vec3 normal = Tres(vertice.Tangent);
        vec4 enMundo = Datos.World * new vec4(normal, 0f);
        vec4 suave = Datos.ViewProjection * enMundo;
        vec2 lado = normalize(new vec2(suave.X * Ajustes.Resolution.X, suave.Y * Ajustes.Resolution.Y) + 0.0001f);

        // De pixeles a coordenadas de pantalla, que van de -1 a 1.
        vec2 paso = lado * Ajustes.Grosor * vertice.Color.Y * 2f / Ajustes.Resolution;
        o.Pantalla = new vec4(o.Pantalla.X + paso.X * o.Pantalla.W, o.Pantalla.Y + paso.Y * o.Pantalla.W, o.Pantalla.Z, o.Pantalla.W);
        return o;
    }

    protected vec4 PintarContorno(PixelPersonajeIn pixel)
    {
        vec3 color = LeerColor(pixel.Uv);
        if (pixel.Parte.Y < 0.05f) { discard(); }
        return new vec4(color * Ajustes.Oscuro * new vec3(0.7f, 0.45f, 0.7f), 1f);
    }
}

public class Contorno : Silueta
{
    [ShaderStage(Stage.Vertex)]
    public PixelPersonaje Vertex(VerticePersonaje vertice)
    {
        return Ensanchar(vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelPersonajeIn pixel)
    {
        return PintarContorno(pixel);
    }
}
```

El color de la línea no es negro. Es el color de la textura, mucho más oscuro. Alrededor de la piel queda marrón y alrededor del pelo queda violeta, y el dibujo se ve más suave.

`Silueta` está separada de `Contorno` porque la vas a heredar en el capítulo 8.

## Míralo

1. Elige `Anime` y arrastra `elf.glb`. El Shader Viewer le da a cada parte su propia textura.
2. Añade `Contorno` con **+** y ábrelo en la lista de pases. En `Model`, elige `elf.glb`: cada pase tiene su propio modelo. En la sección `Drawing`, pon `Draws on` en **The same scene, with its depth** y `Faces` en **Hide the front**.
3. Añade `ImagenFinal` y pon `Curva` en 0. Las otras curvas cambian los colores que eligió el dibujante.
4. En `Anime`, mueve `Limite`: la sombra avanza y retrocede. Sube `Suavidad` a 0.4 y verás cómo se pierde el estilo.
5. Cambia `Vista`: 1 es la luz antes del corte, 2 es después del corte y 3 es la silueta.
6. En `Contorno`, mueve `Grosor`. Después acerca y aleja la cámara con la rueda.

![Los dos tonos, la línea de luz y el contorno sobre el personaje](../../assets/production/es/see-anime.mp4)

![Antes del corte, después del corte, con color y con contorno](../../assets/production/anime.jpg)

## Cuándo usarlo y cuándo no

| Técnica | Úsala | No la uses |
| --- | --- | --- |
| Dos tonos | Personajes y objetos importantes | En superficies planas y grandes: el corte cruza una pared entera de golpe |
| Línea de luz | Cuando el fondo y el personaje se parecen | En la cara y en objetos planos |
| Contorno | Personajes vistos de cerca o a media distancia | En la hierba o en multitudes: cada objeto se dibuja dos veces |

Muchos juegos usan los dos tonos solo en los personajes, y materiales realistas en el mundo. Así el personaje destaca siempre.

## Retos

1. Añade un tercer tono: una sombra más oscura para `media` menor que 0.25.
2. Haz que el contorno sea más fino cuando la cámara está muy lejos.
3. Da un tinte de sombra distinto al pelo y a la ropa. Tienes `Es` para elegir.

## Explícalo tú

Explica por qué multiplicar por `W` hace que la línea mida lo mismo a cualquier distancia.
