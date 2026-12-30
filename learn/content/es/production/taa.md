---
title: "TAA: bordes lisos con los fotogramas anteriores"
summary: Quita los escalones de los bordes juntando muchos fotogramas, sin dejar fantasmas detrás de lo que se mueve.
order: 17
---

**El problema:** mira de cerca el cuerno del dragón. El borde es una escalera. Cuando la cámara gira, los escalones se mueven y las líneas finas parpadean.

![El borde con escalones y el mismo borde liso](../../assets/production/bordes.jpg)

**¿De dónde salen los escalones?** Cada pixel hace una sola pregunta, en su centro: ¿aquí hay dragón o hay cielo? La respuesta es sí o no. Pero en el borde, el dragón puede ocupar el 60 % del pixel. El color correcto es 60 % dragón y 40 % cielo.

**¿Qué necesito?** Preguntar en muchos lugares del mismo pixel. **¿Y para eso?** Hay dos caminos:

| Cómo | Qué se dibuja | Problema |
| --- | --- | --- |
| Muchas preguntas en un fotograma | La escena 16 veces | Cuesta 16 veces más |
| Una pregunta en cada fotograma | La escena una vez | Hay que recordar las respuestas |

**TAA** es el segundo camino. Significa suavizado de bordes con ayuda del tiempo.

## Mover la cámara menos de un pixel

Si la cámara no se mueve, el pixel pregunta siempre en el mismo lugar y la respuesta es siempre la misma. **¿Cómo consigues una pregunta distinta?** Mueve toda la imagen una parte de un pixel en cada fotograma.

Ese movimiento se llama **temblor**. Estos son los primeros, medidos en pixeles desde el centro:

| Fotograma | A lo ancho | A lo alto |
| --- | --- | --- |
| 1 | 0 | -0.17 |
| 2 | -0.25 | 0.17 |
| 3 | 0.25 | -0.39 |
| 4 | -0.38 | -0.06 |

Son números elegidos: cada uno cae en un hueco que los anteriores dejaron libre. Con números al azar, varios caerían juntos. Después de 16 fotogramas, la lista empieza otra vez.

El Shader Viewer hace este trabajo por ti. Cuando un shader tiene un dato `Jitter`, mueve la cámara de todos los pases y te dice cuánto la ha movido. En tu motor lo harás tú, en el capítulo 23.

## Recordar

**¿Dónde guardas las respuestas anteriores?** En la imagen que este mismo pase dibujó en el fotograma anterior. Es la textura `Anterior`.

Cada fotograma mezcla un poco de lo nuevo con lo que ya había:

```csharp
vec3 junto = mix(ahora, viejo, Ajustes.Memoria);
```

Con `Memoria` en 0.92, lo nuevo pesa un 8 %. Un fotograma antiguo pesa cada vez menos:

| Hace | Cuánto pesa todo lo anterior |
| --- | --- |
| 10 fotogramas | 43 % |
| 30 fotogramas | 8 % |
| 60 fotogramas | Menos del 1 % |

En medio segundo, la imagen ha olvidado casi todo lo viejo. El resultado se parece a la media de unas 24 preguntas.

![Sin memoria, con memoria 0.5 y con memoria 0.92](../../assets/production/memoria.jpg)

## Buscar el mismo punto

Si la cámara gira, lo que antes estaba en este pixel ahora está en otro. **¿Qué necesito?** Leer la imagen anterior en el lugar donde estaba este punto. **¿Y para eso?** Lo mismo que calculaste para la estela:

- **Lo que se mueve solo:** su velocidad está guardada en la imagen `Velocidades`.
- **Lo que está quieto:** la distancia te da el punto, y `PreviousViewProjection` dice dónde se veía.

Hay un detalle con el temblor. La cámara de ahora tiembla, y la matriz anterior no. Si comparas las dos, el resultado se desplaza un poco en cada fotograma y la imagen se vuelve borrosa. Por eso el shader tiene en cuenta `Jitter`.

### El borde se mueve con lo de delante

