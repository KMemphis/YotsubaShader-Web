---
title: Presupuesto y niveles de calidad
summary: Mide cuánto tarda cada pase, quita el trabajo que nadie ve y deja que el juego elija la calidad.
order: 24
routes: true
---

> [!SCENE] intro

**El problema:** el ataque va bien en tu ordenador. Pero quien juega tiene otra tarjeta gráfica. Si la suya es cuatro veces más lenta, tu imagen de 15 milisegundos tarda 60, y el juego va a saltos.

Bajar todo «un poco» no arregla nada, porque no sabes qué tarda. Primero mides y después decides.

En este capítulo haces tres cosas:

- Mides los milisegundos de cada pase.
- Quitas el trabajo que no se ve.
- Creas cuatro niveles de calidad, y el juego baja de nivel él solo.

> [!SCENE] budget

## Cuánto tiempo tienes

**¿Qué necesito?** Un juego fluido. **¿Y para eso?** Que cada imagen esté lista a tiempo.

Una pantalla normal pide 60 imágenes en un segundo. Un segundo son 1000 milisegundos:

| Imágenes por segundo | Cuenta | Tiempo para cada una |
| --- | --- | --- |
| 30 | 1000 / 30 | 33.3 ms |
| 60 | 1000 / 60 | 16.7 ms |
| 120 | 1000 / 120 | 8.3 ms |

Esos 16.7 ms son para **todo**: los personajes, el mundo, las sombras, los menús y también tu ataque. El tiempo es un presupuesto, y se reparte antes de gastarlo. Este es un reparto posible:

| Parte | Tiempo |
| --- | --- |
| El mundo y los personajes | 10 ms |
| El ataque y el color | 4 ms |
| Lo que dejas libre | 2.7 ms |

La última fila es importante. Hay momentos con más enemigos y más luces. Si gastas los 16.7 en un momento tranquilo, no te queda nada para esos.

> [!SCENE] why

## Por qué no sirve un cronómetro

La primera idea es rodear `Dibujar` con un cronómetro. Prueba, y verás un número muy pequeño. Es falso.

**¿Por qué?** El procesador no dibuja. Escribe una lista de órdenes y sigue con lo suyo. La tarjeta gráfica las cumple **después**:

| Quién | Qué hace | Qué mide tu cronómetro |
| --- | --- | --- |
| El procesador | Escribe «dibuja este pase» | Esto |
| La tarjeta gráfica | Calcula millones de pixeles | Esto no |

Has medido cuánto tardas en pedir, no cuánto tarda el trabajo. Hay dos maneras de medir de verdad:

1. **Preguntar a la tarjeta.** Ella apunta la hora cuando empieza un pase y cuando termina.
2. **Repetir y esperar.** Dibujas el mismo pase muchas veces, esperas a que la tarjeta acabe, y divides.

:::silknet godot
{{engine}} permite la primera, que es la más directa.
:::
:::raylib xna unity
En {{engine}} usarás la segunda. Funciona en cualquier motor, porque solo necesita dibujar y esperar.
:::

> [!SCENE] project

## Descarga el proyecto y mide

Este es el proyecto del capítulo 23 con los cambios de este capítulo:

:::godot
```buttons
{{glsl: [GDScript](/assets/production/game/es/budget-godotgd-glsl.zip)}}
{{hlsl: [GDScript](/assets/production/game/es/budget-godotgd-hlsl.zip)}}
{{msl: [GDScript](/assets/production/game/es/budget-godotgd-msl.zip)}}
{{wgsl: [GDScript](/assets/production/game/es/budget-godotgd-wgsl.zip)}}
{{spirv: [GDScript](/assets/production/game/es/budget-godotgd-spirv.zip)}}
{{glsl: [C#](/assets/production/game/es/budget-godot-glsl.zip)}}
{{hlsl: [C#](/assets/production/game/es/budget-godot-hlsl.zip)}}
{{msl: [C#](/assets/production/game/es/budget-godot-msl.zip)}}
{{wgsl: [C#](/assets/production/game/es/budget-godot-wgsl.zip)}}
{{spirv: [C#](/assets/production/game/es/budget-godot-spirv.zip)}}
```
:::
:::monogame kni fna unity raylib silknet
```buttons
{{glsl: [Descargar el proyecto para {{engine}}](/assets/production/game/es/budget-{{route}}-glsl.zip)}}
{{hlsl: [Descargar el proyecto para {{engine}}](/assets/production/game/es/budget-{{route}}-hlsl.zip)}}
{{msl: [Descargar el proyecto para {{engine}}](/assets/production/game/es/budget-{{route}}-msl.zip)}}
{{wgsl: [Descargar el proyecto para {{engine}}](/assets/production/game/es/budget-{{route}}-wgsl.zip)}}
{{spirv: [Descargar el proyecto para {{engine}}](/assets/production/game/es/budget-{{route}}-spirv.zip)}}
```
:::

Se compila y se abre igual que el anterior:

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

Después abre la carpeta `JuegoGodot` con Godot y pulsa **Play** (`F5`).

En un Mac, elige antes el controlador que sabe medir. Abre **Project > Project Settings**, activa **Advanced Settings**, y en **Rendering > Rendering Device** pon `vulkan` en `Driver.macos`.
:::
:::unity
```bash
yotsuba compile ShadersDelAtaque/ShadersDelAtaque.csproj --target unity --output ../JuegoUnity/Assets/Resources
```

Copia los archivos de `JuegoUnity/Assets` en tu proyecto. Hay uno nuevo, `Calidad.cs`. `MiJuego` sigue en la cámara, y no tienes que tocar nada más.
:::

> [!SCENE] keys

:::unity
Tiene cinco teclas nuevas. El nombre del nivel se ve arriba a la izquierda:
:::
:::silknet raylib xna godot
Tiene cinco teclas nuevas. El nombre del nivel se ve en el título de la ventana:
:::

| Tecla | Qué hace |
| --- | --- |
| `M` | Mide los pases y escribe sus milisegundos en la consola |
| `1` | Calidad alta |
| `2` | Calidad media |
| `3` | Calidad baja |
| `4` | Calidad mínima |

Pulsa `I` para ir al impacto, haz la ventana grande y pulsa `M`.

:::silknet
> [!SCENE] m_silk

## Preguntar a la tarjeta

