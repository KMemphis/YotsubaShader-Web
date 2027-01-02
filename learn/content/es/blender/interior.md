---
title: Un interior para estar dentro
summary: Construye una cocina con chimenea, vigas y escalera, trabaja dentro sin que las paredes te estorben y enciende el fuego con un shader.
order: 19
part: Entornos
---

**El problema:** modelas una habitación, pones la cámara dentro y todo va mal. Las paredes tapan la vista mientras trabajas. Con la cámara dentro solo ves una esquina. Y la habitación parece una caja vacía con cosas en medio.

Un interior se piensa al revés que una casa. Aquí nadie ve la caja por fuera: la cámara vive dentro.

![La cocina con su shader](../../assets/blender/interior-shader.jpg)

## Antes de modelar

**¿Qué hace la gente aquí?** Cocina, come y se calienta. Eso ya pone tres cosas: una chimenea, una mesa y leña.

**¿Qué se mira primero al entrar?** El fuego. Va en la pared del fondo, frente a la puerta.

**¿Por dónde se anda?** De la puerta a la mesa y de la mesa a la escalera. Deja al menos 80 centímetros libres en cada paso.

**¿De dónde viene la luz?** De la chimenea y de una ventana. Dos luces de dos colores: naranja y azul.

| Medida | Valor |
| --- | --- |
| La habitación | 6 por 5 metros, 3 de alto |
| La mesa | 0.78 de alto |
| Un banco | 0.46 de alto |
| Un escalón | 0.2 de alto y 0.25 de fondo |

**¿Cabe en la casa del capítulo anterior?** No del todo: la casa mide 6 por 5 por fuera, y tiene paredes. En los juegos es normal que el interior sea un modelo aparte y algo más grande. La cámara necesita sitio para moverse, y nadie compara las dos medidas.

## Una caja vista por dentro

1. En un archivo nuevo, añade un `mesh cube` de `6`, `5`, `3` en `0`, `0`, `1.5`. Llámalo `Room` y aplica todo con `Ctrl + A`.
2. Entra con `Tab`, pulsa `A` y después `Alt + N`. Elige **Flip** (dar la vuelta). Sal con `Tab`.
3. Abre la flecha pequeña de arriba a la derecha de la vista y marca **Backface Culling** (no dibujar las caras de espaldas).

![Las paredes de delante dejan de verse](../../assets/blender/clips/c19-room.mp4)

**¿Qué ha cambiado?** Cada cara tiene un lado de delante: el que señala su normal. En un cubo, las normales salen hacia fuera. **Flip** las gira hacia dentro. Con **Backface Culling**, Blender solo dibuja las caras que te miran. Desde fuera, las paredes del lado de la cámara te dan la espalda y no se dibujan.

Gira la vista: siempre ves el interior. Las paredes siguen ahí.

**¿No es un truco solo para trabajar?** No. Los juegos tampoco dibujan las caras de espaldas, porque ahorra la mitad del trabajo. Con las normales hacia fuera, al entrar en la habitación verías el cielo.

## La ventana

Es la misma idea de la fachada: cortar la pared en cuadros. Esta vez, el cuadro se empuja hacia fuera.

1. Entra con `Tab`. Pon el ratón en el borde de abajo de la pared derecha y pulsa `Ctrl + R`, `2`, clic y `Esc`.
2. Pulsa `S`, `Y`, `0.84` y `Enter`. Después `G`, `Y`, `-0.3` y `Enter`.
3. Pon el ratón en la esquina vertical del fondo y repite `Ctrl + R`, `2`, clic y `Esc`. Pulsa `S`, `Z`, `1.2` y `Enter`. Después `G`, `Z`, `0.1` y `Enter`.
4. Pulsa `3` y `Alt + A`. Elige el cuadro de la ventana.
5. Pulsa `E`, `-0.25` y `Enter`. La pared gana grosor.
6. Pulsa `X` y elige **Faces**. Sal con `Tab`.

![Cortar, empujar y abrir](../../assets/blender/clips/c19-window.mp4)

