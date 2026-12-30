---
title: Lluvia, nieve y superficies mojadas
summary: Gotas y copos que caen delante de la escena y detrás de la montaña, un suelo que se moja, charcos con círculos y nieve que se acumula.
order: 12
---

**El problema:** dibujas líneas blancas sobre la pantalla y no parece lluvia. El suelo sigue seco, el cielo sigue azul y las gotas pasan por delante de todo, también de lo que está cerca.

La lluvia es más que gotas. Es un cambio en toda la escena. En este capítulo vas a cambiar el cielo, el suelo y el aire.

![La isla con lluvia, con nieve y después de la lluvia](../../assets/production/clima.jpg)

Divide el problema en cuatro preguntas:

- **¿Qué luz hay?** Un cielo cubierto, casi sin sol.
- **¿Qué cambia en el suelo mojado?** El color, el brillo y los huecos.
- **¿Dónde se queda la nieve?** Donde el suelo es llano.
- **¿Cómo caen las gotas y los copos?** En capas, cada una a su distancia.

## La luz de un día de lluvia

Las nubes gruesas reparten la luz del sol. Ya no llega de un solo lado: llega de todas partes, y es gris. Por eso las sombras casi desaparecen.

El pase `GuardarCielo` del capítulo 11 ya sabe hacerlo. Con `Gris` en 1, el cielo queda cubierto. La isla, el mar y la niebla toman su luz de ese cielo, así que cambian a la vez.

Falta el sol directo. Las nubes lo tapan: baja `Sol` a 0.15 en la isla y en el mar.

## El suelo mojado

Mira un suelo seco y el mismo suelo mojado. ¿Qué cambia? Tres cosas, y cada una es un número del material:

| Qué ves | Por qué pasa | Qué número cambia |
| --- | --- | --- |
| Es más oscuro | La luz entra en el agua y rebota varias veces antes de salir. En cada rebote pierde una parte | `Color` |
| Brilla más | El agua llena los huecos pequeños y la superficie queda más lisa | `Rugosidad` |
| El relieve se nota menos | La capa de agua tapa los bultos finos | `Normal` |

![Suelo seco, suelo mojado y suelo con charcos](../../assets/production/mojado.jpg)

### Más oscuro, pero no todo igual

Un material claro pierde poca luz. Uno oscuro pierde mucha, porque en cada rebote se queda con más. **¿Qué necesito?** Una cuenta que baje más los números pequeños. **¿Y para eso?** Una potencia un poco mayor que 1:

| Color seco | `pow(color, 1.25) * 0.8` | Qué parte queda |
| --- | --- | --- |
| 0.8 | 0.61 | 76 % |
| 0.4 | 0.25 | 64 % |
| 0.1 | 0.04 | 45 % |

Como se calcula por separado en rojo, verde y azul, el color también queda más intenso. La hierba mojada es más verde.

### Los charcos

El agua baja hasta el lugar más bajo y lo llena. **¿Qué necesito?** Saber qué puntos están por debajo del agua. **¿Y para eso?** Dos números: la altura de cada punto y el nivel del agua.

La altura fina sale de un ruido y del relieve del material. Con el nivel en 0.55:

| Altura del punto | Nivel menos altura | Qué ves |
| --- | --- | --- |
| 0.80 | -0.25 | Suelo mojado |
| 0.53 | 0.02 | La orilla del charco |
| 0.30 | 0.25 | Agua |

Al subir el nivel, los charcos crecen y se juntan. Además, el agua no se queda en una cuesta. Por eso la cuenta se multiplica por otra: solo hay charco donde la normal mira hacia arriba.

En el charco, la normal ya no es la del suelo. Es la del agua, que es plana, y por eso refleja el cielo.

### Los círculos de las gotas

Divide el suelo en celdas. En cada celda cae una gota, en un lugar al azar. El círculo crece y pierde fuerza. Cuando termina, cae otra gota en otro lugar de la celda.

**¿Cómo empiezan en momentos distintos?** Cada celda suma su propio número al tiempo.

## La nieve

La nieve se queda donde puede apoyarse. **¿Qué número dice si un lugar es llano?** `n.Y`, la parte de la normal que mira hacia arriba:

| Inclinación | `n.Y` | Cuánta nieve se queda |
| --- | --- | --- |
| 0° | 1.00 | Toda |
| 30° | 0.87 | Casi toda |
| 45° | 0.71 | Dos tercios |
| 60° | 0.50 | Muy poca |
| 75° | 0.26 | Nada |