En el borde, un pixel puede ser cielo ahora y dragón en el fotograma siguiente. **¿Qué movimiento le corresponde?** El del dragón, porque es el que mueve el borde. Por eso el shader mira nueve pixeles y usa el que está más cerca de la cámara.

### Leer entre cuatro pixeles

El lugar anterior casi nunca cae en el centro de un pixel. Una lectura normal mezcla los cuatro vecinos y pierde un poco de detalle. Una vez no se nota. Pero aquí lees la imagen anterior, que ya salió de otra lectura, y esa de otra: tras 30 fotogramas, todo está borroso.

`LeerAnterior` usa una curva que mira 16 pixeles y da un peso negativo a los más lejanos. Así recupera el detalle. Las 16 lecturas se reducen a 9, porque la tarjeta gráfica mezcla sola los pixeles del centro.

## Los fantasmas

Una luz pasa por delante del muro y se va. El muro aparece otra vez, pero la imagen anterior todavía tiene la luz en ese lugar. Con un 92 % de memoria, la luz tarda medio segundo en desaparecer:

![Sin límite aparecen copias de las luces; con límite desaparecen](../../assets/production/fantasmas.jpg)

**¿Cómo sabes que un color viejo ya no sirve?** Compáralo con lo que hay ahora alrededor. En los nueve pixeles vecinos solo hay piedra gris. Un color violeta no puede salir de ahí: es viejo.

**¿Qué haces con él?** Lo acercas a los colores posibles. El shader calcula dos números con los nueve vecinos:

1. **La media:** el color normal de la zona.
2. **La variación:** cuánto se separan de la media. En un muro liso es poca; en un borde es mucha.

El color viejo tiene que estar entre la media menos la variación y la media más la variación:

| Zona | Media | Variación | Color viejo | Resultado |
| --- | --- | --- | --- | --- |
| Muro liso | 0.20 | 0.02 | 0.90 | 0.22 |
| Muro liso | 0.20 | 0.02 | 0.21 | 0.21 |
| Borde | 0.50 | 0.40 | 0.70 | 0.70 |

En la primera fila, el fantasma desaparece. En la tercera, el borde conserva su suavizado. `Margen` decide cuánta variación permites: con un número grande vuelven los fantasmas y con uno pequeño vuelve el parpadeo.

## Las luces fuertes

Una luz tiene brillo 9 y la piedra tiene 0.2. Un pixel que está mitad en una y mitad en la otra debería verse a medio camino. Haz la cuenta de dos formas:

| Cuenta | Media | En la pantalla |
| --- | --- | --- |
| Con los números reales | 4.6 | Blanco: el escalón sigue ahí |
| Comprimidos entre 0 y 1 | 0.53, que vuelve a ser 1.1 | A medio camino |

`Apretar` divide el color entre `1 + el mayor de sus tres números`: el 9 pasa a ser 0.9 y el 0.2 pasa a ser 0.17. Después de mezclar, `Soltar` hace la cuenta contraria.

Crea `SuavizarBordes.cs`:

```csharp title="SuavizarBordes.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesBordes
{
    public mat4 InverseViewProjection;
    public mat4 PreviousViewProjection;
    public vec4 CameraPosition;
    public vec2 Jitter;        // cuánto se ha movido la cámara en este fotograma: menos de un pixel
    public float Memoria;      // ui: 0..0.98 default 0.92
    public float Margen;       // ui: 0.5..4 default 1.25
    public int Limitar;        // ui: 0..1 default 1
}

// Junta este fotograma con los anteriores. Cada uno mira un lugar distinto dentro del pixel.
public class SuavizarBordes : LienzoConFondo
{
    [uniform, layout(0, 1)] protected AjustesBordes Ajustes;
    [layout(0, 2)] protected sampler2D Imagen;
    [layout(0, 3)] protected sampler2D Velocidades;
    [layout(0, 5)] protected sampler2D Anterior;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    // Una luz de 9 pesaría mucho más que la piedra. Así todas quedan entre 0 y 1, y después se deshace.
    private static vec3 Apretar(vec3 color)
    {
        return color / (1f + max(color.X, max(color.Y, color.Z)));
    }

    private static vec3 Soltar(vec3 color)
    {
        return color / max(1f - max(color.X, max(color.Y, color.Z)), 0.0001f);
    }

    // Dónde estaba en la imagen anterior lo que se ve aquí.
    private vec2 Antes(vec2 uv, float distancia)
    {
        // La cámara anterior no tiembla y la de ahora sí: el temblor se quita para comparar lo mismo.
        vec2 temblor = Ajustes.Jitter;
        vec4 propio = textureLod(Velocidades, AlCentro(uv), 0f);
        if (propio.W > 0.5f)
        {
            vec2 v = new vec2(propio.X, propio.Y) - temblor;
            return uv - EnLaImagen(new vec4(v.X, v.Y, 0f, 1f)) + EnLaImagen(new vec4(0f, 0f, 0f, 1f));
        }
        vec3 punto = PuntoEn(uv, distancia, Ajustes.InverseViewProjection, Tres(Ajustes.CameraPosition));
        vec4 donde = Ajustes.PreviousViewProjection * new vec4(punto, 1f);
        vec2 lugar = new vec2(donde.X, donde.Y) / donde.W + temblor;
        return EnLaImagen(new vec4(lugar.X, lugar.Y, 0f, 1f));
    }

    // Elige uno de tres números.
    private static float DeTres(int cual, float a, float b, float c)
    {
        return cual == 0 ? a : cual == 1 ? b : c;
    }

    // Lee la imagen anterior entre cuatro pixeles sin volverla borrosa: nueve lecturas con una curva.
    private vec3 LeerAnterior(vec2 uv)
    {
        vec2 lugar = uv * Datos.Resolution;
        vec2 centro = floor(lugar - 0.5f) + 0.5f;
        vec2 f = lugar - centro;
        vec2 w0 = f * (f * (1f - f * 0.5f) - 0.5f);
        vec2 w1 = f * f * (f * 1.5f - 2.5f) + 1f;
        vec2 w2 = f * (f * (2f - f * 1.5f) + 0.5f);
        vec2 w3 = f * f * (f * 0.5f - 0.5f);
        vec2 w12 = w1 + w2;
        vec2 p0 = (centro - 1f) / Datos.Resolution;
        vec2 p1 = (centro + w2 / w12) / Datos.Resolution;
        vec2 p3 = (centro + 2f) / Datos.Resolution;

        vec3 suma = new vec3(0f);
        for (int i = 0; i < 9; i++)
        {
            vec2 donde = new vec2(DeTres(i % 3, p0.X, p1.X, p3.X), DeTres(i / 3, p0.Y, p1.Y, p3.Y));
            float peso = DeTres(i % 3, w0.X, w12.X, w3.X) * DeTres(i / 3, w0.Y, w12.Y, w3.Y);
            suma += Tres(textureLod(Anterior, donde, 0f)) * peso;
        }
        return max(suma, new vec3(0f));
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 escena = textureLod(Imagen, AlCentro(pixel.Uv), 0f);
        vec3 ahora = Apretar(Tres(escena));

        // Los nueve pixeles de alrededor: su media, cuánto varían y cuál está más cerca de la cámara.
        vec3 media = new vec3(0f);
        vec3 cuadrados = new vec3(0f);
        vec2 cerca = pixel.Uv;
        float distancia = escena.W;
        for (int i = 0; i < 9; i++)
        {
            vec2 q = new vec2((float)(i % 3), (float)(i / 3)) - 1f;
            vec2 uv = AlCentro(pixel.Uv + q / Datos.Resolution);
            vec4 datos = textureLod(Imagen, uv, 0f);
            vec3 color = Apretar(Tres(datos));
            media += color / 9f;
            cuadrados += color * color / 9f;
            if (datos.W < distancia) { distancia = datos.W; cerca = uv; }
        }

        // El borde se mueve con lo que está delante: se usa su movimiento.
        vec2 antes = pixel.Uv + Antes(cerca, distancia) - cerca;
        bool fuera = antes.X < 0f || antes.X > 1f || antes.Y < 0f || antes.Y > 1f;
        if (fuera) { return new vec4(Tres(escena), escena.W); }

        vec3 viejo = Apretar(LeerAnterior(antes));
        vec3 varia = sqrt(max(cuadrados - media * media, new vec3(0f))) * Ajustes.Margen;
        vec3 limitado = clamp(viejo, media - varia, media + varia);
        if (Ajustes.Limitar == 1) { viejo = limitado; }

        vec3 junto = mix(ahora, viejo, Ajustes.Memoria);
        junto = Soltar(junto);
        return new vec4(junto, escena.W);
    }
}
```

