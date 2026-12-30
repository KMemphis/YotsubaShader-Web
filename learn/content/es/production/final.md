---
title: "Proyecto final: tu propio ataque"
summary: Una escena con modelos de verdad, una idea nueva y el mismo motor de pases. Lo que aprendiste, junto en un proyecto tuyo.
order: 26
routes: true
---

> [!SCENE] intro

**El problema:** el ataque ya funciona en tu motor, pero la idea era de este tutorial. Mañana quieres uno tuyo, con tu escena, tu color y tu momento. ¿Cuánto tienes que escribir otra vez?

![Una espada en la nieve reúne el frío, sus agujas de hielo se rompen a la vez y queda un vapor azul](../../assets/production/ataque-hielo.mp4)

Este ataque es otro: otra escena, otro color y otras piezas. Pero sale de la misma lista de pases. En este capítulo lo construyes en **{{engine}}** y aprendes a decidir qué se queda y qué cambia. Al terminar, puedes repetir el camino con cualquier idea.

> [!SCENE] idea

## Otra vez, una frase

El capítulo 19 empezó con una frase. Este también:

> La espada llama al frío: el hielo crece a saltos a su alrededor y se rompe todo a la vez.

De la frase salen las mismas tres respuestas, con otro contenido:

| Pregunta | Capítulos 19 a 22 | Ahora |
| --- | --- | --- |
| ¿De dónde sale todo? | Del pecho del dragón | De la hoja de la espada |
| ¿De qué color es? | Violeta, y después naranja | Azul claro, y después casi gris |
| ¿Qué cambia en el mundo? | La luz, el suelo y las piedras | La luz, el suelo y el hielo |

Hay una palabra que no estaba antes: **a saltos**. La carga del dragón subía sin parar. El hielo crece, espera, crece y espera. Esa palabra va a ser una curva nueva.

> [!SCENE] rows

## Qué se queda y qué cambia

**¿Qué necesito?** Un ataque nuevo con el menor trabajo posible. **¿Y para eso?** Saber qué partes hablan de la idea y qué partes no. Recorre la lista de pases y pregunta en cada fila: «si cambio la idea, ¿esto cambia?».

| Pase | Antes | Ahora | Qué cambia |
| --- | --- | --- | --- |
| 0 | `Escenario` | `Templo`, `Hielo` y `Nieve` | Shaders nuevos |
| 1 | `HuellaDelAtaque` | `Escarcha` | Un shader nuevo |
| 2 | `LuzDelAtaque` | `LuzDelAtaque` | Los números, y el color del final |
| 3 | `OndaDeChoque` | `OndaDeChoque` | Los números |
| 4 a 8 | El resplandor | El resplandor | Nada |
| 9 y 10 | Las tablas de color | Las tablas de color | Los números |
| 11 | `ImagenDelAtaque` | `ImagenDelAtaque` | Nada |
| 12 | `Revisar` | `Revisar` | Nada |

Solo dos filas llevan shaders nuevos. Las demás sirven igual, porque nunca hablaron de un dragón: preguntan a `Plan` dónde está el centro y cuánta energía hay. Cambias la respuesta en `Plan`, y todas obedecen.

> [!SCENE] project

## Descarga el proyecto

:::godot
```buttons
{{glsl: [GDScript](/assets/production/game/es/final-godotgd-glsl.zip)}}
{{hlsl: [GDScript](/assets/production/game/es/final-godotgd-hlsl.zip)}}
{{msl: [GDScript](/assets/production/game/es/final-godotgd-msl.zip)}}
{{wgsl: [GDScript](/assets/production/game/es/final-godotgd-wgsl.zip)}}
{{spirv: [GDScript](/assets/production/game/es/final-godotgd-spirv.zip)}}
{{glsl: [C#](/assets/production/game/es/final-godot-glsl.zip)}}
{{hlsl: [C#](/assets/production/game/es/final-godot-hlsl.zip)}}
{{msl: [C#](/assets/production/game/es/final-godot-msl.zip)}}
{{wgsl: [C#](/assets/production/game/es/final-godot-wgsl.zip)}}
{{spirv: [C#](/assets/production/game/es/final-godot-spirv.zip)}}
```
:::

:::monogame kni fna unity raylib silknet
```buttons
{{glsl: [Descargar el proyecto para {{engine}}](/assets/production/game/es/final-{{route}}-glsl.zip)}}
{{hlsl: [Descargar el proyecto para {{engine}}](/assets/production/game/es/final-{{route}}-hlsl.zip)}}
{{msl: [Descargar el proyecto para {{engine}}](/assets/production/game/es/final-{{route}}-msl.zip)}}
{{wgsl: [Descargar el proyecto para {{engine}}](/assets/production/game/es/final-{{route}}-wgsl.zip)}}
{{spirv: [Descargar el proyecto para {{engine}}](/assets/production/game/es/final-{{route}}-spirv.zip)}}
```
:::

Compila los shaders y ábrelo:

:::silknet
```bash
yotsuba add ShadersDelAtaque/ShadersDelAtaque.csproj --target wgsl
```

```bash
dotnet run --project Juego -c Release
```

También puedes ejecutar `yotsuba add` y abrir `Juego.sln` con tu editor.
:::

:::raylib
```bash
yotsuba add ShadersDelAtaque/ShadersDelAtaque.csproj --target glsl:330
```

```bash
dotnet run --project Juego -c Release
```

También puedes ejecutar `yotsuba add` y abrir `Juego.sln` con tu editor.
:::

:::xna
```bash
yotsuba add ShadersDelAtaque/ShadersDelAtaque.csproj --target spirv --target {{plugin}}
```

```bash
dotnet run --project Juego -c Release
```

También puedes ejecutar `yotsuba add` y abrir `Juego.sln` con tu editor.
:::

:::godot
```bash
yotsuba compile ShadersDelAtaque/ShadersDelAtaque.csproj --target godot --output ../JuegoGodot/yotsuba_shaders
```

El compilador avisa de que `Templo` y `Hielo` no tienen versión `canvas_item`. Es lo esperado: esos dos shaders usan la normal de un modelo, y un `canvas_item` dibuja en dos dimensiones. El juego usa su versión `spatial`, que sí se ha escrito.

Después abre `JuegoGodot` con Godot y pulsa **Play** (`F5`).
:::

:::unity
```bash
yotsuba compile ShadersDelAtaque/ShadersDelAtaque.csproj --target unity --output ../JuegoUnity/Assets/Resources
```

Copia todo lo que hay en `JuegoUnity/Assets` en la carpeta `Assets` de tu proyecto, también `Resources`. Arrastra `MiJuego` hasta `Main Camera`, si no estaba ya, y pulsa **Play**.
:::

> [!SCENE] keys

Las teclas son las de siempre: `Espacio` lanza el ataque, `P` para el tiempo, y `V` y `B` enseñan la imagen de cada pase.

![El ataque en cuatro momentos: la carga, el silencio, el impacto y lo que queda](../../assets/production/es/hielo-momentos.jpg)

> [!SCENE] mesh

## Una escena hecha de triángulos

Hasta ahora, la escena del ataque era un shader que dibujaba piedras con fórmulas. Un juego tiene modelos.

