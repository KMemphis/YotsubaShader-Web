---
title: Una calle con vida, y la lluvia
summary: Haz el suelo, el bordillo, una farola, un carro y unos barriles, colócalos con el imán y moja la calle con un shader de lluvia.
order: 20
part: Entornos
---

**El problema:** ya tienes casas de verdad, pero la calle es un rectángulo gris. Las fachadas salen del suelo como si alguien las hubiera clavado. Y no hay nada que cuente que aquí vive gente.

Una calle tiene tres capas: **el suelo**, lo que está **fijo**, como una farola, y lo que **alguien ha dejado**, como un barril. Se hacen en ese orden.

![La calle bajo la lluvia](../../assets/blender/streets-rain.jpg)

## Antes de modelar

**¿Adónde va el agua?** Parece una pregunta rara, pero decide la forma de toda calle antigua. El suelo baja hacia un canal y la acera está más alta, para que no entre agua en las casas. Si haces esa forma, el suelo ya no es plano, y la lluvia tendrá dónde juntarse.

**¿Por dónde pasa un carro?** Necesita 2 metros y medio libres. Todo lo demás se pega a la pared.

**¿Quién ha dejado cada cosa?** Alguien descarga un carro delante de una tienda. De ahí salen los barriles, las cajas y el cartel. El banco es de un vecino.

| Medida | Valor |
| --- | --- |
| Alto de la acera | 0.16 |
| Fondo del canal | 0.1 |
| Un adoquín | 0.24 por 0.16 |
| Una farola | 3.2 de alto |
| Una rueda de carro | 0.96 de ancho |

## El suelo

1. En un archivo nuevo, pulsa `Shift + A` y escribe `mesh plane`. Baja al segundo resultado y pulsa `Enter`.
2. Dale `13.2`, `4.1` y ponlo en `0`, `-3.15`, `0`. Llámalo `Road` y aplica todo.
3. Entra con `Tab`. Pon el ratón en el borde corto y pulsa `Ctrl + R`, clic y `Esc`. Es un corte a lo largo.
4. Pulsa `G`, `Y`, `-0.7` y `Enter`.
5. Pulsa `Ctrl + B`, `0.2` y `Enter`. El corte se abre en dos.
6. Pulsa `G`, `Z`, `-0.1` y `Enter`. Sal con `Tab`.

![Un corte que se abre y baja](../../assets/blender/clips/c20-road.mp4)

Son diez centímetros. De pie casi no los ves, pero la luz cambia en cada cara y el suelo deja de ser una mancha de un solo color.

**¿Y los adoquines?** Hay más de mil. Con 9 caras cada uno, el suelo tendría más triángulos que las dos casas juntas, y los miras desde arriba. Los dibuja el shader. Modela solo lo que cambia la silueta: el borde de la acera, sí; la piedra del centro, no.

## El bordillo: copias que siguen una curva

La acera se ensancha delante de la tienda. El bordillo tiene que seguir esa forma, con piedras separadas.

1. Dibuja una `curve bezier`, como en el capítulo de curvas. Va de `-6.6`, `-1` a `6.6`, `-1.7`, y baja en el centro. Llámala `CurbLine`.
2. Añade un cubo de `0.645`, `0.3`, `0.2` en `0`, `0`, `0`. Llámalo `Curb` y aplica todo.
3. Añade un **Bevel** con **Amount** `0.02`.
4. Añade un **Array** y cambia **Shape** a **Curve**.
5. En **Curve Object**, elige `CurbLine`.
6. Cambia **Count Method** a **Distance** y escribe `0.66`.

![Las piedras siguen la línea](../../assets/blender/clips/c20-curb.mp4)

**¿Por qué Distance?** Con **Count** dices cuántas quieres, y se reparten: si alargas la curva, se separan. Con **Distance** dices cada cuánto va una. Alargas la curva y salen más piedras.

**¿Por qué la piedra está tumbada?** Al seguir una curva, el ancho de la pieza va a lo largo y su Y queda hacia arriba. Por eso el `0.3`, que es el alto, va en Y.

**¿Por qué cada piedra es un poco más corta que la distancia?** `0.645` frente a `0.66` deja una rendija de centímetro y medio. Esa línea oscura es lo que se ve de lejos.

Haz la acera con un plano que llegue hasta el bordillo, a `0.16` de alto.

## Una rueda: copias en círculo

