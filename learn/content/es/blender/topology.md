---
title: Topología limpia y normales
summary: Pon un círculo en un cuadrado sin estropear la malla, repara un modelo roto y haz un reloj que da la hora.
order: 9
part: Fundamentos
---

**El problema:** a veces un modelo se ve bien en Blender y mal en el visor. Tiene manchas oscuras, un agujero que no debería estar o una cara que desaparece. Casi siempre la causa es la misma: la malla está sucia.

En este capítulo haces un reloj de mesa con una malla limpia, y aprendes a encontrar y arreglar los fallos de cualquier modelo.

![El reloj terminado y sus normales](../../assets/blender/clock-shader.jpg)

## Qué es una malla limpia

La **topología** es la forma en que están conectados los vértices, las aristas y las caras. Dos modelos pueden tener la misma forma y una topología distinta.

| Tipo de cara | Lados | Cuándo sirve |
| --- | --- | --- |
| Quad | 4 | Casi siempre: se corta, se suaviza y se anima bien |
| Triángulo | 3 | En zonas planas o escondidas |
| N-gon | 5 o más | Solo en caras planas que no vas a suavizar |

Mira la misma idea hecha de dos maneras. A la izquierda, el agujero se hizo con un Boolean, y la cara de delante quedó con 17 puntos en el borde. A la derecha, todo son quads.

![La misma subdivisión sobre una malla sucia y una limpia](../../assets/blender/clips/c09-ngon.mp4)

**¿Por qué pasa?** La subdivisión divide cada cara en trozos de cuatro lados. Con un quad sabe por dónde cortar. Con una cara enorme tiene que llevar todos los cortes a un solo punto, y la forma se rompe.

**¿Entonces el Boolean está mal?** No. En el telescopio funcionó, porque no llevaba subdivisión. Pregúntate siempre qué va a pasar después con la malla.

## Un círculo dentro de un cuadrado

Este problema sale todo el tiempo: relojes, botones, ventanas redondas, ojos. La idea es preparar una **cuadrícula** y convertir su centro en un círculo.

Empieza en un archivo vacío y guárdalo como `clock.blend`.

1. Añade un `mesh cube` de `0.2`, `0.1` y `0.24`. En **Location**, escribe `0`, `0` y `0.145`. Aplica la escala.
2. Pulsa `Tab`. Haz tres cortes verticales con `Ctrl + R` y la rueda, y otros tres horizontales. La cara de delante tiene ahora 16 cuadrados.
3. Pulsa `3` y elige los cuatro cuadrados del centro.
4. Pulsa `F3`, escribe `boundary of selected` y pulsa `Enter`. Queda elegido solo el contorno: ocho puntos.
5. Pulsa `Shift + Alt + S`, `1` y `Enter`. Es **To Sphere**: pone todos los puntos a la misma distancia del centro.
6. Pulsa `S`, `1.15` y `Enter`. El círculo tiene un radio de unos 7.7 centímetros.

![De cuadrícula a círculo](../../assets/blender/clips/c09-grid.mp4)

**¿Por qué elegir solo el contorno?** Porque el punto del centro también se movería para ponerse a la misma distancia, y la cara dejaría de ser plana.

**¿Ocho puntos bastan?** Aquí sí, porque un aro redondo va a tapar el borde. Si el borde se viera, usarías una cuadrícula con más cortes.

## El hueco y el arco

1. Pulsa `3` y elige otra vez las cuatro caras del centro. Pulsa `E`, `-0.012` y `Enter`. Con un número negativo, la cara entra.
2. Pulsa `2`. Elige las dos aristas de arriba que están a los lados del centro. Pulsa `G`, `Z`, `0.0375` y `Enter`.
3. Elige la arista de arriba del centro. Pulsa `G`, `Z`, `0.05` y `Enter`. La parte de arriba queda en arco.
4. Sal con `Tab`. Añade un **Bevel** de `0.005` con `2` segmentos, pulsa `Ctrl + 2` y aplica `shade smooth`. Llámalo `Body`.

![El hueco, el arco y los bordes suaves](../../assets/blender/clips/c09-hole.mp4)

Los cortes de la cuadrícula han servido dos veces: para el círculo y para el arco. Una malla ordenada te da puntos donde los necesitas.

## La esfera y el aro

1. Añade un `mesh cylinder` de `0.14`, `0.14` y `0.004`. En **Location**, escribe `0`, `-0.04` y `0.145`. En **Rotation X**, escribe `90`. Llámalo `Dial`.
2. Añade un `curve circle` en `0`, `-0.05` y `0.145`, con **Rotation X** en `90`. Pulsa `Tab`, `S`, `0.072`, `Enter` y `Tab`.
3. En **Bevel**, escribe `0.0055` en **Depth**. Llámalo `Ring`.