**¿Qué necesito?** La misma imagen que daba `Escenario`: la luz en el color y la distancia en el alfa. **¿Y para eso?** Dibujar los modelos en esa imagen. **¿Y para eso?** Dar a la tarjeta una lista de triángulos. **¿Y para eso?** Decidir qué números guarda cada vértice.

Aquí son ocho. Este es un vértice del borde del escalón de arriba:

| Números | Valor | Qué son |
| --- | --- | --- |
| 1, 2 y 3 | (2.28, -0.9, 0) | La posición |
| 4, 5 y 6 | (0, 1, 0) | La normal: mira hacia arriba |
| 7 | 0 | El número de copia |
| 8 | 0 | El material: 0 piedra, 1 metal, 2 cielo |

Los dos últimos ocupan el lugar de las coordenadas de textura. Esta escena no usa texturas, así que ese lugar está libre.

**¿De dónde salen los triángulos?** Una columna, un escalón, una montaña y un trozo de hielo tienen algo en común: son un prisma. Solo cambian el radio de abajo, el de arriba, la altura y el número de lados. Una función los hace todos:

:::godot
```gdscript tab="GDScript" title="JuegoGodot/mi_escena.gd"
	# El suelo y dos escalones redondos. El círculo del ataque mide 2.05: cabe en el de arriba.
	malla.prisma(Vector3(0, -1.4, 0), 26.0, 26.0, 0.34, 32, PIEDRA)
	malla.prisma(Vector3(0, -1.06, 0), 2.9, 2.86, 0.08, 48, PIEDRA)
	malla.prisma(Vector3(0, -0.98, 0), 2.32, 2.28, 0.08, 48, PIEDRA)

	# Ocho columnas. Algunas están rotas: cada una tiene su altura.
	var alturas := [2.6, 0.7, 2.9, 2.9, 1.5, 2.9, 0.5, 2.2]
	for i in alturas.size():
		var angulo := (i + 0.5) * TAU / alturas.size()
		var pie := Vector3(cos(angulo) * 3.6, -1.06, sin(angulo) * 3.6)
		malla.prisma(pie, 0.38, 0.34, 0.2, 4, PIEDRA, 0.0, angulo + 0.785)
		malla.prisma(pie + Vector3(0, 0.2, 0), 0.25, 0.21, alturas[i], 14, PIEDRA)
		if alturas[i] > 2.8:
			malla.prisma(pie + Vector3(0, 0.2 + alturas[i], 0), 0.28, 0.4, 0.22, 4, PIEDRA, 0.0, angulo + 0.785)
```

```csharp tab="C#" title="JuegoGodot/MiEscena.cs" plain=true part=true
        // El suelo y dos escalones redondos. El círculo del ataque mide 2.05: cabe en el de arriba.
        malla.Prisma(new Vector3(0f, -1.4f, 0f), 26f, 26f, 0.34f, 32, Piedra);
        malla.Prisma(new Vector3(0f, -1.06f, 0f), 2.9f, 2.86f, 0.08f, 48, Piedra);
        malla.Prisma(new Vector3(0f, -0.98f, 0f), 2.32f, 2.28f, 0.08f, 48, Piedra);

        // Ocho columnas. Algunas están rotas: cada una tiene su altura.
        float[] alturas = { 2.6f, 0.7f, 2.9f, 2.9f, 1.5f, 2.9f, 0.5f, 2.2f };
        for (int i = 0; i < alturas.Length; i++)
        {
            float angulo = (i + 0.5f) * Malla.Vuelta / alturas.Length;
            var pie = new Vector3(MathF.Cos(angulo) * 3.6f, -1.06f, MathF.Sin(angulo) * 3.6f);
            malla.Prisma(pie, 0.38f, 0.34f, 0.2f, 4, Piedra, giro: angulo + 0.785f);
            malla.Prisma(pie + new Vector3(0f, 0.2f, 0f), 0.25f, 0.21f, alturas[i], 14, Piedra);
            if (alturas[i] > 2.8f) malla.Prisma(pie + new Vector3(0f, 0.2f + alturas[i], 0f), 0.28f, 0.4f, 0.22f, 4, Piedra, giro: angulo + 0.785f);
        }
```
:::

:::silknet raylib xna
```csharp title="MiEscena.cs" plain=true part=true
        // El suelo y dos escalones redondos. El círculo del ataque mide 2.05: cabe en el de arriba.
        malla.Prisma(new Vector3(0f, -1.4f, 0f), 26f, 26f, 0.34f, 32, Piedra);
        malla.Prisma(new Vector3(0f, -1.06f, 0f), 2.9f, 2.86f, 0.08f, 48, Piedra);
        malla.Prisma(new Vector3(0f, -0.98f, 0f), 2.32f, 2.28f, 0.08f, 48, Piedra);

        // Ocho columnas. Algunas están rotas: cada una tiene su altura.
        float[] alturas = { 2.6f, 0.7f, 2.9f, 2.9f, 1.5f, 2.9f, 0.5f, 2.2f };
        for (int i = 0; i < alturas.Length; i++)
        {
            float angulo = (i + 0.5f) * Malla.Vuelta / alturas.Length;
            var pie = new Vector3(MathF.Cos(angulo) * 3.6f, -1.06f, MathF.Sin(angulo) * 3.6f);
            malla.Prisma(pie, 0.38f, 0.34f, 0.2f, 4, Piedra, giro: angulo + 0.785f);
            malla.Prisma(pie + new Vector3(0f, 0.2f, 0f), 0.25f, 0.21f, alturas[i], 14, Piedra);
            if (alturas[i] > 2.8f) malla.Prisma(pie + new Vector3(0f, 0.2f + alturas[i], 0f), 0.28f, 0.4f, 0.22f, 4, Piedra, giro: angulo + 0.785f);
        }
```
:::

:::unity
```csharp title="Assets/MiEscena.cs" plain=true part=true
        // El suelo y dos escalones redondos. El círculo del ataque mide 2.05: cabe en el de arriba.
        malla.Prisma(new Vector3(0f, -1.4f, 0f), 26f, 26f, 0.34f, 32, Piedra);
        malla.Prisma(new Vector3(0f, -1.06f, 0f), 2.9f, 2.86f, 0.08f, 48, Piedra);
        malla.Prisma(new Vector3(0f, -0.98f, 0f), 2.32f, 2.28f, 0.08f, 48, Piedra);

        // Ocho columnas. Algunas están rotas: cada una tiene su altura.
        float[] alturas = { 2.6f, 0.7f, 2.9f, 2.9f, 1.5f, 2.9f, 0.5f, 2.2f };
        for (int i = 0; i < alturas.Length; i++)
        {
            float angulo = (i + 0.5f) * Malla.Vuelta / alturas.Length;
            var pie = new Vector3(MathF.Cos(angulo) * 3.6f, -1.06f, MathF.Sin(angulo) * 3.6f);
            malla.Prisma(pie, 0.38f, 0.34f, 0.2f, 4, Piedra, giro: angulo + 0.785f);
            malla.Prisma(pie + new Vector3(0f, 0.2f, 0f), 0.25f, 0.21f, alturas[i], 14, Piedra);
            if (alturas[i] > 2.8f) malla.Prisma(pie + new Vector3(0f, 0.2f + alturas[i], 0f), 0.28f, 0.4f, 0.22f, 4, Piedra, giro: angulo + 0.785f);
        }
```
:::

