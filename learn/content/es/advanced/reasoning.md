---
title: Cómo pensar un efecto
summary: Cinco preguntas para pasar de una idea a un shader, y un taller para ver cualquier número en pantalla.
order: 4
---

**Lo que quieres conseguir:** tener un método para construir cualquier efecto, también los que nadie te ha explicado.

Este es el capítulo más importante del tutorial. Los demás lo ponen en práctica.

## Un shader responde una pregunta

`Fragment` se ejecuta una vez por cada pixel, y siempre responde lo mismo: **¿de qué color es este pixel?** No sabe qué hacen los pixeles de al lado. Solo conoce sus propios datos.

Por eso no puedes pensar «dibujo una línea aquí». Tienes que pensar al revés: «¿este pixel está en la línea?». Si la respuesta es sí, lo pintas. Y como un shader trabaja con números, la respuesta también es un número:

- `0` significa que no.
- `1` significa que sí.
- Un valor intermedio significa que en parte.

Ese número se llama **máscara**. Casi todos los efectos son una o varias máscaras y un color para cada una.

## Las cinco preguntas

1. **¿Qué quiero ver?** Descríbelo con una frase sencilla. «Una franja de luz sube por la espada».
2. **¿De qué depende?** Busca las palabras que indican un dato. «Sube» habla de la altura y del tiempo. «Franja» habla de la distancia a una altura.
3. **¿Qué dato me da eso?** La altura es `pixel.Local.Y`. El tiempo es `Datos.Time`.
4. **¿Qué función convierte ese dato en una máscara de 0 a 1?** Para una franja con bordes suaves, `exp(-abs(distancia))`.
5. **¿Qué hago con la máscara?** Puedo sumar luz, mezclar dos colores, mover un vértice o borrar el pixel.

La respuesta de la pregunta 1 puede ser demasiado grande. Entonces divídela y vuelve a empezar con cada parte. «Una espada mágica» no se puede programar. «Venas brillantes, un pulso que sube y luz en el contorno» son tres máscaras, y cada una tiene sus cinco preguntas.

## Los datos que siempre tienes

Estos son los puntos de partida. Apréndelos bien, porque todos los efectos salen de aquí:

| Pregunta | Dato | Rango |
| --- | --- | --- |
| ¿A qué altura estoy? | `pixel.Local.Y` | de -1 a 1 |
| ¿A qué distancia estoy de un punto? | `length(pixel.Local - punto)` | de 0 en adelante |
| ¿La superficie mira a la cámara? | `dot(n, v)` | 1 de frente, 0 de lado |
| ¿La superficie mira a la luz? | `dot(n, l)` | 1 de frente, 0 de lado |
| ¿La superficie mira hacia arriba? | `n.Y` | de -1 a 1 |
| ¿Qué dice la textura? | `texture(...)` | de 0 a 1 |
| ¿Cuánto tiempo ha pasado? | `Datos.Time` | segundos |
| ¿Qué ha decidido el juego? | un campo de `Ajustes` | el que tú elijas |

El Shader Viewer centra cada modelo y lo ajusta para que quepa entre `-1` y `1`. Por eso la altura tiene ese rango.

### Qué es ⟦dot⟧

`dot` recibe dos flechas de largo 1 y devuelve un número que dice cuánto coinciden sus direcciones. Si apuntan al mismo lado, da `1`. Si forman un ángulo recto, da `0`. Si apuntan a lados opuestos, da `-1`.

Se calcula así: `a.X * b.X + a.Y * b.Y + a.Z * b.Z`. Compruébalo con `(0, 1, 0)` y `(0, 1, 0)`: da `0 + 1 + 0 = 1`. Con `(0, 1, 0)` y `(1, 0, 0)`: da `0`.

## El taller

Para razonar bien necesitas **ver los números**. Este shader muestra un número en gris: negro es `0` y blanco es `1`. Crea `Taller.cs`:

```csharp title="Taller.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersAvanzados;

public struct AjustesTaller
{
    public int Prueba;       // ui: 0..9 default 0
    public float Mover;      // ui: -1..1 default 0
    public float Ancho;      // ui: 0.01..1 default 0.3
}

// Un sitio para probar: enseña un número como un gris. Negro es 0 y blanco es 1.
public class Taller : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesTaller Ajustes;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice.Position, vertice.Normal, vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 p = pixel.Local;
        vec3 n = normalize(pixel.Normal);
        float mover = Ajustes.Mover;
        float ancho = Ajustes.Ancho;

        // Los datos de partida.
        float altura = p.Y * 0.5f + 0.5f;
        float distancia = length(p);
        float frente = Saturar(dot(n, HaciaLaCamara(pixel.Punto)));

        float numero = altura;
        if (Ajustes.Prueba == 1) { numero = distancia; }
        if (Ajustes.Prueba == 2) { numero = frente; }
        if (Ajustes.Prueba == 3) { numero = step(mover, p.Y); }
        if (Ajustes.Prueba == 4) { numero = smoothstep(mover - ancho, mover + ancho, p.Y); }
        if (Ajustes.Prueba == 5) { numero = exp(-abs(p.Y - mover) / ancho * 4f); }
        if (Ajustes.Prueba == 6) { numero = pow(1f - frente, 1f / ancho); }
        if (Ajustes.Prueba == 7) { numero = fract(p.Y / ancho - Datos.Time * 0.5f); }
        if (Ajustes.Prueba == 8) { numero = sin(p.Y / ancho * 6f - Datos.Time * 2f) * 0.5f + 0.5f; }

        return new vec4(new vec3(numero), 1f);
    }
}
```

Ábrelo con la vasija y mueve **Prueba** entre `0` y `2`:

![Elegir Taller, cargar la vasija y mover Prueba de 0 a 2](../../assets/advanced/es/see-workshop.mp4)

![La altura, la distancia al centro y cuánto mira la superficie a la cámara, en gris](../../assets/advanced/taller1.jpg)

- **0, altura.** Negro abajo y blanco arriba. `p.Y * 0.5f + 0.5f` pasa el rango de `-1..1` a `0..1`.
- **1, distancia al centro.** Más oscuro cerca del centro del modelo y más claro lejos.
- **2, frente.** Blanco donde la superficie mira a la cámara y negro en el contorno.

Las otras pruebas las usarás en el capítulo siguiente.

> [!TIP]
> Cuando un efecto no salga bien, no adivines. Devuelve la máscara sola, `new vec4(new vec3(numero), 1f)`, y mírala. Si la máscara está mal, el fallo está en las matemáticas. Si está bien, el fallo está en lo que haces después con ella.

## Un ejemplo completo

**Idea:** «el objeto está mojado por la parte de abajo».

1. ¿Qué quiero ver? La parte baja más oscura y más brillante.
2. ¿De qué depende? De la altura.
3. ¿Qué dato me da eso? `pixel.Local.Y`.
4. ¿Qué función? Un cambio suave de 1 a 0 alrededor de una altura: `1f - smoothstep(-0.3f, 0.1f, pixel.Local.Y)`.
5. ¿Qué hago con ella? Mezclo el color normal con uno más oscuro, y bajo la rugosidad.

Ya está. No hace falta conocer un «shader de mojado». Hace falta saber responder las preguntas.

## Retos

Responde estas preguntas en papel, sin escribir código:

1. «La nieve se acumula encima del objeto». ¿De qué depende? ¿Qué dato lo da?
2. «El objeto se calienta cerca de la mano del jugador». ¿Qué valor tiene que enviar el juego?
3. «Un objeto parpadea cuando se puede recoger». ¿Qué dato cambia? ¿Qué función sube y baja una y otra vez?

Las respuestas: `n.Y`; la posición de la mano, para medir la distancia; y `Datos.Time` con `sin`.