**¿Por qué el número es negativo?** `E` empuja hacia donde mira la cara, y estas caras miran hacia dentro. Con el signo menos, va hacia fuera.

**¿Por qué 25 centímetros?** El grosor de la pared se ve en la ventana y en la puerta, y en ningún sitio más. Con una pared fina, la casa parece de cartón. En una casa antigua es gruesa.

Abre igual la puerta y el hueco de la escalera:

| Hueco | Dónde | Empujar |
| --- | --- | --- |
| Puerta | Pared de delante, X de `-0.1` a `0.9`, Z de `0` a `2.1` | `-0.25` |
| Escalera | Techo, X de `-3` a `-2`, Y de `0` a `2.5` | `-0.8` |

## Las vigas

1. Añade un cubo de `0.2`, `4.98`, `0.24` en `-1.6`, `0`, `2.87`. Llámalo `Beams` y aplica la escala.
2. Ponle un **Array** de `5` con **Offset** `1.1`, `0`, `0`.

![Cinco vigas a la misma distancia](../../assets/blender/clips/c19-beams.mp4)

**¿Por qué 4.98 y no 5?** Porque con 5, la punta de la viga y la pared quedan en el mismo sitio exacto. El ordenador no sabe cuál va delante, y las dos parpadean. Un centímetro lo evita.

**¿Para qué sirven en la imagen?** Un techo liso es una mancha enorme sin nada. Las vigas le dan ritmo, y sus líneas llevan la mirada al fondo, hacia el fuego.

## La chimenea

1. Añade un lado: `0.35`, `0.7`, `1.25` en `0.075`, `2.15`, `0.625`. Llámalo `Side`. Pulsa `Alt + D`, `X`, `1.65` y `Enter`.
2. Añade la viga de encima: `2.2`, `0.82`, `0.2` en `0.9`, `2.09`, `1.35`. Llámala `Shelf`.
3. Añade la campana: `1.9`, `0.72`, `1.55` en `0.9`, `2.14`, `2.225`. Llámala `Hood` y aplica la escala.
4. Entra con `Tab`, pulsa `3` y elige la cara de arriba. Pulsa `S`, `X`, `0.47` y `Enter`. Después `S`, `Y`, `0.55` y `Enter`.
5. Pulsa `G`, `Y`, `0.16` y `Enter`. Sal con `Tab`.

![La campana se estrecha hacia el techo](../../assets/blender/clips/c19-hearth.mp4)

**¿Por qué el último movimiento?** Al encoger la cara, se ha separado de la pared. Con `G` vuelve a pegarse. La parte de delante queda inclinada y la de detrás, recta.

Añade una piedra en el suelo de `2.1`, `0.8`, `0.12` y otra detrás del fuego de `1.3`, `0.1`, `1.13`.

## La escalera

**¿Cuántos escalones?** Divide la altura del piso entre la de un escalón: 3 entre 0.2 son 15. **¿Cuánto ocupa?** 15 por 0.25 son 3.75 metros. Cabe en una pared de 5. Haz siempre esta cuenta antes de dibujar: muchas escaleras de juegos chocan con la pared porque nadie la hizo.

1. Añade un escalón de `0.95`, `0.28`, `0.2` en `-2.52`, `-1.35`, `0.1`. Llámalo `Stairs` y aplica la escala.
2. Ponle un **Array** de `15` con **Offset** `0`, `0.25`, `0.2`.

![Un escalón repetido quince veces](../../assets/blender/clips/c19-stairs.mp4)

**¿Por qué el escalón mide 0.28 si avanza 0.25?** Cada uno se mete 3 centímetros debajo del siguiente. Así no se ven rendijas.

## La mesa: dos Array

1. Añade el tablero: `1.9`, `0.85`, `0.07` en `0.6`, `-0.5`, `0.745`. Llámalo `Top`.
2. Añade una pata: `0.09`, `0.09`, `0.71` en `-0.25`, `-0.83`, `0.355`. Llámala `Legs` y aplica la escala.
3. Ponle un **Array** de `2` con **Offset** `1.7`, `0`, `0`.
4. Cierra su panel con la flecha y añade otro **Array** de `2` con **Offset** `0`, `0.66`, `0`.

