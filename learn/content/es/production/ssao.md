---
title: "SSAO: la luz que no llega a los rincones"
summary: Oscurece los rincones, las grietas y el lugar donde dos objetos se tocan, usando solo la imagen que ya tienes.
order: 14
---

**El problema:** pones una estatua en un patio de piedra y parece que flota. Tiene buen color y buena luz, pero nada dice que toca el suelo.

Falta una cosa. En un rincón, la piedra tapa una parte del cielo. Llega menos luz, y por eso el rincón es más oscuro. En tu escena, todos los lugares reciben la misma luz ambiente.

![El patio sin oclusión, con oclusión y la oclusión sola](../../assets/production/ssao.jpg)

A esto se le llama **oclusión ambiental**. **SSAO** significa oclusión ambiental en el espacio de la pantalla: se calcula con la imagen, sin volver a mirar los modelos.

Divide el problema en cuatro preguntas:

- **¿Qué hay cerca de cada punto?** Lo dice la distancia que guarda la escena.
- **¿Cuánto cielo le queda?** Se prueban varias direcciones y se cuentan las que están libres.
- **¿Cómo se quita el grano?** Se mezclan los pixeles vecinos.
- **¿A qué luz se le resta?** Solo a la luz ambiente.

## Una escena que guarda dos imágenes

**¿Qué necesito?** Quitar luz ambiente y dejar igual la luz del sol. **¿Y para eso?** Tener las dos separadas. Si solo guardas la suma, ya no sabes cuánto era de cada una.

Por eso la escena escribe dos imágenes a la vez:

| Imagen | Los tres primeros números | El cuarto número |
| --- | --- | --- |
| `Luz` | La luz completa | La distancia a la cámara |
| `Ambiente` | Solo la luz ambiente | La rugosidad |

La rugosidad no hace falta hoy. La vas a usar en el capítulo siguiente, con los reflejos.

### Un patio sin modelos

En el capítulo de los decals dibujaste una caja con 36 vértices. Un patio de piedra son muchas cajas. El pase dibuja **90** copias, y `Elegir` decide qué es cada una:

| Copia | Qué es |
| --- | --- |
| 0 | El suelo |
| 1 y 2 | Los dos escalones de la estatua |
| 3 a 34 | Ocho columnas de cuatro piezas |
| 35 a 64 | El muro del fondo |
| 65 a 89 | Piedras sueltas |

`PiedraDelPatio` hereda de `Suelo`, así que ya sabe leer la roca sin que se repita. Es abstracta: tiene la forma y el material. `Patio` hereda de ella y la dibuja. `Estatua` hereda de `Material`, y sirve para cualquier modelo. `Patio` y `Estatua` escriben las mismas dos imágenes.

Crea `Patio.cs`:

