---
title: Piel y ojos
summary: Haz que la luz entre en la piel y salga roja, pinta el rubor y construye un ojo con fondo. Un solo shader sirve para cuatro personas distintas.
order: 39
part: Personajes y criaturas
---

**El problema:** tu cabeza ya tiene buena forma, pero parece de plástico. Cambiar el color no lo arregla. Con un color de piel perfecto, sigue pareciendo un muñeco.

La diferencia está en la luz. En el plástico pintado, la luz rebota en la superficie. En la piel, una parte entra, rebota dentro y sale un poco más lejos.

![Cuatro personas con el mismo shader](../../assets/blender/skin-four.jpg)

## La luz que entra

Pon una linterna detrás de tu oreja. Se ve roja. La luz blanca ha atravesado la carne y solo ha salido el rojo.

Eso pasa en toda la cara, aunque se note menos. Mira el borde entre la luz y la sombra: en el plástico es gris, y en la piel es rojizo.

1. Abre [skin-start.blend](/assets/blender/files/skin-start.blend). Trae la cabeza del capítulo 38 y una lámpara a un lado.
2. Pulsa `Z` y elige **Rendered**.
3. Con la cabeza elegida, ve a **Material Properties** y abre **Subsurface** (bajo la superficie).
4. Pon **Weight** a `1`. La sombra se ablanda y su borde se vuelve rojo.
5. Pon **Scale** a `0.02`. Ahora parece de cera: la luz llega demasiado lejos.
6. Déjalo en `0.006`.

![El borde de la sombra se vuelve rojo](../../assets/blender/clips/c39-sub.mp4)

**¿Qué es Radius?** Son tres distancias, una por color: `1`, `0.2` y `0.1`. El rojo viaja cinco veces más lejos que el verde, y diez más que el azul. La sangre se come el verde y el azul, y deja pasar el rojo.

**¿Qué es Scale?** El tamaño real de esas distancias. En la piel son unos milímetros. Si la cabeza midiera dos metros, el mismo valor casi no se vería.

| Material | Hasta dónde llega la luz | Qué color sale |
| --- | --- | --- |
| Plástico pintado | Nada | El de la pintura |
| Piel | Milímetros | Rojo |
| Cera | Un centímetro o más | El de la cera |
| Hoja | La atraviesa | Verde amarillo |

Esto es Blender. En un juego, calcular esos rebotes para cada píxel es caro, así que en el shader harás una versión mucho más barata.

## ¿Dónde hay más sangre?

Mírate en un espejo. Tu cara no tiene un solo color. La nariz, las mejillas y las orejas son más rojas que la frente. Ahí hay más sangre cerca de la superficie.

Píntalo en los vértices: negro es nada de sangre, y blanco es mucha.

1. Elige la cabeza y cambia al modo **Vertex Paint**.
2. Elige el pincel **Paint Soft** y activa la **X** de la simetría, arriba a la derecha.
3. Pon **Size** a `60` y **Strength** a `0.25`.
4. Pulsa `X` para cambiar de negro a blanco.
5. Pasa varias veces por las mejillas, la nariz y las orejas.

![El rubor se pinta poco a poco](../../assets/blender/clips/c39-blush.mp4)

**¿Por qué una fuerza tan baja?** Porque el rubor no tiene borde. Con varias pasadas suaves, el centro queda más claro y el final se pierde solo.

**¿Por qué no pintar directamente de rojo?** Si guardas «cuánta sangre», el shader decide el color. Así el mismo dibujo sirve para una piel clara y para una oscura, y puedes subirlo cuando el personaje corre o se enfada.

Un color tiene cuatro números. En el archivo final he guardado un dato en cada uno, como en el capítulo 23:

| Canal | Qué guarda | Cómo se hace |
| --- | --- | --- |
| R | Sangre | Pintado, como acabas de hacer |
| G | Huecos donde llega poco cielo | **Ambient Occlusion** |
| B | Carne fina: orejas y nariz | **Ambient Occlusion** con **Inside**, del capítulo 37 |
| A | Labios | Pintado, siguiendo los anillos de la boca |