![La esfera del reloj y su aro](../../assets/blender/clips/c09-dial.mp4)

## Las doce marcas

1. Añade un `mesh cube` de `0.005`, `0.002` y `0.012` en `0`, `-0.043` y `0.201`. **Aplica la escala** y llámalo `Marks`.
2. Elige la esfera. Pulsa `F3`, escribe `cursor to selected` y pulsa `Enter`. El cursor 3D va al centro del reloj.
3. Elige la marca. Pulsa `F3`, escribe `origin to 3d` y pulsa `Enter`. Ahora su origen es el centro del reloj.
4. Añade un **Array**. En **Shape**, elige **Circle**. En **Count**, escribe `12`. En **Central Axis**, elige **Y**.

![Una marca y once copias](../../assets/blender/clips/c09-marks.mp4)

Si no aplicas la escala, el círculo sale aplastado. El Array gira las copias dentro del espacio del objeto, y ese espacio está estirado.

## Las agujas

1. Añade un `mesh cube` de `0.006`, `0.002` y `0.036` en `0`, `-0.046` y `0.159`. Llámalo `Hour`.
2. Añade otro de `0.004`, `0.002` y `0.052` en `0`, `-0.049` y `0.167`. Llámalo `Minute`.
3. Añade un `mesh uv sphere` de `0.01` por cada lado en `0`, `-0.05` y `0.145`. Aplica `shade smooth` y llámalo `Pin`.

![Las dos agujas, a las doce](../../assets/blender/clips/c09-hands.mp4)

**¿Por qué las dos miran a las doce?** Porque las va a girar el shader. Si el modelo empieza siempre en cero, el ángulo que calculas es directamente la hora.

## La base

1. Añade un `mesh cube` de `0.25`, `0.14` y `0.025` en `0`, `0` y `0.0175`. Aplica la escala y llámalo `Base`.
2. Con la base elegida, pulsa `Shift` y clic en el cuerpo. Pulsa `F3` y escribe `copy modifiers`. La base recibe el mismo Bevel y la misma subdivisión.
3. Añade un `mesh uv sphere` de `0.024`, `0.024` y `0.014` en `0.1`, `-0.05` y `0.004`. Aplica la escala y llámalo `Feet`.
4. Añade un **Mirror** con el cuerpo en **Mirror Object**, en **X** y en **Y**.

![La base y sus cuatro pies](../../assets/blender/clips/c09-base.mp4)

## Las normales

Una **normal** es la dirección hacia la que mira una superficie. El shader la usa para calcular la luz. Hay dos cosas que pueden ir mal.

**Primera: la normal mira hacia dentro.** Cada cara tiene un lado de fuera y uno de dentro. Si está al revés, la luz se calcula al contrario. Además, muchos motores no dibujan el lado de dentro, así que la cara desaparece.

**Segunda: la normal está bien, pero el sombreado no.** Una cara plana tiene la misma normal en todos sus puntos. Con `shade smooth`, cada vértice guarda la **media** de las normales de sus caras, y el resto se mezcla entre un vértice y otro. Por eso una bola con pocas caras parece redonda.

| Sombreado | La normal de un vértice | Para |
| --- | --- | --- |
| Flat | La de cada cara | Madera cortada, piedra, cristales |
| Smooth | La media de sus caras | Tela, piel, metal redondeado |
| Auto Smooth | La media, si el ángulo es pequeño | Objetos con bordes duros y zonas curvas |

**¿Por qué salen manchas en las esquinas de un cubo suave?** Porque en la esquina la media mira en diagonal, y esa dirección se reparte por toda la cara. El Bevel lo arregla: pone caras pequeñas en el borde y el cambio ocurre solo ahí.

## Repara un modelo roto

Descarga `clock-broken.blend`. Es el cuerpo del reloj con cuatro fallos muy comunes. Antes de tocar nada, mira qué ves raro.

1. Al lado del botón de **Overlays**, abre la flecha. Marca **Face Orientation** y **Statistics**. Las caras que miran hacia dentro salen en rojo.
2. Entra con `Tab` y pulsa `A`. Pulsa `M` y elige **By Distance**. Une los puntos que están en el mismo sitio. Abajo, Blender dice cuántos ha quitado.
3. Pulsa `F3` y escribe `delete loose`. Borra los puntos sueltos, que no forman ninguna cara.
4. Pulsa `3` y `Alt + A`. Pulsa `F3` y escribe `interior faces`. Elige las caras que están dentro del modelo. Pulsa `X` y elige **Faces**.
5. Pulsa `A` y `Shift + N`. Blender calcula otra vez hacia dónde mira cada cara. Ya no hay rojo.

![Los cuatro fallos y su arreglo](../../assets/blender/clips/c09-fix.mp4)

**¿Por qué las normales van al final?** Para saber qué es fuera y qué es dentro, Blender necesita una forma cerrada. Con puntos dobles o caras interiores se puede equivocar.

