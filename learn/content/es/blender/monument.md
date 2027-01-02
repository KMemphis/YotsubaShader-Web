---
title: Arquitectura monumental
summary: Levanta el observatorio con una escalera, una torre torneada, doce columnas y una cúpula. Aprende qué hace que un edificio parezca enorme, y abre la cúpula con un shader.
order: 22
part: Entornos
---

**El problema:** en el plano del capítulo 17, el observatorio es un cilindro con una esfera encima. Si solo lo haces más grande, no parece más grande: parece un bote visto de cerca. ¿Qué tiene un edificio enorme que no tiene un juguete?

Hoy haces la escalera, la torre, las columnas y la cúpula. Al final, un shader la gira y la abre.

![El observatorio de noche y de día](../../assets/blender/monument-night.jpg)

## Qué hace que algo parezca enorme

El ojo no mide metros. **Compara.** Busca algo cuyo tamaño ya conoce y cuenta cuántas veces cabe.

![El mismo edificio, visto de dos maneras](../../assets/blender/monument-scale.jpg)

Es el mismo modelo. A la izquierda parece una maqueta. A la derecha impone. Cambian tres cosas:

| Qué | Maqueta | Edificio |
| --- | --- | --- |
| Altura de la cámara | Por encima | A la altura de los ojos: 1.6 m |
| Lente | Larga, 120 mm | Corta, 21 mm |
| Referencia | Una persona pequeña | Una persona cerca y escalones |

Y hay tres cosas que se modelan:

- **Piezas con medida humana.** Un escalón mide siempre 15 centímetros, también en un palacio. Una barandilla mide 90. Si haces los escalones de medio metro, el edificio encoge.
- **Detalle de tres tamaños.** Grande: la torre. Mediano: las columnas. Pequeño: los balaustres y las molduras. Un juguete solo tiene el grande.
- **Repetición.** Doce columnas iguales dejan contar. Una sola no dice nada.

**¿Por dónde se llega?** La escalera no está delante de la puerta. Está donde acaba la calle, a un lado. El jugador sube, ve la torre de lado y gira. Así ve que es redonda antes de entrar.

## La escalera

La rampa del capítulo 17 subía 3 metros en 6. ¿Cuántos escalones son? 3 entre 0.15 son **20**. Y 6 entre 20 son **0.3** de fondo. Es justo una escalera cómoda.

1. Abre `place.blend` y borra `Ramp`, `Tower` y `Dome`, o trabaja en un archivo nuevo con una caja de 13 por 12 por 3. Aquí, el centro de la torre es el punto `0`, `0`.
2. Añade un cubo de `4`, `0.31`, `0.15` en `-3.5`, `-12.85`, `0.075`. Llámalo `Stairs` y aplica la escala.
3. Añade un **Array** con método **Offset** y **Count** `20`. Pon `0`, `0.3` y `0.15`.
4. Añade el lateral: un cubo de `0.4`, `6.1`, `0.45` en `-1.3`, `-9.95`, `0.225`. Llámalo `Side` y aplica la escala.
5. Entra con `Tab`, pulsa `2`, elige la arista de arriba que toca la terraza y pulsa `G`, `Z`, `2.9` y `Enter`.

![Veinte escalones de uno](../../assets/blender/clips/c22-steps.mp4)

**¿Por qué 0.31 de fondo, si avanza 0.3?** Ese centímetro se mete debajo del siguiente escalón. Sin él, se vería una línea de luz entre los dos.

**¿Por qué aplicar la escala?** El **Array** mide en el espacio del objeto. Si su escala es 0.15, mueve 0.15 veces lo que escribes, y la escalera sale plana.

## La torre: dibuja medio perfil

Todo lo que es redondo se puede dibujar como una línea y darle una vuelta. Es lo que hace un torno de alfarero con el barro. En Blender, el modificador se llama **Screw**.

1. Añade un `mesh plane`. Llámalo `Tower`. Entra con `Tab`, pulsa `1`, `M` y elige **At Center**. Queda un solo punto.
2. Pulsa `G`, `X`, `3.95` y `Enter`. Después `G`, `Z`, `3` y `Enter`.
3. Dibuja el perfil con `E`. Cada vez, un eje y un número:

| Pulsa | Qué dibujas |
| --- | --- |
| `E`, `Z`, `0.8` | La base |
| `E`, `X`, `-0.45` | Su borde de arriba |
| `E`, `Z`, `7.5` | La pared |
| `E`, `X`, `0.8` | Sale por encima de las columnas |
| `E`, `Z`, `1.25` | El friso |
| `E`, `X`, `0.45` | Sale la cornisa |
| `E`, `Z`, `0.8` | Su canto |
| `E`, `X`, `-1.25` | Vuelve hacia dentro |

