---
title: UV
summary: Abre un modelo en plano sin estirarlo, ordena sus piezas en la imagen y usa esas coordenadas para que un libro se escriba solo.
order: 11
part: Fundamentos
---

**El problema:** quieres poner un dibujo en la tapa de un libro. El dibujo es plano y el libro tiene tres dimensiones. ¿Cómo sabe el programa qué punto del dibujo va en cada punto del libro?

Lo sabe por las **UV**. En este capítulo haces dos libros: uno cerrado, para aprender a abrir un modelo en plano, y uno abierto, en el que un shader va a escribir.

![Un libro que se escribe solo](../../assets/blender/open-book-shader.jpg)

## Qué es una UV

Cada vértice tiene una posición en el espacio, con X, Y y Z. También puede tener una posición en la imagen, con dos números más: **U** va de izquierda a derecha y **V** va de abajo arriba. Los dos van de 0 a 1.

| U, V | Sitio en la imagen |
| --- | --- |
| 0, 0 | Abajo a la izquierda |
| 1, 0 | Abajo a la derecha |
| 0.5, 0.5 | El centro |
| 1, 1 | Arriba a la derecha |

**¿Por qué de 0 a 1 y no en píxeles?** Porque así la imagen puede cambiar de tamaño. Si pasas de 512 a 2048 píxeles, las UV siguen valiendo.

**¿Un vértice tiene una sola UV?** No siempre. En una esquina se juntan varias caras, y cada cara puede estar en otro sitio de la imagen. Por eso Blender guarda una UV en cada esquina de cada cara.

## El libro cerrado

Abre un archivo nuevo y borra lo que haya.

1. Añade `mesh cube`. Con `N`, pon **Dimensions** en `0.15`, `0.22` y `0.04`, y **Location Z** en `0.02`. Pulsa `Ctrl + A` y elige **Scale**.
2. Entra en **Edit Mode** con `Tab` y pulsa `3`. Elige tres caras: la de la derecha y las dos de los extremos. El lomo queda sin elegir.
3. Pulsa `I`, escribe `0.003`, pulsa `Tab` y escribe `-0.004`. Pulsa `Enter`. Las hojas quedan hundidas 4 milímetros dentro de la tapa.
4. Pulsa `2` y elige las dos aristas largas del lomo. Pulsa `Ctrl + B`, escribe `0.012`, pulsa `S`, escribe `4` y pulsa `Enter`.
5. Sal con `Tab`, aplica `shade auto smooth` y llámalo `Book`.

![Un libro cerrado a partir de un cubo](../../assets/blender/clips/c11-closed.mp4)

**¿Qué hace el segundo número de Inset?** El primero dice cuánto entra el borde hacia el centro. El segundo mueve las caras hacia fuera o, si es negativo, hacia dentro.

## La cuadrícula de prueba

Antes de arreglar las UV tienes que poder verlas. Para eso se usa una imagen con cuadrados y letras.

1. Pulsa **Material Preview** y crea un material nuevo.
2. Haz clic en el punto amarillo que hay junto a **Base Color** y elige **Image Texture** (textura de imagen).
3. Pulsa **New**. Llámala `Grid`, elige **Color Grid** en **Generated Type** y pulsa **New Image**.

![Una cuadrícula en el color base](../../assets/blender/clips/c11-grid.mp4)

Mira el libro y hazte tres preguntas:

- **¿Son cuadrados los cuadrados?** Aquí no: son rectángulos. La imagen está estirada.
- **¿Son todos del mismo tamaño?** Tampoco. Una cara grande y una pequeña usan el mismo trozo de imagen.
- **¿Se leen las letras?** Si salen al revés, un texto también saldría al revés.

El cubo ya tenía UV, pero eran las de un cubo perfecto. Al cambiar la forma, las UV no cambian solas.

## Costuras: dónde cortar

Para poner algo en plano hay que cortarlo. Una caja de cartón es un buen ejemplo: si cortas algunas aristas, la puedes abrir sobre la mesa. En Blender, las aristas por las que cortas se llaman **seams** (costuras). Cada trozo que queda suelto se llama **isla**.