Haz estos cuatro pasos siempre que bajes un modelo de internet o que algo se vea raro. Tardas menos de un minuto.

## Con shaders: un revisor de modelos

**¿Qué quiero ver?** Las caras que están al revés, en cualquier modelo, sin abrir Blender.

- **¿Cómo sé que una cara está al revés?** Si la veo, su lado de fuera tiene que mirar hacia mí. Si su normal mira hacia el otro lado, algo está mal.
- **¿Qué cálculo dice eso?** El `dot` entre la normal y la dirección a la cámara. Si es negativo, miran en sentidos contrarios.

Crea `Revisor.cs`:

```csharp title="Revisor.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesRevisor
{
    public float Colores;   // ui: 0..1 default 0
}

public class Revisor : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesRevisor Ajustes;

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
        float haciaMi = dot(n, HaciaLaCamara(pixel.Punto));

        // 1. Gris con luz, o cada dirección con su color.
        vec3 gris = new vec3(0.55f, 0.55f, 0.58f) * (0.25f + max(dot(n, HaciaLaLuz()), 0f) * 0.75f);
        vec3 direccion = n * 0.5f + new vec3(0.5f, 0.5f, 0.5f);
        vec3 color = mix(gris, direccion, Ajustes.Colores);

        // 2. Si veo esta cara, su normal tiene que mirar hacia mí. Si no, está al revés.
        float alReves = step(haciaMi, -0.12f);
        return new vec4(mix(color, new vec3(0.95f, 0.08f, 0.06f), alReves), 1f);
    }
}
```

El límite es `-0.12` y no `0`. En los bordes de una forma redondeada, la normal mezclada puede pasar un poco al otro lado sin que haya ningún fallo.

1. Elige **Revisor** y exporta el modelo roto como `clock-broken.glb`. Arrástralo al visor.
2. Las caras rojas son las que miran hacia dentro.
3. Sube `Colores` a 1. Cada dirección tiene un color: rojo a la derecha, verde arriba y azul hacia delante. Los cambios de color bruscos son bordes duros.
4. Arrastra ahora `clock.glb`. No hay rojo intenso en ninguna parte.

![El modelo roto y el reparado en el Shader Viewer](../../assets/blender/es/see-check.mp4)

Guarda este shader. Puedes usarlo con cada modelo que hagas.

## Con shaders: un reloj que funciona

**¿Qué quiero ver?** Un reloj de madera y latón con las agujas en movimiento.

- **¿Qué se mueve?** Dos piezas, y cada una a su velocidad. Una da una vuelta en 12 horas y la otra en una.
- **¿Cómo sabe el vértice en qué aguja está?** Por su color.
- **¿Cuántas cosas tengo que distinguir?** Seis. Con tres números de 0 o 1 hay ocho combinaciones, así que caben.

| Pieza | Rojo | Verde | Azul | Hex |
| --- | --- | --- | --- | --- |
| `Wood`: cuerpo y base | 0 | 0 | 0 | `000000` |
| `Brass`: aro, pies y centro | 0 | 1 | 0 | `00FF00` |
| `Dial`: la esfera | 1 | 1 | 0 | `FFFF00` |
| `Marks`: las marcas | 1 | 1 | 1 | `FFFFFF` |
| `Hour`: la aguja de las horas | 0 | 1 | 1 | `00FFFF` |
| `Minute`: el minutero | 1 | 0 | 1 | `FF00FF` |

Fíjate en el orden: todo lo oscuro lleva azul. Así, el shader decide si algo es oscuro con un solo número.

Guarda una copia como `clock-final.blend`. Pasa todo a malla con `visual geometry`, une las piezas de cada material y pinta cada una con su color.

![Unir y pintar las piezas](../../assets/blender/clips/c09-paint.mp4)

Exporta con el nombre `clock.glb`. El centro del giro se calcula como en el farol. El reloj mide 0.314 de alto y su mitad está a 0.154:

| Paso | Cuenta | Resultado |
| --- | --- | --- |
| Escala | 2 / 0.314 | 6.37 |
| Altura desde el centro | 0.145 - 0.154 | -0.009 |
| Altura en el visor | -0.009 × 6.37 | -0.057 |

Crea `Reloj.cs`:

```csharp title="Reloj.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesReloj
{
    public float Hora;        // ui: 0..12 default 10.15
    public float Velocidad;   // ui: 0..1 default 0.05
    public float CentroY;     // ui: -1..1 default -0.057
    public vec4 Madera;       // ui: color default 0.42,0.17,0.07
}

public class Reloj : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesReloj Ajustes;

    // Gira una dirección en el sentido de las agujas del reloj.
    protected static vec3 Girar(vec3 d, float a)
    {
        return new vec3(d.X * cos(a) + d.Y * sin(a), d.Y * cos(a) - d.X * sin(a), d.Z);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        // 1. Qué aguja es: la de las horas lleva verde y azul; el minutero, rojo y azul.
        vec4 c = vertice.Color;
        float horas = c.Y * c.Z * (1f - c.X);
        float minutos = c.X * c.Z * (1f - c.Y);

        // 2. Una vuelta son 6.2832 radianes: en 12 horas para una y en 1 hora para la otra.
        float hora = Ajustes.Hora + Datos.Time * Ajustes.Velocidad;
        float a = (horas * hora / 12f + minutos * hora) * 6.2832f;

        vec3 centro = new vec3(0f, Ajustes.CentroY, 0f);
        Vertice movido = vertice;
        movido.Position = centro + Girar(vertice.Position - centro, a);
        movido.Normal = Girar(vertice.Normal, a);
        return Colocar(movido);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = HaciaLaCamara(pixel.Punto);
        vec3 l = HaciaLaLuz();
        float luz = max(dot(n, l), 0f);
        float reflejo = max(dot(n, normalize(l + v)), 0f);
        vec4 c = pixel.Color;

        // 3. Cada material.
        vec3 r = reflect(-v, n);
        float entorno = smoothstep(-0.15f, 0.25f, r.Y) * (0.45f + r.Y * 0.55f);
        vec3 madera = Tres(Ajustes.Madera) * (0.25f + luz) + new vec3(1f, 0.9f, 0.8f) * (pow(reflejo, 30f) * 0.15f);
        vec3 laton = new vec3(0.85f, 0.56f, 0.2f) * (0.12f + luz * 0.3f + entorno * 0.75f) + new vec3(1f, 0.88f, 0.6f) * pow(reflejo, 90f);
        vec3 esfera = new vec3(0.86f, 0.8f, 0.64f) * (0.3f + luz * 0.7f);
        vec3 negro = new vec3(0.03f, 0.03f, 0.04f) * (0.5f + luz) + new vec3(0.5f, 0.5f, 0.6f) * (pow(reflejo, 40f) * 0.2f);

        // 4. El azul es todo lo oscuro. Sin azul: verde solo es latón, y verde con rojo es la esfera.
        vec3 claro = mix(laton, esfera, c.X);
        vec3 color = mix(madera, claro, c.Y);
        return new vec4(mix(color, negro, c.Z), 1f);
    }
}
```

Lee cómo se elige cada aguja:

- `c.Y * c.Z * (1 - c.X)` vale 1 solo si hay verde, hay azul y no hay rojo. Multiplicar es una forma de decir «y también».
- `1 - c.X` da la vuelta al número: 1 si no hay rojo y 0 si lo hay.

### Míralo

1. Elige **Reloj** y arrastra `clock.glb`.
2. Mueve `Hora` de 0 a 12. Las dos agujas se mueven juntas, como en un reloj de verdad.
3. Sube `Velocidad` a 1. Cada segundo pasa una hora.
4. Baja `Velocidad` a 0 y pon la hora que es ahora.
5. Cambia `Madera` a un verde oscuro.

![El reloj en el Shader Viewer](../../assets/blender/es/see-clock.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| Una cara desaparece en el juego | Está al revés | `A` y `Shift + N` |
| Hay una mancha oscura en una zona plana | Hay un n-gon o una cara interior | Corta en quads y busca caras interiores |
| La superficie se abre al subdividir | Hay puntos dobles | `M` y **By Distance** |
| El círculo del Array sale aplastado | La escala no está aplicada | `Ctrl + A` y **Scale** |
| Las agujas giran fuera del centro | El centro del giro no es correcto | Haz otra vez la cuenta |
| Todo está en rojo con el Revisor | El modelo entero está al revés | `A` y `Shift + N` |

## Retos

1. Haz un botón redondo en una caja con una cuadrícula de cuatro cuadrados.
2. Baja un modelo gratis y pásalo por el Revisor. ¿Cuántos fallos tiene?
3. Añade un segundero. ¿Qué combinación de colores queda libre?
4. Haz que el minutero salte de minuto en minuto. Pista: `floor`.

## Archivos

- [clock.blend](/assets/blender/files/clock.blend): el reloj con sus modificadores.
- [clock-final.blend](/assets/blender/files/clock-final.blend): en mallas, unido y pintado.
- [clock-broken.blend](/assets/blender/files/clock-broken.blend): el cuerpo con cuatro fallos.
- [clock.glb](/assets/blender/files/clock.glb) y [clock-broken.glb](/assets/blender/files/clock-broken.glb): los modelos exportados.

## Explícalo tú

Un amigo te enseña una pared con una ventana redonda. En Blender se ve bien, pero al suavizarla aparecen arrugas alrededor de la ventana. Explica por qué y cómo la harías tú.
