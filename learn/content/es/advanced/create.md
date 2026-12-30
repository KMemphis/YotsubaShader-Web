---
title: Crea tu propio efecto
summary: Un efecto nuevo razonado desde la idea hasta el código, y una guía para inventar los tuyos.
order: 21
---

En este capítulo vas a ver cómo se construye un efecto que no ha salido antes. No importa el resultado. Importa **el orden de las decisiones**, porque es el que vas a repetir tú solo.

## 1. Empieza por el juego

No empieces por «quiero usar ruido». Empieza por lo que el jugador tiene que entender:

> «Este objeto está congelado y no se puede usar».

Esa frase decide todo lo demás. Si el jugador no entiende que está congelado, el efecto falla, aunque sea bonito.

## 2. Observa

Mira fotos de hielo de verdad y escribe lo que **ves**, no lo que sabes:

- Es azulado y claro.
- El borde brilla más que el centro.
- Tiene grietas blancas.
- Encima hay escarcha.
- Debajo cuelgan carámbanos.
- Tiene reflejos pequeños y muy fuertes.

Cada línea es una pieza. Un efecto convincente suele necesitar entre cuatro y seis.

## 3. Convierte cada frase en una pregunta con respuesta

| Lo que veo | De qué depende | Con qué lo hago | Dónde lo aprendí |
| --- | --- | --- | --- |
| Azulado | De nada | Multiplicar por un color | La luz |
| Borde claro | Si está de lado | `pow(1f - nv, 2.5f)` | Funciones que dan forma |
| Grietas | Un dibujo irregular | Ruido como líneas finas | Ruido |
| Escarcha encima | Si mira hacia arriba | `n.Y` por ruido | Cómo pensar un efecto |
| Carámbanos | Si mira hacia abajo | Mover vértices con `-n.Y` | Mover la superficie |
| Reflejos fuertes | La luz y la cámara | `pow(dot(n, h), 90f)` | La luz |

Fíjate en la última columna: **no hay ninguna pieza nueva**. Lo nuevo es la combinación.

## 4. Decide qué controla el juego

El hielo tiene que avanzar y retirarse. Hace falta un `Avance` de `0` a `1`. ¿Por dónde avanza? Desde el suelo, porque así se entiende que algo lo está congelando.

Una altura recta quedaría artificial. Ya sabes romper un borde: se le suma ruido.

```csharp
float limite = Ajustes.Avance * 1.5f - 0.25f;
return 1f - smoothstep(limite - 0.04f, limite + 0.04f, altura + ruido * 0.45f);
```

**¿Por qué `1.5` y `-0.25`?** La altura va de `0` a `1`, y el ruido puede moverla unos `0.22` hacia cada lado. Para que con `0` no haya nada de hielo, el límite tiene que empezar por debajo de `-0.22`. Para que con `1` esté todo cubierto, tiene que acabar por encima de `1.22`. De `-0.25` a `1.25` cumple las dos cosas.

Haz siempre esa cuenta. Muchos efectos fallan porque con `0` todavía se ve algo, o porque con `1` no se han completado.

## 5. Construye una pieza cada vez

El orden importa. Primero la máscara principal, en gris. Después el color. Después una pieza, míralo, y otra pieza. Si añades seis a la vez y se ve mal, no sabrás cuál falla.

El resultado es `Hielo.cs`:

```csharp title="Hielo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesHielo
{
    public float Avance;         // ui: 0..1 default 0.6
    public float Largo;          // ui: 0..0.4 default 0.12
    public vec4 ColorHielo;      // ui: color default 0.35, 0.75, 1, 1
}

// El modelo se congela desde el suelo hacia arriba.
public class Hielo : Material
{
    [uniform, layout(0, 1)]
    protected AjustesHielo Ajustes;

    // 1 donde ya hay hielo y 0 donde todavía no.
    protected float Congelado(vec3 p)
    {
        float altura = p.Y * 0.5f + 0.5f;
        float ruido = Ruido.Capas(p * 4f, 4) - 0.5f;
        float limite = Ajustes.Avance * 1.5f - 0.25f;
        return 1f - smoothstep(limite - 0.04f, limite + 0.04f, altura + ruido * 0.45f);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        vec3 p = vertice.Position;

        // Carámbanos: donde la superficie mira hacia abajo, algunos puntos bajan.
        float haciaAbajo = Saturar(-vertice.Normal.Y);
        float punta = pow(Ruido.Suave(new vec3(p.X, 0f, p.Z) * 14f), 3f);
        float hielo = Congelado(p);

        vec3 movida = p + vertice.Normal * (0.012f * hielo);
        movida.Y -= haciaAbajo * punta * Ajustes.Largo * 2.5f * hielo;

        Pixel pixel = Colocar(movida, vertice.Normal, vertice);
        pixel.Local = p;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 p = pixel.Local;
        float hielo = Congelado(p);
        vec3 n = LeerNormal(pixel, mix(1f, 0.4f, hielo));
        vec3 v = HaciaLaCamara(pixel.Punto);
        vec3 material = Iluminar(pixel, n);

        // Grietas claras: el ruido vale 0.5 en líneas finas.
        float grieta = pow(1f - abs(Ruido.Capas(p * 5f, 4) * 2f - 1f), 14f);
        float contorno = pow(1f - Saturar(dot(n, v)), 2.5f);
        float brillo = pow(max(dot(n, normalize(HaciaLaLuz() + v)), 0f), 90f);
        float escarcha = Saturar(n.Y) * smoothstep(0.35f, 0.7f, Ruido.Capas(p * 12f, 3));

        vec3 color = Tres(Ajustes.ColorHielo);
        vec3 helado = material * color * 0.6f + color * (0.06f + contorno * 1.1f + grieta * 0.5f);
        helado += new vec3(1f) * (brillo * 2.5f + escarcha * 0.45f);

        // El frente del hielo brilla mientras avanza.
        float frente = hielo * (1f - hielo) * 4f;
        vec3 luz = mix(material, helado, hielo) + color * (frente * 2.5f);
        return new vec4(luz, 1f);
    }
}
```

Hay una línea que merece atención:

```csharp
float frente = hielo * (1f - hielo) * 4f;
```

`hielo` cambia de `1` a `0` en el borde. Al multiplicarlo por su contrario, el resultado es cero en los dos extremos y máximo en el medio. **Es la forma más rápida de obtener el borde de cualquier máscara.**

Para verlo, elige `Hielo`, pon la espada en **Shape**, añade `Resplandor` y `Revelar` con **+**, vuelve a pulsar `Hielo` en **Passes** y mueve `Avance`:

![Congelar la espada moviendo Avance](../../assets/advanced/es/see-ice.mp4)

![La espada congelándose desde el suelo](../../assets/advanced/hielo.jpg)

## 6. Quita

Desactiva las piezas una por una. Si al quitar una no se nota la diferencia, bórrala. El shader será más rápido y más fácil de leer.

## Cuando no sepas cómo hacer algo

Hazte estas preguntas en orden:

1. **¿Puedo decirlo con una frase más sencilla?** «Lava» es difícil. «Manchas oscuras con líneas brillantes entre ellas» es ruido.
2. **¿Qué número distingue un pixel que lo tiene de uno que no?** Ese número es tu dato.
3. **¿Tengo ese dato?** Si no, puede venir de una textura, del juego, de otra pasada o de una instancia.
4. **¿Se parece a algo que ya hice?** El escudo y el golpe usan el mismo anillo. La galaxia y el hielo usan la misma resta.
5. **¿Puedo cambiar la entrada en lugar de la función?** Girar, repetir, estirar o deformar.

## Ideas para practicar

Ordenadas de menos a más piezas. No busques la solución: usa las cinco preguntas.

| Efecto | Para qué sirve | Una pista |
| --- | --- | --- |
| Objeto que se puede recoger | Guiar al jugador | Una franja de luz que pasa cada dos segundos |
| Veneno | Mostrar un estado | Color verde y burbujas: celdas que suben |
| Holograma | Interfaces y planos | Franjas finas por contorno, y algún parpadeo |
| Piedra | Enemigo petrificado | Mezclar hacia gris según un frente que avanza |
| Vida baja | Avisar del peligro | Un efecto de pantalla en los bordes |
| Camuflaje | Personaje invisible | Leer la imagen anterior con la UV movida por la normal |
| Rayo | Conectar dos puntos | Distancia a una línea con la entrada deformada |
| Lava | Terreno peligroso | Ruido que se mueve y relieve calculado |
| Portal | Cambiar de zona | Un sello, una espiral y un interior |
| Meteorito | Ataque de zona | Tres momentos: marca, caída y onda |

## Lo que te llevas

- Un shader responde de qué color es un pixel. Tu trabajo es encontrar el número que da la respuesta.
- Casi todo son máscaras entre `0` y `1`, combinadas con sumas, multiplicaciones y mezclas.
- Un efecto difícil es una lista de efectos fáciles.
- Los recursos y las funciones comunes van en clases base. Cada shader escribe solo lo que lo hace distinto.
- Cuando algo falle, muestra el número en pantalla.

Elige una idea de la tabla, escribe las cinco preguntas en papel y empieza por la máscara en gris. Ya tienes todas las piezas.

```buttons
[Documentación](../reference/index.md)
[Volver al inicio](index.md)
```