El segundo UV guarda otros dos: quién es la persona, de 0 a 3, y dónde le da más el sol, para las pecas.

## El ojo es una bola con fondo

Un ojo pintado en una bola parece una pegatina. Uno de verdad tiene una ventana transparente, la **córnea**, y el iris está más adentro.

1. Añade un `mesh uv sphere`. En el panel, pon **Radius** a `0.0145`.
2. Colócalo en `0.0311`, `-0.0665`, `0.161`, con `90` grados en X.
3. Busca `shade smooth`.
4. Pulsa `Ctrl + A` y elige **All Transforms**.
5. Añade un modificador **Mirror** para el otro ojo.
6. Entra con `Tab` y míralo de frente.

![Una esfera girada para que su polo mire al frente](../../assets/blender/clips/c39-eye.mp4)

**¿Por qué girarla 90 grados?** En el polo de la esfera se juntan todas las líneas en círculos. Al girarla, esos círculos quedan alrededor de la pupila. Si un día quieres hacer la córnea con malla, solo tienes que tirar del centro.

**¿Por qué aplicar todo antes del Mirror?** El espejo usa el origen del objeto. Al aplicar, el origen vuelve al centro del mundo, que es la mitad de la cara.

**¿Hace falta modelar el iris?** No. El shader sabe hacia dónde mira la bola. Con eso calcula dónde está el iris y a qué profundidad.

## Cuatro cabezas, una imagen

Las cuatro cabezas usan la malla limpia del capítulo 38, adaptada a cada forma. Cada una tiene su propio relieve: las arrugas del hombre mayor no le sirven a la niña.

¿Cuatro imágenes? El visor, y muchos juegos, prefieren una. Cada cabeza usa un cuarto.

1. Abre [skin-four.blend](/assets/blender/files/skin-four.blend). El hombre mayor tiene una oreja en la frente: sus UV ocupan toda la imagen.
2. Elige su cabeza y ve a **UV Editing**. Pulsa `A`.
3. Con el ratón sobre la imagen, pulsa `.` y `6`, **2D Cursor**. El cursor está en la esquina de abajo.
4. Pulsa `S`, `0.5`.
5. Pulsa `G`, `X`, `0.5`, y después `G`, `Y`, `0.5`.

![Los UV van a su cuarto y la cara se arregla](../../assets/blender/clips/c39-quarter.mp4)

**¿Qué se pierde?** Resolución. Cada cabeza tiene la mitad de píxeles a lo ancho. Para una cara que llenará la pantalla, dale una imagen entera.

## Con shaders: piel y ojos

Con la dispersión apagada y encendida, la luz es la misma:

![Sin dispersión y con dispersión](../../assets/blender/skin-red.jpg)

**¿Cómo se consigue sin calcular rebotes?** Con dos trucos baratos:

1. **La luz pasa un poco a la sombra.** En una superficie normal, la luz llega a cero cuando la cara gira 90 grados. En la piel sigue un poco más. El rojo sigue bastante, el verde poco y el azul casi nada.
2. **El rojo no ve las arrugas.** Como viaja lejos, borra los detalles pequeños. Así que el rojo usa la normal suave de la malla, y el azul usa más la del relieve.

La primera idea es una sola fórmula. `w` es cuánto pasa:

`luz = (dot(n, L) + w) / (1 + w)`

| `dot(n, L)` | Qué significa | `w = 0` | `w = 0.28` |
| --- | --- | --- | --- |
| `1` | De frente a la luz | `1` | `1` |
| `0.5` | Girada 60 grados | `0.5` | `0.61` |
| `0` | Justo en el borde | `0` | `0.22` |
| `-0.28` | Un poco en la sombra | `0` | `0` |

El rojo usa `0.28` y el azul `0.06`. En el borde queda rojo sin azul, y por eso se ve rojizo.

Exporta como `skin.glb` y crea `Piel.cs`:

```csharp title="Piel.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesPiel
{
    public float Girar;        // ui: 0..1 default 0.12
    public float Dispersion;   // ui: 0..1 default 1
    public float Melanina;     // ui: -1..1 default 0
    public float Rubor;        // ui: 0..1 default 0.6
    public float Pecas;        // ui: 0..1 default 0.5
    public float Poros;        // ui: 0..1 default 0.7
    public float Brillo;       // ui: 0..1 default 0.5
    public float Pupila;       // ui: 0..1 default 0.2
}

public class Piel : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesPiel Ajustes;

    [layout(0, 2)]
    protected sampler2D MapaNormal;

    protected static float Azar(vec3 p)
    {
        return fract(sin(p.X * 127.1f + p.Y * 311.7f + p.Z * 74.7f) * 4375.5f);
    }

    // Manchas suaves en el espacio: las ocho esquinas de un cubo, mezcladas.
    protected static float Manchas(vec3 p)
    {
        vec3 i = floor(p);
        vec3 f = fract(p);
        vec3 s = f * f * (new vec3(3f, 3f, 3f) - f * 2f);
        float a = mix(Azar(i), Azar(i + new vec3(1f, 0f, 0f)), s.X);
        float b = mix(Azar(i + new vec3(0f, 1f, 0f)), Azar(i + new vec3(1f, 1f, 0f)), s.X);
        float c = mix(Azar(i + new vec3(0f, 0f, 1f)), Azar(i + new vec3(1f, 0f, 1f)), s.X);
        float d = mix(Azar(i + new vec3(0f, 1f, 1f)), Azar(i + new vec3(1f, 1f, 1f)), s.X);
        return mix(mix(a, b, s.Y), mix(c, d, s.Y), s.Z);
    }

    // Un punto redondo por cubo, en un lugar al azar. Solo la mitad de los cubos tiene uno.
    protected static float Puntos(vec3 p)
    {
        vec3 i = floor(p);
        vec3 f = fract(p);
        vec3 centro = new vec3(0.3f + 0.4f * Azar(i), 0.3f + 0.4f * Azar(i + new vec3(3f, 1f, 2f)), 0.3f + 0.4f * Azar(i + new vec3(5f, 8f, 1f)));
        float tiene = step(0.5f, Azar(i + new vec3(2f, 9f, 4f)));
        return tiene * smoothstep(0.3f, 0.16f, length(f - centro));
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

    // La piel. quien: 0 niña, 1 mujer, 2 hombre, 3 mayor.
    protected vec3 PintarPiel(vec3 P, vec3 suave, vec3 fina, vec3 ojo, vec3 luz, vec4 datos, float quien, float zona)
    {
        // 1. Los poros: un grano pequeño que inclina la normal. Más en la nariz y las mejillas.
        vec3 g = P * 260f;
        float alto = Manchas(g) + 0.5f * Manchas(g * 2.1f);
        vec3 gx = g + new vec3(0.35f, 0f, 0f);
        vec3 gy = g + new vec3(0f, 0.35f, 0f);
        float altoX = Manchas(gx) + 0.5f * Manchas(gx * 2.1f);
        float altoY = Manchas(gy) + 0.5f * Manchas(gy * 2.1f);
        vec3 grano = new vec3(alto - altoX, alto - altoY, 0f);
        float edad = step(0.5f, quien) * 0.6f + step(2.5f, quien) * 0.4f;
        vec3 n = normalize(fina + grano * (Ajustes.Poros * (0.12f + 0.2f * zona) * (0.35f + edad)));

        // 2. El color: cuanta más melanina, más luz se come. El azul se pierde antes que el rojo.
        float tono = 0.35f + step(0.5f, quien) * 2.3f - step(1.5f, quien) * 1.7f - step(2.5f, quien) * 0.35f;
        float melanina = max(tono + Ajustes.Melanina * 2f, 0.05f);
        vec3 color = new vec3(0.86f, 0.64f, 0.52f);
        color = new vec3(pow(color.X, 1f + melanina * 2.4f), pow(color.Y, 1f + melanina * 1.25f), pow(color.Z, 1f + melanina * 1.1f));

        // 3. La sangre: nariz, mejillas, orejas y labios.
        vec3 sangre = new vec3(color.X * 0.98f, color.Y * 0.42f, color.Z * 0.42f);
        vec3 labio = new vec3(color.X * 0.82f, color.Y * 0.36f, color.Z * 0.42f);
        color = mix(color, sangre, datos.X * Ajustes.Rubor);
        color = mix(color, labio, datos.W * 0.75f);

        // 4. Las pecas: manchas pequeñas donde da más el sol. Y zonas grandes, para que no sea un color plano.
        float peca = max(Puntos(P * 62f), Puntos(P * 95f + new vec3(7f, 3f, 5f))) * smoothstep(0.1f, 0.6f, zona) * (1f - datos.W);
        vec3 tostado = new vec3(color.X * 0.78f, color.Y * 0.58f, color.Z * 0.44f);
        color = mix(color, tostado, peca * Ajustes.Pecas);
        color = color * (0.9f + 0.2f * Manchas(P * 9f));

        // 5. La luz entra y sale un poco más lejos. El rojo viaja más: usa la normal suave y pasa a la sombra.
        float d = Ajustes.Dispersion;
        vec3 nRoja = normalize(mix(n, suave, 0.85f * d));
        vec3 nVerde = normalize(mix(n, suave, 0.45f * d));
        float rojo = Saturar((dot(nRoja, luz) + 0.28f * d) / (1f + 0.28f * d));
        float verde = Saturar((dot(nVerde, luz) + 0.12f * d) / (1f + 0.12f * d));
        vec3 nAzul = normalize(mix(n, suave, 0.25f * d));
        float azul = Saturar((dot(nAzul, luz) + 0.06f * d) / (1f + 0.06f * d));
        float aire = datos.Y;
        vec3 sombra = new vec3(pow(aire, 0.75f), pow(aire, 1.05f), pow(aire, 1.12f));
        vec3 directa = new vec3(rojo, verde, azul) * sombra * 1.35f;

        // 6. Donde la carne es fina, la luz de detrás la atraviesa: orejas y aletas de la nariz.
        float cruza = pow(Saturar(dot(-ojo, luz) * 0.5f + 0.6f), 2f) * Saturar(0.3f - dot(suave, luz));
        vec3 pasa = new vec3(1f, 0.2f, 0.08f) * (cruza * datos.Z * datos.Z * 2.4f * d);

        // 7. El cielo, el borde suave del vello y los dos brillos: uno ancho de la piel y otro estrecho de la grasa.
        float canto = 1f - Saturar(dot(n, ojo));
        vec3 cielo = new vec3(0.19f, 0.19f, 0.24f) * ((0.65f + 0.35f * n.Y) * aire);
        vec3 medio = normalize(luz + ojo);
        float mira = Saturar(dot(n, medio));
        float frente = Saturar(dot(n, luz) * 4f) * aire;
        float ancho = pow(mira, 14f) * 0.11f;
        float grasa = pow(mira, 70f) * (0.14f + 0.2f * zona + 0.4f * datos.W) * Ajustes.Brillo;
        float reflejo = (ancho + grasa) * frente * (1f + 3f * pow(canto, 4f));
        vec3 vello = new vec3(0.2f, 0.23f, 0.3f) * (pow(canto, 3f) * aire * 0.35f * (0.3f + 0.7f * frente));
        return color * (directa + cielo + pasa) + vello + new vec3(1f, 0.95f, 0.88f) * reflejo;
    }

    // El ojo. n es también el punto, en una esfera de radio 1.
    protected vec3 PintarOjo(vec3 n, vec3 ojo, vec3 luz, float aire, float quien)
    {
        // 8. La luz se dobla al entrar en la córnea y llega a un iris que está más adentro.
        vec3 eje = new vec3(0f, 0f, 1f);
        float fondo = 0.8f;
        vec3 rayo = refract(-ojo, n, 0.75f);
        float baja = min(dot(rayo, eje), -0.12f);
        float paso = max(n.Z - fondo, 0f) / -baja;
        vec3 q = n + rayo * paso;
        float r = length(new vec2(q.X, q.Y)) / 0.56f;
        float a = atan(q.Y, q.X);

        // 9. El iris: fibras que salen de la pupila, un anillo claro y un borde oscuro.
        float fibras = Manchas(new vec3(cos(a) * 9f, sin(a) * 9f, r * 1.6f + quien * 7f));
        float finas = Manchas(new vec3(cos(a) * 26f, sin(a) * 26f, r * 2.4f));
        vec3 fuera = mix(new vec3(0.1f, 0.24f, 0.3f), new vec3(0.1f, 0.05f, 0.025f), step(0.5f, quien));
        fuera = mix(fuera, new vec3(0.1f, 0.2f, 0.11f), step(1.5f, quien));
        fuera = mix(fuera, new vec3(0.17f, 0.23f, 0.29f), step(2.5f, quien));
        vec3 dentro = fuera * 1.3f + new vec3(0.16f, 0.1f, 0.03f);
        float hueco = mix(0.32f, 0.68f, Ajustes.Pupila);
        vec3 iris = mix(dentro, fuera, smoothstep(hueco, hueco + 0.3f, r));
        iris = iris * (0.55f + 0.6f * fibras + 0.5f * finas);
        iris = iris * (1f - 0.8f * smoothstep(0.76f, 1f, r));
        iris = iris * smoothstep(hueco - 0.05f, hueco + 0.05f, r);
        vec3 hacia = new vec3(q.X, q.Y, 0f) / max(r * 0.56f, 0.001f);
        float cruzada = Saturar(-dot(hacia, luz) * 0.9f + 0.5f);
        iris = iris * (0.7f + 1.5f * cruzada * cruzada);

        // 10. El blanco no es blanco: rosa en las esquinas, con venas finas.
        float lado = smoothstep(0.35f, 0.95f, length(new vec2(n.X, n.Y)));
        float vena = smoothstep(0.045f, 0f, abs(Manchas(n * 7f) - 0.5f)) * lado;
        vec3 blanco = mix(new vec3(0.74f, 0.71f, 0.68f), new vec3(0.66f, 0.42f, 0.38f), lado * 0.6f);
        blanco = mix(blanco, new vec3(0.55f, 0.16f, 0.13f), vena * 0.35f);
        float borde = smoothstep(0.93f, 1.06f, r);
        vec3 color = mix(iris, blanco, borde * step(0f, n.Z));

        // 11. Brillo de agua: muy pequeño y muy fuerte, más una ventana de cielo.
        float directa = Saturar((dot(n, luz) + 0.25f) / 1.25f);
        vec3 medio = normalize(luz + ojo);
        float punto = smoothstep(0.9955f, 0.9985f, dot(n, medio));
        vec3 rebote = reflect(-ojo, n);
        float ventana = smoothstep(0.35f, 0.9f, rebote.Y) * 0.09f;
        vec3 luces = new vec3(1.75f, 1.65f, 1.55f) * directa + new vec3(0.2f, 0.23f, 0.3f);
        float hondo = smoothstep(0f, 0.8f, aire);
        return color * luces * hondo + new vec3(1f, 1f, 1f) * (punto * 1.6f * step(0.15f, aire) + ventana * hondo);
    }

    [ShaderStage(Stage.Vertex)]
    public PixelMalla Vertex(VerticeMalla vertice)
    {
        vec4 mundo = Datos.World * new vec4(vertice.Position, 1f);
        PixelMalla pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(mundo);
        pixel.Normal = Tres(Datos.World * new vec4(vertice.Normal, 0f));
        pixel.Uv = vertice.Uv;
        pixel.Color = vertice.Color;
        pixel.Lados = new vec2(vertice.Uv1.X, 1f - vertice.Uv1.Y);
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelMallaIn pixel)
    {
        vec3 P = pixel.Punto;
        vec3 n = normalize(pixel.Normal);
        vec3 ojo = HaciaLaCamara(P);
        vec3 fina = LeerNormal(n, P, pixel.Uv);
        float vuelta = Ajustes.Girar * 6.2832f;
        vec3 luz = normalize(new vec3(sin(vuelta), 0.45f, cos(vuelta)));
        float esOjo = step(3.5f, pixel.Lados.X);
        float quien = pixel.Lados.X - esOjo * 4f;

        vec3 piel = PintarPiel(P, n, fina, ojo, luz, pixel.Color, quien, pixel.Lados.Y);
        vec3 globo = PintarOjo(n, ojo, luz, pixel.Color.Y, quien);
        vec3 salida = mix(piel, globo, esOjo);
        salida = salida * 1.35f / (salida * 0.55f + new vec3(1f, 1f, 1f)); // lo muy claro se frena y no se quema
        return new vec4(pow(salida, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**¿Cómo sale una piel oscura o clara del mismo código?** Con la **melanina**, el color natural de la piel. Cuanta más hay, más luz se come. `pow` oscurece cada color con ella. No es lo mismo que multiplicar por un gris: la piel oscura sigue teniendo rojo y brillo.

**¿Por qué dos brillos?** La piel tiene uno ancho y débil en todas partes. En la nariz, la frente y los labios hay grasa, que da otro más pequeño y fuerte.

**¿Cómo se ve el iris hundido?** El shader dobla la mirada con `refract`, como hace el agua, y sigue ese rayo hasta un plano que está más adentro. Si te mueves, el iris se mueve un poco respecto al borde del ojo.

![El iris de frente y de lado](../../assets/blender/skin-eye.jpg)

**¿Por qué el blanco del ojo no es blanco?** Porque el párpado le da sombra y tiene venas. Si lo pones blanco puro, el ojo brilla más que la cara y da miedo.

**¿Por qué una oreja se enciende?** El canal B dice que ahí la carne es fina. Cuando la luz está detrás, el shader suma un rojo que no depende de la normal.

![La luz detrás de la cabeza](../../assets/blender/skin-ear.jpg)

### Míralo

1. Elige **Piel** y arrastra `skin.glb`.
2. Mueve **Girar** y detente con la luz detrás. Mira las orejas.
3. Con la luz de lado, baja **Dispersion** a `0` y vuelve a subirla. ¿Qué cara está viva?
4. Mueve **Melanina** de `-1` a `1`.
5. Sube **Rubor** y **Pecas**.
6. Acércate a un ojo y mueve **Pupila**.

![La piel cambia, y los ojos tienen fondo](../../assets/blender/es/see-skin.mp4)

## Errores comunes

| Qué ves | Por qué | Cómo se arregla |
| --- | --- | --- |
| La cara parece de cera | La luz llega demasiado lejos | Baja **Scale**, o **Dispersion** en el shader |
| El borde de la sombra es una franja roja | El rojo pasa mucho más que el verde | Acerca los dos valores de `w` |
| El rubor tiene esquinas | Hay pocos vértices y mucha fuerza | Menos **Strength** y más pasadas |
| El personaje mira asustado | Se ve blanco por encima del iris | Baja el párpado, o sube el ojo |
| El personaje parece enfermo | No hay sangre en los labios ni en las orejas | Píntalos |
| Una oreja aparece en la frente | Los UV no están en su cuarto | `S`, `0.5`, y mueve |

## Retos

1. Pinta la sangre de alguien que acaba de correr. ¿Qué zonas cambian?
2. Añade **Frio**: los labios se vuelven azules y la punta de la nariz, roja.
3. Haz que la pupila se cierre sola cuando la luz está delante.
4. Crea los ojos de un gato: la pupila es una línea vertical. ¿Qué cambias en la distancia `r`?
5. Haz una criatura de sangre verde. ¿Qué dos líneas tocas?

## Archivos

- [skin-start.blend](/assets/blender/files/skin-start.blend): la cabeza sin ojos, con el color en negro.
- [skin-four.blend](/assets/blender/files/skin-four.blend): cuatro cabezas, con una fuera de su cuarto.
- [skin.blend](/assets/blender/files/skin.blend): las cuatro, con todos los datos.
- [skin.glb](/assets/blender/files/skin.glb): para el visor.

## Explícalo tú

Tienes que hacer una estatua de mármol y a una persona con la misma cabeza. En los dos materiales entra la luz. ¿Qué cambiarías en el shader, y por qué?