```csharp title="Patio.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

// Dos imágenes a la vez: la luz completa y, aparte, la luz que llega de todas partes.
public struct SalidaEscena
{
    [location(0)] public vec4 Luz;         // el color y la distancia a la cámara
    [location(1)] public vec4 Ambiente;    // la luz ambiente y la rugosidad
}

public struct AjustesPatio
{
    public float Sol;          // ui: 0..10 default 0.6
    public float Tono;         // ui: 0..1 default 0.75
}

public struct PixelPiedra
{
    [gl_Position] public vec4 Pantalla;
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public float Losas;
}

public struct PixelPiedraIn
{
    [location(0)] public vec3 Punto;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public float Losas;
}

// Un bloque de piedra: dónde está, cuánto mide y cuánto gira.
public struct Bloque
{
    public vec3 Centro;
    public vec3 Medida;
    public float Giro;
}

// Reparte la luz del entorno entre el reflejo y el color de la superficie.
public static class Entorno
{
    // Qué parte de la luz que llega de un lado sale como reflejo.
    public static vec3 Parte(vec3 f0, float nv, float rugosidad)
    {
        float borde = Pbr.Borde(nv, rugosidad);
        float toda = Pbr.UnRebote(nv, rugosidad);
        return f0 * max(toda - borde, 0f) + borde;
    }

    public static vec3 Repartir(Superficie s, float nv, vec3 reflejo, vec3 suave)
    {
        vec3 f0 = mix(new vec3(0.04f), s.Color, s.Metal);
        vec3 parte = Parte(f0, nv, s.Rugosidad);
        return reflejo * parte + suave * s.Color * (new vec3(1f) - parte) * (1f - s.Metal);
    }
}

// El cielo, en las dos imágenes. Está tan lejos que nada lo tapa.
public class FondoDelPatio : Lienzo
{
    [uniform, layout(0, 1)] protected DatosCielo Camara;
    [layout(0, 2)] protected samplerCube Cielo;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    public SalidaEscena Fragment(PixelLienzoIn pixel)
    {
        vec4 lejos = Camara.InverseViewProjection * new vec4(pixel.Clip.X, pixel.Clip.Y, 1f, 1f);
        vec3 d = normalize(Tres(lejos) / lejos.W - Tres(Camara.CameraPosition));
        SalidaEscena o;
        o.Luz = new vec4(Tres(textureLod(Cielo, d, Camara.Nitidez)), 1000f);
        o.Ambiente = new vec4(0f, 0f, 0f, 1f);
        return o;
    }
}

// Un patio de piedra sin ningún modelo: cada copia de una caja es un bloque.
public abstract class PiedraDelPatio : Suelo
{
    [layout(0, 6)] protected samplerCube Reflejos;
    [layout(0, 7)] protected samplerCube Irradiancia;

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

    private static vec3 Mira(int indice)
    {
        int cara = indice / 6;
        float lado = cara % 2 == 0 ? 1f : -1f;
        int eje = cara / 2;
        return new vec3(eje == 0 ? lado : 0f, eje == 1 ? lado : 0f, eje == 2 ? lado : 0f);
    }

    // El número de la copia decide qué bloque es.
    private static Bloque Elegir(int cual)
    {
        Bloque b;
        b.Giro = 0f;
        b.Centro = new vec3(0f, -1.55f, 0f);
        b.Medida = new vec3(9f, 0.25f, 9f);
        // La base de la estatua: dos escalones.
        if (cual == 1) { b.Centro = new vec3(0f, -1.22f, 0f); b.Medida = new vec3(1.75f, 0.08f, 1.75f); }
        if (cual == 2) { b.Centro = new vec3(0f, -1.06f, 0f); b.Medida = new vec3(1.4f, 0.08f, 1.4f); }

        // Ocho columnas de cuatro piezas, en dos filas.
        if (cual > 2 && cual < 35)
        {
            int n = (cual - 3) / 4;
            int pieza = (cual - 3) % 4;
            float x = n < 4 ? -2.5f : 2.5f;
            float z = (float)(n % 4) * 1.7f - 3.4f;
            float alto = Ruido.Azar(new vec3((float)n, 3f, 7f));
            // Dos columnas están rotas.
            float largo = n == 3 ? 0.55f : (n == 6 ? 1f : 1.75f);
            b.Centro = new vec3(x, -1.2f, z);
            b.Medida = new vec3(0.42f, 0.1f, 0.42f);
            if (pieza == 1) { b.Centro = new vec3(x, -1.02f, z); b.Medida = new vec3(0.34f, 0.08f, 0.34f); }
            if (pieza == 2) { b.Centro = new vec3(x, largo - 0.94f, z); b.Medida = new vec3(0.24f, largo, 0.24f); b.Giro = (alto - 0.5f) * 0.12f; }
            if (pieza == 3) { b.Centro = new vec3(x, largo * 2f - 0.86f, z); b.Medida = new vec3(0.36f, 0.1f, 0.36f); }
            if (pieza == 3 && largo < 1.5f)
            {
                // El trozo caído de la columna rota.
                b.Centro = new vec3(x * 0.72f, -1.07f, z + 0.75f);
                b.Medida = new vec3(0.23f, 0.23f, 0.6f);
                b.Giro = 0.5f + alto * 1.4f;
            }
        }

        // El muro del fondo, por hileras, con una entrada en el centro.
        if (cual > 34 && cual < 65)
        {
            int n = cual - 35;
            float fila = (float)(n / 6);
            float azar = Ruido.Azar(new vec3((float)n, 5f, 1f));
            float lugar = (float)(n % 6) - 2.5f;
            float hueco = lugar < 0f ? -0.35f : 0.35f;
            b.Centro = new vec3(lugar * 1.02f + hueco + (fila - floor(fila * 0.5f) * 2f) * 0.12f, -1.09f + fila * 0.44f, -4.1f + azar * 0.09f);
            b.Medida = new vec3(0.5f, 0.21f, 0.4f);
            b.Giro = (azar - 0.5f) * 0.05f;
        }

        // Piedras sueltas.
        if (cual > 64)
        {
            float n = (float)cual;
            float azar = Ruido.Azar(new vec3(n, 2f, 9f));
            float vuelta = Ruido.Azar(new vec3(n, 8f, 4f)) * 6.283f;
            float lejos = 1.95f + azar * 2.3f;
            float medida = 0.05f + 0.13f * fract(azar * 17f);
            b.Centro = new vec3(cos(vuelta) * lejos, -1.3f + medida * 0.7f, sin(vuelta) * lejos);
            b.Medida = new vec3(medida * 1.3f, medida * 0.75f, medida);
            b.Giro = vuelta * 3f;
        }
        return b;
    }

    // Pone una esquina de un bloque en su lugar del patio.
    protected PixelPiedra ColocarBloque(int indice, int cual)
    {
        Bloque b = Elegir(cual);
        vec3 punto = Esquina(indice) * b.Medida;
        vec3 n = Mira(indice);
        float c = cos(b.Giro);
        float s = sin(b.Giro);

        PixelPiedra o;
        o.Punto = b.Centro + new vec3(punto.X * c + punto.Z * s, punto.Y, punto.Z * c - punto.X * s);
        o.Normal = new vec3(n.X * c + n.Z * s, n.Y, n.Z * c - n.X * s);
        o.Pantalla = Datos.ViewProjection * new vec4(o.Punto, 1f);
        // Cada cara lee la piedra con las dos medidas que se ven en ella.
        vec2 uv = new vec2(punto.X, punto.Z);
        if (abs(n.X) > 0.5f) { uv = new vec2(punto.Z, punto.Y); }
        if (abs(n.Z) > 0.5f) { uv = new vec2(punto.X, punto.Y); }
        o.Uv = uv * 0.45f + (float)cual * 0.37f;
        o.Losas = cual == 0 ? 1f : 0f;
        return o;
    }

    // El material de la piedra en un pixel.
    protected Superficie LeerPiedra(PixelPiedraIn pixel, float tono)
    {
        vec3 n = normalize(pixel.Normal);
        float mancha = Relieve.Valor(pixel.Uv * 2.2f);
        Capa piedra = SinRepetir(1, pixel.Uv, Nivel(pixel.Uv), smoothstep(0.35f, 0.65f, mancha));

        // La piedra del patio es más clara y más gris que la roca de la isla.
        vec3 gris = new vec3(Color.Brillo(piedra.Color)) * new vec3(1.5f, 1.42f, 1.3f);
        Superficie s;
        s.Color = mix(piedra.Color, gris, tono) * 1.25f;
        s.Metal = 0f;
        s.Rugosidad = clamp(0.92f - piedra.Alto * 0.3f, 0.2f, 1f);

        // En el suelo, unas juntas separan las losas.
        vec2 q = new vec2(pixel.Punto.X, pixel.Punto.Z) * 1.1f;
        vec2 f = abs(fract(q) - 0.5f);
        float junta = smoothstep(0.475f, 0.49f, max(f.X, f.Y)) * pixel.Losas;
        float azar = Ruido.Azar(new vec3(floor(q.X), 1f, floor(q.Y)));
        s.Color = s.Color * mix(1f, (0.8f + 0.35f * azar) * (1f - 0.55f * junta), pixel.Losas);
        s.Rugosidad = mix(s.Rugosidad, 0.35f + 0.35f * piedra.Alto, pixel.Losas * (1f - junta));

        // El relieve se apoya en los dos lados de la cara.
        vec3 lado = normalize(abs(n.Y) > 0.5f ? new vec3(1f, 0f, 0f) : cross(new vec3(0f, 1f, 0f), n));
        vec3 otro = cross(n, lado);
        s.Normal = normalize(n + (lado * piedra.Bulto.X - otro * piedra.Bulto.Y) * 0.55f);
        return s;
    }

    // La luz de esa piedra, repartida en las dos imágenes.
    protected SalidaEscena Iluminar(Superficie s, vec3 punto, float sol)
    {
        vec3 v = HaciaLaCamara(punto);
        float nv = clamp(dot(s.Normal, v), 0.02f, 1f);
        vec3 reflejo = Tres(textureLod(Reflejos, reflect(-v, s.Normal), s.Rugosidad * 6f));
        vec3 suave = Tres(textureLod(Irradiancia, s.Normal, 0f));
        vec3 ambiente = Entorno.Repartir(s, nv, reflejo, suave);
        vec3 directa = Directa(s, HaciaLaLuz(), v, Tres(Datos.LightColor) * sol, 1f);

        SalidaEscena o;
        o.Luz = new vec4(ambiente + directa, distance(punto, Tres(Datos.CameraPosition)));
        o.Ambiente = new vec4(ambiente, s.Rugosidad);
        return o;
    }
}

// El patio seco: la piedra y su luz, sin nada más.
public class Patio : PiedraDelPatio
{
    [uniform, layout(0, 1)] protected AjustesPatio Ajustes;

    [ShaderStage(Stage.Vertex)]
    public PixelPiedra Vertex([gl_VertexIndex] int indice, [gl_InstanceIndex] int cual)
    {
        return ColocarBloque(indice, cual);
    }

    [ShaderStage(Stage.Fragment)]
    public SalidaEscena Fragment(PixelPiedraIn pixel)
    {
        return Iluminar(LeerPiedra(pixel, Ajustes.Tono), pixel.Punto, Ajustes.Sol);
    }
}

public struct AjustesEstatua
{
    public vec4 Tinte;          // ui: color default 1,0.78,0.45
    public float Metal;         // ui: 0..1 default 0
    public float Rugosidad;     // ui: 0..1 default 0.5
    public float Sol;           // ui: 0..10 default 0.6
}

// Un modelo dentro de la misma escena. Guarda las mismas dos imágenes.
public class Estatua : Material
{
    [uniform, layout(0, 1)] protected AjustesEstatua Ajustes;
    [layout(0, 6)] protected samplerCube Reflejos;
    [layout(0, 7)] protected samplerCube Irradiancia;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice);
    }

    [ShaderStage(Stage.Fragment)]
    public SalidaEscena Fragment(PixelIn pixel)
    {
        Superficie s = LeerSuperficie(pixel);
        s.Color = mix(s.Color, Tres(Ajustes.Tinte), Ajustes.Metal);
        s.Metal = mix(s.Metal, 1f, Ajustes.Metal);
        s.Rugosidad = Calmar(s.Normal, clamp(s.Rugosidad + Ajustes.Rugosidad - 0.5f, 0.05f, 1f));

        vec3 v = HaciaLaCamara(pixel.Punto);
        float nv = clamp(dot(s.Normal, v), 0.02f, 1f);
        vec3 r = reflect(-v, s.Normal);
        float libre = Saturar(1f + 1.3f * dot(r, normalize(pixel.Normal)));
        vec3 reflejo = Tres(textureLod(Reflejos, r, s.Rugosidad * 6f)) * (libre * libre);
        vec3 suave = Tres(textureLod(Irradiancia, s.Normal, 0f));
        vec3 ambiente = Entorno.Repartir(s, nv, reflejo, suave);
        vec3 directa = Directa(s, HaciaLaLuz(), v, Tres(Datos.LightColor) * Ajustes.Sol, 1f);

        SalidaEscena o;
        o.Luz = new vec4(ambiente + directa, distance(pixel.Punto, Tres(Datos.CameraPosition)));
        o.Ambiente = new vec4(ambiente, s.Rugosidad);
        return o;
    }
}
```

