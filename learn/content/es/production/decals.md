---
title: Decals
summary: Un círculo de magia que sigue la forma del suelo y golpes que queman la hierba, sin cambiar el terreno.
order: 13
---

**El problema:** un personaje golpea el suelo y quieres dejar una marca. No puedes pintarla en la textura del terreno, porque la textura se repite por toda la isla. Y si pones un cuadrado plano encima, el suelo tiene relieve: una parte del cuadrado queda en el aire y otra queda enterrada.

Un **decal** es una imagen proyectada sobre algo que ya está dibujado. Sigue la forma del suelo, y puedes ponerla y quitarla cuando quieras.

![La isla sin marcas, con un círculo de magia y con el suelo quemado](../../assets/production/decals.jpg)

Divide el problema en cuatro preguntas:

- **¿Dónde se pinta?** Dentro de una caja.
- **¿Qué punto del suelo hay en cada pixel?** Lo dice la distancia que ya guardas.
- **¿En qué lugar del dibujo está ese punto?** Se mide desde el centro de la caja.
- **¿Qué se pinta?** Una luz, una mancha o un relieve.

## Una caja que pinta lo que tiene dentro

Pon una caja sobre el suelo, de manera que la hierba quede dentro. El shader de la caja no dibuja sus paredes. En cada pixel que la caja cubre, hace esto:

1. Busca el punto de la escena que se ve en ese pixel.
2. Pregunta si ese punto está dentro de la caja.
3. Si está dentro, lo pinta. Si está fuera, no hace nada.

![A la izquierda, la caja; a la derecha, el dibujo que deja en el suelo](../../assets/production/caja.jpg)

En la imagen de la izquierda, los colores muestran los puntos que están dentro. El resto de la caja no toca nada.

### Una caja sin modelo

Una caja tiene 6 caras. Cada cara son 2 triángulos, y cada triángulo tiene 3 vértices: 6 × 2 × 3 = **36 vértices**.

`Esquina` recibe el número del vértice y devuelve su lugar. **¿Cómo?** Divide el número entre 6: el resultado dice la cara, y lo que sobra dice cuál de sus vértices es.

| Vértice | Cara (`indice / 6`) | Cuál (`indice % 6`) |
| --- | --- | --- |
| 0 | 0 | 0 |
| 7 | 1 | 1 |
| 35 | 5 | 5 |

### El punto que se ve en el pixel

**¿Qué necesito?** La posición del suelo en ese pixel. **¿Y para eso?** Tres datos: dónde está la cámara, hacia dónde mira el pixel y a qué distancia está el suelo.

La cámara ya la conoces. La dirección va de la cámara a la pared de la caja, y pasa por ese pixel. La distancia es el cuarto número de la imagen, el mismo que usaste con la niebla y con la lluvia:

```csharp
vec3 punto = camara + normalize(pixel.Mundo - camara) * m.Escena.W;
```

Prueba con números. La cámara está en `(0, 1, 0)`, el pixel mira hacia `(0, -0.6, 0.8)` y la distancia es 1.5:

| | X | Y | Z |
| --- | --- | --- | --- |
| Cámara | 0 | 1 | 0 |
| Dirección × 1.5 | 0 | -0.9 | 1.2 |
| Punto | 0 | 0.1 | 1.2 |

### Dentro o fuera

Ahora mide el punto desde el centro de la caja. La caja tiene tres direcciones: el lado, el frente y arriba. `dot` dice cuánto avanza el punto en cada una. Después divide entre la medida de la caja.

El resultado va de -1 a 1 dentro de la caja, tenga el tamaño que tenga:

| Distancia al centro | Medida de la caja | Resultado | Qué pasa |
| --- | --- | --- | --- |
| 0 | 0.16 | 0 | Está en el centro |
| 0.08 | 0.16 | 0.5 | Está a mitad de camino |
| 0.16 | 0.16 | 1 | Está en la pared |
| 0.24 | 0.16 | 1.5 | Está fuera: no se pinta |

El punto está dentro si los tres números están entre -1 y 1. Por eso basta con mirar el mayor de los tres.

Dos de esos números, el del lado y el del frente, son también el lugar en el dibujo. Ya tienes las coordenadas que necesitabas.

### En una cuesta

Si la caja está recta y el suelo está inclinado, una parte de la hierba sale por el techo. El dibujo queda cortado.

![A la izquierda, la caja recta corta el dibujo; a la derecha, la caja se inclina con el suelo](../../assets/production/inclinar.jpg)