![El segundo Array repite el resultado del primero](../../assets/blender/clips/c19-table.mp4)

**¿Por qué salen cuatro patas?** El primer **Array** hace dos. El segundo recibe esas dos y las repite. Si mañana cambias la mesa, mueves dos números.

Con cajas y cilindros haces lo que falta:

| Qué | Cómo |
| --- | --- |
| Marco de la ventana | Un marco como el de la fachada, de `1.4` por `1.2`, con un listón en cada sentido |
| Puerta | Cuatro tablas de `0.235`, `0.06`, `2.05` y dos travesaños |
| Bancos | Un asiento de `1.6`, `0.3`, `0.06` y dos patas anchas |
| Estantes | Dos tablas de `0.28`, `1.3`, `0.05` junto a la ventana |
| Cacharros | Cilindros de 12 lados, con la cara de arriba más pequeña |
| Leña | Cilindros de 8 lados y `0.5` de largo, en montón |

**¿Cuándo está llena una habitación?** Cuando cada cosa responde a «¿quién la ha dejado ahí?». El vaso está en la mesa porque alguien ha bebido. La leña está junto al fuego porque hace falta. Un adorno que no responde, sobra.

## Mira desde dentro

1. Añade una `camera` en `-2.2`, `-2.2`, `1.7`, con giro `84`, `0`, `-44`. Pon **Focal Length** en `19`.
2. Añade una `light point` en `0.9`, `1.7`, `1.05`, dentro del fuego. Pon **Power** en `60`.
3. Marca **Temperature** y escribe `1900`.
4. Pulsa `0` en el teclado numérico. Después `Z` y `8`, **Rendered**.

![La misma habitación, con la luz del fuego](../../assets/blender/clips/c19-light.mp4)

**¿Por qué una lente de 19?** Dentro no puedes alejarte: tienes una pared detrás. Una lente corta abre la vista. Por debajo de 16, los bordes se estiran y la mesa parece enorme.

**¿Por qué 1900?** La temperatura da el color de una luz real, en grados kelvin. Una llama está cerca de 1900 y sale naranja. El cielo nublado está cerca de 6500 y sale blanco azulado.

Fíjate en las sombras de las patas en el suelo. Todas salen del fuego. Ese dibujo es lo que une los muebles con la habitación.

![La cocina desde la puerta](../../assets/blender/interior-inside.jpg)

## Con shaders: el fuego y las paredes

**¿Qué quiero en el visor?** Ver la cocina por dentro desde cualquier lado, un fuego que se mueve y un trozo de sol en el suelo.

- **¿Cómo quito la pared que estorba?** Como **Backface Culling**: miro si la cara me da la espalda. Si el producto entre su normal y la dirección a la cámara es negativo, la quito con `discard`.
- **¿Y las vigas y la ventana?** No son una pared, así que no me dan la espalda. Las quito cuando la cámara está al otro lado de la pared a la que están pegadas.
- **¿Cómo hago una llama?** Con tres planos cruzados. En cada uno dibujo una forma ancha abajo y estrecha arriba. Le sumo manchas que suben con el tiempo, y quito lo que queda fuera.
- **¿Cómo ilumina el fuego?** Más cuanto más cerca, y más si la cara lo mira. Un número que cambia deprisa le da el temblor.

Prepara el modelo en Blender:

1. Añade tres planos de pie, cruzados, encima de la leña: de `0.3` a `1.1` de alto. Cada uno con su UV entero, de 0 a 1.
2. Pinta cada cosa:

| Qué es | Color |
| --- | --- |
| Paredes, techo y campana | `000000` |
| Piedra y barro | `00FF00` |
| Muebles, puerta y escalera | `0000FF` |
| Vigas, marco y leña | `FFFF00` |
| Cristal | `FF0000` |
| Llama | `FF00FF` |
| Suelo | `00FFFF` |

