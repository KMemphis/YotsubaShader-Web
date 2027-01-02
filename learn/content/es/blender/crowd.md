---
title: Muchos personajes distintos desde una sola base
summary: Mezcla caras con cuatro números, haz que el pelo las siga y deja que el shader reparta los colores.
order: 43
part: Personajes y criaturas
---

**El problema:** tu ciudad necesita gente en la calle. Hacer una persona te ha llevado nueve capítulos. Si haces cincuenta así, no terminas nunca. Y si copias la misma cincuenta veces, se nota enseguida.

La solución es no hacer personas. Haces **partes que se combinan**, y las combinas.

![Ocho personas con las mismas piezas](../../assets/blender/crowd-all.jpg)

## ¿Qué hace que dos personas parezcan distintas?

Mira a dos desconocidos de lejos. ¿En qué te fijas primero? Casi nunca en la nariz.

| Desde | Lo que distingue | Quién lo cambia |
| --- | --- | --- |
| Lejos | Altura, silueta, colores | La ropa y el shader |
| Unos metros | Pelo, barba, edad | Piezas distintas |
| Muy cerca | Nariz, mandíbula, ojos | La cara |

Por eso no basta con cambiar la cara. Y por eso cada cosa se resuelve de una forma diferente.

**¿Cuántas salen?** Con cuatro rasgos de la cara y tres valores en cada uno, tienes 81 caras. Con cuatro peinados, 324. Con tres conjuntos de ropa, 972. Con seis colores, 5832. Las partes se suman, pero las personas se multiplican.

## Una cara que guarda otras caras

En el capítulo 41 usaste una **Shape Key** para apretar una cintura. Guarda otra posición de los mismos vértices. Una cara también puede guardar otra cara.

Hay una condición: los mismos vértices, en el mismo orden. El vértice 200 tiene que ser la punta de la nariz en todas. Por eso nuestras cabezas nacen de una sola malla, la del capítulo 38.

1. Abre [faces-start.blend](/assets/blender/files/faces-start.blend). Hay cinco cabezas: `Base` y otras cuatro.
2. Haz clic en la segunda. Con `Shift + clic`, añade las demás. `Base` va la última: es la que recibe.
3. En **Object Data Properties**, busca **Shape Keys** y abre la flecha de la derecha.
4. Elige **New from Objects** (nuevas desde objetos). Salen cuatro claves con sus nombres.
5. Borra las otras cuatro cabezas con `X`. Ya no hacen falta: `Base` las guarda dentro.

![Cuatro caras entran en una](../../assets/blender/clips/c43-join.mp4)

**¿Cómo se hacen esas cuatro?** Copia `Base`, entra en **Sculpt Mode** y cambia la forma con **Grab**. No añadas ni quites vértices: nada de **Remesh** ni **Dyntopo**.

## Mezclar

Cada clave tiene un **Value** (valor). Con `0`, no hace nada. Con `1`, la cara es la otra. En medio, está en medio.

1. Elige `Child` (niño) y pon **Value** a `1`. Después, a `0.35`.
2. Elige `Strong` (fuerte) y pon `0.6`.
3. Elige `Nose` (nariz) y pon `0.45`.

![Tres valores hacen una cara nueva](../../assets/blender/clips/c43-mix.mp4)

**¿Qué está calculando?** Para cada vértice, mira cuánto se aparta la clave de la base. Multiplica esa diferencia por el valor y la suma. Con varias claves, suma todas las diferencias.

**¿Y si sumo demasiado?** Cuatro claves a `1` se suman enteras, y la cara se rompe. Una regla que funciona: que los valores no pasen de `1.5` entre todos.

**¿Qué claves conviene hacer?** Las que cambian una sola cosa: nariz, mandíbula, edad. Si una clave cambia todo a la vez, todas las mezclas se parecen.

## El pelo sigue a la cabeza

Ahora el pelo ya no encaja. Podrías esculpirlo para cada cara, pero hay algo mejor: **Surface Deform** (deformar con una superficie). Ata cada punto del pelo al trozo de cabeza que tiene más cerca.

