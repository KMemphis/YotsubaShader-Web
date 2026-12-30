---
title: Rostro, ojos y pelo
summary: Una sombra de cara que siempre se ve bien, ojos con profundidad que se ven a través del pelo y un anillo de brillo en el cabello.
order: 6
---

**El problema:** el shader del capítulo anterior funciona en la ropa. En la cara no. La nariz, los labios y las mejillas tienen relieves pequeños, y cada uno hace su propia mancha de sombra. Al girar la luz, las manchas saltan de un lugar a otro.

La cara es lo que más mira el jugador. Aquí vas a dejar de calcular la sombra y vas a **decidir** qué forma tiene.

![La misma luz: a la izquierda con las normales, a la derecha con el mapa de la cara](../../assets/production/cara.jpg)

## Una sombra decidida

**¿Qué necesito?** Que la sombra de la cara tenga una forma bonita con la luz en cualquier lugar.

**¿Y para eso?** No usar la normal. En su lugar, cada punto de la cara guarda un número: **en qué momento se apaga** cuando la luz gira.

Piensa en la luz dando la vuelta alrededor de la cabeza. Con la luz de frente, toda la cara está iluminada. Al girar hacia un lado, primero se apaga la mejilla contraria, luego la nariz y al final la otra mejilla. Si guardas ese orden, el shader solo tiene que comparar dos números.

### El giro de la luz

Primero hay que saber dónde está la luz **para la cara**, y no para el mundo. Si el personaje se da la vuelta, su cara se da la vuelta con él. `AlModelo` hace ese cambio con la matriz inversa.

En el modelo, `Z` es delante y `X` es el lado. Con la altura fuera, `giro.Y * 0.5 + 0.5` dice si la luz viene de frente:

| La luz está | `frente` |
| --- | --- |
| Delante, 0° | 1 |
| A 45° | 0.85 |
| De lado, 90° | 0.5 |
| A 135° | 0.15 |
| Detrás, 180° | 0 |

### El número de cada punto

La coordenada UV de la cara va de un lado al otro, con la nariz en 0.5. Con ella sale `x`: -1 en el lado contrario a la luz y 1 en el lado de la luz. El límite es `0.52 - 0.36 * x`:

| Punto | `x` | `limite` | Con la luz a 45° (0.85) | Con la luz a 90° (0.5) |
| --- | --- | --- | --- | --- |
| Mejilla de la luz | 1 | 0.16 | Encendida | Encendida |
| Nariz | 0 | 0.52 | Encendida | Apagada |
| Mejilla contraria | -1 | 0.88 | Apagada | Apagada |

Un punto está encendido cuando `frente` es mayor que su límite. No hay manchas, porque el límite cambia poco a poco de un lado al otro.

### Los dos detalles que la hacen bonita

- **El triángulo de luz** en la mejilla oscura. Los pintores y los fotógrafos lo usan desde hace siglos. Aquí es una zona donde el límite baja 0.25, y por eso se apaga más tarde.
- **La sombra de la nariz.** Es otra zona pequeña donde el límite sube, y por eso se apaga antes.

En un estudio, una persona pinta este número en una textura. Con fórmulas consigues lo mismo sin pintar, y puedes cambiarlo con el shader abierto.

## Ojos con profundidad

El iris está dibujado en una superficie casi plana. **¿Qué necesito?** Que parezca estar dentro del ojo.

**¿Y para eso?** Pregúntate qué cambia cuando algo está más al fondo. Si miras desde un lado, lo que está al fondo **se mueve** respecto al borde. Entonces basta con leer la textura en un lugar un poco distinto según desde dónde miras.

`HundirIris` mueve la coordenada UV así: `vista.X / vista.Z * Hundir`.

| La cámara está | `vista.X / vista.Z` | El iris se mueve, con `Hundir` 0.06 |
| --- | --- | --- |
| Delante | 0 | Nada |
| A 30° | 0.58 | 0.017 |
| A 45° | 1 | 0.03 |

El límite `max(m.Z, 0.4)` evita que la división dé un número enorme cuando miras de lado.

## Ojos que se ven a través del pelo

En el anime, las cejas y los ojos se ven aunque el flequillo los tape. Así la expresión no se pierde.

**¿Qué necesito?** Dibujar los ojos después del pelo, sin que el pelo los tape. **¿Y para eso?** Un pase más, con el mismo modelo, que:

1. Descarta todo lo que no sea ojo. `Color.Z` vale 1 en las partes que deben verse, y 0 en el blanco del ojo.
2. No compara la distancia. Por eso se dibuja encima del pelo.
3. Es casi transparente: 0.38.
4. Desaparece si la cara no mira a la cámara. Sin esto, verías los ojos a través de la nuca.

Donde el ojo ya se veía, el pase pinta el mismo color encima, y no cambia nada.

## El anillo del pelo

El brillo de una esfera es un punto. El brillo del pelo es un **anillo** alrededor de la cabeza. ¿Por qué?