| Pieza | Radio de abajo | Radio de arriba | Altura | Lados |
| --- | --- | --- | --- | --- |
| Escalón | 2.32 | 2.28 | 0.08 | 48 |
| Columna | 0.25 | 0.21 | 0.5 a 2.9 | 14 |
| Montaña | 1.2 a 6.7 | 0.02 | 1.6 a 5.8 | 5 a 7 |
| Trozo de hielo | 1 | 1 | 1 | 5 |

La espada es distinta. Es un modelo de verdad, de 3000 triángulos, y llega en un archivo `.obj`. Al final del capítulo pondrás ahí el tuyo.

> [!SCENE] depth

## Quién tapa a quién

Con un solo triángulo que cubre la pantalla, cada pixel se escribe una vez. Con modelos, muchas superficies caen en el mismo pixel. **¿Cuál se queda?** La que está más cerca.

Para saberlo hace falta otra imagen, del mismo tamaño, que guarda la profundidad de lo que ya está dibujado. Es la **imagen de profundidad**. Mira un pixel en el que caen tres superficies:

| Orden | Superficie | Su distancia | Lo que hay guardado | Resultado |
| --- | --- | --- | --- | --- |
| 1 | Montaña | 18 | Nada | Se escribe |
| 2 | Hoja de la espada | 3.4 | 18 | Se escribe: está más cerca |
| 3 | Columna de detrás | 7 | 3.4 | Se descarta |

El orden no importa: siempre gana la más cercana. En {{engine}} se pide así:

:::silknet
```csharp title="PintorDeModelos.cs" plain=true part=true
        // Entre dos superficies se queda la que está más cerca. Sin esto, gana la última que dibujas.
        var siempre = new StencilFaceState { Compare = CompareFunction.Always };
        var cerca = new DepthStencilState { Format = ConFondo, DepthWriteEnabled = true, DepthCompare = CompareFunction.Less, StencilFront = siempre, StencilBack = siempre };
```

```csharp title="PintorDeModelos.cs" plain=true part=true
        foreach (Preparado modelo in preparados)
        {
            wgpu.RenderPassEncoderSetPipeline(pase, modelo.Pipeline);
            wgpu.RenderPassEncoderSetVertexBuffer(pase, 0, modelo.Bloque, 0, modelo.Cuantos * Malla.Numeros * sizeof(float));
            wgpu.RenderPassEncoderDraw(pase, modelo.Cuantos, 1, 0, 0);
        }
```
:::

:::raylib
```csharp title="PintorDeModelos.cs" plain=true part=true
        // Entre dos superficies se queda la que está más cerca. Sin esto, gana la última que dibujas.
        Gl.Viewport(w, h);
        Gl.Enable(Gl.DepthTest);
        Gl.DepthMask(true);
        Gl.Clear(Gl.ColorBuffer | Gl.DepthBuffer);

        // Todos los modelos reciben el mismo bloque: la cámara, la luna y los dos relojes.
        Vector3 luna = MiEscena.Luna;
        Gl.Escribir(datos, 1, [.. ataque.Vista, .. ataque.Posicion, luna.X, luna.Y, luna.Z, 0f, ataque.Segundos, ataque.Hora, 1f, 0f]);
        for (int i = 0; i < programas.Length; i++)
        {
            Gl.UseProgram(programas[i]);
            Gl.BindVertexArray(formas[i]);
            Gl.DrawArrays(Gl.Triangles, vertices[i]);
        }
```
:::

:::xna
```csharp title="PintorDeModelos.cs" plain=true part=true
        // Entre dos superficies se queda la que está más cerca. Sin esto, gana la última que dibujas.
        tarjeta.DepthStencilState = DepthStencilState.Default;
        Vector3 luna = MiEscena.Luna;
        for (int i = 0; i < shaders.Length; i++)
        {
            // Todos los modelos reciben los mismos valores: la cámara, la luna y los dos relojes.
            EffectParameterCollection valores = shaders[i].Parameters;
            Pintor.Escribir(valores["Datos_ViewProjection"], ataque.Vista);
            Pintor.Escribir(valores["Datos_CameraPosition"], ataque.Posicion);
            Pintor.Escribir(valores["Datos_Luna"], [luna.X, luna.Y, luna.Z, 0f]);
            valores["Datos_Time"]?.SetValue(ataque.Segundos);
            valores["Datos_Hora"]?.SetValue(ataque.Hora);
            valores["Datos_Filas"]?.SetValue(-1f);

            shaders[i].CurrentTechnique.Passes[0].Apply();
            tarjeta.SetVertexBuffer(vertices[i]);
            tarjeta.DrawPrimitives(PrimitiveType.TriangleList, 0, vertices[i].VertexCount / 3);
        }
```
:::

:::unity
```csharp title="Assets/PintorDeModelos.cs" plain=true part=true
        ordenes.SetRenderTarget(destino);
        ordenes.ClearRenderTarget(true, true, Color.black);
        System.Numerics.Vector3 luna = MiEscena.Luna;
        for (int i = 0; i < materiales.Length; i++)
        {
            // Todos los modelos reciben los mismos valores: la cámara, la luna y los dos relojes.
            Material material = materiales[i];
            Pintor.EscribirMatriz(material, "Datos_Vista", ataque.Vista);
            material.SetVector("Datos_CameraPosition", new Vector4(ataque.Posicion[0], ataque.Posicion[1], ataque.Posicion[2], 1f));
            material.SetVector("Datos_Luna", new Vector4(luna.X, luna.Y, luna.Z, 0f));
            material.SetFloat("Datos_Time", ataque.Segundos);
            material.SetFloat("Datos_Hora", ataque.Hora);
            material.SetFloat("Datos_Filas", SystemInfo.graphicsUVStartsAtTop ? -1f : 1f);

            // Direct3D, Metal y Vulkan guardan la profundidad al revés en Unity: 1 cerca y 0 lejos.
            if (SystemInfo.usesReversedZBuffer) material.SetVector("Datos_VistaZ", material.GetVector("Datos_VistaW") - material.GetVector("Datos_VistaZ"));
            ordenes.DrawMesh(mallas[i], Matrix4x4.identity, material, 0, 0);
        }
```
:::

:::silknet raylib xna unity
> [!SCENE] alpha
:::

:::godot
> [!SCENE] cameras
:::

:::godot
En Godot no pides tú esa imagen: cada `Camera3D` ya tiene la suya. Por eso el pase 0 es una escena 3D pequeña, con los modelos y dos cámaras que miran desde el mismo sitio. Una llena la imagen de color. La otra llena la de distancia:

```gdscript tab="GDScript" title="JuegoGodot/pintor_de_modelos.gd"
	for i in 2:
		var imagen := SubViewport.new()
		imagen.use_hdr_2d = true
		imagen.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		var camara := Camera3D.new()
		camara.fov = 45.0
		camara.near = 0.05
		camara.far = 100.0
		camara.current = true
		add_child(imagen)
		imagen.add_child(camara)
		_imagenes.append(imagen)
		_camaras.append(camara)

	# Un triángulo que tapa la imagen. Su shader convierte la profundidad en distancia.
	var suyo := ShaderMaterial.new()
	suyo.shader = load("res://distancia.gdshader")
	_colocar(Pintor.crear_triangulo(), suyo).layers = CAPA_DISTANCIA
	_camaras[0].cull_mask &= ~CAPA_DISTANCIA
```

