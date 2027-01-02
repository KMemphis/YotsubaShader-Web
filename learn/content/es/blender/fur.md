---
title: Pelaje, melena y plumas
summary: Un león cubierto de pelo con capas de la misma piel, una melena peinada con curvas y un búho con novecientas plumas.
order: 46
part: Personajes y criaturas
---

**El problema:** el felino del capítulo 44 brilla como si tuviera pelo, pero de cerca es liso. Mira su borde: es una línea limpia. Un animal de verdad no tiene esa línea, porque las puntas del pelo se salen.

Hacer cada pelo con malla tampoco sirve. Un león tiene millones. Necesitas engañar al ojo, y hay un engaño distinto para el pelo corto, para el largo y para las plumas.

![Un león y un búho, con tres formas de cubrir el cuerpo](../../assets/blender/fur-two.jpg)

## ¿Cuánto mide lo que quieres cubrir?

Antes de elegir la técnica, mide. ¿Cuántos milímetros tiene el pelo? ¿Se ve cada pieza por separado?

| Lo que cubre | Cuánto mide | Qué se ve de lejos | Cómo se hace |
| --- | --- | --- | --- |
| Pelaje | De 1 a 5 cm | Un borde borroso | Capas de la misma piel |
| Melena, crin | Más de 10 cm | Mechones | Tiras que siguen una curva |
| Plumas | De 2 a 15 cm | Piezas ordenadas en filas | Una pluma, repetida |

**¿Por qué no usar tiras para todo?** El cuerpo de un león necesitaría unas cien mil. Las capas cubren lo mismo con muchos menos triángulos.

**¿Y por qué no usar capas para la melena?** Una capa a 20 centímetros de la piel se ve como una cáscara separada. Las capas solo engañan cuando están muy juntas.

## Capas: la piel, muchas veces

Corta un cepillo por la mitad, paralelo a la base. Verías muchos puntos: uno por cada pelo. Corta un poco más arriba y verías los mismos puntos, algo más finos.

Eso son las capas. Cada una es una copia de la piel, un poco más afuera. En cada copia, el shader dibuja los puntos y borra el resto. Juntas, el ojo ve pelos.

1. Abre [fur-start.blend](/assets/blender/files/fur-start.blend) y elige `Ball`.
2. Ve a **Geometry Nodes** y pulsa **New**.
3. Añade **Duplicate Elements** (duplicar elementos). Cambia **Point** por **Face** y pon **Amount** a `8`.
4. Añade **Set Position** después. Todavía no se ve nada: las ocho copias están en el mismo sitio.
5. Añade **Normal** y dos **Vector Math** en modo **Scale**.
6. Une **Normal** con el primero, y **Duplicate Index** (el número de la copia) con su **Scale**.
7. Une el primero con el segundo. Pon `0.02` en su **Scale**.
8. Une el segundo con **Offset**.

![Ocho copias, cada una más afuera](../../assets/blender/clips/c46-layers.mp4)

**¿Qué cuenta hacen esos nodos?** `normal × número de copia × 0.02`. La copia 0 se queda en la piel. La copia 7 sale 14 centímetros, demasiado para un pelo, pero así se ve lo que pasa.

**¿Cuántas capas hacen falta?** Con pocas, al mirar de lado se ven huecos entre ellas. Con muchas, el juego va lento. El león usa 14. En un animal que siempre está lejos, 6 bastan.

## Cada capa lleva su número

El shader tiene que saber en qué capa está. ¿Dónde guardas un número por vértice? En el segundo UV, como en los capítulos anteriores.

1. Añade **Store Named Attribute** al final. Cambia **Float** por **2D Vector** y **Point** por **Face Corner**.
2. Escribe `Who` en **Name**.
3. Añade **Map Range** y une **Duplicate Index** con **Value**.
4. Pon **From Max** a `7`, **To Min** a `1` y **To Max** a `0`.
5. Añade **Combine XYZ**. Une el resultado con **Y** y escribe `0.5` en **X**.
6. Une **Combine XYZ** con **Value**.

![El número de capa viaja en el segundo UV](../../assets/blender/clips/c46-data.mp4)

**¿Por qué Face Corner?** Blender guarda los UV en las esquinas de las caras. Un atributo de dos números en las esquinas se exporta como un UV más.

