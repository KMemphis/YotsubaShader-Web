---
title: Joyas, metal y vidrio
summary: Modela una gema tallada, una sortija, un frasco y un medallón. Aprende por qué brillan, y sigue la luz por dentro de la gema con un shader.
order: 24
part: Entornos
---

**El problema:** haces una gema azul, una sortija amarilla y un frasco gris. Les pones los colores correctos y parecen de plástico. ¿Por qué el oro no se ve de oro?

Porque el oro casi no tiene color propio. Ni la gema, ni el vidrio. Lo que ves en ellos es **lo que tienen alrededor**. Hoy haces las piezas y después un shader que les da algo que reflejar.

![Una sortija, un frasco y un medallón](../../assets/blender/jewels-tray.jpg)

## Qué hace la luz en cada material

| Material | Qué le pasa a la luz | Qué tienes que modelar |
| --- | --- | --- |
| Madera, piedra | Se reparte en todas direcciones | La forma general |
| Metal | Rebota como en un espejo | Los bordes y las curvas |
| Vidrio | Pasa, y se dobla | El contorno y el grosor de la boca |
| Gema | Entra, rebota dentro y sale | Las caras planas y sus ángulos |

Esta tabla te dice dónde poner el trabajo. En una piedra, el detalle está en la superficie. En un metal, está en los **bordes**.

**¿Y cuánto detalle?** Un anillo mide 2 centímetros. En el juego, solo se ve de cerca cuando alguien lo mira a propósito. Haz bien la silueta y los bordes, y olvida lo demás.

## Trabaja en centímetros

Blender está preparado para objetos de metros. Con algo de 2 centímetros pasan dos cosas: los números son incómodos, y al acercarte la vista **corta el objeto**.

1. En la pestaña **Scene**, abre **Units** y cambia **Length** a **Centimeters**.
2. Pulsa `N` y elige la pestaña **View**. Pon **Clip Start** en `0.01`.

![La vista corta la sortija hasta que cambias Clip Start](../../assets/blender/clips/c24-units.mp4)

**¿Qué es Clip Start?** La distancia desde la que la vista empieza a dibujar. Estaba en 1 centímetro. Lo que se acercaba más, desaparecía.

**¿Por qué no hacerlo grande y reducirlo al final?** Puedes. Pero entonces los biseles y los grosores pierden el sentido: 0.04 ya no es nada que puedas medir en una joya de verdad.

## La gema

Una gema tallada tiene tres partes. Arriba, la **corona**, con una cara plana llamada tabla. En medio, el borde. Abajo, el **pabellón**, que acaba en punta.

1. Añade un `mesh cylinder`. En su panel, pon **Vertices** `8`, **Radius** `0.8` y **Depth** `0.06`. Llámalo `Gem`.
2. Entra con `Tab` y pulsa `3`. Elige la cara de arriba. Pulsa `E`, `0.214`, `Enter` y `S`, `0.57`, `Enter`.
3. Mira desde abajo y elige la otra cara. Pulsa `E`, `0.643` y `Enter`. Después `M` y **At Center**.
4. Sal con `Tab` y pulsa `R`, `Z`, `22.5` y `Enter`.

![Un cilindro de ocho lados se convierte en gema](../../assets/blender/clips/c24-gem.mp4)

**¿De dónde salen 0.214 y 0.643?** De dos ángulos. Con esas alturas, la corona baja 34 grados y el pabellón 41. Los talladores llegaron a ellos probando durante siglos: con esos ángulos, la luz que entra por arriba vuelve a salir por arriba. Con un pabellón más plano, se escapa por debajo y la piedra se apaga.

**¿Por qué no suavizas las caras?** Porque cada cara es un espejo plano. Si suavizas, la gema se convierte en una gota.

## La sortija