## De un pixel a un punto

Este pase cubre la pantalla y solo recibe una imagen. **¿Qué necesito?** El punto de la escena que hay en cada pixel. **¿Y para eso?** La distancia guardada y la dirección en que mira el pixel, igual que en la niebla.

`PuntoEn` hace esa cuenta. `EnLaImagen` hace la contraria: recibe un punto y dice en qué lugar de la imagen está. Con las dos puedes ir y volver.

### La normal, sin guardarla

También hace falta saber hacia dónde mira la superficie. No está en ninguna imagen, pero puedes calcularla.

Lee el punto de este pixel, el del pixel de al lado y el del pixel de arriba. Entre ellos hay dos direcciones que siguen la superficie. El producto cruzado de las dos da la dirección que sale de ella: la normal.

![A la izquierda, la distancia guardada; a la derecha, las normales que salen de ella](../../assets/production/distancia.jpg)

En el borde de un objeto hay un problema: el pixel de al lado puede ser de otro objeto, mucho más lejos. Por eso se miran los dos lados, y se elige el vecino más cercano.

## Cuántas direcciones están tapadas

Ponte en un punto del suelo y mira hacia arriba. Elige 12 lugares cercanos, repartidos en todas direcciones. En cada uno haz la misma pregunta: **¿este lugar está dentro de algo?**