```csharp tab="C#" title="JuegoGodot/PintorDeModelos.cs" plain=true part=true
        for (int i = 0; i < 2; i++)
        {
            imagenes[i] = new SubViewport { UseHdr2D = true, RenderTargetUpdateMode = SubViewport.UpdateMode.Always };
            camaras[i] = new Camera3D { Fov = 45f, Near = 0.05f, Far = 100f, Current = true };
            AddChild(imagenes[i]);
            imagenes[i].AddChild(camaras[i]);
        }

        // Un triángulo que tapa la imagen. Su shader convierte la profundidad en distancia.
        var distancia = new ShaderMaterial { Shader = GD.Load<Shader>("res://distancia.gdshader") };
        AddChild(new MeshInstance3D { Mesh = Pintor.CrearTriangulo(), MaterialOverride = distancia, CustomAabb = Todo, Layers = CapaDistancia });
        camaras[0].CullMask &= ~CapaDistancia;
```

Un material `spatial` de Godot no puede escribir la distancia en el alfa y ser opaco a la vez. La segunda cámara lo resuelve: `distancia.gdshader` lee la profundidad que Godot ya ha guardado y la convierte en metros.

```glsl title="JuegoGodot/distancia.gdshader"
shader_type spatial;
render_mode unshaded, fog_disabled, depth_test_disabled, depth_draw_never;

// La distancia desde la cámara hasta lo que se ve en cada pixel. Sale de la profundidad que Godot ya guardó.
uniform sampler2D profundidad : hint_depth_texture, filter_nearest, repeat_disable;

void vertex() {
	POSITION = vec4(VERTEX.xy, 1.0, 1.0);  // un triángulo que tapa la imagen
}

void fragment() {
	vec4 punto = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2.0 - 1.0, texture(profundidad, SCREEN_UV).x, 1.0);
	float distancia = length(punto.xyz / punto.w);
	ALBEDO = vec3(distancia > 50.0 ? 1000.0 : distancia);  // el cielo está lejos: para los pases, no hay nada ahí
}
```

Después, el shader `Unir` junta las dos en una sola imagen: el color de la primera y la distancia de la segunda. Desde ahí, los demás pases son los de siempre.
:::

:::silknet raylib xna unity
No confundas la imagen de profundidad con el alfa. La primera decide qué superficie se queda, y después nadie la lee. El alfa guarda la distancia en metros, y la leen los pases 1, 2 y 3.
:::

> [!SCENE] base

## La base de tus modelos

Los tres shaders de la escena hacen lo mismo al final del vértice: pasar un punto del mundo a la pantalla. Eso va en una clase base, y los tres heredan de ella:

:::silknet raylib xna
```csharp title="ShadersDelAtaque/Modelo.cs" part=true
public struct DatosModelo
{
    public mat4 ViewProjection;
    public vec4 CameraPosition;
    public vec4 Luna;          // la dirección hacia la luz de la noche
    public float Time;         // el reloj del ataque
    public float Hora;         // el reloj del mundo: no se para nunca
    public float Filas;        // el sentido de la altura en las imágenes de tu motor
}

// La base de los shaders que dibujan modelos.
public abstract class Modelo
{
    [uniform, layout(0, 0)]
    protected DatosModelo Datos;

    protected PixelModelo Colocar(vec3 punto, vec3 normal, vec2 dato)
    {
        PixelModelo pixel;
        pixel.Punto = punto;
        pixel.Normal = normal;
        pixel.Dato = dato;
        vec4 lugar = Datos.ViewProjection * new vec4(punto, 1f);

        // La altura pasa por Uv, como en Cubrir: así, esta imagen queda en el mismo sentido que las demás.
        vec2 uv = EnLaImagen(new vec2(lugar.X, lugar.Y));
        pixel.Pantalla = new vec4(lugar.X, (uv.Y * 2f - 1f) * Datos.Filas, lugar.Z, lugar.W);
        return pixel;
    }

    // De -1 a 1 en la pantalla, de 0 a 1 en la imagen.
    private static vec2 EnLaImagen(vec2 p)
    {
        return new vec2(p.X, p.Y) * 0.5f + 0.5f;
    }
```
:::

:::unity
```csharp title="ShadersDelAtaque/Modelo.cs" part=true
public struct DatosModelo
{
    public vec4 VistaX;
    public vec4 VistaY;
    public vec4 VistaZ;
    public vec4 VistaW;
    public vec4 CameraPosition;
    public vec4 Luna;          // la dirección hacia la luz de la noche
    public float Time;         // el reloj del ataque
    public float Hora;         // el reloj del mundo: no se para nunca
    public float Filas;        // el sentido de la altura en las imágenes de tu motor
}

// La base de los shaders que dibujan modelos.
public abstract class Modelo
{
    [uniform, layout(0, 0)]
    protected DatosModelo Datos;

    protected PixelModelo Colocar(vec3 punto, vec3 normal, vec2 dato)
    {
        PixelModelo pixel;
        pixel.Punto = punto;
        pixel.Normal = normal;
        pixel.Dato = dato;
        // Una matriz por un vector: cada número del resultado sale de una fila.
        vec4 p = new vec4(punto, 1f);
        vec4 lugar = new vec4(dot(Datos.VistaX, p), dot(Datos.VistaY, p), dot(Datos.VistaZ, p), dot(Datos.VistaW, p));

        // La altura pasa por Uv, como en Cubrir: así, esta imagen queda en el mismo sentido que las demás.
        vec2 uv = EnLaImagen(new vec2(lugar.X, lugar.Y));
        pixel.Pantalla = new vec4(lugar.X, (uv.Y * 2f - 1f) * Datos.Filas, lugar.Z, lugar.W);
        return pixel;
    }

    // De -1 a 1 en la pantalla, de 0 a 1 en la imagen.
    private static vec2 EnLaImagen(vec2 p)
    {
        return new vec2(p.X, p.Y) * 0.5f + 0.5f;
    }
```
:::

:::godot
```csharp title="ShadersDelAtaque/Modelo.cs" part=true
public struct DatosModelo
{
    public mat4 ViewProjection;
    public vec4 CameraPosition;
    public vec4 Luna;          // la dirección hacia la luz de la noche
    public float Time;         // el reloj del ataque
    public float Hora;         // el reloj del mundo: no se para nunca
    public float Filas;        // el sentido de la altura en las imágenes de tu motor
}

// La base de los shaders que dibujan modelos.
public abstract class Modelo
{
    [uniform, layout(0, 0)]
    protected DatosModelo Datos;

    protected PixelModelo Colocar(vec3 punto, vec3 normal, vec2 dato)
    {
        PixelModelo pixel;
        pixel.Punto = punto;
        pixel.Normal = normal;
        pixel.Dato = dato;
        vec4 lugar = Datos.ViewProjection * new vec4(punto, 1f);

        // La altura pasa por Uv, como en Cubrir: así, esta imagen queda en el mismo sentido que las demás.
        vec2 uv = EnLaImagen(new vec2(lugar.X, lugar.Y));
        pixel.Pantalla = new vec4(lugar.X, (uv.Y * 2f - 1f) * Datos.Filas, lugar.Z, lugar.W);
        return pixel;
    }

    // De -1 a 1 en la pantalla, de 0 a 1 en la imagen.
    private static vec2 EnLaImagen(vec2 p)
    {
        return new vec2(p.X, p.Y) * 0.5f + 0.5f;
    }
```
:::