| Dónde pongo la costura | Por qué |
| --- | --- |
| En aristas con mucho ángulo | Ahí ya hay un cambio, y el corte no se nota |
| Donde no se mira | Debajo, detrás o por dentro |
| Nunca en medio de un dibujo | El dibujo se partiría |
| Las justas | Con pocas, se estira. Con muchas, es difícil pintar |

En el libro, la tapa de arriba, el lomo y la tapa de abajo deben quedar juntos, porque llevan un solo dibujo. Las hojas pueden ir aparte.

1. Abre la pestaña **UV Editing**, arriba. A la izquierda está la imagen con las UV, y a la derecha el modelo.
2. Con el ratón sobre el modelo, pulsa `2` y `Alt + A`. Busca `select sharp edges` con `F3`. Elige las aristas con más de 30 grados.
3. Busca `mark seam`. Las costuras se ven en rojo.
4. Pulsa `A` para elegir todo, pulsa `U` y elige **Unwrap Angle Based** (desplegar).
5. Pulsa `Z` y luego `2` para ver el material.

![Marcar las costuras y desplegar](../../assets/blender/clips/c11-seams.mp4)

**¿Por qué el lomo no se cortó?** Porque lo hiciste con cuatro trozos, y entre uno y otro hay menos de 30 grados. La tapa entera es una sola isla.

Ahora los cuadrados son cuadrados y todos miden lo mismo. Eso es lo que buscas casi siempre.

## Ordenar las islas

Quedan dos cosas por arreglar: las letras de la tapa están tumbadas, y las islas casi se tocan.

1. Pon el ratón sobre la imagen. Pulsa `A`, `R`, escribe `-90` y pulsa `Enter`.
2. Busca `pack islands` con `F3`. Blender coloca las islas para aprovechar la imagen.
3. Pon **Margin** en `0.01` y quita la marca de **Rotate**. Pulsa `Enter`.

![Girar y colocar las islas](../../assets/blender/clips/c11-pack.mp4)

**¿Para qué sirve el margen?** De lejos, el juego usa una copia pequeña de la imagen, y los colores vecinos se mezclan. Si dos islas se tocan, el color de una aparece en el borde de la otra. Aquí quedan unos 4 píxeles en una imagen de 1024.

**¿Por qué quitas Rotate?** Porque volvería a girar la tapa. Con las letras derechas es más fácil pintar.

### Cuántos píxeles tocan a cada centímetro

La tapa mide 22 centímetros de alto y ocupa 0.665 de la imagen. En una imagen de 1024 son 681 píxeles: 31 por centímetro. Ese número se llama **densidad de píxeles** (texel density).

**¿Cuánto necesito?** Depende de lo cerca que se ve. Lo importante es que dos objetos que están juntos tengan un número parecido. Si no, uno se ve nítido y el otro borroso.

## El libro abierto

Guarda el libro cerrado y abre un archivo nuevo. Haces media página, y **Mirror** hace la otra.

1. Añade `mesh cube`. Pon **Dimensions** en `0.2`, `0.28` y `0.03`, y **Location** en `0.1`, `0` y `0.021`. Llámalo `Pages` y aplica **All Transforms**, para que su origen quede en el centro del libro.
2. Entra en **Edit Mode**. Pon el ratón en el borde largo de abajo, el de delante, y pulsa `Ctrl + R`. Gira la rueda hasta tener cuatro cortes, haz clic y pulsa `Esc`.
3. Pulsa `2`. Elige la arista de arriba que está en el centro del libro y muévela con `G`, `Z`, `-0.022`. Mueve la penúltima `-0.005` y la última `-0.012`.
4. Pulsa `Alt + A`, busca `select sharp edges` y pulsa `Shift + E`, `1`, `Enter`. Esas aristas seguirán duras.
5. Borra la cara que queda en el centro del libro.

![La forma de las páginas](../../assets/blender/clips/c11-open.mp4)

6. Añade **Mirror** y **Subdivision Surface**, y aplica `shade auto smooth`.
7. Para la tapa, añade otro cubo de `0.425`, `0.3` y `0.006`, con **Location Z** en `0.003`. Llámalo `Cover`, aplica la escala y ponle un **Bevel** de `0.002` con 2 segmentos.

![La otra página y la tapa](../../assets/blender/clips/c11-cover.mp4)

## Las UV de las páginas

