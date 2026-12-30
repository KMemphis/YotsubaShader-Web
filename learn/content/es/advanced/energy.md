---
title: Energía y aura
summary: Convierte un arma corriente en un arma cargada, con venas de luz por dentro y llamas alrededor.
order: 14
---

**Lo que quieres conseguir:** que una espada de hierro corriente se vea cargada de poder.

**Para qué sirve:** muestra que un arma está mejorada, que una habilidad está lista o que un personaje tiene una ventaja temporal.

«Cargada de poder» es demasiado grande para programarlo. Divídelo en partes que se puedan ver:

- Venas de luz sobre el metal.
- Un pulso que sube por el arma.
- Llamas alrededor.

Las dos primeras están **sobre** el modelo. La tercera está **fuera** de él, así que será otro shader.

## Las venas

Ya conoces la pieza: el ruido usado como líneas finas. `1f - abs(ruido * 2f - 1f)` vale `1` donde el ruido vale `0.5`, y `pow` las afina.

Con eso las venas salen redondeadas y lentas. **¿Qué les falta?** Tensión: que se retuerzan. En el capítulo de las funciones viste cómo deformar una forma sencilla: se cambia su entrada. Aquí se cambia la posición con otro ruido **antes** de leer el ruido de las venas. Es la función `Deformar`.

Hay tres ruidos dentro de `Deformar`, uno por eje, y cada uno se lee en un lugar distinto. Los números como `5.2` y `7.1` solo separan esos lugares, para que los tres ejes no se muevan igual.

## El pulso

«Un pulso sube y se repite». «Se repite» es `fract`. «Sube» es restar el tiempo a la altura:

```csharp
float recorrido = fract(pixel.Local.Y * 0.5f - Datos.Time * 0.45f);
float pulso = pow(recorrido, 6f);
```

`fract` da un degradado de `0` a `1`. `pow` con `6` deja casi todo en `0` y conserva solo el final. El resultado es una franja con un lado suave y otro duro, y eso da sensación de velocidad.

## El shader

Crea `Venas.cs`:

```csharp title="Venas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesEnergia
{
    public float Carga;          // ui: 0..1 default 1
    public float Tamano;         // ui: 1..10 default 3
    public float Finura;         // ui: 2..60 default 26
    public float Velocidad;      // ui: 0..3 default 0.7
    public vec4 ColorBajo;       // ui: color default 0.05, 0.45, 1, 1
    public vec4 ColorAlto;       // ui: color default 0.75, 0.2, 1, 1
}

public class Venas : Material
{
    [uniform, layout(0, 1)]
    protected AjustesEnergia Ajustes;

    // Líneas finas: valen 1 donde el ruido pasa por 0.5 y bajan muy rápido a los lados.
    protected static float Lineas(vec3 p, float finura)
    {
        float ruido = Ruido.Capas(p, 4);
        float cerca = 1f - abs(ruido * 2f - 1f);
        return pow(cerca, finura);
    }

    // El ruido se lee en un punto que otro ruido ha movido antes.
    protected static vec3 Deformar(vec3 p, float tiempo)
    {
        float x = Ruido.Capas(p + new vec3(0f, -tiempo, 0f), 3);
        float y = Ruido.Capas(p + new vec3(5.2f, -tiempo, 1.3f), 3);
        float z = Ruido.Capas(p + new vec3(2.8f, -tiempo, 7.1f), 3);
        return p + (new vec3(x, y, z) - 0.5f) * 1.6f;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice.Position, vertice.Normal, vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = LeerNormal(pixel, 1f);
        vec3 v = HaciaLaCamara(pixel.Punto);
        float tiempo = Datos.Time * Ajustes.Velocidad;

        // Venas grandes y venas pequeñas que suben por el modelo.
        vec3 p = pixel.Local * Ajustes.Tamano;
        vec3 deformado = Deformar(p, tiempo);
        float grandes = Lineas(deformado + new vec3(0f, -tiempo, 0f), Ajustes.Finura);
        float finas = Lineas(deformado * 2.7f + new vec3(0f, -tiempo * 2f, 0f), Ajustes.Finura * 1.5f);

        // Un pulso de luz que recorre el modelo de abajo arriba.
        float recorrido = fract(pixel.Local.Y * 0.5f - Datos.Time * 0.45f);
        float pulso = pow(recorrido, 6f);

        float altura = Saturar(pixel.Local.Y * 0.5f + 0.5f);
        vec3 color = mix(Tres(Ajustes.ColorBajo), Tres(Ajustes.ColorAlto), altura);

        float contorno = pow(1f - Saturar(dot(n, v)), 3f);
        float energia = grandes * (0.8f + pulso * 4f) + finas * 0.25f + contorno * (0.25f + pulso * 0.8f);

        vec3 luz = Iluminar(pixel, n) * mix(1f, 0.45f, Ajustes.Carga);
        luz += color * (energia * 2.4f * Ajustes.Carga);
        luz += new vec3(1f) * (grandes * grandes * pulso * 5f * Ajustes.Carga);
        return new vec4(luz, 1f);
    }
}
```

Mira cómo se combinan las máscaras:

- `grandes * (0.8f + pulso * 4f)`: las venas siempre brillan un poco, y brillan mucho cuando pasa el pulso. **Multiplicar una máscara por otra hace que la primera obedezca a la segunda.**
- `mix(1f, 0.45f, Ajustes.Carga)` oscurece el material cuando hay energía. La luz se nota más si lo que hay alrededor es oscuro.
- El blanco solo aparece donde la vena y el pulso coinciden. Un color parece más intenso cuando su centro es blanco.