`Colocar` hace la cuenta que ya conoces: la matriz por el punto. Después cambia el sentido de la altura con `Filas`, el número del capítulo 23. Así la imagen de los modelos queda en el mismo sentido que las demás.

:::godot
En Godot la cámara hace esa cuenta por ti. Al cargar el shader, el pintor cambia una línea: escribe el punto en `VERTEX`, y Godot lo lleva a la pantalla.
:::

:::unity
Dos detalles de Unity. La matriz viaja en cuatro filas, y cada número del resultado sale de una de ellas. Y con Direct3D, Metal o Vulkan, Unity guarda la profundidad al revés: 1 cerca y 0 lejos. Por eso el pintor cambia `VistaZ` antes de enviarla.
:::

> [!SCENE] clocks

Fíjate en que hay **dos relojes**. `Time` es el del ataque: espera en 0 y vuelve a 0. `Hora` es el del mundo, y no se para. Sin el segundo, la nieve se quedaría quieta en el aire hasta que lanzaras el ataque.

> [!SCENE] material

## Un shader, tres materiales

`Templo` dibuja el suelo, las columnas, las montañas, la espada y el cielo de una vez. El octavo número del vértice le dice qué es cada cosa.

Empieza por la piedra. **¿Qué quiero?** Losas con nieve. **¿Dónde se queda la nieve?** En lo que mira hacia arriba. ¿Y qué número dice hacia dónde mira una superficie? La altura de su normal:

| Superficie | `n.Y` | `smoothstep(0.55, 0.8, n.Y)` |
| --- | --- | --- |
| Lado de una columna | 0.01 | 0 |
| Ladera de una montaña | 0.69 | 0.59 |
| Parte de arriba de un escalón | 1 | 1 |

Es la misma cuenta que usaste en el terreno del capítulo 9 y en la nieve del 12. Un ruido la multiplica, para que queden zonas de piedra a la vista:

```csharp title="ShadersDelAtaque/Templo.cs" part=true
    // Losas de piedra con nieve encima: la nieve solo se queda en lo que mira hacia arriba.
    private static vec4 Piedra(vec3 punto, vec3 n)
    {
        vec3 lugar = punto * 1.6f + 0.37f;
        vec3 junta = abs(fract(lugar) - 0.5f);
        vec3 lados = smoothstep(new vec3(0.465f), new vec3(0.495f), junta) * (1f - smoothstep(new vec3(0.5f), new vec3(0.9f), abs(n)));
        lados = lados * step(length(new vec2(punto.X, punto.Z)), 12f);    // las montañas no tienen losas
        float ruido = Ruido.Capas(punto * 5f, 4);
        float tono = (0.06f + 0.08f * Ruido.Azar(floor(lugar)) + 0.1f * ruido) * (1f - 0.7f * max(lados.X, max(lados.Y, lados.Z)));
        float nieve = smoothstep(0.55f, 0.8f, n.Y) * smoothstep(0.42f, 0.56f, Ruido.Capas(punto * 1.3f + 7f, 3) + 0.12f * ruido);
        vec3 piedra = new vec3(0.8f, 0.92f, 1.1f) * tono;

        // Junto a la roca de la espada llega menos luz y no se posa la nieve.
        float tapado = 1f - smoothstep(0.2f, 0.75f, length(new vec2(punto.X, punto.Z)));
        tapado = tapado * step(punto.Y, -0.88f);
        nieve = nieve * (1f - tapado);
        piedra = piedra * (1f - tapado * 0.7f);
        vec3 blanca = new vec3(0.4f, 0.48f, 0.58f);
        return new vec4(mix(piedra, blanca, nieve), nieve);
    }
```

El metal es más corto. Un metal pulido casi no tiene color propio: enseña lo que tiene alrededor. Lo que tiene alrededor es la noche, y la noche ya es una función, `Noche`. Basta con preguntarle en la dirección del reflejo:

```csharp title="ShadersDelAtaque/Templo.cs" part=true
            if (pixel.Dato.Y > 0.5f && pixel.Punto.Y > -0.41f)
            {
                float borde = pow(1f - Saturar(dot(n, v)), 4f);
                float brillo = pow(Saturar(dot(n, normalize(luna + v))), 60f);
                vec3 metal = new vec3(0.62f, 0.68f, 0.78f);
                luz = metal * (Noche(reflect(v * -1f, n), Datos.Hora) * (0.7f + borde) + frio * (cara * 0.25f + brillo * 3f));
            }
```

El cielo usa la misma función en la dirección de la mirada. Su distancia es 1000, y los pases ya saben que más allá de 500 no hay nada que iluminar.

> [!SCENE] jumps

## Crecer a saltos

Vuelve a la palabra de la frase. **¿Qué es crecer a saltos, dicho con números?** Que el avance no sube como el tiempo. Se mueve un instante y espera.

Divide el tiempo de la carga en cuatro partes. `a` va de 0 a 4. Su parte entera dice en qué salto estás, y su parte decimal dice cuánto llevas dentro de él:

```csharp title="ShadersDelAtaque/Plan.cs" part=true
    // Crece en cuatro saltos: se mueve un instante y espera. 0 al empezar, 1 al terminar.
    public static float Saltos(float t)
    {
        float a = Avance(t, 0f, 2.9f) * 4f;
        return (floor(a) + smoothstep(0f, 0.3f, fract(a)) * step(a, 3.999f)) / 4f;
    }
```

| Segundo | `a` | Entera | Decimal | `smoothstep(0, 0.3, decimal)` | `Saltos` |
| --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 0 | 0 |
| 0.11 | 0.15 | 0 | 0.15 | 0.51 | 0.13 |
| 0.22 | 0.3 | 0 | 0.3 | 1 | 0.25 |
| 0.6 | 0.83 | 0 | 0.83 | 1 | 0.25 |
| 0.83 | 1.14 | 1 | 0.14 | 0.47 | 0.37 |
| 2.9 | 4 | 4 | 0 | 0 | 1 |

Entre 0.22 y 0.72 segundos no pasa nada: el hielo espera. Después da otro salto. La energía usa el cuadrado de esta curva, así que cada salto es más fuerte que el anterior: 0.06, 0.25, 0.56 y 1.

**¿Cuántos shaders tienes que tocar para que el círculo, la luz y el aire también vayan a saltos?** Ninguno. Todos preguntan a `Plan.Carga`.

> [!SCENE] needles

## Las agujas de hielo

Hay 34 agujas, y cada una tiene siete trozos. Son 238 prismas iguales en la lista de triángulos, todos en el mismo sitio y con el mismo tamaño. Lo único que los distingue es el séptimo número, el de copia.

**¿Cómo sabe un trozo de qué aguja es?** Con una división:

| Copia | `copia / 7` | Aguja | Trozo |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 0, el de abajo |
| 6 | 0.86 | 0 | 6, la punta |
| 7 | 1 | 1 | 0 |
| 40 | 5.71 | 5 | 5 |

Con el número de aguja, cada una saca de `Suerte` su lugar, su inclinación, su altura y su grosor. Es la idea de `Fragmentos`, del capítulo 21: un número distinto para cada pieza, y todo lo demás sale de él.

```csharp title="ShadersDelAtaque/Hielo.cs" part=true
        float t = Plan.Reloj(Datos.Time);
        float cual = vertice.Uv.X;
        float aguja = floor((cual + 0.5f) / Trozos);
        float trozo = cual - aguja * Trozos;

        // Dónde nace la aguja y hacia dónde se inclina: hacia fuera.
        float vuelta = aguja * 2.3999632f + Suerte(aguja, 1f) * 0.5f;
        float lejos = 0.5f + 1.35f * sqrt(Suerte(aguja, 2f));
        vec3 fuera = new vec3(cos(vuelta), 0f, sin(vuelta));
        vec3 pie = fuera * lejos + new vec3(0f, -0.98f, 0f);
        vec3 eje = normalize(fuera * (0.25f + 0.55f * Suerte(aguja, 3f)) + new vec3(0f, 1f, 0f));

        // Las que están lejos del centro empiezan más tarde.
        float crece = Plan.Saltos(t - (lejos - 0.5f) * 0.35f);
        float alto = (0.35f + Suerte(aguja, 4f) * Suerte(aguja, 5f)) * crece;
        float grueso = (0.05f + 0.06f * Suerte(aguja, 6f)) * sqrt(crece);

        // El trozo en su sitio: más arriba, más estrecho.
        float h = (trozo + vertice.Position.Y) / Trozos;
        vec3 lado = normalize(cross(eje, new vec3(0.31f, 0.2f, 0.93f)));
        vec3 frente = cross(lado, eje);
        float ancho = grueso * (1f - h);
        vec3 aqui = eje * (h * alto) + (lado * vertice.Position.X + frente * vertice.Position.Z) * ancho;
        vec3 centro = eje * ((trozo + 0.5f) / Trozos * alto);
        vec3 n = normalize(lado * vertice.Normal.X + frente * vertice.Normal.Z + eje * (vertice.Normal.Y + grueso / max(alto, 0.01f) * (1f - abs(vertice.Normal.Y))));
```

Mira la línea de `crece`. Resta tiempo según la distancia al centro, así que las agujas de fuera saltan un poco más tarde. El frío sale de la espada, y ese pequeño retraso lo cuenta.

> [!SCENE] fly

### Y se rompen a la vez

En el segundo 3.3, cada trozo deja de pertenecer a su aguja. **¿Cómo se mueve algo que sale disparado en el aire?** Muy rápido al principio, y cada vez menos, porque el aire lo frena. A la vez, el peso lo baja.

```csharp title="ShadersDelAtaque/Hielo.cs" part=true
        // Desde el impacto, cada trozo vuela por su cuenta. El aire lo frena y el peso lo baja.
        float x = max(t - 3.3f, 0f);
        float fuerza = 1.6f + 3.4f * Suerte(cual, 7f);
        vec3 sale = normalize(pie + centro - Plan.Centro() + (new vec3(Suerte(cual, 8f), Suerte(cual, 9f), Suerte(cual, 10f)) - 0.5f) * 0.9f);
        vec3 vuela = sale * (fuerza * (1f - exp(-1.7f * x)) / 1.7f);
        float cae = 2.2f * Suerte(cual, 11f) * x - 2.4f * x * x;
        vec3 lugar = pie + centro + vuela + new vec3(0f, cae, 0f);
        float suelo = length(new vec2(lugar.X, lugar.Z)) < 2.35f ? -0.88f : -1.03f;
        lugar = new vec3(lugar.X, max(lugar.Y, min(suelo, pie.Y + centro.Y)), lugar.Z);
```

Este es un trozo que sale con fuerza 3 y suerte 0.5 para subir:

| Segundos desde el impacto | Se ha alejado | Ha subido o bajado |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0.1 | 0.28 | 0.09 |
| 0.5 | 1.01 | -0.05 |
| 1 | 1.44 | -1.3 |
| 2 | 1.71 | Ya está en el suelo |

Por mucho que esperes, nunca se aleja más de 1.76, que es la fuerza entre 1.7. Y un `max` impide que atraviese el suelo.

> [!SCENE] ice

### Hielo que deja ver

El hielo es casi transparente. Pero dibujar algo transparente es caro y tiene un orden complicado. **¿Qué necesita el ojo para creer que es hielo?** Ver luz a través de él, y verla en otra dirección.

Las agujas son opacas. En lugar de mirar lo que hay detrás, preguntan a `Noche` en la dirección que tendría la luz al cruzar el hielo:

```csharp title="ShadersDelAtaque/Hielo.cs" part=true
        // La luz atraviesa el hielo: lo que hay detrás se ve, pero en otra dirección.
        vec3 mira = v * -1f;
        vec3 dentro = Noche(normalize(mira - n * 0.45f), Datos.Hora);
        vec3 fuera = Noche(reflect(mira, n), Datos.Hora);
        vec3 azul = new vec3(0.25f, 0.62f, 0.9f);
        vec3 luz = azul * (dentro * 0.9f + 0.035f) + fuera * (0.12f + borde);
        luz += pow(Saturar(dot(n, normalize(Tres(Datos.Luna) + v))), 40f) * 0.8f;

        // Las burbujas y las grietas de dentro guardan la energía.
        float vena = Saturar(1f - abs(Ruido.Capas(pixel.Punto * 9f, 3) * 2f - 1f) * 6f);
        float energia = Plan.Carga(t) * 1.4f + Plan.Golpe(t) * 5f + Plan.Calor(t) * 0.25f;
        luz += new vec3(0.2f, 0.6f, 1f) * (energia * (0.14f + vena * 0.6f + borde * 0.9f));
```

Las venas son la línea donde un ruido vale 0.5. Ahí la cuenta da 1, y a los lados baja enseguida a 0. La energía las enciende durante la carga y las deja casi blancas en el impacto.

> [!SCENE] snow

## Nieve que siente el golpe

La nieve son 420 cuadros, y es la idea de `Cenizas`, del capítulo 22, con otro peso. Cada copo baja, y al llegar al suelo empieza otra vez arriba. Eso lo hace `fract`, que se queda con la parte decimal:

| `Hora` | `0.4 + Hora * 0.1` | Decimal | Altura: `2.2 - 3.2 * decimal` |
| --- | --- | --- | --- |
| 0 | 0.4 | 0.4 | 0.92 |
| 5 | 0.9 | 0.9 | -0.68 |
| 6 | 1 | 0 | 2.2: otra vez arriba |

Cuando llega el impacto, el golpe aparta los copos. Los que están cerca se mueven más, porque la distancia al cuadrado está en el divisor:

```csharp title="ShadersDelAtaque/Nieve.cs" part=true
        // El golpe la aparta y después vuelve a su camino.
        vec3 sale = centro - Plan.Centro();
        float x = max(t - 3.3f, 0f);
        float empuje = (1f - exp(-5f * x)) * exp(-0.7f * x) * 2.2f;
        centro += sale * (empuje / (0.6f + dot(sale, sale)));
```

