---
title: La escena final
summary: Un santuario con agua, columnas, reflejos y un guardián de energía. Cada técnica está donde resuelve un problema.
order: 25
---

Ahora todo junto. No para meter muchas técnicas en una escena, sino para aprender lo más difícil: **decidir cuál usar en cada sitio**.

## Primero, la escena en una frase

> Un guardián de piedra despierta en una sala circular, de noche, sobre agua en calma. La energía sube por su cuerpo e ilumina las columnas.

## Después, una decisión por cada parte

| Parte | Opciones | Elegida | Por qué |
| --- | --- | --- | --- |
| Sala y columnas | Modelo o distancias | Distancias, repitiendo el ángulo | Es una forma simple y repetida, y da sombras y reflejos sin nada más |
| Agua | Simular ondas o mover la normal | Mover la normal | Está en calma y nadie la toca |
| Lugar del agua | Dar pasos o una división | Una división | Es un plano: la respuesta es exacta |
| Reflejo | Una textura o un rayo | Un segundo rayo | La sala ya es una función: solo hay que volver a lanzarla |
| Guardián | Distancias o modelo | Modelo | Tiene mucho detalle hecho por un artista |
| Que las columnas tapen al guardián | Profundidad de la GPU o a mano | Una segunda salida con la distancia | La sala no tiene triángulos y no llena la profundidad |
| Resplandor | Cuadrado o dos líneas | Dos líneas | El mismo resultado con muchas menos lecturas |

Lee otra vez la columna **Por qué**. Es la parte que tienes que saber hacer tú solo.

## Los pases

| Orden | Pase | Lee | Escribe |
| --- | --- | --- | --- |
| 1 | `Santuario` | La cámara | Color y distancia |
| 2 | `Guardian` | La distancia de la sala | Encima del color |
| 3 | `DesenfoqueLinea`, horizontal | El color | Una copia borrosa |
| 4 | `DesenfoqueLinea`, vertical | La copia | La copia terminada |
| 5 | `Final` | El color y la copia | La pantalla |

## La sala

Los rayos tienen que salir de la **misma cámara** que usa el modelo. Si no, el guardián flotaría en otro sitio. `InverseViewProjection` hace el camino contrario al de siempre: recibe un lugar de la pantalla y devuelve un punto del mundo. Con un punto cercano y otro lejano, la dirección es su resta.

Las diez columnas son una sola. Se repite el ángulo, como se dijo en el capítulo 7.