**¿Qué necesito?** Que la caja tenga la misma inclinación que el suelo. **¿Y para eso?** La normal del suelo en su centro. Está guardada en `MapaAltura` desde el capítulo 9, junto a la altura.

El vértice lee la altura para poner la caja en su lugar, y lee la normal para inclinarla. Tú solo escribes dónde va.

### El borde

Una pared vertical dentro de la caja estira el dibujo, porque muchos de sus puntos caen en el mismo lugar. Compara la normal de ese punto con la dirección de la caja: si son muy distintas, el dibujo desaparece poco a poco.

Haz lo mismo cerca del techo y del fondo. Así nunca se ve un corte.

Crea `Decal.cs`:

```csharp title="Decal.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesDecal
{
    public vec2 Lugar;         // ui: -1.2..1.2 default -0.34,0.5
    public float Medida;       // ui: 0.02..0.6 default 0.16
    public float Hondo;        // ui: 0.01..0.5 default 0.1
    public float Giro;         // ui: 0..6.3 default 0
    public float Alinear;      // ui: 0..1 default 1
    public int Vista;          // ui: 0..2 default 0
}

public struct PixelDecal
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec4 Donde;    // el mismo lugar de la pantalla, para leer la imagen
    [location(1)] public vec3 Mundo;    // el punto de la caja
    [location(2)] public vec3 Centro;
    [location(3)] public vec3 Arriba;
    [location(4)] public vec3 Frente;
    [location(5)] public vec2 Propio;   // la medida de esta caja y su número al azar
}

public struct PixelDecalIn
{
    [location(0)] public vec4 Donde;
    [location(1)] public vec3 Mundo;
    [location(2)] public vec3 Centro;
    [location(3)] public vec3 Arriba;
    [location(4)] public vec3 Frente;
    [location(5)] public vec2 Propio;
}

// Lo que un decal sabe de un pixel.
public struct Marca
{
    public vec4 Escena;     // el color que ya estaba y su distancia
    public vec3 Dentro;     // el lugar dentro de la caja: de -1 a 1
    public vec3 Normal;     // hacia dónde mira el suelo
    public vec3 Lado;
    public float Fuerza;    // 0 fuera de la caja, 1 dentro
}

// Una caja que pinta lo que tiene dentro.
public abstract class Decal : Escena
{
    [uniform, layout(0, 1)] protected AjustesDecal Ajustes;
    [layout(0, 2)] protected sampler2D Imagen;
    [layout(0, 3)] protected sampler2D MapaAltura;

    // Una esquina de la caja. Son 6 caras y cada una tiene 2 triángulos: 36 vértices.
    private static vec3 Esquina(int indice)
    {
        int cara = indice / 6;
        int e = indice % 6;
        float a = e == 1 || e == 2 || e == 4 ? 1f : -1f;
        float b = e == 2 || e == 4 || e == 5 ? 1f : -1f;
        float lado = cara % 2 == 0 ? 1f : -1f;
        int eje = cara / 2;
        if (eje == 0) { return new vec3(lado, a, b); }
        if (eje == 1) { return new vec3(a, lado, b); }
        return new vec3(a, b, lado);
    }

    // La altura del suelo y su normal, guardadas en el capítulo 9.
    private vec4 Suelo(vec2 lugar)
    {
        vec4 datos = textureLod(MapaAltura, lugar / 3f + 0.5f, 0f);
        return new vec4(Tres(datos), datos.W);
    }

    // Pone la caja sobre el suelo y la inclina igual que él.
    protected PixelDecal PonerCaja(int indice, vec2 lugar, float medida, float giro, float azar)
    {
        vec4 datos = Suelo(lugar);
        vec3 recta = new vec3(0f, 1f, 0f);
        vec3 inclinada = new vec3(datos.Y, datos.Z, datos.W);
        vec3 arriba = normalize(mix(recta, inclinada, Ajustes.Alinear));
        vec3 lado = normalize(cross(arriba, new vec3(sin(giro), 0f, cos(giro))));
        vec3 frente = cross(lado, arriba);

        vec3 esquina = Esquina(indice);
        vec3 centro = new vec3(lugar.X, datos.X, lugar.Y);
        vec3 mundo = centro + (lado * esquina.X + frente * esquina.Z) * medida + arriba * (esquina.Y * Ajustes.Hondo);

        PixelDecal pixel;
        pixel.Pantalla = Datos.ViewProjection * new vec4(mundo, 1f);
        pixel.Donde = pixel.Pantalla;
        pixel.Mundo = mundo;
        pixel.Centro = centro;
        pixel.Arriba = arriba;
        pixel.Frente = frente;
        pixel.Propio = new vec2(medida, azar);
        return pixel;
    }

    // Del lugar en la pantalla a la posición en la imagen: de 0 a 1.
    private static vec2 EnLaImagen(vec4 donde)
    {
        vec2 p = new vec2(donde.X, donde.Y) / donde.W;
        return new vec2(p.X, p.Y) * 0.5f + 0.5f;
    }

    // Busca el punto de la escena que se ve en este pixel, y lo mide desde el centro de la caja.
    protected Marca Buscar(PixelDecalIn pixel)
    {
        vec4 escena = textureLod(Imagen, EnLaImagen(pixel.Donde), 0f);
        Marca m;
        m.Escena = new vec4(Tres(escena), escena.W);

        vec3 camara = Tres(Datos.CameraPosition);
        vec3 punto = camara + normalize(pixel.Mundo - camara) * m.Escena.W;
        vec3 r = punto - pixel.Centro;
        m.Lado = cross(pixel.Arriba, pixel.Frente);
        m.Dentro = new vec3(dot(r, m.Lado) / pixel.Propio.X, dot(r, pixel.Arriba) / Ajustes.Hondo, dot(r, pixel.Frente) / pixel.Propio.X);

        vec4 datos = Suelo(new vec2(punto.X, punto.Z));
        m.Normal = normalize(new vec3(datos.Y, datos.Z, datos.W));

        vec3 lejos = abs(m.Dentro);
        float fuera = max(lejos.X, max(lejos.Y, lejos.Z));
        // Cerca del techo y del fondo de la caja, y en las paredes, el dibujo desaparece poco a poco.
        m.Fuerza = fuera > 1f ? 0f : smoothstep(1f, 0.6f, lejos.Y) * smoothstep(0.15f, 0.45f, dot(m.Normal, pixel.Arriba));
        return m;
    }
}
```