Es un detalle pequeño, y une el ataque con el mundo. Una explosión que no mueve nada parece dibujada encima.

> [!SCENE] frost

## Escarcha en el suelo

El pase 1 ocupa el lugar de `HuellaDelAtaque`. Recibe lo mismo y entrega lo mismo, así que puedes cambiar uno por otro sin tocar nada más.

**¿Qué necesito?** Saber qué puntos del suelo están helados. Con la distancia del alfa recuperas el punto, y su distancia al centro dice si el frío ya ha llegado:

```csharp title="ShadersDelAtaque/Escarcha.cs" part=true
        // El borde avanza con los saltos, y el ruido hace que no sea un círculo perfecto.
        float llega = Plan.Saltos(t) * Ajustes.Radio * (0.75f + 0.5f * Ruido.Capas(new vec3(punto.X * 2f, 3f, punto.Z * 2f), 3));
        float cubre = (1f - smoothstep(llega - 0.12f, llega, r)) * step(punto.Y, -0.85f) * step(escena.W, 500f) * (1f - Plan.Calma(t));
        if (cubre > 0.001f)
        {
            float ramas = Ramas(new vec2(punto.X + punto.Y, punto.Z + punto.Y) * Ajustes.Detalle);
            float frente = exp(-abs(r - llega) * 14f) * Plan.Carga(t);
            float viva = Plan.Carga(t) * 0.5f + Plan.Golpe(t) + Plan.Calor(t) * 0.12f;
            vec3 hielo = new vec3(0.3f, 0.7f, 1f);
            color = mix(color, new vec3(0.1f, 0.17f, 0.25f), cubre * (0.35f + 0.4f * ramas));
            color += hielo * (cubre * (ramas * viva + frente * 1.5f) * Ajustes.Brillo);
        }
```

**¿Y las ramas?** Es la misma idea de las venas del hielo: la línea donde el ruido vale 0.5. Aquí se suman tres tamaños. Entre uno y otro, el punto se gira y se multiplica por 2, para que las líneas no caigan unas sobre otras:

```csharp title="ShadersDelAtaque/Escarcha.cs" part=true
    // Ramas: líneas finas donde el ruido vale 0.5, en tres tamaños.
    private static float Ramas(vec2 p)
    {
        float suma = 0f;
        float fuerza = 0.6f;
        for (int i = 0; i < 3; i++)
        {
            float ruido = Ruido.Suave(new vec3(p.X, 4f + (float)i, p.Y));
            suma += (1f - smoothstep(0f, 0.16f, abs(ruido - 0.5f))) * fuerza;
            p = new vec2(p.X * 1.6f - p.Y * 1.2f, p.X * 1.2f + p.Y * 1.6f);
            fuerza *= 0.7f;
        }
        return clamp(suma, 0f, 1f);
    }
```

![El suelo helado con sus ramas, el impacto con los trozos en el aire, y el vapor que queda](../../assets/production/es/hielo-detalle.jpg)

> [!SCENE] values

## Los demás pases: solo números

Ya tienes la escena y la huella. Lo que falta se hace en la lista de pases, sin abrir ningún shader:

:::godot
```gdscript tab="GDScript" title="JuegoGodot/ataque.gd"
	# 0: tu escena. No es un triángulo: son los modelos de mi_escena.gd.
	{shader = "Templo", modelos = true, lee = {}, valores = {}},

	# 1, 2 y 3: el ataque sobre la escena.
	{shader = "Escarcha", desde = 0.0001, hasta = 7.8, lee = {Imagen = 0}, valores = {InverseViewProjection = null, CameraPosition = null,
		Radio = 2.6, Detalle = 2.4, Brillo = 1.6, Vapor = 0.9}},
	{shader = "LuzDelAtaque", desde = 0.0001, hasta = 7.8, lee = {Imagen = 1}, valores = {InverseViewProjection = null, CameraPosition = null,
		Tinte = Vector4(0.22, 0.62, 1, 1), Brillo = 3.4, Niebla = 0.35, Circulo = 4.0}},
	{shader = "OndaDeChoque", desde = 3.3, hasta = 5.0, lee = {Imagen = 2}, valores = {ViewProjection = null, InverseViewProjection = null, CameraPosition = null,
		Tinte = Vector4(0.22, 0.62, 1, 1), Doblar = 0.16, Brillo = 5.0, Pilar = 10.0}},
```

```csharp tab="C#" title="JuegoGodot/Ataque.cs" plain=true part=true
        // 0: tu escena. No es un triángulo: son los modelos de MiEscena.cs.
        new("Templo") { Modelos = true },

        // 1, 2 y 3: el ataque sobre la escena.
        new("Escarcha")
        {
            Desde = 0.0001f, Hasta = 7.8f,
            Lee = new[] { ("Imagen", 0) },
            Valores = new[] { Inversa, Camara, new Valor("Radio", 2.6f), new Valor("Detalle", 2.4f), new Valor("Brillo", 1.6f), new Valor("Vapor", 0.9f) },
        },
        new("LuzDelAtaque")
        {
            Desde = 0.0001f, Hasta = 7.8f,
            Lee = new[] { ("Imagen", 1) },
            Valores = new[] { Inversa, Camara, new Valor("Tinte", 0.22f, 0.62f, 1f, 1f), new Valor("Brillo", 3.4f), new Valor("Niebla", 0.35f), new Valor("Circulo", 4f) },
        },
        new("OndaDeChoque")
        {
            Desde = 3.3f, Hasta = 5f,
            Lee = new[] { ("Imagen", 2) },
            Valores = new[] { DeLaVista, Inversa, Camara, new Valor("Tinte", 0.22f, 0.62f, 1f, 1f), new Valor("Doblar", 0.16f), new Valor("Brillo", 5f), new Valor("Pilar", 10f) },
        },
```
:::

:::silknet raylib xna
```csharp title="Ataque.cs" plain=true part=true
        // 0: tu escena. No es un triángulo: son los modelos de MiEscena.cs.
        new("Templo") { Modelos = true },

        // 1, 2 y 3: el ataque sobre la escena.
        new("Escarcha")
        {
            Desde = 0.0001f, Hasta = 7.8f,
            Lee = new[] { ("Imagen", 0) },
            Valores = new[] { Inversa, Camara, new Valor("Radio", 2.6f), new Valor("Detalle", 2.4f), new Valor("Brillo", 1.6f), new Valor("Vapor", 0.9f) },
        },
        new("LuzDelAtaque")
        {
            Desde = 0.0001f, Hasta = 7.8f,
            Lee = new[] { ("Imagen", 1) },
            Valores = new[] { Inversa, Camara, new Valor("Tinte", 0.22f, 0.62f, 1f, 1f), new Valor("Brillo", 3.4f), new Valor("Niebla", 0.35f), new Valor("Circulo", 4f) },
        },
        new("OndaDeChoque")
        {
            Desde = 3.3f, Hasta = 5f,
            Lee = new[] { ("Imagen", 2) },
            Valores = new[] { DeLaVista, Inversa, Camara, new Valor("Tinte", 0.22f, 0.62f, 1f, 1f), new Valor("Doblar", 0.16f), new Valor("Brillo", 5f), new Valor("Pilar", 10f) },
        },
```
:::