```csharp title="Santuario.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct DatosRayo
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public vec4 LightDirection;
    public vec2 Resolution;
    public float Time;
}

public struct SalidaSantuario
{
    [location(0)] public vec4 Color;
    [location(1)] public vec4 Distancia;   // x: distancia a la cámara
}

// La sala: un suelo con agua, columnas repetidas y un anillo de piedra. Usa la misma cámara que los modelos.
public class Santuario
{
    [uniform, layout(0, 0)] protected DatosRayo Datos;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        PixelLienzo pixel;
        float x = indice == 1 ? 3f : -1f;
        float y = indice == 2 ? 3f : -1f;
        pixel.Pantalla = new vec4(x, y, 0f, 1f);
        pixel.Uv = new vec2(x, y);
        return pixel;
    }

    private float Mundo(vec3 p)
    {
        // Diez columnas en círculo escribiendo una sola: el ángulo se repite.
        float angulo = atan(p.Z, p.X);
        float parte = 6.2832f / 10f;
        float a = angulo - parte * round(angulo / parte);
        float r = length(new vec2(p.X, p.Z));
        vec2 c = new vec2(cos(a), sin(a)) * r - new vec2(5f, 0f);
        float columna = length(c) - 0.3f - 0.018f * cos(atan(c.Y, c.X) * 12f);
        float pie = Formas.Caja(new vec2(length(c), abs(p.Y - 0.7f) - 1.7f), new vec2(0.44f, 0.14f), 0.03f);
        float corona = Formas.Caja(new vec2(r - 5f, p.Y - 2.75f), new vec2(0.42f, 0.22f), 0.04f);
        float escalon = Formas.Caja(new vec2(r, p.Y + 1.1f), new vec2(1.5f, 0.1f), 0.03f);
        return min(min(columna, pie), min(corona, escalon)) * 0.9f;
    }

    private vec3 Normal(vec3 p)
    {
        vec2 e = new vec2(0.0015f, -0.0015f);
        vec3 a = new vec3(e.X, e.Y, e.Y);
        vec3 b = new vec3(e.Y, e.Y, e.X);
        vec3 c = new vec3(e.Y, e.X, e.Y);
        vec3 d = new vec3(e.X, e.X, e.X);
        return normalize(a * Mundo(p + a) + b * Mundo(p + b) + c * Mundo(p + c) + d * Mundo(p + d));
    }

    private float Marchar(vec3 origen, vec3 rayo, int pasos, float lejos)
    {
        float t = 0.02f;
        for (int i = 0; i < pasos; i++)
        {
            float d = Mundo(origen + rayo * t);
            if (d < 0.001f * t + 0.0004f) { return t; }
            t += d;
            if (t > lejos) { break; }
        }
        return lejos;
    }

    private vec3 Cielo(vec3 rayo)
    {
        float n = Ruido.Capas(rayo * 3.2f + new vec3(0f, Datos.Time * 0.02f, 0f), 4);
        vec3 noche = mix(new vec3(0.01f, 0.015f, 0.05f), new vec3(0.1f, 0.06f, 0.22f), clamp(rayo.Y + 0.2f, 0f, 1f));
        float estrella = step(0.9985f, Ruido.Azar(floor(rayo * 220f)));
        return noche + new vec3(0.25f, 0.3f, 0.75f) * pow(clamp(n - 0.35f, 0f, 1f), 2f) * 3f + estrella * 0.8f;
    }

    private vec3 Iluminar(vec3 p, vec3 n, vec3 rayo)
    {
        // El centro emite luz cálida; la luna, luz azul.
        vec3 centro = new vec3(0f, 0.2f, 0f) - p;
        float d2 = dot(centro, centro);
        float calor = max(dot(n, centro / sqrt(d2)), 0f) * 5f / (1f + d2);
        vec3 luna = normalize(new vec3(Datos.LightDirection.X, Datos.LightDirection.Y, Datos.LightDirection.Z));
        float fria = max(dot(n, luna), 0f);
        if (fria > 0f) { fria *= Marchar(p + n * 0.01f, luna, 24, 7f) < 7f ? 0.05f : 1f; }
        float hueco = clamp(0.3f + Mundo(p + n * 0.25f) / 0.25f * 0.7f, 0f, 1f);
        vec3 piedra = new vec3(0.5f, 0.48f, 0.55f) * (0.6f + 0.5f * Ruido.Capas(p * 4f, 3));
        return piedra * (new vec3(1f, 0.45f, 0.16f) * calor * (0.8f + 0.2f * sin(Datos.Time * 3f)) + new vec3(0.35f, 0.5f, 1f) * fria * 0.9f + new vec3(0.05f, 0.07f, 0.16f) * hueco);
    }

    [ShaderStage(Stage.Fragment)]
    public SalidaSantuario Fragment(PixelLienzoIn pixel)
    {
        // Dos puntos del rayo de este pixel: uno cerca y otro lejos. La dirección es su resta.
        vec4 cerca = Datos.InverseViewProjection * new vec4(pixel.Uv.X, pixel.Uv.Y, 0.1f, 1f);
        vec4 lejos = Datos.InverseViewProjection * new vec4(pixel.Uv.X, pixel.Uv.Y, 0.9f, 1f);
        vec3 a = new vec3(cerca.X, cerca.Y, cerca.Z) / cerca.W;
        vec3 b = new vec3(lejos.X, lejos.Y, lejos.Z) / lejos.W;
        vec3 origen = new vec3(Datos.CameraPosition.X, Datos.CameraPosition.Y, Datos.CameraPosition.Z);
        vec3 rayo = normalize(b - a);

        float t = Marchar(origen, rayo, 90, 40f);
        // El agua es un plano: su distancia sale de una división, sin dar pasos.
        float tAgua = rayo.Y < -0.001f ? (-1.12f - origen.Y) / rayo.Y : 1000f;
        bool agua = tAgua > 0f && tAgua < t;
        if (agua) { t = tAgua; }
        vec3 color = Cielo(rayo);
        if (t < 60f)
        {
            vec3 p = origen + rayo * t;
            vec3 n;
            if (agua)
            {
                // El agua no se dibuja: se mueve su normal y se sigue el rayo reflejado.
                float onda = 0.08f / (1f + t * 0.12f);
                float o = Ruido.Suave(new vec3(p.X * 3f, Datos.Time * 0.5f, p.Z * 3f)) - 0.5f;
                float u = Ruido.Suave(new vec3(p.Z * 3f, Datos.Time * 0.5f + 9f, p.X * 3f)) - 0.5f;
                n = normalize(new vec3(o * onda, 1f, u * onda));
                vec3 r = reflect(rayo, n);
                float t2 = Marchar(p + n * 0.02f, r, 48, 14f);
                vec3 q = p + r * t2;
                vec3 reflejo = t2 < 14f ? Iluminar(q, Normal(q), r) : Cielo(r);
                float fresnel = 0.08f + 0.92f * pow(1f - max(dot(n, -rayo), 0f), 5f);
                float calor = 1.6f / (1f + dot(p, p) * 1.2f);
                color = mix(new vec3(0.004f, 0.01f, 0.025f), reflejo, clamp(fresnel + 0.25f, 0f, 1f)) + new vec3(1f, 0.4f, 0.12f) * calor * 0.12f;
            }
            else
            {
                n = Normal(p);
                color = Iluminar(p, n, rayo);
            }
            color = mix(Cielo(rayo) * 0.5f, color, exp(-max(t - 6f, 0f) * 0.09f));
        }

        SalidaSantuario salida;
        salida.Color = new vec4(color, 1f);
        salida.Distancia = new vec4(t, 0f, 0f, 1f);
        return salida;
    }
}
```