## El orden

Este pase va después de `PonerReflejo` y antes de la estela. Hay dos motivos:

- La estela, el enfoque y el resplandor extienden los colores. Si los bordes tienen escalones, los extienden también.
- El reflejo y las sombras de contacto usan pocas lecturas y dejan un poco de ruido. Al juntar fotogramas, ese ruido también se reduce.

## Míralo

1. Abre la escena del capítulo anterior. Pulsa `Magnifier`, la lupa, y pasa el cursor por el borde del dragón. Verás los escalones.
2. Añade `SuavizarBordes` y muévelo con la flecha `Run earlier` hasta que quede después de `PonerReflejo`.
3. En `Textures`, elige `Orbes, output 4` en `Velocidades`. En `Anterior`, elige `SuavizarBordes (previous frame)`: es la imagen que él mismo dibujó antes.
4. En `Estela`, elige `SuavizarBordes` en `Imagen`.
5. Usa otra vez la lupa. El borde es liso.
6. En `SuavizarBordes`, baja `Memoria` a 0. Ahora ves el temblor: la imagen se mueve un poco en cada fotograma. Súbela a 0.92.
7. Pon `Limitar` en 0 y gira la cámara. Aparecen fantasmas. Vuelve a ponerlo en 1.
8. Sube `Margen` a 4, gira la cámara y vuelve a 1.25.

![La lupa enseña los escalones, el pase los quita y el límite borra los fantasmas](../../assets/production/es/see-taa.mp4)

## Cuánto cuesta

En el equipo donde se hizo este tutorial, con una ventana de 1376 × 768, `SuavizarBordes` tarda **0.14** ms. Dibujar la escena 16 veces costaría decenas de veces más.

También ocupa memoria: guarda una imagen completa de un fotograma al siguiente.

## Cuándo usarlo y cuándo no

| Técnica | Úsala | No la uses |
| --- | --- | --- |
| TAA | Escenas con mucho detalle, reflejos y sombras con ruido | Pixel art: los bordes duros son parte del estilo |
| MSAA: varias preguntas por pixel en el mismo fotograma | Realidad virtual, escenas con pocos pases | Cuando ya guardas muchas imágenes: cada una ocupa 4 veces más |
| Dibujar al doble de tamaño | Fotos y vídeos | Un juego en un equipo modesto |

Cuando la cámara salta a otro lugar, la imagen anterior no sirve. En ese fotograma, pon `Memoria` en 0 y vuelve a 0.92 en el siguiente.

Todo lo que se mueve tiene que escribir su velocidad. Si un personaje no la escribe, el shader lee el lugar equivocado y el límite tiene que corregirlo: el personaje se ve un poco borroso al andar.

## Retos

1. Baja `Memoria` cuando la velocidad es alta. Lo que se mueve rápido necesita menos bordes lisos.
2. Cambia el ruido de `Oclusion` en cada fotograma. Con la memoria, 12 lecturas darán el resultado de muchas más.
3. Dibuja la escena en `Half` y usa el temblor para recuperar el detalle.

## Explícalo tú

Explica por qué una luz que se ha ido desaparece del muro, pero el borde del dragón sigue liso.