:::unity
```csharp title="Assets/Ataque.cs" plain=true part=true
        // 0: tu escena. No es un triángulo: son los modelos de MiEscena.cs.
        new("Templo") { Modelos = true },

        // 1, 2 y 3: el ataque sobre la escena.
        new("Escarcha")
        {
            Desde = 0.0001f, Hasta = 7.8f,
            Lee = new[] { ("Imagen", 0) },
            Valores = new[] { Inversa, Camara, new Valor("Radio", 2.6f), new Valor("Detalle", 2.4f), new Valor("Brillo", 1.6f), new Valor("Vapor", 0.9f) },
        },
        new("LuzDelAtaque")
        {
            Desde = 0.0001f, Hasta = 7.8f,
            Lee = new[] { ("Imagen", 1) },
            Valores = new[] { Inversa, Camara, new Valor("Tinte", 0.22f, 0.62f, 1f, 1f), new Valor("Brillo", 3.4f), new Valor("Niebla", 0.35f), new Valor("Circulo", 4f) },
        },
        new("OndaDeChoque")
        {
            Desde = 3.3f, Hasta = 5f,
            Lee = new[] { ("Imagen", 2) },
            Valores = new[] { DeLaVista, Inversa, Camara, new Valor("Tinte", 0.22f, 0.62f, 1f, 1f), new Valor("Doblar", 0.16f), new Valor("Brillo", 5f), new Valor("Pilar", 10f) },
        },
```
:::

Queda un color. En el ataque del dragón, la luz terminaba en naranja porque la piedra estaba caliente. Ese naranja estaba escrito dentro de `LuzDelAtaque`. Ahora lo pregunta: `Plan.Final()`. **Cuando un número habla de la idea, su sitio es `Plan`.** Así el próximo ataque no toca ese shader.

> [!SCENE] yours

## Pon tu modelo

Ahora te toca a ti. Exporta tu modelo desde Blender con **File > Export > Wavefront (.obj)**. Marca **Normals** y **Triangulated Mesh**, y elige **Y** en **Up Axis**.

:::silknet raylib xna
Guárdalo en la carpeta `Juego` con el nombre `espada.obj`, en el lugar del que hay.
:::

:::unity
Guárdalo como `Assets/Resources/espada.txt`. Con `.txt`, Unity lo trata como un texto y `Malla.Obj` puede leerlo.
:::

:::godot
Guárdalo en `JuegoGodot` con el nombre `espada.txt`. Con `.txt`, Godot lo trata como un texto. Cuando exportes el juego, escribe `*.txt` en **Resources > Filters to export non-resource files**, para que el archivo vaya dentro.
:::

Después ajusta tres números en `MiEscena`: dónde está el pie, el tamaño y el giro.

:::godot
```gdscript tab="GDScript" title="JuegoGodot/mi_escena.gd"
	# Tu modelo.
	malla.obj(espada, Vector3(0, -0.94, 0), 1.75, 0.5, METAL)
```

```csharp tab="C#" title="JuegoGodot/MiEscena.cs" plain=true part=true
        // Tu modelo.
        malla.Obj(espada, new Vector3(0f, -0.94f, 0f), 1.75f, 0.5f, Metal);
```
:::

:::silknet raylib xna
```csharp title="MiEscena.cs" plain=true part=true
        // Tu modelo.
        malla.Obj(espada, new Vector3(0f, -0.94f, 0f), 1.75f, 0.5f, Metal);
```
:::

:::unity
```csharp title="Assets/MiEscena.cs" plain=true part=true
        // Tu modelo.
        malla.Obj(espada, new Vector3(0f, -0.94f, 0f), 1.75f, 0.5f, Metal);
```
:::

| Lo que ves | Qué cambias |
| --- | --- |
| Es enorme o no se ve | El tamaño: 1.75 multiplica las medidas del archivo |
| Está hundido o flota | El segundo número del pie |
| Mira hacia otro lado | El giro, en radianes: 3.14 es media vuelta |
| Parece hecho de caras planas | Exporta con las normales suaves |
| La luz sale de otro sitio | `Plan.Centro` |
| La parte de abajo sale de piedra | El -0.41 de `Templo`: por debajo, el modelo es roca |

Esta escena tiene 10 900 triángulos. Un modelo de 50 000 también vale. Pero el shader del vértice trabaja una vez por cada esquina de cada triángulo, así que mide el pase 0 después de cambiarlo.

> [!SCENE] check

## Antes de darlo por terminado

Un ataque está listo cuando todas estas respuestas son «sí». Cada una se comprueba con algo que ya tienes:

| Pregunta | Cómo lo compruebas | Capítulo |
| --- | --- | --- |
| ¿Se entiende sin sonido y sin explicación? | Enséñaselo a alguien y pregúntale qué ha pasado | 19 |
| ¿Todo sale del mismo punto y con el mismo color? | Busca números de posición y color fuera de `Plan` | 19 |
| ¿El golpe se nota más que la carga? | Para el tiempo en 3.1 y en 3.4 | 21 |
| ¿Cabe en el presupuesto? | El total de milisegundos, en el momento más caro | 24 |
| ¿Tiene una versión barata? | Los cuatro niveles de calidad | 24 |
| ¿Están limpias todas las imágenes? | `V` y `B`: ni azul ni rosa en ningún pase | 25 |
| ¿Se ve bien al cambiar el tamaño de la ventana? | Arrastra una esquina | 23 |
| ¿Vuelve todo a su sitio? | Compara el segundo 7.9 con el 0 | 22 |

> [!SCENE] try

## Retos

1. **El tuyo.** Escribe una frase, responde las tres preguntas y haz tu ataque. Empieza por `Plan`, sigue con los números de la lista y deja los shaders nuevos para el final.
2. Haz que las agujas lejanas se rompan un poco más tarde que las cercanas. ¿Qué número tienes que restar a `t`, y en qué línea?
3. Cambia `Saltos` para que haya seis saltos en lugar de cuatro. Hay tres números que cambian. ¿Cuáles? ¿Se entiende mejor o peor el ataque?
4. Un ataque de fuego necesita aire caliente, que sube y dobla la imagen. ¿Qué pase de la lista ya sabe doblar la imagen? ¿Qué le preguntarías a `Plan`?

## Explícalo tú

Explica por qué `OndaDeChoque` funciona en los dos ataques sin cambiar una línea, y qué tendría que pasar para que dejara de funcionar.

> [!SCENE] end

## Lo que sabes hacer

Empezaste con un color en la pantalla. Ahora puedes hacer este camino entero:

1. Escribir una idea en una frase, y sacar de ella un punto, un color y un tiempo.
2. Convertir cada palabra en una curva o en una cuenta.
3. Preguntar «¿qué necesito?, ¿y para eso?» hasta llegar a algo que ya sabes hacer.
4. Repartir el trabajo en pases, donde cada uno recibe una imagen y entrega otra.
5. Llevarlo a un motor, medirlo y encontrar lo que falla.

El efecto que quieres hacer mañana no está en este tutorial. El camino para llegar a él, sí.
