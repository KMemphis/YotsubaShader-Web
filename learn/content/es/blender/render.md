---
title: Luz, cámara y render
summary: Ilumina una escena con el sol de una ventana, el cielo, un farol y una luz de detrás, elige la cámara, saca tu primera imagen final y lleva las mismas luces a un shader.
order: 15
part: Fundamentos
---

**El problema:** tienes un cofre bien modelado y con buenas texturas. Lo pones en una habitación y sigue pareciendo un objeto de prueba. No le falta detalle. Le falta luz.

La luz decide qué se ve primero, qué hora es y qué siente quien mira. En este capítulo enciendes cuatro luces, una por una, y colocas una cámara. Al final escribes esas mismas luces en un shader.

![El render final](../../assets/blender/portrait-render.jpg)

Empieza con [portrait-start.blend](/assets/blender/files/portrait-start.blend). Trae el cofre, el farol del capítulo 3, un suelo y dos paredes. La de la izquierda tiene una ventana. No trae ninguna luz.

## Antes de encender nada

Pregúntate de dónde viene la luz en esa habitación. Si cada luz tiene una razón, la imagen se cree.

| Luz | De dónde viene | Para qué sirve |
| --- | --- | --- |
| Sol | Entra por la ventana | Es la principal. Dibuja la forma |
| Cielo | Llega de todas partes | Deja ver algo en las sombras |
| Farol | Está en la mesa o en el suelo | Da calor y lleva la mirada |
| De detrás | Otra ventana que no se ve | Separa el cofre de la pared |

**¿Por qué no una sola luz muy fuerte?** Porque con una sola luz, lo que no está alumbrado queda negro. Y con luz igual por todos los lados, el objeto queda plano. Hace falta una que mande y otras más débiles.

![Cada luz por separado: sol, cielo, farol y detrás](../../assets/blender/portrait-lights.jpg)

## El sol

1. Pulsa `Z` y `8`, **Rendered**. Ahora la vista enseña las luces de verdad. Está casi todo negro.
2. Añade `light sun`. En la pestaña del objeto, escribe la posición `-3`, `-2`, `2.4` y el giro `52`, `0`, `-60`.
3. Abre la pestaña de la luz. Pon **Strength** en `8`.
4. Marca **Temperature** y escribe `4500`. Es un sol de tarde.
5. Pon **Angle** en `12` y mira la sombra de la ventana. Después ponlo en `1`.

![El sol entra por la ventana](../../assets/blender/clips/c15-sun.mp4)

**¿Qué cambia Angle?** El tamaño del sol visto desde el suelo. Una luz pequeña hace sombras con el borde limpio. Una luz grande hace sombras borrosas. Pasa con todas las luces, y es lo que más cambia una imagen después de la fuerza.

**¿Qué es Temperature?** El color de la luz, medido en kelvin. Cuanto más bajo, más naranja.

| Kelvin | Luz |
| --- | --- |
| 1900 | Una vela |
| 2200 | Un farol |
| 4500 | Sol de tarde |
| 6500 | Mediodía, blanco |
| 10000 | Cielo azul, en la sombra |

El sol no tiene un sitio, solo una dirección. Da igual dónde lo pongas: lo que cuenta es el giro.

## El cielo

1. Abre la pestaña del mundo, la del círculo rojo.
2. En **Color**, escribe `596F95` en **Hex**. Es un azul apagado.
3. Baja **Strength** a `0.3`.

![El color del cielo en las sombras](../../assets/blender/clips/c15-world.mp4)

**¿Por qué azul?** Porque en una habitación, lo que no recibe sol recibe cielo. Sol naranja y sombra azul son colores contrarios, y cada uno hace que el otro se note más.

## El farol

1. Añade `light point` en `-0.52`, `-0.12`, `0.16`. Está justo dentro del cristal.
2. Pon **Temperature** en `2200`, **Power** en `6` y **Radius** en `0.03`.
3. No se ve nada. El cristal es un objeto cerrado y tapa la luz.
4. Haz clic en el cristal. En la pestaña del objeto, abre **Visibility**. En **Ray Visibility**, quita **Shadow**.

![El farol se enciende](../../assets/blender/clips/c15-lantern.mp4)

**¿Por qué el sol tiene 8 y el farol 6, si el sol es mucho más fuerte?** Porque no miden lo mismo. El farol reparte su fuerza en vatios, y pierde la mayor parte al alejarse. El sol da la misma luz en todos los puntos, porque está muy lejos.

