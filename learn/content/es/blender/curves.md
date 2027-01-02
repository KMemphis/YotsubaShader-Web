---
title: Curvas, cuerdas y adornos
summary: Dibuja un soporte de hierro con volutas y una cuerda trenzada, cuelga el farol y haz que el viento lo mueva.
order: 7
part: Fundamentos
---

**El problema:** quieres colgar el farol de la pared con un soporte de hierro curvado y una cuerda. Un cubo o un cilindro no sirven. Hacer una espiral moviendo vértices uno a uno es lento, y casi siempre queda con bultos.

Para las formas largas y dobladas hay otra herramienta: las **curvas**. Dibujas una línea, y Blender le da grosor.

![El farol colgado de su soporte](../../assets/blender/hanging-lantern.jpg)

## Cuándo usar una curva

Hazte una pregunta: **¿puedo dibujarlo con una línea y decir cuánto mide de grueso?** Si la respuesta es sí, usa una curva.

| Objeto | ¿Curva? | Por qué |
| --- | --- | --- |
| Tubo, cable, cuerda, raíz | Sí | Es una línea con grosor |
| Voluta de hierro, mango de una taza | Sí | Es una línea que se afina |
| Marco de un cuadro, moldura | Sí | Es una línea con un corte especial |
| Mesa, caja, piedra | No | No hay una línea que lo explique |

Una curva **Bézier** tiene pocos puntos. Cada punto lleva dos **handles** (tiradores), que dicen por dónde entra y por dónde sale la línea.

## El brazo

Abre `lantern-colors.blend` y guárdalo como `hanging-lantern.blend`.

1. Pulsa `1` numérico para mirar de frente. El farol queda abajo, y vas a dibujar encima.
2. Pulsa `Shift + A`, escribe `curve bezier` y pulsa `Enter`.
3. Pulsa `Tab` para editarla. Pulsa `X` y elige **Vertices** para borrar sus puntos.
4. Mantén `Ctrl` y haz **clic derecho** en cada sitio donde quieras un punto. Haz siete: cuatro para el brazo y tres para enrollar la punta.
5. Pulsa `A` para elegirlos todos, `V` y **Automatic**. Blender coloca los tiradores para que la línea sea suave.

![Los siete puntos del brazo](../../assets/blender/clips/c07-arm.mp4)

**¿Cuántos puntos pongo?** Los menos posibles. Pon uno donde la línea cambia de dirección, y ninguno donde ya va bien. Los bultos aparecen cuando hay demasiados.

Si quieres los mismos números, elige un punto, abre el panel con `N` y copia estos valores de X y Z:

| Punto | X | Z |
| --- | --- | --- |
| 1 | -0.35 | 0.60 |
| 2 | -0.18 | 0.635 |
| 3 | 0 | 0.62 |
| 4 | 0.075 | 0.655 |
| 5 | 0.06 | 0.715 |
| 6 | 0.005 | 0.705 |
| 7 | 0.012 | 0.67 |

## Dale grosor

1. En las propiedades, abre la pestaña de la curva: es la verde. Abre **Geometry** y, dentro, **Bevel**.
2. En **Depth** (grosor), escribe `0.011`. Es el radio, así que la barra mide 2.2 centímetros.
3. Marca **Fill Caps** para cerrar los extremos.
4. Entra con `Tab` y elige el último punto. Pulsa `Alt + S`, `0.35` y `Enter`. Cambia el grosor solo ahí.
5. Haz lo mismo con el penúltimo, con `0.6`, y con el anterior, con `0.8`.

![El grosor de la barra, y la punta que se afina](../../assets/blender/clips/c07-thick.mp4)

**¿Por qué afinar la punta?** Porque así trabaja un herrero: golpea el extremo del hierro hasta que es fino y luego lo enrolla. Cuando sabes cómo se fabrica una cosa, sabes qué forma tiene que tener.

## El adorno

El adorno es otra línea del mismo hierro. Dibújalo dentro de la misma curva y tendrá el mismo grosor sin repetir nada.

1. Con la curva elegida, pulsa `Tab` y después `Alt + A` para no tener nada elegido.
2. Haz ocho puntos con `Ctrl` y clic derecho. Empieza en la pared y termina en el centro de la espiral. Cada vuelta tiene que ser más pequeña que la anterior.
3. Pulsa `Ctrl + L` para elegir toda la línea nueva. Pulsa `V` y **Automatic**.
4. Pulsa `Alt + S`, `0.7` y `Enter`. El adorno es más fino que el brazo, porque no sujeta peso.
5. Elige solo la punta y repite con `0.5`.