3. Exporta como `kitchen.glb`, con **Use Vertex Color** en **Active**.

Crea `Hogar.cs`:

```csharp title="Hogar.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace ShadersBlender;

public struct AjustesHogar
{
    public float Apartar;    // ui: 0..1 default 1
    public float Fuego;      // ui: 0..2 default 1
    public float Temblor;    // ui: 0..1 default 0.5
    public float Dia;        // ui: 0..1 default 0.5
    public float Sol;        // ui: 0..1 default 0.15
    public vec4 Llama;       // ui: color default 1,0.45,0.13
}

public class Hogar : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesHogar Ajustes;

    // Un metro en el visor: 2 / 6.25.
    protected const float Metro = 0.32f;

    protected static float Azar(vec2 p)
    {
        return fract(sin(dot(p, new vec2(12.9898f, 78.233f))) * 43758.5453f);
    }

    // Manchas suaves en dos dimensiones.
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

    // Del visor a los metros de Blender.
    protected static vec3 EnMetros(vec3 p)
    {
        return new vec3(p.X, -p.Z, p.Y) / Metro + new vec3(0.125f, -0.125f, 1.9f);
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
        vec3 n = normalize(pixel.Normal);
        vec3 m = EnMetros(pixel.Punto);
        vec3 nb = new vec3(n.X, -n.Z, n.Y);    // la normal, también con los ejes de Blender
        vec3 ojo = EnMetros(Tres(Datos.CameraPosition));

        // 1. ¿Qué pieza es?
        vec3 k = step(new vec3(0.5f, 0.5f, 0.5f), Tres(pixel.Color));
        float cristal = k.X * (1f - k.Y) * (1f - k.Z);
        float piedra = k.Y * (1f - k.X) * (1f - k.Z);
        float mueble = k.Z * (1f - k.X) * (1f - k.Y);
        float viga = k.X * k.Y * (1f - k.Z);
        float llama = k.X * k.Z * (1f - k.Y);
        float suelo = k.Y * k.Z * (1f - k.X);
        float pared = (1f - k.X) * (1f - k.Y) * (1f - k.Z);

        // 2. Las paredes miran hacia dentro. Si una te da la espalda, estás detrás: se quita.
        float espalda = step(dot(n, HaciaLaCamara(pixel.Punto)), 0f);
        float quitar = pared * espalda;

        // 3. Lo que está pegado a una pared que se ha quitado se va con ella.
        quitar = max(quitar, (viga * step(2.7f, m.Z) + pared * step(2.999f, m.Z)) * step(3f, ojo.Z));
        quitar = max(quitar, (viga + cristal + pared) * step(3f, ojo.X) * step(2.999f, m.X));
        quitar = max(quitar, (viga + mueble + pared) * step(ojo.Y, -2.5f) * step(m.Y, -2.499f));
        quitar = max(quitar, pared * step(2.5f, ojo.Y) * step(1.7f, m.Y) * step(1.45f, m.Z) * step(-0.1f, m.X) * step(m.X, 1.9f));
        if (quitar * Ajustes.Apartar > 0.5f) { discard(); }

        float tiempo = Datos.Time;

        // 4. La llama: un plano con una forma que sube. Lo que queda fuera se quita.
        vec2 uv = new vec2(pixel.Uv.X, 1f - pixel.Uv.Y);
        float ruido = Manchas(new vec2(uv.X * 4f + m.X * 3f, uv.Y * 3f - tiempo * 2.6f));
        ruido = ruido * 0.65f + Manchas(new vec2(uv.X * 9f, uv.Y * 6f - tiempo * 4.5f)) * 0.35f;
        float ancho = (1f - uv.Y) * (0.35f + 0.65f * smoothstep(0f, 0.25f, uv.Y));
        float forma = ancho - abs(uv.X - 0.5f) * 1.5f + (ruido - 0.5f) * 0.55f * uv.Y * 2f;
        float corte = 0.35f * (1.6f - min(Ajustes.Fuego, 1.5f));
        if (llama > 0.5f && forma < corte) { discard(); }

        // 5. La luz del fuego: más fuerte cerca, y con un temblor.
        vec3 hogar = new vec3(0.9f, 1.7f, 1.05f);
        vec3 camino = hogar - m;
        float lejos = dot(camino, camino);
        float pulso = Manchas(new vec2(tiempo * 5f, 3f)) * 0.7f + Manchas(new vec2(tiempo * 13f, 8f)) * 0.3f;
        float fuerza = Ajustes.Fuego * (1f - Ajustes.Temblor * 0.7f * pulso);
        float cara = max(dot(nb, normalize(camino)), 0f) * 0.8f + 0.2f;
        vec3 luzFuego = Tres(Ajustes.Llama) * (fuerza * cara * 6.5f / (1f + lejos));

        // 6. La luz del día: poca por todas partes, y una mancha de sol que entra por la ventana.
        vec3 haciaSol = normalize(new vec3(1f, mix(-0.9f, 0.9f, Ajustes.Sol), 0.85f));
        float pasos = (3f - m.X) / haciaSol.X;
        vec3 cruce = m + haciaSol * pasos;
        float dentro = smoothstep(-1f, -0.96f, cruce.Y) * smoothstep(0.4f, 0.36f, cruce.Y) * smoothstep(1f, 1.04f, cruce.Z) * smoothstep(2.2f, 2.16f, cruce.Z);
        float liston = smoothstep(0.02f, 0.05f, abs(cruce.Y + 0.3f)) * smoothstep(0.02f, 0.05f, abs(cruce.Z - 1.72f));
        float manchaSol = dentro * liston * max(dot(nb, haciaSol), 0f) * step(m.X, 2.99f);
        float cerca = 1f / (1f + 0.25f * dot(m - new vec3(3f, -0.3f, 1.6f), m - new vec3(3f, -0.3f, 1.6f)));
        vec3 luzDia = (new vec3(0.30f, 0.36f, 0.46f) * (0.25f + cerca) + new vec3(1.7f, 1.45f, 1.05f) * manchaSol) * Ajustes.Dia;
        vec3 minimo = new vec3(0.020f, 0.022f, 0.035f);

        // 7. El color de cada cosa.
        float mancha = Manchas(new vec2(m.X + m.Y, m.Z) * 2.5f) * 0.6f + Manchas(new vec2(m.X - m.Y, m.Z) * 9f) * 0.4f;
        vec3 color = new vec3(0.62f, 0.54f, 0.42f) * (0.8f + 0.3f * mancha) * pared;
        color += new vec3(0.38f, 0.35f, 0.32f) * (0.7f + 0.5f * mancha) * piedra;
        color += new vec3(0.36f, 0.20f, 0.10f) * (0.7f + 0.5f * Manchas(new vec2(m.X * 2f, m.Y * 30f))) * mueble;
        color += new vec3(0.15f, 0.09f, 0.055f) * (0.7f + 0.5f * mancha) * viga;
        vec2 losa = new vec2(m.X / 0.5f + floor(m.Y / 0.5f) * 0.5f, m.Y / 0.5f);
        vec2 b = abs(fract(losa) - new vec2(0.5f, 0.5f));
        float junta = smoothstep(0.47f, 0.495f, max(b.X, b.Y));
        color += new vec3(0.34f, 0.27f, 0.21f) * (0.7f + 0.5f * Azar(floor(losa))) * (1f - junta * 0.6f) * suelo;

        // 8. El humo oscurece la campana, encima de la viga del hogar.
        float hollin = smoothstep(1.1f, 0.2f, length(new vec2(m.X - 0.9f, (m.Z - 1.4f) * 0.7f))) * step(1.2f, m.Y) * step(1.4f, m.Z);
        color *= 1f - 0.55f * hollin * (pared + viga);

        color *= minimo + luzFuego + luzDia;
        color += new vec3(0.55f, 0.70f, 0.90f) * (cristal * Ajustes.Dia * 1.2f);

        // 9. La llama no recibe luz: la da. Amarilla en el centro, naranja en el borde.
        float centro = Saturar((forma - corte) * 2.2f);
        vec3 ardiente = Tres(Ajustes.Llama) * (1.3f + centro * 1.2f) + new vec3(0.5f, 0.55f, 0.28f) * centro * centro;
        color = mix(color, ardiente, llama);

        // 10. Las luces fuertes se doblan antes de llegar a 1.
        color = color / (new vec3(1f, 1f, 1f) + color * 0.55f) * 1.25f;
        return new vec4(color, 1f);
    }
}
```

Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| `EnMetros` | Pasa un punto del visor a metros de Blender. El modelo mide 6.25 de largo |
| `nb` | La normal con los ejes de Blender |
| 2 y 3 | Deciden qué se quita, según dónde está la cámara |
| 4 | La forma de la llama. Las manchas se mueven hacia arriba porque se resta el tiempo |
| 5 | La luz baja con la distancia al cuadrado: al doble de lejos, la cuarta parte |
| 6 | Sigue el rayo del sol hasta la pared de la ventana y mira si pasa por el hueco, como en el estudio |
| 8 | Hollín encima del fuego |
| 10 | Encoge las luces fuertes para que no se quemen en blanco |