**¿Por qué va al revés, de `1` a `0`?** El archivo `.glb` le da la vuelta a la V. Si aquí la piel vale `1`, en el shader valdrá `0`.

**¿Y la X?** Guarda el largo del pelo en ese sitio. En el león no es un número fijo: lo pintas, como pintaste la barba del capítulo 40. Es casi cero en la nariz, corto en la cara y largo en la barriga.

**Último cambio antes de exportar:** pon `0` en el **Scale** del segundo **Vector Math**. Las capas vuelven a la piel, y las separa el shader. Así puedes alargar el pelo sin volver a Blender.

## La melena: plantar y peinar

En el capítulo 40 dibujaste cada mechón. Para una melena son cientos. Esta vez plantas muchas curvas de golpe y después las peinas.

1. Elige `Lion`. Pulsa `Shift + A` y elige **Curve** ▸ **Empty Hair** (pelo vacío). Llámalo `Mane`.
2. Cambia a **Sculpt Mode** y elige el pincel **Density** (densidad).
3. Pon **Distance Min** a `0.018`. Es la distancia entre dos raíces.
4. Abre **Curve Shape** y pon **Length** a `0.16`.
5. Pinta el cuello y el pecho. Las curvas salen rectas, como púas.
6. Elige **Comb** (peinar) y cambia **Sphere** por **Projected**.
7. Peina de la cara hacia atrás y hacia abajo, con trazos cortos.
8. Vuelve a **Object Mode** y enciende el modificador `Strips`.

![Plantar, peinar y convertir en tiras](../../assets/blender/clips/c46-comb.mp4)

**¿De dónde sale `Strips`?** Es el grupo de nodos del capítulo 40: convierte cada curva en una tira acostada sobre la piel. Lo construiste una vez, y sirve para todo lo que tenga pelo largo.

**¿Por qué Projected?** Con **Sphere**, el pincel solo toca lo que está cerca de la piel, y las puntas se quedan de pie. Con **Projected**, toca todo lo que hay debajo del círculo.

**¿Hacia dónde crece una melena?** Hacia fuera de la cara, en todas las direcciones. Después el peso la dobla hacia abajo. Peina en ese orden.

## Una pluma que se repite

Una pluma tiene un eje duro en el centro, el **raquis**, y a cada lado cientos de hilos, las **barbas**. El shader dibuja los hilos. Tú solo haces la silueta.

1. Añade una `mesh grid`. Abre el panel de abajo y pon `2`, `6` y `1 m`.
2. Entra con `Tab`. Muévela con `G`, `Y`, `0.5`: la raíz queda en el origen.
3. Estréchala con `S`, `X`, `0.5`.
4. Marca cada fila con `B` y cambia su ancho con `S`, `X`. La punta, `0.12`; la raíz, `0.3`.
5. Elige la línea del centro con `Alt + clic` y súbela con `G`, `Z`, `0.07`.
6. Marca la punta y bájala con `G`, `Z`, `-0.12`.

![Una cuadrícula que se convierte en pluma](../../assets/blender/clips/c46-feather.mp4)

**¿Por qué la raíz va en el origen?** Porque ahí se engancha. Al girar la pluma, la raíz se queda clavada en la piel y se mueve la punta.

**¿Por qué subir el centro?** Con un pliegue, las dos mitades reciben luz distinta. Plana, la pluma parece un papel.

## Cubrir el búho

Hay que poner unas mil plumas. Cada una responde a tres preguntas: dónde nace, hacia dónde mira y cuánto se levanta.

1. Elige `Owl` y abre sus modificadores. Ya tiene el grupo `Feathers`.
2. Pon `Feather` en la casilla **Feather**.
3. Baja **Distance** a `0.03`. Se ven huecos.
4. Bájala a `0.016`. Cada pluma tapa la raíz de la siguiente.
5. Sube **Lift** a `0.6`. El búho se eriza. Vuelve a `0.12`.

![De la piel desnuda a las plumas en filas](../../assets/blender/clips/c46-cover.mp4)

Entra en el grupo y busca los nodos que responden a cada pregunta:

| Pregunta | Nodo | Qué recibe |
| --- | --- | --- |
| ¿Dónde nace? | **Distribute Points on Faces**, en **Poisson Disk** | La distancia mínima |
| ¿Hacia fuera de la piel? | **Align Rotation to Vector**, eje **Z** | La normal |
| ¿Hacia la cola? | Otro igual, eje **Y** | La dirección hacia abajo |
| ¿Cuánto se levanta? | **Rotate Rotation** | El ángulo |