El shader va a escribir en las dos páginas. ¿Qué le facilita el trabajo? Que U vaya de 0 a 1 de izquierda a derecha en todo el libro, y V de 0 a 1 de abajo arriba. Así, media imagen es la página izquierda y la otra media es la derecha.

No hacen falta costuras. Basta con mirar el libro desde arriba y copiar lo que se ve. Eso se llama **proyectar**.

1. Da a `Pages` un material con la cuadrícula, igual que antes, y abre **UV Editing**.
2. Pulsa `7` en el teclado numérico para mirar desde arriba. Pulsa `3` y elige las cinco caras de la página con `Shift`.
3. Busca `project from view bounds`. **Bounds** significa que la selección ocupa la imagen entera.
4. Pulsa `Z` y `2`. Acércate y mira las letras de la página izquierda.

Están al revés. **Mirror** copia la página con sus UV, y un texto reflejado no se puede leer.

5. Sal con `Tab`. En la pestaña de modificadores, pon el ratón sobre **Mirror** y pulsa `Ctrl + A` para aplicarlo.
6. Vuelve a entrar, elige las diez caras y proyecta otra vez desde arriba.

![El fallo del espejo y cómo se arregla](../../assets/blender/clips/c11-pages.mp4)

**¿Cuándo está bien reflejar las UV?** Cuando no hay texto ni dibujos con un lado. En una cara, unas botas o una silla ahorras la mitad de la imagen.

**¿Se estira algo?** Un poco. Cerca del centro la página baja, y desde arriba esa parte se ve más corta. Ahí no hay texto, así que no importa. Si importara, usarías **Unwrap**.

**¿Y los cantos?** No los has tocado, y tienen las UV del cubo. En ellos, U va de 0.375 abajo a 0.625 arriba, también donde la página se curva. El shader va a usarlo para dibujar las hojas.

## Pintar solo unas caras

Páginas y cantos son un solo objeto. Para darles colores distintos se usa la máscara de pintura.

1. Vuelve a la pestaña **Layout**. Quita el material de la cuadrícula con el botón **−**, para que la imagen no vaya en el archivo.
2. Entra en **Vertex Paint** y pinta todo de `FF0000` con `Ctrl + X`.
3. Pulsa `1`. Ahora solo se pintan las caras que estaban elegidas en **Edit Mode**. Pinta con `00FF00` y pulsa `1` otra vez.
4. Pinta `Cover` de `000000`.
5. Elige todo, usa `visual geometry`, une con `Ctrl + J` y llámalo `OpenBook`. Exporta como `open-book.glb`.

![La máscara de pintura y el libro en una pieza](../../assets/blender/clips/c11-paint.mp4)

## Con shaders: un libro que se escribe solo

**¿Qué quiero ver?** Páginas que se llenan de signos, línea a línea. Lo recién escrito brilla y después queda en tinta.

- **¿Dónde va cada signo?** Divido la página en filas y columnas. Cada casilla es un signo.
- **¿Cómo dibujo un signo sin una imagen?** Con tres trazos. Un número al azar de cada casilla decide dónde van.
- **¿Qué significa «línea a línea»?** Que cada punto tiene un turno. Abajo a la derecha es el último. Si el avance ya pasó de su turno, el punto está escrito.
- **¿Qué es lo recién escrito?** Lo que tiene un turno muy cercano al avance.

Un detalle antes de empezar: en el archivo `.glb`, V va al revés que en Blender. En el shader, 0 es arriba y 1 es abajo, justo el orden en el que se lee.

Crea `Libro.cs`:

```csharp title="Libro.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ShadersBlender;

public struct AjustesLibro
{
    public float Escrito;      // ui: 0..1 default 0.7
    public float Automatico;   // ui: 0..1 default 1
    public float Lineas;       // ui: 6..24 default 14
    public float Fuerza;       // ui: 0..4 default 2
    public vec4 ColorMagia;    // ui: color default 0.15,0.65,1
}

public class Libro : Escena
{
    [uniform, layout(0, 1)]
    protected AjustesLibro Ajustes;

    // Un número entre 0 y 1 que parece al azar y siempre es el mismo para el mismo punto.
    protected static float Azar(vec2 p)
    {
        return fract(sin(p.X * 127.1f + p.Y * 311.7f) * 4375.5f);
    }

    // Un trazo entre dos puntos: 1 dentro y 0 fuera.
    protected static float Trazo(vec2 p, vec2 a, vec2 b)
    {
        vec2 pa = p - a;
        vec2 ba = b - a;
        float h = clamp(dot(pa, ba) / dot(ba, ba), 0f, 1f);
        vec2 resto = pa - ba * h;
        return smoothstep(0.13f, 0.07f, length(resto));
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
        vec3 n = normalize(pixel.Normal);
        float luz = 0.22f + max(dot(n, HaciaLaLuz()), 0f) * 0.7f;
        vec4 c = pixel.Color;
        float pagina = c.Y;
        float canto = c.X;

        // 1. Cada página tiene la mitad del ancho. En las dos, u va de 0 a 1.
        float derecha = step(0.5f, pixel.Uv.X);
        vec2 uv = new vec2(fract(pixel.Uv.X * 2f), pixel.Uv.Y);

        // 2. Un margen alrededor. Dentro de él, u y v vuelven a ir de 0 a 1.
        vec2 hoja = new vec2((uv.X - 0.14f) / 0.72f, (uv.Y - 0.1f) / 0.8f);
        float dentro = step(0f, hoja.X) * step(hoja.X, 1f) * step(0f, hoja.Y) * step(hoja.Y, 1f);

        // 3. Filas y columnas: el número de la casilla y el sitio dentro de ella.
        float columnas = floor(Ajustes.Lineas * 1.7f);
        vec2 casilla = new vec2(floor(hoja.X * columnas), floor(hoja.Y * Ajustes.Lineas));
        vec2 sitio = new vec2(fract(hoja.X * columnas), fract(hoja.Y * Ajustes.Lineas));

        // 4. Un signo en cada casilla: un palo y dos trazos que cambian.
        vec2 semilla = casilla + new vec2(derecha * 40f, 0f);
        float a1 = Azar(semilla);
        float a2 = Azar(semilla + new vec2(7f, 3f));
        float a3 = Azar(semilla + new vec2(2f, 9f));
        vec2 p = new vec2(sitio.X, sitio.Y * 1.5f);
        float x = 0.25f + 0.5f * floor(a1 * 3f) * 0.5f;
        float signo = Trazo(p, new vec2(x, 0.25f), new vec2(x, 1.1f));
        signo = max(signo, Trazo(p, new vec2(0.22f, 0.3f + a2 * 0.5f), new vec2(0.78f, 0.3f + a3 * 0.5f)));
        signo = max(signo, Trazo(p, new vec2(0.25f + a3 * 0.5f, 0.65f), new vec2(0.25f + a2 * 0.5f, 1.1f)) * step(0.35f, a1));
        float espacio = step(0.16f, Azar(semilla + new vec2(5f, 1f)));
        float final = step(casilla.X, columnas * (0.75f + 0.25f * Azar(new vec2(casilla.Y + derecha * 40f, 4f))));
        signo = signo * espacio * final * dentro;

        // 5. El orden de la escritura: primero la página izquierda, de arriba abajo.
        float orden = (derecha + (casilla.Y + hoja.X) / Ajustes.Lineas) * 0.5f;
        float ciclo = Saturar(fract(Datos.Time * 0.05f) * 1.35f);
        float avance = mix(Ajustes.Escrito, ciclo, step(0.5f, Ajustes.Automatico)) * 1.12f;
        float escrito = step(orden, avance);

        // 6. Lo recién escrito brilla y después se queda en tinta.
        float reciente = escrito * smoothstep(0.11f, 0f, avance - orden);
        vec3 papel = new vec3(0.76f, 0.66f, 0.47f) * (0.93f + 0.07f * Azar(floor(pixel.Uv * 300f)));
        papel = papel * (0.55f + 0.45f * smoothstep(0f, 0.12f, abs(pixel.Uv.X - 0.5f)));
        vec3 tinta = new vec3(0.09f, 0.05f, 0.03f);
        vec3 hojaColor = mix(papel, tinta, signo * escrito * 0.9f) * luz;
        hojaColor = hojaColor + Tres(Ajustes.ColorMagia) * (signo * reciente * Ajustes.Fuerza);

        // 7. Las otras piezas: el canto con sus hojas y la tapa de piel.
        // En el canto, u va de 0.375 abajo a 0.625 arriba y sigue la curva de las páginas.
        float altura = (pixel.Uv.X - 0.375f) * 4f;
        float fina = 0.5f + 0.5f * sin(altura * 110f);
        float grupo = Azar(new vec2(floor(altura * 9f), 2f));
        vec3 cantoColor = new vec3(0.6f, 0.5f, 0.34f) * ((0.68f + 0.2f * fina + 0.16f * grupo) * luz);
        vec3 tapa = new vec3(0.2f, 0.045f, 0.035f) * luz;
        vec3 resto = mix(tapa, cantoColor, canto);
        vec3 color = mix(resto, hojaColor, pagina);
        return new vec4(pow(color, new vec3(0.75f, 0.75f, 0.75f)), 1f);
    }
}
```

