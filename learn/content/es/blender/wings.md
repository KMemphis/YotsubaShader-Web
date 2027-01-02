---
title: Alas, cuernos y cascos
summary: Un ala abierta pluma a pluma, una cuerna con ramas, un cuerno que se enrosca y dos clases de casco. Después, el ala bate y el cuerno crece.
order: 48
part: Personajes y criaturas
---

**El problema:** le pones alas a un caballo y parecen dos abanicos pegados al lomo. Le pones cuernos a un ciervo y parecen dos palos. Las piezas están bien hechas, pero nadie cree que salgan de ese cuerpo.

Un ala, un cuerno y un casco no son adornos. Cada uno tiene un hueso o una raíz, una forma de crecer y un trabajo. Si sabes las tres cosas, la forma sale casi sola.

![Un caballo con alas, un ciervo y un cuerno de carnero](../../assets/blender/wings-all.jpg)

## Tres preguntas para cada pieza

| Pregunta | Ala | Cuerno | Cuerna | Casco |
| --- | --- | --- | --- | --- |
| ¿De dónde sale? | Del hombro | Del hueso de la frente | Del hueso de la frente | De la punta del dedo |
| ¿Cómo crece? | Pluma a pluma | Por la base, toda la vida | Por las puntas, cada año | Hacia abajo, sin parar |
| ¿Para qué sirve? | Empujar el aire | Golpear y proteger | Pelear y mostrarse | Aguantar el peso |

**¿Qué diferencia hay entre cuerno y cuerna?** El cuerno de un carnero no se cae nunca. Por eso guarda un anillo por cada época. La cuerna de un ciervo se cae y vuelve a salir cada año, y por eso tiene ramas y no anillos.

**¿Dónde se pone un ala en un caballo?** Detrás del hombro, donde el lomo es más fuerte. Si la pones en el centro, el peso del cuello lo haría caer hacia delante. Nadie hará esa cuenta, pero sí se nota que algo está mal.

## El ala es un brazo

En el capítulo 45 viste que un ala tiene los mismos huesos que tu brazo. Ahora los vas a abrir.

1. Abre [wings-start.blend](/assets/blender/files/wings-start.blend) y elige `Arm`. Son cuatro puntos: hombro, codo, muñeca y punta de la mano.
2. Entra con `Tab` y pulsa `1` para elegir puntos.
3. Elige la punta, pulsa `G` y llévala hacia fuera y hacia arriba.
4. Haz lo mismo con la muñeca.
5. Sube el codo un poco menos. Tiene que quedar una curva en forma de S.

![El brazo cerrado se abre](../../assets/blender/clips/c48-arm.mp4)

**¿Por qué no queda recto?** Un brazo estirado del todo no puede empujar. El codo queda doblado hacia atrás y la muñeca hacia delante. Esa S es lo primero que se reconoce en un ala.

**¿Cuánto tiene que medir?** Para volar de verdad, un caballo necesitaría alas de más de diez metros. No cabrían en ninguna escena. Busca que parezcan capaces: cada ala abierta mide, por lo menos, lo mismo que el cuerpo.

## Un abanico de plumas

Las plumas largas no son paralelas. Cada una gira un poco más que la anterior y mide un poco menos.

1. Elige `Feather`, en la colección `Feathers`. Es una sola pluma de sesenta centímetros.
2. Añade el modificador **Array** (repetición). Pon **Count** a `11`.
3. En **Offset Method**, elige **Offset** y pon **Translation X** a `0.07`.
4. Pon **Rotation Z** a `-7`. Las plumas se abren.
5. Pon las tres casillas de **Scale** a `0.97`. Cada pluma es un poco más corta.

![Una pluma, once plumas, un abanico](../../assets/blender/clips/c48-fan.mp4)

**¿Cuánto tienen que separarse?** Menos de lo que mide una pluma de ancho. Aquí son siete centímetros de separación para doce de ancho. Así cada una tapa parte de la siguiente y el aire no pasa.