**¿Qué necesito para saberlo?** Dos distancias:

1. La distancia de la cámara a ese lugar. La calculas.
2. La distancia de la cámara a lo que se ve en ese pixel. Está guardada en la imagen.

Si lo que se ve está más cerca, tapa el lugar:

| Distancia del lugar | Distancia guardada | Diferencia | Qué significa |
| --- | --- | --- | --- |
| 5.2 | 5.6 | -0.4 | Está en el aire: libre |
| 5.2 | 5.0 | 0.2 | Está detrás de la piedra: tapado |
| 5.2 | 2.0 | 3.2 | Hay algo muy por delante: casi no cuenta |

La última fila es importante. Una columna que está cerca de la cámara no tapa la luz del muro del fondo. Si la diferencia es mucho mayor que `Radio`, el lugar casi no cuenta.

Al final, divide:

| Lugares probados | Tapados | Queda abierto |
| --- | --- | --- |
| 12 | 0 | 1 |
| 12 | 3 | 0.75 |
| 12 | 6 | 0.5 |

### El radio

`Radio` dice hasta dónde miras. Con un radio pequeño solo ves las grietas. Con uno grande, una columna entera oscurece el suelo que tiene al lado.

![Un radio pequeño, uno medio y uno grande](../../assets/production/radio.jpg)