El pelo está hecho de hilos. Un hilo refleja la luz hacia muchos lados a la vez, y solo importa su dirección. La luz vuelve a la cámara cuando el hilo queda **perpendicular** a `h`, la dirección que está entre la luz y la cámara.

**¿Cómo sé la dirección del hilo?** El pelo cae hacia abajo. Si a la dirección "abajo" le quitas la parte que atraviesa la superficie, te queda la dirección que baja pegada a la cabeza: `abajo - n * dot(abajo, n)`.

`th` mide el ángulo entre el hilo y `h`. Vale 0 si son perpendiculares. La fórmula `sqrt(1 - th * th)` da 1 en ese caso, y la potencia deja solo los valores casi iguales a 1:

| `th` | `sqrt(1 - th²)` | Elevado a 90 |
| --- | --- | --- |
| 0 | 1 | 1 |
| 0.1 | 0.995 | 0.64 |
| 0.2 | 0.98 | 0.16 |
| 0.3 | 0.954 | 0.01 |

Queda un anillo estrecho. Falta que no sea perfecto. La textura del pelo tiene mechones dibujados, y al sumarlos antes del corte el borde del anillo se vuelve irregular.

```csharp title="Retrato.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesRetrato
{
    public vec4 TinteSombra;   // ui: color default 0.58,0.46,0.8
    public float Limite;       // ui: 0..1 default 0.5
    public float Suavidad;     // ui: 0.001..0.5 default 0.03
    public float Borde;        // ui: 0..2 default 1
    public float SombraCara;   // ui: 0..1 default 1
    public float Hundir;       // ui: 0..0.2 default 0.06
    public float Anillo;       // ui: 0..3 default 1.4
    public float Orejas;       // ui: 0..3 default 1.4
    public float Pelusa;       // ui: 0..2 default 0.8
    public float Metal;        // ui: 0..2 default 1
    public int Vista;          // ui: 0..4 default 0
}

// Cada parte del personaje necesita su propia regla. Aquí están las de la cabeza.
public abstract class Cabeza : Personaje
{
    [uniform, layout(0, 1)] protected AjustesRetrato Ajustes;

    // Una dirección del mundo, vista desde el modelo.
    protected vec3 AlModelo(vec3 d)
    {
        return normalize(Tres(Datos.InverseWorld * new vec4(d, 0f)));
    }

    // Cuánta luz recibe cada punto de la cara. No usa las normales: usa un mapa hecho con la coordenada UV.
    protected float LuzDeCara(vec2 uv, vec3 luz)
    {
        // El giro de la luz: 1 si viene de frente y 0 si viene de detrás.
        vec2 giro = normalize(new vec2(luz.X, luz.Z) + 0.0001f);
        float frente = giro.Y * 0.5f + 0.5f;

        // -1 en el lado contrario a la luz y 1 en el lado de la luz.
        float x = (uv.X - 0.5f) * 3.2f * (giro.X >= 0f ? 1f : -1f);
        float y = uv.Y - 0.61f;

        // El giro que apaga cada punto. El lado contrario se apaga antes.
        float limite = 0.52f - 0.36f * clamp(x, -1f, 1f);

        // Un triángulo de luz en la mejilla oscura.
        float mejilla = 1f - smoothstep(0.02f, 0.05f, abs(x + 0.42f) * 0.22f + abs(y) * 0.42f);
        limite -= mejilla * 0.25f;

        // La sombra de la nariz: un triángulo que empieza en el centro y se ensancha hacia abajo.
        float baja = Saturar((uv.Y - 0.625f) / 0.03f);
        float nariz = step(-0.13f * baja, x) * step(x, 0f) * step(uv.Y, 0.655f) * step(0.625f, uv.Y);
        limite += nariz * 0.2f;
        return smoothstep(limite - 0.015f, limite + 0.015f, frente);
    }

    // El iris está al fondo del ojo: se lee en otro sitio según desde dónde se mira.
    protected vec2 HundirIris(vec2 uv, vec3 vista)
    {
        vec3 m = AlModelo(vista);
        return uv + new vec2(-m.X, m.Y) / max(m.Z, 0.4f) * Ajustes.Hundir * new vec2(0.5f, 1f);
    }

    // El brillo del pelo es un anillo: aparece donde el mechón queda perpendicular a la luz y a la cámara.
    protected float AnilloDePelo(vec3 n, vec3 l, vec3 v, vec2 uv)
    {
        vec3 abajo = new vec3(0f, -1f, 0f);
        vec3 mechon = normalize(abajo - n * dot(abajo, n) + 0.0001f);
        vec3 h = normalize(l + v);
        float th = dot(normalize(mechon + n * 0.18f), h);
        float ancho = pow(sqrt(max(1f - th * th, 0f)), 90f);
        float dibujo = texture(MapaMetal, uv).X;
        return smoothstep(0.25f, 0.5f, ancho * (0.45f + dibujo));
    }

    protected vec3 PintarCabeza(PixelPersonajeIn pixel, vec3 color, vec3 n, vec3 v, vec3 l, float luz)
    {
        float cara = Es(pixel.Parte.X, 2f) * (1f - step(0.01f, pixel.Parte.Z)) * Ajustes.SombraCara;
        float pelo = Es(pixel.Parte.X, 3f);
        float ojo = Es(pixel.Parte.X, 4f);

        luz = mix(luz, LuzDeCara(pixel.Uv, AlModelo(l)), cara);
        luz = mix(luz, 1f, ojo * 0.7f);

        vec3 sombra = mix(Tres(Ajustes.TinteSombra), new vec3(0.92f, 0.6f, 0.68f), max(cara, Es(pixel.Parte.X, 1f)));
        vec3 total = mix(color * sombra, color, luz) * Tres(Datos.LightColor);
        total += (color * 0.8f + 0.2f) * AnilloDePelo(n, l, v, pixel.Uv) * pelo * mix(0.25f, 1f, luz) * Ajustes.Anillo * 0.6f;
        return total;
    }
}

public class Retrato : Cabeza
{
    [ShaderStage(Stage.Vertex)]
    public PixelPersonaje Vertex(VerticePersonaje vertice)
    {
        return ColocarPersonaje(vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelPersonajeIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = HaciaLaCamara(pixel.Punto);
        vec3 l = HaciaLaLuz();
        vec2 uv = mix(pixel.Uv, HundirIris(pixel.Uv, v), Es(pixel.Parte.X, 4f));
        vec3 color = LeerColor(uv);

        float media = dot(n, l) * 0.5f + 0.5f;
        float luz = smoothstep(Ajustes.Limite - Ajustes.Suavidad, Ajustes.Limite + Ajustes.Suavidad, media);
        vec3 total = PintarCabeza(pixel, color, n, v, l, luz);

        if (Ajustes.Vista == 1) { total = new vec3(LuzDeCara(pixel.Uv, AlModelo(l))) * Es(pixel.Parte.X, 2f) + 0.02f; }
        if (Ajustes.Vista == 2) { total = new vec3(AnilloDePelo(n, l, v, pixel.Uv)) * Es(pixel.Parte.X, 3f) + 0.02f; }
        if (Ajustes.Vista == 3) { total = new vec3(pixel.Parte.X, pixel.Parte.Y, pixel.Parte.Z); }
        return new vec4(total, 1f);
    }
}

// Los ojos y las cejas otra vez, sobre el pelo y casi transparentes.
public class OjosSobrePelo : Cabeza
{
    [ShaderStage(Stage.Vertex)]
    public PixelPersonaje Vertex(VerticePersonaje vertice)
    {
        return ColocarPersonaje(vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelPersonajeIn pixel)
    {
        // El blanco del ojo no: taparía el iris que ya está dibujado.
        if (Es(pixel.Parte.X, 4f) * pixel.Parte.Z < 0.5f) { discard(); }
        vec3 v = HaciaLaCamara(pixel.Punto);

        // Solo si la cara mira a la cámara.
        float frente = smoothstep(0.35f, 0.7f, AlModelo(v).Z);
        vec3 color = LeerColor(HundirIris(pixel.Uv, v));
        return new vec4(color * Tres(Datos.LightColor), 0.38f * frente);
    }
}
```