1. Añade un `mesh cylinder` con **Vertices** `6`, **Radius** `0.065`, **Depth** `0.92`. En **Location** pon `0.54`, `0`, `-0.37`, y en **Rotation** `0`, `40`, `0`. Llámalo `Claw`.
2. Aplica todo con `Ctrl + A`. Entra con `Tab` y elige la cara de arriba. Pulsa `E`, `Z`, `0.12`, y después `E`, `X`, `-0.13`, y `S`, `0.5`. Sal con `Tab`.
3. Añade un **Array** con **Shape** en **Circle** y **Count** en `8`. Pulsa `R`, `Z`, `22.5` y `Enter`.
4. Añade un `mesh torus`. Pon **Major Radius** `0.97` y **Minor Radius** `0.1`. En **Location**, `0`, `0`, `-1.74`, y en **Rotation**, `90`, `0`, `0`. Llámalo `Band`.
5. Pulsa `S`, `Y`, `2` y `Enter`. Después aplica `shade smooth`.

![Ocho garras y un aro](../../assets/blender/clips/c24-ring.mp4)

**¿Por qué una garra en cada esquina?** La gema se sujeta de verdad ahí: cada garra pasa por encima del borde y la aprieta. Aunque nadie lo piense, una gema que flota se nota.

**¿Por qué el aro es más ancho que grueso?** Un aro de alambre parece un juguete. En la sortija final, además, la parte de arriba es el doble de ancha que la de abajo, para recibir la gema.

## El borde que brilla

Ningún objeto real tiene una esquina perfecta. En la madera casi no importa. En el metal lo cambia todo.

1. Haz dos placas iguales de `1.8`, `2.2`, `0.3`.
2. A una, añádele un **Bevel** con **Amount** `0.04` y **Segments** `3`.
3. Gira la vista y mira los bordes.

![La misma placa, sin bisel y con bisel](../../assets/blender/clips/c24-edge.mp4)

**¿Por qué brilla el borde?** Una cara plana mira a un solo sitio: refleja un punto de la habitación. Un borde redondo mira a muchos a la vez. Siempre hay alguno que apunta a una luz, y ahí aparece una línea clara.

Por eso el medallón tiene un borde grueso, una estrella en relieve y 24 bolitas. No son adornos: son sitios donde atrapar luz.

## El frasco

1. Añade un `mesh uv sphere` con **Radius** `1.45`. Llámalo `Flask`.
2. Entra con `Tab`, pulsa `1` y elige el punto de arriba. Pulsa `Ctrl` y el `+` del teclado numérico. Pulsa `X` y elige **Faces**.
3. Pulsa `2`. Con `Alt`, haz clic en el borde del agujero.
4. Pulsa `E`, `Z`, `0.7`. Es el cuello.
5. Haz la boca: `E`, `Z`, `0.01` y `S`, `1.45`. Después `E`, `Z`, `0.16`. Después `E`, `Z`, `0.01` y `S`, `0.6`. Después `E`, `Z`, `-0.35`.
6. Sal con `Tab` y aplica `shade auto smooth`.

![Una bola, un cuello y una boca](../../assets/blender/clips/c24-flask.mp4)

**¿Por qué el último paso baja hacia dentro?** Para que se vea el grosor. El vidrio de la bola no necesita pared por dentro: nadie distingue dos capas transparentes. En la boca sí, porque el borde se ve de lado.

**¿No hay teclado numérico en tu portátil?** Abre el menú **Select**, **More/Less** y **More**.

## Con shaders: seguir la luz

Un juego no puede calcular todos los rayos de una habitación. Pero aquí solo importan tres objetos pequeños. Para cada píxel, puedes seguir **un** rayo.

**¿Qué reflejan?** En el visor no hay habitación. Invéntala: un método que recibe una dirección y devuelve un color. Arriba un techo, alrededor cinco ventanas, y una lámpara. Se llama `Sala`. El oro, el vidrio y la gema le preguntan lo mismo: «si miro hacia allí, ¿qué veo?».

