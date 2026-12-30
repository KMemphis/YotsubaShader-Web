---
title: Mover la superficie
summary: Cambia la posición de los vértices para que un modelo reaccione a un golpe, y corrige la luz después de moverlo.
order: 11
---

**Lo que quieres conseguir:** que un enemigo reaccione cuando lo golpean. La superficie tiembla en ondas desde el punto del golpe y un anillo de luz se aleja.

**Para qué sirve:** el jugador necesita saber que ha acertado. Este efecto lo dice sin texto.

## Las cinco preguntas

1. ¿Qué quiero ver? Ondas que salen de un punto y se apagan.
2. ¿De qué dependen? De la distancia al golpe y del tiempo que ha pasado.
3. ¿Qué datos los dan? `length(p - PuntoGolpe)` y un valor `Avance` que envía el juego.
4. ¿Qué función? «Ondas» es `sin`. «Se apagan» es una multiplicación por algo que baja: `exp` con la distancia, y `1 - Avance` con el tiempo.
5. ¿Qué hago con el número? Mover el vértice a lo largo de su normal.

## Mover un vértice

```csharp
vec3 movida = p + n * altura;
```

`n` es la dirección y `altura` es la cantidad. Con un número positivo la superficie sale, y con uno negativo entra.

La altura es una multiplicación de tres partes que ya conoces:

```csharp
float fase = distancia * Ajustes.Frecuencia - Ajustes.Avance * 25f;
float fuerza = Ajustes.Altura * Resto() * exp(-distancia * 1.5f);
float altura = fuerza * sin(fase);
```

Restar `Avance` dentro de `sin` hace que las ondas **se alejen** del golpe. Si lo sumaras, irían hacia él.

## El problema de la normal

Si solo mueves los vértices, la luz no cambia. El shader sigue usando la normal de antes, cuando la superficie era lisa, y las ondas casi no se ven.

**¿Qué necesito?** La normal de la superficie nueva. **¿Y para eso?** Saber cuánto se inclina, es decir, su **pendiente**: cuánto cambia la altura al avanzar un poco.

La pendiente se calcula con la derivada de la función. Solo necesitas dos reglas:

- La pendiente de `sin(x * k)` es `k * cos(x * k)`. Donde la onda está más alta, la pendiente es cero: ahí la superficie está plana.
- La pendiente de `exp(-x * k)` es `-k * exp(-x * k)`.

Nuestra altura multiplica las dos, así que su pendiente tiene dos partes que se suman. Es la línea `pendiente` del código.

Después esa pendiente se convierte en una flecha, `gradiente`, que señala hacia donde sube la superficie. Se le quita la parte que va en la dirección de la normal, y se resta de la normal original. Cuanto más sube la superficie hacia un lado, más se inclina la normal hacia el otro.

## El shader

Crea `Golpe.cs`:

```csharp title="Golpe.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesGolpe
{
    public vec4 PuntoGolpe;      // ui: -1..1 default 0, 0.3, 0.5, 0
    public float Avance;         // ui: 0..1 default 0.25
    public float Altura;         // ui: 0..0.3 default 0.08
    public float Frecuencia;     // ui: 1..40 default 16
    public vec4 ColorGolpe;      // ui: color default 1, 0.25, 0.1, 1
}

// El modelo recibe un golpe: su superficie se mueve en ondas y brilla un momento.
public class Golpe : Material
{
    [uniform, layout(0, 1)]
    protected AjustesGolpe Ajustes;

    // Cuánto queda del golpe: 1 al empezar y 0 al terminar.
    protected float Resto()
    {
        float resto = 1f - Ajustes.Avance;
        return resto * resto;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        vec3 p = vertice.Position;
        vec3 n = vertice.Normal;

        vec3 desdeGolpe = p - Tres(Ajustes.PuntoGolpe);
        float distancia = max(length(desdeGolpe), 0.001f);

        // Una onda que sale del punto del golpe y pierde fuerza con la distancia.
        float fase = distancia * Ajustes.Frecuencia - Ajustes.Avance * 25f;
        float fuerza = Ajustes.Altura * Resto() * exp(-distancia * 1.5f);
        float altura = fuerza * sin(fase);

        // La pendiente de la onda corrige la normal.
        float pendiente = fuerza * (Ajustes.Frecuencia * cos(fase) - 1.5f * sin(fase));
        vec3 gradiente = desdeGolpe / distancia * pendiente;
        vec3 enSuperficie = gradiente - n * dot(gradiente, n);

        vec3 movida = p + n * altura;
        vec3 normal = normalize(n - enSuperficie);
        Pixel pixel = Colocar(movida, normal, vertice);
        pixel.Local = p;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = LeerNormal(pixel, 1f);
        vec3 luz = Iluminar(pixel, n);

        // Un anillo de luz que se aleja del punto del golpe.
        float distancia = length(pixel.Local - Tres(Ajustes.PuntoGolpe));
        float anillo = exp(-abs(distancia - Ajustes.Avance * 2.2f) * 9f);
        float contorno = pow(1f - Saturar(dot(n, HaciaLaCamara(pixel.Punto))), 2f);

        vec3 color = Tres(Ajustes.ColorGolpe);
        luz += color * ((anillo * 2.4f + contorno * 0.8f) * Resto());
        luz += new vec3(1f) * (anillo * anillo * 0.8f * Resto());
        return new vec4(luz, 1f);
    }
}
```

En `Vertex`, después de `Colocar`, se escribe `pixel.Local = p`. Así `Fragment` recibe la posición **sin mover**, y el anillo no tiembla con la superficie.

## Míralo en el Shader Viewer

1. Elige `Golpe` en la lista y pon el dragón en **Shape**.
2. Añade `Resplandor` y `Revelar` con **+**.
3. Pulsa `Golpe` en la fila **Passes** para volver a ver sus valores.
4. En **Uniforms**, lleva `Avance` de `0` a `1`. Repítelo con una `Altura` mayor.

![Golpe sobre el dragón: Avance va de 0 a 1](../../assets/advanced/es/see-hit.mp4)

![El dragón un instante después del golpe, con el anillo avanzando y al final](../../assets/advanced/golpe.jpg)

El anillo es una línea de luz, `exp(-abs(d))`, donde `d` es la distancia menos un radio que crece.

## En un juego

Cuando un ataque acierta:

1. Guarda el punto del golpe, medido desde el modelo, en `PuntoGolpe`.
2. Lleva `Avance` de `0` a `1` en unos `0.4` segundos.
3. Cuando llegue a `1`, el efecto vale cero y el modelo se ve normal.

## Retos

1. Haz una bandera: la altura depende de `p.X` y del tiempo, y es cero en el lado del mástil. Pista: multiplica por la distancia al mástil.
2. Haz que un objeto respire: `sin(Datos.Time)` sin ninguna distancia.
3. Haz un golpe que hunda la superficie y no la haga oscilar. ¿Qué función quitas?