![La espada sin carga, con media carga y con carga completa](../../assets/advanced/venas.jpg)

## El aura

1. ¿Qué quiero ver? Llamas que salen de la superficie, suben y se deshacen.
2. ¿De qué dependen? De la distancia a la superficie y de un ruido que sube.
3. ¿Qué dato da la distancia a la superficie? **Ninguno de los que tenemos.**

Cuando falta un dato, hay que crearlo. La solución es dibujar el modelo muchas veces, cada vez un poco más grande. Cada copia es una capa, y el número de la capa **es** la distancia a la superficie.

La GPU puede dibujar el mismo modelo muchas veces en una sola orden. Se llama dibujar con **instancias**, y `[gl_InstanceIndex]` dice qué copia se está dibujando.

Crea `Aura.cs`:

```csharp title="Aura.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesAura
{
    public int Capas;            // ui: 1..32 default 16
    public float Grosor;         // ui: 0..0.6 default 0.2
    public float Subida;         // ui: 0..0.8 default 0.3
    public float Fuerza;         // ui: 0..4 default 1
    public vec4 ColorDentro;     // ui: color default 0.35, 0.75, 1, 1
    public vec4 ColorFuera;      // ui: color default 0.55, 0.1, 1, 1
}

public struct PixelAura
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec4 LocalCapa;
}

public struct PixelAuraIn
{
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec4 LocalCapa;
}

// Se dibuja antes que el modelo, con Instances igual a Capas y Blending en Add.
public class Aura : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesAura Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelAura Vertex(Vertice vertice, [gl_InstanceIndex] int numero)
    {
        // 0 en la capa pegada al modelo y casi 1 en la más lejana.
        float n = numero;
        float capa = n / Ajustes.Capas;

        vec3 p = vertice.Position + vertice.Normal * (Ajustes.Grosor * capa);
        p.Y += Ajustes.Subida * capa * capa;
        Pixel colocado = Colocar(p, vertice.Normal, vertice);

        PixelAura pixel;
        pixel.Pantalla = colocado.Pantalla;
        pixel.Punto = colocado.Punto;
        pixel.Normal = colocado.Normal;
        pixel.LocalCapa = new vec4(p, capa);
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelAuraIn pixel)
    {
        vec3 p = Tres(pixel.LocalCapa);
        float capa = pixel.LocalCapa.W;

        // Ruido estirado hacia arriba que sube con el tiempo.
        vec3 lugar = p * new vec3(5f, 2f, 5f) - new vec3(0f, Datos.Time * 1.6f, 0f);
        float ruido = Ruido.Capas(lugar, 3);

        // Cuanto más lejos está la capa, menos llama queda.
        float llama = smoothstep(capa * 0.55f + 0.2f, capa * 0.55f + 0.5f, ruido);
        float frente = abs(dot(normalize(pixel.Normal), HaciaLaCamara(pixel.Punto)));
        float cantidad = llama * frente * (1f - capa);

        vec3 color = mix(Tres(Ajustes.ColorDentro), Tres(Ajustes.ColorFuera), sqrt(capa));
        return new vec4(color * (cantidad * Ajustes.Fuerza * 5f / Ajustes.Capas), 1f);
    }
}
```

Lo importante está en tres líneas:

- `capa` va de `0` a casi `1`. Es el dato que faltaba.
- El límite de `llama` sube con `capa`. Lejos del modelo solo quedan las partes más altas del ruido, y por eso las llamas acaban en punta.
- `frente` apaga los bordes de cada capa. Si no estuviera, se vería el contorno de las dieciséis copias.

`Aura` tiene sus propias estructuras `PixelAura` y `PixelAuraIn`, porque necesita enviar un dato más, `capa`, de `Vertex` a `Fragment`.

## Junta las dos

El aura se dibuja **antes** que el modelo. Así el modelo tapa el centro y solo se ve la luz de alrededor.

1. Elige `Aura` y carga la espada. En la columna **Drawing**, pon **Blending** en **Add**, **Instances** en `16` y quita **Depth test**.

![Elegir Aura con la espada y cambiar Blending, Instances y Depth test](../../assets/advanced/es/see-aura.mp4)
2. Añade `Venas` con **+**. En **Model**, elige `sword.glb`.
3. Añade `Resplandor` y `Revelar`.

![Añadir Venas con la espada, Resplandor y Revelar, y mover Carga](../../assets/advanced/es/see-veins.mp4)

**Add** suma la luz de cada capa a lo que ya hay en la imagen. Quitar **Depth test** hace que ninguna capa tape a las otras.

![La espada con una capa, con cinco capas y con dieciséis](../../assets/advanced/aura.jpg)

Con pocas capas se ven escalones. Con dieciséis, el aura es continua. Más capas cuestan más tiempo, así que usa las menos posibles.

## En un juego

`Carga` y `Fuerza` son los valores que cambia el juego. Súbelos de `0` a `1` mientras el jugador mantiene pulsado el botón, y bájalos al soltar el ataque.

## Retos

1. Cambia los colores para tres elementos: fuego, hielo y veneno. ¿Basta con el color, o también cambiarías la velocidad y la forma?
2. Haz que las venas solo aparezcan en el metal. Pista: `LeerMetal`.
3. Haz que las llamas caigan en lugar de subir. ¿Qué dos signos tienes que cambiar?