**¿Por qué las de la punta se separan?** En la mano, las plumas salen en direcciones muy distintas y quedan huecos entre ellas. Las del antebrazo son casi paralelas y forman una pared. Las primeras empujan y las segundas sostienen.

## Tres filas, de larga a corta

Con una sola fila se ve el brazo desnudo. Encima van plumas más cortas que tapan el principio de las largas.

1. Elige `Flight` y cópiala con `Shift + D` y `Enter`.
2. Hazla más corta con `S`, `Y`, `0.66`. Súbela con `G`, `Z`, `0.012`.
3. Repite: otra copia, `0.7` de largo y un centímetro más arriba.
4. En el **Array** de la última, pon **Count** a `18` y **Translation X** a `0.042`. Las plumas pequeñas van más juntas.
5. Para que ocupe el mismo abanico, baja **Rotation Z** a `-4.3` y sube **Scale** a `0.98`.

![Cada fila tapa el principio de la anterior](../../assets/blender/clips/c48-rows.mp4)

**¿Por qué dieciocho y menos giro?** El abanico entero tiene que girar casi lo mismo. Entre once plumas hay diez giros de siete grados: setenta en total. Entre dieciocho hay diecisiete giros, y con cuatro con tres grados salen setenta y tres.

**¿Cómo llegan al brazo?** Haz un abanico para cada hueso. Pon el origen de cada uno en la articulación y gíralo hasta que la primera pluma siga el hueso. En el modelo terminado hay treinta plumas largas por ala y cuatro filas cortas, por encima y por debajo.

**¿Y el hueso?** Encima lleva plumas pequeñas repartidas como las del búho del capítulo 46. Entre el hombro y la muñeca hay una piel tirante. También lleva plumas, y cierra el hueco del codo.

## La cuerna: ramas que salen de una rama

Aquí sirve el método del guardián: una línea de puntos con piel alrededor.

1. Elige `Antler`. Añade **Skin** y **Subdivision Surface**.
2. Entra con `Tab`, pulsa `A` y adelgaza todo con `Ctrl + A` y `0.075`.
3. Elige el primer punto después de la base. Pulsa `E` dos veces para sacar una punta hacia delante.
4. Afina el final con `Ctrl + A` y `0.22`.
5. Saca otra punta a media altura.
6. Arriba, saca dos puntas del mismo sitio. Es la corona.

![Cada punta nace de la rama grande](../../assets/blender/clips/c48-antler.mp4)

**¿Hacia dónde van las puntas?** Salen hacia delante y después suben. La rama grande hace lo contrario: va hacia atrás y vuelve. Entre las dos curvas queda sitio para la cabeza de otro ciervo, que es para lo que sirven.

**¿Cómo se ponen las dos?** Haz una sola y usa **Mirror**. Después mueve un poco una punta de un lado. Ninguna cuerna real es igual a la otra.

## El cuerno que se enrosca

Un cuerno de carnero es una sola regla repetida: cada trozo gira un poco y es un poco más pequeño que el anterior.

1. Añade un `mesh cylinder` con `14` **Vertices**, `0.05` de **Radius** y `0.04` de **Depth**. Es el primer anillo.
2. Añade **Array** y cambia **Shape** a **Transform**.
3. Pon **Count** a `34` y **Translation Z** a `0.036`. Sale una columna.
4. Pon **Rotation X** a `14`. La columna se cierra en un círculo.
5. Pon **Scale** a `0.965` en las tres casillas. El círculo se convierte en una espiral.
6. Pon **Translation X** a `0.006`. La punta se separa hacia un lado.

![Un anillo, una columna, un círculo, una espiral](../../assets/blender/clips/c48-spiral.mp4)

**¿Por qué Transform y no Line?** **Line** coloca las copias en una recta. **Transform** pone cada copia a partir de la anterior, ya girada y ya pequeña. Por eso los cambios se acumulan.