A ese número se le suma un ruido, para que el borde no sea una línea lisa. Y se le resta la altura del material, porque la nieve llena primero los huecos entre las piedras.

El resultado se compara con un límite. Cuando `Nieve` sube, el límite baja, y cada vez más lugares quedan cubiertos:

![Poca nieve, más nieve y mucha nieve](../../assets/production/nevada.jpg)

La nieve también tiene grosor. El vértice sube un poco donde hay nieve.

### El material que ya tienes

No hay que escribir otro terreno. `Paisaje` tiene dos partes: `Elegir` decide el material de cada lugar, e `Iluminar` calcula su luz. El clima va en medio:

1. `Elegir` da el material seco.
2. `Mojar` cambia su color, su rugosidad y su normal.
3. `Nevar` pone la nieve encima.
4. `Iluminar` calcula la luz con el material nuevo.

`TerrenoConClima` hereda de `PaisajeGuardado`, que tiene la altura guardada y la sombra. Solo añade lo nuevo. Al final suma el reflejo del cielo, que en un suelo seco casi no se nota.

Crea `TerrenoConClima.cs`:

```csharp title="TerrenoConClima.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesClima
{
    public float Mojado;       // ui: 0..1 default 1
    public float Charcos;      // ui: 0..1 default 0.5
    public float Gotas;        // ui: 0..1 default 1
    public float Nieve;        // ui: 0..1 default 0
}

// La isla con lluvia o con nieve. Elige los materiales igual que antes y los cambia antes de calcular la luz.
public class TerrenoConClima : PaisajeGuardado
{
    [uniform, layout(0, 8)] protected AjustesClima Clima;
    [layout(0, 9)] protected samplerCube Reflejos;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex([gl_VertexIndex] int indice)
    {
        vec2 lugar = LugarDe(indice);
        vec4 datos = Leer(lugar);
        // La nieve tiene grosor: donde el suelo es llano, lo levanta un poco.
        float grosor = Clima.Nieve * 0.008f * smoothstep(0.5f, 0.9f, datos.Z) * smoothstep(0.012f, 0.03f, datos.X);
        return Subir(lugar, datos.X + grosor);
    }

    // Los círculos que deja una gota: crecen, pierden fuerza y vuelven a empezar en otro sitio.
    private vec2 Circulos(vec2 p)
    {
        vec2 celda = floor(p);
        float azar = Ruido.Azar(new vec3(celda.X, 3f, celda.Y));
        float t = Datos.Time * 1.3f + azar * 7f;
        float vida = fract(t);
        float vez = floor(t);
        vec2 centro = new vec2(Ruido.Azar(new vec3(celda.X, vez, celda.Y)), Ruido.Azar(new vec3(celda.Y, vez, celda.X))) * 0.4f + 0.3f;
        vec2 hacia = fract(p) - centro;
        float lejos = length(hacia);
        float onda = lejos - vida * 0.3f;
        float altura = sin(onda * 90f) * smoothstep(0.07f, 0f, abs(onda)) * (1f - vida);
        return hacia * (altura / max(lejos, 0.001f));
    }

    // El agua oscurece el material, lo alisa y llena los huecos.
    private Zona Mojar(Zona z, vec3 punto, vec3 n)
    {
        vec2 lugar = new vec2(punto.X, punto.Z);
        float m = Clima.Mojado;
        z.Color = pow(z.Color, new vec3(1f + 0.25f * m)) * (1f - 0.2f * m);
        z.Rugosidad = mix(z.Rugosidad, 0.42f, m);
        z.Normal = normalize(mix(z.Normal, n, 0.35f * m));

        // El charco: el agua sube hasta un nivel y tapa todo lo que está más bajo.
        float relieve = Relieve.Valor(lugar * 11f) * 0.7f + Relieve.Valor(lugar * 31f) * 0.2f + z.Alto * 0.25f;
        float hondo = Clima.Charcos * 1.1f - relieve;
        float lleno = smoothstep(0f, 0.08f, hondo) * smoothstep(0.93f, 0.985f, n.Y) * m;
        vec2 gotas = (Circulos(lugar * 21f) + Circulos(lugar * 34f + 9.7f)) * (Clima.Gotas * 0.35f);
        z.Color = z.Color * (1f - 0.45f * lleno);
        vec3 agua = normalize(new vec3(gotas.X, 1f, gotas.Y));
        z.Normal = normalize(mix(z.Normal, agua, lleno));
        z.Rugosidad = mix(z.Rugosidad, 0.06f, lleno);
        return z;
    }

    // La nieve se queda donde el suelo es llano. Primero en los huecos, y después lo tapa todo.
    private Zona Nevar(Zona z, vec3 punto, vec3 n)
    {
        vec2 lugar = new vec2(punto.X, punto.Z);
        float ruido = Relieve.Valor(lugar * 7f) * 0.5f + Relieve.Valor(lugar * 29f) * 0.3f + Relieve.Valor(lugar * 90f) * 0.2f;
        float sitio = smoothstep(0.35f, 0.95f, n.Y) * 0.75f + ruido * 0.45f - z.Alto * 0.2f;
        float tapa = smoothstep(0f, 0.12f, sitio - 1.1f + Clima.Nieve) * smoothstep(0.012f, 0.03f, punto.Y);

        z.Color = mix(z.Color, new vec3(0.86f, 0.89f, 0.94f), tapa);
        vec3 suave = n + new vec3(ruido - 0.5f, 0f, 0.5f - ruido) * 0.25f;
        z.Normal = normalize(mix(z.Normal, suave, tapa));
        z.Rugosidad = mix(z.Rugosidad, 0.6f, tapa);
        z.Alto = mix(z.Alto, 1f, tapa);
        z.Marca = mix(z.Marca, new vec3(1f), tapa);
        return z;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        if (pixel.Punto.Y < -0.035f) { discard(); }
        vec3 punto = pixel.Punto;
        vec4 datos = Leer(pixel.Uv);
        vec3 n = normalize(new vec3(datos.Y, datos.Z, datos.W));

        Zona z = Elegir(pixel, n);
        z = Mojar(z, punto, n);
        z = Nevar(z, punto, n);
        vec4 luz = Iluminar(z, punto, n, SombraGuardada(pixel.Uv, datos.X, HaciaLaLuz()));
        if (Ajustes.Vista != 0) { return luz; }

        // El reflejo del cielo. En el suelo seco casi no se ve; en el mojado, sí.
        vec3 v = HaciaLaCamara(punto);
        float nv = clamp(dot(z.Normal, v), 0.02f, 1f);
        vec3 r = reflect(-v, z.Normal);
        float parte = 0.02f * Pbr.UnRebote(nv, z.Rugosidad) + Pbr.Borde(nv, z.Rugosidad) * 0.5f;
        float liso = 1f - z.Rugosidad;
        float libre = Saturar(1f + 1.3f * dot(r, n));
        vec3 cielo = Tres(textureLod(Reflejos, new vec3(r.X, abs(r.Y), r.Z), z.Rugosidad * 6f));
        return new vec4(Tres(luz) + cielo * (parte * libre * libre * liso * liso), luz.W);
    }
}
```

