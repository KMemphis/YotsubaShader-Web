---
title: "Cuadrúpedos: caballo y felino grande"
summary: Convierte una persona en un caballo moviendo sus articulaciones, y dale un pelo corto que brilla hacia donde crece.
order: 44
part: Personajes y criaturas
---

**El problema:** quieres un caballo. Empiezas por las patas de atrás, y las rodillas doblan al revés. Las giras, y ahora parece una mesa. Algo no encaja, y no sabes qué.

Lo que pasa es que esa rodilla no es una rodilla. Es el talón. En este capítulo no vas a aprender un animal nuevo: vas a mover las piezas de uno que ya conoces.

![Un caballo y un felino con el mismo esqueleto](../../assets/blender/quads-two.jpg)

## ¿Dónde está el talón?

Ponte de puntillas. Tu talón sube y deja de tocar el suelo. Ahora imagina que el pie mide medio metro. El talón queda a la altura de una rodilla. Así está un caballo todo el día.

| Animal | Apoya | El talón está |
| --- | --- | --- |
| Persona | La planta entera | En el suelo |
| Felino, perro | Los dedos | A un palmo del suelo |
| Caballo, ciervo | Una sola uña | A medio metro |

**¿Y la rodilla?** Está más arriba, pegada a la barriga. Dobla hacia delante, igual que la tuya.

**¿Y delante?** Ocurre lo mismo con el brazo. Lo que parece la rodilla delantera es la muñeca. El codo está arriba, junto al pecho.

Por eso casi todos los animales de cuatro patas tienen las mismas piezas. Cambia lo que mide cada una.

## De persona a caballo

Empiezas con la persona de palitos del capítulo 35, a cuatro patas. Detrás hay un caballo de guía.

1. Abre [quads-start.blend](/assets/blender/files/quads-start.blend). Elige `Body` y mira de lado con `3`.
2. Entra en **Edit Mode** con `Tab`.
3. Haz clic en la cadera, pulsa `G` y llévala a la grupa. Haz lo mismo con la espalda.
4. Lleva el talón al corvejón, la esquina que se ve por detrás. Después, la punta del pie al casco.
5. Ahora mueve la rodilla: arriba y hacia delante, junto a la barriga.
6. En la pata delantera, sube la muñeca y pon la mano en el casco. El codo va junto al pecho.
7. Por último, la cabeza y el cuello.

![Ninguna articulación es nueva](../../assets/blender/clips/c44-legs.mp4)

**¿Por qué mirar de lado?** Porque un cuadrúpedo se reconoce de perfil. Si el perfil está mal, ninguna otra vista lo arregla.

**¿Por qué mover puntos y no añadir?** Porque así compruebas que el esqueleto es el mismo. En el capítulo 51 esto te ahorrará trabajo: los huesos de una persona servirán de ejemplo para los del caballo.

## El grosor dice dónde está la fuerza

1. Añade el modificador **Skin** y dale a todo un grosor de `0.24` con `Ctrl + A`.
2. Añade subdivisión con `Ctrl + 2`.
3. Engorda el tronco, la grupa y la base del cuello.
4. Adelgaza la muñeca, el talón y los pies.

![Mucho arriba, casi nada abajo](../../assets/blender/clips/c44-skin.mp4)

**¿Por qué las patas son tan finas abajo?** Los músculos están arriba, cerca del cuerpo. Abajo solo hay hueso y tendón. Una pata que pesa poco en la punta se mueve más rápido.

**Una regla para el tamaño:** en un caballo, la cabeza mide casi lo mismo que la profundidad del pecho. Y desde el suelo hasta la cruz, el punto más alto de la espalda, caben dos cabezas y media.

## El mismo palito, otro animal

Ahora un felino grande. No empieces de cero: parte del caballo.

1. Oculta `Guide horse` y muestra `Guide cat`.
2. Baja la espalda y alárgala.
3. Acerca la cabeza y baja el cuello.
4. Baja el talón, dobla más la rodilla y apoya los dedos.
5. Repite delante: la muñeca queda casi en el suelo.

![Los mismos trece puntos](../../assets/blender/clips/c44-cat.mp4)

| Qué mides | Caballo | Felino |
| --- | --- | --- |
| Altura en cabezas | 2,6 | 3,3 |
| Cuello | Largo y alto | Corto y casi horizontal |
| Patas dobladas | Poco | Mucho |
| Espalda | Firme | Se dobla al correr |