4. Sal con `Tab`. Añade un **Screw** y pon `48` en **Steps Viewport** y en **Render**.
5. Pulsa `F3` y escribe `shade auto smooth`.

![Una línea da la vuelta y es una torre](../../assets/blender/clips/c22-drum.mp4)

**¿Alrededor de qué gira?** Del punto de origen. Por eso mueves el punto en **Edit Mode**: el origen se queda en el centro de la torre.

**¿Por qué 48 pasos?** La torre mide 23 metros de vuelta. Con 48, cada cara mide medio metro. Con 16 se verían las esquinas en el borde. Más de 64 no se nota.

Cuando lo tengas, afina el perfil. Las molduras son más puntos en la misma línea. Si la cambias, la torre entera cambia.

## Las columnas

Una columna que es un cilindro perfecto parece débil. Las antiguas son rectas en el primer tercio y después adelgazan. El ojo lo lee como fuerza.

1. Añade un cilindro de `0.6`, `0.6`, `6.8` en `3.9`, `0`, `7.5`. Llámalo `Columns`.
2. Pulsa `/`. Se queda solo en la vista, y nada lo tapa.
3. Pulsa `Ctrl + A` y elige **All Transforms**. Entra con `Tab`, pulsa `Ctrl + R`, clic y `Esc`. Después `G`, `Z`, `-1.1` y `Enter`.
4. Pulsa `3`, elige la cara de arriba y pulsa `S`, `0.84` y `Enter`. Sal con `Tab` y pulsa `/` otra vez.
5. Añade un **Array** con **Shape** en **Circle** y **Count** en `12`.
6. Pulsa `R`, `Z`, `15` y `Enter`. Así queda un hueco delante, para la puerta.

![Doce columnas alrededor](../../assets/blender/clips/c22-column.mp4)

**¿Por qué giras 15 grados?** Doce columnas están separadas 30 grados. Media separación son 15. Una columna no debe quedar nunca delante de una puerta: en los edificios antiguos siempre hay un número par.

## La cúpula

1. Añade un `mesh uv sphere` de `7.4`, `7.4`, `8.2` en `0`, `0`, `14.1`. Llámalo `Dome`.
2. Mira de frente. Entra con `Tab` y pulsa `1` y `Alt + Z`. Con `B`, encierra la mitad de abajo. Pulsa `X` y elige **Vertices**.
3. Pulsa `Alt + Z`, sal con `Tab` y aplica `shade auto smooth`.
4. Añade un **Solidify** con **Thickness** `0.1`.
5. Añade un cubo de `1.5`, `4`, `4.5` en `0`, `-2.2`, `16.6`. Llámalo `Slit`.
6. Elige la cúpula y añade un **Boolean**. En **Object**, elige `Slit`. Después esconde `Slit` con `H`.
7. Añade el telescopio: un cilindro de `0.9`, `0.9`, `4.8` en `0`, `-1.5`, `16.1`, con giro `45`, `0`, `0`.

![Media esfera, un corte y un telescopio](../../assets/blender/clips/c22-dome.mp4)

**¿Por qué 8.2 de alto y no 7.4?** Una cúpula algo más alta que media esfera se ve mejor desde abajo. Desde el suelo, media esfera perfecta parece aplastada.

**¿Por qué Solidify antes que Boolean?** El corte enseña el grosor. Sin grosor, la cúpula parece de papel.

Para que pueda abrirse, las puertas son dos trozos aparte. Copia las caras de la cúpula que cubren el corte, sepáralas con `P`, y haz cada mitad un 3 por ciento más grande. Son las que va a mover el shader.

## Viste la torre con la lámina

Usa `trim-normal` y `trim-data` del capítulo anterior. Solo hay una regla nueva.

**¿Qué pasa cuando la tira da la vuelta entera?** El final tiene que coincidir con el principio. La vuelta del friso mide 27.02 metros, y el cielo se repite cada metro. 27.02 no es justo: se vería media luna cortada. Estira la UV a **27**. Son dos centímetros en 27 metros, y no se notan.

**¿Y en lo alto?** El friso de la torre está a 12 metros. Una estrella de 30 centímetros casi no se ve desde el suelo. Ahí, usa la tira al **doble**. Los constructores antiguos también hacían más grande lo que iba más alto.

