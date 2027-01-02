---
title: Criaturas mixtas y seres de madera y agua
summary: Un fauno, un guardián de madera y un ser de agua. Cómo unir dos cuerpos sin que se note y cómo hacer que un material parezca vivo.
order: 47
part: Personajes y criaturas
---

**El problema:** tienes una persona y tienes una cabra. Quieres un fauno. Pegas las dos mitades y parece un muñeco roto: el borde se ve, la cintura no encaja y el pelo empieza de golpe, como un pantalón.

Un ser que no existe solo convence si cada parte responde a una pregunta que sí tiene respuesta. En este capítulo haces tres: uno de dos animales, uno de madera y uno de agua.

![Un fauno, un guardián y un ser de agua](../../assets/blender/mixed-three.jpg)

## Cuatro preguntas antes de mezclar

| Pregunta | Fauno | Guardián | Ser de agua |
| --- | --- | --- | --- |
| ¿Qué dos cosas junta? | Persona y cabra | Persona y árbol | Persona y ola |
| ¿Dónde cambia una por otra? | En la cintura | En ningún sitio: todo es madera | De la cadera hacia abajo |
| ¿Qué lo sujeta? | Dos patas de cabra | Raíces | El estanque |
| ¿Qué queda de persona? | Cara, pecho y manos | La postura y los ojos | La silueta |

**¿Por qué decidir dónde cambia?** Porque el sitio cuenta cómo se mueve. Si el fauno cambiara en las rodillas, andaría como una persona con botas. Cambia en la cintura, y por eso salta como una cabra.

**¿Por qué dejar algo de persona?** El jugador busca una cara y unas manos para entender qué siente el personaje. Cuanto más raro es el cuerpo, más claro tiene que ser el gesto.

## El fauno: unir dos mitades

Las patas son las del capítulo 44, de pie sobre dos. El talón está a media pata y la rodilla mira hacia delante.

1. Abre [mixed-start.blend](/assets/blender/files/mixed-start.blend). Está en la colección `Halves`.
2. Elige `Person` y bájala con `G`, `Z`, `-0.24`. Las dos mitades tienen que meterse una en otra unos centímetros.
3. Añade `Goat` con `Shift + clic` y une las dos con `Ctrl + J`.
4. En **Object Data Properties**, abre **Remesh**. Pon **Voxel Size** a `0.007` y pulsa **Voxel Remesh**.
5. Cambia a **Sculpt Mode**. Con `Shift` pulsado, pasa el pincel por la cintura.
6. Gira y repítelo por detrás.

![De dos mitades a un solo cuerpo](../../assets/blender/clips/c47-join.mp4)

**¿Qué hace Ctrl + J?** Las mete en el mismo objeto, pero siguen siendo dos mallas que se cruzan. El **Remesh** borra lo de dentro y deja una sola piel por fuera.

**¿Y si los anchos no coinciden?** Arréglalo antes de unir. La cadera de la cabra tiene que medir casi lo mismo que la cintura de la persona. Suavizar sirve para un escalón de un centímetro, no de cinco.

## ¿Dónde empieza el pelo?

La forma ya es una. Ahora falta la piel. Necesitas un número que diga cuánto animal hay en cada punto: `0` es persona y `1` es cabra.

1. Muestra la colección `Mask` y elige `Faun`. Cambia a **Weight Paint**.
2. Pulsa `F3` y busca **Weight Gradient** (degradado de pesos).
3. Arrastra desde la cadera hasta encima de la cintura. Abajo queda rojo, arriba azul.
4. Las manos también se han puesto rojas, porque cuelgan a la misma altura. Pon **Weight** a `0` y bórralas.

![Un degradado de la cadera a la cintura](../../assets/blender/clips/c47-mask.mp4)

**¿Por qué un degradado y no una línea?** Ningún animal tiene una línea donde empieza el pelo. Primero sale pelo corto y separado, después más largo y junto. El número intermedio guarda esa zona.

**¿Y las orejas?** Son de cabra, pero salen de una cara humana. Llevan `0` junto a la cabeza y `0.3` en el resto. Con eso tienen pelo corto.