WebGPU guarda horas en una lista llamada `QuerySet`. Cada pase apunta dos: la del principio y la del final. **¿Cuánto tardó?** Parece fácil: final menos principio.

Pero la tarjeta no espera a que acabe un pase para empezar el siguiente. Adelanta la parte que puede, y luego espera. Mira tres pases seguidos:

| Pase | Empieza | Acaba | Final menos principio | Trabajo de verdad |
| --- | --- | --- | --- | --- |
| 0 | 0 | 7 | 7 | 7 |
| 1 | 0.5 | 7.5 | 7 | 0.5 |
| 2 | 0.6 | 8 | 7.4 | 0.5 |

El pase 1 no trabajó 7 ms. Estuvo esperando. **La idea:** su trabajo cuenta desde que el anterior acaba. Es el **mayor** de dos números: cuándo empieza él, y cuándo acaba el anterior.

Este es el medidor. Primero, lo que necesita:

```csharp title="Medidor.cs" plain=true part=true
// Mide los milisegundos de cada pase. La tarjeta apunta la hora cuando empieza un pase y cuando termina.
public sealed unsafe class Medidor
{
    private const int Repeticiones = 60;

    private readonly WebGPU wgpu;
    private readonly Device* tarjeta;
    private readonly Queue* cola;
    private readonly Wgpu extra;
    private readonly QuerySet* horas;
    private readonly Buffer* escritas, leidas;
    private readonly uint cuantas;
    private readonly List<double>[] tiempos;
    private int faltan;

    public Medidor(WebGPU wgpu, Device* tarjeta, Queue* cola, int pases)
    {
        this.wgpu = wgpu;
        this.tarjeta = tarjeta;
        this.cola = cola;
        wgpu.TryGetDeviceExtension(tarjeta, out extra);
        cuantas = (uint)pases * 2;
        horas = wgpu.DeviceCreateQuerySet(tarjeta, new QuerySetDescriptor { Type = QueryType.Timestamp, Count = cuantas });
        escritas = wgpu.DeviceCreateBuffer(tarjeta, new BufferDescriptor { Usage = BufferUsage.QueryResolve | BufferUsage.CopySrc, Size = cuantas * 8 });
        leidas = wgpu.DeviceCreateBuffer(tarjeta, new BufferDescriptor { Usage = BufferUsage.MapRead | BufferUsage.CopyDst, Size = cuantas * 8 });
        tiempos = new List<double>[pases];
    }

    public bool Midiendo => faltan > 0;

    public void Empezar()
    {
        for (int i = 0; i < tiempos.Length; i++) tiempos[i] = new List<double>();
        faltan = Repeticiones;
    }

    // Las dos horas del pase i: la del principio y la del final.
    public RenderPassTimestampWrites Horas(int i) =>
        new() { QuerySet = horas, BeginningOfPassWriteIndex = (uint)i * 2, EndOfPassWriteIndex = (uint)i * 2 + 1 };
```

Las horas están en la memoria de la tarjeta. Hay que copiarlas a un lugar que el procesador pueda leer, y esperar. Después, la resta:

```csharp title="Medidor.cs" plain=true part=true
    // Después de enviar las órdenes: espera a la tarjeta, copia las horas a un lugar que el procesador puede leer y resta.
    public void Leer(bool[] dibujados)
    {
        extra.DevicePoll(tarjeta, true, null);
        CommandEncoder* ordenes = wgpu.DeviceCreateCommandEncoder(tarjeta, null);
        wgpu.CommandEncoderResolveQuerySet(ordenes, horas, 0, cuantas, escritas, 0);
        wgpu.CommandEncoderCopyBufferToBuffer(ordenes, escritas, 0, leidas, 0, cuantas * 8);
        CommandBuffer* lista = wgpu.CommandEncoderFinish(ordenes, null);
        wgpu.QueueSubmit(cola, 1, &lista);

        bool listo = false;
        wgpu.BufferMapAsync(leidas, MapMode.Read, 0, cuantas * 8, new PfnBufferMapCallback((_, _) => listo = true), null);
        while (!listo) extra.DevicePoll(tarjeta, true, null);

        ulong* hora = (ulong*)wgpu.BufferGetConstMappedRange(leidas, 0, cuantas * 8);
        ulong anterior = 0;
        for (int i = 0; i < tiempos.Length; i++)
        {
            // Un pase puede empezar antes de que acabe el anterior, y esperar. Su trabajo cuenta desde que el anterior acaba.
            if (!dibujados[i]) continue;
            ulong empieza = Math.Max(hora[i * 2], anterior), acaba = Math.Max(hora[i * 2 + 1], empieza);
            tiempos[i].Add((acaba - empieza) / 1e6);    // las horas van en nanosegundos
            anterior = acaba;
        }
        wgpu.BufferUnmap(leidas);
        wgpu.CommandBufferRelease(lista);
        wgpu.CommandEncoderRelease(ordenes);

        if (--faltan == 0) Escribir();
    }
```

Una sola medida no es de fiar. Puede coincidir con otro programa que usa la tarjeta. Por eso mide 60 imágenes, ordena los números y se queda con **el del medio**:

```csharp title="Medidor.cs" plain=true part=true
    // El valor del medio: la mitad de las veces tardó menos y la otra mitad tardó más.
    private void Escribir()
    {
        double suma = 0;
        for (int i = 0; i < tiempos.Length; i++)
        {
            tiempos[i].Sort();
            double milisegundos = tiempos[i].Count > 0 ? tiempos[i][tiempos[i].Count / 2] : 0;
            suma += milisegundos;
            Console.WriteLine($"{i,2}  {Ataque.Pases[i].Shader,-16} {milisegundos:0.000} ms");
        }
        Console.WriteLine($"    Total            {suma:0.000} ms");
    }
}
```

Medir obliga a esperar, y eso también frena el juego. Por eso solo mide cuando pulsas `M`.
:::
:::raylib xna unity
> [!SCENE] m_repeat

## Repetir y esperar

