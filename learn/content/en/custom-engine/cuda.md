---
title: Compile for CUDA
summary: Turn a finished C# compute shader into a CUDA (.cu) file and run it on an NVIDIA GPU.
order: 10
---

This chapter starts from a compute shader that is already written. You copy it, compile it to CUDA C++ with the CLI and launch the kernel on an NVIDIA GPU. Writing shaders is not the subject here; that is what [Get Started](../get-started/index.md) teaches.

## The shader

Install the compiler with the Yotsuba Shader Hub: download the installer for your system from the [latest release](https://github.com/KMemphis/YotsubaShader/releases/latest) (use the installer, not the portable zip), open it, accept the license and, on **Components**, keep only the compiler. The CUDA backend is a CLI plugin (`cuda`) that the CLI installs automatically from NuGet the first time you ask for `--target cuda`. Then press **Continue** until **Install** and wait for **All set**.

![Components with the compiler only and no engine plugin ticked](../../assets/get-started/hub/components-compiler.jpg)

![The Hub when the installation is done](../../assets/get-started/hub/finish.jpg)

If you cannot use the Hub, the first command of the block below installs the compiler from a terminal. If you used the Hub, skip that command and run the other two.

Install the CLI once and create a project for the shader:

```bash
dotnet tool install --global YotsubaShader.Compiler.CLI
dotnet new classlib -n MyShaders -f net8.0
dotnet add MyShaders package YotsubaShader.GlslSyntax
```

Delete the `Class1.cs` that the template creates and save this as `MyShaders/Plasma.cs`:

```csharp
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace MyShaders;

public struct Clock
{
    public float Seconds;
    public uint Width;
    public uint Height;
}

public class Plasma
{
    [uniform, layout(0, 0)]
    public Clock Time;

    [buffer, layout(0, 1)]
    public vec4[] Pixels;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(8, 8, 1)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        if (id.X >= Time.Width || id.Y >= Time.Height) return;

        float x = ((float)id.X / (float)Time.Width) * 2f - 1f;
        float y = ((float)id.Y / (float)Time.Height) * 2f - 1f;
        float t = Time.Seconds;

        float waves = sin(x * 6f + t)
                    + sin(y * 6f + t * 1.3f)
                    + sin((x + y) * 6f + t * 0.7f)
                    + sin(sqrt(x * x + y * y) * 9f - t * 2f);

        float red = 0.5f + 0.5f * sin(waves * 1.5f);
        float green = 0.5f + 0.5f * sin(waves * 1.5f + 2.1f);
        float blue = 0.5f + 0.5f * sin(waves * 1.5f + 4.2f);

        uint index = id.Y * Time.Width + id.X;
        Pixels[(int)index] = new vec4(red, green, blue, 1f);
    }
}
```

CUDA runs compute kernels rather than vertex/fragment graphics pipelines, so this shader uses `[ShaderStage(Stage.Compute)]` with `[layout_local_size(8, 8, 1)]`. Each thread calculates one pixel and writes its RGBA color into `Pixels`.

## Which format CUDA reads

The CUDA plugin compiles compute shaders to CUDA C++ source files (`.cu`). The target is `cuda` (or `ptx`):

```bash
yotsuba compile MyShaders/MyShaders.csproj --target cuda --output shaders
```

The first time you run it, the CLI downloads the `YotsubaShader.Extensions.CUDA` plugin from NuGet if it is not installed yet. When compilation succeeds, it prints nothing and exits with code `0`. The `--output` folder is counted from the folder of the `.csproj`, and the subfolders follow the namespace:

```text
MyShaders/shaders/
└── MyShaders/
    └── Plasma.cu
```

There is one `.cu` file per shader class, named `<Class>.cu`. Inside, the `[ShaderStage(Stage.Compute)]` method becomes a `__global__` kernel with the same name (`Compute`), and the uniform and storage buffers become the kernel's parameter bindings:

```cuda
extern "C" __global__ void Compute(...)
```

You can compile `Plasma.cu` ahead of time with the NVIDIA CUDA Compiler (`nvcc`) into PTX or CUBIN:

```bash
nvcc -ptx MyShaders/shaders/MyShaders/Plasma.cu -o Plasma.ptx
```

Or compile the `.cu` text at run time with NVRTC (`nvrtcCreateProgram` / `nvrtcCompileProgram`) and load the resulting PTX into the CUDA Driver API.

## Load it in CUDA

In a C++ host program using the CUDA Driver API (`cuda.h`), load the compiled `Plasma.ptx` module, look up the `Compute` kernel by its C# method name, allocate device buffers and launch the grid:

```cpp
#include <cuda.h>
#include <vector>

struct Clock {
    float Seconds;
    unsigned int Width;
    unsigned int Height;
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

    const unsigned int width = 1280, height = 720;
    const size_t pixelBytes = size_t(width) * height * 4 * sizeof(float);

    CUdeviceptr dPixels, dClock;
    cuMemAlloc(&dPixels, pixelBytes);
    cuMemAlloc(&dClock, sizeof(Clock));

    Clock clock{ 1.5f, width, height };
    cuMemcpyHtoD(dClock, &clock, sizeof(Clock));

    void* args[] = { &dClock, &dPixels };
    cuLaunchKernel(
        kernel,
        (width + 7) / 8, (height + 7) / 8, 1,   // grid dimensions
        8, 8, 1,                                 // [layout_local_size(8, 8, 1)]
        0, nullptr, args, nullptr
    );
    cuCtxSynchronize();

    std::vector<float> pixels(width * height * 4);
    cuMemcpyDtoH(pixels.data(), dPixels, pixelBytes);

    cuMemFree(dPixels);
    cuMemFree(dClock);
    cuModuleUnload(module);
    cuCtxDestroy(context);
}
```

The block dimensions `(8, 8, 1)` match `[layout_local_size(8, 8, 1)]` in the C# shader, and `Compute` matches the C# method name. If your engine is written in C# (for example with ManagedCuda or Silk.NET), you can pass the `.cu` source straight to NVRTC without touching disk.

## Embed it with `add`

If you do not want to ship the `.cu` file, `add` writes the CUDA source into the project as a C# method:

```bash
yotsuba add MyShaders/MyShaders.csproj --target cuda
```

```text
Generated file: /home/you/Tutorial/MyShaders/YotsubaShader.g.cs
```

In the project that launches the kernel, which references `MyShaders`, read the CUDA C++ source directly from the shader:

```csharp
using MyShaders;
using YotsubaShader;

string cudaSource = new Plasma().ToCUDA();
```

`ToCUDA()` returns the exact `.cu` text that `compile` writes to disk, ready to pass to NVRTC.

## Which command to use

Use `compile` when your build pipeline compiles `.cu` files with `nvcc` or loads them from disk. Use `add` when your host application is written in C# and compiles the CUDA source at run time with NVRTC. The options of both are in [The compile command](../reference/compile.md) and [The add command](../reference/add.md).

The same shader language also targets the graphics APIs: [OpenGL](opengl.md), [Direct3D](direct3d.md), [Vulkan](vulkan.md), [Metal](metal.md), [WebGL](webgl.md) and [WebGPU](webgpu.md).
