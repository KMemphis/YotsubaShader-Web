---
title: Cielo, atmósfera y niebla
summary: Un cielo calculado que cambia con la hora, da luz a la isla y al mar, y una niebla baja que se mueve sobre el agua.
order: 11
---

**El problema:** el cielo de la isla es una foto. Una foto tiene una sola hora. Si mueves el sol, el cielo no cambia, y el mar refleja un atardecer aunque sea mediodía.

En este capítulo vas a calcular el cielo. Con mover un solo número pasas del mediodía a la noche, y la isla y el mar cambian con él. Después vas a llenar el aire de niebla.

![La misma isla al mediodía, al atardecer, después del atardecer y de noche](../../assets/production/horas.jpg)

Divide el problema en cuatro preguntas:

- **¿Por qué el cielo tiene color?** El aire desvía la luz.
- **¿Por qué cambia con la hora?** La luz cruza más aire o menos.
- **¿Cómo llega esa luz a la isla y al mar?** Guardando el cielo en una imagen.
- **¿Qué es la niebla?** Aire que tapa y que también da luz.

## Por qué el cielo es azul

El aire es transparente, pero no del todo. Una pequeña parte de la luz choca con él y sale en otra dirección. Cuando miras al cielo, ves esa luz desviada.

El aire desvía el azul casi seis veces más que el rojo. Por eso el cielo es azul: es la luz que cambió de camino.

**¿Y el atardecer?** La luz que el aire desvía ya no sigue adelante. Cuanto más aire cruza, menos azul le queda. Es la función `exp` del agua, ahora con el aire:

| Dónde está el sol | Aire que cruza la luz | Rojo que queda | Verde que queda | Azul que queda |
| --- | --- | --- | --- | --- |
| Arriba | 8 km | 95 % | 90 % | 77 % |
| Bajo | 45 km | 77 % | 54 % | 23 % |
| En el horizonte | 300 km | 18 % | 2 % | 0 % |

Las dos preguntas tienen la misma respuesta. El azul que falta en el atardecer es el azul que está en el cielo de otros lugares.

Ya usaste esta cuenta. `LuzDelSol`, en `Suelo.cs`, hace el sol más naranja cuando está bajo. Ahora sabes de dónde sale.

## Calcular el cielo

**¿Qué necesito?** El color del cielo en una dirección. **¿Y para eso?** Sumar la luz que el aire desvía hacia mí a lo largo de ese camino.

**¿Y para saber cuánta desvía cada punto?** Tres números:

1. **Cuánta luz del sol llega a ese punto.** La luz cruza el aire hasta allí y pierde una parte.
2. **Cuánta desvía.** Depende de cuánto aire hay. Arriba hay menos: cada 8 km queda un 37 %.
3. **Cuánta llega hasta mí.** La luz desviada también cruza el aire hasta tus ojos.

Multiplica los tres números y suma el resultado en 16 puntos del camino. `Atmosfera.Cielo` hace esa suma.

En el aire también hay polvo y gotas pequeñas. El polvo desvía todos los colores igual, y casi siempre hacia adelante. De ahí sale la zona blanca que rodea al sol.

Crea `Atmosfera.cs`:

```csharp title="Atmosfera.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

// El aire que rodea el planeta. Las distancias van en kilómetros.
public static class Atmosfera
{
    // Cuánto le falta a un rayo para salir de una esfera. Devuelve -1 si no la toca.
    private static float Salir(vec3 p, vec3 d, float radio)
    {
        float b = dot(p, d);
        float h = b * b - dot(p, p) + radio * radio;
        return h < 0f ? -1f : -b + sqrt(h);
    }

    // Cuánto le falta para entrar en el suelo. Devuelve -1 si no lo toca.
    private static float Chocar(vec3 p, vec3 d)
    {
        float b = dot(p, d);
        float h = b * b - dot(p, p) + 6360f * 6360f;
        return h < 0f || b > 0f ? -1f : max(-b - sqrt(h), 0f);
    }

    // Lo que hay en un punto: aire en X, polvo en Y y ozono en Z. Los dos primeros disminuyen con la altura.
    private static vec3 Mezcla(vec3 p, float polvo)
    {
        float alto = max(length(p) - 6360f, 0f);
        return new vec3(exp(-alto / 8f), exp(-alto / 1.2f) * polvo, max(1f - abs(alto - 25f) / 15f, 0f));
    }

    // Qué parte de la luz queda después de cruzar esa mezcla. El aire quita más azul que rojo.
    private static vec3 Queda(vec3 mezcla)
    {
        vec3 quita = new vec3(0.0058f, 0.0135f, 0.0331f) * mezcla.X + new vec3(0.0044f) * mezcla.Y + new vec3(0.00065f, 0.00188f, 0.00009f) * mezcla.Z;
        return exp(-quita);
    }

    // La luz del sol que llega a un punto del aire.
    public static vec3 SolEn(vec3 p, vec3 l, float polvo)
    {
        if (Chocar(p, l) > 0f) { return new vec3(0f); }
        float paso = Salir(p, l, 6460f) / 6f;
        vec3 suma = new vec3(0f);
        for (int i = 0; i < 6; i++)
        {
            suma += Mezcla(p + l * (paso * ((float)i + 0.5f)), polvo) * paso;
        }
        return Queda(suma);
    }

    // El color del cielo en una dirección: la luz que el aire desvía hacia ti en 16 puntos del camino.
    public static vec3 Cielo(vec3 d, vec3 l, float polvo)
    {
        vec3 p = new vec3(0f, 6360.3f, 0f);
        float suelo = Chocar(p, d);
        float largo = suelo > 0f ? suelo : Salir(p, d, 6460f);

        // El aire desvía la luz casi igual a todos lados. El polvo la desvía hacia adelante.
        float c = dot(d, l);
        float aire = 0.0597f * (1f + c * c);
        float g = 0.76f;
        float brillo = 0.0796f * (1f - g * g) / pow(1f + g * g - 2f * g * c, 1.5f);

        vec3 suma = new vec3(0f);
        vec3 cruzado = new vec3(0f);
        float antes = 0f;
        for (int i = 0; i < 16; i++)
        {
            // Pasos cortos cerca de ti, donde hay más aire, y largos arriba.
            float t = ((float)i + 1f) / 16f;
            float hasta = largo * t * t;
            float paso = hasta - antes;
            vec3 q = p + d * (antes + paso * 0.5f);
            antes = hasta;

            vec3 hay = Mezcla(q, polvo);
            vec3 luz = SolEn(q, l, polvo) * Queda(cruzado + hay * (paso * 0.5f));
            cruzado += hay * paso;

            vec3 desvia = new vec3(0.0058f, 0.0135f, 0.0331f) * (hay.X * aire) + new vec3(0.004f) * (hay.Y * brillo);
            // La luz que ya rebotó en otras partes del aire llega de todos lados.
            vec3 otra = new vec3(0.0058f, 0.0135f, 0.0331f) * (hay.X * 0.02f * smoothstep(-0.2f, 0.4f, l.Y));
            suma += (luz * desvia + Queda(cruzado) * otra) * paso;
        }
        return suma;
    }
}
```

`Salir` y `Chocar` son la misma cuenta: dónde toca un rayo una esfera. La Tierra es una esfera de 6360 km de radio, y el aire llega hasta los 6460.

Cuando el sol baja del horizonte, `SolEn` devuelve 0 cerca del suelo, pero arriba todavía llega luz. Por eso el cielo sigue rojo unos minutos después del atardecer. No hay que programarlo: sale de la cuenta.

## Guardar el cielo

El cálculo es caro: 16 puntos, y en cada uno otros 6 hacia el sol. Son 96 pasos por pixel. Además, la isla y el mar necesitan la luz de todas las direcciones, también la de detrás de la cámara.

**¿Qué necesito?** El cielo entero, listo para leer. **¿Y para eso?** Una imagen donde cada pixel sea una dirección:

| Lugar en la imagen | Dirección |
| --- | --- |
| De izquierda a derecha | La vuelta completa, 360° |
| Abajo | Hacia el suelo |
| En el centro | El horizonte |
| Arriba | Lo más alto del cielo |

![El cielo entero en una imagen](../../assets/production/mapacielo.jpg)

Es la misma forma que tiene la foto `atardecer.hdr`. Por eso el Shader Viewer puede usar esta imagen en el mismo lugar: prepara la luz que llega de cada lado y la da a `Irradiancia` y `Reflejos`. No tienes que cambiar la isla ni el mar.

### Las nubes

Las nubes están en una capa plana, a la misma altura. El rayo toca esa capa en `d.XZ / d.Y`. Si miras hacia arriba, la toca cerca. Si miras casi al horizonte, la toca muy lejos, y las nubes se ven pequeñas y juntas.

Un ruido decide dónde hay nube. Otra lectura, un poco más hacia el sol, dice si hay más nube delante. Donde la hay, llega menos luz.

### El sol y las estrellas

El sol y las estrellas son demasiado pequeños para la imagen guardada. `CieloDelDia` los añade después, en cada pixel de la pantalla.

Las estrellas no se encienden de noche. Siempre están ahí, y de día el cielo brilla más que ellas. La cuenta es esa: cuanto más brilla el cielo, menos se ven.

Crea `CieloDelDia.cs`:

```csharp title="CieloDelDia.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesCielo
{
    public vec4 LightDirection;
    public float Time;
    public float Potencia;    // ui: 0..40 default 18
    public float Polvo;       // ui: 0..8 default 1
    public float Nubes;       // ui: 0..1 default 0.5
    public float Viento;      // ui: 0..3 default 1
    public float Gris;        // ui: 0..1 default 0
}

// Dibuja el cielo entero en una imagen: de izquierda a derecha, la vuelta completa; de abajo arriba, del suelo a lo alto.
public class GuardarCielo : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesCielo Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    private float Nube(vec2 p)
    {
        vec3 q = new vec3(p.X, p.Y, Ajustes.Time * Ajustes.Viento * 0.02f);
        float forma = Ruido.Capas(q + new vec3(Ajustes.Time * Ajustes.Viento * 0.03f, 0f, 0f), 6);
        float corte = 0.76f - Ajustes.Nubes * 0.5f;
        return smoothstep(corte, corte + 0.2f, forma);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        // La posición en la imagen dice la dirección: X es el giro y Y es la altura.
        float giro = pixel.Clip.X * 3.14159265f;
        float altura = Centrar(pixel.Uv).Y * 1.57079633f;
        // Debajo del horizonte se repite la luz del horizonte.
        altura = max(altura, 0.004f);
        vec3 d = new vec3(cos(giro) * cos(altura), sin(altura), sin(giro) * cos(altura));
        vec3 l = normalize(Tres(Ajustes.LightDirection));

        vec3 luz = Atmosfera.Cielo(d, l, Ajustes.Polvo);
        // De noche el cielo no es negro: queda una luz azul muy débil.
        luz += new vec3(0.0004f, 0.0008f, 0.0019f) * (1.4f - 0.7f * d.Y);

        float libre = 1f;
        if (d.Y > 0f && Ajustes.Nubes > 0f)
        {
            // Las nubes están en una capa plana: el rayo la toca más lejos cuanto más bajo mira.
            vec2 lugar = new vec2(d.X, d.Z) / (d.Y + 0.12f) * 1.6f;
            float nube = Nube(lugar);
            // Otra lectura hacia el sol dice si hay más nube delante, que tapa la luz.
            float tapa = Nube(lugar + new vec2(l.X, l.Z) * 0.12f);

            vec3 sol = Atmosfera.SolEn(new vec3(0f, 6364f, 0f), l, Ajustes.Polvo);
            float cerca = pow(max(dot(d, l), 0f), 8f);
            vec3 alta = Atmosfera.Cielo(new vec3(0f, 1f, 0f), l, Ajustes.Polvo);
            vec3 color = sol * (0.09f + 0.2f * cerca) * exp(tapa * -1.6f) + alta * 1.3f + luz * 0.35f;

            // Cerca del horizonte hay mucho aire delante, y la nube se pierde en él.
            float ver = nube * smoothstep(0.02f, 0.16f, d.Y);
            luz = mix(luz, color, ver * 0.92f);
            libre = 1f - ver;
        }

        // El cielo cubierto: una capa gruesa de nubes reparte la luz del sol, y llega gris de todas partes.
        if (Ajustes.Gris > 0f)
        {
            vec2 lugar = new vec2(d.X, d.Z) / (d.Y + 0.2f) * 1.3f;
            float forma = Ruido.Capas(new vec3(lugar.X + Ajustes.Time * Ajustes.Viento * 0.02f, lugar.Y, 4f), 5);
            vec3 sol = Atmosfera.SolEn(new vec3(0f, 6364f, 0f), l, 1f);
            float brillo = 0.0006f + Color.Brillo(sol) * 0.05f * (0.7f + 0.3f * d.Y) * mix(1f, 0.35f + 1.2f * forma, smoothstep(0f, 0.25f, d.Y));
            luz = mix(luz, new vec3(0.9f, 0.98f, 1.08f) * brillo, Ajustes.Gris);
            libre *= 1f - Ajustes.Gris;
        }

        // El cuarto número guarda cuánto se ve detrás de las nubes.
        return new vec4(luz * Ajustes.Potencia, libre);
    }
}

public struct AjustesFondo
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public vec4 LightDirection;
    public float Time;
    public float Disco;        // ui: 0..4 default 1
    public float Estrellas;    // ui: 0..3 default 1
}

// El fondo: lee el cielo guardado y le añade lo que es demasiado pequeño para esa imagen, el sol y las estrellas.
public class CieloDelDia : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesFondo Ajustes;
    [layout(0, 2)] protected sampler2D MapaCielo;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    // Una estrella en algunas casillas del cielo. Cada una tiene su lugar, su brillo y su ritmo.
    private float Estrella(vec3 d)
    {
        vec3 p = d * 110f;
        vec3 celda = floor(p);
        float azar = Ruido.Azar(celda);
        if (azar < 0.8f) { return 0f; }
        vec3 centro = celda + 0.5f + (new vec3(Ruido.Azar(celda + 7f), Ruido.Azar(celda + 19f), Ruido.Azar(celda + 31f)) - 0.5f) * 0.5f;
        float brillo = fract(azar * 153f);
        float late = 0.75f + 0.25f * sin(Ajustes.Time * (2f + brillo * 3f) + azar * 900f);
        return smoothstep(0.2f, 0f, length(p - centro)) * (0.12f + brillo * brillo * brillo * 1.5f) * late;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 lejos = Ajustes.InverseViewProjection * new vec4(pixel.Clip.X, pixel.Clip.Y, 1f, 1f);
        vec3 d = normalize(Tres(lejos) / lejos.W - Tres(Ajustes.CameraPosition));
        vec3 l = normalize(Tres(Ajustes.LightDirection));

        // La cuenta contraria a la de GuardarCielo: de la dirección a la posición en la imagen.
        float altura = atan(d.Y, length(new vec2(d.X, d.Z))) / 1.57079633f;
        vec2 uv = new vec2(atan(d.Z, d.X) / 6.2831853f, EnUv(new vec2(0f, altura)).Y) + 0.5f;
        vec4 cielo = textureLod(MapaCielo, uv, 0f);
        vec3 luz = Tres(cielo);

        float disco = smoothstep(0.99975f, 0.9999f, dot(d, l)) * Ajustes.Disco * smoothstep(-0.02f, 0f, d.Y);
        luz += Atmosfera.SolEn(new vec3(0f, 6360.3f, 0f), l, 1f) * (disco * 90f * cielo.W);

        // Las estrellas siempre están ahí. Solo se ven cuando el cielo es más oscuro que ellas.
        float oscuro = exp(Color.Brillo(luz) * -20f);
        luz += new vec3(0.8f, 0.9f, 1f) * (Estrella(d) * Ajustes.Estrellas * oscuro * cielo.W * smoothstep(0f, 0.2f, d.Y));

        // Detrás no hay nada: la distancia es muy grande.
        return new vec4(luz, 1000f);
    }
}
```