**¿Qué necesito?** Que el cronómetro se pare cuando la tarjeta termina. **¿Y para eso?** Obligar al procesador a esperarla.
:::
:::raylib
OpenGL tiene una orden para esperar: `glFinish`. No vuelve hasta que la tarjeta ha terminado todo.
:::
:::xna
{{engine}} no tiene una orden para esperar. **¿Qué hago entonces?** Pedir algo que solo existe cuando la tarjeta termina: un pixel del resultado. `GetData` lo lee, y no vuelve hasta que está listo.
:::
:::unity
Unity no tiene una orden para esperar. **¿Qué hago entonces?** Pedir algo que solo existe cuando la tarjeta termina: un pixel del resultado. `AsyncGPUReadback` lo pide y `WaitForCompletion` lo espera.
:::
:::raylib xna unity

Pero esperar también cuesta tiempo, y ese tiempo se suma al del pase. **¿Cómo lo quito?** Con dos medidas y una resta:

| Medida | Qué contiene |
| --- | --- |
| Dibujar 1 vez | La espera + 1 pase |
| Dibujar 101 veces | La espera + 101 pases |
| La diferencia | 100 pases, sin la espera |

Con números: si 1 vez tarda 3 ms y 101 veces tardan 103 ms, la diferencia es 100. Entre 100 repeticiones, el pase tarda 1 ms. La espera ha desaparecido de la cuenta.
:::
:::raylib
```csharp title="Pintor.cs" plain=true part=true
    // Los milisegundos de cada pase. Primero lo dibuja una vez y después muchas: la diferencia es solo el pase.
    public void Medir(Ataque ataque, int ventanaAncho, int ventanaAlto)
    {
        Empezar();
        double suma = 0;
        for (int i = 0; i < programas.Length; i++)
        {
            if (!Ataque.Pases[i].Activo(ataque.Segundos) || Ataque.Pases[i].UnaVez) continue;
            Cronometrar(i, ataque, ventanaAncho, ventanaAlto, 1);    // la primera vez no cuenta: la tarjeta todavía prepara el shader
            double una = Cronometrar(i, ataque, ventanaAncho, ventanaAlto, 1);
            double muchas = Cronometrar(i, ataque, ventanaAncho, ventanaAlto, Repeticiones + 1);
            double milisegundos = (muchas - una) / Repeticiones;
            suma += milisegundos;
            Console.WriteLine($"{i,2}  {Ataque.Pases[i].Shader,-16} {milisegundos:0.000} ms");
        }
        Console.WriteLine($"    Total            {suma:0.000} ms");
        Terminar();
    }

    private double Cronometrar(int i, Ataque ataque, int ventanaAncho, int ventanaAlto, int veces)
    {
        Gl.Finish();
        var reloj = Stopwatch.StartNew();
        for (int n = 0; n < veces; n++)
        {
            DibujarPase(i, ataque, ventanaAncho, ventanaAlto);
            Gl.BindFramebuffer(pequena);    // cambiar de imagen obliga a terminar el dibujo anterior
            Gl.Viewport(1, 1);
            Gl.DrawArrays(Gl.Triangles, 3);
        }
        Gl.Finish();    // el procesador espera a la tarjeta
        return reloj.Elapsed.TotalMilliseconds;
    }
```
:::
:::xna
```csharp title="Pintor.cs" plain=true part=true
    // Los milisegundos de cada pase. Primero lo dibuja una vez y después muchas: la diferencia es solo el pase.
    public void Medir(Ataque ataque, int ventanaAncho, int ventanaAlto)
    {
        using var prueba = new RenderTarget2D(tarjeta, ventanaAncho, ventanaAlto, false, SurfaceFormat.HalfVector4, DepthFormat.None);
        double suma = 0;
        for (int i = 0; i < shaders.Length; i++)
        {
            if (!Ataque.Pases[i].Activo(ataque.Segundos) || Ataque.Pases[i].UnaVez) continue;
            RenderTarget2D destino = EsElUltimo(i) ? prueba : imagenes[i]!;
            Cronometrar(i, ataque, destino, 1);    // la primera vez no cuenta: la tarjeta todavía prepara el shader
            double una = Cronometrar(i, ataque, destino, 1);
            double muchas = Cronometrar(i, ataque, destino, Repeticiones + 1);
            double milisegundos = (muchas - una) / Repeticiones;
            suma += milisegundos;
            Console.WriteLine($"{i,2}  {Ataque.Pases[i].Shader,-16} {milisegundos:0.000} ms");
        }
        Console.WriteLine($"    Total            {suma:0.000} ms");
        tarjeta.SetRenderTarget(null);
    }

    private double Cronometrar(int i, Ataque ataque, RenderTarget2D destino, int veces)
    {
        var reloj = Stopwatch.StartNew();
        for (int n = 0; n < veces; n++)
        {
            tarjeta.SetRenderTarget(pequena);    // cambiar de imagen obliga a terminar el dibujo anterior
            DibujarPase(i, ataque, destino, destino.Width, destino.Height);
        }

        // Leer un pixel obliga al procesador a esperar a la tarjeta.
        tarjeta.SetRenderTarget(null);
        destino.GetData(0, new Rectangle(0, 0, 1, 1), unPixel, 0, 1);
        return reloj.Elapsed.TotalMilliseconds;
    }
```
:::
:::unity
```csharp title="Assets/Pintor.cs" plain=true part=true
    // Los milisegundos de cada pase. Primero lo dibuja una vez y después muchas: la diferencia es solo el pase.
    public void Medir(Ataque ataque, int ventanaAncho, int ventanaAlto)
    {
        var prueba = new RenderTexture(ventanaAncho, ventanaAlto, 0, RenderTextureFormat.ARGBHalf, RenderTextureReadWrite.Linear);
        var pequena = new RenderTexture(1, 1, 0);
        var texto = new StringBuilder();
        double suma = 0;
        for (int i = 0; i < materiales.Length; i++)
        {
            if (!Ataque.Pases[i].Activo(ataque.Segundos) || Ataque.Pases[i].UnaVez) continue;
            RenderTexture destino = EsElUltimo(i) ? prueba : imagenes[i];
            Cronometrar(i, ataque, destino, pequena, 1);    // la primera vez no cuenta: la tarjeta todavía prepara el shader
            double una = Cronometrar(i, ataque, destino, pequena, 1);
            double muchas = Cronometrar(i, ataque, destino, pequena, Repeticiones + 1);
            double milisegundos = (muchas - una) / Repeticiones;
            suma += milisegundos;
            texto.AppendLine($"{i,2}  {Ataque.Pases[i].Shader,-16} {milisegundos:0.000} ms");
        }
        Debug.Log($"{texto}    Total            {suma:0.000} ms");
        prueba.Release();
        pequena.Release();
    }

    private double Cronometrar(int i, Ataque ataque, RenderTexture destino, RenderTexture pequena, int veces)
    {
        ordenes.Clear();
        for (int n = 0; n < veces; n++)
        {
            // Cambiar de imagen obliga a terminar el dibujo anterior.
            ordenes.SetRenderTarget(pequena);
            ordenes.ClearRenderTarget(false, true, Color.black);
            DibujarPase(i, ataque, destino, destino.width, destino.height);
        }
        var reloj = Stopwatch.StartNew();
        Graphics.ExecuteCommandBuffer(ordenes);

        // Pedir un pixel y esperarlo obliga al procesador a esperar a la tarjeta.
        AsyncGPUReadback.Request(destino, 0, 0, 1, 0, 1, 0, 1).WaitForCompletion();
        return reloj.Elapsed.TotalMilliseconds;
    }
```
:::
:::raylib xna unity