`Decal` es una clase abstracta: busca el punto y lo mide, pero no decide qué se pinta. Eso lo hace cada clase que hereda de ella.

## Un círculo de magia

El círculo no usa ninguna imagen. Cada línea sale de una distancia, así que se ve nítido aunque la cámara se acerque.

**¿Qué necesito para un aro?** La distancia de cada punto al centro. Si restas 0.93, el resultado es 0 justo en el aro. `Trazo` recibe ese número y devuelve la luz:

| Distancia al centro | Menos 0.93 | Luz |
| --- | --- | --- |
| 0.93 | 0 | Toda: es la línea |
| 0.90 | -0.03 | Poca: es la luz de alrededor |
| 0.70 | -0.23 | Ninguna |

Con la misma idea salen las demás partes:

- **La estrella** son dos triángulos. Uno es el otro girado media vuelta.
- **Los signos** están en 24 casillas. El ángulo del punto dice en qué casilla está, y un número al azar decide sus líneas.
- **La carga** compara la distancia con `Carga`. Al subirla, el círculo aparece desde el centro.
- **La onda** es un aro que crece con el tiempo y da más luz a todo lo que toca.

Al final, el color se **suma** a la escena. Sumar solo puede aclarar, y por eso parece luz.

Crea `CirculoMagico.cs`:

```csharp title="CirculoMagico.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesCirculo
{
    public vec4 Tinte;         // ui: color default 0.25,0.75,1
    public float Intensidad;   // ui: 0..20 default 6
    public float Carga;        // ui: 0..1 default 1
    public float Rapidez;      // ui: 0..3 default 0.4
}

// Un círculo de magia proyectado en el suelo.
public class CirculoMagico : Decal
{
    [uniform, layout(0, 5)] protected AjustesCirculo Circulo;

    [ShaderStage(Stage.Vertex)]
    public PixelDecal Vertex([gl_VertexIndex] int indice)
    {
        return PonerCaja(indice, Ajustes.Lugar, Ajustes.Medida, Ajustes.Giro, 0f);
    }

    // Una línea con el centro muy claro y una luz suave alrededor. Recibe lo lejos que está el punto.
    private static float Trazo(float lejos)
    {
        float d = abs(lejos);
        return smoothstep(0.014f, 0.004f, d) + exp(d * -38f) * 0.28f;
    }

    // Tres líneas rectas que forman un triángulo.
    private static float Triangulo(vec2 p)
    {
        float a = max(p.Y, max(p.X * 0.866f - p.Y * 0.5f, p.X * -0.866f - p.Y * 0.5f));
        return a - 0.27f;
    }

    // Un signo distinto en cada casilla: el azar decide qué líneas lleva.
    private static float Signo(vec2 p, float azar)
    {
        float dentro = smoothstep(0.42f, 0.36f, abs(p.Y));
        float recta = smoothstep(0.1f, 0.03f, abs(p.X + (azar - 0.5f) * 0.4f)) * dentro;
        float cruza = smoothstep(0.1f, 0.03f, abs(p.Y - p.X * (azar > 0.5f ? 1.2f : -1.2f))) * step(abs(p.X), 0.3f);
        float corta = smoothstep(0.1f, 0.03f, abs(p.Y - fract(azar * 7f) * 0.5f + 0.1f)) * step(abs(p.X), 0.28f);
        return max(recta, fract(azar * 13f) > 0.4f ? cruza : corta);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelDecalIn pixel)
    {
        Marca m = Buscar(pixel);
        if (Ajustes.Vista == 1) { return new vec4(abs(m.Dentro) * m.Fuerza, m.Escena.W); }
        if (Ajustes.Vista == 2) { return new vec4(Tres(m.Escena) + 0.12f, m.Escena.W); }
        if (m.Fuerza <= 0f) { discard(); }

        vec2 p = new vec2(m.Dentro.X, m.Dentro.Z);
        float r = length(p);
        // La vuelta completa va de 0 a 1.
        float vuelta = atan(p.Y, p.X) / 6.2831853f + 0.5f;
        float tiempo = Datos.Time * Circulo.Rapidez;

        // Los aros y la estrella de dos triángulos, que gira hacia el otro lado.
        float dibujo = Trazo(r - 0.93f) + Trazo(r - 0.86f) * 0.7f + Trazo(r - 0.58f);
        float c = cos(tiempo * 0.5f);
        float s = sin(tiempo * 0.5f);
        vec2 girado = new vec2(p.X * c - p.Y * s, p.X * s + p.Y * c);
        float estrella = Trazo(Triangulo(girado)) + Trazo(Triangulo(girado * -1f));
        dibujo += estrella * smoothstep(0.585f, 0.57f, r) + Trazo(r - 0.2f) * 0.8f;

        // Los signos: 24 casillas entre dos aros.
        float casilla = fract(vuelta + tiempo * 0.06f) * 24f;
        float azar = Ruido.Azar(new vec3(floor(casilla), 4f, 9f));
        vec2 signo = new vec2(fract(casilla) - 0.5f, (r - 0.72f) / 0.2f);
        dibujo += Signo(signo, azar) * (0.55f + 0.45f * sin(Datos.Time * 2f + azar * 30f));

        // La carga dibuja el círculo desde el centro, y una onda sale hacia fuera.
        float llega = smoothstep(Circulo.Carga * 1.1f, Circulo.Carga * 1.1f - 0.1f, r);
        float onda = fract(Datos.Time * 0.45f);
        float pulso = smoothstep(0.12f, 0f, abs(r - onda)) * (1f - onda);
        float luz = dibujo * (1f + pulso * 1.5f) + (pulso * 0.12f + 0.05f) * smoothstep(0.95f, 0.8f, r);

        vec3 color = Tres(Circulo.Tinte) * (luz * llega * m.Fuerza * Circulo.Intensidad * 0.12f);
        // La parte más intensa se acerca al blanco.
        color = color + new vec3(dot(color, color) * 0.12f);
        return new vec4(Tres(m.Escena) + color, m.Escena.W);
    }
}
```

## La marca de un golpe

Una quemadura hace lo contrario: quita luz. Por eso el color se **multiplica** por un número pequeño. Mira la diferencia con una hierba que vale 0.4:

| Operación | Cuenta | Resultado | Para qué sirve |
| --- | --- | --- | --- |
| Sumar | 0.4 + 0.5 | 0.9 | Luz, magia, fuego |
| Multiplicar | 0.4 × 0.07 | 0.03 | Quemado, sangre, humedad, suciedad |
| Mezclar | `mix(0.4, 0.8, 1)` | 0.8 | Pintura, carteles, hojas |

![El suelo antes del golpe, después del golpe y al atardecer](../../assets/production/marcas.jpg)

### Un relieve sin cambiar el suelo

El golpe deja un hueco con grietas. Pero el suelo ya está dibujado, y su luz ya está calculada. **¿Cómo le pones relieve?**