Léelo por partes:

| Parte | Qué hace |
| --- | --- |
| 1 | `fract` quita la parte entera. Al multiplicar U por 2, cada página va de 0 a 1 |
| 2 | Restar el margen y dividir hace que 0 y 1 caigan en los bordes del texto |
| 3 | `floor` da el número de la casilla y `fract` da el sitio dentro de ella |
| 4 | `Azar` da siempre lo mismo para la misma casilla, así que los signos no cambian |
| 5 | El orden: la página, la fila y el sitio en la fila. Dividido para que quede entre 0 y 1 |
| 6 | `reciente` vale 1 en el punto donde se escribe y baja hasta 0 detrás de él |
| 7 | Las rayas siguen la curva porque usan la U, que se mueve con los vértices |

**¿Por qué no usar una imagen con letras?** También se puede, y es lo mejor si el texto se tiene que leer. Cambias la parte 4 por una lectura de la imagen y dejas el resto igual.

### Míralo

1. Elige **Libro** y arrastra `open-book.glb`. El libro empieza a escribirse.
2. Abre **UV** arriba. El rojo es U y crece hacia la derecha. El verde es V y crece hacia abajo. Vuelve a **Shader**.
3. Baja `Automatico` a 0 y mueve `Escrito` de 0 a 1.
4. Sube `Lineas` a 24 y bájalo a 8.
5. Cambia `ColorMagia` y sube `Fuerza`.

![El libro en el Shader Viewer](../../assets/blender/es/see-book.mp4)

## Errores comunes

| Lo que pasa | Por qué | Qué hacer |
| --- | --- | --- |
| Los cuadrados se estiran al desplegar | La escala no está aplicada | `Ctrl + A`, **Scale**, y despliega otra vez |
| El texto sale al revés | Un **Mirror** copió las UV | Aplica **Mirror** y proyecta las dos mitades |
| Aparecen líneas de otro color en los bordes | Las islas están muy juntas | Sube **Margin** |
| El shader pinta todo de un color | El modelo no tiene UV, o todas valen lo mismo | Míralo en la pestaña **UV** del visor |
| El texto empieza por abajo | V va al revés en el archivo `.glb` | Usa `1 - v` o `v`, según quieras |
| La imagen no se ve en **UV Editing** | La vista está en **Solid** | `Z` y luego `2` |

## Retos

1. Haz que el texto se borre en el mismo orden en el que se escribió.
2. Pon una línea de título más grande en lo alto de la página izquierda.
3. Abre en plano el farol del capítulo 3 con las costuras que tú elijas. ¿Cuántas islas salen?
4. Haz que un círculo de luz crezca desde el centro de la página derecha.

## Archivos

- [book-start.blend](/assets/blender/files/book-start.blend): el libro cerrado, sin abrir en plano.
- [book.blend](/assets/blender/files/book.blend): el libro cerrado con sus UV.
- [open-book-start.blend](/assets/blender/files/open-book-start.blend): el libro abierto, sin UV nuevas.
- [open-book.blend](/assets/blender/files/open-book.blend): el libro abierto con sus UV.
- [open-book-final.blend](/assets/blender/files/open-book-final.blend): en una pieza y pintado.
- [open-book.glb](/assets/blender/files/open-book.glb): el modelo exportado.

## Explícalo tú

Un amigo pone la foto de un cartel en una caja, y el cartel sale estirado en un lado y al revés en otro. Explica las dos causas y cómo arreglas cada una.