## La luz de detrás

1. Añade `light area` en `0.9`, `0.8`, `1.2`, con giro `50`, `0`, `132`.
2. Pon **Power** en `15` y **Size** en `0.5`.

![El borde del cofre](../../assets/blender/clips/c15-rim.mp4)

Mira el lado derecho del cofre y el canto de la tapa. Antes se perdían en la pared. Ahora se ve dónde termina el cofre y dónde empieza el fondo.

Hay una luz más, **Spot**. Es como una linterna: un cono con un borde. Úsala para un teatro o para un faro.

## La cámara

1. Añade `camera` en `0.95`, `-2.1`, `0.75`, con giro `77`, `0`, `27`.
2. Pulsa `0` en el teclado numérico para mirar por ella. Si no lo tienes, busca `view camera` con `F3`.
3. En la pestaña de la cámara, pon **Focal Length** en `24`. Después en `70`.
4. Marca **Depth of Field** y ábrelo. Haz clic en el cuentagotas de **Focus on Object** y después en el cofre.
5. Pon **F-Stop** en `2`.

![La cámara, la lente y el enfoque](../../assets/blender/clips/c15-camera.mp4)

**¿Qué hace Focal Length?** Cuanto más alto, menos trozo de escena entra. Por eso, para ver el cofre igual de grande, con 18 te acercas mucho y con 135 te alejas.

![La misma escena con 18, 50 y 135 milímetros](../../assets/blender/portrait-lens.jpg)

| Lente | Cómo se ve | Cuándo |
| --- | --- | --- |
| 18 a 28 | Lo cercano sale enorme | Habitaciones, lugares grandes |
| 35 a 50 | Natural | Casi todo |
| 70 a 135 | Tranquilo, sin deformar | Objetos y caras |

**¿Qué hace F-Stop?** Un número bajo deja enfocada una franja estrecha. Lo demás sale borroso. Ayuda a mirar el cofre y no la pared. Con un objeto de sesenta centímetros, no bajes de 2: uno más borroso parece una miniatura.

Para mover la cámara sin escribir números, pulsa el candado que aparece a la derecha de la vista. Ahora, cuando giras la vista, mueves la cámara.

**¿Dónde pongo el cofre en la imagen?** No en el centro exacto. Divide la imagen en tres partes. Pon lo importante cerca de una de las líneas. Aquí el cofre está a la derecha, y el farol, a la izquierda, lo equilibra.

## La imagen final

Blender trae dos formas de dibujar:

| | EEVEE | Cycles |
| --- | --- | --- |
| Cómo funciona | Como un juego: calcula atajos | Sigue rayos de luz que rebotan |
| Tiempo de esta imagen | Dos segundos | Dos minutos |
| Luz que rebota en las paredes | Aproximada | Real |

1. En la pestaña de render, cambia **Render Engine** a **Cycles**. La vista se llena de puntos y se va limpiando.
2. En **Render**, pon **Max Samples** en `128`. **Denoise** ya está marcado: quita los puntos que quedan.
3. En la pestaña de salida puedes ver el tamaño: `1920` por `1080`.
4. Pulsa `F12` y espera. La imagen se abre sola.
5. Guárdala con **Image**, **Save As**.

![El render con Cycles](../../assets/blender/clips/c15-render.mp4)

Fíjate en la pared. Con Cycles es más cálida, porque la luz del suelo de madera rebota en ella.

**¿Y para qué quiero una imagen, si hago un juego?** Para tres cosas. Ves tu modelo como lo vería el jugador y encuentras fallos. Enseñas tu trabajo. Y te sirve de meta: el shader tiene que acercarse a esa imagen.

## Con shaders: las mismas cuatro luces

**¿Qué quiero ver?** El cofre en el visor, con la sombra de la ventana encima, sin que exista ninguna ventana.

- **¿Qué es una luz para un shader?** Una dirección, un color y una fuerza. El resultado de cada una se suma.
- **¿En qué se diferencian el sol y el farol?** El sol tiene una dirección fija. La del farol cambia en cada punto, y su fuerza baja con la distancia.
- **¿Cómo hay una sombra sin ventana?** Desde cada punto vas hacia el sol hasta llegar a la pared. Ves en qué lugar chocas. Si es un cristal, entra luz. Si es un listón, no.
- **¿Y el cielo?** No tiene dirección. Alumbra todo, menos los huecos. Para eso sirve la imagen que horneaste.