Elige el radio según el tamaño de tus objetos. Si un personaje mide 2, prueba con 1.

## El grano

Doce direcciones son pocas. Si todos los pixeles usan las mismas, aparecen franjas. Si cada pixel usa otras, aparece un grano.

El grano es mejor, porque se puede quitar. **¿Cómo?** Divide la pantalla en cuadros de 4 × 4 pixeles. Los 16 pixeles del cuadro giran sus direcciones de una manera distinta. Después, otro pase mezcla esos 16 resultados:

| | Direcciones |
| --- | --- |
| Un pixel | 12 |
| Un cuadro de 16 pixeles | 192 |

Así cada pixel paga 12 y recibe el resultado de 192.

![Antes y después de mezclar los pixeles vecinos](../../assets/production/grano.jpg)

La mezcla también mira la distancia. Si un vecino está mucho más lejos, es de otro objeto y no se mezcla. Los bordes quedan limpios.

## Solo la luz ambiente

La oclusión dice cuánto cielo ve un punto. No dice nada del sol. Si el sol entra en un rincón, ese rincón está iluminado.

Mira un punto que recibe 0.3 de luz ambiente y 0.5 de sol. Su oclusión es 0.47:

| Qué haces | Cuenta | Resultado |
| --- | --- | --- |
| Multiplicas todo | 0.8 × 0.47 | 0.38: el sol también se apaga |
| Quitas solo ambiente | 0.8 - 0.3 × (1 - 0.47) | 0.64: el sol sigue igual |