| Pieza | Cómo |
| --- | --- |
| Balaustres | Un perfil con **Screw** de 6 pasos y un **Array** cada 0.32 |
| Ventanas | El hueco de las casas, con un arco. Una cada 30 grados |
| Portal | El del capítulo 21, con `append`, en un cuerpo que sale de la torre |
| Nervios de la cúpula | Una tira fina de caras, con un **Array** en círculo |

El observatorio tiene 34 500 triángulos. De ellos, 18 000 son balaustres: el detalle pequeño es el que cuesta. En el capítulo 63 los cambiarás por otros más simples cuando estén lejos.

## Con shaders: la cúpula se mueve

Hasta ahora, casi todo lo has hecho en `Fragment`, que decide colores. Pero el visor también ejecuta `Vertex`, una vez por vértice, y ahí puedes **mover el modelo**.

**¿Cómo gira solo la cúpula, si todo es un objeto?** Pregunta por la posición. Lo que está por encima de 14 metros y a menos de 4 del centro, gira. El resto se queda.

**¿Y las puertas?** Necesitan girar hacia lados distintos. El shader tiene que saber cuál es cuál. Podrías usar otro color, pero ya no quedan. Queda la **UV**: en las puertas no hay adornos, así que sus U están libres. Pon U `0` en una y U `1` en la otra.

**¿Basta con mover los puntos?** No. Cada punto tiene una **normal**, la dirección a la que mira. Si giras la cúpula y no la normal, la luz se queda pegada y parece pintada.

**¿Cómo ayuda la niebla a que se vea enorme?** Entre tú y algo lejano hay aire, y el aire tapa un poco. Cuanto más lejos, más tapa. Si la base se pierde en la niebla, el ojo entiende que es muy grande.

Prepara el modelo:

1. Pinta como en el portal. Además, el cobre de `FF00FF`, el suelo de `00FFFF` y las dos puertas de `FFFFFF`.
2. Pon las U de las puertas: en el editor de UV, elige las caras de una y pulsa `S`, `X`, `0`, `Enter`. Muévelas a `0`. Haz lo mismo con la otra, en `1`.
3. Aplica los modificadores, conecta `trim-data` a **Base Color** y exporta como `observatory.glb`.

Crea `Observatorio.cs`:

```csharp title="Observatorio.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesObservatorio
{
    public float Giro;          // ui: 0..1 default 0
    public float Apertura;      // ui: 0..1 default 0.8
    public float Niebla;        // ui: 0..1 default 0.6
    public float Noche;         // ui: 0..1 default 0.75
    public float Ventanas;      // ui: 0..1 default 0.6
    public vec4 ColorNiebla;    // ui: color default 0.36,0.46,0.68
}

public class Observatorio : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesObservatorio Ajustes;

    // Rojo: altura. Verde: abierto o hueco. Azul: dónde va el oro.
    [layout(0, 2)]
    protected sampler2D MapaDatos;

    [layout(0, 3)]
    protected sampler2D MapaNormal;

    // Un metro en el visor: 2 / 20.26.
    protected const float Metro = 0.0987f;

    // La altura, en metros, donde empieza la parte que gira.
    protected const float Eje = 14f;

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

    // Del visor a los metros de Blender, y al revés.
    protected static vec3 EnMetros(vec3 p)
    {
        return new vec3(p.X, -p.Z, p.Y) / Metro + new vec3(0f, -4.9f, 10.13f);
    }

    protected static vec3 EnVisor(vec3 q)
    {
        vec3 r = (q - new vec3(0f, -4.9f, 10.13f)) * Metro;
        return new vec3(r.X, r.Z, -r.Y);
    }

    // Gira un punto alrededor del eje vertical.
    protected static vec3 Girar(vec3 q, float angulo)
    {
        float c = cos(angulo);
        float s = sin(angulo);
        return new vec3(q.X * c - q.Y * s, q.X * s + q.Y * c, q.Z);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        // 1. ¿Este vértice es de la cúpula? Está por encima del eje y cerca del centro.
        vec3 q = EnMetros(vertice.Position);
        float radio = length(new vec2(q.X, q.Y));
        float gira = step(Eje, q.Z) * step(radio, 4f);

        // 2. Las dos puertas: blancas. La U dice cuál es: 0 va a un lado y 1 al otro.
        float puerta = step(1.5f, vertice.Color.X * vertice.Color.Z + vertice.Color.Y);
        float lado = vertice.Uv.X * 2f - 1f;
        float angulo = Ajustes.Giro * 6.2832f + puerta * lado * Ajustes.Apertura * 0.25f;

        // 3. Gira el punto y también su normal, o la luz no cambiaría.
        vec3 girado = Girar(q, angulo * gira);
        vec3 n = vertice.Normal;
        vec3 nGirada = Girar(new vec3(n.X, -n.Z, n.Y), angulo * gira);
        Vertice copia = vertice;
        copia.Position = EnVisor(girado);
        copia.Normal = new vec3(nGirada.X, nGirada.Z, -nGirada.Y);
        return Colocar(copia);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // 4. El punto en metros y el material según el color pintado.
        vec3 P = pixel.Punto;
        vec3 q = EnMetros(P);
        float rojo = step(0.5f, pixel.Color.X);
        float verde = step(0.5f, pixel.Color.Y);
        float azul = step(0.5f, pixel.Color.Z);
        float piedra = verde * (1f - rojo) * (1f - azul);
        float madera = verde * rojo * (1f - azul);
        float pintado = azul * (1f - rojo) * (1f - verde);
        float cristal = rojo * (1f - verde) * (1f - azul);
        float cobre = rojo * azul;
        float suelo = verde * azul * (1f - rojo);

        // 5. Los adornos, con la misma lámina del portal.
        vec3 datos = Tres(texture(MapaDatos, pixel.Uv));
        vec3 camara = HaciaLaCamara(P);
        vec3 lisa = normalize(pixel.Normal);
        float dentro = cobre * step(dot(lisa, camara), 0f);
        vec3 tallada = LeerNormal(lisa, P, pixel.Uv);
        vec3 n = normalize(mix(lisa, tallada, piedra));
        float abierto = mix(1f, datos.Y, piedra);
        float oro = step(0.5f, datos.Z) * piedra;

        // 6. Los colores. El cobre viejo es verde, con regueros más oscuros que bajan.
        float vuelta = atan(q.Y, q.X) * 3.6f;
        float grandes = Manchas(new vec2(q.X + q.Y, q.Z) * 0.55f);
        float finas = Manchas(new vec2(q.X - q.Y, q.Z) * 4f);
        float manchas = grandes * 0.6f + finas * 0.4f;
        float reguero = Manchas(new vec2(vuelta * 5f, q.Z * 0.5f));
        vec3 color = new vec3(0.52f, 0.43f, 0.33f) * (0.75f + manchas * 0.4f);
        color = mix(color, new vec3(0.55f, 0.52f, 0.47f) * (0.7f + manchas * 0.45f), piedra);
        color = mix(color, new vec3(0.2f, 0.19f, 0.17f) * (0.7f + manchas * 0.5f), suelo);
        color = mix(color, new vec3(0.12f, 0.34f, 0.29f) * (0.55f + reguero * 0.75f), cobre);
        color = mix(color, new vec3(0.07f, 0.17f, 0.19f), pintado);
        color = mix(color, new vec3(0.16f, 0.09f, 0.045f), madera);
        color = mix(color, new vec3(0.85f, 0.52f, 0.15f), oro);
        color = color * (1f - smoothstep(0.1f, 0.8f, 1f - abierto) * 0.7f);

        // 7. La luna o el sol, y el cielo.
        vec3 luz = HaciaLaLuz();
        float suave = max(dot(n, luz), 0f);
        float brillo = pow(max(dot(n, normalize(luz + camara)), 0f), 50f);
        vec3 deDia = new vec3(1.25f, 1.12f, 0.92f);
        vec3 deNoche = new vec3(0.2f, 0.27f, 0.45f);
        vec3 tonoLuz = mix(deDia, deNoche, Ajustes.Noche);
        vec3 salida = color * tonoLuz * (suave + (0.3f + 0.2f * n.Y) * abierto);
        float metal = max(max(oro, cobre * 0.5f), madera * step(19.9f, q.Z));
        salida = salida + tonoLuz * new vec3(1f, 0.75f, 0.45f) * (metal * (brillo * 1.2f + 0.12f));

        // 8. Cada ventana decide si está encendida. Por dentro, la cúpula tiene una luz roja.
        float hueco = floor((atan(q.Y, q.X) + 1.8326f) / 0.5236f) + step(8f, q.Z) * 17f;
        float encendida = step(Azar(new vec2(hueco, 3.7f)), Ajustes.Ventanas);
        float lente = cristal * step(Eje, q.Z);
        vec3 ventana = mix(tonoLuz * 0.22f, new vec3(1f, 0.62f, 0.26f) * (0.35f + Ajustes.Noche * 0.8f), encendida);
        ventana = mix(ventana, new vec3(0.35f, 0.7f, 1f) * (0.4f + Ajustes.Noche * 0.6f), lente);
        salida = mix(salida, ventana, cristal);
        vec3 taller = new vec3(0.62f, 0.13f, 0.06f) * (0.35f + 0.65f * smoothstep(18.5f, 14f, q.Z));
        salida = mix(salida, taller, dentro);

        // 9. La niebla: más densa abajo y más densa lejos. Se mueve despacio.
        float viento = Datos.Time * 0.12f;
        float nubes = Manchas(new vec2(q.X * 0.22f + viento, q.Y * 0.22f + q.Z * 0.5f)) * 0.65f + Manchas(new vec2(q.X * 0.6f - viento, q.Z * 0.9f + q.Y * 0.3f)) * 0.35f;
        float abajo = exp(-max(q.Z, 0f) / (2.2f + nubes * 3.5f));
        float fondo = smoothstep(-10f, 6f, q.Y) * 0.35f;
        float niebla = Saturar((abajo * (0.5f + nubes * 0.8f) + fondo) * Ajustes.Niebla * 1.25f);
        vec3 tonoNiebla = Tres(Ajustes.ColorNiebla) * mix(1.5f, 0.42f, Ajustes.Noche);
        salida = mix(salida, tonoNiebla, niebla * (1f - cristal * encendida * 0.6f));
        return new vec4(pow(salida, new vec3(0.66f, 0.66f, 0.66f)), 1f);
    }
}
```

Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| `EnMetros` y `EnVisor` | Pasan de los ejes del visor a los de Blender, y al revés |
| 1 | Decide si el vértice gira, por su altura y su distancia al centro |
| 2 | Reconoce las puertas y suma o resta su ángulo |
| 3 | Gira el punto y la normal. Trabaja en una copia, porque la entrada no se puede cambiar |
| 6 | Regueros verdes: manchas estiradas de arriba abajo |
| 8 | Da un número a cada ventana y otro a la cúpula por dentro |
| 9 | La niebla suma dos cosas: lo bajo y lo lejano |