1. Añade un `mesh cylinder` de `0.96`, `0.96`, `0.08` en `0`, `0`, `0.48`, con giro `90`, `0`, `0`. Llámalo `Rim` y aplica la escala.
2. Entra con `Tab`, pulsa `3` y elige las dos caras grandes, con `Shift`. Pulsa `I`, `0.07` y `Enter`. Después `F3` y `bridge edge loops`. Es el mismo marco de la ventana, pero redondo.
3. Sal con `Tab`. Añade un radio: un cubo de `0.38`, `0.035`, `0.045` en `0.23`, `0`, `0`. Llámalo `Spokes` y aplica todo.
4. Pulsa `G`, `Z`, `0.48` y `Enter`.
5. Ponle un **Array** con **Shape** en **Circle**, **Central Axis** en **Y** y **Count** en `8`.
6. Añade el centro: un cilindro de `0.16`, `0.16`, `0.18` en `0`, `0`, `0.48`, girado igual.

![Ocho radios salen de uno](../../assets/blender/clips/c20-wheel.mp4)

**¿Por qué aplicas el radio antes de subirlo?** Las copias giran alrededor del punto de origen. Al aplicar todo, el origen va a `0`, `0`, `0`, que es una punta del radio. Después subes las dos cosas juntas hasta el centro de la rueda.

Con dos ruedas, un eje y unas tablas ya tienes el carro. Apóyalo sobre las patas de delante, un poco girado: alguien lo ha soltado ahí hace un momento.

## Un barril

1. Añade un cilindro de `0.48`, `0.48`, `0.84` en `0`, `0`, `0.42`. Llámalo `Barrel` y aplica todo.
2. Entra con `Tab`, pon el ratón en un lado y pulsa `Ctrl + R`, `3`, clic y `Esc`.
3. Pulsa `S`, `Shift + Z`, `1.22` y `Enter`. Los tres cortes se ensanchan.
4. Pulsa `2` y haz `Alt + clic` en el corte del centro. Pulsa `S`, `Shift + Z`, `1.07` y `Enter`.
5. Sal con `Tab`. Añade un aro: un cilindro de `0.565`, `0.565`, `0.06` en `0`, `0`, `0.18`. Llámalo `Hoop`. Cópialo con `Alt + D`, `Z`, `0.48` y `Enter`.

![Tres cortes y dos aros](../../assets/blender/clips/c20-barrel.mp4)

**¿Qué hace `Shift + Z`?** Bloquea el eje Z: la escala va en X y en Y a la vez. El barril se ensancha sin crecer.

**¿Basta con tres cortes?** Sí. La panza del barril se nota por su borde. Con más cortes sería más redonda, pero a dos metros no se distingue.

## La farola y lo demás

| Qué | Cómo |
| --- | --- |
| Farola | Un pie de 8 lados con una base más ancha. Encima, el farol de tu segundo modelo, más grande |
| Cajas | Un cubo con un listón en cada esquina. Tres tamaños |
| Banco | Tres tablas de `1.5` y dos patas |
| Cartel | Una barra que sale de la pared y una tabla que cuelga |

Une cada objeto con `Ctrl + J` y deja su origen en el suelo, debajo del centro. Lo necesitas para el paso siguiente.

## Coloca con el imán

La calle sube y baja. Colocar cada cosa a mano, con números, es lento. El **imán** la apoya por ti.

1. Arriba, al lado del icono del imán, abre la flecha. En **Snap Base** elige **Center**, y en **Snap Target**, **Face**.
2. Pulsa `Shift + Tab`. El imán se enciende.
3. Elige el barril, pulsa `Alt + D` y mueve el ratón hasta la acera. Haz clic.
4. Repite para el segundo.
5. Pulsa `R`, `Z`, `40` y `Enter`. Después `S`, `0.9` y `Enter`.
6. Pulsa `Shift + Tab` para apagarlo.

![El barril sube a la acera solo](../../assets/blender/clips/c20-place.mp4)

**¿Por qué Center?** Dice qué punto del objeto se pega. Con **Center** es el punto de origen, que está en la base. Con **Closest** se pegaría el punto más cercano al ratón, y el barril podría quedar hundido.

**¿Por qué giras y encoges la copia?** Dos barriles idénticos se notan. Un giro cambia la luz que recibe, y un 10 por ciento menos basta para que parezcan dos.

### Cómo agrupar

- **Haz grupos de tres:** algo grande, algo mediano y algo pequeño. Dos barriles y una caja funcionan. Seis barriles en fila parecen un almacén.
- **Pega las cosas a algo:** a una pared, a una esquina o entre ellas. Un barril en medio de la calle es un error, o una pista.
- **Deja vacíos.** El trozo de acera sin nada hace que el grupo se vea.

