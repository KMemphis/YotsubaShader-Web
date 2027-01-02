---
title: Materiales PBR
summary: Entiende el color, el metal y la rugosidad, da material a una escribanía y usa los mismos números en un shader.
order: 10
part: Fundamentos
---

**El problema:** el latón, la cera, el vidrio y el mármol pueden tener la misma forma. ¿Qué hace que los distingas al momento? Si solo cambias el color, todo parece de plástico.

La respuesta está en cómo cada uno devuelve la luz. En este capítulo aprendes a describirlo con pocos números, y esos números te sirven en Blender, en un motor y en tus shaders.

![La misma escribanía con materiales lisos y con materiales mates](../../assets/blender/writing-set-shader.jpg)

## Qué es un material PBR

PBR significa **Physically Based Rendering** (dibujar según la física). La idea es que escribes cómo **es** el material, no cómo se ve en una escena concreta. Así funciona con cualquier luz: de día, de noche o junto a una vela.

Los tres valores que vas a usar siempre son estos:

| Valor | Pregunta que responde | Cuánto |
| --- | --- | --- |
| **Base Color** (color base) | ¿De qué color es, sin sombras ni brillos? | Un color |
| **Metallic** (metal) | ¿Es metal? | 0 no, 1 sí |
| **Roughness** (rugosidad) | ¿Es liso o áspero? | 0 espejo, 1 mate |

Prueba primero con una esfera. Añade un `mesh uv sphere` en un archivo vacío y aplica `shade smooth`.

1. Arriba a la derecha hay cuatro bolas. Pulsa la tercera, **Material Preview** (vista previa de material). Blender usa una luz de estudio y ya ves los materiales.
2. En el panel de la derecha, abre la pestaña **Material**, la bola roja. Pulsa **New**.
3. En **Base Color**, pulsa el color y escribe `D9A441` en **Hex**.
4. Arrastra **Metallic** de 0 a 1. Mira qué pasa con el color.
5. Con **Metallic** en 1, baja **Roughness** a 0 y súbelo a 1.

![Metal y rugosidad en una esfera](../../assets/blender/clips/c10-knobs.mp4)

**¿Qué cambia con el metal?** Un metal no tiene color propio en su parte mate: solo refleja. Y su reflejo toma el color base. En lo que no es metal, el reflejo es blanco y débil, y el color se ve en la parte mate.

**¿Qué cambia con la rugosidad?** Una superficie lisa devuelve la luz en una sola dirección, y ves un reflejo claro. Una áspera la reparte en muchas direcciones, y el reflejo se hace grande, débil y borroso.

**¿Puedo poner el metal en 0.5?** Casi nunca. Una cosa es metal o no lo es. Los valores intermedios solo sirven en el borde entre dos materiales, por ejemplo donde el óxido cubre el hierro.

## Cómo elijo los números

No los adivines. Mira el objeto real y contesta en este orden:

1. ¿Es metal? Eso te da **Metallic**.
2. ¿Veo reflejadas las cosas que tiene cerca? Si las veo claras, la rugosidad está entre 0 y 0.2. Si solo veo una mancha de luz, entre 0.3 y 0.6. Si no veo brillo, más de 0.7.
3. ¿De qué color es a la sombra? Ese es el color base. No copies el color del brillo.

| Material | Color | Metal | Rugosidad |
| --- | --- | --- | --- |
| Mármol pulido | `3E5A50` | 0 | 0.12 |
| Latón | `E6C372` | 1 | 0.2 |
| Hierro viejo | `4A4744` | 1 | 0.6 |
| Madera con barniz | `5A2E18` | 0 | 0.4 |
| Cera | `F0E3C4` | 0 | 0.5 |
| Papel | `E8DFC8` | 0 | 0.9 |
| Carbón | `0C0A09` | 0 | 0.9 |

Nada es negro del todo ni blanco del todo. El carbón refleja algo de luz, y la nieve no la refleja toda. Si usas `000000` o `FFFFFF` en algo que no es vidrio, la luz deja de notarse.

## La escribanía

Una **escribanía** es la base con tintero, vela y pluma que había en los escritorios antiguos. La vas a poner en el estudio del observatorio. Tiene siete materiales distintos, así que es perfecta para practicar.

