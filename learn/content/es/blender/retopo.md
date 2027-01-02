---
title: Retopología
summary: Convierte una escultura de 270 000 triángulos en una malla de 2 800 que se mueve mejor. El shader abre la boca y cierra los ojos de tres mallas para que veas cuál aguanta.
order: 38
part: Personajes y criaturas
---

**El problema:** la cabeza que esculpiste es bonita y no sirve para un juego. Tiene cientos de miles de triángulos, sin ningún orden. Si abres su boca, la cara se estira como una goma.

Hacer una malla nueva encima de la escultura se llama **retopología**. La escultura se queda como molde. La malla nueva es la que se mueve.

![La escultura, la malla limpia y una reducción automática](../../assets/blender/retopo-three.jpg)

## ¿Por qué no basta con quitar triángulos?

Blender tiene un modificador que lo hace solo. Pruébalo primero.

1. Abre [retopo-start.blend](/assets/blender/files/retopo-start.blend).
2. Añade un modificador **Decimate** (reducir).
3. Pon **Ratio** a `0.02`: queda el 2 % de los triángulos.
4. Acércate a la boca.

![Menos triángulos, pero en cualquier dirección](../../assets/blender/clips/c38-auto.mp4)

**¿Qué está mal?** Quieta, casi nada. Blender ha quitado los triángulos que menos se notan. Pero no sabe que ahí hay una boca. Los triángulos cruzan de un labio al otro.

| Uso | Qué conviene |
| --- | --- |
| Una estatua o una roca | **Decimate** o **QuadriFlow** |
| Un objeto que se ve de lejos | **Decimate** |
| Algo que se dobla: cara, manos, ropa | Retopología a mano |

## Una cara se dibuja con anillos

Pon un dedo en la esquina de tu ojo y parpadea. El músculo que cierra el ojo es un anillo. El de la boca también.

La malla tiene que seguir esos anillos. Cuando un anillo se cierra, sus aristas se acercan todas a la vez y la piel se pliega donde debe.

| Zona | Cómo van las aristas |
| --- | --- |
| Ojo | Cuatro anillos o más, uno dentro de otro |
| Boca | Cuatro anillos, y un corte entre los labios |
| Frente y mejillas | Una cuadrícula que une los anillos |
| Cráneo | Cuadros grandes: no se mueve |

**¿Por qué cuadrados y no triángulos?** Una fila de cuadrados tiene una dirección: puedes seguirla, elegirla con un clic y cortarla. Una de triángulos no lleva a ninguna parte. Al exportar, cada cuadrado se convierte en dos triángulos.

**¿Cuántos anillos necesita el ojo?** Más de los que parecen. El párpado cubre una bola. Con una sola fila de caras, al cerrarse la atraviesa en línea recta y el ojo se sale.

## El primer anillo

1. Añade un `mesh circle`. En el panel de abajo, pon **Vertices** a `16` y **Radius** a `0.015`.
2. Colócalo delante del ojo, en `0.0312`, `-0.082`, `0.161`, con `90` grados en X. Llámalo `Retopo`.
3. Entra con `Tab` y aplástalo con `S`, `Z`, `0.6`. Sal.
4. Añade un modificador **Mirror** con la escultura como **Mirror Object**.
5. Añade un modificador **Shrinkwrap** (envolver). Elige la escultura como **Target**.
6. Pon **Offset** a `0.0006` y **Snap Mode** en **Above Surface**.
7. Entra con `Tab`, pulsa `2` y `A`. Pulsa `E`, después `S`, y escribe `1.2`. Repite con `1.25` y `1.3`.

![Un círculo que se pega a la cara](../../assets/blender/clips/c38-eye.mp4)

**¿Qué hace Shrinkwrap?** Lleva cada vértice al punto más cercano de la escultura. Tú dibujas más o menos, y el modificador lo pega a la superficie.

**¿Por qué Above Surface y no On Surface?** Con **On Surface**, la malla queda justo a la misma altura que la escultura, y las dos se mezclan en la pantalla. **Above Surface** la deja un poco por encima.