`Cabeza` contiene las reglas y `Retrato` las dibuja. Está separado por la misma razón que antes: el próximo capítulo hereda de `Cabeza` y añade la piel y la tela.

## Míralo

1. Elige `Retrato` con `elf.glb`. Arrastra la imagen con el botón derecho para subir la cámara hasta la cara, y acércala con la rueda.
2. Añade `Contorno` como en el capítulo anterior.
3. Añade `OjosSobrePelo`, también con `elf.glb` en `Model`. En `Drawing`, pon `Draws on` en **The previous image**, `Blending` en **Transparency** y quita la marca de `Depth test`.
4. Añade `ImagenFinal` con `Curva` en 0.
5. En `Retrato`, cambia `LightDirection` a mano para girar la luz. Compara `SombraCara` en 0 y en 1.
6. Mira el personaje desde un lado y mueve `Hundir`.
7. Pon `Vista` en 2 y gira la cámara: el anillo se queda a la misma altura.

![La sombra de la cara al girar la luz, el ojo y el anillo del pelo](../../assets/production/es/see-face.mp4)

![La luz da la vuelta: el orden en que se apaga la cara](../../assets/production/giro.jpg)

## Cuándo usarlo y cuándo no

| Técnica | Úsala | No la uses |
| --- | --- | --- |
| Mapa de la cara | Personajes que se ven de cerca | En personajes pequeños en la pantalla: nadie ve la diferencia |
| Iris hundido | Ojos dibujados en una superficie plana | Si el modelo ya tiene el iris hacia dentro |
| Ojos sobre el pelo | Estilo anime | En un estilo realista parece un error |

## Retos

1. La luz de arriba y la de abajo dan la misma sombra en la cara. ¿Cómo usarías la altura de la luz?
2. Añade un segundo anillo en el pelo, más ancho y del color del cabello.
3. Haz que el brillo del ojo tiemble un poco con `Time`, para una escena triste.

## Explícalo tú

Explica por qué comparar dos números da una sombra más limpia que usar la normal de la cara.