## Lo que cae

Una gota cae a unos 9 metros por segundo. En una imagen que dura 1/60 de segundo recorre 15 centímetros. Por eso no ves una gota: ves una línea.

Un copo cae a 1 metro por segundo. Se ve redondo, y el aire lo mueve de lado.

**¿Qué necesito?** Miles de gotas por toda la escena. **¿Y para eso?** No hacen falta miles de objetos. Basta con preguntar en cada pixel: ¿hay una gota aquí?

### Capas y huecos

Pon varias paredes redondas alrededor de la cámara, cada una más lejos que la anterior. Cada pared se divide en columnas, y cada columna en huecos. Los huecos bajan con el tiempo.

1. La dirección en que mira el pixel dice en qué columna está.
2. La altura a la que toca la pared, más lo que ha bajado, dice en qué hueco está.
3. Cada hueco tiene un número al azar. Si es menor que `Cantidad`, ahí hay una gota.

Con el mismo cálculo, la lluvia dibuja una línea en el hueco y la nieve dibuja un círculo. Por eso `Lluvia` y `Nevada` heredan de `Caida`. Solo cambia lo que hay dentro de cada hueco.

### El viento

El viento inclina la caída. Si el hueco se mueve de lado a la vez que baja, la línea sale inclinada. Basta con sumar a la columna la altura multiplicada por `Viento`.

### Delante o detrás

Una gota que está detrás de la montaña no debe verse. **¿Qué necesito?** La distancia de la escena en ese pixel. Ya la tienes: es el cuarto número de la imagen, el mismo que usó la niebla.

