---
title: La cabeza
summary: Esculpe una cara en orden, de lo grande a lo pequeño, y cambia la edad con las mismas piezas. El shader mueve la luz, enseña los planos de la cara y hace que los ojos te sigan.
order: 36
part: Personajes y criaturas
---

**El problema:** empiezas una cara por los ojos, porque es lo que miras. Te quedan muy bien. Después haces el resto y los ojos están demasiado arriba, demasiado juntos o demasiado grandes. Ahora tienes que borrarlos.

Una cara se hace en orden: primero el cráneo, después los huecos y al final los detalles. Cada paso se apoya en el anterior.

![De la masa a la cara, en seis pasos](../../assets/blender/head-stages.jpg)

## Dónde va cada cosa

La cara tiene medidas fijas. Mira la cabeza de frente y divide su altura en diez partes, desde la barbilla.

| Parte | Altura |
| --- | --- |
| Boca | 2 |
| Base de la nariz | Algo más de 3 |
| Centro de los ojos | 5, la mitad |
| Cejas | Algo más de 6 |
| Coronilla | 10 |

![Las mismas líneas en cuatro edades](../../assets/blender/head-guides.jpg)

**¿Los ojos en la mitad? ¿No van más arriba?** Casi todo el mundo los pone arriba, porque la cara nos interesa y la frente no. Mídelo en una foto: por encima de los ojos queda tanto como por debajo.

A lo ancho, la cabeza mide cinco ojos. Entre un ojo y otro cabe uno más.

## La masa

1. Añade un `mesh uv sphere` de `0.15` × `0.19` × `0.17` metros, a `0.334` de altura. Es el cráneo.
2. Añade otra de `0.12` × `0.115` × `0.15`, más abajo y hacia delante. Es la cara.
3. Añade una pequeña para la barbilla.
4. Añade un cilindro inclinado `-12` grados. Es el cuello.
5. Une todo con `Ctrl + J`, suaviza y aplica, como en el capítulo 34.
6. En **Sculpting**, pon el vóxel a `0.003` y pulsa `Ctrl + R`. Alisa las uniones con `Shift`.

![Cráneo, cara, barbilla y cuello](../../assets/blender/clips/c36-blocks.mp4)

**¿Por qué el cráneo es más largo que ancho?** Mírate de lado: la oreja está en el centro, y detrás hay tanta cabeza como delante. Si haces una esfera perfecta, el pelo nunca te quedará bien.

**¿Por qué el cuello está inclinado?** Sale de la espalda, no del pecho. Un cuello vertical parece un poste.

## Los huecos de los ojos

1. Con `V` y `Ctrl` pulsado, hunde los dos huecos a la mitad de la altura.
2. Encima, da pasadas para las cejas. Debajo, para los pómulos.
3. Alisa.
4. Sal a **Object Mode** y añade una esfera. Escálala a `0.0137` y colócala dentro del hueco.
5. Copia la esfera al otro lado con `Alt + D`, `X`, `0.063`.

![Primero el hueco, después el ojo](../../assets/blender/clips/c36-sockets.mp4)

**¿Por qué una esfera entera, si solo se ve una parte?** Porque el párpado es piel **encima de una bola**. Con la bola delante, el párpado sale curvo sin que lo pienses. Además, el ojo tendrá que girar.

**¿Cuánto mide un ojo de verdad?** Unos 24 milímetros, en un niño y en un adulto casi igual. Este personaje es estilizado y los tiene algo más grandes.

## La nariz

Con el pincel, una nariz sale torcida casi siempre. Hazla con piezas, como la masa.

1. Esconde los ojos con `H`.
2. Añade una esfera larga de `0.017` × `0.026` × `0.076`, girada `-25` grados en X. Es el puente.
3. Añade una esfera de `0.022` para la punta.
4. Añade otra más pequeña para una aleta. Cópiala al otro lado con `Shift + D`, `X`, `0.022`.
5. Pulsa `A` y después `Shift` y clic en la cabeza. Une con `Ctrl + J` y enseña los ojos con `Alt + H`.
6. En **Sculpting**, pon el vóxel a `0.0016` y pulsa `Ctrl + R`. Alisa las uniones con `Shift`.

![Puente, punta y aletas](../../assets/blender/clips/c36-nose.mp4)

**¿Por qué la cabeza se elige la última?** Al unir, todo pasa a formar parte del último objeto elegido. Así la cabeza conserva su nombre y su centro.