El agua es tan barata porque **no existe**. No hay olas: solo una normal que tiembla y un rayo que rebota. Lo que ves es la sala por segunda vez.

El reflejo usa la regla de Fresnel: de frente se ve el fondo y de lado se ve el reflejo. Es `pow(1 - dot, 5)`, el mismo contorno de siempre.

## El guardián

```csharp title="Guardian.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesGuardian
{
    public float Time;
    public float Avance;    // ui: 0..1 default 0.55
}

// El modelo dentro de la sala: piedra abajo, energía donde pasa la onda. No se dibuja lo que tapan las columnas.
public class Guardian : Escena
{
    [uniform, layout(0, 1)] protected AjustesGuardian Ajustes;
    [layout(0, 2)] protected sampler2D DistanciaSala;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice.Position, vertice.Normal, vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel, [gl_FragCoord] vec4 lugar)
    {
        float sala = texelFetch(DistanciaSala, new ivec2((int)lugar.X, (int)lugar.Y), 0).X;
        if (sala > 0.01f && sala < distance(pixel.Punto, Tres(Datos.CameraPosition))) { discard(); }

        vec3 n = normalize(pixel.Normal);
        vec3 v = HaciaLaCamara(pixel.Punto);
        float borde = pow(1f - max(dot(n, v), 0f), 3f);
        float ruido = Ruido.Capas(pixel.Local * 5f + new vec3(0f, -Ajustes.Time * 0.4f, 0f), 4);
        float altura = pixel.Local.Y * 0.5f + 0.5f + (ruido - 0.5f) * 0.35f;
        float onda = Ajustes.Avance - altura;
        float energia = smoothstep(-0.02f, 0.05f, onda);
        float frente = exp(-abs(onda) * 26f);
        float grieta = pow(1f - abs(ruido * 2f - 1f), 14f);

        float luna = max(dot(n, HaciaLaLuz()), 0f);
        vec3 piedra = new vec3(0.16f, 0.17f, 0.22f) * (luna * new vec3(0.7f, 0.9f, 1.5f) + 0.08f) + new vec3(1f, 0.4f, 0.12f) * (0.12f * max(-n.Y, 0f));
        vec3 viva = new vec3(0.32f, 0.03f, 0.02f) * (0.4f + luna) + new vec3(1f, 0.32f, 0.06f) * (grieta * 3f + borde * 2.2f);
        vec3 color = mix(piedra + new vec3(0.2f, 0.35f, 0.9f) * borde * 0.5f, viva, energia) + new vec3(1f, 0.62f, 0.22f) * frente * 4f;
        return new vec4(color, 1f);
    }
}

public struct AjustesFinal
{
    public float Resplandor;   // ui: 0..2 default 0.9
    public float Exposicion;   // ui: 0.2..3 default 1.1
}

// Junta la escena con su copia borrosa y pasa los colores a la pantalla.
public class Final : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesFinal Ajustes;
    [layout(0, 2)] protected sampler2D Borrosa;
    [layout(0, 3)] protected sampler2D Nitida;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel, [gl_FragCoord] vec4 lugar)
    {
        vec4 b = textureLod(Borrosa, pixel.Uv, 0f);
        vec4 a = textureLod(Nitida, pixel.Uv, 0f);
        vec3 brillo = max(new vec3(b.X, b.Y, b.Z) - 0.25f, new vec3(0f));
        vec3 color = (new vec3(a.X, a.Y, a.Z) + brillo * Ajustes.Resplandor) * Ajustes.Exposicion;
        vec2 p = pixel.Uv - 0.5f;
        color *= 1f - dot(p, p) * 0.9f;
        // Un poco de azar, menor que un escalón de color, borra las bandas de los degradados.
        float azar = fract(52.9829f * fract(dot(new vec2(lugar.X, lugar.Y), new vec2(0.06711f, 0.00584f)))) - 0.5f;
        return new vec4(Color.APantalla(color) + azar / 255f, 1f);
    }
}
```