Hay un detalle en `Cronometrar`: entre dos repeticiones dibuja en una imagen de un solo pixel. Sin ese cambio, algunas tarjetas ven que el último dibujo tapa a los demás, y solo calculan ese. Mediría menos de lo que tarda en el juego.

Ese cambio también cuesta algo: unos 0.05 ms. Por eso los pases muy pequeños nunca bajan de ese número.
:::
:::godot
> [!SCENE] m_godot

## Preguntar a la tarjeta

Godot ya sabe medir cada `SubViewport`. Solo hay que pedírselo, y esperar unas imágenes a que lleguen los números:

```gdscript tab="GDScript" title="JuegoGodot/pintor.gd"
# Godot apunta los milisegundos de cada SubViewport. El último pase está en la ventana.
func medir(encendido: bool) -> void:
	for i in Ataque.PASES.size():
		RenderingServer.viewport_set_measure_render_time(_vista(i), encendido)


func tiempos(ataque: Ataque) -> String:
	var suma := 0.0
	var texto := ""
	for i in Ataque.PASES.size():
		if not ataque.activo(Ataque.PASES[i]) or _hechos.has(i):
			continue
		var milisegundos := RenderingServer.viewport_get_measured_render_time_gpu(_vista(i))
		suma += milisegundos
		texto += "%2d  %-16s %.3f ms\n" % [i, Ataque.PASES[i].shader, milisegundos]
	return texto + "    Total            %.3f ms" % suma


func _vista(i: int) -> RID:
	return get_tree().root.get_viewport_rid() if _es_el_ultimo(i) else _imagenes[i].get_viewport_rid()
```

```csharp tab="C#" title="JuegoGodot/Pintor.cs"
    // Godot apunta los milisegundos de cada SubViewport. El último pase está en la ventana.
    public void Medir(bool encendido)
    {
        for (int i = 0; i < Ataque.Pases.Length; i++) RenderingServer.ViewportSetMeasureRenderTime(Vista(i), encendido);
    }

    public string Tiempos(Ataque ataque)
    {
        double suma = 0;
        string texto = "";
        for (int i = 0; i < Ataque.Pases.Length; i++)
        {
            if (!Ataque.Pases[i].Activo(ataque.Segundos) || hechos[i]) continue;
            double milisegundos = RenderingServer.ViewportGetMeasuredRenderTimeGpu(Vista(i));
            suma += milisegundos;
            texto += $"{i,2}  {Ataque.Pases[i].Shader,-16} {milisegundos:0.000} ms\n";
        }
        return texto + $"    Total            {suma:0.000} ms";
    }

    private Rid Vista(int i) => (imagenes[i] as Viewport ?? GetTree().Root).GetViewportRid();
```

Cada pase vive en su propio `SubViewport`, y por eso cada uno tiene su número. El último dibuja en la ventana, así que preguntas por la ventana.

El nodo principal espera 60 imágenes después de pulsar `M`. Las primeras medidas salen mal, porque la tarjeta todavía prepara los shaders.
:::

> [!SCENE] result

## Lee los números

Esto es lo que tarda cada pase en el segundo 3.36, con una ventana de 2560 × 1440, en un Mac con el chip M5:

| Pase | Shader | Tiempo |
| --- | --- | --- |
| 0 | `Escenario` | 11.41 ms |
| 1 | `HuellaDelAtaque` | 0.94 ms |
| 2 | `LuzDelAtaque` | 0.68 ms |
| 3 | `OndaDeChoque` | 0.75 ms |
| 4 a 7 | `BajarLuz` | 0.54 ms |
| 8 | `SumarLuz` | 1.57 ms |
| 11 | `ImagenDelAtaque` | 0.55 ms |
| | Total | 16.4 ms |

En tu ordenador saldrán otros números. Lo que importa es **el reparto**, y cambia poco de una tarjeta a otra.

La escena de prueba es lo más caro. En tu juego, ese lugar lo ocupa tu juego. Lo que has creado tú es todo lo demás: 5 ms. En el reparto tenías 4. Te pasas por 1.

Ahora ya sabes dónde mirar. `SumarLuz` es tu pase más lento: tarda el doble que `OndaDeChoque`. **¿Por qué?** Cuenta sus lecturas: nueve posiciones, en cuatro imágenes, son 36 lecturas en cada pixel. Más una de la escena, 37.

:::silknet godot
> [!NOTE]
> Cuando a la tarjeta le sobra tiempo, baja su velocidad para gastar menos energía. Entonces el mismo pase tarda más. Compara siempre medidas hechas con el mismo tamaño de ventana.
:::

> [!SCENE] pixels

## El coste son los pixeles

Un pase de pantalla completa hace la misma cuenta en cada pixel. **Si hay la mitad de pixeles, tarda la mitad.** Mira cuántos tiene cada imagen:

| Imagen | Cuenta | Pixeles |
| --- | --- | --- |
| 1920 × 1080 | 1920 · 1080 | 2.1 millones |
| 2560 × 1440 | 2560 · 1440 | 3.7 millones |
| 3840 × 2160 | 3840 · 2160 | 8.3 millones |

Una pantalla 4K tiene cuatro veces más pixeles que una de 1080. El mismo ataque, en la misma tarjeta, tarda cuatro veces más. La persona que compró una pantalla mejor tendría el juego más lento.