Descarga `writing-set-start.blend`. Las piezas ya están hechas, porque aquí lo importante es el material. Si quieres hacerlas tú, ya sabes todo lo que hace falta: cubos con **Bevel** y cilindros a los que cambias el radio por zonas.

| Pieza | Medidas |
| --- | --- |
| `Base` | 0.3 × 0.16 × 0.02 |
| `Bottle` y su tinta, `Ink` | 0.075 × 0.075 × 0.06 |
| `Holder`, el candelero | 0.096 de ancho y 0.031 de alto |
| `Candle` | 0.028 de ancho y 0.111 de alto |
| `Pen` y `Nib` | 0.19 de largo entre las dos |

## El mármol y el latón

1. Pulsa **Material Preview**. Elige la base y abre la pestaña **Material**. Pulsa **New** y escribe `Marble` en el nombre.
2. Pon `3E5A50` en **Base Color** y `0.12` en **Roughness**.
3. Elige el candelero. Crea un material `Brass` con el color `E6C372`, **Metallic** en `1` y **Roughness** en `0.2`.
4. Elige la tapa del tintero. Con `Shift`, elige también la punta de la pluma y, la última, el candelero.
5. Pulsa `Ctrl + L` y elige **Link Materials** (enlazar materiales).

![El mármol, el latón y el mismo material en tres piezas](../../assets/blender/clips/c10-metal.mp4)

**¿Por qué enlazar y no copiar?** Las tres piezas usan ahora el mismo material. Si mañana cambias la rugosidad, cambia en las tres. Y un juego dibuja más rápido un material que tres iguales.

**¿Por qué le pones nombre?** En una escena con cien materiales, `Material.037` no te dice nada.

## El vidrio y la tinta

El vidrio no es de un color: deja pasar la luz. Eso se llama **transmisión**.

1. Elige la botella. Crea el material `Glass` con el color `FFFFFF` y **Roughness** en `0.02`.
2. Más abajo, abre **Transmission** y pon **Weight** en `1`.
3. Pulsa `H` para esconder la botella. Elige la tinta y crea `Ink` con el color `0A1230` y **Roughness** en `0.05`.
4. Pon el ratón sobre la vista 3D y pulsa `Alt + H`. La botella vuelve.

![El vidrio y la tinta que tiene dentro](../../assets/blender/clips/c10-glass.mp4)

Ahora hay algo raro: ves el vidrio, pero no ves la tinta. Blender usa un cálculo rápido que mira la luz del estudio y se olvida de lo que hay dentro. Para que lo tenga en cuenta hay que activar dos opciones:

1. En la pestaña **Render**, la cámara, marca **Raytracing** (trazado de rayos).
2. Elige la botella y vuelve a la pestaña **Material**. Baja hasta **Settings** y marca **Raytraced Transmission**.

![Dos opciones para ver a través del vidrio](../../assets/blender/clips/c10-ray.mp4)

**¿Por qué no viene activado?** Porque es más lento. Un juego tiene el mismo problema, y por eso casi todos hacen trucos con el vidrio. Más abajo haces uno.

**¿Qué es el IOR?** Dice cuánto se dobla la luz al entrar. El agua tiene 1.33 y el vidrio 1.5. Blender ya trae 1.5, que vale para casi todo.

## La cera y la llama

1. Elige la vela. Crea `Wax` con el color `F0E3C4`.
2. Abre **Subsurface** y pon **Weight** en `0.4`. La luz entra un poco en la cera, se reparte por dentro y sale por otro sitio. También pasa en la piel, la leche y las hojas.
3. Elige la llama y crea `Flame`. Abre **Emission**, pon el color `FF9A3C` y **Strength** en `2`. Ahora la llama da luz propia.

![La luz que entra en la cera y la que sale de la llama](../../assets/blender/clips/c10-wax.mp4)

Haz tú los dos que faltan con la tabla: `Wood` para la pluma y `Charcoal` para la mecha.

## Qué llega al juego

Cuando exportas, el archivo `.glb` guarda el color, el metal, la rugosidad y la emisión. Muchos motores los leen solos. El Shader Viewer no usa esos valores sueltos: enseña lo que diga **tu** shader.