| Pared | Distancia | Montaña a 1.8 |
| --- | --- | --- |
| 1 | 0.20 | Se ve |
| 4 | 0.68 | Se ve |
| 6 | 1.52 | Se ve |
| 7 | 2.28 | No se ve |

Así la lluvia rodea la isla y no parece pegada a la pantalla.

### De qué color es una gota

El agua es transparente. La gota dobla la luz y muestra el cielo que tiene encima. Por eso su color sale de la imagen del cielo, y de noche la lluvia es oscura.

Crea `Caida.cs`:

```csharp title="Caida.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesCaida
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public float Time;
    public float Cantidad;     // ui: 0..1 default 0.6
    public float Viento;       // ui: -1..1 default 0.25
    public float Rapidez;      // ui: 0..3 default 1
    public float Tamano;       // ui: 0.3..3 default 1
}

// El hueco en el que cae una gota o un copo.
public struct Hueco
{
    public vec2 Dentro;     // el lugar dentro del hueco: de -0.5 a 0.5
    public float Azar;      // el número de este hueco
    public float Distancia; // lo lejos que está de la cámara
}

// Lo que comparten la lluvia y la nieve: varias capas alrededor de la cámara, divididas en huecos que bajan.
public abstract class Caida : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesCaida Ajustes;
    [layout(0, 2)] protected sampler2D Imagen;
    [layout(0, 3)] protected samplerCube Reflejos;

    protected vec3 HaciaDondeMira(PixelLienzoIn pixel)
    {
        vec4 fin = Ajustes.InverseViewProjection * new vec4(pixel.Clip.X, pixel.Clip.Y, 1f, 1f);
        return normalize(Tres(fin) / fin.W - Tres(Ajustes.CameraPosition));
    }

    // La capa es una pared redonda alrededor de la cámara, a una distancia fija.
    protected Hueco Buscar(vec3 d, float radio, float columnas, float alto, float baja)
    {
        float plano = max(length(new vec2(d.X, d.Z)), 0.05f);
        float y = d.Y / plano * radio;
        float ancho = 6.2831853f * radio / columnas;

        // El viento inclina la caída: el hueco se mueve de lado cuando baja.
        float u = atan(d.Z, d.X) / 6.2831853f * columnas + y * Ajustes.Viento / ancho;
        float columna = floor(u);
        columna = columna - floor(columna / columnas) * columnas;
        float propio = Ruido.Azar(new vec3(columna, radio * 91f, 5f));
        float fila = (y + baja * (0.8f + propio * 0.4f)) / alto + propio * 23f;

        Hueco h;
        h.Dentro = new vec2(fract(u), fract(fila)) - 0.5f;
        h.Azar = Ruido.Azar(new vec3(columna, floor(fila), radio * 57f));
        h.Distancia = radio / plano;
        return h;
    }
}

// Líneas finas y rápidas.
public class Lluvia : Caida
{
    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 escena = textureLod(Imagen, pixel.Uv, 0f);
        vec3 d = HaciaDondeMira(pixel);

        float suma = 0f;
        float radio = 0.2f;
        for (int i = 0; i < 8; i++)
        {
            float columnas = floor(150f + (float)i * 60f);
            Hueco h = Buscar(d, radio, columnas, 0.09f + radio * 0.16f, Ajustes.Time * Ajustes.Rapidez * 2.2f);
            // Cada gota tiene su lugar en la columna. La línea es más clara abajo, donde está la gota ahora.
            float linea = smoothstep(0.09f * Ajustes.Tamano, 0f, abs(h.Dentro.X + (h.Azar - 0.5f) * 0.6f));
            linea *= smoothstep(-0.42f, -0.38f, h.Dentro.Y) * smoothstep(0.42f, -0.3f, h.Dentro.Y);
            // Una gota que está detrás de la montaña no se ve.
            if (h.Azar < Ajustes.Cantidad && h.Distancia < escena.W) { suma += linea * (0.14f + (float)i * 0.03f); }
            radio *= 1.5f;
        }

        // La gota dobla la luz: muestra el cielo que tiene detrás y encima.
        vec3 cielo = Tres(textureLod(Reflejos, normalize(new vec3(d.X, abs(d.Y) + 0.5f, d.Z)), 3f));
        return new vec4(mix(Tres(escena), cielo * 1.25f, clamp(suma, 0f, 1f)), escena.W);
    }
}

// Copos redondos y lentos que se mueven de lado.
public class Nevada : Caida
{
    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 escena = textureLod(Imagen, pixel.Uv, 0f);
        vec3 d = HaciaDondeMira(pixel);

        float suma = 0f;
        float radio = 0.12f;
        for (int i = 0; i < 10; i++)
        {
            float columnas = floor(34f + (float)i * 14f);
            float ancho = 6.2831853f * radio / columnas;
            Hueco h = Buscar(d, radio, columnas, ancho, Ajustes.Time * Ajustes.Rapidez * 0.09f);
            float otro = fract(h.Azar * 61f);
            float giro = Ajustes.Time * (0.6f + otro) + h.Azar * 40f;
            vec2 centro = new vec2(sin(giro) * 0.22f, cos(giro * 0.7f) * 0.1f);
            float grande = (0.04f + otro * 0.08f) * Ajustes.Tamano;
            // El copo cercano es borroso y el lejano es nítido.
            float copo = smoothstep(grande, i < 2 ? 0f : grande * 0.4f, length(h.Dentro - centro));
            if (h.Azar < Ajustes.Cantidad && h.Distancia < escena.W) { suma += copo * (i < 2 ? 0.45f : 0.85f); }
            radio *= 1.42f;
        }

        vec3 luz = Tres(textureLod(Reflejos, new vec3(0f, 1f, 0f), 5f));
        return new vec4(mix(Tres(escena), luz * 1.5f, clamp(suma, 0f, 1f)), escena.W);
    }
}
```