**¿Por qué las puertas giran y no se deslizan?** En una cúpula, deslizar hacia un lado **es** girar. El punto se mueve sobre la curva y nunca se separa de ella.

**¿Cómo sabe que está viendo el interior?** La cara mira hacia fuera. Si la cámara está del otro lado, el producto de las dos direcciones es negativo. Ahí pinta la luz roja que usan los astrónomos para no deslumbrarse.

### Míralo

1. Elige **Observatorio** y arrastra `observatory.glb`.
2. Mueve `Apertura` de 0 a 1. Mira el telescopio.
3. Mueve `Giro`. La luz resbala por la cúpula: las normales giran bien.
4. Sube `Niebla` a 1 y bájala a 0. Compara el tamaño que te parece que tiene.
5. Baja `Ventanas`. Se apagan una a una.
6. Pon `Noche` en 0.

![La cúpula gira y se abre](../../assets/blender/es/see-monument.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| El edificio parece una maqueta | Faltan piezas de medida humana | Escalones de 0.15 y barandillas de 0.9 |
| La escalera sale casi plana | La escala no está aplicada | `Ctrl + A` y **Scale** antes del **Array** |
| La torre sale como un anillo muy ancho | Moviste el objeto en lugar del punto | El punto se mueve en **Edit Mode** |
| La torre se ve negra por fuera | Las normales miran hacia dentro | En **Screw**, abre **Normals** y marca **Flip** |
| Hay una estrella cortada en la torre | La vuelta no mide un número entero | Ajusta la UV a 27 |
| La luz no cambia al girar | Falta girar la normal | Gírala con el mismo ángulo |

## Retos

1. Cambia los escalones a 0.3 de alto, con la mitad de copias. Mira el edificio desde abajo. ¿Qué ha pasado con su tamaño?
2. Haz una torre cuadrada con el mismo perfil. Pista: **Screw** con 4 pasos.
3. Haz que `Giro` avance solo, muy despacio, con `Time`.
4. En el shader, abre las puertas solo cuando `Noche` sea mayor que 0.5.

## Archivos

- [observatory.blend](/assets/blender/files/observatory.blend): el observatorio, con cada parte separada.
- [observatory.glb](/assets/blender/files/observatory.glb): para el visor.

## Explícalo tú

Un amigo ha hecho un castillo y dice que le ha quedado pequeño, así que lo ha escalado al doble. Explícale por qué sigue pareciendo pequeño y qué cambiarías tú.