`Fuerza` es una potencia. Un lugar abierto vale 1, y 1 elevado a cualquier número sigue siendo 1. Los rincones, en cambio, bajan mucho:

| Abierto | `pow(abierto, 2.6)` |
| --- | --- |
| 1 | 1 |
| 0.9 | 0.76 |
| 0.75 | 0.47 |
| 0.5 | 0.16 |

Crea `Oclusion.cs`. Tiene los tres pases y una clase abstracta, `LienzoConFondo`, con las cuentas para ir de la imagen a la escena:

```csharp title="Oclusion.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersProduccion;

public struct AjustesOclusion
{
    public mat4 ViewProjection;
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public float Radio;        // ui: 0.02..1.5 default 0.9
    public int Muestras;       // ui: 1..32 default 12
    public int Vista;          // ui: 0..2 default 0
}

// Todo lo que hace falta para volver de la imagen a la escena.
public abstract class LienzoConFondo : Lienzo
{
    // La posición en la imagen, con el centro exacto de un pixel. Así nunca se mezclan dos distancias.
    protected vec2 AlCentro(vec2 uv)
    {
        return (floor(uv * Datos.Resolution) + 0.5f) / Datos.Resolution;
    }

    // Del lugar en la pantalla a la posición en la imagen: de 0 a 1.
    protected static vec2 EnLaImagen(vec4 donde)
    {
        vec2 p = new vec2(donde.X, donde.Y) / donde.W;
        return new vec2(p.X, p.Y) * 0.5f + 0.5f;
    }

    // Lo contrario: de la posición en la imagen, y su distancia, al punto de la escena.
    protected static vec3 PuntoEn(vec2 uv, float distancia, mat4 inversa, vec3 camara)
    {
        vec2 clip = new vec2(uv.X, uv.Y) * 2f - 1f;
        vec4 fin = inversa * new vec4(clip.X, clip.Y, 1f, 1f);
        return camara + normalize(Tres(fin) / fin.W - camara) * distancia;
    }

    // Un número para cada pixel de un cuadro de 4 x 4: de 0 a 15.
    protected float EnElCuadro(vec2 uv)
    {
        vec2 lugar = floor(Centrar(uv) * Datos.Resolution.Y * 0.5f + Datos.Resolution * 0.5f);
        vec2 q = lugar - floor(lugar / 4f) * 4f;
        return q.X + q.Y * 4f;
    }
}

// Mide cuánta escena hay cerca de cada punto. 1 es un lugar abierto; 0, un lugar tapado.
public class Oclusion : LienzoConFondo
{
    [uniform, layout(0, 1)] protected AjustesOclusion Ajustes;
    [layout(0, 2)] protected sampler2D Imagen;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    private vec3 Leer(vec2 uv)
    {
        vec2 centro = AlCentro(uv);
        vec4 datos = textureLod(Imagen, centro, 0f);
        return PuntoEn(centro, datos.W, Ajustes.InverseViewProjection, Tres(Ajustes.CameraPosition));
    }

    // De dos vecinos, el más cercano: el otro puede ser de otro objeto.
    private static vec3 Cerca(vec3 punto, vec3 a, vec3 b)
    {
        vec3 ida = a - punto;
        vec3 vuelta = punto - b;
        return dot(ida, ida) < dot(vuelta, vuelta) ? ida : vuelta;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 escena = textureLod(Imagen, AlCentro(pixel.Uv), 0f);
        if (escena.W > 500f) { return new vec4(1f, 1f, 1f, escena.W); }

        // La normal sale de los puntos vecinos: dos direcciones del suelo y su producto cruzado.
        vec3 camara = Tres(Ajustes.CameraPosition);
        vec3 punto = Leer(pixel.Uv);
        vec2 px = new vec2(1f / Datos.Resolution.X, 0f);
        vec2 py = new vec2(0f, 1f / Datos.Resolution.Y);
        vec3 ancho = Cerca(punto, Leer(pixel.Uv + px), Leer(pixel.Uv - px));
        vec3 alto = Cerca(punto, Leer(pixel.Uv + py), Leer(pixel.Uv - py));
        vec3 n = normalize(cross(ancho, alto));
        if (dot(n, camara - punto) < 0f) { n = n * -1f; }

        // Dos direcciones más, para poder girar las muestras alrededor de la normal.
        vec3 apoyo = abs(n.Y) < 0.9f ? new vec3(0f, 1f, 0f) : new vec3(1f, 0f, 0f);
        vec3 t = normalize(cross(apoyo, n));
        vec3 b = cross(n, t);

        float cuadro = EnElCuadro(pixel.Uv);
        float giro = fract(cuadro * 0.618034f) * 6.2831853f;
        float cuantas = (float)Ajustes.Muestras;
        float tapado = 0f;
        for (int i = 0; i < Ajustes.Muestras; i++)
        {
            // Direcciones repartidas en espiral por la mitad de arriba.
            float k = ((float)i + 0.5f) / cuantas;
            float r = sqrt(k);
            float a = (float)i * 2.39996f + giro;
            vec3 d = t * (cos(a) * r) + b * (sin(a) * r) + n * sqrt(1f - k);

            // Muchas muestras cerca y pocas lejos: lo que está cerca tapa más.
            float paso = fract((float)i * 0.7548777f + cuadro * 0.0625f);
            vec3 muestra = punto + n * (escena.W * 0.002f) + d * (Ajustes.Radio * mix(0.04f, 1f, paso * paso));

            vec4 donde = Ajustes.ViewProjection * new vec4(muestra, 1f);
            vec4 datos = textureLod(Imagen, AlCentro(EnLaImagen(donde)), 0f);
            float delante = distance(muestra, camara) - datos.W;

            // Si la escena está muy por delante, es otro objeto y no toca este punto.
            float cuenta = smoothstep(0f, 1f, Ajustes.Radio / max(delante, 0.0001f));
            tapado += delante > escena.W * 0.0022f ? cuenta : 0f;
        }

        if (Ajustes.Vista == 1) { return new vec4(n * 0.5f + 0.5f, escena.W); }
        if (Ajustes.Vista == 2) { return new vec4(new vec3(escena.W / 10f), escena.W); }
        float abierto = 1f - tapado / cuantas;
        return new vec4(abierto, abierto, abierto, escena.W);
    }
}

// Mezcla los 16 pixeles del cuadro. No mezcla dos objetos que están a distancias distintas.
public class SuavizarOclusion : Lienzo
{
    [layout(0, 2)] protected sampler2D Imagen;

    [ShaderStage(Stage.Vertex)]
    public PixelLienzo Vertex([gl_VertexIndex] int indice)
    {
        return Cubrir(indice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelLienzoIn pixel)
    {
        vec4 aqui = textureLod(Imagen, pixel.Uv, 0f);
        float suma = 0f;
        float pesos = 0.0001f;
        for (int i = 0; i < 16; i++)
        {
            vec2 q = new vec2((float)(i % 4), (float)(i / 4)) - 2f;
            vec4 otro = textureLod(Imagen, pixel.Uv + EnUv(q * 2f / Datos.Resolution.Y), 0f);
            float peso = max(0f, 1f - abs(otro.W - aqui.W) / (aqui.W * 0.03f));
            suma += otro.X * peso;
            pesos += peso;
        }
        float abierto = suma / pesos;
        return new vec4(abierto, abierto, abierto, aqui.W);
    }
}

public struct AjustesAplicar
{
    public float Fuerza;       // ui: 0..4 default 2.6
    public int Vista;          // ui: 0..3 default 0
}

// Quita luz ambiente en los lugares tapados. La luz directa no cambia.
public class AplicarOclusion : Lienzo
{
    [uniform, layout(0, 1)] protected AjustesAplicar Ajustes;
    [layout(0, 2)] protected sampler2D Oclusion;
    [layout(0, 3)] protected sampler2D Imagen;
    [layout(0, 4)] protected sampler2D LuzAmbiente;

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
        vec4 ambiente = textureLod(LuzAmbiente, pixel.Uv, 0f);
        vec4 datos = textureLod(Oclusion, pixel.Uv, 0f);
        float abierto = pow(max(datos.X, 0.001f), Ajustes.Fuerza);

        if (Ajustes.Vista == 1) { return new vec4(new vec3(abierto), escena.W); }
        if (Ajustes.Vista == 2) { return new vec4(Tres(ambiente), escena.W); }
        if (Ajustes.Vista == 3) { return new vec4(Tres(escena) * abierto, escena.W); }
        return new vec4(Tres(escena) - Tres(ambiente) * (1f - abierto), escena.W);
    }
}
```

