---
title: Piel, tela y luz que atraviesa
summary: Orejas que se encienden a contraluz, una frontera rojiza en la piel, pelusa en la tela y metal con un reflejo dibujado.
order: 7
---

**El problema:** la piel, el abrigo y las hebillas del personaje usan la misma regla. Todo parece hecho del mismo material, con un color distinto.

En el capítulo 2 separaste los materiales con la rugosidad y el metal. Aquí el estilo es otro, así que necesitas otra pregunta: **¿qué hace este material con la luz que no hace ningún otro?**

| Material | Qué hace con la luz |
| --- | --- |
| Piel | La deja entrar y salir por otro lado |
| Tela | La recoge en los bordes, con sus pelitos |
| Metal | Refleja lo que tiene alrededor |

Una regla para cada uno. Son cortas, y juntas cambian el personaje entero.

## La luz que atraviesa

Pon la mano delante de una lámpara. Los bordes de los dedos se ven rojos: la luz entra por detrás, cruza la piel y sale por delante. Sale roja porque la sangre absorbe el verde y el azul.

**¿Qué necesito saber?** Dos cosas:

1. **Si la zona es fina.** Una oreja deja pasar la luz y una cabeza no. El modelo lo guarda en `Color.Z`.
2. **Si la luz viene de detrás.** Pasa cuando la luz y la cámara están en lados contrarios.

Para la segunda, compara la dirección de la cámara `v` con la dirección contraria a la luz `-l`:

| La luz está | `dot(v, -l)` | Con la potencia 3 |
| --- | --- | --- |
| Detrás de la oreja | 1 | 1 |
| Detrás, a 45° | 0.71 | 0.35 |
| De lado | 0 | 0 |
| Delante | -1, pasa a 0 | 0 |

`l + n * 0.35` tuerce un poco la dirección con la normal. Sin eso, toda la oreja se encendería igual y se vería plana.

El color de la luz que sale es `1, 0.16, 0.1`: mucho rojo y casi nada de lo demás.

## La frontera de la piel

Fíjate en el límite entre la luz y la sombra en una cara real. No pasa directamente de claro a oscuro: hay una franja **más roja** en medio. Es la misma razón. En ese borde, la luz entra por la zona iluminada y sale un poco más allá, ya en la sombra.

**¿Qué necesito?** Saber qué pixeles están cerca del límite. Ya tienes `media` y `Limite`: su diferencia es la distancia.

| `media - Limite` | `cerca` | La piel se multiplica por |
| --- | --- | --- |
| 0 | 1 | 1.09, 0.72, 0.66 |
| 0.055 | 0.5 | 1.05, 0.86, 0.83 |
| 0.11 o más | 0 | 1, 1, 1 |

El rojo sube y el verde y el azul bajan. Es una franja estrecha, y es lo que hace que la piel parezca viva.

## La pelusa de la tela

Un abrigo de lana tiene miles de pelitos que salen hacia fuera. De frente casi no los ves. En el borde los ves de lado, muchos a la vez, y todos recogen luz.

Eso ya sabes medirlo: `1 - dot(n, v)`. La potencia 2.5 decide cuánto entra la luz hacia el centro:

| `dot(n, v)` | Lugar | `Pelusa` |
| --- | --- | --- |
| 1 | De frente | 0 |
| 0.5 | A medio camino | 0.18 |
| 0.2 | Cerca del borde | 0.57 |
| 0 | El borde | 1 |

**¿En qué se diferencia de la línea de luz?** La línea tiene un corte y dibuja un borde claro. La pelusa no tiene corte: crece poco a poco y hace que la tela parezca blanda.

## Metal con un reflejo dibujado

Un metal refleja lo que hay a su alrededor. En el capítulo 3 leíste ese reflejo de un cielo real. En este estilo es mejor **dibujarlo**: un suelo oscuro, un cielo claro y una luz blanca arriba, con bordes claros entre ellos.

La dirección del reflejo es `reflect(-v, n)`, y solo hace falta su altura `r.Y`:

| `r.Y` | Qué refleja | Color |
| --- | --- | --- |
| Menos de -0.12 | El suelo | Violeta oscuro |
| Más de 0.2 | El cielo | Azul claro |
| Más de 0.8 | La luz de arriba | Casi blanco |

Al girar el personaje, esas zonas se deslizan por las hebillas. Eso es lo que el ojo reconoce como metal.

**¿Cómo sé qué pixeles son metal?** El modelo trae una segunda textura, y su canal azul vale 1 en los botones y en las hebillas. En el shader es `MapaMetal`.