## La niebla

La niebla hace dos cosas a la vez. Tapa lo que hay detrás, y desvía hacia ti la luz del cielo. Por eso no es gris: es del color de la luz que la rodea.

**¿Qué necesito?** Saber cuánta niebla hay entre la cámara y cada cosa. **¿Y para eso?** La distancia de cada pixel.

Esa distancia ya está guardada. Cada pixel tiene cuatro números, y el color solo usa tres. En los capítulos 9 y 10, la isla y el mar escriben su distancia en el cuarto. El cielo escribe 1000, porque detrás no hay nada.

### Más niebla abajo

La niebla se junta sobre el mar y disminuye al subir. Es otra vez `exp`, ahora con la altura. Con `Altura` en 0.09:

| Altura del punto | Niebla que hay |
| --- | --- |
| 0, el mar | 100 % |
| 0.09 | 37 % |
| 0.18 | 14 % |
| 0.45 | 1 % |

Un ruido que se mueve la separa en bancos, y así no parece una capa lisa.

### Los pasos, donde hacen falta

Hay que sumar la niebla a lo largo del rayo, en 20 pasos. Si los repartes por todo el camino, casi todos caen arriba, donde no hay niebla.

**¿Qué necesito?** Saber dónde entra el rayo en la capa baja y dónde sale. La capa termina en cinco veces `Altura`, donde queda un 1 %. Es una división: cuánto falta para esa altura, entre lo que sube o baja el rayo en cada paso. Con los mismos 20 pasos, la niebla sale mucho más limpia.

Crea `Niebla.cs`:

```csharp title="Niebla.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesNiebla
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public float Time;
    public float Densidad;    // ui: 0..6 default 1.2
    public float Altura;      // ui: 0.02..1 default 0.09
    public float Bancos;      // ui: 0..1 default 0.8
    public float Lejos;       // ui: 0..0.3 default 0.05
    public int Vista;         // ui: 0..2 default 0
}

// La niebla: recorre el aire entre la cámara y la escena, y suma la luz que la niebla desvía hacia ti.
public class Niebla : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesNiebla Ajustes;
    [layout(0, 2)] protected sampler2D Imagen;
    [layout(0, 3)] protected samplerCube Reflejos;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    // Cuánta niebla hay en un punto: mucha junto al mar y menos al subir. Un ruido que se mueve la separa en bancos.
    private float Cuanta(vec3 p)
    {
        float baja = exp(-max(p.Y, 0f) / Ajustes.Altura);
        float forma = Ruido.Capas(new vec3(p.X * 1.7f + Ajustes.Time * 0.05f, p.Y * 5f - Ajustes.Time * 0.02f, p.Z * 1.7f), 3);
        return Ajustes.Densidad * baja * mix(1f, smoothstep(0.4f, 0.68f, forma) * 2.4f, Ajustes.Bancos);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 escena = textureLod(Imagen, pixel.Uv, 0f);
        vec3 camara = Tres(Ajustes.CameraPosition);
        vec4 fin = Ajustes.InverseViewProjection * new vec4(pixel.Clip.X, pixel.Clip.Y, 1f, 1f);
        vec3 d = normalize(Tres(fin) / fin.W - camara);
        float distancia = min(escena.W, 14f);

        // El color de la niebla es la luz borrosa del cielo hacia donde miras.
        vec3 color = Tres(textureLod(Reflejos, normalize(new vec3(d.X, abs(d.Y) * 0.5f + 0.06f, d.Z)), 3.5f));

        // Arriba no hay niebla. El rayo solo se recorre entre el lugar donde entra en la capa baja y el lugar donde sale.
        float techo = Ajustes.Altura * 5f;
        float cruce = (techo - camara.Y) / (abs(d.Y) < 0.0001f ? 0.0001f : d.Y);
        float entra = camara.Y > techo ? (d.Y < 0f ? cruce : distancia) : 0f;
        float sale = camara.Y < techo && d.Y > 0f ? cruce : distancia;
        entra = min(entra, distancia);
        sale = max(min(sale, distancia), entra);

        // Un comienzo distinto en cada pixel convierte los escalones en un grano fino.
        float inicio = Ruido.Azar(new vec3(floor(Centrar(pixel.Uv) * Datos.Resolution.Y * 0.5f), 1f));
        float suma = 0f;
        float antes = entra;
        for (int i = 0; i < 20; i++)
        {
            float t = ((float)i + 1f) / 20f;
            float hasta = entra + (sale - entra) * t * t;
            suma += Cuanta(camara + d * (antes + (hasta - antes) * inicio)) * (hasta - antes);
            antes = hasta;
        }

        // La bruma es igual en todas partes: basta con multiplicar por la distancia. El cielo ya trae la suya.
        float bruma = escena.W > 500f ? 0f : Ajustes.Lejos * distancia;
        float queda = exp(-suma - bruma);

        if (Ajustes.Vista == 1) { return new vec4(new vec3(1f - queda), 1f); }
        if (Ajustes.Vista == 2) { return new vec4(new vec3(distancia / 6f), 1f); }
        return new vec4(mix(color, Tres(escena), queda), escena.W);
    }
}
```