`texelFetch` lee un pixel exacto, sin mezclar vecinos. Es lo correcto para datos: la media entre la distancia de una columna y la del cielo no significa nada.

La primera decisión del shader es un `discard()`. Ya sabes que eso desactiva el early-Z. Aquí se acepta, porque el guardián es un solo objeto y las columnas tapan poco.

## El desenfoque

Sirve para el resplandor y lo analizarás en el capítulo 27. Crea `Desenfoque.cs`:

```csharp title="Desenfoque.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersExpertos;

public struct AjustesDesenfoque
{
    public int Radio;       // ui: 1..24 default 12
    public vec2 Direccion;  // default 1,0
}

public abstract class Promedio : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesDesenfoque Ajustes;
    [layout(0, 2)] protected sampler2D Imagen;

    protected float Peso(float x)
    {
        float s = Ajustes.Radio * 0.5f;
        return exp(-x * x / (2f * s * s));
    }

    protected vec3 Leer(vec2 uv)
    {
        vec4 c = textureLod(Imagen, uv, 0f);
        return new vec3(c.X, c.Y, c.Z);
    }
}

// Lee un cuadrado entero de vecinos: con radio 12 son 625 lecturas por pixel.
public class DesenfoqueCuadrado : Promedio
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
        vec2 t = 1f / Datos.Resolution;
        vec3 suma = new vec3(0f);
        float total = 0f;
        for (int y = -Ajustes.Radio; y <= Ajustes.Radio; y++)
        {
            for (int x = -Ajustes.Radio; x <= Ajustes.Radio; x++)
            {
                float peso = Peso(x) * Peso(y);
                suma += Leer(pixel.Uv + new vec2(x, y) * t) * peso;
                total += peso;
            }
        }
        return new vec4(suma / total, 1f);
    }
}

// Lee solo una línea. Se usa dos veces: primero horizontal y después vertical.
// Cada lectura cae entre dos pixeles y el sampler devuelve los dos ya mezclados: la mitad de lecturas.
public class DesenfoqueLinea : Promedio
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
        vec2 t = Ajustes.Direccion / Datos.Resolution;
        vec3 suma = Leer(pixel.Uv);
        float total = 1f;
        for (int i = 1; i <= Ajustes.Radio; i += 2)
        {
            float a = Peso(i);
            float b = Peso(i + 1f);
            float ab = a + b;
            vec2 lugar = t * (i + b / ab);
            suma += (Leer(pixel.Uv + lugar) + Leer(pixel.Uv - lugar)) * ab;
            total += 2f * ab;
        }
        return new vec4(suma / total, 1f);
    }
}
```

![El santuario](../../assets/expert/santuario.jpg)

## Míralo

1. Elige `Santuario`.
2. Añade `Guardian` con el dragón. En `DistanciaSala`, elige `1. Santuario, output 2`. Activa **Depth test** y, en **Draws on**, elige **The previous image**.
3. Añade `DesenfoqueLinea` con `Direccion` en `1, 0`, y otro con `0, 1`. Cada uno lee el pase anterior.
4. Añade `Final`. En `Nitida`, elige el pase del guardián. En `Borrosa`, el último desenfoque.
5. Pulsa reproducir, mueve `Avance` y gira la cámara.

![Montar los cinco pases y despertar al guardián](../../assets/expert/es/see-sanctuary.mp4)

## Qué quitar

Cuando algo no se nota, sobra. Prueba a apagar cada parte y mira la imagen:

- `Resplandor` en `0`. ¿Se pierde la sensación de energía?
- Sin el segundo rayo del agua. ¿Se pierde el lugar?
- Con la mitad de pasos. ¿Lo notas?

Si apagas algo y nadie se da cuenta, acabas de hacer tu juego más rápido.

## Retos

1. Cambia la hora: haz que amanezca. ¿Qué tres números tienes que tocar?
2. Pon el agua del capítulo 21 en lugar de esta, con ondas que nacen en los pies del guardián.
3. Diseña tu propia escena. Escribe **primero** la frase y la tabla de decisiones, y después el código.

## Explícalo tú

Elige una fila de la tabla de decisiones y defiende la opción contraria. ¿En qué juego sería mejor?