**¿Por qué 16 vértices?** Porque el número del anillo decide el de todo lo demás. De cada vértice sale una línea hacia la cara. Con 32, la frente tendría el doble de caras sin necesitarlo.

## Unir los anillos

Haz lo mismo con la boca, con un anillo de 20 vértices. Después une los dos con filas de cuadrados. Cuando queda un hueco, Blender puede llenarlo.

1. Marca **In Front** y **Wireframe** en **Object Properties**, **Viewport Display**, para ver siempre la malla nueva.
2. Entra con `Tab`, pulsa `2` y elige el borde del hueco con `Alt` y clic.
3. Busca `grid fill` con `F3`.
4. Busca `smooth vertices` para repartir las caras.

![Un hueco de dieciséis aristas, lleno de cuadrados](../../assets/blender/clips/c38-fill.mp4)

**¿Cuándo funciona Grid Fill?** Cuando el borde tiene un número par de aristas. Con 15, sobra una, y no hay manera de llenarlo solo con cuadrados.

**¿Y si los números no coinciden?** Hace falta un vértice con cinco aristas en vez de cuatro. Se llama **polo**. No es un error: toda cara tiene algunos. Ponlos en la mejilla o en la frente, donde la piel se dobla poco.

## Lo que no se mueve, automático

El búho del capítulo 34 es una estatua. No necesita anillos.

1. Elige el búho y abre **Object Data Properties**.
2. En **Remesh**, pon **Voxel Size** a `0.005` y pulsa **Voxel Remesh**.
3. Hazlo veinte veces más grande: `S`, `20`, y `Ctrl + A`, **Scale**.
4. Elige **Quad** y pulsa **QuadriFlow Remesh**.
5. Marca **Smooth Normals**, pon **Number of Faces** a `3000` y pulsa **Remesh**.
6. Devuélvelo a su tamaño: `S`, `0.05`, y `Ctrl + A`, **Scale**.

![Cuadrados en todo el búho, sin dibujar ninguno](../../assets/blender/clips/c38-quad.mp4)

**¿Por qué hacerlo más grande?** **QuadriFlow** no acepta aristas muy cortas, de menos de una décima de milímetro. El búho mide 46 centímetros y tiene algunas. Si no lo agrandas, Blender avisa de que la malla no es correcta, aunque lo sea.

**¿Entonces por qué no usarlo también en la cara?** Los cuadrados siguen la forma, pero no saben qué parte se mueve. En el ojo salen filas que lo cruzan en vez de rodearlo.

## Abrir la malla

La malla limpia no tiene las cejas marcadas ni los pliegues. Los vas a guardar en una imagen, y para eso la malla necesita un UV.

1. Abre [head-clean.blend](/assets/blender/files/head-clean.blend), elige `Clean` y entra con `Tab`.
2. Pulsa `2` y elige la línea que sube por detrás de la oreja, con `Alt` y clic.
3. Con `Shift + Alt` y clic, suma la que rodea la parte de atrás y la de la otra oreja.
4. Busca `mark seam` con `F3`.
5. Ve a **UV Editing**, pulsa `A`, después `U`, y elige **Unwrap Minimum Stretch**.

![La cara queda entera, en una sola pieza](../../assets/blender/clips/c38-seams.mp4)

**¿Por qué la costura va detrás de la oreja?** Una costura se nota si la textura no coincide a los dos lados. Detrás de la oreja casi nadie mira, y el pelo la tapa.

## Pasar el detalle a una imagen

Es el horneado del capítulo 14, ahora con una escultura de verdad.

1. En **Render Properties**, abre **Bake** con el tipo **Normal**.
2. Marca **Selected to Active**. Pon **Extrusion** a `0.007` y **Max Ray Distance** a `0.02`.
3. Elige primero la escultura. Después, con `Ctrl` y clic, la malla limpia.
4. Pulsa **Bake**.
5. Esconde la escultura y cambia a **Material Preview**.