**¿Qué hago?** Poner un límite. Los pases calculan como mucho un número de filas, y el último estira el resultado hasta llenar la ventana.

> [!SCENE] levels

## Los cuatro niveles

Un nivel es ese límite, y nada más. En una ventana de 2560 × 1440:

| Nivel | Filas | Tamaño de las imágenes | Pixeles | Todos los pases | Sin la escena |
| --- | --- | --- | --- | --- | --- |
| Alta | 1440 | 2560 × 1440 | 3.7 millones | 16.4 ms | 5.0 ms |
| Media | 1080 | 1920 × 1080 | 2.1 millones | 9.6 ms | 3.1 ms |
| Baja | 720 | 1280 × 720 | 0.9 millones | 5.0 ms | 1.7 ms |
| Mínima | 540 | 960 × 540 | 0.5 millones | 3.8 ms | 1.2 ms |

Con el nivel medio, el ataque tarda 3.1 ms y ya cabe en los 4 que tenías.

El nivel mínimo tiene siete veces menos pixeles que el alto, pero no tarda siete veces menos. **¿Por qué?** El último pase siempre llena la ventana entera. Ese medio milisegundo no baja en ningún nivel.

**¿Por qué un límite y no «la mitad»?** La mitad de una pantalla 4K son 1080 filas, y se ve bien. La mitad de una pantalla pequeña son 400, y se ve borroso. Con un límite, cada nivel significa lo mismo en todas las pantallas.

![El mismo momento en los cuatro niveles](../../assets/production/es/niveles.jpg)

En el nivel mínimo, el borde del cristal tiene escalones y las líneas finas se rompen. La columna de luz casi no cambia: ya era suave, y una imagen suave se puede estirar.

:::godot
```gdscript tab="GDScript" title="JuegoGodot/calidad.gd"
class_name Calidad

# Cuánto trabaja la tarjeta gráfica. El jugador elige un nivel, o el juego lo baja solo.
# Un nivel es un límite: cuántas filas de pixeles se calculan, como máximo.
const NIVELES := [["Alta", 1440], ["Media", 1080], ["Baja", 720], ["Mínima", 540]]
const LIMITE := 1.0 / 60.0  # los segundos que tiene cada fotograma

var nivel := 0
var automatica := true
var _media := LIMITE
var _espera := 2.0


# El jugador elige: desde ahora el juego ya no lo cambia.
func elegir(numero: int) -> void:
	nivel = numero
	automatica = false


# El tamaño de las imágenes. La ventana conserva el suyo: el último pase estira el resultado.
func medida(ventana: Vector2i) -> Vector2i:
	var escala := minf(1.0, float(NIVELES[nivel][1]) / ventana.y)
	return Vector2i((Vector2(ventana) * escala).round())
```

```csharp tab="C#" title="JuegoGodot/Calidad.cs"
// Cuánto trabaja la tarjeta gráfica. El jugador elige un nivel, o el juego lo baja solo.
public class Calidad
{
    // Un nivel es un límite: cuántas filas de pixeles se calculan, como máximo.
    public static readonly (string Nombre, int Filas)[] Niveles = { ("Alta", 1440), ("Media", 1080), ("Baja", 720), ("Mínima", 540) };

    private const float Limite = 1f / 60f;    // los segundos que tiene cada fotograma

    private float media = Limite;
    private float espera = 2f;

    public int Nivel { get; private set; }
    public bool Automatica { get; private set; } = true;

    // El jugador elige: desde ahora el juego ya no lo cambia.
    public void Elegir(int nivel)
    {
        Nivel = nivel;
        Automatica = false;
    }

    // El tamaño de las imágenes. La ventana conserva el suyo: el último pase estira el resultado.
    public (int Ancho, int Alto) Medida(int ancho, int alto)
    {
        float escala = Math.Min(1f, Niveles[Nivel].Filas / (float)alto);
        return ((int)MathF.Round(ancho * escala), (int)MathF.Round(alto * escala));
    }
```
:::
:::silknet raylib xna
```csharp title="Calidad.cs" plain=true part=true
// Cuánto trabaja la tarjeta gráfica. El jugador elige un nivel, o el juego lo baja solo.
public class Calidad
{
    // Un nivel es un límite: cuántas filas de pixeles se calculan, como máximo.
    public static readonly (string Nombre, int Filas)[] Niveles = { ("Alta", 1440), ("Media", 1080), ("Baja", 720), ("Mínima", 540) };

    private const float Limite = 1f / 60f;    // los segundos que tiene cada fotograma

    private float media = Limite;
    private float espera = 2f;

    public int Nivel { get; private set; }
    public bool Automatica { get; private set; } = true;

    // El jugador elige: desde ahora el juego ya no lo cambia.
    public void Elegir(int nivel)
    {
        Nivel = nivel;
        Automatica = false;
    }

    // El tamaño de las imágenes. La ventana conserva el suyo: el último pase estira el resultado.
    public (int Ancho, int Alto) Medida(int ancho, int alto)
    {
        float escala = Math.Min(1f, Niveles[Nivel].Filas / (float)alto);
        return ((int)MathF.Round(ancho * escala), (int)MathF.Round(alto * escala));
    }
```
:::
:::unity
```csharp title="Assets/Calidad.cs" plain=true part=true
// Cuánto trabaja la tarjeta gráfica. El jugador elige un nivel, o el juego lo baja solo.
public class Calidad
{
    // Un nivel es un límite: cuántas filas de pixeles se calculan, como máximo.
    public static readonly (string Nombre, int Filas)[] Niveles = { ("Alta", 1440), ("Media", 1080), ("Baja", 720), ("Mínima", 540) };

    private const float Limite = 1f / 60f;    // los segundos que tiene cada fotograma

    private float media = Limite;
    private float espera = 2f;

    public int Nivel { get; private set; }
    public bool Automatica { get; private set; } = true;

    // El jugador elige: desde ahora el juego ya no lo cambia.
    public void Elegir(int nivel)
    {
        Nivel = nivel;
        Automatica = false;
    }

    // El tamaño de las imágenes. La ventana conserva el suyo: el último pase estira el resultado.
    public (int Ancho, int Alto) Medida(int ancho, int alto)
    {
        float escala = Math.Min(1f, Niveles[Nivel].Filas / (float)alto);
        return ((int)MathF.Round(ancho * escala), (int)MathF.Round(alto * escala));
    }
```
:::