Usa `chest.glb`, del capítulo 14. Crea `Retrato.cs`:

```csharp title="Retrato.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesRetrato
{
    public float Hora;         // ui: 0..1 default 0.6
    public float Ventana;      // ui: 0..2 default 1
    public float Suavidad;     // ui: 0..1 default 0.15
    public float Cielo;        // ui: 0..2 default 1
    public float Farol;        // ui: 0..2 default 1
    public float Contorno;     // ui: 0..2 default 1
    public float Relieve;      // ui: 0..1 default 1
}

public class Retrato : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesRetrato Ajustes;

    [layout(0, 2)]
    protected sampler2D MapaColor;

    [layout(0, 3)]
    protected sampler2D MapaNormal;

    [layout(0, 4)]
    protected sampler2D MapaAO;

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
        vec3 inclinada = (t * mapa.X - b * mapa.Y) * (signo * Ajustes.Relieve / largo);
        return normalize(inclinada + n * mapa.Z);
    }

    // Lo que una luz aporta a este punto: la parte mate y el reflejo.
    protected static vec3 Alumbrar(vec3 n, vec3 camara, vec3 haciaLuz, vec3 pintura, float laton)
    {
        float mate = max(dot(n, haciaLuz), 0f);
        vec3 medio = normalize(haciaLuz + camara);
        float reflejo = pow(max(dot(n, medio), 0f), mix(18f, 45f, laton)) * mix(0.1f, 0.9f, laton);
        vec3 tono = mix(new vec3(1f, 1f, 1f), pintura * 1.4f, laton);
        return pintura * mate + tono * (reflejo * step(0.001f, mate));
    }

    // 1 donde entra el sol por la ventana y 0 donde hay pared o un listón.
    protected float PorLaVentana(vec3 punto, vec3 haciaSol)
    {
        float camino = (-5f - punto.X) / haciaSol.X;
        vec3 choque = punto + haciaSol * camino;
        vec2 cristal = new vec2(choque.Z - 3f, choque.Y - 4.03f) / new vec2(1f, 1.08f);
        float borde = 0.02f + Ajustes.Suavidad * 0.45f;
        vec2 listones = abs(fract(cristal + new vec2(0.5f, 0.5f)) - new vec2(0.5f, 0.5f));
        float libre = smoothstep(0.07f - borde * 0.5f, 0.07f + borde, min(listones.X, listones.Y));
        float dentro = 1f - smoothstep(2f - borde, 2f + borde, max(abs(cristal.X), abs(cristal.Y)));
        return libre * dentro;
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
        // 1. El cofre, con sus tres imágenes.
        vec3 pintura = Tres(texture(MapaColor, pixel.Uv));
        pintura = pintura * pintura;
        vec3 n = LeerNormal(normalize(pixel.Normal), pixel.Punto, pixel.Uv);
        float abierto = texture(MapaAO, pixel.Uv).X;
        float laton = smoothstep(0.1f, 0.2f, pintura.Y);
        vec3 camara = HaciaLaCamara(pixel.Punto);

        // 2. El sol: una dirección igual para todos los puntos. Con Hora sube y pierde el naranja.
        vec3 haciaSol = normalize(new vec3(-0.682f, mix(0.4f, 0.75f, Ajustes.Hora), 0.394f));
        vec3 colorSol = mix(new vec3(1f, 0.42f, 0.14f), new vec3(1f, 0.86f, 0.66f), Ajustes.Hora);
        float entra = PorLaVentana(pixel.Punto, haciaSol);
        vec3 deSol = Alumbrar(n, camara, haciaSol, pintura, laton) * colorSol * (entra * Ajustes.Ventana * 2.6f);

        // 3. El cielo: llega de todas partes, menos a los huecos.
        float arriba = n.Y * 0.35f + 0.65f;
        vec3 deCielo = pintura * new vec3(0.3f, 0.45f, 0.85f) * (arriba * abierto * Ajustes.Cielo * 0.5f);

        // 4. El farol: sale de un punto y pierde fuerza con la distancia.
        vec3 lejos = new vec3(-1.5f, -0.1f, 1.3f) - pixel.Punto;
        float distancia = length(lejos);
        float llama = 1f + 0.06f * sin(Datos.Time * 9f) + 0.05f * sin(Datos.Time * 23f);
        float fuerza = Ajustes.Farol * llama * 1.5f / (distancia * distancia + 0.1f);
        vec3 deFarol = Alumbrar(n, camara, lejos / distancia, pintura, laton) * new vec3(1f, 0.45f, 0.13f) * fuerza;

        // 5. La luz de detrás: dibuja el borde de arriba.
        vec3 haciaDetras = normalize(new vec3(3f, 3.37f, -2.67f) - pixel.Punto);
        vec3 deDetras = Alumbrar(n, camara, haciaDetras, pintura, laton) * (Ajustes.Contorno * 0.6f);

        // 6. Las luces se suman. Después se baja lo que pasa de 1, sin cortarlo.
        vec3 suma = (deSol + deFarol + deDetras) * mix(0.5f, 1f, abierto) + deCielo;
        vec3 color = suma / (suma + new vec3(0.75f, 0.75f, 0.75f)) * 1.5f;
        return new vec4(pow(color, new vec3(0.5f, 0.5f, 0.5f)), 1f);
    }
}
```

Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| `Alumbrar` | La cuenta de siempre: lo que mira a la luz brilla más, y el latón refleja con su color |
| `PorLaVentana` | `camino` es cuánto hay que andar hasta la pared. `choque` es el punto donde llegas |
| 2 | Con `Hora`, el sol sube y cambia de naranja a casi blanco |
| 3 | Lo que mira hacia arriba recibe un poco más de cielo |
| 4 | Divide entre la distancia al cuadrado: al doble de lejos, cuatro veces menos luz |
| 5 | Viene de detrás, así que solo toca la tapa y los lados |
| 6 | `suma / (suma + 0.75)` nunca se corta: los brillos fuertes se acercan al blanco sin aplastarse |