**¿Por qué hace falta `nb`?** Este fue mi error al hacerlo. Pasé las posiciones a los ejes de Blender y me olvidé de las normales. El suelo no recibía sol y la campana estaba negra, porque para el visor «arriba» es Y y para Blender es Z. Si cambias de ejes un punto, cambia también sus direcciones.

**¿Por qué la mesa no da sombra?** Porque el shader solo conoce el punto que pinta. No sabe que hay una mesa en medio. Lo arreglarías horneando las sombras, como en el estudio, o con un mapa de sombras en el juego.

### Míralo

1. Elige **Hogar** y arrastra `kitchen.glb`.
2. Da la vuelta entera. Las paredes se quitan y vuelven.
3. Baja `Apartar` a 0. Ahora la cocina es una caja cerrada.
4. Sube `Fuego` a 2 y bájalo casi a 0.
5. Baja `Dia` a 0: solo queda el fuego. Sube `Temblor`.
6. Sube `Dia` a 1 y mueve `Sol`. La mancha cruza el suelo y sube a la mesa.

![El fuego, el sol y las paredes que se apartan](../../assets/blender/es/see-interior.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| Dentro se ve el cielo en vez de la pared | Las normales van hacia fuera | `Alt + N` y **Flip** |
| La ventana se hunde en la habitación | Empujaste hacia donde mira la cara | Escribe el número con signo menos |
| Una viga parpadea | Toca el techo en el mismo plano | Bájala un centímetro |
| La escalera no llega arriba | No hiciste la cuenta | Altura entre 0.2: número de escalones |
| La habitación parece de juguete | Los muebles no siguen medidas reales | Mesa a 0.78, asiento a 0.46 |
| La llama es un rectángulo | El plano no tiene UV | En Edit Mode, `U` y **Reset** |

## Retos

1. Convierte la cocina en una tienda sin tocar las paredes. ¿Qué cinco objetos lo cuentan?
2. Haz el piso de arriba: la escalera llega a una habitación con el techo inclinado del tejado.
3. En el shader, apaga el fuego poco a poco y deja las brasas: la leña brilla sin llama.
4. Haz la habitación de alguien que se fue con prisa. No puedes poner ningún texto.

## Archivos

- [kitchen.blend](/assets/blender/files/kitchen.blend): la cocina, con sus piezas separadas y pintadas.
- [kitchen.glb](/assets/blender/files/kitchen.glb): para el visor.

## Explícalo tú

Un amigo entra con la cámara en su habitación y ve el cielo donde debería haber paredes. Explícale qué es una normal, por qué sus paredes no se ven y por qué eso mismo te sirve a ti para mirar dentro.