Eso es bueno para aprender, porque vas a hacer tú el material. Pero ¿cómo sabe el shader qué parte es de latón y cuál de cera? De la misma forma que en el reloj, con el color de los vértices.

| Pieza | Rojo | Verde | Azul | Hex |
| --- | --- | --- | --- | --- |
| Mármol | 0 | 0 | 0 | `000000` |
| Latón | 0 | 1 | 0 | `00FF00` |
| Vidrio | 1 | 0 | 0 | `FF0000` |
| Cera | 0 | 1 | 1 | `00FFFF` |
| Llama | 1 | 1 | 1 | `FFFFFF` |
| Madera | 1 | 0 | 1 | `FF00FF` |
| Mecha | 0 | 0 | 1 | `0000FF` |

1. Guarda una copia como `writing-set-final.blend`.
2. Borra la tinta. La va a pintar el shader.
3. Convierte todo con `visual geometry`, une las tres piezas de latón y pinta cada pieza con su color.
4. Exporta como `writing-set.glb`.

![Borrar la tinta, unir y pintar](../../assets/blender/clips/c10-paint.mp4)

A partir del capítulo 11, el color y la rugosidad van a ir en imágenes, y entonces una pieza podrá tener muchos valores distintos.

## Con shaders: la luz de una vela

**¿Qué quiero ver?** Los mismos materiales que en Blender, una vela que ilumina lo que tiene cerca y un tintero que se puede vaciar.

- **¿Qué necesita cada material?** Color, metal y rugosidad. Los elijo con las máscaras.
- **¿Cómo cambia el brillo con la rugosidad?** Con poca, es pequeño y fuerte. Con mucha, es grande y débil. La luz total es la misma: solo se reparte.
- **¿Cómo ilumina la vela?** Igual que otra luz, pero sale de un punto. Cuanto más lejos está la superficie, menos luz recibe.
- **¿Cómo veo la tinta si el vidrio no es transparente?** Con un truco. En cada punto del vidrio miro la altura. Por debajo del nivel pinto tinta, y por encima pinto lo que habría detrás.

Los colores del shader son los de la tabla, pero escritos de otra forma. Al hacer cuentas con la luz hacen falta valores **lineales**. En el selector de color de Blender, pulsa **Linear** y **RGB**, y copia los tres números. El mármol `3E5A50` es `0.048`, `0.102` y `0.08`.

La base de la llama está en `-0.08`, `0.015` y `0.143`. El modelo mide 0.3, así que la escala del visor es 2 / 0.3, o sea 6.67. Resta el centro del modelo, multiplica y cambia los ejes, como en el farol: `-0.533`, `0.347` y `-0.1`.

Crea `Escribania.cs`:

```csharp title="Escribania.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesEscribania
{
    public float Vela;           // ui: 0..1 default 1
    public float Tinta;          // ui: 0..1 default 0.6
    public float LatonRugoso;    // ui: 0..1 default 0.2
    public float MarmolRugoso;   // ui: 0..1 default 0.12
    public vec4 ColorTinta;      // ui: color default 0.01,0.02,0.07
}

public class Escribania : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesEscribania Ajustes;

    // La base de la llama, medida en el visor.
    protected vec3 Llama()
    {
        return new vec3(-0.533f, 0.347f, -0.1f);
    }

    // Lo que se ve al mirar en una dirección: una habitación con ventanas altas.
    protected static vec3 Habitacion(vec3 d, float rugoso)
    {
        float suave = 0.08f + rugoso;
        float techo = smoothstep(-suave, suave, d.Y);
        float ventana = smoothstep(0.3f + suave, 0.3f - suave * 0.5f, abs(abs(d.X) - 0.42f)) * smoothstep(0.35f + suave, 0.35f - suave * 0.5f, abs(d.Y - 0.5f));
        return new vec3(0.06f, 0.05f, 0.06f) + new vec3(0.2f, 0.21f, 0.27f) * techo + new vec3(3.2f, 3.6f, 4.2f) * (ventana / (1f + rugoso * 3f));
    }

    // Una luz sobre un material: lo mate más el brillo.
    protected static vec3 Iluminar(vec3 color, float metal, float rugoso, vec3 n, vec3 v, vec3 l)
    {
        vec3 h = normalize(l + v);
        float nl = max(dot(n, l), 0f);
        float nh = max(dot(n, h), 0f);
        float vh = max(dot(v, h), 0f);

        // 1. El brillo: pequeño y fuerte si es liso, grande y débil si es rugoso.
        float a = max(rugoso * rugoso, 0.004f);
        float d = nh * nh * (a * a - 1f) + 1f;
        float brillo = a * a / (d * d * 4f * max(vh * vh, 0.1f));

        // 2. De qué color es: blanco en lo que no es metal, del color del metal si lo es.
        vec3 blanco = new vec3(0.04f, 0.04f, 0.04f);
        vec3 reflejo = mix(blanco, color, metal);
        return (color * (1f - metal) + reflejo * min(brillo, 60f)) * nl;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Vertice vertice)
    {
        // 3. La llama se inclina más cuanto más arriba está el vértice.
        vec4 c = vertice.Color;
        float altura = c.X * c.Y * c.Z * max(vertice.Position.Y - Llama().Y, 0f);
        Vertice movido = vertice;
        movido.Position = vertice.Position + new vec3(sin(Datos.Time * 5.3f) + sin(Datos.Time * 8.1f), 0f, sin(Datos.Time * 6.7f)) * (altura * 0.14f);
        return Colocar(movido);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = HaciaLaCamara(pixel.Punto);
        vec4 c = pixel.Color;

        // 4. Los números de la tabla de Blender para cada máscara.
        vec3 marmol = new vec3(0.048f, 0.102f, 0.08f);
        vec3 laton = new vec3(0.79f, 0.546f, 0.168f);
        vec3 cera = new vec3(0.871f, 0.768f, 0.552f);
        vec3 madera = new vec3(0.102f, 0.027f, 0.009f);
        vec3 carbon = new vec3(0.004f, 0.003f, 0.003f);
        vec3 sinAzul = mix(marmol, laton, c.Y);
        vec3 oscuro = mix(carbon, madera, c.X);
        vec3 conAzul = mix(oscuro, cera, c.Y);
        vec3 color = mix(sinAzul, conAzul, c.Z);
        float metal = c.Y * (1f - c.Z) * (1f - c.X);
        float rugoso = mix(mix(Ajustes.MarmolRugoso, Ajustes.LatonRugoso, c.Y), 0.42f, c.Z);

        // 5. El tintero: por debajo del nivel se ve la tinta, y por encima, la habitación.
        float vidrio = c.X * (1f - c.Y) * (1f - c.Z);
        float nivel = -0.46f + Ajustes.Tinta * 0.36f;
        float llena = smoothstep(nivel + 0.008f, nivel - 0.008f, pixel.Punto.Y);
        vec3 detras = Habitacion(-v, 0.3f) * 0.8f;
        vec3 dentro = mix(detras, Tres(Ajustes.ColorTinta), llena);
        color = mix(color, new vec3(0f, 0f, 0f), vidrio);
        rugoso = mix(rugoso, 0.03f, vidrio);

        // 6. La ventana: una luz con dirección y lo que se refleja de la habitación.
        vec3 luz = Iluminar(color, metal, rugoso, n, v, HaciaLaLuz()) * new vec3(0.75f, 0.8f, 0.95f);
        float canto = pow(1f - max(dot(n, v), 0f), 5f) * (1f - rugoso);
        vec3 blanco = new vec3(0.04f, 0.04f, 0.04f);
        vec3 espejo = mix(blanco, color, metal) + new vec3(1f, 1f, 1f) * (canto * 0.6f);
        luz = luz + espejo * Habitacion(reflect(-v, n), rugoso) + color * ((1f - metal) * 0.18f) + dentro * vidrio;

        // 7. La vela: ilumina más lo que está cerca y tiembla un poco.
        vec3 haciaLlama = Llama() + new vec3(0f, 0.1f, 0f) - pixel.Punto;
        float cerca = Ajustes.Vela * (0.85f + 0.15f * sin(Datos.Time * 9f) * sin(Datos.Time * 5.7f)) / (0.12f + dot(haciaLlama, haciaLlama) * 1.4f);
        luz = luz + Iluminar(color, metal, rugoso, n, v, normalize(haciaLlama)) * new vec3(1f, 0.5f, 0.16f) * (cerca * 1.5f);

        // 8. La cera deja pasar luz: brilla por dentro cerca de la llama.
        float esCera = (1f - c.X) * c.Y * c.Z;
        luz = luz + new vec3(1f, 0.42f, 0.12f) * (esCera * Ajustes.Vela * 0.9f * exp((pixel.Punto.Y - Llama().Y) * 5f));

        // 9. La llama es luz: no recibe sombra. Naranja abajo y amarilla arriba.
        float esLlama = c.X * c.Y * c.Z;
        float alto = Saturar((pixel.Punto.Y - Llama().Y) / 0.26f);
        vec3 fuego = mix(new vec3(0.9f, 0.3f, 0.12f), new vec3(1.9f, 1.25f, 0.5f), smoothstep(0f, 0.4f, alto));
        luz = mix(luz, fuego * Ajustes.Vela + new vec3(0.02f, 0.02f, 0.02f), esLlama);

        // 10. Pasa los valores altos a algo que la pantalla puede mostrar.
        vec3 uno = new vec3(1f, 1f, 1f);
        vec3 final = uno - exp(luz * -1.7f);
        return new vec4(pow(final, new vec3(0.8f, 0.8f, 0.8f)), 1f);
    }
}
```