**¿Qué necesito?** La luz que tendría el suelo con el hueco. **¿Y para eso?** Saber cuánto cambia. Calcula la luz dos veces, con la normal vieja y con la normal nueva, y divide:

| Lugar | Luz antes | Luz ahora | Cambio |
| --- | --- | --- | --- |
| La parte que mira al sol | 0.8 | 1.2 | × 1.5 |
| Un sitio sin hueco | 0.8 | 0.8 | × 1 |
| La parte que da la espalda al sol | 0.8 | 0.4 | × 0.5 |

Multiplica el color que ya estaba por ese cambio. Un lado del hueco se aclara, el otro se oscurece, y el ojo ve un relieve.

La normal nueva sale de una altura, igual que en el terreno: miras la altura en dos puntos cercanos y restas.

### El fuego de las grietas

Las grietas son las crestas de un ruido. Ese mismo número sirve dos veces: baja la altura y dice dónde hay fuego. El fuego se suma al final, porque es luz.

### Muchas marcas en un solo pase

Cada golpe es una caja más. No hace falta un pase por golpe: el pase dibuja la caja varias veces, y `cual` dice qué copia es. Con ese número, cada copia elige su lugar, su medida y su giro.

En tu juego, esos datos vienen de una lista: cada vez que alguien golpea el suelo, añades una marca. Cuando la lista se llena, borras la más antigua.

Crea `Quemadura.cs`:

```csharp title="Quemadura.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesQuemadura
{
    public float Esparcir;     // ui: 0..1 default 0.1
    public float Negro;        // ui: 0..1 default 0.9
    public float Bulto;        // ui: 0..2 default 1
    public float Calor;        // ui: 0..1 default 0.7
}

// La marca de un golpe: suelo quemado, un hueco con grietas y fuego dentro de ellas.
public class Quemadura : Decal
{
    [uniform, layout(0, 5)] protected AjustesQuemadura Golpe;

    // Cada instancia es otra marca: el número de instancia elige su lugar, su medida y su giro.
    [ShaderStage(Stage.Vertex)]
    public PixelDecal Vertex([gl_VertexIndex] int indice, [gl_InstanceIndex] int cual)
    {
        float n = (float)cual;
        float azar = Ruido.Azar(new vec3(n, 2f, 5f));
        vec2 mueve = new vec2(Ruido.Azar(new vec3(n, 11f, 3f)), Ruido.Azar(new vec3(n, 17f, 8f))) - 0.5f;
        if (cual == 0) { mueve = new vec2(0f, 0f); }
        vec2 lugar = Ajustes.Lugar + mueve * (Golpe.Esparcir * 4f);
        float medida = Ajustes.Medida * (cual == 0 ? 1f : 0.35f + azar * 0.5f);
        return PonerCaja(indice, lugar, medida, Ajustes.Giro + azar * 6f, azar);
    }

    // Las grietas son las crestas de un ruido torcido por otro ruido.
    private static float Grieta(vec2 p, float azar)
    {
        vec2 q = p * 4.2f + azar * 40f;
        q = q + new vec2(Relieve.Valor(q * 2.3f), Relieve.Valor(q * 2.3f + 19f)) * 0.7f;
        float cresta = Relieve.Cresta(Relieve.Valor(q));
        return smoothstep(0.84f, 0.97f, cresta) * smoothstep(0.85f, 0.25f, length(p));
    }

    // La altura del golpe: un hueco, un borde levantado y las grietas.
    private static float Altura(vec2 p, float azar)
    {
        float r = length(p);
        float hueco = -0.16f * smoothstep(0.55f, 0f, r);
        float borde = 0.05f * smoothstep(0.2f, 0f, abs(r - 0.55f));
        return hueco + borde - Grieta(p, azar) * 0.05f;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelDecalIn pixel)
    {
        Marca m = Buscar(pixel);
        if (Ajustes.Vista == 1) { return new vec4(abs(m.Dentro) * m.Fuerza, m.Escena.W); }
        if (Ajustes.Vista == 2) { return new vec4(Tres(m.Escena) + 0.12f, m.Escena.W); }
        if (m.Fuerza <= 0f) { discard(); }

        vec2 p = new vec2(m.Dentro.X, m.Dentro.Z);
        float azar = pixel.Propio.Y;
        // Un ruido rompe el borde para que la mancha no sea un círculo perfecto.
        float r = length(p) + (Relieve.Valor(p * 5f + azar * 30f) - 0.5f) * 0.35f;
        float mancha = smoothstep(0.92f, 0.3f, r) * m.Fuerza;

        // La luz con la normal nueva, dividida entre la luz con la normal vieja: es el cambio que hay que aplicar.
        float e = 0.02f;
        float aqui = Altura(p, azar);
        float x = aqui - Altura(p + new vec2(e, 0f), azar);
        float z = aqui - Altura(p + new vec2(0f, e), azar);
        vec3 bulto = (m.Lado * x + pixel.Frente * z) * (Golpe.Bulto / e);
        vec3 nueva = normalize(m.Normal + bulto);
        vec3 l = HaciaLaLuz();
        float antes = 0.35f + max(dot(m.Normal, l), 0f);
        float ahora = 0.35f + max(dot(nueva, l), 0f);
        float cambio = mix(1f, ahora / antes, m.Fuerza);

        vec3 color = Tres(m.Escena) * cambio;
        vec3 ceniza = color * new vec3(0.07f, 0.06f, 0.055f);
        color = mix(color, ceniza, mancha * Golpe.Negro);

        // El fuego: solo dentro de las grietas, más fuerte en el centro, y se mueve.
        float vivo = 0.6f + 0.4f * sin(Datos.Time * 1.7f + Relieve.Valor(p * 6f + Datos.Time * 0.3f) * 9f);
        float calor = Grieta(p, azar) * m.Fuerza * Golpe.Calor * smoothstep(0.85f, 0.1f, length(p)) * vivo;
        color = color + new vec3(6f, 1.3f, 0.16f) * (calor * calor * 1.6f) + new vec3(1.2f, 0.16f, 0.02f) * (calor * 0.6f);
        return new vec4(color, m.Escena.W);
    }
}
```

