---
title: Ropa de época y simulación de tela
summary: Haz una falda con un tubo y deja que Blender la pliegue. Después, teje la tela en el shader, hilo a hilo.
order: 41
part: Personajes y criaturas
---

**El problema:** una falda tiene cien pliegues. Si los esculpes uno a uno, tardas días y parecen de barro. En una falda de verdad nadie los hace. Salen solos, porque hay tela de sobra y la gravedad tira de ella.

Blender puede calcular eso. Tú decides cuánta tela hay, de dónde cuelga y con qué choca.

![Dos conjuntos hechos con tela simulada](../../assets/blender/cloth-two.jpg)

## Dos clases de ropa

Mira tu ropa. Una parte sigue tu cuerpo y otra cuelga.

| Ropa | Cómo se hace | Ejemplos |
| --- | --- | --- |
| Pegada | Copias la malla del cuerpo y la separas un poco | Chaleco, medias, guantes |
| Con algo de sobra | Un tubo un poco más grande que el cuerpo | Mangas, pantalones |
| Que cuelga | Un trozo de tela grande, sujeto por arriba | Falda, capa |

La pegada ya sabes hacerla: es la gorra del capítulo 40, con `Shift + D` y `Alt + S`. Hoy harás las otras dos.

## La falda es un tubo

Una falda fruncida es un rectángulo largo cosido por los lados. Cosido, es un tubo. Después se aprieta por arriba hasta que cabe en la cintura.

1. Abre [cloth-start.blend](/assets/blender/files/cloth-start.blend). Trae un maniquí de costura.
2. Añade un `mesh cylinder` y abre su panel.
3. Pon **Vertices** a `128`, **Radius** a `0.32` y **Depth** a `0.45`.
4. En **Cap Fill Type**, elige **Nothing**: sin tapas. En **Location Z**, `0.65`.
5. Entra con `Tab`, pon el ratón sobre el tubo y pulsa `Ctrl + R`. Escribe `40` y pulsa `Enter` dos veces.
6. Sal con `Tab`, llámalo `Skirt` y busca `shade smooth`.

![Un tubo con cuarenta cortes](../../assets/blender/clips/c41-tube.mp4)

**¿Por qué tantas caras?** La tela solo puede doblarse donde hay un vértice. Con ocho lados, no hay pliegues. Con 128, cada pliegue tiene unos diez vértices para curvarse.

**¿Por qué un radio de 32 centímetros?** El tubo mide dos metros alrededor. La cintura mide unos 70 centímetros. Hay tres veces más tela de la que cabe, y ese sobrante serán los pliegues.

## Apretar la cintura

Hay un problema. Si encoges el borde de arriba, Blender creerá que la tela es así, y no quedará nada de sobra.

Necesitas dos formas: la tela plana y la tela puesta. Una **Shape Key** (clave de forma) guarda otra posición de los mismos vértices.

1. Con la falda elegida, ve a **Object Data Properties**.
2. En **Shape Keys**, pulsa **+** dos veces. Salen `Basis`, la forma plana, y `Key 1`.
3. Con `Key 1` elegida, entra con `Tab` y quita la selección con `Alt + A`.
4. Haz `Alt + clic` en el borde de arriba. Se elige el anillo entero.
5. Pulsa `S` y escribe `0.34`.
6. En **Vertex Groups**, pulsa **+** y después **Assign**. Esos vértices son los que se sujetan.

![El anillo de arriba llega a la cintura](../../assets/blender/clips/c41-waist.mp4)

Parece un tambor. Tranquilo: todavía no ha caído.

## Deja que caiga

1. Elige el maniquí y abre **Physics Properties**. Pulsa **Collision**: la tela chocará con él.
2. Elige la falda y pulsa **Cloth** (tela).
3. En **Stiffness**, pon **Bending** a `5`.
4. Baja hasta **Shape** y ábrelo. En **Pin Group**, elige `Group`.
5. Mira que **Rest Shape Key** diga `Basis`. Es la forma que la tela recuerda.
6. Pon el ratón en la vista y pulsa `Space`. En el fotograma 60, páralo con `Space`.

![La tela cae y se frunce sola](../../assets/blender/clips/c41-drop.mp4)

**¿Qué ha pasado en la cintura?** Cada trozo del anillo mide un tercio de lo que recuerda. La tela quiere volver a su tamaño. Como no puede ir a los lados, sale hacia fuera y hacia dentro.