## Míralo

1. Abre la escena del capítulo 11. En `GuardarCielo`, sube `Gris` a 1.
2. Elige `TerrenoGuardado` y quítalo con la **x**. Añade `TerrenoConClima` y muévelo antes de `Agua`.
3. En `Drawing`, escribe 393216 en `Vertices` y elige `The same scene, with its depth` en `Draws on`.
4. En `Textures`, pon `ground-color.jpg` y `ground-relief.jpg`. En `MapaAltura`, elige el pase `GuardarAltura`. En `Irradiancia` y en `Reflejos`, elige `GuardarCielo`.
5. Baja `Sol` a 0.15 en `TerrenoConClima` y en `Agua`.
6. Añade `Lluvia` y muévela antes de `ImagenFinal`. En `Reflejos`, elige `GuardarCielo`.
7. Mueve `Cantidad` y `Viento`.
8. En `TerrenoConClima`, baja `Mojado` a 0 y súbelo a 1. Después sube `Charcos`.
9. Baja `Mojado` a 0 y sube `Nieve` poco a poco. Cambia el pase `Lluvia` por `Nevada`.

![La lluvia moja la isla y después la nieve la cubre](../../assets/production/es/see-weather.mp4)

Para ver mejor los charcos, baja `Altura` a 0.22 en `GuardarAltura`. La isla queda más llana y el agua tiene más sitio.

## Cuánto cuesta

En el equipo donde se hizo este tutorial, `TerrenoConClima` tarda unos **3** milisegundos, igual que el terreno seco. `Lluvia` tarda unos **4**, porque mira ocho paredes en cada pixel de la pantalla.

Si necesitas más tiempo, quita paredes: el coste baja a la vez, y la lluvia queda menos densa.

## Cuándo usarlo y cuándo no

| Técnica | Úsala | No la uses |
| --- | --- | --- |
| Suelo mojado | Siempre que llueva: es casi gratis | Bajo un techo, donde el agua no llega |
| Charcos con ruido | Caminos, calles, llanuras | Si el diseño pide un charco en un lugar exacto: usa una imagen pintada |
| Nieve según la normal | Nieve que cambia durante el juego | Si nunca cambia: guárdala en la textura |
| Lluvia en capas | Lluvia por toda la escena | Si cada gota debe chocar con algo: usa partículas |

## Retos

1. Haz que empiece a llover: sube `Gris`, `Cantidad`, `Mojado` y `Charcos` con el tiempo, cada uno un poco después que el anterior.
2. Haz que las gotas dejen círculos en el mar. Ya tienes `Circulos` y la normal del agua.
3. Haz una lluvia de ceniza para un volcán: copos oscuros, un cielo rojo y ceniza que se acumula como la nieve.

## Explícalo tú

Explica por qué un suelo mojado se ve más oscuro y a la vez brilla más.