**¿De dónde salen `-5`, `3` y `4.03`?** Son el sitio de la ventana, con la misma cuenta del capítulo 14. Está 1.5 metros a la izquierda, y `1.5 × 3.33` es 5. Blender pone la altura en Z y el visor en Y. Por eso, el `-0.9` de Blender en Y pasa a ser `3` en Z, con el signo cambiado.

**¿Y el farol?** Lo puse un poco más adelante que en Blender. En su sitio real solo roza el frente del cofre, y en el visor no hay suelo ni pared que lo enseñen. Puedes mentir un poco si la imagen mejora.

### Míralo

1. Elige **Retrato** y arrastra `chest.glb`.
2. Pon a 0 `Ventana`, `Cielo`, `Farol` y `Contorno`. Todo queda negro.
3. Súbelos uno a uno, en ese orden. Mira qué aporta cada uno.
4. Mueve `Hora`. La sombra de la ventana recorre el cofre.
5. Sube `Suavidad`. Es el **Angle** de Blender.
6. Baja `Hora` a 0 y deja solo el farol y un poco de cielo. Ya es de noche.

![Las cuatro luces en el Shader Viewer](../../assets/blender/es/see-portrait.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| Muevo el sol y nada cambia | Solo cuenta su giro | Cambia **Rotation** |
| La luz de dentro no sale | El cristal la tapa | Quita **Shadow** en **Ray Visibility** |
| Todo se ve plano | Las luces tienen la misma fuerza | Baja todas menos una |
| Sale todo borroso | El enfoque está en 10 metros | Elige el objeto en **Focus on Object** |
| El render sale vacío | No hay cámara, o mira a otro lado | `0` del teclado numérico para comprobarlo |
| Quedan puntos de colores | Pocas muestras | Sube **Max Samples** |

## Retos

1. Haz la misma escena de noche: luna azul en la ventana y el farol más fuerte.
2. Busca otro encuadre, desde muy abajo. Mira cómo el cofre parece más grande.
3. En el shader, cambia la ventana por una redonda. Usa `length(cristal)` en vez de los listones.
4. Haz que `Hora` cambie sola con el tiempo.

## Archivos

- [portrait-start.blend](/assets/blender/files/portrait-start.blend): la habitación sin luces.
- [portrait.blend](/assets/blender/files/portrait.blend): las cuatro luces y la cámara.
- [chest.glb](/assets/blender/files/chest.glb): el cofre para el visor.

## Explícalo tú

Un amigo quiere que una joya dé miedo. La alumbra de frente, con una luz blanca y enorme. La joya se ve perfecta, pero no da miedo. Explica qué tres cosas cambiarías de esa luz y qué haría cada cambio.
