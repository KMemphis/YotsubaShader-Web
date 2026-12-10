---
title: Compilar para CUDA
summary: Convierte un shader de cómputo de C# en un archivo CUDA (.cu) y ejecútalo en una GPU NVIDIA.
order: 10
---

Este capítulo parte de un shader de cómputo que ya está escrito. Lo copias, lo compilas a CUDA C++ con la CLI y lanzas el kernel en una GPU NVIDIA. Aquí no se aprende a escribir shaders; eso lo enseña [Get Started](../get-started/index.md).

## El shader

Instala el compilador con el Yotsuba Shader Hub: descarga el instalador de tu sistema desde la [última versión](https://github.com/KMemphis/YotsubaShader/releases/latest) (usa el instalador, no el zip portable), ábrelo, acepta la licencia y, en **Components**, deja solo el compilador. El backend de CUDA es un plugin de la CLI (`cuda`) que la propia CLI instala automáticamente desde NuGet la primera vez que pides `--target cuda`. Después pulsa **Continue** hasta **Install** y espera a **All set**.

![Components con solo el compilador y ningún plugin de motor marcado](../../assets/get-started/hub/components-compiler.jpg)

![El Hub al terminar la instalación](../../assets/get-started/hub/finish.jpg)

Si no puedes usar el Hub, el primer comando del bloque de abajo instala el compilador desde una terminal. Si usaste el Hub, sáltate ese comando y ejecuta los otros dos.

Instala la CLI una sola vez y crea un proyecto para el shader:

```bash
dotnet tool install --global YotsubaShader.Compiler.CLI
dotnet new classlib -n MisShaders -f net8.0
dotnet add MisShaders package YotsubaShader.GlslSyntax
```

Borra el `Class1.cs` que crea la plantilla y guarda esto como `MisShaders/Plasma.cs`:

```csharp
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace MisShaders;

public struct Reloj
{
    public float Segundos;
    public uint Ancho;
    public uint Alto;
}

public class Plasma
{
    [uniform, layout(0, 0)]
    public Reloj Tiempo;

    [buffer, layout(0, 1)]
    public vec4[] Pixeles;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(8, 8, 1)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        if (id.X >= Tiempo.Ancho || id.Y >= Tiempo.Alto) return;

        float x = ((float)id.X / (float)Tiempo.Ancho) * 2f - 1f;
        float y = ((float)id.Y / (float)Tiempo.Alto) * 2f - 1f;
        float t = Tiempo.Segundos;

        float olas = sin(x * 6f + t)
                   + sin(y * 6f + t * 1.3f)
                   + sin((x + y) * 6f + t * 0.7f)
                   + sin(sqrt(x * x + y * y) * 9f - t * 2f);

        float rojo = 0.5f + 0.5f * sin(olas * 1.5f);
        float verde = 0.5f + 0.5f * sin(olas * 1.5f + 2.1f);
        float azul = 0.5f + 0.5f * sin(olas * 1.5f + 4.2f);

        uint indice = id.Y * Tiempo.Ancho + id.X;
        Pixeles[(int)indice] = new vec4(rojo, verde, azul, 1f);
    }
}
```

CUDA ejecuta kernels de cómputo en lugar de pipelines gráficos de vértices y fragmentos, así que este shader usa `[ShaderStage(Stage.Compute)]` con `[layout_local_size(8, 8, 1)]`. Cada hilo calcula un píxel y escribe su color RGBA en `Pixeles`.

## Qué formato lee CUDA

El plugin de CUDA compila shaders de cómputo a archivos fuente de CUDA C++ (`.cu`). El target es `cuda` (o `ptx`):

```bash
yotsuba compile MisShaders/MisShaders.csproj --target cuda --output shaders
```

La primera vez que lo ejecutas, la CLI descarga el plugin `YotsubaShader.Extensions.CUDA` desde NuGet si todavía no está instalado. Cuando la compilación termina bien, no imprime nada y sale con código `0`. La carpeta de `--output` se cuenta desde la carpeta del `.csproj`, y las subcarpetas siguen el namespace:

```text
MisShaders/shaders/
└── MisShaders/
    └── Plasma.cu
```

Hay un archivo `.cu` por clase de shader, con el nombre `<Clase>.cu`. Dentro, el método `[ShaderStage(Stage.Compute)]` pasa a ser un kernel `__global__` con el mismo nombre (`Compute`), y los buffers uniform y storage pasan a ser los parámetros del kernel:

```cuda
extern "C" __global__ void Compute(...)
```

Puedes compilar `Plasma.cu` de antemano con el compilador de NVIDIA (`nvcc`) a PTX o CUBIN:

```bash
nvcc -ptx MisShaders/shaders/MisShaders/Plasma.cu -o Plasma.ptx
```

O compilar el texto `.cu` en tiempo de ejecución con NVRTC (`nvrtcCreateProgram` / `nvrtcCompileProgram`) y cargar el PTX resultante en la Driver API de CUDA.

## Cárgalo en CUDA

En un programa host en C++ con la Driver API de CUDA (`cuda.h`), carga el módulo `Plasma.ptx` ya compilado, busca el kernel `Compute` por el nombre de tu método en C#, reserva los buffers en la GPU y lanza el grid:

```cpp
#include <cuda.h>
#include <vector>

struct Reloj {
    float Segundos;
    unsigned int Ancho;
    unsigned int Alto;
};

int main() {
    cuInit(0);
    CUdevice device;
    CUcontext context;
    cuDeviceGet(&device, 0);
    cuCtxCreate(&context, 0, device);

    CUmodule module;
    cuModuleLoad(&module, "Plasma.ptx");

    CUfunction kernel;
    cuModuleGetFunction(&kernel, module, "Compute");

    const unsigned int ancho = 1280, alto = 720;
    const size_t bytesPixeles = size_t(ancho) * alto * 4 * sizeof(float);

    CUdeviceptr dPixeles, dReloj;
    cuMemAlloc(&dPixeles, bytesPixeles);
    cuMemAlloc(&dReloj, sizeof(Reloj));

    Reloj reloj{ 1.5f, ancho, alto };
    cuMemcpyHtoD(dReloj, &reloj, sizeof(Reloj));

    void* args[] = { &dReloj, &dPixeles };
    cuLaunchKernel(
        kernel,
        (ancho + 7) / 8, (alto + 7) / 8, 1,   // dimensiones del grid
        8, 8, 1,                               // [layout_local_size(8, 8, 1)]
        0, nullptr, args, nullptr
    );
    cuCtxSynchronize();

    std::vector<float> pixeles(ancho * alto * 4);
    cuMemcpyDtoH(pixeles.data(), dPixeles, bytesPixeles);

    cuMemFree(dPixeles);
    cuMemFree(dReloj);
    cuModuleUnload(module);
    cuCtxDestroy(context);
}
```

Las dimensiones del bloque `(8, 8, 1)` coinciden con `[layout_local_size(8, 8, 1)]` en el shader de C#, y `Compute` coincide con el nombre del método de C#. Si tu motor está escrito en C# (por ejemplo con ManagedCuda o Silk.NET), puedes pasar el código `.cu` directamente a NVRTC sin tocar el disco.

## Inclúyelo con `add`

Si no quieres distribuir el archivo `.cu`, `add` escribe el código CUDA dentro del proyecto como un método de C#:

```bash
yotsuba add MisShaders/MisShaders.csproj --target cuda
```

```text
Archivo generado: /home/tu/Tutorial/MisShaders/YotsubaShader.g.cs
```

En el proyecto que lanza el kernel, que referencia a `MisShaders`, obtienes el código CUDA C++ directamente desde el shader:

```csharp
using MisShaders;
using YotsubaShader;

string cudaSource = new Plasma().ToCUDA();
```

`ToCUDA()` devuelve exactamente el mismo texto `.cu` que `compile` escribe en disco, listo para pasarlo a NVRTC.

## Qué comando usar

Usa `compile` cuando tu pipeline de build compila los archivos `.cu` con `nvcc` o los carga desde disco. Usa `add` cuando tu aplicación host está escrita en C# y compila el código CUDA en ejecución con NVRTC. Las opciones de ambos comandos están en [El comando compile](../reference/compile.md) y [El comando add](../reference/add.md).

El mismo lenguaje de shaders también compila para las APIs gráficas: [OpenGL](opengl.md), [Direct3D](direct3d.md), [Vulkan](vulkan.md), [Metal](metal.md), [WebGL](webgl.md) y [WebGPU](webgpu.md).
