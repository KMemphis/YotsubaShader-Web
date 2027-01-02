---
title: Anatomía y edad
summary: Mide un cuerpo en cabezas, hazlo con palitos y dale volumen con Skin. Después cambia tres medidas para que tenga seis años. El shader recorre a cinco personas y enseña sus huesos.
order: 35
part: Personajes y criaturas
---

**El problema:** haces un adulto y te queda bien. Necesitas un niño, así que escalas al adulto a la mitad. El resultado no es un niño: es un adulto muy lejos. ¿Qué falta?

Un niño no es un adulto pequeño. Su cabeza es casi igual de grande que la tuya, sus piernas son cortas y sus hombros, estrechos. Las personas se reconocen por **la relación entre las partes**, no por el tamaño. Hoy vas a medir esa relación.

![Cinco personas: seis años, once años, una mujer, un hombre y un anciano](../../assets/blender/body-people.jpg)

## La cabeza es la regla

¿Con qué mides un cuerpo? Con metros no sirve, porque cada persona mide distinto. Usa su propia cabeza.

| Persona | Altura | Cabezas de alto |
| --- | --- | --- |
| Seis años | 1.12 m | 5.3 |
| Once años | 1.42 m | 6.1 |
| Mujer | 1.68 m | 7.1 |
| Hombre | 1.80 m | 7.4 |
| Anciano | 1.70 m | 7 |

![Cada franja mide una cabeza](../../assets/blender/body-heads.jpg)

**¿Qué enseña la tabla?** Al crecer, el cuerpo se alarga mucho y la cabeza muy poco. Cuantas menos cabezas mide alguien, más joven parece.

Con la misma regla puedes colocar lo demás. Estas medidas son para un adulto:

| Parte | Dónde cae |
| --- | --- |
| Barbilla | 1 cabeza desde arriba |
| Centro del pecho | 2 |
| Ombligo | 3 |
| Donde empiezan las piernas | 4, casi la mitad |
| Rodillas | 5.5 |
| Muñecas, con los brazos bajados | A la altura de la cadera |

## Haz la regla

1. Añade un `mesh cube` de `0.18` × `0.2` × `0.24` metros, a `1.68` de altura. Es la cabeza de un hombre de 1.80.
2. Pulsa `Alt + D`, `Z`, `-0.24`.
3. Pulsa `Shift + R` seis veces. Repite el último paso.

![Siete cabezas y media hasta el suelo](../../assets/blender/clips/c35-ruler.mp4)

La última cabeza se hunde en el suelo. Por eso se dice que un adulto mide siete cabezas y media.

## Primero, los palitos

Antes de dar volumen, decide dónde se dobla el cuerpo: cuello, hombro, codo, muñeca, cadera, rodilla y tobillo.

1. Pon la regla detrás y cambia su vista a **Wire**, para que no tape.
2. Añade un cubo y llámalo `Body`. Entra con `Tab` y junta todo con `M`, **At Center**. Queda un solo vértice.
3. Súbelo con `G`, `Z`, `0.98`. Es la cadera.
4. Pulsa `E`, `Z` y estos números, uno cada vez: `0.2`, `0.24`, `0.1`, `0.08` y `0.16`. Llegas a la coronilla.
5. Vuelve a la cadera y extruye la pierna: cadera, rodilla, tobillo y punta del pie.
6. Desde el pecho, extruye el brazo: hombro, codo, muñeca y mano.
7. Sal y añade un modificador **Mirror**.

![Un vértice se convierte en una persona de palitos](../../assets/blender/clips/c35-stick.mp4)

Para escribir un movimiento en los tres ejes, pulsa `E`, el primer número, `Tab`, el segundo, `Tab` y el tercero.

**¿Por qué los brazos no están pegados al cuerpo?** Porque después habrá que moverlos. Con los brazos a media altura, el hombro queda a mitad de camino entre subir y bajar, y se deforma menos en los dos sentidos.

**¿Por qué la rodilla va un poco hacia delante?** Para que se sepa hacia dónde se dobla. En el capítulo 51 Blender doblará la pierna solo, y necesita esa pista.

## Después, el volumen