**¿Por qué Poisson Disk?** Reparte al azar, pero nunca pone dos puntos demasiado cerca. Con azar puro habría montones y calvas.

**¿Son iguales todas las plumas?** No. En el modelo terminado, las de la cara son cortas y rodean cada ojo. Las del ala y la cola son largas y van puestas una a una. El cuerpo entero usa la misma malla con otro tamaño.

## Con shaders: borrar casi todo

Cada capa del pelaje hace tres cosas:

| Paso | Pregunta | Cuenta |
| --- | --- | --- |
| Salir | ¿Cuánto me aparto de la piel? | Largo × capa, hacia fuera y hacia donde crece |
| Volver | ¿De qué raíz vengo? | Mi sitio menos lo que salí |
| Borrar | ¿Hay un pelo aquí? | La distancia al centro de la celda |

**¿Por qué volver a la raíz?** Si cada capa mirara su propio sitio, los puntos de una no coincidirían con los de la siguiente. Verías ruido, no pelos. Al restar lo que salió, las 14 capas preguntan por el mismo pelo.

**¿Cómo acaba en punta?** El círculo se hace más pequeño en cada capa. Además, cada pelo tiene su propio largo: unos se quedan a la mitad y otros llegan arriba.

**¿Por qué está oscuro cerca de la piel?** Las puntas tapan la luz. Ese degradado, de oscuro a claro, es lo que más profundidad da. Quítalo y el pelaje parece arena.

Exporta como `fur.glb` y crea `Manto.cs`:

```csharp title="Manto.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesManto
{
    public float Girar;            // ui: 0..1 default 0.08
    public float Largo;            // ui: 0..1 default 0.5
    public float Densidad;         // ui: 0..1 default 0.6
    public float Erizar;           // ui: 0..1 default 0.12
    public float Viento;           // ui: 0..1 default 0.3
    public float Dibujo;           // ui: 0..1 default 0.8
    public float VerCapas;         // ui: 0..1 default 0
    public vec4 ColorPelo;         // ui: color default 0.36,0.185,0.07
    public vec4 ColorMelena;       // ui: color default 0.15,0.055,0.018
    public vec4 ColorPluma;        // ui: color default 0.3,0.19,0.1
}

public class Manto : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesManto Ajustes;

    protected const float Metro = 0.74627f;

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

    // 1. Cuánto se aparta una capa de la piel. El pelo sale hacia fuera y se acuesta hacia donde crece.
    protected vec3 Salida(vec3 normal, vec3 hebra, vec3 punto, float largo, float capa)
    {
        float metros = largo * 0.034f * (0.3f + 1.5f * Ajustes.Largo);
        float recto = 0.38f + 0.62f * Ajustes.Erizar;
        float echado = 0.9f * (1f - Ajustes.Erizar);
        float onda = sin(Datos.Time * 2.2f + punto.X * 9f + punto.Z * 7f) * 0.5f * Ajustes.Viento;
        vec3 curva = hebra * (echado * capa) + new vec3(onda, 0f, onda * 0.4f) * capa;
        return (normal * recto + curva) * (metros * capa * Metro);
    }

    // 2. ¿Hay un pelo aquí? Cada celda guarda uno. Es ancho en la piel, acaba en punta y no todos miden lo mismo.
    protected static float HayPelo(vec3 raiz, float capa, float densidad)
    {
        vec3 p = raiz * 340f;
        vec3 celda = floor(p);
        float azar = Azar(celda);
        vec3 centro = new vec3(0.3f + 0.4f * azar, 0.3f + 0.4f * fract(azar * 7.7f), 0.3f + 0.4f * fract(azar * 13.3f));
        float lejos = length(fract(p) - centro);
        float mide = 0.45f + 0.55f * fract(azar * 31.7f);
        float grosor = 0.62f * (1f - 0.75f * capa / mide);
        float existe = step(azar, 0.35f + 0.65f * densidad);
        return step(lejos, grosor) * step(capa, mide) * existe;
    }

    // 3. Una pluma: el raquis en el centro y las barbas inclinadas hacia la punta.
    protected static float Barbas(vec2 uv, float azar)
    {
        float lado = abs(uv.X - 0.5f) * 2f;
        float linea = sin((uv.Y * 44f - lado * 9f) + azar * 6f) * 0.5f + 0.5f;
        float raquis = smoothstep(0.09f, 0.03f, lado) * smoothstep(1f, 0.8f, uv.Y);
        return 0.78f + 0.26f * linea + 0.35f * raquis;
    }

    // 4. Las franjas de la pluma van a lo ancho, y se curvan con las barbas.
    protected static float Franjas(vec2 uv, float azar)
    {
        float lado = abs(uv.X - 0.5f) * 2f;
        float s = uv.Y * 2.1f - lado * 0.3f + azar * 0.9f;
        float franja = smoothstep(0.62f, 0.48f, abs(fract(s) - 0.5f) * 2f);
        return max(franja * 0.8f, smoothstep(0.10f, 0.02f, abs(uv.Y - 0.93f)) * 0.6f);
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
        float capa = 1f - vertice.Uv1.Y;
        float clase = floor(numero);
        float esPelaje = Es(clase, 0f);
        float esPluma = Es(clase, 4f);
        float punta = 1f - vertice.Uv.Y;
        vec3 leida = Tres(vertice.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 hebra = normalize(leida);

        // 5. Cada capa sale lo suyo. La pluma se levanta por la punta y deja la raíz quieta.
        vec3 lugar = vertice.Position;
        lugar = lugar + Salida(vertice.Normal, hebra, lugar, (numero - clase) / 0.9f, capa) * esPelaje;
        float levanta = Ajustes.Erizar * 0.022f + Ajustes.Viento * 0.003f * sin(Datos.Time * 3f + capa * 30f);
        lugar = lugar + vertice.Normal * (levanta * punta * punta * Metro * esPluma);
        float mece = sin(Datos.Time * 2.2f + lugar.Y * 6f + capa * 5f) * punta * punta * Ajustes.Viento * 0.02f;
        lugar = lugar + new vec3(mece, 0f, mece * 0.5f) * (Metro * Es(clase, 2f));

        vec4 mundo = Datos.World * new vec4(lugar, 1f);
        PixelMalla pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(mundo);
        pixel.Normal = Tres(Datos.World * new vec4(vertice.Normal, 0f));
        pixel.Uv = new vec2(vertice.Uv.X, punta);
        pixel.Color = vertice.Color;
        pixel.Lados = new vec2(numero, capa);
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
        float capa = pixel.Lados.Y;
        vec2 uv = pixel.Uv;
        float abierto = pixel.Color.W;
        float esPelaje = Es(clase, 0f);
        float esMelena = Es(clase, 2f);
        float esPluma = Es(clase, 4f);

        vec3 n = normalize(pixel.Normal);
        vec3 leida = Tres(pixel.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 hebra = normalize(leida);

        // 6. De vuelta a la raíz: se resta lo que salió la capa. Así, todas las capas ven el mismo pelo.
        vec3 salio = Salida(n, hebra, P, resto, capa);
        vec3 raiz = (P - salio) / Metro;
        float pelo = HayPelo(raiz, capa, Ajustes.Densidad);
        if (esPelaje > 0.5f && capa > 0.01f && (pelo < 0.5f || resto < 0.03f))
        {
            discard();
        }

        // 7. A la melena le faltan hebras, y a la pluma, los bordes.
        float mechon = Manchas(new vec3(uv.X * 13f, capa * 57f, uv.Y * 1.5f));
        float lado = abs(uv.X - 0.5f) * 2f;
        float falta = max(smoothstep(0.5f, 1.05f, lado), smoothstep(0.5f, 1.05f, uv.Y));
        float roto = smoothstep(0.75f, 1.1f, lado) * step(0.35f, uv.Y) * Manchas(new vec3(uv.Y * 9f, capa * 91f, 1f));
        if ((esMelena > 0.5f && mechon < falta - 0.02f) || (esPluma > 0.5f && roto > 0.5f))
        {
            discard();
        }

        float cara = mix(-1f, 1f, step(0f, dot(n, ojo)));
        n = mix(n, n * cara, max(esMelena, esPluma));

        // 8. El color del pelaje: abajo está oscuro porque las puntas tapan la luz.
        float tono = uv.X;
        vec3 capaClara = Tres(Ajustes.ColorPelo) * (0.85f + 0.3f * Manchas(raiz * 6f));
        float oscuro = Saturar(tono * 2f - 1f);
        float claro = Saturar(1f - tono * 2f);
        vec3 crema = capaClara * 0.4f + new vec3(0.34f, 0.28f, 0.2f);
        vec3 conMarca = mix(capaClara, new vec3(0.018f, 0.013f, 0.011f), oscuro);
        conMarca = mix(conMarca, crema, claro);
        float celda = Azar(floor(raiz * 340f));
        float fondo = mix(1f, 0.38f + 0.85f * capa, step(0.03f, resto));
        vec3 pelaje = conMarca * (fondo * (0.82f + 0.36f * celda));

        // 9. La melena: más oscura en la raíz y con mechones de distinto tono.
        vec3 melena = Tres(Ajustes.ColorMelena) * ((0.45f + 0.8f * uv.Y) * (0.7f + 0.6f * mechon) * (0.75f + 0.5f * capa));

        // 10. La pluma: barbas, franjas y un tono para cada zona del cuerpo.
        vec3 base_ = Tres(Ajustes.ColorPluma);
        vec3 palida = base_ * 0.5f + new vec3(0.36f, 0.31f, 0.24f);
        vec3 parda = mix(palida, base_, smoothstep(0.1f, 0.5f, resto));
        parda = mix(parda, base_ * 0.45f, smoothstep(0.6f, 0.95f, resto));
        float franjas = Franjas(uv, capa) * Ajustes.Dibujo * (0.45f + 0.55f * smoothstep(0.2f, 0.6f, resto));
        vec3 pluma = mix(parda, base_ * 0.14f, franjas) * (Barbas(uv, capa) * (0.6f + 0.45f * uv.Y));

        vec3 color = pelaje * esPelaje + melena * esMelena + pluma * esPluma;
        color = color + new vec3(0.75f, 0.73f, 0.68f) * Es(clase, 3f) + base_ * (0.55f * Es(clase, 6f)) + new vec3(0.035f, 0.03f, 0.028f) * Es(clase, 7f);
        float signo = capa * 2f - 1f;
        vec3 miraLeon = normalize(new vec3(0.407f + signo * 0.457f, 0.02f, 0.914f - signo * 0.203f));
        vec3 miraBuho = normalize(new vec3((-0.276f) + signo * 0.16f, 0.02f, 0.95f));
        color = color + PintarOjo(n, miraLeon, new vec3(0.62f, 0.34f, 0.05f), 0.22f) * Es(clase, 1f);
        color = color + PintarOjo(n, miraBuho, new vec3(0.85f, 0.3f, 0.02f), 0.38f) * Es(clase, 5f);
        vec3 metros = P / Metro;
        float corteza = Manchas(new vec3(metros.X * 55f, metros.Y * 7f, metros.Z * 55f));
        vec3 madera = mix(new vec3(0.13f, 0.085f, 0.055f) * (0.45f + 1.1f * corteza), new vec3(0.34f, 0.23f, 0.13f), smoothstep(0.7f, 0.9f, n.Y));
        float tierra = Manchas(metros * 9f) * 0.6f + Manchas(metros * 31f) * 0.4f;
        color = color + madera * Es(clase, 8f) + new vec3(0.3f, 0.23f, 0.14f) * ((0.5f + 0.7f * tierra) * Es(clase, 9f));

        // 11. La luz. El pelo brilla como un hilo; en las capas de arriba se nota más.
        float mirada = Saturar((dot(n, luz) + 0.2f) / 1.2f);
        float sombra = 0.12f + 0.88f * abierto;
        vec3 directa = new vec3(1.25f, 1.2f, 1.1f) * (mirada * sombra);
        vec3 cielo = new vec3(0.27f, 0.31f, 0.4f) * ((0.6f + 0.4f * n.Y) * abierto * abierto);
        vec3 medio = normalize(luz + ojo);
        vec3 movida = normalize(hebra + n * (0.35f * Ajustes.Erizar + (celda - 0.5f) * 0.4f * esPelaje + (mechon - 0.5f) * 0.5f * esMelena));
        float cruce = dot(movida, medio);
        float hilo = pow(sqrt(max(1f - cruce * cruce, 0f)), 26f) * mirada * sombra;
        float brilla = esPelaje * (0.15f + 0.5f * capa) + esMelena * 0.8f + esPluma * 0.18f;
        float esOjo = Es(clase, 1f) + Es(clase, 5f);
        float punto = pow(Saturar(dot(n, medio)), 300f) * 1.5f * esOjo + pow(Saturar(dot(n, medio)), 40f) * 0.25f * Es(clase, 7f);
        float canto = pow(1f - Saturar(dot(n, ojo)), 3f) * (esPelaje * capa + esMelena * 0.5f + esPluma * 0.5f);
        vec3 salida = color * (directa + cielo) + (color * 1.9f + new vec3(0.03f, 0.03f, 0.03f)) * (hilo * brilla);
        salida = salida + new vec3(punto, punto, punto) * sombra + (color * 1.3f + new vec3(0.05f, 0.05f, 0.06f)) * (canto * 0.5f * abierto);

        // 12. Para ver las capas: la piel en azul y las puntas en amarillo.
        vec3 capas = mix(new vec3(0.05f, 0.12f, 0.5f), new vec3(1.5f, 0.75f, 0.02f), capa) * (0.3f + 0.7f * mirada);
        salida = mix(salida, capas, Ajustes.VerCapas * esPelaje);
        salida = salida * 1.35f / (salida * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(salida, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**¿Por qué `discard` y no transparencia?** Lo transparente hay que dibujarlo ordenado, de lejos a cerca. Con 14 capas es imposible. `discard` tira el píxel, y el orden deja de importar.

**¿Por qué el viento multiplica por la capa?** La raíz está sujeta y la punta es libre. En la melena y en las plumas pasa igual, con la distancia a la raíz.

![La piel en azul y las puntas en amarillo](../../assets/blender/fur-layers.jpg)

### Míralo

1. Elige **Manto** y arrastra `fur.glb`.
2. Acércate al lomo y sube **VerCapas** a `1`. ¿Dónde se ve más azul?
3. Vuelve a `0`. Baja **Largo** a `0` y súbelo a `1`. Mira el borde.
4. Baja **Densidad**. ¿Cuándo empieza a verse la piel?
5. Sube **Erizar** a `1`. ¿Qué hace el león? ¿Y el búho?
6. Sube **Viento**. Busca una parte que no se mueva.
7. Baja **Dibujo** y cambia **ColorPluma**. Ahora es un búho blanco.

![Capas, largo, erizado y viento](../../assets/blender/es/see-fur.mp4)

![Liso, normal y largo](../../assets/blender/fur-length.jpg)

## Errores comunes

| Qué ves | Por qué | Cómo se arregla |
| --- | --- | --- |
| Líneas separadas en el borde | Pocas capas para ese largo | Más capas o pelo más corto |
| Ruido en lugar de pelos | Falta volver a la raíz | Resta lo que salió la capa |
| Pelo en la nariz y en los ojos | El largo no está pintado | Largo `0` en esas zonas |
| El pincel no planta nada | La malla no tiene UV | `U` ▸ **Smart UV Project** |
| La melena sigue de pie | El pincel está en **Sphere** | Cámbialo a **Projected** |
| Las plumas miran hacia arriba | El eje Y no apunta hacia abajo | Revisa el segundo **Align Rotation** |

## Retos

1. Haz un león viejo: melena más larga, oscura y desordenada.
2. Peina la crin del caballo del capítulo 44 con curvas.
3. Pinta el largo para que el león tenga una cicatriz sin pelo.
4. Añade **Mojado**: el pelo se acuesta, se oscurece y se junta en mechones.
5. Haz un pavo con plumas de tres tamaños. ¿Cuáles pones a mano?

## Archivos

- [fur-start.blend](/assets/blender/files/fur-start.blend): la bola, el león sin melena, la pluma y el búho sin plumas.
- [fur.blend](/assets/blender/files/fur.blend): el león y el búho terminados.
- [fur.glb](/assets/blender/files/fur.glb): para el visor.

## Explícalo tú

Explica cómo ocho copias de una bola pueden parecer pelo. ¿Qué se borra en cada copia? Después piensa en un campo de césped visto desde lejos. ¿Usarías capas, tiras o piezas repetidas? ¿Y si la cámara baja hasta el suelo?