## Míralo

1. Abre la escena del capítulo 10. Elige `Cielo` en la lista de pases y quítalo con la **x**.
2. Añade `GuardarCielo` y muévelo con la flecha hasta el segundo lugar. En `LightDirection`, escribe -0.55, 0.5 y -1.
3. Añade `CieloDelDia` y muévelo al tercer lugar. En `MapaCielo`, elige el pase `GuardarCielo`.
4. En `TerrenoGuardado`, pon `Irradiancia` en el pase `GuardarCielo`. En `Agua`, haz lo mismo con `Reflejos`.
5. En esos dos pases, pulsa la flecha que está junto a `LightDirection`. Ahora los dos toman el sol de `GuardarCielo`.
6. Baja el segundo número de `LightDirection` en `GuardarCielo`, poco a poco, de 0.8 a -0.3. Pasa un día entero.
7. Añade `Niebla` y muévela antes de `ImagenFinal`. En `Reflejos`, elige `GuardarCielo`.
8. Sube `Densidad` y después `Altura`. En `Vista`, 1 muestra cuánta niebla hay y 2 muestra la distancia.

![El sol baja, el cielo cambia y la niebla llega a la isla](../../assets/production/es/see-sky.mp4)

![La niebla con el sol bajo](../../assets/production/niebla.jpg)

## Cuánto cuesta

En el equipo donde se hizo este tutorial, `GuardarCielo` tarda unos **3** milisegundos y `Niebla` unos **6**.

El cielo cambia despacio, así que en un juego no hace falta calcularlo en cada imagen. Dibuja una parte cada vez, o hazlo a la mitad de resolución y guarda el resultado. La niebla también se puede calcular a la mitad de resolución, porque es suave.

## Cuándo usarlo y cuándo no

| Técnica | Úsala | No la uses |
| --- | --- | --- |
| Cielo calculado | Mundos abiertos, cambio de hora | En un nivel con una sola hora: una foto cuesta menos |
| Nubes en una capa plana | Cielos vistos desde el suelo | Si el jugador vuela entre ellas: ahí usa los volúmenes del tutorial experto |
| Bruma con la distancia | Siempre que haya algo lejos | En interiores pequeños |
| Niebla por pasos | Niebla baja, bancos, pantanos | Si toda la niebla es igual: ahí basta con multiplicar |

## Retos

1. Haz que pasen 24 horas en un minuto, moviendo la dirección con `Time`.
2. Haz un cielo de otro planeta: cambia los tres números que dicen cuánto desvía el aire. ¿Qué color tiene entonces el atardecer?
3. Haz que la niebla aparezca al amanecer y se vaya cuando el sol sube.

## Explícalo tú

Explica por qué el cielo es azul y el atardecer es rojo con una sola idea: qué pasa con el azul cuando la luz cruza el aire.