![La voluta debajo del brazo](../../assets/blender/clips/c07-scroll.mp4)

## La placa y la anilla

1. Añade un `mesh cube` de `0.02`, `0.09` y `0.36`. En **Location**, escribe `-0.36`, `0` y `0.47`. Es la placa de la pared.
2. Añade un `curve circle`. En **Location**, escribe `0`, `0` y `0.372`. En **Rotation X**, escribe `90`.
3. Pulsa `Tab`, `S`, `0.028`, `Enter` y `Tab`. Así cambias el tamaño del círculo **dentro** del objeto.
4. En **Depth**, escribe `0.004`.

![La placa de la pared y la anilla del farol](../../assets/blender/clips/c07-plate.mp4)

**¿Por qué no escalar el objeto, como siempre?** Porque el grosor también se escalaría. En **Edit Mode** solo se mueven los puntos, y el grosor es el que escribes.

## Una cuerda de verdad

Un tubo redondo parece un cable. Una cuerda está hecha de varios hilos gruesos que dan vueltas. Mira un trozo cortado: su borde no es un círculo, tiene entrantes. Necesitas dos cosas: **ese corte** y **que gire**.

### El corte

1. Pulsa `7` numérico para mirar desde arriba. Añade otro `curve circle` y llévalo a `0.3` en X, lejos del farol.
2. Pulsa `Tab`, `S`, `0.007` y `Enter`. Acércate.
3. Pulsa `F3`, escribe `subdivide` y pulsa `Enter`. Ahora tiene ocho puntos.
4. Elige los cuatro nuevos: el primero con clic y los demás con `Shift` y clic. Pulsa `S`, `0.45` y `Enter`.
5. Pulsa `A`, `V` y **Automatic**. Sal con `Tab` y llámalo `Profile` con `F2`.
6. En **Shape**, baja **Resolution Preview** a `2`.

![El corte de la cuerda, con cuatro hilos](../../assets/blender/clips/c07-profile.mp4)

**¿Por qué bajar la resolución?** Este corte se va a repetir muchas veces a lo largo de la cuerda. Con 12 divisiones, la cuerda tiene unos 30 000 triángulos. Con 2 tiene unos 5000, y a esta distancia se ve igual.

### El camino

La cuerda sube desde la anilla, pasa por encima del brazo y baja hasta la pared por el otro lado.

1. Mira de frente y añade otra `curve bezier`. Borra sus puntos, como antes.
2. Haz cinco puntos: la anilla, un poco antes del brazo, encima del brazo, un poco después y la pared. Ponlos en **Automatic**.
3. Elige el segundo punto. Pulsa `G`, `Y`, `-0.02` y `Enter`. La cuerda pasa por delante del brazo.
4. Elige los dos últimos. Pulsa `G`, `Y`, `0.02` y `Enter`. Baja por detrás.
5. En **Bevel**, elige **Object** y, en **Object**, elige `Profile`. Marca **Fill Caps**.

![La cuerda pasa por encima del brazo](../../assets/blender/clips/c07-rope.mp4)

### El giro

Cada punto de una curva tiene un giro, llamado **Tilt**. Si dos puntos seguidos tienen giros distintos, el corte da vueltas entre ellos.

1. Entra con `Tab` y pulsa `A`.
2. Pulsa `Shift` y clic en el primer punto para quitarlo de la selección. Pulsa `Ctrl + T`, `1000` y `Enter`.
3. Quita el segundo punto y repite con `300`. Quita el tercero y repite con `300`.
4. Quita el cuarto y repite con `1800`. Solo gira el último.
5. Sal con `Tab`. En **Shape**, sube **Resolution Preview** a `40`.

![La cuerda se trenza](../../assets/blender/clips/c07-twist.mp4)

**¿De dónde salen esos números?** Del largo de cada tramo. El primero mide 20 centímetros y da casi tres vueltas: 1000 grados. El último mide 38 y necesita el doble, más o menos. Si los tramos largos giran más, los hilos se ven iguales en toda la cuerda.

Guarda el archivo: es tu versión con curvas, para hacer cambios.

## Con shaders: el viento mueve el farol

**¿Qué quiero ver?** El farol se balancea, la cuerda va con él y su luz se mueve sobre el hierro.

- **¿Qué se mueve?** El farol y la parte de la cuerda que cuelga. El soporte no.
- **¿Cómo se mueve?** Gira alrededor de un punto: el lugar donde la cuerda toca el brazo.
- **¿Qué tiene que saber cada vértice?** Si se balancea o no. Otra vez, un número: 1 o 0.