1. Abre [faces-keys.blend](/assets/blender/files/faces-keys.blend). Tiene la cabeza con sus claves y un pelo.
2. Elige el pelo y añade el modificador **Surface Deform**.
3. Pulsa el cuentagotas de **Target** y haz clic en la cabeza.
4. Pulsa **Bind** (atar).
5. Elige la cabeza y mueve sus valores.

![El pelo cambia con la cabeza](../../assets/blender/clips/c43-fit.mp4)

**¿Cuándo se ata?** Con todos los valores a `0`. **Bind** guarda la distancia que hay en ese momento. Si atas con la cara cambiada, el pelo quedará movido para siempre.

**¿Sirve para la ropa?** Sí. Un cuello, un gorro o unas gafas se hacen una vez y se atan. En nuestro grupo, la falda de la niña es también la de las dos mujeres.

## Una copia, una persona

1. Con la cabeza elegida, pulsa `Shift + D`, `X` y escribe `0.26`.
2. Cambia sus valores.
3. Repite con otra.

![Tres personas de la misma base](../../assets/blender/clips/c43-copy.mp4)

**¿Por qué Shift + D y no Alt + D?** `Alt + D` hace una copia que comparte la malla, y las claves están en la malla. Si cambias una cara, cambian todas.

**¿Cómo elijo los valores?** No los tires al azar y ya está. Piensa primero en alguien: «una mujer mayor, baja, que camina mucho». Después busca los números. El azar sirve para rellenar el fondo; los que se ven de cerca los decides tú.

## Un número para cada persona

Falta el color. Podrías hacer un material por persona, pero serían ocho materiales con ocho texturas. En vez de eso, cada vértice lleva **un número** en el segundo UV:

| Número | Persona | Pieza |
| --- | --- | --- |
| `0` | 0 | Cabeza |
| `6.5` | 0 | Falda |
| `42` | 2 | Pelo |
| `30.5` | 1 | Capa |

La cuenta es `persona x 20 + pieza`. El shader divide entre 20: la parte entera es la persona, y lo que sobra, la pieza.

**¿Cómo se escribe ese número?** Como en el capítulo 39: en **UV Editing**, con el segundo mapa elegido, mueve los UV de toda la persona `20` a la derecha con `G`, `X`, `20`.

## Con shaders: un dado que recuerda

El shader tiene un número y necesita muchas respuestas: ¿qué piel?, ¿qué pelo?, ¿qué falda?

![El mismo número para todos y un número para cada uno](../../assets/blender/crowd-same.jpg)

**¿Cómo se sacan muchas respuestas de un número?** Con `Dado(persona, pregunta)`. Mezcla los dos números y devuelve otro entre 0 y 1. Parece al azar, pero con la misma persona y la misma pregunta siempre sale lo mismo. Si no, la gente cambiaría de ropa en cada fotograma.

**¿Se elige cualquier color?** No. Si cada pieza toma un color cualquiera, el grupo parece una bolsa de caramelos. Aquí hay tres límites:

| Cosa | Límite | Por qué |
| --- | --- | --- |
| Piel | Un solo número, la melanina | Mueve rojo, verde y azul a la vez, como en la piel real |
| Pelo | Depende de la piel y de la edad | Evita mezclas muy raras |
| Ropa | Seis colores que combinan | Parecen de la misma ciudad |

Exporta como `crowd.glb` y crea `Gente.cs`:

```csharp title="Gente.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesGente
{
    public float Girar;        // ui: 0..1 default 0.1
    public float Semilla;      // ui: 0..1 default 0.3
    public float Variedad;     // ui: 0..1 default 1
    public float Viveza;       // ui: 0..1 default 0.55
    public float Canas;        // ui: 0..1 default 0.85
    public float Dibujo;       // ui: 0..1 default 1
}

public class Gente : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesGente Ajustes;

    [layout(0, 2)]
    protected sampler2D MapaNormal;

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

    // La dirección que horneaste, girada a la cara que se está dibujando.
    protected vec3 LeerNormal(vec3 n, vec3 punto, vec2 uv)
    {
        vec3 mapa = Tres(texture(MapaNormal, uv)) * 2f - new vec3(1f, 1f, 1f);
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
        vec3 inclinada = (t * mapa.X - b * mapa.Y) * (signo / largo);
        return normalize(inclinada + n * mapa.Z);
    }

    // Un número entre 0 y 1 para cada persona y cada pregunta. Siempre sale el mismo.
    protected float Dado(float persona, float pregunta)
    {
        float tirada = floor(Ajustes.Semilla * 20f + 0.5f);
        return Azar(new vec3(persona * 3.17f + 1f, pregunta * 1.73f + 2f, tirada * 0.61f + 3f));
    }

    // Seis colores que combinan. El número elige uno.
    protected static vec3 Paleta(float numero)
    {
        float i = floor(Saturar(numero) * 5.99f);
        vec3 color = new vec3(0.05f, 0.15f, 0.19f);
        color = mix(color, new vec3(0.3f, 0.035f, 0.05f), Es(i, 1f));
        color = mix(color, new vec3(0.34f, 0.19f, 0.045f), Es(i, 2f));
        color = mix(color, new vec3(0.06f, 0.14f, 0.05f), Es(i, 3f));
        color = mix(color, new vec3(0.035f, 0.055f, 0.17f), Es(i, 4f));
        return mix(color, new vec3(0.17f, 0.045f, 0.14f), Es(i, 5f));
    }

    // Cerca de 0, el color se acerca al gris. En 1, se queda como está.
    protected vec3 Vivo(vec3 color)
    {
        float gris = color.X * 0.3f + color.Y * 0.59f + color.Z * 0.11f;
        return mix(new vec3(gris, gris, gris), color * 1.25f, 0.25f + 0.75f * Ajustes.Viveza);
    }

    // 1. La piel: un solo número, la melanina, mueve los tres canales a la vez.
    protected static vec3 TonoDePiel(float melanina)
    {
        return new vec3(pow(0.86f, 1f + melanina * 2.4f), pow(0.64f, 1f + melanina * 1.25f), pow(0.52f, 1f + melanina * 1.1f));
    }

    // 2. El pelo depende de la piel: con mucha melanina, casi siempre es oscuro. Con la edad, pierde el color.
    protected vec3 TonoDePelo(float persona, float melanina, float mayor, float mechon)
    {
        float claro = Dado(persona, 4f) * Saturar(1f - melanina * 0.5f);
        vec3 color = mix(new vec3(0.016f, 0.011f, 0.009f), new vec3(0.1f, 0.042f, 0.016f), smoothstep(0f, 0.35f, claro));
        color = mix(color, new vec3(0.42f, 0.24f, 0.09f), smoothstep(0.45f, 0.9f, claro));
        vec3 rojizo = new vec3(0.33f, 0.075f, 0.018f);
        color = mix(color, rojizo, step(0.8f, Dado(persona, 5f)) * step(melanina, 1f));
        float apagado = color.X * 0.4f + color.Y * 0.6f;
        color = mix(color, new vec3(apagado, apagado, apagado), mayor * 0.8f);
        float cana = step(1f - Ajustes.Canas * mayor, mechon * 0.98f + 0.01f);
        return mix(color, new vec3(0.4f, 0.39f, 0.375f), cana);
    }

    // 3. La ropa: cada pieza hace su propia pregunta. Lo que se lleva junto comparte el número.
    protected vec3 TonoDeRopa(float clase, float persona)
    {
        vec3 principal = Paleta(Dado(persona, 1f));
        vec3 adorno = Paleta(fract(Dado(persona, 1f) + 0.17f + 0.66f * Dado(persona, 2f)));
        vec3 camisa = mix(new vec3(0.72f, 0.68f, 0.6f), adorno * 2.2f + new vec3(0.15f, 0.15f, 0.15f), step(0.55f, Dado(persona, 3f)) * 0.5f);
        vec3 pantalon = mix(new vec3(0.085f, 0.075f, 0.07f), new vec3(0.2f, 0.15f, 0.1f), Dado(persona, 6f));
        vec3 cuero = mix(new vec3(0.035f, 0.022f, 0.016f), new vec3(0.17f, 0.075f, 0.03f), Dado(persona, 7f));
        vec3 color = Vivo(camisa);
        color = mix(color, Vivo(principal), max(Es(clase, 6f), Es(clase, 10f)));
        color = mix(color, Vivo(adorno), max(max(Es(clase, 7f), Es(clase, 9f)), Es(clase, 4f)));
        color = mix(color, pantalon, Es(clase, 8f));
        color = mix(color, cuero * 0.8f + new vec3(0.02f, 0.02f, 0.025f), Es(clase, 11f));
        color = mix(color, cuero, Es(clase, 12f));
        return mix(color, new vec3(0.8f, 0.5f, 0.18f), Es(clase, 13f));
    }

    // El suelo: losas con juntas oscuras.
    protected static vec3 Losas(vec3 P)
    {
        float fila = floor(P.Z * 7f);
        float x = P.X * 5f + Resto(fila, 2f) * 0.5f;
        float ladoX = abs(fract(x) - 0.5f);
        float ladoY = abs(fract(P.Z * 7f) - 0.5f);
        float junta = smoothstep(0.455f, 0.485f, max(ladoX, ladoY));
        float piedra = Azar(new vec3(floor(x), fila, 5f));
        vec3 color = new vec3(0.25f, 0.235f, 0.22f) * (0.7f + 0.35f * piedra + 0.35f * Manchas(P * 24f));
        return color * (1f - 0.65f * junta);
    }

    // El ojo mira hacia delante. El color del iris también sale de un dado.
    protected vec3 PintarOjo(vec3 n, float persona, float melanina)
    {
        float r = sqrt(n.X * n.X + n.Y * n.Y) / 0.5f;
        float claro = Dado(persona, 8f) * Saturar(1.1f - melanina * 0.55f);
        vec3 iris = mix(new vec3(0.07f, 0.03f, 0.014f), new vec3(0.1f, 0.2f, 0.25f), smoothstep(0.35f, 0.7f, claro));
        iris = iris * (1.5f - 0.9f * smoothstep(0.5f, 1f, r)) * smoothstep(0.36f, 0.44f, r);
        float borde = max(smoothstep(0.92f, 1.06f, r), step(n.Z, 0f));
        return mix(iris, new vec3(0.66f, 0.62f, 0.59f), borde);
    }

    [ShaderStage(Stage.Vertex)]
    public PixelMalla Vertex(VerticeMalla vertice)
    {
        vec4 mundo = Datos.World * new vec4(vertice.Position, 1f);
        PixelMalla pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(mundo);
        pixel.Normal = Tres(Datos.World * new vec4(vertice.Normal, 0f));
        pixel.Uv = vertice.Uv;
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
        float vuelta = Ajustes.Girar * 6.2832f;
        vec3 luz = normalize(new vec3(sin(vuelta), 0.6f, cos(vuelta)));

        // 4. Un solo número dice quién es y qué pieza es: 20 por persona, más la clase.
        float numero = pixel.Lados.X + 0.001f;
        float quien = floor(numero / 20f);
        float clase = floor(numero - quien * 20f);
        float persona = quien * Ajustes.Variedad;
        float mayor = step(5.5f, quien);
        float esCabeza = Es(clase, 0f);
        float esOjo = Es(clase, 1f);
        float esPelo = Es(clase, 2f);
        float esPiel = max(esCabeza, Es(clase, 3f));
        float esSuelo = Es(clase, 14f);

        // 5. Al pelo le faltan hebras en los lados y en las puntas, como en el capítulo 40.
        vec2 tira = new vec2(pixel.Uv.X, 1f - pixel.Uv.Y);
        float mechon = pixel.Lados.Y;
        float azar = Manchas(new vec3(tira.X * 22f, mechon * 57f, tira.Y * 1.5f));
        float lado = abs(tira.X - 0.5f) * 2f * step(tira.X, 1.01f);
        float falta = max(smoothstep(0.35f, 1.05f, lado), smoothstep(0.45f, 1.05f, tira.Y));
        if (esPelo > 0.5f && azar < falta - 0.02f)
        {
            discard();
        }

        // 6. El relieve del mapa es solo para las cabezas.
        vec3 fina = LeerNormal(n, P, pixel.Uv);
        vec3 deDosCaras = n * mix(-1f, 1f, step(0f, dot(n, ojo)));
        n = normalize(mix(deDosCaras, fina, esCabeza));
        float aire = mix(pixel.Color.Y, pixel.Color.W, esPelo);

        float melanina = 0.35f + 2.9f * Dado(persona, 0f);
        vec3 piel = TonoDePiel(melanina);
        vec3 rubor = new vec3(piel.X * 0.98f, piel.Y * 0.5f, piel.Z * 0.5f);
        vec3 labio = new vec3(piel.X * 0.8f, piel.Y * 0.38f, piel.Z * 0.44f);
        vec3 cara = mix(piel, rubor, pixel.Color.X * 0.55f);
        cara = mix(cara, labio, pixel.Color.W * 0.75f);
        piel = mix(piel, cara, esCabeza);

        // 7. La tela: cuadros en la falda, y rayas o cuadritos en lo demás, con el color de cada uno.
        vec2 hilos = new vec2(pixel.Uv.X, 1f - pixel.Uv.Y) / 0.0042f;
        vec2 cual = floor(hilos);
        vec3 tela = TonoDeRopa(clase, persona);
        vec3 cuadroX = HiloDeCuadros(cual.X, tela);
        vec3 cuadroY = HiloDeCuadros(cual.Y, tela);
        vec3 cuadros = (cuadroX + cuadroY) * 0.5f;
        float conCuadros = Es(clase, 6f) * step(0.35f, Dado(persona, 9f));
        float conRayas = Es(clase, 8f) * step(0.5f, Dado(persona, 10f)) * step(10.5f, Resto(cual.X, 12f));
        float conPuntos = Es(clase, 9f) * step(0.5f, Resto(floor(cual.X / 8f) + floor(cual.Y / 8f), 2f)) * step(0.5f, Dado(persona, 11f));
        tela = mix(tela, cuadros, conCuadros * Ajustes.Dibujo);
        tela = mix(tela, tela * 1.7f + new vec3(0.04f, 0.04f, 0.04f), conRayas * Ajustes.Dibujo);
        tela = mix(tela, tela * 0.6f, conPuntos * Ajustes.Dibujo);

        vec3 color = mix(tela, piel, esPiel);
        color = mix(color, PintarOjo(n, persona, melanina), esOjo);
        vec3 pelo = TonoDePelo(persona, melanina, mayor, mechon) * (0.75f + 0.6f * azar);
        color = mix(color, pelo, esPelo);
        color = mix(color, Losas(P), esSuelo);

        // 8. La misma luz para todo. La piel deja pasar el rojo a la sombra, y el pelo brilla en una banda.
        float mirada = dot(n, luz);
        float blanda = Saturar((mirada + 0.2f) / 1.2f);
        float roja = Saturar((mirada + 0.38f) / 1.38f);
        float sombra = 0.2f + 0.8f * aire;
        vec3 directa = mix(new vec3(blanda, blanda, blanda), new vec3(roja, blanda, blanda), esPiel) * sombra * 1.2f;
        vec3 cielo = new vec3(0.26f, 0.28f, 0.35f) * ((0.65f + 0.35f * n.Y) * aire * aire);
        vec3 medio = normalize(luz + ojo);
        float frente = Saturar(dot(n, medio));
        vec3 hebra = normalize(Tres(pixel.Color) * 2f - new vec3(1f, 1f, 1.001f));
        float cruce = dot(hebra, medio);
        float banda = pow(sqrt(max(1f - cruce * cruce, 0f)), 45f) * esPelo * aire;
        float duro = max(Es(clase, 12f), Es(clase, 13f));
        float brillo = pow(frente, 40f) * (0.25f * duro + 0.07f * esPiel) + pow(frente, 400f) * 1.6f * esOjo;
        float canto = pow(1f - Saturar(dot(n, ojo)), 3f) * (1f - esOjo) * (1f - esSuelo);
        vec3 salida = color * (directa + cielo) + (color * 1.5f + new vec3(0.06f, 0.06f, 0.06f)) * (banda + canto * 0.5f * sombra * blanda) + new vec3(1f, 0.96f, 0.9f) * (brillo * sombra);
        salida = salida * 1.35f / (salida * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(salida, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**¿Por qué el chaleco y los guantes son iguales?** Hacen la misma pregunta. La gente se viste así: repite un color. Dos piezas que comparten el número parecen elegidas.

**¿Cuánto cuesta?** El grupo entero es un solo shader y una sola textura. En un juego, además, cada pieza se guarda una vez y se dibuja muchas. Lo harás en el capítulo 63.

![La misma gente con otras dos semillas](../../assets/blender/crowd-seeds.jpg)

### Míralo

1. Elige **Gente** y arrastra `crowd.glb`.
2. Baja **Variedad** a `0`. Todos hacen las mismas tiradas. ¿Qué los distingue todavía?
3. Vuelve a `1` y mueve **Semilla**. Cada valor es otro grupo.
4. Baja **Viveza** a `0`. Parece un día gris.
5. Baja **Canas** a `0` y mira a los mayores.
6. Baja **Dibujo** a `0`. Sin cuadros ni rayas, la ropa se parece más.

![Variedad, semilla y viveza](../../assets/blender/es/see-crowd.mp4)

![Las caras de cerca](../../assets/blender/crowd-near.jpg)

## Errores comunes

| Qué ves | Por qué | Cómo se arregla |
| --- | --- | --- |
| **New from Objects** no crea la clave | Las mallas no tienen los mismos vértices | Parte siempre de una copia de la base |
| La cara explota en pinchos | Mismo número de vértices, otro orden | Igual: copia la base y solo muévela |
| El pelo se queda lejos de la cabeza | Lo ataste con la cara cambiada | **Unbind**, valores a `0`, **Bind** |
| Cambias una cara y cambian todas | Copiaste con `Alt + D` | **Object** ▸ **Relations** ▸ **Make Single User** |
| Todos parecen hermanos | Solo cambia la cara | Cambia antes la altura, el pelo y la ropa |
| El grupo parece un arcoíris | La paleta es demasiado libre | Menos colores, y piezas que comparten número |

## Retos

1. Haz una clave que cambie solo las orejas. ¿Cuánto la notas de lejos?
2. Cambia la paleta: una ciudad de pescadores. ¿Qué seis colores llevarían?
3. Añade un dado que decida si los pantalones llevan color. Pista: otra pregunta, otro número.
4. Haz que dos personas vistan igual porque son hermanas, sin cambiar sus caras.
5. Inventa a alguien con una frase y busca sus cuatro valores.

## Archivos

- [faces-start.blend](/assets/blender/files/faces-start.blend): las cinco cabezas.
- [faces-keys.blend](/assets/blender/files/faces-keys.blend): la cabeza con sus claves y el pelo.
- [crowd.blend](/assets/blender/files/crowd.blend): las ocho personas.
- [crowd.glb](/assets/blender/files/crowd.glb): para el visor.

## Explícalo tú

Tienes que hacer un bosque con cien árboles distintos. ¿Qué partes harías? ¿Qué decidirías con un número, y qué no? Explica qué haría que se notara la copia.