**¿Por qué una gema brilla más que un cristal?** La luz se dobla al entrar. Cuánto se dobla es el **índice**: 1 en el aire, 1.5 en el vidrio, 2.4 en el diamante. Con un índice alto pasa algo más: si el rayo llega muy inclinado a una cara, no puede salir. Rebota dentro.

![La misma gema con índice 1, 1.5 y 2.4](../../assets/blender/jewels-index.jpg)

**¿Cómo sabe el shader dónde están las caras?** No ve la malla. Pero tú conoces los ángulos: 8 caras a 34 grados, 8 a 41 y una plana arriba. Con eso calcula 17 planos y busca cuál toca antes el rayo. Por eso tenías que girar la gema 22.5 grados: las caras de Blender y las del shader tienen que coincidir.

Prepara el modelo:

1. Pinta `Mask`: la gema de `FF0000`, el frasco de `FF00FF`, el oro de `FFFF00`, la tela de `0000FF`, la madera de `00FF00` y el corcho de `00FFFF`.
2. Usa el material `Mix` del capítulo 23, con **Ambient Occlusion** a `0.8` centímetros. Esta vez, pásalo por un **Map Range** que vaya de `0.4` a `1`, y **multiplica** `Mask` por él.
3. Haz el **Bake** en `Color` y exporta como `jewels.glb`.

**¿Por qué multiplicar?** Necesitas los tres canales para saber el material, y además los rincones. Al multiplicar, el color sigue siendo el mismo, pero más débil en los rincones. El shader lee dos cosas de un solo dato: **cuál** es y **cuánto** vale.

Crea `Joyas.cs`:

```csharp title="Joyas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesJoyas
{
    public float Giro;          // ui: 0..1 default 0.1
    public float Indice;        // ui: 1..2.6 default 2.2
    public float Fuego;         // ui: 0..1 default 0.5
    public float Densidad;      // ui: 0..2 default 1
    public float Nivel;         // ui: 0..1 default 0.6
    public float Resplandor;    // ui: 0..1 default 0.5
    public vec4 ColorGema;      // ui: color default 0.1,0.45,0.95
    public vec4 ColorPolvo;     // ui: color default 0.3,0.9,0.75
}

public class Joyas : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesJoyas Ajustes;

    // Un centímetro en el visor: 2 / 9.9.
    protected const float Centimetro = 0.20202f;

    // La gema: del centro a cada lado, media altura del borde y altura de la tabla.
    protected const float Lado = 0.7391f;
    protected const float Borde = 0.03f;
    protected const float Tabla = 0.2444f;

    // El frasco: el radio de la bola.
    protected const float Radio = 1.45f;

    protected static float Azar(vec3 p)
    {
        return fract(sin(dot(p, new vec3(127.1f, 311.7f, 74.7f))) * 43758.5453f);
    }

    // Manchas suaves en el espacio.
    protected static float Manchas(vec3 p)
    {
        vec3 i = floor(p);
        vec3 f = fract(p);
        float x = f.X * f.X * (3f - 2f * f.X);
        float y = f.Y * f.Y * (3f - 2f * f.Y);
        float z = f.Z * f.Z * (3f - 2f * f.Z);
        float a = mix(Azar(i), Azar(i + new vec3(1f, 0f, 0f)), x);
        float b = mix(Azar(i + new vec3(0f, 1f, 0f)), Azar(i + new vec3(1f, 1f, 0f)), x);
        float c = mix(Azar(i + new vec3(0f, 0f, 1f)), Azar(i + new vec3(1f, 0f, 1f)), x);
        float d = mix(Azar(i + new vec3(0f, 1f, 1f)), Azar(i + new vec3(1f, 1f, 1f)), x);
        return mix(mix(a, b, y), mix(c, d, y), z);
    }

    // Una dirección del visor en los ejes de Blender.
    protected static vec3 Ejes(vec3 v)
    {
        return new vec3(v.X, -v.Z, v.Y);
    }

    // La habitación que se refleja: un techo suave, cinco ventanas altas y una lámpara.
    protected vec3 Sala(vec3 d)
    {
        float vuelta = atan(d.Y, d.X) / 6.2832f + Ajustes.Giro;
        float ventana = smoothstep(0.3f, 0.36f, abs(fract(vuelta * 5f) - 0.5f));
        float altura = smoothstep(0.08f, 0.16f, d.Z) * (1f - smoothstep(0.62f, 0.72f, d.Z));
        vec3 techo = mix(new vec3(0.1f, 0.06f, 0.06f), new vec3(0.28f, 0.33f, 0.42f), smoothstep(-0.1f, 0.5f, d.Z));
        vec3 suelo = new vec3(0.09f, 0.03f, 0.035f);
        vec3 sala = mix(suelo, techo, smoothstep(-0.25f, 0.05f, d.Z));
        float lampara = pow(max(dot(d, Ejes(HaciaLaLuz())), 0f), 90f);
        return sala + new vec3(1.5f, 1.45f, 1.35f) * (ventana * altura) + new vec3(7f, 5.6f, 3.8f) * lampara;
    }

    // Sigue un rayo dentro de la gema. Cada vez que toca una cara, una parte sale y otra rebota.
    protected vec3 DentroDeLaGema(vec3 donde, vec3 hacia, float indice, vec3 tinte)
    {
        vec3 p = donde;
        vec3 d = hacia;
        vec3 suma = new vec3(0f, 0f, 0f);
        float queda = 1f;
        float largo = 0f;
        for (int i = 0; i < 5; i++)
        {
            float cerca = 9f;
            vec3 cara = new vec3(0f, 0f, 1f);
            if (d.Z > 0.001f)
            {
                cerca = max((Tabla - p.Z) / d.Z, 0f);
            }
            for (int k = 0; k < 8; k++)
            {
                float angulo = k * 0.785398f;
                vec3 corona = new vec3(cos(angulo) * 0.5592f, sin(angulo) * 0.5592f, 0.829f);
                vec3 fondo = new vec3(cos(angulo) * 0.6561f, sin(angulo) * 0.6561f, -0.7547f);
                float haciaCorona = dot(d, corona);
                float haciaFondo = dot(d, fondo);
                float hastaCorona = (Lado * 0.5592f + Borde * 0.829f - dot(p, corona)) / max(haciaCorona, 0.0001f);
                float hastaFondo = (Lado * 0.6561f + Borde * 0.7547f - dot(p, fondo)) / max(haciaFondo, 0.0001f);
                if (haciaCorona > 0.001f && hastaCorona > 0.0005f && hastaCorona < cerca)
                {
                    cerca = hastaCorona;
                    cara = corona;
                }
                if (haciaFondo > 0.001f && hastaFondo > 0.0005f && hastaFondo < cerca)
                {
                    cerca = hastaFondo;
                    cara = fondo;
                }
            }
            p = p + d * cerca;
            largo = largo + cerca;
            vec3 fuera = refract(d, -cara, indice);
            float rebota = 1f;
            if (dot(fuera, fuera) > 0.5f)
            {
                rebota = 0.1f + 0.9f * pow(1f - Saturar(dot(fuera, cara)), 5f);
            }
            vec3 filtro = exp((tinte - new vec3(1f, 1f, 1f)) * (largo * Ajustes.Densidad));
            suma = suma + Sala(fuera) * filtro * (queda * (1f - rebota));
            queda = queda * rebota;
            d = reflect(d, cara);
        }
        return suma;
    }

    // Lo que se ve a través del frasco: polvo brillante en el líquido y la sala, torcida.
    protected vec3 DentroDelFrasco(vec3 donde, vec3 hacia)
    {
        vec3 polvo = Tres(Ajustes.ColorPolvo);
        float cruce = max(-2f * dot(donde, hacia), 0f);
        float nivel = (Ajustes.Nivel * 2f - 1f) * Radio * 0.95f;
        float paso = cruce / 9f;
        float humo = 0f;
        float chispas = 0f;
        float dentro = 0f;
        for (int i = 0; i < 9; i++)
        {
            vec3 q = donde + hacia * (paso * (i + 0.5f));
            float bajo = smoothstep(0.03f, -0.03f, q.Z - nivel - 0.02f * sin(q.X * 6f + Datos.Time * 1.5f));
            float giro = Datos.Time * 0.25f + q.Z * 0.9f;
            vec3 r = new vec3(q.X * cos(giro) - q.Y * sin(giro), q.X * sin(giro) + q.Y * cos(giro), q.Z - Datos.Time * 0.1f);
            float nube = Manchas(r * 2.2f) * 0.65f + Manchas(r * 5.1f) * 0.35f;
            humo = humo + smoothstep(0.42f, 0.8f, nube) * bajo * paso;
            vec3 casilla = floor(r * 7f);
            vec3 resto = fract(r * 7f) - new vec3(0.5f, 0.5f, 0.5f);
            float punto = smoothstep(0.3f, 0.05f, length(resto)) * step(0.9f, Azar(casilla));
            chispas = chispas + punto * bajo * (0.6f + 0.4f * sin(Datos.Time * 3f + Azar(casilla) * 40f));
            dentro = dentro + bajo * paso;
        }
        vec3 salida = refract(hacia, -normalize(donde + hacia * cruce), 1.33f);
        vec3 atras = Sala(salida) * exp((polvo - new vec3(1f, 1f, 1f)) * (dentro * 0.9f));
        vec3 luz = polvo * (humo * 1.5f) + (polvo * 0.5f + new vec3(0.5f, 0.5f, 0.5f)) * (chispas * 2.2f);
        return atras + luz * (Ajustes.Resplandor * 2f);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        return Colocar(vertice);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // 1. El color dice qué es. Lo fuerte que es dice cuánto aire tiene.
        vec3 P = pixel.Punto;
        vec3 q = Ejes(P) / Centimetro + new vec3(0f, 0f, 2.635f);
        vec3 pintado = new vec3(pixel.Color.X, pixel.Color.Y, pixel.Color.Z);
        float fuerte = max(pintado.X, max(pintado.Y, pintado.Z));
        float aire = Saturar((fuerte - 0.4f) / 0.6f);
        float rojo = step(fuerte * 0.5f, pintado.X);
        float verde = step(fuerte * 0.5f, pintado.Y);
        float azul = step(fuerte * 0.5f, pintado.Z);

        // 2. Direcciones en los ejes de Blender.
        vec3 n = normalize(Ejes(pixel.Normal));
        vec3 ojo = Ejes(HaciaLaCamara(P));
        vec3 luz = Ejes(HaciaLaLuz());
        float deFrente = Saturar(dot(n, ojo));
        float borde = pow(1f - deFrente, 5f);
        float directa = max(dot(n, luz), 0f);
        vec3 polvo = Tres(Ajustes.ColorPolvo);
        vec3 hastaFrasco = new vec3(1.55f, 0.95f, 2.2f) - q;
        float cercania = max(dot(n, normalize(hastaFrasco)), 0f) / (0.6f + dot(hastaFrasco, hastaFrasco) * 0.45f);
        vec3 deFrasco = polvo * (cercania * Ajustes.Resplandor * 2f);
        vec3 salida = new vec3(0f, 0f, 0f);

        if (rojo > 0.5f && verde < 0.5f && azul < 0.5f)
        {
            // 3. La gema. Tres rayos, uno por color, que se doblan un poco distinto.
            vec3 enGema = q - new vec3(-2.35f, -0.55f, 3.87f);
            vec3 tinte = Tres(Ajustes.ColorGema);
            float separa = Ajustes.Fuego * 0.07f;
            float indiceRojo = Ajustes.Indice - separa;
            float indiceAzul = Ajustes.Indice + separa;
            vec3 rayoRojo = DentroDeLaGema(enGema, refract(-ojo, n, 1f / indiceRojo), indiceRojo, tinte);
            vec3 rayoVerde = DentroDeLaGema(enGema, refract(-ojo, n, 1f / Ajustes.Indice), Ajustes.Indice, tinte);
            vec3 rayoAzul = DentroDeLaGema(enGema, refract(-ojo, n, 1f / indiceAzul), indiceAzul, tinte);
            float refleja = 0.12f + 0.88f * borde;
            salida = new vec3(rayoRojo.X, rayoVerde.Y, rayoAzul.Z) * (1f - refleja) + Sala(reflect(-ojo, n)) * refleja;
        }
        else if (rojo > 0.5f && azul > 0.5f)
        {
            // 4. El frasco. La bola se sigue por dentro. El cuello es solo vidrio fino.
            vec3 enBola = q - new vec3(1.55f, 0.95f, 2.57f);
            float cuello = smoothstep(1.34f, 1.42f, enBola.Z);
            vec3 enPiel = normalize(enBola) * Radio;
            vec3 detras = DentroDelFrasco(enPiel, refract(-ojo, normalize(enBola), 0.75f));
            vec3 fino = Sala(-ojo) * 0.8f + polvo * (0.15f * Ajustes.Resplandor);
            float refleja = 0.04f + 0.96f * borde;
            float canto = smoothstep(0.45f, 0.1f, deFrente);
            salida = mix(detras, fino, cuello) * (1f - 0.55f * canto) * (1f - refleja) + Sala(reflect(-ojo, n)) * refleja;
        }
        else if (rojo > 0.5f)
        {
            // 5. El oro. No tiene color propio: tiñe lo que refleja.
            float raya = (Manchas(q * 30f) - 0.5f) * 0.05f;
            vec3 m = normalize(n + new vec3(raya, -raya, raya));
            vec3 rebote = reflect(-ojo, m);
            vec3 nitido = Sala(rebote);
            vec3 difuso = Sala(normalize(rebote + n * 0.35f)) * 0.5f + Sala(normalize(rebote - n * 0.2f)) * 0.3f;
            vec3 oro = mix(new vec3(1f, 0.68f, 0.28f), new vec3(1f, 0.95f, 0.8f), borde);
            vec3 hondo = new vec3(0.22f, 0.09f, 0.02f);
            salida = mix(hondo, oro, aire) * (nitido * 0.6f + difuso * 0.55f + new vec3(0.1f, 0.08f, 0.06f)) * (0.35f + 0.65f * aire) + oro * deFrasco;
        }
        else if (verde < 0.5f)
        {
            // 6. El terciopelo. Brilla en los bordes, al revés que casi todo.
            float pelo = Manchas(q * 24f) * 0.5f + Manchas(q * 60f) * 0.5f;
            vec3 tela = new vec3(0.3f, 0.012f, 0.05f) * (0.6f + 0.7f * pelo);
            float pelusa = pow(1f - deFrente, 2.5f);
            salida = (tela * (directa * 0.9f + 0.25f) + new vec3(0.75f, 0.12f, 0.22f) * (pelusa * (0.25f + 0.6f * directa))) * (aire * aire) + (tela * 2f + new vec3(0.06f, 0.06f, 0.06f)) * deFrasco * aire;
        }
        else
        {
            // 7. La madera barnizada y el corcho.
            float veta = Manchas(new vec3(q.X * 0.9f, q.Y * 7f, q.Z * 9f)) * 0.6f + Manchas(new vec3(q.X * 2f, q.Y * 22f, q.Z * 30f)) * 0.4f;
            vec3 madera = mix(new vec3(0.07f, 0.025f, 0.012f), new vec3(0.24f, 0.1f, 0.04f), veta);
            vec3 corcho = new vec3(0.5f, 0.32f, 0.17f) * (0.45f + 0.8f * Manchas(q * 11f));
            vec3 mate = mix(madera, corcho, azul);
            float barniz = (0.04f + 0.6f * borde) * (1f - azul);
            salida = mate * (directa * 1.1f + 0.35f) * aire + Sala(reflect(-ojo, n)) * (barniz * aire) + mate * deFrasco;
        }

        // 8. Los tonos muy claros se juntan en lugar de cortarse.
        salida = salida / (new vec3(1f, 1f, 1f) + salida * 0.35f);
        return new vec4(pow(salida, new vec3(0.55f, 0.55f, 0.55f)), 1f);
    }
}
```

Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| `Sala` | La habitación inventada. `Giro` la hace girar |
| `DentroDeLaGema` | Cinco veces: busca la cara más cercana, deja salir una parte y rebota |
| `DentroDelFrasco` | Da nueve pasos por dentro de la bola y suma el polvo que encuentra |
| 1 | Separa el material y los rincones |
| 3 | Sigue tres rayos: el rojo, el verde y el azul se doblan un poco distinto |
| 5 | El oro multiplica lo que refleja. En los rincones se vuelve rojizo |
| 6 | El terciopelo brilla por los bordes, porque tiene pelos |