**¿Qué es Bending?** Cuánto le cuesta doblarse. Es lo que más cambia una tela:

![Bending 0.1, 5 y 150](../../assets/blender/cloth-three.jpg)

| Bending | Parece | Pliegues |
| --- | --- | --- |
| `0.1` | Seda | Muchos y finos |
| `5` | Lana | Pocos y anchos |
| `150` | Cuero grueso | Casi ninguno |

## Una manga con tela de sobra

Una manga no cuelga: está sujeta por los dos lados. Si mide lo justo, queda lisa como una tubería. Hay que darle un poco más de tela.

1. Abre [sleeve-start.blend](/assets/blender/files/sleeve-start.blend). La manga ya tiene su grupo.
2. Elige la manga y pulsa **Cloth**.
3. En **Shape**, elige `Group` en **Pin Group**.
4. Pon **Shrinking Factor** (cuánto encoge) a `-0.06`.
5. Pulsa `Space` y páralo en el fotograma 40.

![La tela crece y se arruga](../../assets/blender/clips/c41-wrinkle.mp4)

**¿Por qué un número negativo?** Encoger `-6 %` es crecer un `6 %`. La tela crece, los dos extremos no se mueven, y lo que sobra se arruga. Además, pesa: las arrugas se juntan cerca del puño, como en una manga de verdad.

## Guarda el resultado

Un juego no va a calcular esta tela. Quédate con el fotograma que más te guste.

1. Con la falda elegida, pulsa `F3` y busca `convert mesh`. La simulación desaparece y queda la forma.
2. Añade el modificador **Solidify** y pon **Thickness** a `0.003`.

![La simulación se convierte en malla](../../assets/blender/clips/c41-keep.mp4)

**¿Hace falta el grosor?** En el borde de abajo, sí: una tela sin grosor parece papel. Por dentro no se ve. En el modelo final, solo hay un dobladillo: las últimas filas giran hacia dentro. Cuesta la mitad de triángulos.

**¿Y el cuerpo de debajo?** Bórralo donde no se ve. Ahorra triángulos, y la piel nunca atravesará la ropa al moverse. Deja un par de centímetros por dentro de cada borde.

## Los UV, en metros

El shader va a tejer la tela. Necesita saber cuánto mide. Si la falda y el puño ocupan el mismo cuadrado de UV, los hilos de la falda serán enormes.

Por eso aquí un metro de tela es una unidad de UV. El tubo de Blender trae los suyos: `1` de ancho y `0.5` de alto. Así que en **UV Editing**:

1. Elige todo con `A`, pulsa `S`, `X` y escribe `2.01`. Es lo que mide el tubo alrededor.
2. Pulsa `S`, `Y` y escribe `0.9`. El alto pasa de `0.5` a `0.45`.

**¿No se salen del cuadrado?** Sí, y no importa. No hay imagen: el dibujo se calcula.

**¿Cuándo se hacen?** Antes de simular. Los UV pertenecen a la tela plana, como el patrón de una costurera. Al plegarse, el dibujo se pliega con ella.

## Con shaders: tejer

Mira la falda lisa y la falda tejida:

![La misma falda sin hilos y con hilos](../../assets/blender/cloth-thread.jpg)

**¿Qué es una tela?** Hilos que bajan e hilos que cruzan. En cada cruce, uno pasa por encima. El shader divide los UV en casillas, y cada casilla es un cruce.

**¿Cómo sabe cuál va encima?** Con una cuenta. Numera los hilos que bajan y los que cruzan, suma los dos números y mira el resto:

| Tela | Cuenta | Qué se ve |
| --- | --- | --- |
| Tafetán: camisa | Resto de dividir entre 2 | Un tablero de ajedrez |
| Sarga: lana | Resto de dividir entre 4, menor que 2 | Una diagonal |
| Espiga: chaleco | La sarga, cambiando de lado cada 8 hilos | Una V |

**¿Y los cuadros de la falda?** Nadie los pinta. El hilo número 5 es claro y los del 12 al 19 son oscuros, y eso se repite cada 24. Donde se cruzan dos oscuros, sale un cuadro oscuro. Donde se cruza uno oscuro con uno claro, se ve la diagonal.

Exporta como `clothes.glb` y crea `Tela.cs`:

```csharp title="Tela.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesTela
{
    public float Girar;        // ui: 0..1 default 0.1
    public float Hilos;        // ui: 0..1 default 0.6
    public float Grosor;       // ui: 0..1 default 0.3
    public float Dibujo;       // ui: 0..1 default 1
    public float Pelusa;       // ui: 0..1 default 0.5
    public float Uso;          // ui: 0..1 default 0.3
    public float Viento;       // ui: 0..1 default 0.35
    public vec4 ColorFalda;    // ui: color default 0.07,0.2,0.24
    public vec4 ColorCapa;     // ui: color default 0.035,0.06,0.13
}

public class Tela : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesTela Ajustes;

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

    // El color de un hilo según su número: 24 hilos y se repite.
    protected static vec3 HiloDeCuadros(float numero, vec3 fondo)
    {
        float i = Resto(numero, 24f);
        float oscuro = step(12f, i) * step(i, 19.5f);
        float linea = step(5f, i) * step(i, 6.5f);
        vec3 color = mix(fondo, fondo * 0.22f, oscuro);
        return mix(color, new vec3(0.6f, 0.42f, 0.2f), linea);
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

    // El color liso de cada pieza.
    protected vec3 ColorDePieza(float clase)
    {
        vec3 color = new vec3(0.5f, 0.41f, 0.3f);
        color = mix(color, new vec3(0.78f, 0.74f, 0.66f), Es(clase, 1f));
        vec3 falda = Tres(Ajustes.ColorFalda);
        color = mix(color, falda, Es(clase, 2f));
        color = mix(color, new vec3(0.36f, 0.035f, 0.045f), Es(clase, 3f));
        color = mix(color, new vec3(0.12f, 0.105f, 0.095f), Es(clase, 4f));
        color = mix(color, new vec3(0.3f, 0.17f, 0.07f), Es(clase, 5f));
        vec3 capa = Tres(Ajustes.ColorCapa);
        color = mix(color, capa, Es(clase, 6f));
        color = mix(color, new vec3(0.05f, 0.04f, 0.05f), Es(clase, 7f));
        color = mix(color, new vec3(0.1f, 0.045f, 0.022f), Es(clase, 8f));
        color = mix(color, new vec3(0.26f, 0.12f, 0.05f), Es(clase, 9f));
        return mix(color, new vec3(0.85f, 0.56f, 0.2f), Es(clase, 10f));
    }

    [ShaderStage(Stage.Vertex)]
    public PixelMalla Vertex(VerticeMalla vertice)
    {
        // 1. El viento empuja lo que cuelga. El rojo del color dice cuánto.
        vec3 P = vertice.Position;
        float cuelga = vertice.Color.X * Ajustes.Viento;
        float onda = sin(Datos.Time * 2.1f + P.X * 9f + P.Y * 5f) + 0.5f * sin(Datos.Time * 3.4f + P.Z * 14f);
        vec3 fuera = normalize(new vec3(vertice.Normal.X, 0f, vertice.Normal.Z) + new vec3(0f, 0f, 0.001f));
        P = P + (new vec3(0.075f, 0.015f, 0.03f) * (0.6f + 0.4f * sin(Datos.Time * 0.9f)) + fuera * (onda * 0.02f)) * cuelga;

        vec4 mundo = Datos.World * new vec4(P, 1f);
        PixelMalla pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(mundo);
        pixel.Normal = Tres(Datos.World * new vec4(vertice.Normal, 0f));
        pixel.Uv = new vec2(vertice.Uv.X, 1f - vertice.Uv.Y);
        pixel.Color = vertice.Color;
        pixel.Lados = new vec2(vertice.Uv1.X, 1f - vertice.Uv1.Y);
        return pixel;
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
        float tejida = 1f - step(7.5f, clase);

        // 2. La tela se divide en hilos. Cada casilla es el cruce de un hilo que baja y otro que cruza.
        float ancho = mix(0.0015f, 0.008f, Ajustes.Grosor);
        vec2 hilos = pixel.Uv / ancho;
        vec2 numero = floor(hilos);
        vec2 dentro = fract(hilos);

        // 3. ¿Cuál pasa por encima? En el algodón, uno sí y otro no. En la lana, dos y dos, en diagonal.
        float sentido = mix(1f, sign(Resto(numero.X, 16f) - 7.5f), Es(clase, 5f));
        float lisa = step(0.5f, Resto(numero.X + numero.Y, 2f));
        float sarga = step(1.5f, Resto(numero.X + numero.Y * sentido, 4f));
        float deLana = max(Es(clase, 2f), step(3.5f, clase));
        float baja = mix(lisa, sarga, deLana);

        // 4. El dibujo sale de hilos teñidos, no de una imagen.
        vec3 tono = ColorDePieza(clase);
        vec3 hiloBaja = mix(tono, HiloDeCuadros(numero.X, tono), Es(clase, 2f) * Ajustes.Dibujo);
        vec3 hiloCruza = mix(tono, HiloDeCuadros(numero.Y, tono), Es(clase, 2f) * Ajustes.Dibujo);
        float raya = step(10.5f, Resto(numero.X, 12f)) * Es(clase, 4f) * Ajustes.Dibujo;
        hiloBaja = mix(hiloBaja, new vec3(0.42f, 0.36f, 0.28f), raya);
        hiloCruza = mix(hiloCruza, tono * 1.9f, Es(clase, 5f) * Ajustes.Dibujo);

        // 5. De lejos, un hilo mide menos que un píxel. Entonces se usa la mezcla de los dos.
        vec2 cambio = fwidth(hilos);
        float cerca = 1f - smoothstep(0.35f, 1.1f, max(cambio.X, cambio.Y));
        vec3 delHilo = mix(hiloCruza, hiloBaja, baja);
        vec3 deLejos = (hiloCruza + hiloBaja) * 0.5f;
        vec3 color = mix(deLejos, delHilo, cerca);

        // 6. Cada hilo es redondo: su centro mira hacia fuera y sus lados, a los lados.
        float fuerza = Ajustes.Hilos * cerca * tejida;
        float ladoX = (dentro.X - 0.5f) * 2f;
        float ladoY = (dentro.Y - 0.5f) * 2f;
        vec3 redondo = new vec3(ladoX * mix(0.35f, 1f, baja), ladoY * mix(1f, 0.35f, baja), 1f);
        vec3 local = new vec3(redondo.X * fuerza, redondo.Y * fuerza, 1f);
        vec3 fina = normalize(DeTelaAMundo(n, P, pixel.Uv, local));
        float hueco = mix(ladoY * ladoY, ladoX * ladoX, baja);
        color = color * (1f - 0.6f * hueco * fuerza);

        // 7. El uso aclara los bordes y deja manchas. La costura va a un centímetro del borde.
        float borde = pixel.Lados.Y * 0.25f;
        float manchas = Manchas(P * 9f) * 0.6f + Manchas(P * 31f) * 0.4f;
        float gastado = (1f - smoothstep(0f, 0.012f, borde)) * 0.7f + smoothstep(0.55f, 0.8f, manchas) * 0.45f;
        color = mix(color, color * 1.5f + new vec3(0.05f, 0.045f, 0.04f), gastado * Ajustes.Uso * tejida);
        float puntada = step(abs(borde - 0.01f), 0.0011f) * step(fract(pixel.Uv.X / 0.009f), 0.62f) * tejida * step(0.5f, clase);
        color = mix(color, color * 0.45f, puntada);

        // 8. La tela deja pasar algo de luz, y su pelusa se enciende en los bordes.
        float directa = Saturar((dot(fina, luz) + 0.2f) / 1.2f) * (0.2f + 0.8f * aire);
        vec3 cielo = new vec3(0.3f, 0.32f, 0.4f) * ((0.65f + 0.35f * fina.Y) * aire * aire);
        float canto = pow(1f - Saturar(dot(n, ojo)), 3f);
        float lana = Es(clase, 2f) + Es(clase, 6f) + Es(clase, 5f) * 0.6f + Es(clase, 4f) * 0.5f;
        vec3 pelusa = (color * 1.6f + new vec3(0.05f, 0.05f, 0.055f)) * (canto * lana * Ajustes.Pelusa * (0.35f + directa) * aire * 1.6f);

        // 9. La cinta brilla a lo largo del hilo, como el pelo. El cuero, la madera y el metal brillan con la normal.
        vec3 medio = normalize(luz + ojo);
        float cinta = Es(clase, 3f);
        vec3 hebra = normalize(DeTelaAMundo(n, P, pixel.Uv, new vec3(1f, 0f, 0f)));
        float cruce = dot(hebra, medio);
        float seda = pow(sqrt(max(1f - cruce * cruce, 0f)), 40f) * Saturar(dot(n, medio)) * cinta;
        float pulido = pow(Saturar(dot(n, medio)), mix(40f, 90f, Es(clase, 10f))) * (1f - tejida);
        vec3 reflejo = color * (seda * 0.9f) + mix(new vec3(0.25f, 0.24f, 0.22f), color * 2.5f, Es(clase, 10f)) * pulido;
        vec3 veta = color * (0.7f + 0.6f * Manchas(new vec3(P.X * 40f, P.Y * 90f, P.Z * 12f)));
        color = mix(color, veta, Es(clase, 9f));

        vec3 salida = color * (directa * 1.25f + cielo * 0.8f) + pelusa + reflejo * (aire * 1.2f);
        salida = salida * 1.35f / (salida * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(salida, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**¿Por qué desaparecen los hilos de lejos?** Un hilo mide unos tres milímetros. Si en un píxel caben cuatro, el píxel tiene que elegir uno, y al moverte elige otro: la tela parpadea. `fwidth` dice cuántos hilos caben en un píxel. Cuando se acercan a uno, el shader usa la mezcla de los dos colores.

**¿Qué es la pelusa?** La lana tiene pelitos que salen hacia fuera. Cuando miras de frente, no los ves. En el borde hay muchos en fila y atrapan la luz. Es `1 - dot(n, ojo)`, el mismo borde del capítulo 6.

**¿Cómo se mueve la capa?** El rojo del color guarda cuánto cuelga cada punto: `0` en los hombros y `1` abajo. El viento se multiplica por ese número.

![La espiga, la sarga y las rayas de cerca](../../assets/blender/cloth-close.jpg)

### Míralo

1. Elige **Tela** y arrastra `clothes.glb`.
2. Acércate a la falda. ¿Ves qué hilo pasa por encima?
3. Baja **Dibujo** a `0`. Los hilos siguen, pero son todos iguales.
4. Mueve **Grosor**. El cuadro crece con el hilo, porque está hecho de hilos.
5. Aléjate. ¿En qué momento dejan de verse?
6. Baja **Pelusa** a `0` y mira el borde de la capa.
7. Sube **Viento**.
8. Cambia **ColorFalda**.

![Hilos, dibujo, pelusa y viento](../../assets/blender/es/see-cloth.mp4)

## Errores comunes

| Qué ves | Por qué | Cómo se arregla |
| --- | --- | --- |
| La falda se cae al suelo | Falta el **Pin Group** | Elige el grupo en **Shape** |
| Cae lisa, sin pliegues | La tela recuerda la forma apretada | **Rest Shape Key** en `Basis` |
| El cuerpo atraviesa la tela | El cuerpo no tiene **Collision**, o la tela empezó dentro | Añádela y empieza con la tela por fuera |
| La falda se alarga como un chicle | La tela es demasiado elástica | Sube **Tension** y **Quality Steps** |
| Cambias un valor y no pasa nada | Blender guardó el cálculo anterior | Vuelve al fotograma 1 y pulsa `Space` |
| Los hilos son enormes en una pieza | Sus UV no están en metros | Escálalos con la medida real |

## Retos

1. Haz una capa: un cono abierto por delante, sujeto en el cuello. ¿Cuánta tela necesita por abajo?
2. Haz un mantel sobre una mesa redonda. ¿Dónde salen los pliegues?
3. Inventa otro cuadro: cambia qué números de hilo llevan color.
4. Añade **Mojado**: la tela más oscura, sin pelusa y con más brillo.
5. Añade un viento con **Force Field** ▸ **Wind** antes de guardar la malla.

## Archivos

- [cloth-start.blend](/assets/blender/files/cloth-start.blend): el maniquí.
- [cloth-skirt.blend](/assets/blender/files/cloth-skirt.blend): la falda preparada. Solo falta pulsar `Space`.
- [sleeve-start.blend](/assets/blender/files/sleeve-start.blend): el brazo y la manga lisa.
- [clothes.blend](/assets/blender/files/clothes.blend): los dos conjuntos terminados.
- [clothes.glb](/assets/blender/files/clothes.glb): para el visor.

## Explícalo tú

Tienes una bandera sujeta a un palo por un lado. ¿Qué vértices van en el grupo? ¿Hace falta una segunda forma, como en la falda? Explica por qué.