![La calle de día, sin shader](../../assets/blender/streets-day.jpg)

## Con shaders: que llueva

**¿Qué cambia cuando llueve?** Si miras una calle mojada, pasan cuatro cosas. Haz una lista y ya tienes el shader:

- **Todo se oscurece.** El agua rellena los poros y la superficie devuelve menos luz.
- **Empieza a reflejar**, sobre todo lo que miras de lado.
- **El agua se junta** en lo más bajo: primero en las juntas, después en el canal.
- **Las gotas** se ven caer, y dejan ondas en los charcos.

**¿Cómo sabe el shader dónde está lo más bajo?** Por la altura del punto. Aquí se nota que la calle no sea plana: el canal que has modelado se llena el primero. Un charco es todo lo que queda por debajo de un nivel.

**¿Qué se refleja en un charco?** El rayo que va del ojo al agua rebota. Lo sigues hasta la pared de las casas y preguntas: ¿aquí hay ventana? ¿Está encendida? Como las casas siguen la regla del kit, la respuesta sale de una cuenta. No hace falta dibujar la calle dos veces.

**¿Y las gotas que caen?** Son tres planos grandes, de pie, a distintas distancias. En cada uno solo quedan unas rayas finas que bajan. Lo demás se quita con `discard`, como en la llama.

Prepara el modelo:

1. Trae `HouseA` y `HouseB` con `append`, desde `modular.blend`. Ponlas en X `-3.3` y `3.3`, con Y en `2.5`.
2. Añade tres planos de pie de `13.2` por `7.5`, en Y `-5`, `-3.9` y `-2.6`. Con su UV entero.
3. Pinta: el suelo y la acera de `00FFFF`, los planos de lluvia de `FFFFFF` y el resto con los colores de las casas. El hierro de la farola usa el de la madera.
4. Exporta como `street-rain.glb`.

Crea `Lluvia.cs`:

```csharp title="Lluvia.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace ShadersBlender;

public struct AjustesLluvia
{
    public float Lluvia;     // ui: 0..1 default 0.7
    public float Mojado;     // ui: 0..1 default 0.85
    public float Charcos;    // ui: 0..1 default 0.55
    public float Noche;      // ui: 0..1 default 0.75
    public float Ondas;      // ui: 0..1 default 0.6
    public vec4 Farola;      // ui: color default 1,0.68,0.34
}

public class Lluvia : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesLluvia Ajustes;

    // Un metro en el visor: 2 / 13.32.
    protected const float Metro = 0.1502f;

    protected static float Azar(vec2 p)
    {
        return fract(sin(dot(p, new vec2(12.9898f, 78.233f))) * 43758.5453f);
    }

    protected static float Manchas(vec2 p)
    {
        vec2 c = floor(p);
        vec2 f = fract(p);
        float x = f.X * f.X * (3f - 2f * f.X);
        float y = f.Y * f.Y * (3f - 2f * f.Y);
        float a = mix(Azar(c), Azar(c + new vec2(1f, 0f)), x);
        float b = mix(Azar(c + new vec2(0f, 1f)), Azar(c + new vec2(1f, 1f)), x);
        return mix(a, b, y);
    }

    // Los ejes de Blender: X a la derecha, Y al fondo, Z arriba.
    protected static vec3 Ejes(vec3 p)
    {
        return new vec3(p.X, -p.Z, p.Y);
    }

    // Altura de un adoquín: 1 en el centro y 0 en la junta.
    protected static float Adoquin(vec2 p)
    {
        vec2 q = new vec2(p.X / 0.24f, p.Y / 0.16f);
        q.X += fract(floor(q.Y) * 0.5f) + Azar(new vec2(floor(q.Y), 5f)) * 0.3f;
        vec2 d = abs(fract(q) - new vec2(0.5f, 0.5f)) * 2f;
        float lado = max(d.X * d.X * d.X, d.Y * d.Y);
        return Saturar(1.15f - lado * 1.15f) * (0.75f + 0.25f * Azar(floor(q)));
    }

    // Las ondas de las gotas: una en cada casilla, a su propio ritmo. Devuelve cuánto inclina el agua.
    protected static vec2 Onda(vec2 p, float tiempo)
    {
        vec2 casilla = floor(p);
        float suerte = Azar(casilla);
        float turno = tiempo * 1.4f + suerte * 7f;
        vec2 centro = new vec2(0.3f + 0.4f * Azar(casilla + new vec2(floor(turno), 2f)), 0.3f + 0.4f * Azar(casilla + new vec2(4f, floor(turno))));
        vec2 v = fract(p) - centro;
        float r = length(v) + 0.0001f;
        float edad = fract(turno);
        float anillo = sin((r - edad * 0.5f) * 40f) * smoothstep(0.1f, 0f, abs(r - edad * 0.5f)) * (1f - edad);
        return v * (anillo / r);
    }

    // La fachada, resumida: sirve para saber qué se ve en un reflejo.
    protected vec3 FachadaLejana(float x, float z)
    {
        float casa = step(0f, x);
        float largo = x - mix(-6.3f, 0.3f, casa);
        float hueco = floor(largo / 2f) * 2f + 1f;
        float piso = floor(z / 3f);
        float medio = step(abs(hueco - 3f), 0.5f);
        float primero = step(abs(hueco - 1f), 0.5f);
        float bajo = step(piso, 0.5f);
        float falta = max(max(bajo * (1f - casa) * medio, bajo * casa * primero), (1f - bajo) * casa * medio);
        float alto = z - piso * 3f;
        float ventana = step(abs(largo - hueco), 0.4f) * step(0.95f, alto) * step(alto, 2.35f) * (1f - falta);
        float encendida = step(Azar(new vec2(hueco + casa * 20f, piso)), 0.6f) * Ajustes.Noche;
        vec3 muro = mix(new vec3(0.62f, 0.52f, 0.38f), new vec3(0.52f, 0.32f, 0.24f), casa) * mix(0.75f, 0.10f, Ajustes.Noche);
        vec3 luz = mix(new vec3(0.10f, 0.13f, 0.17f), new vec3(1.5f, 0.95f, 0.42f), encendida);
        return mix(muro, luz, ventana);
    }

    protected vec3 Cielo(vec3 r)
    {
        vec3 dia = mix(new vec3(0.62f, 0.68f, 0.74f), new vec3(0.42f, 0.50f, 0.60f), Saturar(r.Z));
        vec3 noche = mix(new vec3(0.09f, 0.11f, 0.17f), new vec3(0.03f, 0.04f, 0.08f), Saturar(r.Z));
        return mix(dia, noche, Ajustes.Noche);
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
        float tiempo = Datos.Time;
        vec3 n = normalize(Ejes(pixel.Normal));
        vec3 m = Ejes(pixel.Punto) / Metro + new vec3(0f, 0.05f, 5.65f);
        vec3 v = normalize(Ejes(HaciaLaCamara(pixel.Punto)));

        // 1. ¿Qué pieza es?
        vec3 k = step(new vec3(0.5f, 0.5f, 0.5f), Tres(pixel.Color));
        float cristal = k.X * (1f - k.Y) * (1f - k.Z);
        float piedra = k.Y * (1f - k.X) * (1f - k.Z);
        float pintado = k.Z * (1f - k.X) * (1f - k.Y);
        float madera = k.X * k.Y * (1f - k.Z);
        float tejado = k.X * k.Z * (1f - k.Y);
        float suelo = k.Y * k.Z * (1f - k.X);
        float cortina = k.X * k.Y * k.Z;

        // 2. La lluvia: tres planos grandes. Cada columna tiene gotas que bajan, y el resto se quita.
        if (cortina > 0.5f)
        {
            float columna = floor(m.X / 0.07f);
            float suerte = Azar(new vec2(columna, floor(m.Y * 3f)));
            float baja = m.Z * 0.5f + tiempo * (4.5f + suerte * 2f) + suerte * 37f;
            float gota = Azar(new vec2(columna, floor(baja)));
            float fina = abs(fract(m.X / 0.07f) - 0.5f);
            if (gota > Ajustes.Lluvia * 0.28f || fract(baja) > 0.35f || fina > 0.09f) { discard(); }
            return new vec4(mix(new vec3(0.72f, 0.76f, 0.80f), new vec3(0.22f, 0.26f, 0.34f), Ajustes.Noche), 1f);
        }

        // 3. El suelo: la altura del adoquín inclina la normal.
        float piedraAlta = Adoquin(new vec2(m.X, m.Y));
        float e = 0.012f;
        float dx = Adoquin(new vec2(m.X + e, m.Y)) - piedraAlta;
        float dy = Adoquin(new vec2(m.X, m.Y + e)) - piedraAlta;
        vec3 conPiedra = normalize(n + new vec3(-dx, -dy, 0f) * (0.45f * suelo));

        // 4. El charco: el agua llega hasta una altura. Lo que queda por debajo, se cubre.
        float altura = m.Z + piedraAlta * 0.022f + (Manchas(new vec2(m.X, m.Y) * 0.9f) - 0.5f) * 0.10f;
        float acera = step(-1.05f - 0.7f * smoothstep(-1.5f, 2.5f, m.X), m.Y);
        float nivel = mix(-0.17f, 0.045f, Ajustes.Charcos) + acera * 0.13f;
        float charco = smoothstep(0.006f, -0.006f, altura - nivel) * suelo;

        // 5. En el charco la normal es plana, más las ondas de las gotas.
        vec2 onda = Onda(new vec2(m.X, m.Y) * 3.1f, tiempo) + Onda(new vec2(m.Y, m.X) * 4.3f + new vec2(7f, 3f), tiempo * 1.1f);
        vec3 agua = normalize(new vec3(onda.X, onda.Y, 0f) * (Ajustes.Ondas * Ajustes.Lluvia * 0.30f) + new vec3(0f, 0f, 1f));
        vec3 normal = normalize(mix(conPiedra, agua, charco));

        // 6. El color de cada cosa, seca.
        float mancha = Manchas(new vec2(m.X + m.Y, m.Z) * 1.7f) * 0.6f + Manchas(new vec2(m.X - m.Y, m.Z) * 6f) * 0.4f;
        float pared = (1f - k.X) * (1f - k.Y) * (1f - k.Z);
        vec3 color = mix(new vec3(0.62f, 0.52f, 0.38f), new vec3(0.52f, 0.32f, 0.24f), step(0f, m.X)) * pared;
        color += new vec3(0.42f, 0.40f, 0.37f) * piedra + new vec3(0.14f, 0.09f, 0.06f) * madera;
        color += mix(new vec3(0.30f, 0.17f, 0.09f), new vec3(0.10f, 0.24f, 0.22f), step(-0.13f, m.Y)) * pintado;
        color += new vec3(0.40f, 0.16f, 0.09f) * tejado;
        color += new vec3(0.33f, 0.31f, 0.29f) * (suelo * (0.45f + 0.65f * piedraAlta));
        color *= 0.75f + 0.4f * mancha;

        // 7. Mojado: el color se oscurece y la superficie refleja.
        float alcance = mix(1f, 0.45f + 0.55f * exp(-max(m.Z, 0f) * 0.5f), pared);
        float mojado = Ajustes.Mojado * alcance * (1f - cristal);
        color *= 1f - 0.5f * mojado;

        // 8. La luz: el cielo, y una farola con un punto fijo.
        vec3 cielo = mix(new vec3(0.78f, 0.82f, 0.88f), new vec3(0.17f, 0.21f, 0.32f), Ajustes.Noche) * (0.65f + 0.35f * normal.Z);
        vec3 farola = new vec3(0.35f, -0.95f, 2.98f);
        vec3 camino = farola - m;
        float cerca = 1f / (1f + 0.35f * dot(camino, camino));
        vec3 luz = Tres(Ajustes.Farola) * (max(dot(normal, normalize(camino)), 0f) * cerca * 5.5f * Ajustes.Noche);
        vec3 ventanas = Tres(Ajustes.Farola) * (suelo * exp(-abs(m.Y) * 0.7f) * 0.25f * Ajustes.Noche);
        color *= cielo + luz + ventanas;

        // 9. El reflejo: sigue el rayo que rebota. ¿Da en la fachada o en el cielo?
        vec3 r = reflect(-v, normal);
        r.Z = abs(r.Z);
        float pasos = -m.Y / max(r.Y, 0.001f);
        vec3 q = m + r * pasos;
        float tapa = step(0.001f, r.Y) * step(abs(q.X), 6.3f) * step(q.Z, mix(6f, 9f, step(0f, q.X))) * suelo;
        vec3 arriba = Cielo(r);
        vec3 enfrente = FachadaLejana(q.X, q.Z);
        vec3 reflejo = mix(arriba, enfrente, tapa);

        // 10. La farola en el reflejo: lo cerca que pasa el rayo de ella.
        float avance = max(dot(camino, r), 0f);
        float fallo = length(camino - r * avance);
        reflejo += Tres(Ajustes.Farola) * (exp(-fallo * fallo * mix(14f, 40f, charco)) * 2.6f * Ajustes.Noche);

        // 11. De lado se refleja más que de frente. El agua, más que la piedra mojada.
        float borde = pow(1f - max(dot(normal, v), 0f), 5f);
        float fuerza = mix(mojado * (0.05f + 0.35f * borde), 0.28f + 0.72f * borde, charco);
        color = mix(color, color * 0.5f, charco);
        color += reflejo * (fuerza * (1f - cristal));

        // 12. Los cristales: las ventanas encendidas y la farola.
        vec3 vidrio = FachadaLejana(m.X, m.Z) + Cielo(reflect(-v, n)) * 0.25f;
        float esFarola = step(length(new vec2(m.X - 0.35f, m.Y + 0.95f)), 0.4f);
        vidrio = mix(vidrio, Tres(Ajustes.Farola) * (0.35f + 2.2f * Ajustes.Noche), esFarola);
        color = mix(color, vidrio, cristal);
        color = color / (new vec3(1f, 1f, 1f) + color * 0.45f) * 1.2f;
        return new vec4(color, 1f);
    }
}
```

Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| `Adoquin` | Divide el suelo en casillas, mueve cada fila y da una altura: 1 en el centro, 0 en la junta |
| `Onda` | En cada casilla nace un círculo que crece y se apaga. Devuelve cuánto inclina el agua |
| `FachadaLejana` | Contesta qué color tiene la fachada en un punto. La usan los reflejos y los cristales |
| 2 | La lluvia que cae |
| 3 | Compara la altura del adoquín con la de al lado: eso inclina la normal |
| 4 | El charco: lo que queda por debajo de `nivel`. La acera tiene su propio nivel |
| 7 | Mojado significa más oscuro y con más reflejo |
| 9 | Sigue el rayo que rebota hasta la pared, que está en Y igual a 0 |
| 10 | Mide lo cerca que pasa ese rayo de la farola |
| 11 | De lado, el agua refleja casi todo. De frente, poco |