![La misma forma, con cien veces menos triángulos](../../assets/blender/clips/c38-bake.mp4)

![Sin la imagen y con ella](../../assets/blender/retopo-detail.jpg)

**¿Qué guarda y qué no guarda la imagen?** Guarda hacia dónde mira la superficie. No guarda su forma. De frente, la nariz parece perfecta. De perfil, el contorno sigue siendo el de la malla. Por eso la malla necesita suficientes caras en la nariz y en el mentón.

**¿Para qué sirve la distancia máxima?** Un rayo que sale del labio de arriba puede acabar en el de abajo. Con dos centímetros, no llega más lejos de lo que debe.

## Con shaders: una prueba de movimiento

Una malla no se juzga quieta. El shader de hoy mueve la mandíbula y los párpados de las tres cabezas a la vez, sin huesos.

| Dato | Para qué |
| --- | --- |
| Rojo | Cuánto sigue a la mandíbula |
| Verde | Cuánto cielo ve |
| Azul | Cuánto baja con el párpado |
| Segundo `U` | Qué malla es, y en qué lugar de su cara está cada esquina |
| Segundo `V` | De qué anillo es |

**¿De dónde salen esos números?** En la malla limpia se eligen con los anillos: el labio de abajo vale 1, el de arriba vale 0, y la mejilla queda entre los dos. Después se copian a las otras dos.

Exporta como `retopo.glb` y crea `Malla.cs`:

```csharp title="Malla.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesMalla
{
    public float Boca;         // ui: 0..1 default 0
    public float Parpado;      // ui: 0..1 default 0
    public float Hablar;       // ui: 0..1 default 0
    public float Detalle;      // ui: 0..1 default 1
    public float Lineas;       // ui: 0..1 default 1
    public float Anillos;      // ui: 0..1 default 1
}

// Lo mismo que Vertice, más el segundo UV.
public struct VerticeMalla
{
    [location(0)] public vec3 Position;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Color;
    [location(4)] public vec2 Uv1;
}

public struct PixelMalla
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Color;
    [location(4)] public vec2 Lados;
}

public struct PixelMallaIn
{
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Color;
    [location(4)] public vec2 Lados;
}

public class Malla : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesMalla Ajustes;

    [layout(0, 2)]
    protected sampler2D MapaNormal;

    // Gira un punto hacia abajo alrededor de un eje que va de lado a lado.
    protected static vec3 Girar(vec3 p, float altura, float fondo, float angulo)
    {
        float s = sin(angulo);
        float c = cos(angulo);
        float y = p.Y - altura;
        float z = p.Z - fondo;
        return new vec3(p.X, altura + y * c - z * s, fondo + y * s + z * c);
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

    [ShaderStage(Stage.Vertex)]
    public PixelMalla Vertex(VerticeMalla vertice)
    {
        // 1. Cuánto se abre la boca y cuánto baja el párpado. Con Hablar se mueven solos.
        float t = Datos.Time;
        float habla = Saturar(0.5f + 0.5f * sin(t * 5.2f) * sin(t * 1.9f + 0.6f));
        float guino = smoothstep(0.94f, 1f, sin(t * 1.7f));
        float boca = mix(Ajustes.Boca, habla, Ajustes.Hablar) * 0.3f * vertice.Color.X;
        float ojo = mix(Ajustes.Parpado, guino, Ajustes.Hablar) * 1.08f * vertice.Color.Z;

        // 2. La mandíbula gira cerca de la oreja. El párpado gira alrededor del centro del ojo.
        //    Los dos lugares están en las medidas del visor: centrado y con dos unidades de largo.
        vec3 p = Girar(vertice.Position, 0.0073f, -0.0134f, boca);
        vec3 n = Girar(vertice.Normal, 0f, 0f, boca);
        p = Girar(p, 0.0448f, 0.1899f, ojo);
        n = Girar(n, 0f, 0f, ojo);

        vec4 mundo = Datos.World * new vec4(p, 1f);
        PixelMalla pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(mundo);
        pixel.Normal = Tres(Datos.World * new vec4(n, 0f));
        pixel.Uv = vertice.Uv;
        pixel.Color = vertice.Color;
        pixel.Lados = new vec2(vertice.Uv1.X, 1f - vertice.Uv1.Y);
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelMallaIn pixel)
    {
        // 3. Cada cara guarda dos cosas juntas: qué es, y en qué lugar de la cara está el píxel.
        float tipo = floor(pixel.Lados.X * 0.5f);
        float grupo = floor(pixel.Lados.Y * 0.5f);
        vec2 lugar = new vec2(pixel.Lados.X - tipo * 2f, pixel.Lados.Y - grupo * 2f);
        float triangulo = step(3.5f, grupo);
        float anillo = grupo - triangulo * 4f;

        // 4. La normal: la del vértice, o la de la textura en la malla limpia.
        vec3 P = pixel.Punto;
        vec3 n = normalize(pixel.Normal);
        vec3 ojo = HaciaLaCamara(P);
        vec3 fina = LeerNormal(n, P, pixel.Uv);
        float limpia = step(0.5f, tipo) * step(tipo, 1.5f);
        n = normalize(mix(n, fina, limpia * Ajustes.Detalle));

        // 5. El color de cada cosa.
        vec3 barro = new vec3(0.52f, 0.42f, 0.37f);
        vec3 rosa = new vec3(0.85f, 0.25f, 0.42f);
        vec3 ambar = new vec3(0.9f, 0.58f, 0.18f);
        vec3 rojo = new vec3(0.2f, 0.04f, 0.04f);
        vec3 color = barro;
        float delOjo = step(0.5f, anillo) * step(anillo, 1.5f);
        float deBoca = step(1.5f, anillo) * step(anillo, 2.5f);
        color = mix(color, ambar, delOjo * Ajustes.Anillos * 0.75f);
        color = mix(color, rosa, deBoca * Ajustes.Anillos * 0.75f);
        color = mix(color, rojo, step(2.5f, anillo));
        vec3 blanco = new vec3(0.78f, 0.76f, 0.72f);
        vec3 iris = new vec3(0.16f, 0.3f, 0.33f);
        float esOjo = step(2.5f, tipo) * step(tipo, 3.5f);
        float frente = normalize(pixel.Normal).Z;
        vec3 globo = mix(blanco, iris, smoothstep(0.86f, 0.875f, frente));
        globo = globo * (1f - smoothstep(0.965f, 0.975f, frente) * 0.9f);
        color = mix(color, globo, esOjo);
        color = mix(color, blanco, step(3.5f, tipo));

        // 6. Una luz principal, otra fría detrás y el cielo.
        vec3 luz = HaciaLaLuz();
        vec3 atras = normalize(new vec3(-0.7f, 0.25f, -0.5f));
        float aire = pixel.Color.Y;
        float cielo = 0.6f + 0.4f * n.Y;
        vec3 luces = new vec3(1.25f, 1.12f, 1f) * (Saturar(dot(n, luz)) * (0.4f + 0.6f * aire));
        luces = luces + new vec3(0.3f, 0.42f, 0.6f) * (Saturar(dot(n, atras)) * aire);
        luces = luces + new vec3(0.17f, 0.18f, 0.22f) * (cielo * aire);
        vec3 medio = normalize(luz + ojo);
        float brillo = pow(Saturar(dot(n, medio)), 34f) * 0.12f * aire;
        vec3 salida = color * luces + brillo;

        // 7. Las líneas: cerca de un lado, el lugar vale casi 0 o casi 1.
        float ancho = max(fwidth(lugar.X), 0.0001f);
        float alto = max(fwidth(lugar.Y), 0.0001f);
        float suma = max(fwidth(lugar.X + lugar.Y), 0.0001f);
        float lado = min(lugar.X / ancho, lugar.Y / alto);
        float cuadro = min((1f - lugar.X) / ancho, (1f - lugar.Y) / alto);
        float diagonal = (1f - lugar.X - lugar.Y) / suma;
        lado = min(lado, mix(cuadro, diagonal, triangulo));
        float linea = (1f - smoothstep(0.4f, 1.3f, lado)) * step(tipo, 2.5f) * Ajustes.Lineas;
        vec3 tinta = new vec3(0.03f, 0.03f, 0.05f);
        salida = mix(pow(salida, new vec3(0.4545f, 0.4545f, 0.4545f)), tinta, linea * 0.7f);
        return new vec4(salida, 1f);
    }
}
```