**¿Cómo llega al shader?** Como el largo del pelo del capítulo 46. Aquí va en el primer UV, porque la piel del fauno no usa ninguna imagen.

## El guardián: un cuerpo de ramas

Este no se une: crece. Empiezas con una persona de palitos y añades ramas donde un árbol las tendría.

1. Muestra la colección `Guardian`. Añade los modificadores **Skin** (piel) y **Subdivision Surface**.
2. Entra con `Tab` y pulsa `A`. Con `Ctrl + A` y `0.28`, los palitos adelgazan.
3. Ensancha el tronco: elige un punto de la espalda, `Ctrl + A` y un número mayor que `1`.
4. Elige un pie y pulsa `E` para sacar una raíz. Hazlo dos veces, en direcciones distintas.
5. Saca dos dedos de cada mano.
6. Quita **Clipping** en **Mirror**. Ahora puedes sacar ramas de la cabeza hacia los lados.
7. Haz cada punta más fina con `Ctrl + A`.

![De palitos a guardián](../../assets/blender/clips/c47-sticks.mp4)

**¿Por qué quitar Clipping?** Sujeta al centro todo lo que lo toca. Eso es útil en el tronco, pero no deja que una rama salga de la cabeza hacia un lado.

**¿Cuándo parece un árbol y no una persona pintada?** Cuando nada es simétrico del todo, las puntas se dividen y los pies no tienen dedos sino raíces. En el modelo terminado, la barba también son raíces.

**¿Y la corteza?** Son surcos que bajan por el tronco. Se esculpen con **Crease Sharp**. El número de lo hundido que está cada punto se guarda para el shader: ahí va lo oscuro, y ahí brillará la savia.

## El ser de agua: bolas que se funden

El agua no tiene esqueleto ni bordes. Para eso sirve un objeto que no es una malla: **Metaball** (bola que se funde).

1. Añade una `metaball ball`.
2. En sus propiedades, baja **Resolution Viewport** a `0.08`.
3. Cópiala con `Shift + D`, súbela con `Z` y hazla más pequeña con `S`. Se pega a la primera.
4. Repite: otra para la cabeza y dos para un brazo.
5. Copia una más y aléjala. Cuando está cerca, tira de la otra. Cuando se aleja, se suelta: es una gota.

![Cerca se juntan, lejos se sueltan](../../assets/blender/clips/c47-drops.mp4)

**¿Cómo sabe cuándo juntarse?** Cada bola tiene una fuerza que baja con la distancia. Blender suma las fuerzas de todas y pone la piel donde la suma llega a **Influence Threshold**. Entre dos bolas cercanas, la suma llega antes.

**¿Y para esculpir los detalles?** Con el menú **Object** ▸ **Convert** ▸ **Mesh**, la conviertes en malla. Las tres corrientes que suben por el cuerpo son tubos con curva, unidos con **Remesh**.

**¿Por qué no lleva cara completa?** El agua se mueve y borraría los detalles. Bastan dos huecos para los ojos y el bulto de la nariz.

## Con shaders: tres materiales vivos

| Ser | Qué lo hace vivo | Qué dato usa |
| --- | --- | --- |
| Fauno | El pelo nace poco a poco | Cuánto animal hay |
| Guardián | Las hojas brotan y la savia late | El turno de cada hoja, lo hundido |
| Agua | La superficie baja y deja ver | El grosor |

**¿Cómo se rompe la línea del pelo?** Suma un ruido al número antes de compararlo. Donde el ruido es alto, el pelo sube un poco. Donde es bajo, se ve la piel. Salen mechones, no una frontera.

**¿Cómo brota una hoja?** Cada una lleva un turno: bajo cerca de los hombros, alto en la copa. El control recorre los turnos. Cuando pasa por el suyo, la hoja crece desde su tallo.

**¿Cómo se hace agua sin transparencia?** El shader no puede ver lo que hay detrás. Lo que hace es imaginarlo. Dobla la mirada con `refract` y pregunta de qué color es el cielo o el suelo en esa dirección. Después lo tiñe.

**¿Por qué importa el grosor?** Un vaso de agua es transparente y un lago es azul. Un dedo del ser de agua deja pasar casi todo. El pecho, casi nada. Blender lo midió hacia dentro, como en la piel del capítulo 39.