**¿Cómo sabes si está bien?** Mírala de lado. De frente, la nariz casi no tiene contorno. Solo ves su sombra. El perfil es donde se decide.

## Los párpados

El párpado tiene la forma del ojo, un poco más grande. Entonces, sácalo del ojo.

1. Copia la esfera del ojo con `Shift + D` y `Enter`. Escálala con `S`, `1.2`.
2. Gírala con `R`, `Z`, `90`. Ahora sus caras forman franjas de una esquina a la otra del ojo.
3. Entra con `Tab`, pulsa `3` y elige cinco franjas del centro con `Alt` y clic. Para sumar, `Shift + Alt` y clic. Bórralas.
4. Sal y añade un modificador **Solidify** de `0.003`. Aplícalo.
5. Cópialo al otro lado, `X`, `0.063`.
6. Esconde los ojos, une los párpados a la cabeza y haz el **Remesh** con un vóxel de `0.0012`.
7. Alisa la unión. Con `Shift + C`, marca el pliegue de arriba.

![Una copia del ojo, abierta por el centro](../../assets/blender/clips/c36-lids.mp4)

**¿Por qué girar la esfera?** Las franjas de una esfera se juntan en sus dos polos. Con los polos en las esquinas del ojo, al quitar franjas queda una abertura en punta, como la de un ojo.

| Medida | Qué cambia |
| --- | --- |
| El párpado de arriba tapa un poco el iris | Tranquilo |
| Se ve blanco por encima del iris | Asustado |
| El párpado tapa la mitad | Cansado |
| La esquina de fuera, algo más alta | Mirada despierta |

## La boca

La boca no está en una pared. Está sobre los dientes, que forman un arco.

1. Con `V` y un pincel grande, sube toda la zona de la boca. Alisa.
2. Con uno pequeño, haz los dos labios.
3. Con `Shift + C`, marca la línea de la boca, del centro a la esquina.
4. Alisa los labios, no la línea.
5. Marca el hueco entre el labio y la barbilla.

![Primero el bulto, después los labios](../../assets/blender/clips/c36-mouth.mp4)

**¿Dónde termina la boca?** Debajo del centro de cada ojo, más o menos. Y las esquinas van **hacia atrás**, siguiendo el arco de los dientes. Si las dejas en el mismo plano que el centro, la boca parece una pegatina.

## La oreja

1. En **Object Mode**, añade una esfera de `0.012` × `0.034` × `0.058` metros. Llámala `Ear`.
2. Colócala detrás de la mitad de la cabeza, entre la ceja y la base de la nariz.
3. Añade un **Mirror** con la cabeza como **Mirror Object** y aplícalo.
4. Pulsa `Ctrl + A`, **All Transforms**.
5. En **Sculpting**, pon el vóxel a `0.0011` y pulsa `Ctrl + R`.
6. Con `V` y `Ctrl` pulsado, hunde el cuenco. Después sube el borde de dentro.

![Un disco, un cuenco y un borde](../../assets/blender/clips/c36-ear.mp4)

**¿Por qué aparte?** Porque es delgada y necesita vóxeles muy pequeños. Si toda la cabeza los usara, tendría millones de vértices.

## Una cara, cuatro edades

Las cuatro cabezas salen de las mismas piezas. Solo cambian las medidas.

| Pieza | En un niño | En una persona mayor |
| --- | --- | --- |
| Ojos | Parecen grandes y están más abajo | Más cerrados |
| Nariz | Corta, con el puente bajo | Más larga |
| Cejas | Casi sin hueso | Marcadas |
| Mejillas | Llenas | Hundidas |
| Labios | Llenos | Finos |
| Orejas | Parecen grandes | Más largas |

**¿Dónde van las arrugas?** Donde la piel se dobla muchas veces: la frente al subir las cejas, las esquinas de los ojos y la línea que va de la nariz a la boca. Una arruga en otro sitio parece un corte.

## Con shaders: un estudio para mirar la cara

¿Cómo sabes si una cara está bien? Con una sola luz, muchos errores no se ven. El shader de hoy es una herramienta de trabajo: mueve la luz, simplifica la cara y dibuja las medidas.

| Dato | Para qué |
| --- | --- |
| `U` igual a 1 | Es un ojo |
| `V` | La altura en la cara: 0 en la barbilla y 1 en la coronilla |
| Rojo | 0.5 es el centro de la cara |
| Verde | Cuánto cielo ve |
| Azul | Dónde hay más sangre: nariz, mejillas, labios y orejas |

Exporta como `heads.glb` y crea `Busto.cs`:

```csharp title="Busto.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesBusto
{
    public float Girar;         // ui: 0..1 default 0.16
    public float Altura;        // ui: -1..1 default 0.55
    public float Planos;        // ui: 0..1 default 0
    public float Guias;         // ui: 0..1 default 0
    public float Zonas;         // ui: 0..1 default 0.5
    public float Seguir;        // ui: 0..1 default 1
    public vec4 ColorLuz;       // ui: color default 1,0.86,0.68
}

public class Busto : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesBusto Ajustes;

    // Una línea fina a una altura de la cara. La cara va de 0, la barbilla, a 1, la coronilla.
    protected static float Linea(float donde, float altura)
    {
        return smoothstep(0.005f, 0.0025f, abs(donde - altura));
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
        vec3 P = pixel.Punto;
        vec3 n = normalize(pixel.Normal);
        vec3 ojo = HaciaLaCamara(P);
        float esOjo = step(0.5f, pixel.Uv.X);
        float aire = pixel.Color.Y;
        float cara = 1f - pixel.Uv.Y;

        // 1. Los planos: la normal solo puede mirar hacia unas pocas direcciones.
        float giro = atan(n.X, n.Z);
        float subida = atan(n.Y, length(new vec2(n.X, n.Z)));
        float pasoGiro = floor(giro / 0.62f + 0.5f) * 0.62f;
        float pasoSubida = floor(subida / 0.5f + 0.5f) * 0.5f;
        vec3 plano = new vec3(sin(pasoGiro) * cos(pasoSubida), sin(pasoSubida), cos(pasoGiro) * cos(pasoSubida));
        float cuanto = Ajustes.Planos * (1f - esOjo);
        n = normalize(mix(n, plano, cuanto));

        // 2. La luz principal da vueltas a la cabeza. Detrás hay otra más fría.
        float vuelta = Ajustes.Girar * 6.2832f;
        vec3 luz = normalize(new vec3(sin(vuelta), Ajustes.Altura * 1.3f, cos(vuelta)));
        vec3 detras = normalize(new vec3(-sin(vuelta) * 0.8f, 0.35f, -0.7f));
        float directa = Saturar(dot(n, luz)) * smoothstep(0.1f, 0.6f, aire);
        float fria = Saturar(dot(n, detras)) * aire;

        // 3. El color de la cara: frente amarilla, centro rojo, mandíbula gris.
        vec3 barro = new vec3(0.5f, 0.4f, 0.33f);
        vec3 frente = new vec3(0.66f, 0.47f, 0.3f);
        vec3 centro = new vec3(0.66f, 0.33f, 0.25f);
        vec3 mandibula = new vec3(0.5f, 0.39f, 0.36f);
        vec3 zona = mix(centro, frente, smoothstep(0.52f, 0.64f, cara));
        zona = mix(mandibula, zona, smoothstep(0.2f, 0.34f, cara));
        vec3 sangre = new vec3(0.68f, 0.2f, 0.16f);
        zona = mix(zona, sangre, pixel.Color.Z * 0.65f);
        vec3 color = mix(barro, zona, Ajustes.Zonas);

        // 4. El ojo: el iris está donde la esfera mira hacia ti.
        vec3 alFrente = new vec3(0f, 0f, 1f);
        float limite = step(0.35f, ojo.Z);
        vec3 mirada = normalize(mix(alFrente, ojo, Ajustes.Seguir * limite));
        float lejos = acos(clamp(dot(normalize(pixel.Normal), mirada), -1f, 1f));
        float iris = smoothstep(0.5f, 0.46f, lejos);
        float pupila = smoothstep(0.23f, 0.19f, lejos);
        float aro = smoothstep(0.36f, 0.5f, lejos);
        vec3 blanco = new vec3(0.72f, 0.68f, 0.64f);
        vec3 tonoIris = new vec3(0.2f, 0.3f, 0.34f) * (1f - 0.7f * aro);
        vec3 globo = mix(blanco, tonoIris, iris);
        globo = globo * (1f - 0.95f * pupila);
        color = mix(color, globo, esOjo);

        // 5. Todo junto, con un brillo pequeño. En el ojo es más duro.
        vec3 tono = Tres(Ajustes.ColorLuz);
        vec3 cielo = new vec3(0.1f, 0.12f, 0.17f) * ((0.6f + 0.4f * n.Y) * aire);
        vec3 medio = normalize(luz + ojo);
        float dureza = mix(28f, 260f, esOjo);
        float brillo = pow(Saturar(dot(n, medio)), dureza) * mix(0.1f, 1.4f, esOjo) * directa;
        vec3 luces = tono * (directa * 1.9f) + new vec3(0.22f, 0.34f, 0.6f) * fria + cielo;
        vec3 salida = color * luces + tono * brillo;

        // 6. Las guías: cejas, mitad de los ojos, nariz, boca y el centro.
        float lineas = Linea(cara, 0.5f) + Linea(cara, 0.62f) + Linea(cara, 0.325f) + Linea(cara, 0.2f) + Linea(cara, 0.03f);
        float eje = smoothstep(0.006f, 0.003f, abs(pixel.Color.X - 0.5f));
        float delante = smoothstep(0f, 0.2f, pixel.Normal.Z) * (1f - esOjo);
        float guia = Saturar(lineas + eje) * delante * Ajustes.Guias;
        vec3 rosa = new vec3(1f, 0.35f, 0.55f);
        salida = mix(salida, rosa, guia * 0.9f);
        return new vec4(pow(salida, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

| Parte | Qué hace |
| --- | --- |
| 1 | Convierte la normal en dos ángulos y los redondea |
| 2 | La luz da vueltas. `Altura` la sube o la baja |
| 3 | Tres colores según la altura, y rojo donde hay sangre |
| 4 | Pinta el iris en la parte de la esfera que mira hacia ti |
| 6 | Dibuja una línea en cada medida |

**¿Qué son los planos?** Una cara tiene zonas que miran hacia el mismo lado: la frente, el lado de la nariz, debajo de la ceja. Al redondear los ángulos, todo lo que mira casi igual recibe la misma luz. Si esas zonas son claras, la cara se entiende desde lejos.

![La misma cara, con las normales redondeadas](../../assets/blender/head-planes.jpg)

**¿Cómo sigue el ojo a la cámara?** En una esfera, la normal de cada punto señala hacia fuera. El punto que mira hacia ti es aquel cuya normal apunta a la cámara. Ahí va el iris. No hace falta girar nada.

**¿Por qué la cara tiene tres colores?** En la frente hay poca sangre y mucho hueso. En el centro hay mucha. En la mandíbula, la piel es más gris. Es una diferencia pequeña. Sin ella, la piel parece plástico.

![Luz de lado y luz desde abajo](../../assets/blender/head-light.jpg)

### Míralo

1. Elige **Busto** y arrastra `heads.glb`.
2. Mueve `Girar` despacio. Busca bultos que no esperabas.
3. Baja `Altura` a -1. Con la luz desde abajo, la misma cara da miedo.
4. Sube `Planos` a 1. ¿Se entiende cada cara?
5. Sube `Guias` a 1 y compara a la niña con el hombre.
6. Sube `Zonas` y da la vuelta al modelo. Los ojos te siguen hasta donde pueden.

![La luz, los planos y las medidas](../../assets/blender/es/see-head.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| La frente es muy corta | Los ojos están arriba | Bájalos a la mitad |
| La cara es plana | La has hecho solo de frente | Gira cada pocas pasadas |
| El ojo parece pegado | No hay párpado encima | Saca el párpado de una copia del ojo |
| La boca parece una pegatina | Las esquinas no van hacia atrás | Empújalas con `G` de lado |
| El niño parece mayor | Tiene el puente de la nariz alto | Bájalo y llena las mejillas |
| Blender se para al pulsar `Ctrl + R` | La pieza estaba escalada y ha creado millones de vértices | `Ctrl + A`, **All Transforms**, antes de esculpir |
| La cara tiene bultos | Has puesto detalle muy pronto | Alisa y vuelve a los planos |

## Retos

1. Haz una cara asustada moviendo solo los párpados.
2. Cambia `0.62f` y `0.5f` en la parte 1. ¿Con cuántos planos deja de entenderse?
3. Haz que los ojos sigan a la luz en vez de a la cámara.
4. Haz a tu personaje con 20 años más, sin añadir arrugas.

## Archivos

- [head-start.blend](/assets/blender/files/head-start.blend): la masa, lista para esculpir.
- [head.blend](/assets/blender/files/head.blend): la cara antes de las orejas.
- [heads.blend](/assets/blender/files/heads.blend): las cuatro cabezas.
- [heads.glb](/assets/blender/files/heads.glb): para el visor.

## Explícalo tú

Alguien te enseña una cara que ha esculpido. Los ojos, la nariz y la boca están muy bien, pero algo falla. ¿Qué tres cosas comprobarías, y en qué orden?