**¿Cómo se consigue otro cuerno?** Cambia un solo número. Con `3` grados de giro sale un cuerno de cabra. Con `0` y un poco de **Rotation Z**, uno recto.

**¿Y la unión de los anillos?** Para esta forma los anillos se ven, y es lo que quieres. Si buscas uno liso, aplica el modificador y une todo con **Remesh**.

## Dos clases de casco

1. Añade un `mesh cylinder` con `24` **Vertices**, `0.055` de **Radius** y `0.08` de **Depth**.
2. Entra con `Tab`, pulsa `3` y elige la cara de arriba.
3. Hazla más pequeña con `S` y `0.76`. Llévala hacia atrás con `G`, `Y`, `0.02`.
4. Inclínala con `R`, `X`, `-18`. El casco es alto delante y bajo detrás.
5. Mira por debajo y elige la cara de la suela. Pulsa `I` y escribe `0.01`.
6. Súbela un centímetro con `G`, `Z`, `0.01`. El borde toca el suelo y el centro no.

![De un cilindro a un casco](../../assets/blender/clips/c48-hoof.mp4)

**¿Y el del ciervo?** Camina sobre dos dedos, no sobre uno. Son dos cascos estrechos con un hueco entre ellos. Más arriba, por detrás, hay otros dos dedos pequeños que casi no tocan el suelo.

**¿Por qué importa la inclinación?** El casco sigue la misma línea que el hueso de encima. Si lo haces vertical, la pata parece apoyada en un bote.

## Con shaders: mover el ala sin huesos

| Qué quieres | Qué guarda Blender | Qué hace el shader |
| --- | --- | --- |
| Batir el ala | Lo lejos que está cada pluma del hombro | Gira cada punto alrededor del hombro |
| Ver el sol a través | La cara de cada pluma | Suma luz en la cara de sombra |
| Hacer crecer la cuerna | La distancia a la cabeza y el grosor | Encoge lo que aún no ha llegado |
| Anillos del cuerno | La distancia a la base | Un `sin` a lo largo |

**¿Cómo gira todo un lado?** Eliges un eje que va de la cola a la cabeza y pasa por el hombro. Cada punto da una vuelta pequeña alrededor de ese eje. El ala izquierda gira en un sentido y la derecha en el contrario.

**¿Por qué no giran todas las plumas a la vez?** Mueve el brazo deprisa con una hoja de papel en la mano. La hoja llega después que la mano. En el ala pasa igual, así que se resta la distancia al tiempo: lo que está lejos va retrasado.

**¿Por qué se ve la luz a través de una pluma?** Es muy fina. Cuando el sol está detrás, parte de la luz la cruza y sale teñida. El raquis es más grueso y se queda oscuro.

**¿Cómo crece una cuerna?** Cada punto sabe a qué distancia está de la cabeza. El control avanza, y lo que queda más allá se encoge hacia el centro de su rama. Las puntas son lo último en aparecer.

**¿Esto sustituye a los huesos?** No. Sirve para un aleteo que se repite. Para que el caballo decida cuándo doblar el codo hacen falta huesos, y eso llega en el capítulo 51.

Exporta como `wings.glb` y crea `Alas.cs`:

```csharp title="Alas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesAlas
{
    public float Girar;            // ui: 0..1 default 0.1
    public float Levantar;         // ui: 0..1 default 1
    public float Aletear;          // ui: 0..1 default 0.25
    public float Trasluz;          // ui: 0..1 default 0.5
    public float Reflejos;         // ui: 0..1 default 0.25
    public float Crecer;           // ui: 0..1 default 1
    public float Anillos;          // ui: 0..1 default 0.6
    public float Pulido;           // ui: 0..1 default 0.4
    public vec4 ColorPelaje;       // ui: color default 0.55,0.5,0.43
    public vec4 ColorPluma;        // ui: color default 0.62,0.56,0.47
    public vec4 ColorCuerno;       // ui: color default 0.3,0.21,0.125
}

public class Alas : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesAlas Ajustes;

    protected const float Metro = 0.44444f;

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

    // 1. Gira un vector alrededor de un eje, los radianes que le digas.
    protected static vec3 Gira(vec3 v, vec3 eje, float angulo)
    {
        float c = cos(angulo);
        float s = sin(angulo);
        return v * c + cross(eje, v) * s + eje * (dot(eje, v) * (1f - c));
    }

    // 2. Cuánto sube o baja el ala. La punta llega tarde, porque el aire la frena.
    protected float AnguloAla(float lejos)
    {
        float retraso = Datos.Time * 3.2f - lejos * 1.3f;
        float batir = sin(retraso) * 0.55f - 0.25f;
        float bajar = (1f - Ajustes.Levantar) * (0.75f + 0.6f * lejos);
        return batir * Ajustes.Aletear * (0.45f + 0.75f * lejos) - bajar;
    }

    // 3. Las hebras del capítulo 44: el promedio de varios puntos en la dirección del pelo.
    protected static float Hebras(vec3 metros, vec3 hebra)
    {
        float suma = 0f;
        for (int i = 0; i < 9; i++)
        {
            float paso = (i - 4f) * 0.0045f;
            suma = suma + Manchas((metros + hebra * paso) * 210f);
        }
        return Saturar((suma / 9f - 0.5f) * 2.4f + 0.5f);
    }

    // 4. El color de una lámina muy fina: depende de cuánto la miras de lado.
    protected static vec3 Lamina(float camino)
    {
        vec3 fase = new vec3(0f, 0.33f, 0.67f) + new vec3(camino, camino, camino);
        return new vec3(0.5f + 0.5f * cos(fase.X * 6.2832f), 0.5f + 0.5f * cos(fase.Y * 6.2832f), 0.5f + 0.5f * cos(fase.Z * 6.2832f));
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
        float lejos = Saturar((numero - clase) / 0.9f);
        float esAla = Es(clase, 3f) + Es(clase, 4f) + Es(clase, 5f);
        float esCuerno = Es(clase, 6f);
        vec2 uv = new vec2(vertice.Uv.X, 1f - vertice.Uv.Y);
        vec3 lugar = vertice.Position;
        vec3 normal = vertice.Normal;

        // 5. ¿Ala izquierda o derecha? Lo dice el lado del lomo en el que está el vértice.
        vec3 lomo = new vec3(-0.9885f, 0.0448f, -0.1953f) * Metro;
        vec3 frente = new vec3(0.8090f, 0.0000f, 0.5878f);
        vec3 lateral = new vec3(0.5878f, 0.0000f, -0.8090f);
        float lado = mix(-1f, 1f, step(0f, dot(lugar - lomo, lateral)));
        vec3 hombro = lomo + lateral * (lado * 0.1f * Metro);

        // 6. El ala gira alrededor del hombro. La pluma se dobla un poco más en su punta.
        float angulo = AnguloAla(lejos) + Ajustes.Aletear * 0.16f * cos(Datos.Time * 3.2f - lejos * 1.3f) * uv.Y * uv.Y;
        vec3 girada = hombro + Gira(lugar - hombro, frente, angulo * lado);
        lugar = mix(lugar, girada, esAla);
        normal = mix(normal, Gira(normal, frente, angulo * lado), esAla);

        // 7. El cuerno crece: donde aún no ha llegado, la pieza se encoge hasta su centro.
        float crece = smoothstep(lejos, lejos + 0.16f, Ajustes.Crecer * 1.18f);
        float grueso = uv.X * mix(0.0345f * 0.7f, 0.092f, step(0.5f, otro));
        lugar = lugar - vertice.Normal * (grueso * (1f - crece) * Metro * esCuerno);

        vec4 mundo = Datos.World * new vec4(lugar, 1f);
        PixelMalla pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(mundo);
        pixel.Normal = Tres(Datos.World * new vec4(normal, 0f));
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
        float lejos = Saturar((pixel.Lados.X - clase) / 0.9f);
        float otro = pixel.Lados.Y;
        vec2 uv = pixel.Uv;
        float abierto = pixel.Color.W;
        float esCaballo = Es(clase, 0f);
        float esCiervo = Es(clase, 9f);
        float esPelo = Es(clase, 2f);
        float esVuelo = Es(clase, 3f);
        float esPluma = esVuelo + Es(clase, 4f);
        float esCuerno = Es(clase, 6f);
        float esCasco = Es(clase, 7f);
        vec3 metros = P / Metro;
        vec3 n = normalize(pixel.Normal);
        vec3 leida = Tres(pixel.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 hebra = normalize(leida);

        float crece = smoothstep(lejos, lejos + 0.16f, Ajustes.Crecer * 1.18f);
        float mechon = Manchas(new vec3(uv.X * 11f, otro * 57f, uv.Y * 1.5f));
        float lado = abs(uv.X - 0.5f) * 2f;
        float punta = max(smoothstep(0.55f, 1.05f, lado), smoothstep(0.55f, 1.05f, uv.Y));
        float corte = smoothstep(0.7f, 1.1f, lado) * step(0.4f, uv.Y) * Manchas(new vec3(uv.Y * 12f, otro * 91f, 1f));
        if ((esPelo > 0.5f && mechon < punta - 0.02f) || (esCuerno > 0.5f && crece < 0.05f) || (esVuelo > 0.5f && corte > 0.55f))
        {
            discard();
        }

        float cara = mix(-1f, 1f, step(0f, dot(n, ojo)));
        n = mix(n, n * cara, max(esPelo, esPluma));

        // 8. El pelaje de los dos animales. El ciervo usa el mismo método con otro color.
        float pinta = Hebras(metros, hebra);
        vec3 manto = Tres(Ajustes.ColorPelaje);
        vec3 pardo = new vec3(0.3f, 0.145f, 0.06f);
        vec3 pelaje = (manto * esCaballo + pardo * esCiervo) * (0.72f + 0.5f * pinta);
        float oscuro = Saturar(uv.X * 2f - 1f) * (esCaballo + esCiervo);
        float claro = Saturar(1f - uv.X * 2f) * (esCaballo + esCiervo);
        pelaje = mix(pelaje, new vec3(0.05f, 0.04f, 0.035f) * (0.7f + 0.6f * pinta), oscuro);
        pelaje = mix(pelaje, new vec3(0.62f, 0.54f, 0.42f) * (0.75f + 0.45f * pinta), claro);
        vec3 crin = mix(manto * 0.75f + new vec3(0.1f, 0.09f, 0.08f), new vec3(0.62f, 0.55f, 0.45f), step(0.75f, lejos)) * ((0.5f + 0.6f * uv.Y) * (0.7f + 0.6f * mechon));

        // 9. La pluma: raquis, barbas, un borde más oscuro y las puntas negras en el final del ala.
        float barbas = sin((uv.Y * 60f - lado * 11f) + otro * 6f) * 0.5f + 0.5f;
        float raquis = smoothstep(0.08f, 0.03f, lado) * smoothstep(1f, 0.7f, uv.Y);
        vec3 tono = Tres(Ajustes.ColorPluma) * (0.72f + 0.3f * otro);
        vec3 negra = tono * 0.025f;
        float remate = smoothstep(0.55f, 0.9f, lejos) * smoothstep(0.35f, 0.75f, uv.Y) * esVuelo;
        vec3 pluma = mix(tono, negra, remate) * (0.8f + 0.24f * barbas);
        pluma = pluma * (0.55f + 0.5f * uv.Y) + tono * (raquis * 0.35f);
        pluma = mix(pluma, tono * 0.6f, Es(clase, 5f));

        // 10. El cuerno y la cuerna. Anillos en el que crece toda la vida; surcos a lo largo en el que cae cada año.
        float esCarnero = esCuerno * step(0.5f, otro);
        float anillo = sin(lejos * 150f) * 0.5f + 0.5f;
        float fibra = Manchas(new vec3(metros.X * 120f, metros.Y * 22f, metros.Z * 120f));
        vec3 cuerno = Tres(Ajustes.ColorCuerno) * (0.6f + 0.75f * fibra);
        cuerno = cuerno * mix(1f, 0.35f + 0.8f * anillo, esCarnero * Ajustes.Anillos);
        cuerno = mix(cuerno, new vec3(0.5f, 0.42f, 0.31f), smoothstep(0.62f, 1f, lejos) * 0.8f);
        vec3 tierno = new vec3(0.34f, 0.17f, 0.1f);
        cuerno = mix(tierno, cuerno, smoothstep(0.35f, 1f, crece));

        // 11. El casco: fibras de arriba abajo, una línea por cada mes y el borde de abajo gastado.
        float caida = Manchas(new vec3(uv.Y * 90f, uv.X * 2f, 3f));
        float mes = smoothstep(0.75f, 1f, sin(uv.X * 44f + uv.Y * 3f));
        vec3 casco = new vec3(0.11f, 0.085f, 0.065f) * (0.6f + 0.8f * caida) * (1f - 0.35f * mes);
        casco = mix(casco, new vec3(0.3f, 0.26f, 0.2f) * (0.6f + 0.5f * caida), smoothstep(0.16f, 0.02f, uv.X));

        float tierra = Manchas(metros * 7f) * 0.6f + Manchas(metros * 29f) * 0.4f;
        vec3 suelo = mix(new vec3(0.1f, 0.15f, 0.04f), new vec3(0.2f, 0.17f, 0.08f), smoothstep(0.35f, 0.65f, tierra)) * (0.6f + 0.6f * tierra);
        suelo = mix(suelo, new vec3(0.24f, 0.24f, 0.23f) * (0.5f + 0.8f * tierra), smoothstep(0.4f, 0.6f, lejos));

        vec3 color = pelaje + crin * esPelo + pluma * (esPluma + Es(clase, 5f)) + cuerno * esCuerno + casco * esCasco + suelo * Es(clase, 8f);
        float signo = otro * 2f - 1f;
        vec3 mira = normalize(new vec3(signo * 0.6f, 0.05f, 0.5f));
        color = color + PintarOjo(n, mira, new vec3(0.1f, 0.05f, 0.025f), 0.45f) * Es(clase, 1f);

        // 12. La luz. Una pluma es tan fina que el sol la atraviesa: la cara de sombra también se enciende.
        float recta = dot(n, luz);
        float mirada = Saturar((recta + 0.18f) / 1.18f);
        float sombra = 0.15f + 0.85f * abierto;
        vec3 directa = new vec3(1.25f, 1.2f, 1.1f) * (mirada * sombra);
        vec3 ambiente = new vec3(0.27f, 0.31f, 0.38f) * ((0.6f + 0.4f * n.Y) * abierto);
        float detras = Saturar(-recta) * (1f - 0.75f * raquis) * Ajustes.Trasluz * esPluma;
        vec3 pasa = tono * new vec3(1.5f, 1.15f, 0.75f) * (detras * (1f - 0.95f * remate) * (0.4f + 0.6f * uv.Y));

        // 13. Brillos: el hilo del pelo, el pulido del cuerno y del casco, y los colores de la pluma.
        vec3 medio = normalize(luz + ojo);
        float cruce = dot(normalize(hebra + n * (0.3f * (pinta - 0.5f))), medio);
        float hilo = pow(sqrt(max(1f - cruce * cruce, 0f)), 30f) * mirada * ((esCaballo + esCiervo) * 0.35f + esPelo * 0.7f + esPluma * 0.25f);
        float dureza = 12f + 110f * Ajustes.Pulido;
        float espejo = pow(Saturar(dot(n, medio)), dureza) * (esCuerno + esCasco) * (0.1f + 0.9f * Ajustes.Pulido) + pow(Saturar(dot(n, medio)), 260f) * Es(clase, 1f) * 1.3f;
        float deLado = 1f - Saturar(dot(n, ojo));
        vec3 fina = Lamina(deLado * 0.9f + uv.Y * 0.35f + lejos * 0.3f);
        vec3 tornasol = fina * ((0.12f + 0.88f * hilo) * Ajustes.Reflejos * (0.3f + 0.7f * mirada) * esPluma * (0.35f + 0.65f * barbas));

        vec3 salida = color * (directa + ambiente) + pasa + (color * 1.5f + new vec3(0.02f, 0.02f, 0.02f)) * hilo + tornasol * 0.9f;
        salida = salida + new vec3(espejo, espejo, espejo) * sombra;
        salida = salida * 1.35f / (salida * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(salida, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**¿Qué hace la función Gira?** Separa el vector en dos partes. La que va a lo largo del eje no cambia. La otra da la vuelta con `cos` y `sin`, igual que un punto en un círculo.

**¿Por qué también se gira la normal?** La normal dice hacia dónde mira la pluma. Si solo mueves el punto, el ala baja, pero sigue con la luz de cuando estaba arriba.

![El ala arriba y el ala abajo](../../assets/blender/wings-beat.jpg)

### Míralo

1. Elige **Alas** y arrastra `wings.glb`.
2. Sube **Aletear** a `1`. ¿Qué llega antes, el hombro o la punta?
3. Baja **Aletear** a `0` y mueve **Levantar**. El ala baja hasta el costado.
4. Mira el ala por detrás. Mueve **Girar** hasta que el sol quede al otro lado y sube **Trasluz**.
5. Sube **Reflejos** a `1`. ¿A qué ave se parece ahora?
6. Ve al ciervo. Baja **Crecer** a `0` y súbelo despacio.
7. Acércate al cuerno de la piedra. Mueve **Anillos** y después **Pulido**.

![Aletear, trasluz, crecer y pulir](../../assets/blender/es/see-wings.mp4)

![Sin trasluz y con trasluz](../../assets/blender/wings-light.jpg)

![La misma cuerna, a mitad y terminada](../../assets/blender/wings-grow.jpg)

## Errores comunes

| Qué ves | Por qué | Cómo se arregla |
| --- | --- | --- |
| El ala parece una mano abierta | Las plumas no se tapan | Sepáralas menos de lo que miden de ancho |
| Se ve el brazo sin plumas | Falta una fila corta | Cópiala más corta y un poco por encima |
| El cuerno sale recto | **Shape** está en **Line** | Cámbialo a **Transform** |
| La cuerna termina en bolas | Las puntas son gruesas | `Ctrl + A` y `0.22` en el último punto |
| La pata resbala a la vista | El casco es vertical | Inclina la cara de arriba |
| El ala se mueve en bloque | Falta el retraso | Resta la distancia al tiempo |

## Retos

1. Haz un ala de murciélago: cuatro dedos largos y una piel entre ellos. ¿Qué haría **Trasluz** en ella?
2. Cambia un número del **Array** y consigue un cuerno de antílope.
3. Pon la cuerna del ciervo al caballo. ¿Qué tienes que cambiar en la frente?
4. Haz que el ala izquierda vaya retrasada respecto a la derecha.
5. Añade **Escarcha**: blanco en lo que mira hacia arriba, en cuernos y plumas.

## Archivos

- [wings-start.blend](/assets/blender/files/wings-start.blend): el brazo, la pluma, el abanico y la línea de la cuerna.
- [wings.blend](/assets/blender/files/wings.blend): el caballo con alas, el ciervo y el cuerno.
- [wings.glb](/assets/blender/files/wings.glb): para el visor.

## Explícalo tú

Elige un animal con alas, cuernos o cascos y responde a las tres preguntas del principio. Después explica qué número guardarías en cada vértice para que esa pieza crezca o se mueva.