![A la izquierda, la estatua parece flotar; a la derecha, se apoya en la piedra](../../assets/production/apoyo.jpg)

## Míralo

1. Elige `FondoDelPatio`. En el menú del sol, **HDRI environment**, abre `atardecer.hdr`.
2. Añade `Patio`. En `Drawing`, escribe 36 en `Vertices` y 90 en `Instances`, y elige `The same scene, with its depth` en `Draws on`.
3. En `Textures`, pon `ground-color.jpg` en `MapaColor` y `ground-relief.jpg` en `MapaNormal`.
4. Añade `Estatua` con `dragon.glb` y elige también `The same scene, with its depth`.
5. Añade `Oclusion`, `SuavizarOclusion`, `AplicarOclusion` e `ImagenFinal`, en ese orden.
6. En `AplicarOclusion`, elige `Estatua` en `Imagen`. En `LuzAmbiente`, elige `Estatua, output 2`.
7. Pon `Vista` en 1 para ver la oclusión sola. Después vuelve a 0.
8. Baja `Fuerza` a 0 y súbela. Mira el suelo debajo del dragón.
9. En `Oclusion`, mueve `Radio` y `Muestras`.

![El patio se monta, y la oclusión une el dragón con la piedra](../../assets/production/es/see-ssao.mp4)