Es el shader más largo hasta ahora. Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| `Habitacion` | Dice qué hay en cada dirección. Los metales lo necesitan: sin nada que reflejar, se ven negros |
| 1 | `a` es la rugosidad al cuadrado. El brillo es más fuerte cuanto más pequeña es |
| 2 | En un metal, el reflejo es del color base. En lo demás es un 4 % de blanco |
| 5 | El nivel de la tinta es una altura. `smoothstep` hace el borde fino |
| 6 | En el canto, casi todo refleja más. Se llama efecto **Fresnel** |
| 7 | La luz se divide entre la distancia al cuadrado. `dot` de un vector consigo mismo es esa distancia |
| 8 | `exp` baja rápido: la cera brilla cerca de la llama y se apaga hacia abajo |
| 10 | Junto a la llama la luz pasa de 1. Esta curva la lleva entre 0 y 1 sin cortarla |

### Míralo

1. Elige **Escribania** y arrastra `writing-set.glb`.
2. Baja `Vela` a 0. Queda solo la luz de la ventana, fría.
3. Súbela otra vez y sube `LatonRugoso` a 0.8. El latón pasa de pulido a viejo.
4. Baja `MarmolRugoso` a 0 y gira el modelo. La ventana se refleja en la base.
5. Mueve `Tinta` de 0 a 1.
6. Cambia `ColorTinta` a un rojo oscuro.

![La escribanía en el Shader Viewer](../../assets/blender/es/see-writing.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| El metal se ve negro | No tiene nada que reflejar | Usa **Material Preview**, o pon un entorno en el shader |
| Todo parece de plástico | Todo tiene la misma rugosidad | Cambia la rugosidad de cada pieza |
| El color de un hex sale demasiado claro en el shader | Falta pasarlo a lineal | Copia los números con **Linear** |
| El vidrio no enseña lo que tiene dentro | Falta el trazado de rayos | Marca **Raytracing** y **Raytraced Transmission** |
| La llama se ve blanca | **Strength** es demasiado alto | Bájalo a 1 o 2 |
| `Alt + H` no hace nada | El ratón está sobre el panel | Ponlo sobre la vista 3D |

## Retos

1. Busca tres objetos en tu casa y escribe su color, su metal y su rugosidad.
2. Haz que el latón parezca hierro viejo sin tocar el modelo.
3. Pon plata en la tapa del tintero y latón en el candelero. ¿Qué tienes que cambiar en las máscaras?
4. Haz que la vela se apague poco a poco al subir un ajuste `Viento`.

## Archivos

- [writing-set-start.blend](/assets/blender/files/writing-set-start.blend): las piezas sin material.
- [writing-set.blend](/assets/blender/files/writing-set.blend): con sus siete materiales.
- [writing-set-final.blend](/assets/blender/files/writing-set-final.blend): unido y pintado.
- [writing-set.glb](/assets/blender/files/writing-set.glb): el modelo exportado.

## Explícalo tú

Tienes dos bolas del mismo color amarillo. Una es de oro y la otra de plástico. Explica qué ves distinto en cada una y qué números lo consiguen.