```csharp title="Cuerpo.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

// Reglas para la piel, la tela y el metal, además de las de la cabeza.
public abstract class Cuerpo : Cabeza
{
    // La luz que entra por detrás y sale por delante. Solo pasa por las zonas finas.
    protected vec3 Atravesar(float fina, vec3 n, vec3 v, vec3 l)
    {
        float detras = Saturar(dot(v, -normalize(l + n * 0.35f)));
        return new vec3(1f, 0.16f, 0.1f) * (pow(detras, 3f) * 1.6f + 0.12f * Saturar(-dot(n, l))) * fina;
    }

    // En la piel, la frontera entre luz y sombra se ve más roja.
    protected vec3 Frontera(float media)
    {
        float cerca = 1f - smoothstep(0f, 0.11f, abs(media - Ajustes.Limite));
        return mix(new vec3(1f), new vec3(1.12f, 0.62f, 0.55f), cerca * 0.75f);
    }

    // Los pelitos de la tela recogen luz en los bordes.
    protected float Pelusa(vec3 n, vec3 v)
    {
        return pow(1f - Saturar(dot(n, v)), 2.5f);
    }

    // Un cielo y un suelo inventados, leídos en la dirección del reflejo.
    protected vec3 ReflejoDibujado(vec3 n, vec3 v)
    {
        vec3 r = reflect(-v, n);
        vec3 bajo = new vec3(0.1f, 0.06f, 0.2f);
        vec3 alto = new vec3(0.75f, 0.85f, 1.25f);
        vec3 c = mix(bajo, alto, smoothstep(-0.12f, 0.2f, r.Y));
        return c + new vec3(2.2f, 1.9f, 1.5f) * smoothstep(0.72f, 0.8f, r.Y);
    }

    protected vec3 PintarCuerpo(PixelPersonajeIn pixel, vec3 color, vec3 n, vec3 v, vec3 l)
    {
        float media = dot(n, l) * 0.5f + 0.5f;
        float luz = smoothstep(Ajustes.Limite - Ajustes.Suavidad, Ajustes.Limite + Ajustes.Suavidad, media);
        vec3 total = PintarCabeza(pixel, color, n, v, l, luz);

        float tela = Es(pixel.Parte.X, 0f);
        float oreja = step(0.01f, pixel.Parte.Z);
        float piel = max(Es(pixel.Parte.X, 1f), Es(pixel.Parte.X, 2f) * oreja);
        float metal = texture(MapaMetal, pixel.Uv).Z * tela;

        total *= mix(new vec3(1f), Frontera(media), piel);
        total += Atravesar(pixel.Parte.Z, n, v, l) * Tres(Datos.LightColor) * Ajustes.Orejas * piel;
        total += (color + 0.05f) * new vec3(0.75f, 0.7f, 1.2f) * Pelusa(n, v) * tela * (1f - metal) * Ajustes.Pelusa * mix(0.5f, 1.4f, luz);
        total = mix(total, (color + 0.1f) * ReflejoDibujado(n, v), metal * Saturar(Ajustes.Metal));

        // La línea de luz del capítulo del estilo anime, menos en la cara y en los ojos.
        float silueta = smoothstep(0.74f, 0.82f, 1f - Saturar(dot(n, v)));
        float sinCara = (1f - Es(pixel.Parte.X, 4f)) * (1f - Es(pixel.Parte.X, 2f));
        return total + (color + 0.12f) * silueta * mix(0.15f, 1f, luz) * Ajustes.Borde * sinCara;
    }
}

public class CuerpoEntero : Cuerpo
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
        vec3 total = PintarCuerpo(pixel, color, n, v, l);

        float fina = pixel.Parte.Z * (1f - Es(pixel.Parte.X, 4f));
        if (Ajustes.Vista == 1) { total = Atravesar(fina, n, v, l); }
        if (Ajustes.Vista == 2) { total = new vec3(Pelusa(n, v)) * Es(pixel.Parte.X, 0f); }
        if (Ajustes.Vista == 3) { total = ReflejoDibujado(n, v) * texture(MapaMetal, pixel.Uv).Z; }
        if (Ajustes.Vista == 4) { total = new vec3(fina); }
        return new vec4(total, 1f);
    }
}
```

Mira el orden dentro de `PintarCuerpo`. Primero la cabeza y la sombra. Después lo que **multiplica** el color, después lo que **suma** luz, y al final el metal, que **reemplaza** el color. Si el metal fuera antes, la pelusa se sumaría encima de las hebillas.

## Míralo

1. Elige `CuerpoEntero` con `elf.glb`. Añade `Contorno`, también con `elf.glb`, y `ImagenFinal`, igual que antes.
2. Acerca la cámara a una oreja y pon la luz detrás: en `LightDirection`, escribe -0.6, 0.5 y -0.8. Mueve `Orejas` de 0 a 3.
3. Vuelve a poner la luz delante y mueve `Pelusa` mirando el abrigo.
4. Mueve `Metal` entre 0 y 1 mirando los botones, y gira la cámara.
5. Cambia `Vista`: 1 es la luz que atraviesa, 2 la pelusa, 3 el reflejo dibujado y 4 las zonas finas.

![La oreja a contraluz, la pelusa del abrigo y las hebillas de metal](../../assets/production/es/see-skin.mp4)

![Cada regla por separado, y todas juntas](../../assets/production/cuerpo.jpg)

## Cuándo usarlo y cuándo no

| Técnica | Úsala | No la uses |
| --- | --- | --- |
| Luz que atraviesa | Orejas, dedos, hojas, velas, papel | En partes gruesas: la luz no llega a cruzarlas |
| Frontera rojiza | Piel | En ropa o piedra |
| Pelusa | Lana, terciopelo, fieltro | En cuero o en seda, que son lisos |
| Reflejo dibujado | Metal en un estilo dibujado | En un mundo realista: ahí se nota que no refleja la escena |

## Retos

1. Una hoja de árbol también deja pasar la luz. ¿Qué color sale por el otro lado?
2. La seda refleja en una franja, como el pelo. Usa `AnilloDePelo` en la ropa y mira el resultado.
3. Añade una línea de horizonte al reflejo dibujado: una franja oscura entre el suelo y el cielo.

## Explícalo tú

Explica qué diferencia hay entre multiplicar, sumar y reemplazar un color, y da un ejemplo de cada uno en este shader.