Exporta como `mixed.glb` y crea `Criaturas.cs`:

```csharp title="Criaturas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesCriaturas
{
    public float Girar;            // ui: 0..1 default 0.08
    public float Mezcla;           // ui: 0..1 default 0.5
    public float Pelo;             // ui: 0..1 default 0.5
    public float Brotar;           // ui: 0..1 default 1
    public float Musgo;            // ui: 0..1 default 0.45
    public float Savia;            // ui: 0..1 default 0.25
    public float Fluir;            // ui: 0..1 default 0.5
    public float Claridad;         // ui: 0..1 default 0.6
    public vec4 ColorPelaje;       // ui: color default 0.2,0.105,0.05
    public vec4 ColorHoja;         // ui: color default 0.16,0.34,0.05
    public vec4 ColorAgua;         // ui: color default 0.02,0.22,0.3
}

public class Criaturas : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesCriaturas Ajustes;

    protected const float Metro = 0.50000f;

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

    // Vale 1 cuando la pieza es de esta clase y 0 en las demás.
    protected static float Es(float clase, float numero)
    {
        return step(abs(clase - numero), 0.5f);
    }

    // 1. Cuánto animal hay aquí. Blender guardó un número suave; un ruido de mechones rompe la línea.
    protected float CuantoAnimal(float pintado, vec3 metros)
    {
        float mechones = Manchas(new vec3(metros.X * 46f, metros.Y * 46f, metros.Z * 13f));
        float ancho = 0.02f + 0.55f * Ajustes.Mezcla;
        float borde = pintado + (mechones - 0.5f) * ancho;
        return smoothstep(0.24f - 0.2f * Ajustes.Mezcla, 0.3f + 0.25f * Ajustes.Mezcla, borde) * step(0.005f, pintado);
    }

    // 2. Las capas del capítulo 46. El largo sale del mismo número: donde hay poco animal, el pelo es corto.
    protected vec3 Salida(vec3 normal, vec3 hebra, vec3 punto, float largo, float capa)
    {
        float metros = largo * 0.03f * (0.2f + 1.6f * Ajustes.Pelo);
        float onda = sin(Datos.Time * 2f + punto.X * 9f) * 0.12f;
        vec3 curva = hebra * (0.85f * capa) + new vec3(onda, 0f, onda) * capa;
        return (normal * 0.5f + curva) * (metros * capa * Metro);
    }

    protected static float HayPelo(vec3 raiz, float capa)
    {
        vec3 p = raiz * 360f;
        vec3 celda = floor(p);
        float azar = Azar(celda);
        vec3 centro = new vec3(0.3f + 0.4f * azar, 0.3f + 0.4f * fract(azar * 7.7f), 0.3f + 0.4f * fract(azar * 13.3f));
        float mide = 0.45f + 0.55f * fract(azar * 31.7f);
        float grosor = 0.62f * (1f - 0.75f * capa / mide);
        return step(length(fract(p) - centro), grosor) * step(capa, mide);
    }

    // 3. La superficie del agua: ondas que bajan. Devuelve cuánto sube o baja en un punto.
    protected float Ondas(vec3 metros)
    {
        float baja = Datos.Time * (0.1f + 0.9f * Ajustes.Fluir);
        float vuelta = atan(metros.Z - 0.200f, metros.X - 1.050f);
        float larga = sin(vuelta * 3f + metros.Y * 15f + baja * 4f);
        float corta = sin(metros.X * 31f + metros.Y * 12f + baja * 5f) * sin(metros.Z * 27f - metros.Y * 17f - baja * 3f);
        return larga * 0.35f + corta * 0.4f;
    }

    // 4. Lo que refleja el agua: un cielo claro arriba, el suelo abajo y una franja de luz en medio.
    protected static vec3 Alrededor(vec3 hacia)
    {
        float alto = hacia.Y * 0.5f + 0.5f;
        vec3 suelo = new vec3(0.06f, 0.075f, 0.05f);
        vec3 cielo = mix(new vec3(0.62f, 0.72f, 0.8f), new vec3(0.1f, 0.24f, 0.5f), smoothstep(0.5f, 1f, alto));
        return mix(suelo, cielo, smoothstep(0.42f, 0.54f, alto));
    }

    protected static vec3 PintarOjo(vec3 n, vec3 frente, vec3 iris, float ancho)
    {
        vec3 derecha = normalize(cross(new vec3(0f, 1f, 0f), frente));
        vec3 arriba = cross(frente, derecha);
        float x = dot(n, derecha);
        float y = dot(n, arriba);
        float r = sqrt(x * x + y * y);
        float pupila = smoothstep(ancho, ancho + 0.07f, r);
        vec3 color = iris * (1.3f - 0.8f * smoothstep(0.35f, 0.85f, r)) * pupila;
        return mix(color, new vec3(0.012f, 0.009f, 0.008f), smoothstep(0.72f, 0.9f, r));
    }

    [ShaderStage(Stage.Vertex)]
    public PixelMalla Vertex(VerticeMalla vertice)
    {
        float numero = vertice.Uv1.X + 0.001f;
        float otro = 1f - vertice.Uv1.Y;
        float clase = floor(numero);
        float esCuerpo = Es(clase, 0f);
        float esHoja = Es(clase, 7f);
        float esAgua = Es(clase, 8f);
        vec2 uv = new vec2(vertice.Uv.X, 1f - vertice.Uv.Y);
        vec3 leida = Tres(vertice.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 hebra = normalize(leida);

        vec3 lugar = vertice.Position;
        lugar = lugar + Salida(vertice.Normal, hebra, lugar, (numero - clase) / 0.9f, otro) * esCuerpo;

        // 5. Las hojas nacen de abajo arriba. Cada una espera su turno y crece desde su tallo.
        float turno = otro * 0.75f + (numero - 7f) * 0.15f;
        float crece = smoothstep(turno, turno + 0.14f, Ajustes.Brotar * 1.05f);
        lugar = lugar - hebra * (uv.Y * 0.1f * (1f - crece) * Metro * esHoja);
        float mece = sin(Datos.Time * 1.9f + lugar.X * 7f + numero * 40f) * 0.008f * uv.Y * esHoja;
        lugar = lugar + new vec3(mece, mece * 0.4f, 0f) * Metro;

        // 6. El agua se mueve de verdad: la malla sube y baja con las ondas. Cerca del suelo se mueve más.
        float onda = Ondas(lugar / Metro) * 0.016f * Ajustes.Fluir * (1f - 0.6f * uv.Y);
        lugar = lugar + vertice.Normal * (onda * Metro * esAgua);

        vec4 mundo = Datos.World * new vec4(lugar, 1f);
        PixelMalla pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(mundo);
        pixel.Normal = Tres(Datos.World * new vec4(vertice.Normal, 0f));
        pixel.Uv = uv;
        pixel.Color = vertice.Color;
        pixel.Lados = new vec2(numero, otro);
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelMallaIn pixel)
    {
        vec3 P = pixel.Punto;
        vec3 ojo = HaciaLaCamara(P);
        float vuelta = Ajustes.Girar * 6.2832f;
        vec3 luz = normalize(new vec3(sin(vuelta), 0.75f, cos(vuelta)));
        float clase = floor(pixel.Lados.X);
        float resto = Saturar((pixel.Lados.X - clase) / 0.9f);
        float otro = pixel.Lados.Y;
        vec2 uv = pixel.Uv;
        float abierto = pixel.Color.W;
        float esCuerpo = Es(clase, 0f);
        float esPelo = Es(clase, 2f);
        float esMadera = Es(clase, 6f);
        float esHoja = Es(clase, 7f);
        float esAgua = Es(clase, 8f);
        vec3 metros = P / Metro;
        vec3 n = normalize(pixel.Normal);
        vec3 leida = Tres(pixel.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 hebra = normalize(leida);

        // 7. Del humano a la cabra: la capa de la piel se queda entera y las de arriba pierden lo que no es pelo.
        float capa = otro * esCuerpo;
        vec3 raiz = (P - Salida(n, hebra, P, resto, capa)) / Metro;
        float animal = CuantoAnimal(uv.X, raiz);
        float falta = step(HayPelo(raiz, capa), 0.5f) + step(animal, capa * 0.9f + 0.05f);
        float mechon = Manchas(new vec3(uv.X * 11f, otro * 57f, uv.Y * 1.5f));
        float lado = abs(uv.X - 0.5f) * 2f;
        float punta = max(smoothstep(0.55f, 1.05f, lado), smoothstep(0.55f, 1.05f, uv.Y));
        float crece = smoothstep(otro * 0.75f + resto * 0.135f, otro * 0.75f + resto * 0.135f + 0.14f, Ajustes.Brotar * 1.05f);
        if ((esCuerpo > 0.5f && capa > 0.01f && falta > 0.5f) || (esPelo > 0.5f && mechon < punta - 0.02f) || (esHoja > 0.5f && crece < 0.04f))
        {
            discard();
        }

        float cara = mix(-1f, 1f, step(0f, dot(n, ojo)));
        n = mix(n, n * cara, max(esPelo, esHoja));

        // 8. Piel y pelo. Donde empieza el pelo, la piel se oscurece un poco: así no parece un pantalón.
        vec3 tonoPelo = Tres(Ajustes.ColorPelaje);
        float celda = Azar(floor(raiz * 360f));
        vec3 piel = new vec3(0.5f, 0.285f, 0.19f) * (0.92f + 0.16f * Manchas(metros * 24f));
        float vello = smoothstep(0.0f, 0.3f, uv.X) * 0.45f;
        piel = mix(piel, tonoPelo * 1.4f, vello);
        vec3 pelaje = tonoPelo * ((0.4f + 0.95f * capa) * (0.75f + 0.5f * celda) * (0.8f + 0.5f * Manchas(raiz * 7f)));
        vec3 cuerpo = mix(piel, pelaje, animal);
        vec3 rizo = tonoPelo * ((0.3f + 0.7f * uv.Y) * (0.7f + 0.6f * mechon) * 0.75f);

        // 9. La ropa: dos hilos que se cruzan.
        float trama = (sin(metros.X * 900f) * 0.5f + 0.5f) * 0.3f + (sin(metros.Y * 900f) * 0.5f + 0.5f) * 0.3f + 0.6f;
        vec3 tela = mix(new vec3(0.07f, 0.14f, 0.1f), new vec3(0.42f, 0.085f, 0.05f), smoothstep(0.4f, 0.6f, resto)) * trama;
        vec3 cuerno = mix(new vec3(0.05f, 0.04f, 0.035f), new vec3(0.3f, 0.24f, 0.17f), smoothstep(0.4f, 0.6f, resto) * (1f - 0.7f * uv.X));

        // 10. La madera: corteza oscura en los surcos, musgo donde la cara mira arriba y savia dentro de las grietas.
        float surco = smoothstep(0.42f, 0.85f, uv.X);
        float veta = Manchas(new vec3(metros.X * 60f, metros.Y * 8f, metros.Z * 60f));
        vec3 corteza = new vec3(0.2f, 0.13f, 0.08f) * (0.55f + 0.9f * veta) * (1f - 0.72f * surco);
        float humedo = n.Y * 0.55f + 0.5f * Manchas(metros * 8f) + 0.25f * (1f - uv.Y);
        float musgo = smoothstep(0.95f - 0.75f * Ajustes.Musgo, 1.1f - 0.75f * Ajustes.Musgo, humedo) * step(0.01f, Ajustes.Musgo);
        vec3 verde = new vec3(0.1f, 0.17f, 0.025f) * (0.6f + 0.8f * Manchas(metros * 70f));
        vec3 madera = mix(corteza, verde, musgo);
        float pulso = 0.5f + 0.5f * sin(metros.Y * 7f - Datos.Time * 2.2f);
        vec3 savia = new vec3(1f, 0.55f, 0.1f) * (smoothstep(0.66f, 0.95f, uv.X) * pulso * pulso * Ajustes.Savia * 3f * esMadera);

        // 11. La hoja: un nervio claro, y otro color si es joven.
        float nervio = smoothstep(0.1f, 0.03f, lado) + 0.35f * smoothstep(0.75f, 1f, sin(uv.Y * 40f - lado * 9f));
        vec3 hoja = Tres(Ajustes.ColorHoja) * (0.65f + 0.6f * resto + 0.5f * nervio);
        hoja = mix(new vec3(0.5f, 0.42f, 0.09f), hoja, smoothstep(0.3f, 1f, crece));

        // 12. El agua. Primero la normal: se inclina según cambian las ondas a los lados.
        float paso = 0.006f;
        float aqui = Ondas(metros);
        vec3 cambio = new vec3(Ondas(metros + new vec3(paso, 0f, 0f)) - aqui, Ondas(metros + new vec3(0f, paso, 0f)) - aqui, Ondas(metros + new vec3(0f, 0f, paso)) - aqui);
        vec3 ola = normalize(n - cambio * (1.6f * (0.25f + Ajustes.Fluir)));
        float frente = Saturar(dot(ola, ojo));
        float reflejo = 0.03f + 0.97f * pow(1f - frente, 4f);
        vec3 espejo = reflect(ojo * -1f, ola);
        vec3 torcido = refract(ojo * -1f, ola, 0.75f);

        // 13. Lo que se ve a través: el fondo torcido, teñido según lo gruesa que es el agua ahí.
        float grueso = 1f - uv.X;
        grueso = mix(grueso, 0.45f, Es(clase, 8f) * step(0.9f, resto));
        vec3 tinte = Tres(Ajustes.ColorAgua) * 1.5f + new vec3(0.02f, 0.03f, 0.03f);
        float pasa = exp(-grueso * (4.5f - 4f * Ajustes.Claridad));
        vec3 dentro = mix(tinte, Alrededor(torcido) * (tinte * 1.2f + new vec3(0.35f, 0.4f, 0.4f)), pasa);
        vec3 agua = mix(dentro, Alrededor(espejo), reflejo);
        float espuma = smoothstep(0.1f, 0.0f, metros.Y + 1.1841f - 0.045f) * smoothstep(0.45f, 0.7f, Manchas(new vec3(metros.X * 38f, Datos.Time * 0.8f, metros.Z * 38f)));
        agua = mix(agua, new vec3(0.75f, 0.83f, 0.85f), espuma * 0.8f);

        float tierra = Manchas(metros * 7f) * 0.6f + Manchas(metros * 29f) * 0.4f;
        vec3 suelo = mix(new vec3(0.12f, 0.15f, 0.045f), new vec3(0.24f, 0.18f, 0.1f), smoothstep(0.35f, 0.65f, tierra)) * (0.6f + 0.6f * tierra);
        suelo = mix(suelo, new vec3(0.3f, 0.29f, 0.27f) * (0.6f + 0.6f * tierra), smoothstep(0.4f, 0.6f, resto));

        vec3 color = cuerpo * esCuerpo + rizo * esPelo + tela * Es(clase, 3f) + cuerno * Es(clase, 5f) + madera * esMadera + hoja * esHoja + suelo * Es(clase, 9f);
        float signo = otro * 2f - 1f;
        vec3 mira = normalize(new vec3(signo * 0.12f, 0.03f, 1f));
        color = color + PintarOjo(n, mira, new vec3(0.55f, 0.3f, 0.06f), 0.3f) * Es(clase, 1f);
        vec3 brasa = new vec3(1.6f, 1f, 0.25f) * (smoothstep(0.2f, 0.9f, dot(n, ojo)) * (0.5f + 2f * Ajustes.Savia) * Es(clase, 10f));

        // 14. La luz de lo que no es agua. La piel y las hojas dejan pasar un poco.
        float blanda = esCuerpo * (1f - animal) * 0.25f + esHoja * 0.35f + 0.1f;
        float mirada = Saturar((dot(n, luz) + blanda) / (1f + blanda));
        float sombra = 0.15f + 0.85f * abierto;
        vec3 directa = new vec3(1.25f, 1.2f, 1.1f) * (mirada * sombra);
        vec3 ambiente = new vec3(0.27f, 0.31f, 0.38f) * ((0.6f + 0.4f * n.Y) * abierto);
        vec3 medio = normalize(luz + ojo);
        float cruce = dot(normalize(hebra + n * (0.3f * (celda - 0.5f))), medio);
        float hilo = pow(sqrt(max(1f - cruce * cruce, 0f)), 24f) * mirada * (esPelo * 0.7f + esCuerpo * animal * capa * 0.45f);
        float pulido = pow(Saturar(dot(n, medio)), 30f) * (Es(clase, 5f) * 0.25f + esHoja * 0.15f + esCuerpo * (1f - animal) * 0.08f) + pow(Saturar(dot(n, medio)), 260f) * Es(clase, 1f);
        vec3 salida = color * (directa + ambiente) + (color * 1.6f + new vec3(0.02f, 0.02f, 0.02f)) * hilo + new vec3(pulido, pulido, pulido) * sombra;
        salida = salida + savia + brasa;

        // 15. El agua no lleva sombra propia: solo refleja, deja ver y brilla.
        float chispa = pow(Saturar(dot(ola, medio)), 180f) * 2.2f;
        vec3 mojado = agua * (0.75f + 0.25f * abierto) + new vec3(chispa, chispa, chispa);
        salida = mix(salida, mojado, esAgua);
        salida = salida * 1.35f / (salida * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(salida, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**¿Por qué el borde del agua refleja más?** Mira un lago: a tus pies ves el fondo y a lo lejos ves el cielo. Cuanto más de lado miras, más refleja. En una figura, eso pasa en todo el borde.

**¿Por qué se oscurece la piel antes del pelo?** En la zona intermedia hay pelos tan cortos que no se ven uno a uno. Solo se nota que la piel cambia de tono. Sin ese paso, el pelo parece pegado.

![La cintura y las orejas: piel que se convierte en pelo](../../assets/blender/mixed-faun.jpg)

### Míralo

1. Elige **Criaturas** y arrastra `mixed.glb`.
2. Acércate a la cintura del fauno. Pon **Mezcla** a `0` y después a `1`.
3. Ve al guardián. Baja **Brotar** a `0` y súbelo despacio. ¿Qué hojas salen antes?
4. Baja **Musgo** a `0` y sube **Savia** a `1`. Ahora parece peligroso.
5. Ve al ser de agua. Sube **Fluir** a `1` y mira el pecho.
6. Mueve **Claridad**. ¿Qué parte cambia más?
7. Cambia **ColorAgua** a un verde oscuro. ¿De qué lugar viene?

![Pelo, hojas, savia y agua](../../assets/blender/es/see-mixed.mp4)

![El mismo guardián, en invierno y en primavera](../../assets/blender/mixed-wood.jpg)

![Agua densa y agua clara](../../assets/blender/mixed-water.jpg)

## Errores comunes

| Qué ves | Por qué | Cómo se arregla |
| --- | --- | --- |
| Un escalón en la cintura | Los anchos no coinciden | Ajusta la cadera antes de unir |
| Las mitades siguen separadas | No se cruzan | Mételas más y repite el **Remesh** |
| Las manos tienen pelo | El degradado también las toca | **Weight** `0` y bórralas |
| Las ramas salen rectas hacia arriba | **Clipping** las sujeta | Quítalo en **Mirror** |
| La metaball tiene caras grandes | La resolución es baja | Baja **Resolution Viewport** |
| El agua parece plástico azul | No hay reflejo en el borde | Usa la mirada y la normal para mezclar |

## Retos

1. Haz una sirena: ¿dónde cambia el cuerpo y con qué datos?
2. Une el torso de la persona con el caballo del capítulo 44.
3. Haz un guardián de piedra. ¿Qué cambia en la forma y qué en el shader?
4. Añade **Otoño**: las hojas pasan a naranja y caen las del final.
5. Convierte el ser de agua en uno de fuego. ¿Hacia dónde van las ondas?

## Archivos

- [mixed-start.blend](/assets/blender/files/mixed-start.blend): las dos mitades, el fauno para pintar y los palitos del guardián.
- [mixed.blend](/assets/blender/files/mixed.blend): los tres seres terminados.
- [mixed.glb](/assets/blender/files/mixed.glb): para el visor.

## Explícalo tú

Inventa un ser que junte una persona con algo que no sea un animal. Responde a las cuatro preguntas del principio. Después explica qué número guardarías en cada vértice y qué haría el shader con él.