1. Añade un modificador **Skin** (piel). Cada palito se convierte en una caja.
2. Entra con `Tab`, selecciona todo y pulsa `Ctrl + A`, `0.32`. Ese atajo cambia el grosor.
3. Sal y pulsa `Ctrl + 2`. Vuelve a entrar.
4. Ensancha el pecho: `Ctrl + A`, `X`, `2.1`. Después la cadera, `1.7`, y la cintura, `1.5`.
5. Da a la cabeza `1.5` y al cuello `0.85`.
6. Da a los muslos `1.4` y adelgaza codos, muñecas y manos con `0.62`.

![El grosor de cada vértice](../../assets/blender/clips/c35-skin.mp4)

**¿Por qué el pecho solo en X?** El pecho es ancho y plano. Si lo engordas en todos los ejes, sale un barril.

**¿Por qué no esculpir ya?** Porque aquí cambiar una proporción es mover un vértice. Después de esculpir, es deformar miles.

## La misma persona, con seis años

1. Copia el cuerpo con `Shift + D`, `X`, `1.15`. Llámalo `Child`.
2. Pulsa `S`, `0.62`. Ya mide como un niño, pero parece un adulto lejano.
3. Entra con `Tab`. Elige los dos vértices de la cabeza y agrándala con `Ctrl + A`, `1.35`. Súbela `0.03`.
4. Elige los vértices de la cadera y bájalos `0.04`. Las piernas se acortan.
5. Elige el hombro y mételo con `G`, `X`, `-0.03`.

![Tres cambios y deja de ser un adulto](../../assets/blender/clips/c35-age.mp4)

| Cambio | Qué cuenta |
| --- | --- |
| Cabeza más grande | Joven |
| Piernas más cortas | Joven |
| Hombros más estrechos | Joven |
| Cabeza hacia delante | Mayor |
| Barriga más baja | Mayor |
| Hombros caídos | Mayor o cansado |

**¿Y una persona mayor?** Su esqueleto es el de un adulto. Lo que cambia es la postura: el cuello se va hacia delante y la espalda se curva, así que pierde unos centímetros.

## Los músculos que se ven

Hay más de seiscientos músculos. ¿Cuántos tienes que esculpir? Los que cambian el contorno.

| Músculo | Dónde | Cómo se ve |
| --- | --- | --- |
| Hombro | Encima del brazo | Una gota que se mete entre los músculos del brazo |
| Pecho | Del centro al brazo | Una placa que termina **en el brazo** |
| Espalda | De la axila a la cintura | Hace la forma de V |
| Gemelo | Detrás de la pierna | Alto, nunca en el centro |

1. Aplica los modificadores y pasa al espacio **Sculpting**, con la simetría en X.
2. Con `C`, da pasadas desde el centro del pecho hasta el brazo.
3. Haz el hombro y la parte de delante del brazo.
4. Con `Shift + C`, marca la línea del centro y la de la cintura.
5. Por detrás, sube la espalda y la línea que va del cuello al hombro.
6. Haz el gemelo y alisa con `Shift`.

![Del pecho al gemelo](../../assets/blender/clips/c35-muscle.mp4)

**¿Por qué las pasadas van en diagonal?** Un músculo tira de un hueso. Si das la pasada de hueso a hueso, el bulto sale en la dirección correcta sin pensarlo.

**¿Y dónde no hay músculo?** En el codo, la muñeca, la rodilla y el tobillo el hueso está justo debajo de la piel. Esas partes son duras. Un cuerpo blando en todas partes parece de goma.

## Con shaders: mirar por dentro

Para aprender anatomía ayuda ver el hueso debajo de la piel. En un juego, el mismo efecto sirve para un escáner o para un hechizo.

¿Qué tiene que traer el modelo? Dos mallas en el mismo sitio, el cuerpo y el esqueleto, y estos datos:

| Dato | Para qué |
| --- | --- |
| `U` igual a 1 | Es un hueso |
| Rojo | La ropa: 0.5 es el borde |
| Verde | Cuánto cielo ve |
| Azul | Qué persona es |

**¿Por qué 0.5 es el borde de la ropa?** Si pintas 0 o 1, el borde sale en zigzag, porque sigue los vértices. Pinta un degradado ancho y corta en 0.5. El corte cae entre dos vértices y sale recto.

Exporta como `people.glb` y crea `Anatomia.cs`:

```csharp title="Anatomia.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace ShadersBlender;

public struct AjustesAnatomia
{
    public float Mirar;         // ui: 0..1 default 0.45
    public float Piel;          // ui: 0..1 default 0.35
    public float Cabezas;       // ui: 0..1 default 0
    public float Igualar;       // ui: 0..1 default 0
    public vec4 ColorRayo;      // ui: color default 0.25,0.85,1
}

public class Anatomia : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesAnatomia Ajustes;

    // Un metro en el visor: 2 / 5.213.
    protected const float Metro = 0.38366f;

    // Cada persona: dónde está, cuánto mide y cuántas cabezas tiene de alto. El azul dice quién es.
    protected static vec3 Persona(float azul)
    {
        if (azul < 0.2f) { return new vec3(-2.05f, 1.12f, 5.3f); }
        if (azul < 0.4f) { return new vec3(-1.15f, 1.42f, 6.1f); }
        if (azul < 0.6f) { return new vec3(-0.1f, 1.68f, 7.1f); }
        if (azul < 0.8f) { return new vec3(1.05f, 1.8f, 7.4f); }
        return new vec3(2.2f, 1.7f, 7f);
    }

    // Una dirección del visor en los ejes de Blender.
    protected static vec3 Ejes(vec3 v)
    {
        return new vec3(v.X, -v.Z, v.Y);
    }

    protected static float Azar(vec2 p)
    {
        return fract(sin(dot(p, new vec2(127.1f, 311.7f))) * 43758.5453f);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        // 1. Para comparar: todos crecen desde sus pies hasta medir lo mismo.
        Vertice copia = vertice;
        vec3 quien = Persona(vertice.Color.Z);
        float escala = mix(1f, 1.8f / quien.Y, Ajustes.Igualar);
        vec3 pies = new vec3(quien.X - 0.189f, -0.898f, -0.027f) * Metro;
        copia.Position = pies + (vertice.Position - pies) * escala;
        return Colocar(copia);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // 2. El punto en metros y lo que has pintado.
        vec3 P = pixel.Punto;
        vec3 q = Ejes(P) / Metro + new vec3(0.189f, -0.027f, 0.898f);
        vec3 n = normalize(Ejes(pixel.Normal));
        vec3 ojo = Ejes(HaciaLaCamara(P));
        vec3 luz = Ejes(HaciaLaLuz());
        vec3 rayo = Tres(Ajustes.ColorRayo);
        float hueso = step(0.5f, pixel.Uv.X);
        float aire = pixel.Color.Y;
        float canto = 1f - Saturar(abs(dot(n, ojo)));

        // 3. El rayo baja de la cabeza a los pies. Lo que queda por encima ya se ha mirado.
        float altura = mix(1.95f, -0.1f, Ajustes.Mirar);
        float visto = step(altura, q.Z);
        float cerca = smoothstep(0.09f, 0f, abs(q.Z - altura));

        // 4. Los huesos solo existen por encima del rayo. De la piel queda el contorno.
        float punto = Azar(floor(new vec2(q.X + q.Y * 0.7f, q.Z) * 420f));
        float queda = pow(canto, 2.5f) * Ajustes.Piel * 2.2f;
        if (hueso > 0.5f && visto < 0.5f)
        {
            discard();
        }
        if (hueso < 0.5f && visto > 0.5f && queda < punto)
        {
            discard();
        }

        // 5. La luz: un sol suave y el cielo, menos en los rincones.
        float cara = Saturar(dot(n, luz) * 0.6f + 0.4f);
        float ambiente = (0.55f + 0.45f * n.Z) * aire;
        vec3 luces = new vec3(1.25f, 1.15f, 1f) * (cara * cara * (0.5f + 0.5f * aire)) + new vec3(0.28f, 0.34f, 0.45f) * ambiente;
        vec3 piel = new vec3(0.62f, 0.42f, 0.3f);
        vec3 traje = new vec3(0.09f, 0.16f, 0.24f);
        float tela = smoothstep(0.46f, 0.54f, pixel.Color.X);
        float borde = smoothstep(0.08f, 0.03f, abs(pixel.Color.X - 0.56f));
        vec3 color = mix(piel, traje, tela) + new vec3(0.25f, 0.28f, 0.3f) * (borde * tela);
        vec3 marfil = new vec3(0.78f, 0.72f, 0.6f);
        color = mix(color, marfil, hueso);

        // 6. La regla: cada cabeza, una franja.
        vec3 quien = Persona(pixel.Color.Z);
        float alto = mix(quien.Y, 1.8f, Ajustes.Igualar);
        float cuenta = (alto - q.Z) / (alto / quien.Z);
        float franja = step(0.5f, fract(cuenta * 0.5f));
        float raya = smoothstep(0.035f, 0.015f, min(fract(cuenta), 1f - fract(cuenta)));
        vec3 tinte = mix(new vec3(1f, 0.45f, 0.62f), new vec3(0.35f, 0.5f, 0.95f), franja);
        color = mix(color, tinte * (0.35f + 0.25f * color), Ajustes.Cabezas * 0.75f);
        vec3 salida = color * luces;
        salida = mix(salida, new vec3(1f, 0.95f, 0.85f), raya * Ajustes.Cabezas * 0.85f);

        // 7. El contorno que queda y la línea del rayo brillan.
        salida = mix(salida, rayo * (0.25f + queda), visto * (1f - hueso) * 0.85f);
        salida = salida + rayo * (cerca * cerca * 1.3f * step(0.002f, Ajustes.Mirar) + hueso * pow(canto, 3f) * 0.25f);
        return new vec4(pow(salida, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

| Parte | Qué hace |
| --- | --- |
| 1 | Cada persona crece desde sus pies hasta medir lo mismo |
| 3 | El rayo es una altura que baja |
| 4 | `discard` borra el hueso que aún no se ha mirado y la piel que ya se ha mirado |
| 6 | Divide la altura entre lo que mide una cabeza |
| 7 | El contorno y la línea del rayo brillan |

**¿Cómo se ve la piel transparente sin transparencia?** Con puntos. El shader borra casi todos los píxeles de la piel y deja más en el contorno, donde la superficie está de lado. Así no hay que ordenar nada.

**¿Por qué la regla está en el shader y no en una textura?** Porque la altura de cada persona es un número. Si cambias su altura, las franjas se mueven solas.

![Con la misma altura, la edad se ve en la cabeza](../../assets/blender/body-same.jpg)

### Míralo

1. Elige **Anatomia** y arrastra `people.glb`.
2. Lleva `Mirar` de 0 a 1. El rayo baja.
3. Acércate a un hombro y a una rodilla. ¿Dónde toca el hueso la piel?
4. Pon `Mirar` en 0 y `Cabezas` en 1. Cuenta las franjas del niño y las del hombre.
5. Sube `Igualar` a 1. Todos miden lo mismo y el niño sigue pareciendo un niño.
6. Con `Mirar` en 1, sube `Piel` y cambia `ColorRayo`.

![El rayo baja y las franjas comparan](../../assets/blender/es/see-body.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| El niño parece un adulto lejano | Solo lo has escalado | Agranda la cabeza y acorta las piernas |
| Las piernas parecen cortas | La cadera está muy abajo | Ponla en la mitad de la altura |
| **Skin** deja un hueco en la cadera | Dos vértices están casi en el mismo sitio | `M` y **By Distance** |
| La cabeza sale plana | Solo tiene un vértice | Dale dos: uno abajo y otro arriba |
| El brazo sale del pecho como un tubo | El hombro no tiene su gota | Da volumen encima de la unión |
| Parece de goma | No hay partes duras | Marca codos, rodillas y tobillos |

## Retos

1. Haz un adolescente de 14 años. ¿Cuántas cabezas mide?
2. Haz un héroe de ocho cabezas y un personaje cómico de tres. ¿Qué dice cada uno sin moverse?
3. Cambia el rayo para que suba desde el suelo.
4. Mídete: una foto de frente y una línea por cada cabeza.

## Archivos

- [body-sticks.blend](/assets/blender/files/body-sticks.blend): los palitos con **Skin**, el adulto y el niño.
- [people.blend](/assets/blender/files/people.blend): las cinco personas con su esqueleto.
- [people.glb](/assets/blender/files/people.glb): para el visor.

## Explícalo tú

Un dibujo enseña a dos personas de la misma altura, una junto a otra. Una tiene ocho años y la otra, cuarenta. ¿En qué tres cosas te fijas para saber cuál es cuál?
