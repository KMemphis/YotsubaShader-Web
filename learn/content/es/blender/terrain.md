---
title: Terreno
summary: Haz un valle de 120 metros con montañas, un río y un camino. Aprende a decidir su forma antes de modelar, y a que el shader ponga la roca, la hierba y la nieve donde toca.
order: 25
part: Entornos
---

**El problema:** añades una cuadrícula, le pones ruido y salen montañas en un clic. Pero caminas por ellas y todo es igual: subir, bajar, subir. ¿Por qué un valle de verdad te lleva a algún sitio y el tuyo no?

Porque el ruido no sabe a dónde quieres que vaya el jugador. Tú sí. Hoy haces el valle que usarás hasta el capítulo 33: primero la forma grande a mano, y el ruido solo para el detalle.

![El valle terminado](../../assets/blender/terrain-valley.jpg)

## Decide antes de modelar

Responde a estas preguntas con un lápiz:

| Pregunta | En nuestro valle |
| --- | --- |
| ¿Por dónde entra el jugador? | Por el sur, por un camino |
| ¿Qué ve primero? | Una cascada al fondo, a 90 metros |
| ¿Dónde se para a mirar? | En una loma de 5 metros, al final del camino |
| ¿Qué le impide salirse? | Montañas a los lados |
| ¿Qué separa el valle en zonas? | Un río que lo cruza de norte a sur |

**¿Por qué el camino no va recto a la cascada?** Porque llegarías en un minuto. El camino gira y la loma tapa el estanque. Ves la cascada, dejas de verla y vuelves a verla desde más cerca. Eso es lo que da ganas de seguir.

**¿Y por qué un río?** El agua siempre va a lo más bajo. Si dibujas primero el río, ya sabes dónde está lo bajo. Todo lo demás sube desde ahí.

![El valle desde arriba y desde los ojos del jugador](../../assets/blender/terrain-plan.jpg)

Mira siempre las dos vistas. Desde arriba se decide. Desde los ojos del jugador se comprueba.

## La cuadrícula

1. Añade un `mesh grid`. En su panel, pon `60`, `60` y **Size** `120`. Llámalo `Valley`.
2. Entra con `Tab` y pulsa `1`. Elige un punto cerca del borde izquierdo.
3. Pulsa `O`. Se activa **Proportional Editing** (edición proporcional).
4. Pulsa `G`, `Z` y escribe `22`. Antes de aceptar, mueve la rueda del ratón hasta que la montaña sea ancha. Pulsa `Enter`.
5. Haz tres más: otra a la izquierda y dos a la derecha.
6. Sal con `Tab` y aplica `shade smooth`.

![Un punto sube y los vecinos lo siguen](../../assets/blender/clips/c25-grid.mp4)

**¿Qué hace la edición proporcional?** Mueves un punto y los de alrededor lo siguen: mucho los cercanos, poco los lejanos. El círculo muestra hasta dónde llega. La rueda lo cambia.

**¿Por qué 60 divisiones?** 120 metros entre 60 son cuadros de 2 metros. Un paso humano mide 0.7. Con cuadros de 2 metros, el suelo se siente suave. Con cuadros de 10, caminarías sobre placas. El archivo final usa 1 metro.

| Lado del cuadro | Triángulos en 120 m | Para qué |
| --- | --- | --- |
| 10 m | 288 | Montañas lejanas |
| 2 m | 7 200 | Probar la forma |
| 1 m | 28 800 | El suelo que pisas |
| 0.25 m | 460 800 | Demasiado: usa piedras y hierba encima |

## El cauce del río

1. Entra con `Tab`. Elige un punto en el borde de abajo.
2. Con `Ctrl`, haz clic más arriba. Blender elige el camino más corto entre los dos puntos. Sigue así, haciendo curvas, hasta el otro borde.
3. Pulsa `G`, `Z`, `-3`. Con la rueda, haz el círculo pequeño, de unos 9 metros. Pulsa `Enter`.
4. Pulsa tres veces `Ctrl` y el `+` del teclado numérico.
5. Con `F3`, escribe `smooth vertices`. Repítelo tres veces.

![El cauce baja y después se suaviza](../../assets/blender/clips/c25-bed.mp4)

**¿Por qué hace curvas?** El agua choca con un lado, lo gasta y rebota hacia el otro. Un río recto es un canal: lo ha hecho alguien.

**¿Por qué suavizar?** La cuadrícula solo tiene líneas rectas, así que una curva sale en escalones. `Smooth vertices` acerca cada punto a la media de sus vecinos.

Para el estanque, elige un grupo de puntos a mitad del río y baja otro poco. Para la cascada, sube todo lo que está al norte: 9 metros de golpe donde cae el agua, y poco a poco a los lados.

## El ruido, al final