## Cuánto cuesta

En el equipo donde se hizo este tutorial, con una ventana de 1376 × 768:

| Cómo | `Oclusion` |
| --- | --- |
| 12 muestras | **0.22** ms |
| 32 muestras | **0.6** ms |
| 12 muestras a media resolución | **0.11** ms |

El Shader Viewer puede mostrar un número mayor. Cuando la GPU tiene poco trabajo, baja su velocidad y tarda más. Para medir de verdad, dibuja el pase 100 veces y divide el tiempo entre 100.

El coste depende de los pixeles y de las muestras. No depende de cuántos modelos tengas. Para media resolución, elige `Half` en `Resolution`.

## Cuándo usarlo y cuándo no

| Técnica | Úsala | No la uses |
| --- | --- | --- |
| SSAO | Escenas con objetos que se mueven y muchos rincones | Si todo está quieto: calcula la oclusión una vez y guárdala en una textura |
| Oclusión guardada en el modelo | Los pliegues de un personaje | Para el contacto con el suelo: el personaje se mueve |
| Oclusión estilo anime | Muy suave, o con un color | Con mucha fuerza: ensucia los colores planos |

SSAO solo conoce lo que se ve. Un objeto que está fuera de la pantalla no tapa nada. Por eso conviene un radio moderado.

## Retos

1. Da color a la oclusión: en lugar de ir a negro, haz que los rincones vayan hacia un tono cálido.
2. Haz que el radio baje con la distancia a la cámara. ¿Qué mejora en el muro del fondo?
3. Usa el patio con la lluvia del capítulo 12. ¿En qué orden van los pases?

## Explícalo tú

Explica cómo sabe este pase que hay una piedra al lado de un punto, si solo recibe una imagen.