| Parte | Qué hace |
| --- | --- |
| 1 | Calcula cuánto se abre la boca y cuánto baja el párpado |
| 2 | Gira cada vértice alrededor de un eje |
| 3 | Separa los números que viajan juntos |
| 4 | Lee la imagen, solo en la malla limpia |
| 7 | Dibuja las líneas de la malla |

**¿Por qué girar y no mover hacia abajo?** La mandíbula está sujeta cerca de la oreja, así que el mentón dibuja un arco. Si lo bajas en línea recta, la cara se alarga como si fuera de goma.

**¿Por qué hay que girar también la normal?** La normal dice hacia dónde mira la piel. Si el párpado baja y su normal no cambia, la luz sigue como antes y el movimiento parece falso.

**¿Cómo caben dos datos en un número?** El tipo de malla ocupa los números pares: 0, 2, 4. El lugar dentro de la cara va de 0 a 1 y se suma. Con `floor` recuperas el primero, y al restar queda el segundo.

**¿Por qué las líneas tienen siempre el mismo ancho?** `fwidth` dice cuánto cambia un valor de un píxel al siguiente. Al dividir entre él, la distancia queda en píxeles. De cerca o de lejos, la línea mide lo mismo.

![Solo la malla con anillos abre la boca](../../assets/blender/retopo-open.jpg)

### Míralo

1. Elige **Malla** y arrastra `retopo.glb`.
2. Sube `Boca` a 1. ¿Qué pasa en la primera y en la tercera?
3. Sube `Parpado` a 1. Fíjate en los anillos del ojo.
4. Sube `Hablar` a 1 y acércate a la del centro.
5. Baja `Lineas` y `Anillos` a 0. Después mueve `Detalle`.

![Tres mallas que hacen el mismo gesto](../../assets/blender/es/see-retopo.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| El ojo atraviesa el párpado | Hay pocos anillos | Añade uno con `Ctrl + R` |
| La boca se estira y no se abre | Los labios están unidos | Borra las caras entre los dos labios |
| **Grid Fill** da un error | El borde tiene un número impar | Añade o quita una arista |
| **QuadriFlow** dice que la malla no es correcta | Tiene aristas muy cortas | **Voxel Remesh**, y hazla veinte veces más grande |
| La malla nueva se ve a manchas | Está a la misma altura que la escultura | **Above Surface** y **In Front** |
| La imagen tiene zonas negras | El rayo no llega a la escultura | Sube **Extrusion** poco a poco |
| La nariz se ve plana de perfil | La imagen no cambia la forma | Añade caras a la nariz |
| El eje de giro está en otro sitio | El visor centra y escala el modelo | Usa las medidas del visor |

## Retos

1. Haz la retopología de una mano del capítulo 37. ¿Dónde pones los anillos?
2. Añade `Guino` para cerrar un solo ojo. ¿Qué dato te dice de qué lado estás?
3. Haz que la cabeza diga «a», «o» y «m» con distintos valores.
4. Reduce la malla limpia a 1 500 triángulos sin tocar los anillos.

## Archivos

- [retopo-start.blend](/assets/blender/files/retopo-start.blend): la escultura.
- [head-clean.blend](/assets/blender/files/head-clean.blend): la escultura y la malla limpia.
- [retopo.blend](/assets/blender/files/retopo.blend): las tres cabezas, con sus datos.
- [retopo.glb](/assets/blender/files/retopo.glb): para el visor.

## Explícalo tú

Tienes que hacer un guante que se cierra y una estatua de un guante. ¿Qué harías distinto en cada uno, y por qué?