### Cada número responde a una pregunta

En el telescopio, cada parte tenía su color. Aquí la cuerda está en dos sitios: una parte se mueve y la otra no. Piensa en los tres números como en tres preguntas separadas:

| Pregunta | Número |
| --- | --- |
| ¿Es vidrio? | Rojo |
| ¿Es cuerda? | Verde |
| ¿Se balancea? | Azul |

| Parte | Rojo | Verde | Azul | Hex |
| --- | --- | --- | --- | --- |
| `Iron`: soporte y placa | 0 | 0 | 0 | `000000` |
| `Rope`: la cuerda inclinada | 0 | 1 | 0 | `00FF00` |
| `RopeSwing`: la cuerda que cuelga | 0 | 1 | 1 | `00FFFF` |
| `Metal`: el farol y la anilla | 0 | 0 | 1 | `0000FF` |
| `Glass`: el vidrio | 1 | 0 | 1 | `FF00FF` |

Con tres números de 0 o 1 tienes ocho combinaciones.

### Prepara las partes

Guarda una copia como `hanging-lantern-final.blend`.

1. Mira de frente. Pulsa `A`, `F3`, escribe `visual geometry` y pulsa `Enter`. Las curvas pasan a ser mallas.
2. Elige la cuerda y entra con `Tab`. Pulsa `Alt + A`, y `Alt + Z` para poder elegir también lo que está detrás.
3. Pulsa `B` y dibuja un rectángulo alrededor de la parte que cuelga. Pulsa `P` y elige **Selection**: ahora son dos objetos.
4. Llama `Rope` a la parte inclinada y `RopeSwing` a la que cuelga.
5. Une la placa y el soporte, y llámalos `Iron`. Une la anilla con `Metal`.

![Separar la cuerda y unir las partes](../../assets/blender/clips/c07-parts.mp4)

6. Borra `Profile`, que ya no hace falta.
7. Pinta cada parte con su color, como hiciste con el telescopio.

![Pintar lo que se balancea](../../assets/blender/clips/c07-paint.mp4)

Exporta como siempre con el nombre `hanging-lantern.glb`.

### ¿Dónde está el gancho?

El shader tiene que saber alrededor de qué punto gira. En Blender, la cuerda toca el brazo a 0.635 metros de altura. Pero el visor centra el modelo y lo escala, así que hay que pasar ese número a sus medidas:

| Paso | Cuenta | Resultado |
| --- | --- | --- |
| Altura total del modelo | | 0.73 |
| Escala para que mida 2 | 2 / 0.73 | 2.74 |
| Altura desde el centro | 0.635 - 0.365 | 0.27 |
| Altura en el visor | 0.27 × 2.74 | 0.74 |

Con X se hace igual: el centro del modelo está en -0.13 y el gancho en -0.012. Sale 0.33.

Crea `FarolColgado.cs`:

```csharp title="FarolColgado.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesColgado
{
    public float Viento;     // ui: 0..1 default 0.5
    public float Encendido;  // ui: 0..1 default 1
    public float GanchoX;    // ui: -1..1 default 0.33
    public float GanchoY;    // ui: -1..1 default 0.74
    public vec4 Fuego;       // ui: color default 1,0.52,0.16
}

public class FarolColgado : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesColgado Ajustes;

    // Cuánto está girado el farol en este momento, en radianes.
    protected float Angulo()
    {
        float t = Datos.Time;
        return (sin(t * 2.1f) * 0.22f + sin(t * 1.3f) * 0.1f) * Ajustes.Viento;
    }

    // Gira una dirección alrededor del eje que mira hacia la cámara.
    protected static vec3 Girar(vec3 d, float a)
    {
        return new vec3(d.X * cos(a) - d.Y * sin(a), d.X * sin(a) + d.Y * cos(a), d.Z);
    }

    // Gira un punto alrededor del gancho.
    protected vec3 Balancear(vec3 p, float a)
    {
        vec3 gancho = new vec3(Ajustes.GanchoX, Ajustes.GanchoY, 0f);
        return gancho + Girar(p - gancho, a);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        // El azul dice si esta parte se balancea.
        float a = Angulo() * vertice.Color.Z;
        Vertice movido = vertice;
        movido.Position = Balancear(vertice.Position, a);
        movido.Normal = Girar(vertice.Normal, a);
        return Colocar(movido);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = HaciaLaCamara(pixel.Punto);
        float borde = pow(1f - max(dot(n, v), 0f), 3f);

        // 1. La llama está dentro del farol, así que se balancea con él.
        vec3 llama = Balancear(new vec3(Ajustes.GanchoX, -0.64f, 0f), Angulo());
        vec3 mundo = Tres(Datos.World * new vec4(llama, 1f));
        vec3 camino = mundo - pixel.Punto;
        float d2 = dot(camino, camino);
        float temblor = 1f + sin(Datos.Time * 9f) * 0.06f + sin(Datos.Time * 23f) * 0.04f;
        float cerca = Ajustes.Encendido * temblor / (1f + d2 * 2.2f);
        float luz = max(dot(n, camino / sqrt(d2)), 0f) * cerca;

        // 2. Cada material: su color, la luz de la noche y la luz del farol.
        float noche = 0.16f + max(dot(n, HaciaLaLuz()), 0f) * 0.6f;
        vec3 hierro = new vec3(0.26f, 0.27f, 0.31f);
        vec3 cuerda = new vec3(0.55f, 0.40f, 0.22f);
        vec3 material = mix(hierro, cuerda, pixel.Color.Y);
        vec3 color = material * (new vec3(0.55f, 0.7f, 1f) * noche + Tres(Ajustes.Fuego) * (luz * 8f));
        color += new vec3(0.25f, 0.4f, 0.8f) * (borde * 0.45f);

        // 3. El vidrio da luz, más cerca de la llama.
        float dentro = exp(-d2 * 7f) * temblor * Ajustes.Encendido;
        vec3 vidrio = new vec3(0.05f, 0.07f, 0.09f) + Tres(Ajustes.Fuego) * (dentro * 1.35f) + new vec3(0.25f, 0.2f, 0.1f) * (dentro * dentro);
        return new vec4(mix(color, vidrio, pixel.Color.X), 1f);
    }
}
```

Hay cuatro ideas que vas a usar muchas veces:

- **Lo que entra en el shader no se puede cambiar.** Por eso `Vertex` hace una copia, `movido`, y cambia la copia.
- **Lo que se mueve en Vertex también gira su normal.** Si no, la luz se queda quieta mientras el farol se mueve.
- **`Angulo` es un método, y lo usan las dos partes del shader.** Por eso la luz y el farol siempre van juntos.
- **La luz se hace débil con la distancia.** `1 / (1 + d2 * 2.2)` vale 1 al lado de la llama y baja al alejarse.

### Míralo

1. Elige **FarolColgado** y arrastra `hanging-lantern.glb`.
2. Mueve `Viento` de 0 a 1. El soporte no se mueve, y la cuerda sigue tocando el brazo.
3. Gira la vista para ver la voluta. La luz pasa sobre ella cuando el farol se acerca.
4. Baja `GanchoY` a 0. El farol gira alrededor de otro punto y la cuerda se separa. Vuelve a `0.74`.
5. Baja `Encendido` a 0. Solo queda la luz de la noche.

![El farol se balancea en el Shader Viewer](../../assets/blender/es/see-hanging.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| La curva tiene bultos | Hay demasiados puntos | Borra algunos y pon los demás en **Automatic** |
| El grosor sale distinto de lo que escribes | El objeto está escalado | Cambia el tamaño en **Edit Mode** |
| El `Ctrl` y clic derecho no añade puntos | Estás en **Object Mode** | Pulsa `Tab` |
| La cuerda se ve con esquinas | Pocas divisiones a lo largo | Sube **Resolution Preview** |
| La cuerda se estrecha y se cruza | El camino dobla demasiado cerca | Separa los puntos de la vuelta |
| El modelo tiene demasiados triángulos | El corte tiene muchas divisiones | Baja la resolución de `Profile` |

## Retos

1. Haz el mango de una taza con una curva de cuatro puntos.
2. Haz un marco de cuadro: un rectángulo de curva y un corte con la forma de una moldura.
3. Cambia la cuerda por una cadena. Pista: un eslabón, y un Array con **Shape** en **Curve**.
4. Haz que el farol se balancee también hacia la cámara. ¿Qué dos números de la posición tienes que girar?

## Archivos

- [hanging-lantern.blend](/assets/blender/files/hanging-lantern.blend): con las curvas, para cambiarlas.
- [hanging-lantern-final.blend](/assets/blender/files/hanging-lantern-final.blend): en mallas y pintado.
- [hanging-lantern.glb](/assets/blender/files/hanging-lantern.glb): el modelo exportado.

## Explícalo tú

Quieres un columpio con dos cuerdas y una tabla. Di qué harías con curvas, qué pintarías y alrededor de qué punto tiene que girar.