**¿Qué cuentan esas diferencias?** El caballo corre durante horas: patas rectas que no se cansan. El felino salta una vez: patas dobladas, listas para estirarse. Cuando inventes un animal, decide primero cómo se mueve. La forma sale de ahí.

## Los músculos que atrapan la luz

Un animal de pelo corto enseña los músculos. No hacen falta todos. Busca los que dejan una sombra:

| Zona | Qué se ve |
| --- | --- |
| Hombro | Una placa inclinada que baja hacia delante |
| Detrás del hombro | Un surco, donde empiezan las costillas |
| Cuello | Una línea larga en la parte de abajo |
| Muslo | Una masa redonda que termina de golpe |
| Encima del talón | Un hueco entre el hueso y el tendón |

1. Elige `Soft horse` y ve al espacio **Sculpting**, con la simetría en X.
2. Con **Clay Strips**, levanta la placa del hombro con cuatro trazos.
3. Con **Crease Polish**, marca el surco de detrás y la línea del cuello.
4. Vuelve a **Clay Strips** para el muslo.
5. Marca el hueco que hay encima del talón.
6. Mantén `Shift` y suaviza. Tiene que quedar una sombra, no un corte.

![Del hombro al tendón](../../assets/blender/clips/c44-muscle.mp4)

## ¿Hacia dónde crece el pelo?

Acaricia a un gato desde la cabeza hasta la cola. La mano resbala. Hazlo al revés, y el pelo se levanta. El pelo corto siempre tiene una dirección, y casi siempre va hacia atrás y hacia abajo.

La luz lo nota. Un pelo es un hilo, y un hilo no brilla como una bola. Para calcular su brillo, el shader necesita saber hacia dónde va. Se lo dirás con un color.

**¿Cómo cabe una dirección en un color?** Una dirección son tres números entre `-1` y `1`. Un color son tres números entre `0` y `1`. Divide entre dos, suma un medio, y ya cabe.

| Zona | Dirección | Color |
| --- | --- | --- |
| Tronco | Hacia la cola y un poco abajo | `BC943C` |
| Patas | Hacia abajo | `BC0AB1` |
| Cabeza | Hacia el hocico | `BC22E0` |
| Cuello | Hacia atrás y abajo | `BC6090` |

1. Cambia a **Vertex Paint**.
2. Escribe el color del tronco y rellena todo con `F3`, **Set Vertex Colors**.
3. Pinta las patas con su color, de lado y de frente.
4. Pinta la cabeza y el cuello.
5. Elige el pincel **Blur** (desenfocar) y pasa por los bordes.

![Cada color es una dirección](../../assets/blender/clips/c44-comb.mp4)

**¿Por qué desenfocar los bordes?** Entre dos colores sale uno intermedio, y ese color es una dirección intermedia. El pelo gira poco a poco, como en un animal de verdad.

**¿Y si el color no es exacto?** No pasa nada. El shader solo usa la dirección, no el tamaño. En el capítulo 46 peinarás con curvas y será más fino.

![A la derecha, la dirección que lee el shader](../../assets/blender/quads-comb.jpg)

## Con shaders: pelo que no existe

El caballo tiene 30.000 triángulos en el cuerpo y ni un solo pelo. El shader lo dibuja con dos ideas.

**1. Las hebras.** Empieza con un ruido de puntos pequeños. Después, cada píxel mira nueve puntos a lo largo de la dirección del pelo y hace la media. A lo largo, los vecinos comparten casi los mismos puntos y salen iguales. A lo ancho, no comparten ninguno y salen distintos. El resultado son rayas finas que siguen el color que pintaste.

**2. El brillo.** Con una bola, la luz brilla donde la superficie mira hacia ella. Con un hilo, brilla donde la luz le cae de lado. Por eso se usa el ángulo con la hebra, y el brillo sale como una banda.

| Dato | De dónde sale | Para qué |
| --- | --- | --- |
| Color rojo, verde, azul | Lo pintaste | Dirección del pelo |
| Color alfa | Horneado | Sombra entre las patas |
| Segundo UV, horizontal | Número de pieza, más un decimal | Qué pieza es y cuánto respira |
| Segundo UV, vertical | Lo pintaste | Marcas oscuras y claras |

Exporta como `quads.glb` y crea `Pelaje.cs`:

```csharp title="Pelaje.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesPelaje
{
    public float Girar;            // ui: 0..1 default 0.08
    public float Lustre;           // ui: 0..1 default 0.6
    public float Hebras;           // ui: 0..1 default 0.6
    public float Respirar;         // ui: 0..1 default 0.5
    public float Polvo;            // ui: 0..1 default 0.12
    public float VerPeinado;       // ui: 0..1 default 0
    public vec4 ColorCaballo;      // ui: color default 0.26,0.085,0.03
    public vec4 ColorFelino;       // ui: color default 0.36,0.185,0.07
}

public class Pelaje : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesPelaje Ajustes;

    protected const float Metro = 0.61728f;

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

    // 1. Las hebras: nueve miradas a lo largo del pelo, y la media de todas.
    protected static float Peinar(vec3 punto, vec3 hebra)
    {
        vec3 q = punto * 330f;
        float suma = 0f;
        for (int i = 0; i < 9; i++)
        {
            float paso = (i - 4f) * 0.8f;
            suma += Manchas(q + hebra * paso);
        }
        return Saturar((suma / 9f - 0.5f) * 2.6f + 0.5f);
    }

    // 2. El brillo de un hilo: máximo cuando la luz cae de lado sobre él.
    protected static float BrilloDeHilo(vec3 hebra, vec3 medio, float fuerza)
    {
        float cruce = dot(hebra, medio);
        return pow(sqrt(max(1f - cruce * cruce, 0f)), fuerza);
    }

    // 3. Más oscuro o más claro que el color del animal, según lo que pintaste.
    protected static vec3 Marcas(vec3 color, float tono)
    {
        float oscuro = Saturar(tono * 2f - 1f);
        float claro = Saturar(1f - tono * 2f);
        vec3 conOscuro = mix(color, new vec3(0.016f, 0.012f, 0.011f), oscuro);
        vec3 crema = color * 0.4f + new vec3(0.34f, 0.28f, 0.2f);
        return mix(conOscuro, crema, claro);
    }

    // 4. La pupila del caballo es una ranura tumbada. La de un felino grande es redonda.
    protected static vec3 PintarOjo(vec3 n, float lado, float esFelino)
    {
        vec3 frente = normalize(mix(new vec3(lado, 0.05f, 0.35f), new vec3(lado * 0.5f, 0.02f, 1f), esFelino));
        vec3 derecha = normalize(cross(new vec3(0f, 1f, 0f), frente));
        vec3 arriba = cross(frente, derecha);
        float x = dot(n, derecha);
        float y = dot(n, arriba);
        float r = sqrt(x * x + y * y);
        float ranura = sqrt(x * x * 0.16f + y * y * 1.5f);
        float pupila = mix(smoothstep(0.17f, 0.23f, ranura), smoothstep(0.2f, 0.27f, r), esFelino);
        vec3 iris = mix(new vec3(0.075f, 0.03f, 0.012f), new vec3(0.62f, 0.34f, 0.05f), esFelino);
        float borde = smoothstep(0.62f, 0.8f, r);
        vec3 color = iris * (1.25f - 0.8f * smoothstep(0.35f, 0.75f, r)) * pupila;
        return mix(color, new vec3(0.012f, 0.009f, 0.008f), borde);
    }

    [ShaderStage(Stage.Vertex)]
    public PixelMalla Vertex(VerticeMalla vertice)
    {
        // 5. Respirar: las costillas salen y entran. Solo se mueve lo que pintaste.
        float numero = vertice.Uv1.X + 0.001f;
        float clase = floor(numero);
        float costillas = (numero - clase) * step(clase, 1.5f);
        float ritmo = mix(1.4f, 2.1f, clase);
        float aire = sin(Datos.Time * ritmo) * 0.5f + 0.5f;
        vec3 lugar = vertice.Position + vertice.Normal * (costillas * aire * Ajustes.Respirar * 0.026f);

        vec4 mundo = Datos.World * new vec4(lugar, 1f);
        PixelMalla pixel;
        pixel.Pantalla = Datos.ViewProjection * mundo;
        pixel.Punto = Tres(mundo);
        pixel.Normal = Tres(Datos.World * new vec4(vertice.Normal, 0f));
        pixel.Uv = vertice.Uv;
        pixel.Color = vertice.Color;
        pixel.Lados = new vec2(numero, 1f - vertice.Uv1.Y);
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

        // 6. Qué pieza es: 0 caballo, 1 felino, 2 casco, 3 y 5 ojos, 4 crin, 6 bigotes, 7 suelo.
        float clase = floor(pixel.Lados.X);
        float esFelino = max(Es(clase, 1f), Es(clase, 5f));
        float esCuerpo = step(clase, 1.5f);
        float esCasco = Es(clase, 2f);
        float esOjo = max(Es(clase, 3f), Es(clase, 5f));
        float esCrin = Es(clase, 4f);
        float esBigote = Es(clase, 6f);
        float esSuelo = Es(clase, 7f);
        float tono = pixel.Lados.Y;
        float abierto = pixel.Color.W;
        vec3 metros = P / Metro;
        float altura = metros.Y + 1.099f;

        // 7. A la crin le faltan hebras en los lados y en las puntas, como en el capítulo 40.
        vec2 tira = new vec2(pixel.Uv.X, 1f - pixel.Uv.Y);
        float mechon = Manchas(new vec3(tira.X * 14f, tono * 57f, tira.Y * 1.5f));
        float lado = abs(tira.X - 0.5f) * 2f;
        float falta = max(smoothstep(0.45f, 1.05f, lado), smoothstep(0.5f, 1.05f, tira.Y));
        if (esCrin > 0.5f && mechon < falta - 0.02f)
        {
            discard();
        }

        // 8. La dirección del pelo viene en el color. Un punto la mueve un poco, para que no sea perfecta.
        vec3 n = normalize(pixel.Normal);
        float cara = mix(-1f, 1f, step(0f, dot(n, ojo)));
        n = mix(n, n * cara, max(esCrin, esBigote));
        vec3 leida = Tres(pixel.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 hebra = normalize(leida);
        float pelo = mix(Peinar(metros, hebra), mechon, esCrin);
        float conPelo = max(esCuerpo, esCrin);
        vec3 movida = normalize(hebra + n * ((pelo - 0.5f) * 0.55f * Ajustes.Hebras));

        // 9. El color: el del animal, sus marcas y las hebras.
        vec3 capa = mix(Tres(Ajustes.ColorCaballo), Tres(Ajustes.ColorFelino), esFelino);
        vec3 color = Marcas(capa, tono);
        color = color * (0.88f + 0.24f * Manchas(metros * 5f));
        color = mix(color, new vec3(0.02f, 0.015f, 0.014f), esCrin);
        color = color * mix(1f, 0.62f + 0.76f * pelo, Ajustes.Hebras * conPelo);
        float rayas = Manchas(new vec3(metros.X * 90f, altura * 9f, metros.Z * 90f));
        vec3 casco = new vec3(0.06f, 0.05f, 0.042f) * (0.6f + 0.7f * rayas);
        color = mix(color, casco, esCasco);
        float centro = mix(-0.620f, 0.660f, esFelino);
        float deQueLado = mix(-1f, 1f, step(centro, metros.X));
        color = mix(color, PintarOjo(n, deQueLado, esFelino), esOjo);
        color = mix(color, new vec3(0.75f, 0.73f, 0.68f), esBigote);

        // 10. El polvo: sube desde el suelo y se queda donde la superficie mira hacia arriba.
        float manchas = Manchas(metros * 9f) * 0.6f + Manchas(metros * 31f) * 0.4f;
        float desdeAbajo = smoothstep(0.75f, 0f, altura) * 1.25f + Saturar(n.Y) * 0.35f;
        float polvo = smoothstep(1f - Ajustes.Polvo, 1.5f - Ajustes.Polvo, desdeAbajo * 0.62f + manchas * 0.55f);
        polvo = polvo * (1f - esOjo) * (1f - esBigote) * (1f - esSuelo) * step(0.001f, Ajustes.Polvo);
        vec3 tierra = new vec3(0.36f, 0.27f, 0.18f);
        color = mix(color, tierra * (0.8f + 0.3f * manchas), polvo * (0.8f - 0.25f * esCasco));
        color = mix(color, tierra * (0.45f + 0.5f * manchas), esSuelo);

        // 11. La luz: blanda en todo, y dos brillos de hilo en el pelo. El polvo los apaga.
        float mirada = Saturar((dot(n, luz) + 0.15f) / 1.15f);
        float sombra = 0.15f + 0.85f * abierto;
        vec3 directa = new vec3(1.25f, 1.2f, 1.1f) * (mirada * sombra);
        vec3 cielo = new vec3(0.27f, 0.31f, 0.4f) * ((0.6f + 0.4f * n.Y) * abierto * abierto);
        vec3 medio = normalize(luz + ojo);
        float limpio = (1f - polvo) * Ajustes.Lustre * conPelo * mirada * sombra;
        float ancho = BrilloDeHilo(movida, medio, 22f) * 0.55f;
        float fino = BrilloDeHilo(normalize(movida + n * 0.12f), medio, 130f) * 0.5f;
        float deFrente = pow(Saturar(dot(n, medio)), 3f);
        vec3 conTinte = color * 2.6f * ancho + new vec3(0.5f, 0.47f, 0.42f) * (fino * 0.55f);
        float punto = pow(Saturar(dot(n, medio)), 300f) * 1.5f * esOjo + pow(Saturar(dot(n, medio)), 30f) * 0.06f * esCasco;
        float canto = pow(1f - Saturar(dot(n, ojo)), 3f) * conPelo;
        vec3 salida = color * (directa + cielo) + conTinte * (limpio * deFrente) + new vec3(punto, punto, punto) * sombra;
        salida = salida + (color + new vec3(0.05f, 0.05f, 0.06f)) * (canto * 0.45f * abierto);

        // 12. Para revisar el peinado: cada dirección es un color.
        vec3 peinado = (hebra * 0.5f + new vec3(0.5f, 0.5f, 0.5f)) * (0.35f + 0.65f * mirada);
        salida = mix(salida, peinado * (0.4f + 0.9f * pelo), Ajustes.VerPeinado * conPelo);
        salida = salida * 1.35f / (salida * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(salida, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**¿Por qué respira en el vértice?** Porque cambia la forma, no el color. Cada punto de las costillas sale un poco por su normal. El decimal del segundo UV dice cuánto. Un animal quieto que respira ya parece vivo.

**¿Por qué el polvo sube desde el suelo?** Porque llega con las pisadas. También se queda en el lomo, donde la superficie mira hacia arriba. Con esas dos reglas no hace falta pintar nada.

**¿Por qué los ojos son distintos?** El caballo vigila: su pupila es una ranura tumbada que ve casi todo el horizonte. Un felino grande tiene la pupila redonda. La ranura vertical es de los gatos pequeños.

### Míralo

1. Elige **Pelaje** y arrastra `quads.glb`.
2. Sube **VerPeinado** a `1`. ¿Qué zonas cambian de dirección de golpe?
3. Vuelve a `0` y mueve **Lustre** de `0` a `1`. Con `0`, parece de barro.
4. Baja **Hebras** a `0` y acércate. Vuelve a subirlo.
5. Sube **Respirar** a `1` y mira las costillas.
6. Sube **Polvo** a `0.8`. El brillo desaparece donde hay polvo.
7. Cambia **ColorCaballo** por un gris muy oscuro.

![Peinado, brillo, respiración y polvo](../../assets/blender/es/see-quads.mp4)

![Las cabezas de cerca](../../assets/blender/quads-heads.jpg)

![Limpio, y después de un largo camino](../../assets/blender/quads-dust.jpg)

## Errores comunes

| Qué ves | Por qué | Cómo se arregla |
| --- | --- | --- |
| Las patas de atrás parecen de persona | El talón toca el suelo | Súbelo: es la esquina de atrás |
| Parece una mesa | Las patas son columnas rectas | Cada articulación dobla hacia un lado distinto |
| El caballo parece un perro grande | La cabeza es corta o las patas son gruesas | Dos cabezas y media de altura, y patas finas abajo |
| El brillo va a lo ancho | La dirección se exportó en otros ejes | Mira **VerPeinado**: el tronco debe salir amarillo |
| El pelo cambia de golpe | El borde entre dos colores es duro | Pasa **Blur** por el borde |
| Al respirar se abre una grieta | Solo se mueve una de las dos piezas | La máscara debe valer `0` donde se juntan |

## Retos

1. Lleva los mismos trece puntos a un ciervo. ¿Qué tres medidas cambias?
2. Haz un potro. Pista: las patas casi miden como las de un adulto, pero el cuerpo no.
3. Da al caballo calcetines blancos. ¿Qué parte del segundo UV cambias?
4. Haz que el felino respire más rápido cuando subes **Polvo**, como si hubiera corrido.
5. Cambia el ruido de puntos por uno más grande. ¿Cuándo deja de parecer pelo corto?

## Archivos

- [quads-start.blend](/assets/blender/files/quads-start.blend): la persona de palitos, las dos guías y el caballo sin músculos.
- [quads.blend](/assets/blender/files/quads.blend): los dos animales terminados.
- [quads.glb](/assets/blender/files/quads.glb): para el visor.

## Explícalo tú

Alguien te dice: «los caballos tienen las rodillas al revés». Explícale dónde están la rodilla y el talón, usando solo tu propia pierna. Después explica por qué un pelo brilla de forma distinta a una bola.