1. Con el valle elegido, añade un **Displace** y pulsa **New**.
2. Ve a la pestaña **Texture**. En **Type**, elige **Clouds**.
3. Pon **Size** en `14` y **Depth** en `4`.
4. Vuelve a los modificadores y pon **Strength** en `7`.

![El ruido rompe las formas lisas](../../assets/blender/clips/c25-noise.mp4)

**¿Qué hace Displace?** Mueve cada punto según el gris de una textura. Lo claro sube y lo oscuro baja.

**¿Por qué el ruido va al final?** Porque solo añade. Si empiezas con ruido, luego tienes que pelearte con él para hacer un camino.

**¿Por qué no por igual en todas partes?** En las montañas quieres mucho, y en el prado casi nada. En **Vertex Group** puedes decir dónde actúa: pinta las montañas en **Weight Paint** y elige ese grupo.

Cuando la forma te guste, aplica el modificador y retoca a mano: aplana la loma y el camino.

## Con shaders: que el terreno se pinte solo

Pintar 120 metros a mano es lento, y si cambias una montaña tienes que repetirlo. Mejor: escribe **reglas**.

**¿Dónde hay hierba en una montaña de verdad?** Donde se puede quedar la tierra, es decir, en lo llano. En lo empinado la tierra cae y se ve la roca. Y la nieve se queda en lo alto, pero tampoco en las paredes.

Son dos preguntas, y el shader ya tiene las respuestas: **cuánto se inclina** y **a qué altura está**.

| Inclinación | Altura | Material |
| --- | --- | --- |
| Poca | Baja | Hierba |
| Mucha | Cualquiera | Roca |
| Poca | Alta | Nieve |

![Tres ajustes: más roca, curvas de nivel y más nieve](../../assets/blender/terrain-rules.jpg)

**¿Qué no puede saber?** Dónde has decidido que pase el camino. Eso se pinta. Prepara `Mask`:

1. Pinta todo de `00FF00`. Suma rojo en el camino y azul en la orilla y en el cauce.
2. Haz el **Bake** del capítulo 23, con **Distance** en `9` metros. En el color, conecta los tres canales como allí.
3. Exporta como `valley.glb`.

Crea `Terreno.cs`:

```csharp title="Terreno.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesTerreno
{
    public float Pendiente;     // ui: 0..1 default 0.5
    public float LineaNieve;    // ui: 0..40 default 21
    public float Curvas;        // ui: 0..1 default 0
    public float Nubes;         // ui: 0..1 default 0.6
    public float Bruma;         // ui: 0..1 default 0.4
    public float Tarde;         // ui: 0..1 default 0.35
    public vec4 ColorHierba;    // ui: color default 0.2,0.36,0.08
}

public class Terreno : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesTerreno Ajustes;

    // Un metro en el visor: 2 / 120.
    protected const float Metro = 0.016667f;

    protected static float Azar(vec3 p)
    {
        return fract(sin(dot(p, new vec3(127.1f, 311.7f, 74.7f))) * 43758.5453f);
    }

    // Manchas suaves en el espacio.
    protected static float Manchas(vec3 p)
    {
        vec3 i = floor(p);
        vec3 f = fract(p);
        float x = f.X * f.X * (3f - 2f * f.X);
        float y = f.Y * f.Y * (3f - 2f * f.Y);
        float z = f.Z * f.Z * (3f - 2f * f.Z);
        float a = mix(Azar(i), Azar(i + new vec3(1f, 0f, 0f)), x);
        float b = mix(Azar(i + new vec3(0f, 1f, 0f)), Azar(i + new vec3(1f, 1f, 0f)), x);
        float c = mix(Azar(i + new vec3(0f, 0f, 1f)), Azar(i + new vec3(1f, 0f, 1f)), x);
        float d = mix(Azar(i + new vec3(0f, 1f, 1f)), Azar(i + new vec3(1f, 1f, 1f)), x);
        return mix(mix(a, b, y), mix(c, d, y), z);
    }

    // Tres tamaños de manchas juntos: grandes, medianas y pequeñas.
    protected static float Capas(vec3 p)
    {
        return Manchas(p) * 0.5f + Manchas(p * 2.3f) * 0.3f + Manchas(p * 5.1f) * 0.2f;
    }

    // La roca: capas casi horizontales, grietas de arriba abajo y grano.
    protected static float AlturaRoca(vec3 q)
    {
        float capa = q.Z * 0.3f + Capas(q * 0.11f) * 3.2f;
        float borde = abs(fract(capa) - 0.5f) * 2f;
        float grieta = Capas(new vec3(q.X * 0.8f, q.Y * 0.8f, q.Z * 0.22f));
        return smoothstep(0.1f, 0.6f, borde) * 0.28f + grieta * 0.75f + Capas(q * 1.1f) * 0.35f;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // 1. El punto en metros, con el agua en la altura 0.
        vec3 P = pixel.Punto;
        vec3 q = new vec3(P.X, -P.Z, P.Y) / Metro + new vec3(0f, 0f, 15.913f);
        vec3 n = normalize(new vec3(pixel.Normal.X, -pixel.Normal.Z, pixel.Normal.Y));
        float camino = pixel.Color.X;
        float aire = pixel.Color.Y;
        float orilla = pixel.Color.Z;
        float grano = Manchas(q * 2.2f);
        float ruido = Capas(q * 0.35f);

        // 2. La pregunta principal: ¿cuánto se inclina el suelo? 0 es llano y 1 es una pared.
        float inclinado = 1f - n.Z;
        float limite = mix(0.06f, 0.55f, Ajustes.Pendiente);
        float roca = smoothstep(limite - 0.05f, limite + 0.05f, inclinado + (ruido - 0.5f) * 0.22f);

        // 3. La hierba: tres tamaños de manchas, para que no se repita.
        vec3 hierba = Tres(Ajustes.ColorHierba);
        float prado = Capas(q * 0.06f);
        vec3 seca = hierba * new vec3(1.75f, 1.2f, 0.8f);
        vec3 color = mix(hierba * 0.7f, seca, smoothstep(0.35f, 0.7f, prado));
        color = color * (0.62f + 0.45f * ruido + 0.3f * grano);

        // 4. La roca, con su propio relieve. Compara la altura en tres sitios vecinos.
        float alto = AlturaRoca(q);
        float pasoX = AlturaRoca(q + new vec3(0.25f, 0f, 0f)) - alto;
        float pasoY = AlturaRoca(q + new vec3(0f, 0.25f, 0f)) - alto;
        float pasoZ = AlturaRoca(q + new vec3(0f, 0f, 0.25f)) - alto;
        vec3 piedra = mix(new vec3(0.2f, 0.19f, 0.2f), new vec3(0.46f, 0.42f, 0.37f), smoothstep(0.4f, 1f, alto));
        color = mix(color, piedra, roca);
        vec3 m = normalize(n - new vec3(pasoX, pasoY, pasoZ) * (roca * 1.9f));

        // 5. El camino y la orilla, que has pintado. El borde se rompe con el grano.
        float pisado = smoothstep(0.35f, 0.65f, camino + (grano - 0.5f) * 0.5f);
        vec3 tierra = new vec3(0.33f, 0.24f, 0.15f) * (0.7f + 0.5f * grano);
        color = mix(color, tierra, pisado * (1f - roca));
        float mojado = smoothstep(0.3f, 0.6f, orilla + (ruido - 0.5f) * 0.3f);
        vec3 arena = mix(new vec3(0.42f, 0.36f, 0.25f), new vec3(0.17f, 0.15f, 0.12f), smoothstep(0.6f, 1f, orilla)) * (0.75f + 0.4f * grano);
        color = mix(color, arena, mojado * (1f - roca * 0.7f));

        // 6. La nieve: arriba, y solo donde se puede quedar.
        float cota = smoothstep(-2.5f, 2.5f, q.Z - Ajustes.LineaNieve + (ruido - 0.5f) * 9f);
        float seQueda = smoothstep(0.42f, 0.66f, m.Z);
        float nieve = cota * seQueda;
        color = mix(color, new vec3(0.68f, 0.72f, 0.79f), nieve);
        m = normalize(mix(m, n, nieve * 0.7f));

        // 7. El corte del terreno: capas de tierra, como en una maqueta.
        float corte = step(59.97f, max(abs(q.X), abs(q.Y))) * step(n.Z, 0.35f);
        float estrato = fract(q.Z * 0.22f + Capas(q * 0.05f) * 1.5f);
        vec3 deCorte = mix(new vec3(0.17f, 0.11f, 0.07f), new vec3(0.3f, 0.21f, 0.14f), smoothstep(0.1f, 0.5f, estrato) * (1f - smoothstep(0.8f, 0.95f, estrato)));
        color = mix(color, deCorte * (0.8f + 0.3f * ruido), corte);
        m = normalize(mix(m, n, corte));

        // 8. La luz. Las nubes son sombras que se mueven por el suelo.
        vec3 sol = HaciaLaLuz();
        vec3 luz = new vec3(sol.X, -sol.Z, sol.Y);
        luz = normalize(new vec3(luz.X, luz.Y, luz.Z * mix(1f, 0.35f, Ajustes.Tarde)));
        vec3 deSol = mix(new vec3(1.5f, 1.42f, 1.25f), new vec3(1.9f, 1.05f, 0.5f), Ajustes.Tarde);
        vec3 deCielo = mix(new vec3(0.36f, 0.47f, 0.62f), new vec3(0.3f, 0.3f, 0.48f), Ajustes.Tarde);
        float viento = Datos.Time * 1.6f;
        float nube = Capas(new vec3(q.X + viento, q.Y + viento * 0.4f, 3f) * 0.028f);
        float sombra = 1f - Ajustes.Nubes * 0.75f * smoothstep(0.45f, 0.62f, nube);
        float directa = max(dot(m, luz), 0f) * sombra * (0.3f + 0.7f * aire);
        vec3 salida = color * (deSol * directa + deCielo * (aire * (0.55f + 0.35f * m.Z)));

        // 9. Las curvas de nivel: una línea cada dos metros.
        float curva = abs(fract(q.Z * 0.5f) - 0.5f);
        float linea = smoothstep(0.5f - 0.09f * sqrt(Saturar(inclinado * 4f) + 0.02f), 0.5f, curva) * (1f - corte);
        salida = mix(salida, new vec3(1f, 0.75f, 0.3f), linea * Ajustes.Curvas);

        // 10. El aire: lo lejano se acerca al color del cielo, y más en lo bajo.
        vec3 ojo = Tres(Datos.CameraPosition);
        float lejos = length(ojo - P) / Metro;
        float velo = 1f - exp(-Ajustes.Bruma * Ajustes.Bruma * lejos * 0.012f * (0.5f + exp(-max(q.Z, 0f) * 0.09f)));
        vec3 deAire = mix(new vec3(0.55f, 0.67f, 0.8f), new vec3(0.78f, 0.55f, 0.42f), Ajustes.Tarde);
        salida = mix(salida, deAire, velo);
        return new vec4(pow(salida, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| 2 | `n.Z` vale 1 en lo llano y 0 en una pared. `1 - n.Z` es la inclinación |
| 3 | Hierba con manchas de tres tamaños, para que no se vea repetida |
| 4 | Roca con relieve: compara su altura con la de tres puntos vecinos |
| 5 | Lo que pintaste, con el borde roto por el grano |
| 6 | La nieve necesita dos cosas: altura y suelo llano |
| 8 | Sombras de nubes que avanzan con `Time` |
| 9 | Una línea cada dos metros |
| 10 | El aire tapa lo lejano, y más en lo bajo |

**¿Por qué sumas ruido antes de comparar?** Sin él, la frontera entre hierba y roca sería una línea lisa. Al sumarlo **antes** del `smoothstep`, la línea se rompe, pero cada material sigue siendo nítido. Si mezclaras los colores al 50 %, tendrías una franja de barro.

**¿Para qué sirven las curvas de nivel?** Para ti, no para el jugador. Líneas juntas son una pared. Líneas separadas son un prado. De un vistazo ves si tu camino sube demasiado.

**¿Por qué el shader no usa la UV?** En una pared, la UV se estira, porque la cuadrícula se ha alargado. Aquí todo sale de la posición en metros. Una pared y un prado tienen el mismo grano.

### Míralo

1. Elige **Terreno** y arrastra `valley.glb`.
2. Mueve `Pendiente`. La roca avanza sobre la hierba.
3. Baja `LineaNieve` de 40 a 0. El invierno baja al valle.
4. Sube `Curvas` a 1. Busca la pared más empinada.
5. Mueve `Nubes`, `Bruma` y `Tarde`.
6. Cambia `ColorHierba` a un ocre. Ya es otoño.

![Las reglas pintan el valle](../../assets/blender/es/see-terrain.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| Al mover un punto se mueve todo | El círculo es enorme | Usa la rueda para hacerlo pequeño |
| Más tarde, al mover otra cosa, los vecinos también se mueven | **Proportional Editing** sigue activo | Pulsa `O` otra vez |
| Las montañas parecen dunas | No hay zonas empinadas | Sube más con un círculo más pequeño |
| El ruido son pinchos | **Size** es menor que los cuadros | **Size** mayor que 2 cuadros |
| El terreno se ve facetado | Le falta `shade smooth` | Aplícalo |
| Todo sale de roca | `n` no es la dirección de Blender | Comprueba que usas `n.Z` y no `n.Y` |

## Retos

1. Dibuja otro valle con las mismas cinco preguntas: una isla, un cañón o un cráter.
2. Añade una regla: arena por debajo de 1 metro de altura.
3. Haz que la nieve se quede más en el lado que no mira al sol. Pista: el producto de `m` y `luz`.
4. Anima `LineaNieve` con `Time` para ver pasar el año.

## Archivos

- [valley.blend](/assets/blender/files/valley.blend): el valle a 1 metro por cuadro.
- [valley.glb](/assets/blender/files/valley.glb): para el visor.

## Explícalo tú

Un amigo ha hecho un mapa enorme con ruido y dice que nadie termina de explorarlo. ¿Qué cinco preguntas le harías antes de tocar nada?