**¿Por qué el agua tiene la normal plana?** Porque tapa la piedra. Un charco se reconoce por eso: a su lado los adoquines tienen relieve, y dentro todo es liso. Las ondas solo lo mueven un poco.

**¿Es un reflejo de verdad?** No. El carro y los barriles no salen en los charcos, porque `FachadaLejana` no los conoce. Lo que buscas es que el ojo lo crea: con las ventanas encendidas y la farola basta. En un juego lo sumarías a los reflejos del motor.

### Míralo

1. Elige **Lluvia** y arrastra `street-rain.glb`. Baja la cámara y mira el suelo.
2. Mueve `Charcos` de 0 a 1. El agua sale en las juntas, llena el canal y cubre la calle.
3. Baja `Mojado` a 0 y súbelo. Mira el color de las paredes.
4. Sube `Lluvia` a 1: más gotas y más ondas.
5. Baja `Noche` a 0. Ahora los charcos reflejan el cielo.
6. Cambia el color de `Farola`.

![Los charcos se llenan](../../assets/blender/es/see-streets.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| El **Array** dice que no hay curva | El objeto elegido no es una curva | Elige `CurbLine` en **Curve Object** |
| Los radios giran lejos de la rueda | El origen está en el centro del radio | Aplica todo antes de mover el radio |
| El barril queda medio hundido | El imán pega otro punto | **Snap Base** en **Center** y origen en la base |
| Todo se pega a todo | El imán sigue encendido | `Shift + Tab` |
| La calle parece un almacén | Hay demasiadas cosas iguales | Grupos de tres tamaños, y huecos |
| Los charcos salen en las paredes | No has pintado el suelo de otro color | Píntalo de `00FFFF` |

## Retos

1. Cambia la historia: la tienda ha cerrado. ¿Qué quitas, qué dejas y qué pones?
2. Haz una esquina: dobla `CurbLine` en ángulo y mira cómo responden las piedras.
3. En el shader, haz que deje de llover: las gotas paran, y los charcos tardan más en irse.
4. Haz nieve en lugar de lluvia. ¿Dónde se junta la nieve? Pista: no es donde se junta el agua.

## Archivos

- [street-rain.blend](/assets/blender/files/street-rain.blend): la calle, con cada objeto separado y pintado.
- [street-rain.glb](/assets/blender/files/street-rain.glb): para el visor.

## Explícalo tú

Un amigo ha llenado su calle con cuarenta barriles porque parecía vacía, y ahora parece peor. Explícale las tres capas de una calle y por qué dejar huecos ayuda.