## Míralo

1. Abre la escena del capítulo 12 y quita `Nevada`. Pon `Gris`, `Mojado` y `Nieve` en 0, y sube `Sol` a 5 en la isla y en el mar.
2. Añade `CirculoMagico` y muévelo antes de `Niebla`.
3. En `Drawing`, escribe 36 en `Vertices` y elige `The previous image` en `Draws on`.
4. En `Textures`, elige el pase `GuardarAltura` en `MapaAltura`.
5. Pon `Vista` en 1 para ver la caja. Después vuelve a 0.
6. Mueve los dos números de `Lugar`: el círculo recorre la isla y sigue su forma.
7. Baja `Carga` a 0 y súbela a 1.
8. Añade `Quemadura`, muévela antes de `Niebla` y repite los pasos 3 y 4. Escribe 9 en `Instances`.
9. Mueve `Esparcir` y `Calor`.

![El círculo recorre el suelo y después aparecen las marcas de los golpes](../../assets/production/es/see-decals.mp4)

El orden importa. Los decals van después del suelo, porque necesitan que esté dibujado. Y van antes de la niebla, para que la niebla también los cubra.

## Cuánto cuesta

Un decal solo trabaja en los pixels que cubre su caja. En el equipo donde se hizo este tutorial, dibujar **200** círculos a la vez tarda unos **8** milisegundos, y **360** quemaduras tardan unos **10**. Uno solo casi no se nota.

Si una caja llena la pantalla, trabaja en todos los pixels. Haz la caja solo tan grande como el dibujo.

## Cuándo usarlo y cuándo no

| Técnica | Úsala | No la uses |
| --- | --- | --- |
| Decal en una caja | Marcas que aparecen durante el juego, zonas de ataque, carteles | Si la marca no cambia nunca: píntala en la textura |
| Decal que suma luz | Magia, avisos en el suelo | Para oscurecer: sumar no puede |
| Decal con relieve | Golpes, balas, pisadas | Si el hueco debe tapar cosas o tener fondo de verdad: cambia la altura del terreno |
| Muchas copias en un pase | Más de dos o tres marcas iguales | Si cada marca necesita un shader distinto |

Un decal pinta todo lo que entra en su caja, también un personaje que pase por encima. Haz la caja poco alta, o dibuja los decals antes que los personajes.

## Retos

1. Haz que las marcas se enfríen: baja `Calor` y después `Negro` con el tiempo de cada una.
2. Dibuja una zona de ataque con forma de cono. Usa el ángulo del punto, igual que en los signos.
3. Haz pisadas en la nieve del capítulo 12: un hueco con borde, sin fuego, y dos filas de copias que avanzan.

## Explícalo tú

Explica cómo sabe la caja qué punto del suelo hay en un pixel, si ella no toca el suelo.