**¿Por qué tres rayos?** Cada color se dobla distinto. Esa diferencia separa la luz blanca en colores, y se llama fuego. Es lo que hace que un diamante suelte destellos rojos y azules.

**¿Por qué todo refleja más en los bordes?** Mira una ventana de frente: ves lo de fuera. Mírala casi de lado: es un espejo. Le pasa a todos los materiales, y se llama efecto Fresnel. En el código es `borde`.

**¿Qué hace el filtro?** Cuanto más camino recorre la luz dentro de la piedra, más color pierde. Por eso una gema grande es más oscura que una pequeña del mismo material.

### Míralo

1. Elige **Joyas** y arrastra `jewels.glb`.
2. Acércate a la gema y gira. Las caras de dentro cambian todas a la vez.
3. Mueve `Indice` de 1 a 2.6. Busca el momento en que deja de parecer vidrio.
4. Mueve `Fuego`.
5. Mueve `Giro`. Gira la habitación, y el oro lo cuenta.
6. Cambia `ColorPolvo` a naranja y mueve `Nivel`. Mira la tela junto al frasco.

![La gema, el frasco y el oro](../../assets/blender/es/see-jewels.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| Al acercarte, el objeto se abre | **Clip Start** es demasiado grande | Ponlo en `0.01` centímetros |
| La gema parece una gota | Le aplicaste `shade smooth` | Usa `shade flat` en la gema |
| El oro parece plástico amarillo | No tiene nada que reflejar | Dale una sala con zonas claras y oscuras |
| El metal se ve plano | Le faltan biseles | **Bevel** de 0.04 con 3 segmentos |
| Las caras de dentro no encajan con las de fuera | La gema no está girada 22.5 grados | Gírala y aplica la rotación |
| La punta se va al centro de la escena | Elegiste **At Cursor** en `M` | Elige **At Center** |

## Retos

1. Haz una esmeralda: una gema rectangular, con la tabla grande. ¿Qué planos tendrías que cambiar en el shader?
2. Cambia el oro por plata. Solo hay que tocar un color.
3. Haz que el frasco brille más cuando `Nivel` sea alto.
4. Cambia `Sala` por un atardecer: el horizonte naranja y el cielo morado. Mira qué le pasa a todo lo demás.

## Archivos

- [jewels.blend](/assets/blender/files/jewels.blend): la bandeja con todas las piezas.
- [jewels.glb](/assets/blender/files/jewels.glb): para el visor.

## Explícalo tú

Un amigo ha pintado una corona de amarillo intenso y dice que necesita un amarillo mejor. Explícale qué le falta en realidad.