`Medida` nunca agranda: `Min` deja la escala en 1 si la ventana ya es pequeña.

Dibuja los menús y los textos **después** del último pase, con el tamaño de la ventana. Una letra estirada se nota enseguida.

> [!SCENE] off

## Apaga lo que no hace nada

En el segundo 0 no hay ataque. `HuellaDelAtaque`, `LuzDelAtaque` y `OndaDeChoque` calculan cada pixel, y el resultado es la misma imagen que recibieron. Es trabajo tirado.

Cada pase sabe cuándo hace algo. Lo escribes en la lista:

| Pase | Desde | Hasta |
| --- | --- | --- |
| `HuellaDelAtaque` | 3.3 | 7.8 |
| `LuzDelAtaque` | 0.0001 | 7.8 |
| `OndaDeChoque` | 3.3 | 5 |

Así se escribe en el código:

:::godot
```gdscript tab="GDScript" title="JuegoGodot/ataque.gd"
	{shader = "OndaDeChoque", desde = 3.3, hasta = 5.0, lee = {Imagen = 2}, valores = {ViewProjection = null, InverseViewProjection = null, CameraPosition = null,
		Tinte = Vector4(0.5, 0.28, 1, 1), Doblar = 0.16, Brillo = 5.0, Pilar = 10.0}},
```

```csharp tab="C#" title="JuegoGodot/Ataque.cs"
        new("OndaDeChoque")
        {
            Desde = 3.3f, Hasta = 5f,
            Lee = new[] { ("Imagen", 2) },
            Valores = new[] { Vista, Inversa, Camara, new Valor("Tinte", 0.5f, 0.28f, 1f, 1f), new Valor("Doblar", 0.16f), new Valor("Brillo", 5f), new Valor("Pilar", 10f) },
        },
```
:::
:::silknet raylib xna
```csharp title="Ataque.cs" plain=true part=true
        new("OndaDeChoque")
        {
            Desde = 3.3f, Hasta = 5f,
            Lee = new[] { ("Imagen", 2) },
            Valores = new[] { Vista, Inversa, Camara, new Valor("Tinte", 0.5f, 0.28f, 1f, 1f), new Valor("Doblar", 0.16f), new Valor("Brillo", 5f), new Valor("Pilar", 10f) },
        },
```
:::
:::unity
```csharp title="Assets/Ataque.cs" plain=true part=true
        new("OndaDeChoque")
        {
            Desde = 3.3f, Hasta = 5f,
            Lee = new[] { ("Imagen", 2) },
            Valores = new[] { Vista, Inversa, Camara, new Valor("Tinte", 0.5f, 0.28f, 1f, 1f), new Valor("Doblar", 0.16f), new Valor("Brillo", 5f), new Valor("Pilar", 10f) },
        },
```
:::

Fuera de esos segundos, no se dibuja. Pero aparece un problema nuevo: `BajarLuz` lee la imagen de `OndaDeChoque`. Si nadie la llenó, ahí queda **la imagen de antes**.

> [!SCENE] source

**¿Qué imagen debería leer?** La que habría leído el pase apagado. Si ese también está apagado, la anterior a esa. Sigues hacia atrás hasta encontrar un pase encendido:

| Segundo | Encendidos | `BajarLuz` pide el 3 y recibe |
| --- | --- | --- |
| 0 | Ninguno de los tres | El 0: la escena |
| 2 | `LuzDelAtaque` | El 2 |
| 4 | Los tres | El 3 |
| 6 | La huella y la luz | El 2 |

:::godot
```gdscript tab="GDScript" title="JuegoGodot/ataque.gd"
func activo(pase: Dictionary) -> bool:
	return not pase.has("hasta") or (segundos >= pase.desde and segundos <= pase.hasta)


# De dónde sale una imagen. Si ese pase está apagado, vale la que él habría leído.
func fuente(numero: int) -> int:
	while not activo(PASES[numero]):
		numero = PASES[numero].lee.values()[0]
	return numero
```

```csharp tab="C#" title="JuegoGodot/Ataque.cs"
    // De dónde sale una imagen. Si ese pase está apagado, vale la que él habría leído.
    public int Fuente(int pase)
    {
        while (!Pases[pase].Activo(Segundos)) pase = Pases[pase].Lee[0].Pase;
        return pase;
    }
```
:::
:::silknet raylib xna
```csharp title="Ataque.cs" plain=true part=true
    // De dónde sale una imagen. Si ese pase está apagado, vale la que él habría leído.
    public int Fuente(int pase)
    {
        while (!Pases[pase].Activo(Segundos)) pase = Pases[pase].Lee[0].Pase;
        return pase;
    }
```
:::
:::unity
```csharp title="Assets/Ataque.cs" plain=true part=true
    // De dónde sale una imagen. Si ese pase está apagado, vale la que él habría leído.
    public int Fuente(int pase)
    {
        while (!Pases[pase].Activo(Segundos)) pase = Pases[pase].Lee[0].Pase;
        return pase;
    }
```
:::

Esto funciona porque los tres pases **añaden** algo a una imagen. La primera imagen que leen es la que devuelven cuando no hay nada que añadir.

> [!SCENE] once

### Una vez es suficiente

Las dos tablas de color dan siempre el mismo resultado, porque sus valores no cambian. Dibujarlas en cada imagen es repetir una cuenta que ya sabes. Con `UnaVez`, el pintor las dibuja la primera vez y las guarda.

Son pequeñas y ahorran poco. Pero la pregunta sirve para todo: **¿esto cambia de una imagen a la siguiente?** Si no cambia, calcúlalo una vez.

El pintor hace las dos preguntas antes de dibujar:

:::silknet
```csharp title="Pintor.cs" plain=true part=true
            // Un pase apagado no se dibuja. Una tabla de color, tampoco, si ya está hecha.
            Pase datos = Ataque.Pases[i];
            dibujados[i] = datos.Activo(ataque.Segundos) && !hechos[i];
            if (!dibujados[i]) continue;
            hechos[i] = datos.UnaVez;

            ref Listo listo = ref listos[i];
            UnirRecursos(i, ataque);
            EscribirValores(i, ataque);
```
:::
:::raylib
```csharp title="Pintor.cs" plain=true part=true
    public void Dibujar(Ataque ataque, Calidad calidad, int ventanaAncho, int ventanaAlto)
    {
        var (w, h) = calidad.Medida(ventanaAncho, ventanaAlto);
        Preparar(w, h);
        Empezar();
        for (int i = 0; i < programas.Length; i++)
        {
            // Un pase apagado no se dibuja. Una tabla de color, tampoco, si ya está hecha.
            Pase pase = Ataque.Pases[i];
            if (!pase.Activo(ataque.Segundos) || hechos[i]) continue;
            hechos[i] = pase.UnaVez;
            DibujarPase(i, ataque, ventanaAncho, ventanaAlto);
        }
        Terminar();
    }
```
:::
:::xna
```csharp title="Pintor.cs" plain=true part=true
    public void Dibujar(Ataque ataque, Calidad calidad, int ventanaAncho, int ventanaAlto)
    {
        var (w, h) = calidad.Medida(ventanaAncho, ventanaAlto);
        Preparar(w, h);
        tarjeta.BlendState = BlendState.Opaque;
        tarjeta.DepthStencilState = DepthStencilState.None;
        tarjeta.RasterizerState = RasterizerState.CullNone;

        for (int i = 0; i < shaders.Length; i++)
        {
            // Un pase apagado no se dibuja. Una tabla de color, tampoco, si ya está hecha.
            Pase pase = Ataque.Pases[i];
            if (!pase.Activo(ataque.Segundos) || hechos[i]) continue;
            hechos[i] = pase.UnaVez;

            // El destino: su imagen, o la ventana si es el último pase.
            if (EsElUltimo(i)) DibujarPase(i, ataque, null, ventanaAncho, ventanaAlto);
            else DibujarPase(i, ataque, imagenes[i], imagenes[i]!.Width, imagenes[i]!.Height);
        }
    }
```
:::
:::unity
```csharp title="Assets/Pintor.cs" plain=true part=true
    public void Dibujar(Ataque ataque, Calidad calidad, RenderTexture ventana, int ventanaAncho, int ventanaAlto)
    {
        var (w, h) = calidad.Medida(ventanaAncho, ventanaAlto);
        Preparar(w, h);
        ordenes.Clear();
        for (int i = 0; i < materiales.Length; i++)
        {
            // Un pase apagado no se dibuja. Una tabla de color, tampoco, si ya está hecha.
            Pase pase = Ataque.Pases[i];
            if (!pase.Activo(ataque.Segundos) || hechos[i]) continue;
            hechos[i] = pase.UnaVez;
            if (EsElUltimo(i)) DibujarPase(i, ataque, ventana, ventanaAncho, ventanaAlto);
            else DibujarPase(i, ataque, imagenes[i], imagenes[i].width, imagenes[i].height);
        }
        Graphics.ExecuteCommandBuffer(ordenes);
    }
```
:::
:::godot
```gdscript tab="GDScript" title="JuegoGodot/pintor.gd"
func preparar(ataque: Ataque, calidad: Calidad, ventana: Vector2i) -> void:
	var interno := calidad.medida(ventana)
	for i in Ataque.PASES.size():
		var pase: Dictionary = Ataque.PASES[i]
		var en_ventana := _es_el_ultimo(i)
		var lado := ventana if en_ventana else Ataque.tamano(pase, interno)
		if not en_ventana:
			# Un pase apagado no se dibuja. Una tabla de color se dibuja una vez.
			_imagenes[i].size = lado
			if not ataque.activo(pase) or _hechos.has(i):
				_imagenes[i].render_target_update_mode = SubViewport.UPDATE_DISABLED
				continue
			_imagenes[i].render_target_update_mode = SubViewport.UPDATE_ONCE if pase.has("una_vez") else SubViewport.UPDATE_ALWAYS
			if pase.has("una_vez"):
				_hechos[i] = true

		# Lee la imagen de los pases que están encendidos.
		for nombre in pase.lee:
			_materiales[i].set_shader_parameter(nombre, _imagenes[ataque.fuente(pase.lee[nombre])].get_texture())
```

```csharp tab="C#" title="JuegoGodot/Pintor.cs"
    public void Preparar(Ataque ataque, Calidad calidad, int ancho, int alto)
    {
        var (internoAncho, internoAlto) = calidad.Medida(ancho, alto);
        for (int i = 0; i < Ataque.Pases.Length; i++)
        {
            Pase pase = Ataque.Pases[i];
            var (w, h) = EsElUltimo(i) ? (ancho, alto) : pase.Tamano(internoAncho, internoAlto);
            if (imagenes[i] is { } imagen)
            {
                // Un pase apagado no se dibuja. Una tabla de color se dibuja una vez.
                imagen.Size = new Vector2I(w, h);
                bool activo = pase.Activo(ataque.Segundos) && !hechos[i];
                imagen.RenderTargetUpdateMode = !activo ? SubViewport.UpdateMode.Disabled : pase.UnaVez ? SubViewport.UpdateMode.Once : SubViewport.UpdateMode.Always;
                if (!activo) continue;
                hechos[i] = pase.UnaVez;
            }

            // Lee la imagen de los pases que están encendidos.
            foreach (var (nombre, otro) in pase.Lee) materiales[i].SetShaderParameter(nombre, imagenes[ataque.Fuente(otro)]!.GetTexture());
```
:::

> [!SCENE] inside

## Apaga también dentro del shader

`OndaDeChoque` dibuja una columna de luz con vetas. Las vetas salen de un ruido de tres capas, y cada capa mezcla ocho números al azar. Es la parte cara del pase.

La columna ocupa una franja estrecha. En el resto de la pantalla su luz es 0, y **cualquier ruido por 0 es 0**. Calculabas un número para tirarlo.

**La idea:** mira primero si hay luz. Solo entonces calcula el ruido.

```csharp title="ShadersDelAtaque/OndaDeChoque.cs" part=true
        float columna = exp(-dot(lado, lado) / (grueso * grueso)) * Plan.Golpe(t);
        // Donde la columna no llega, sus vetas no se ven: ahí no hace falta calcular el ruido.
        if (columna > 0.001f)
        {
            columna = columna * (0.55f + 0.9f * Ruido.Capas(new vec3(lado.X * 9f, alto * 1.3f - t * 9f, lado.Y * 9f), 3));
        }
```

Este es el ahorro, con la misma ventana:

| Segundo | Antes | Después |
| --- | --- | --- |
| 3.36 | 1.17 ms | 0.73 ms |
| 4.6 | 1.16 ms | 0.44 ms |

En el segundo 4.6 la columna es más estrecha, y por eso ahorra más.

La imagen es la misma. Este cambio no baja la calidad: solo quita trabajo que no se veía. **Haz siempre primero estos**, y baja la calidad después.

> [!SCENE] auto

## Que el juego elija

Mucha gente no abre el menú de opciones. El juego puede mirar cuánto tarda cada imagen y bajar de nivel cuando va lento.

**¿Basta con una imagen lenta?** No. Una sola puede ser casualidad: otro programa, un archivo que se carga. Necesitas saber si va lento **casi siempre**. Eso es una media, y no hace falta guardar todos los números:

`media = media + (nuevo - media) · 0.05`

Cada imagen mueve la media un 5 % hacia su propio tiempo. Empieza en 16.7 ms:

| Qué pasa | La media | ¿Baja de nivel? |
| --- | --- | --- |
| Todo a 16.7 ms | 16.7 | No |
| Una imagen de 50 ms | 18.3 | No |
| 5 imágenes de 25 ms | 18.6 | No |
| 11 imágenes de 25 ms | 20.3 | Sí |

El límite es 20 ms: un 20 % más de lo que tienes. Con un límite más justo, el juego bajaría de nivel sin motivo.

:::godot
```gdscript tab="GDScript" title="JuegoGodot/calidad.gd"
# Mira cuánto tarda cada fotograma. Si la media pasa del límite, baja un nivel y espera dos segundos.
# Un fotograma muy largo suelto, como al mover la ventana, cuenta como mucho 0.05 segundos.
func mirar(delta: float) -> void:
	_espera -= delta
	_media += (minf(delta, 0.05) - _media) * 0.05
	if not automatica or _espera > 0.0 or _media < LIMITE * 1.2 or nivel == NIVELES.size() - 1:
		return
	nivel += 1
	_media = LIMITE
	_espera = 2.0
```

```csharp tab="C#" title="JuegoGodot/Calidad.cs"
    // Mira cuánto tarda cada fotograma. Si la media pasa del límite, baja un nivel y espera dos segundos.
    // Un fotograma muy largo suelto, como al mover la ventana, cuenta como mucho 0.05 segundos.
    public void Mirar(float segundos)
    {
        espera -= segundos;
        media += (Math.Min(segundos, 0.05f) - media) * 0.05f;
        if (!Automatica || espera > 0f || media < Limite * 1.2f || Nivel == Niveles.Length - 1) return;

        Nivel++;
        media = Limite;
        espera = 2f;
    }
}
```
:::
:::silknet raylib xna
```csharp title="Calidad.cs" plain=true part=true
    // Mira cuánto tarda cada fotograma. Si la media pasa del límite, baja un nivel y espera dos segundos.
    // Un fotograma muy largo suelto, como al mover la ventana, cuenta como mucho 0.05 segundos.
    public void Mirar(float segundos)
    {
        espera -= segundos;
        media += (Math.Min(segundos, 0.05f) - media) * 0.05f;
        if (!Automatica || espera > 0f || media < Limite * 1.2f || Nivel == Niveles.Length - 1) return;

        Nivel++;
        media = Limite;
        espera = 2f;
    }
}
```
:::
:::unity
```csharp title="Assets/Calidad.cs" plain=true part=true
    // Mira cuánto tarda cada fotograma. Si la media pasa del límite, baja un nivel y espera dos segundos.
    // Un fotograma muy largo suelto, como al mover la ventana, cuenta como mucho 0.05 segundos.
    public void Mirar(float segundos)
    {
        espera -= segundos;
        media += (Math.Min(segundos, 0.05f) - media) * 0.05f;
        if (!Automatica || espera > 0f || media < Limite * 1.2f || Nivel == Niveles.Length - 1) return;

        Nivel++;
        media = Limite;
        espera = 2f;
    }
}
```
:::

Después de bajar, espera dos segundos. Crear las imágenes nuevas también tarda, y no quieres que esa pausa lo haga bajar otra vez.

> [!SCENE] never

**¿Por qué nunca sube?** Piensa qué ves cuando el juego va bien. La pantalla pide una imagen cada 16.7 ms, y el juego espera a que la pida:

| El trabajo tarda | Lo que mides |
| --- | --- |
| 4 ms | 16.7 ms |
| 15 ms | 16.7 ms |
| 25 ms | 25 ms o más |

Con 4 y con 15 ves el mismo número. Sabes que llegas a tiempo, pero no sabes cuánto te sobra. Si el juego subiera, a veces iría lento, bajaría y volvería a subir. Ese cambio continuo se nota más que un nivel bajo.

Y si la persona elige un nivel con el teclado o en un menú, `Automatica` se apaga. Su decisión manda.

> [!SCENE] order

## Qué quitar primero

Si aún necesitas tiempo, ordena los cambios con dos preguntas: **¿cuánto ahorra?** y **¿quién lo nota?**

| Orden | Qué haces | Quién lo nota |
| --- | --- | --- |
| 1 | Quitar trabajo que no se ve | Nadie |
| 2 | Calcular menos filas | Quien mira los bordes finos |
| 3 | Usar menos lecturas en el resplandor | Quien compara dos imágenes |
| 4 | Quitar un efecto pequeño, como el grano | Pocas personas |
| 5 | Quitar una parte del ataque | Todo el mundo |

La última fila casi nunca hace falta. El destello, la onda y el círculo **cuentan** qué ha pasado. Una persona con un ordenador lento también tiene que entender el golpe.

> [!SCENE] try

## Retos

1. Añade un nivel `Ultra` con 2160 filas. ¿Cuánto tarda en una pantalla 4K, según la tabla de los pixeles?
2. Tu juego va a 30 imágenes por segundo en una consola portátil. ¿Qué número cambias, y cuánto vale ahora el límite de la media?
3. Apaga `OndaDeChoque` en el nivel mínimo. `Fuente` ya sabe qué hacer con los pases que vienen detrás. ¿Dónde pones la condición?

## Explícalo tú

Explica por qué un cronómetro alrededor de `Dibujar` da un número falso, y cómo consigues uno verdadero en {{engine}}.
