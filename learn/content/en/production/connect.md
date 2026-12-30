---
title: Take the passes to your engine
summary: Your program creates the images, sends the values and draws each pass. The attack looks the same as in the Shader Viewer.
order: 23
routes: true
---

> [!SCENE] intro

**The problem:** the attack works in the Shader Viewer, but your game does not carry the viewer inside. There you chose a size, connected one image to another and moved a control. In your game, your code does all that work.

![The attack, drawn by your own program](../../assets/production/en-tu-juego.mp4)

In this chapter you write that code for **{{engine}}**. If you use another engine, choose it above. The list of passes is the same in all of them. Only the part that talks to the engine changes.

> [!SCENE] questions

## What the viewer did for you

**What do I need?** Each shader has to be drawn in its order, with its data. **And for that?** To know what a pass is when there are no buttons.

A pass is the answer to seven questions:

| Question | In the viewer | In your game |
| --- | --- | --- |
| Which shader? | The name in the list | A file that the compiler writes |
| Where does it draw? | `Draws on` | On an image of yours, or in the window |
| What size is the image? | `Resolution` | The number you choose when you create it |
| What does each pixel store? | 16 bits per channel | The format you choose when you create it |
| Which images does it read? | The image menus | The ones that other passes filled |
| Which values does it receive? | The controls | Numbers that you send in every frame |
| Which shape does it draw? | A triangle that covers everything | The same triangle |

If your code answers all seven, the pass looks the same. Another engine uses other words, but the questions do not change.

> [!SCENE] passes

## The passes that travel

These are the twelve passes of the attack, and what is in the image of each one at the moment of impact:

![The images of the twelve passes, at second 3.36](../../assets/production/en/passes.jpg)

Look at pass 0. `TestScene` is a **test scene**: a single shader that draws a courtyard, eight columns and a crystal. It takes the place of your game. This way you check the passes without loading models, and if something fails you know that the problem is in the passes.

The other passes ask that image for two things:

- In the red, the green and the blue, the **light**, not converted for the screen.
- In the alpha, the **distance** to the camera. The sky stores 1000.

In chapter 26 you will put your own scene there. The passes that draw models and copies will come back too, such as `Shards` and `RisingEmbers`.

> [!SCENE] project

## Download the project and run it

The complete project is in one file. It has the shaders of this tutorial and the program that draws them. First run it and look at the result. Then read how it works.

**And the dragon?** It does not appear in this project. The crystal of the test scene takes its place, and the attack happens around it.

:::godot
There are two versions, and both draw the same thing. Choose the language you use in Godot:

```buttons
{{glsl: [GDScript](/assets/production/game/en/attack-godotgd-glsl.zip)}}
{{hlsl: [GDScript](/assets/production/game/en/attack-godotgd-hlsl.zip)}}
{{msl: [GDScript](/assets/production/game/en/attack-godotgd-msl.zip)}}
{{wgsl: [GDScript](/assets/production/game/en/attack-godotgd-wgsl.zip)}}
{{spirv: [GDScript](/assets/production/game/en/attack-godotgd-spirv.zip)}}
{{glsl: [C#](/assets/production/game/en/attack-godot-glsl.zip)}}
{{hlsl: [C#](/assets/production/game/en/attack-godot-hlsl.zip)}}
{{msl: [C#](/assets/production/game/en/attack-godot-msl.zip)}}
{{wgsl: [C#](/assets/production/game/en/attack-godot-wgsl.zip)}}
{{spirv: [C#](/assets/production/game/en/attack-godot-spirv.zip)}}
```
:::
:::monogame kni fna unity raylib silknet
```buttons
{{glsl: [Download the project for {{engine}}](/assets/production/game/en/attack-{{route}}-glsl.zip)}}
{{hlsl: [Download the project for {{engine}}](/assets/production/game/en/attack-{{route}}-hlsl.zip)}}
{{msl: [Download the project for {{engine}}](/assets/production/game/en/attack-{{route}}-msl.zip)}}
{{wgsl: [Download the project for {{engine}}](/assets/production/game/en/attack-{{route}}-wgsl.zip)}}
{{spirv: [Download the project for {{engine}}](/assets/production/game/en/attack-{{route}}-spirv.zip)}}
```
:::

:::silknet
Unzip the file. Inside the folder, this command compiles the shaders and gives each one the method `ToWgsl`. That method gives you the shader in WGSL, the language of WebGPU:

```bash
yotsuba add AttackShaders/AttackShaders.csproj --target wgsl
```

And this one opens the window:

```bash
dotnet run --project Game
```

The folder has a solution, `Game.sln`, with two projects: `Game` is the program and `AttackShaders` are the shaders. If you prefer an editor such as Rider or Visual Studio, run `yotsuba add` first. Then open the solution and press the run button.
:::
:::raylib
Unzip the file. Inside the folder, this command compiles the shaders and gives each one the method `ToGlsl`. That method gives you the shader in GLSL 330, the one raylib uses:

```bash
yotsuba add AttackShaders/AttackShaders.csproj --target glsl:330
```

And this one opens the window:

```bash
dotnet run --project Game
```

The folder has a solution, `Game.sln`, with two projects: `Game` is the program and `AttackShaders` are the shaders. If you prefer an editor such as Rider or Visual Studio, run `yotsuba add` first. Then open the solution and press the run button.
:::
:::xna
Unzip the file. Inside the folder, this command compiles the shaders and gives each one the method `{{toMethod}}`:

```bash
yotsuba add AttackShaders/AttackShaders.csproj --target spirv --target {{plugin}}
```
:::
:::monogame
You will see some messages about Vulkan. They belong to another version of MonoGame, DesktopVK. This project uses DesktopGL.
:::
:::xna

And this one opens the window:

```bash
dotnet run --project Game
```

The folder has a solution, `Game.sln`, with two projects: `Game` is the program and `AttackShaders` are the shaders. If you prefer an editor such as Rider or Visual Studio, run `yotsuba add` first. Then open the solution and press the run button.
:::
:::godot
Unzip the file. From that folder, this command compiles the shaders into the Godot project:

```bash
yotsuba compile AttackShaders/AttackShaders.csproj --target godot --output ../GodotGame/yotsuba_shaders
```

Open the folder `GodotGame` with Godot and press **Play** (`F5`).
:::
:::unity
1. In Unity Hub, create a project with the template **3D (Built-In Render Pipeline)**. Call it `UnityGame`.
2. Unzip the file. Copy the three files of `UnityGame/Assets` to the `Assets` folder of your project, and put the folder `AttackShaders` next to `UnityGame`.
3. From the folder that contains both, compile the shaders into the project:

```bash
yotsuba compile AttackShaders/AttackShaders.csproj --target unity --output ../UnityGame/Assets/Resources
```

4. Go back to Unity. Select `Main Camera` and drag `MyGame` to the Inspector.
5. Press **Play**.
:::

> [!SCENE] keys

Press `Space` and you will see the whole attack. These are the keys:

| Key | What it does |
| --- | --- |
| `Space` | Launches the attack |
| `P` | Stops it and starts it again |
| `I` | Goes to the moment of impact and stays there |
| Arrows | Move forward or back 0.05 seconds |
:::unity

> [!NOTE]
> This code reads the keyboard with the `Input` class. If Unity says that it is not active, open **Edit > Project Settings > Player** and choose **Both** in `Active Input Handling`.
:::

> [!SCENE] rows

## Where does an image start?

This is the cause of almost every image that comes out upside down. An image is a list of rows, one after another. **Which one is first?** It depends on who stores it:

| Who | The first row is |
| --- | --- |
| Direct3D, Metal, Vulkan and WebGPU | The top one |
| OpenGL | The bottom one |

The Shader Viewer took care of this. Now you decide it, and you need two rules:

1. **An image that another pass reads.** What you write with `Uv.Y = 0` has to be read with `Uv.Y = 0`. Otherwise, each pass turns over what the one before did.
2. **The window.** What is at the top of the scene has to appear at the top.

Each rule needs a sign. That is why `Canvas.cs` has two new numbers, `Rows` and `Window`. Your program fills one and leaves the other at 0:

| In {{engine}} | `Rows` | `Window` |
| --- | --- | --- |
:::silknet godot
| Passes 0 to 10, which fill an image | 1 | 0 |
| Pass 11, which draws in the window | 0 | -1 |
:::
:::raylib
| Passes 0 to 10, which fill an image | 1 | 0 |
| Pass 11, which draws in the window | 0 | 1 |
:::
:::xna
| Passes 0 to 10, which fill an image | -1 | 0 |
| Pass 11, which draws in the window | 0 | 1 |
:::
:::unity
| Passes 0 to 10, with Direct3D, Metal or Vulkan | -1 | 0 |
| Passes 0 to 10, with OpenGL | 1 | 0 |
| Pass 11, which draws in the window | 0 | 1 |
:::

:::unity
Unity tells you which case you are in: `SystemInfo.graphicsUVStartsAtTop` is true when the first row is the top one. If the camera has a target of its own and not the window, pass 11 fills an image and uses the sign of the images.
:::
:::silknet
WebGPU puts the height upwards, and the compiler already changes that sign for you. That is why the window has a -1.
:::

> [!SCENE] other

**And in an engine you do not know?** Try it. If the final image is upside down, change the sign of `Window`. If the attack does not match the scene, change the one of `Rows`.

:::monogame kni fna
There is another change in this file. In {{engine}} the shader cannot ask which vertex number it is calculating. **What do I do then?** Send the number as data of the vertex. That is why `Cover` receives a `Corner`:
:::
:::unity
Unity also needs to know if the color has to be converted. That is the number `Linear`, and you will see it below.
:::

:::silknet raylib godot
```csharp title="AttackShaders/Canvas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct CanvasPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec2 Uv;      // to read images: from 0 to 1
    [location(1)] public vec2 Clip;    // to use the camera: from -1 to 1
}

public struct CanvasPixelIn
{
    [location(0)] public vec2 Uv;      // to read images: from 0 to 1
    [location(1)] public vec2 Clip;    // to use the camera: from -1 to 1
}

public struct CanvasData
{
    public vec2 Resolution;
    public float Time;
    public float Rows;      // the direction of the height when an image is filled: 1, -1 or 0
    public float Window;    // the direction of the height when the window is drawn: 1, -1 or 0
}

public abstract class Canvas
{
    [uniform, layout(0, 0)]
    protected CanvasData Data;

    // Three vertices without any buffer: (-1,-1), (3,-1) and (-1,3).
    protected CanvasPixel Cover(int index)
    {
        float x = index == 1 ? 3f : -1f;
        float y = index == 2 ? 3f : -1f;

        CanvasPixel pixel;
        pixel.Uv = new vec2(x, y) * 0.5f + 0.5f;

        // In an image, the row that your engine reads with Uv.Y = 0 is the one filled with Uv.Y = 0.
        // In the window, what is at the top of the scene appears at the top. Your program sets the case it does not use to 0.
        float height = (pixel.Uv.Y * 2f - 1f) * Data.Rows + y * Data.Window;
        pixel.Screen = new vec4(x, height, 0f, 1f);
        pixel.Clip = new vec2(x, y);
        return pixel;
    }

    // The first three numbers of a vec4.
    protected static vec3 Three(vec4 v)
    {
        return new vec3(v.X, v.Y, v.Z);
    }

    // The center is 0 and the height goes from -1 to 1. A circle comes out round in any window.
    protected vec2 Center(vec2 uv)
    {
        vec2 p = uv * 2f - 1f;
        return new vec2(p.X * Data.Resolution.X / Data.Resolution.Y, p.Y);
    }

    // A shift on the canvas, written as a UV shift.
    protected vec2 InUv(vec2 v)
    {
        return new vec2(v.X * Data.Resolution.Y / Data.Resolution.X, v.Y) * 0.5f;
    }
}
```
:::
:::xna
```csharp title="AttackShaders/Canvas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// The number of the corner: 0, 1 or 2. Your program sends it.
public struct Corner
{
    [location(0)] public float Number;
}

public struct CanvasPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec2 Uv;      // to read images: from 0 to 1
    [location(1)] public vec2 Clip;    // to use the camera: from -1 to 1
}

public struct CanvasPixelIn
{
    [location(0)] public vec2 Uv;      // to read images: from 0 to 1
    [location(1)] public vec2 Clip;    // to use the camera: from -1 to 1
}

public struct CanvasData
{
    public vec2 Resolution;
    public float Time;
    public float Rows;      // the direction of the height when an image is filled: 1, -1 or 0
    public float Window;    // the direction of the height when the window is drawn: 1, -1 or 0
}

public abstract class Canvas
{
    [uniform, layout(0, 0)]
    protected CanvasData Data;

    // The three corners of a triangle that covers the image: (-1,-1), (3,-1) and (-1,3).
    protected CanvasPixel Cover(Corner corner)
    {
        float x = corner.Number == 1f ? 3f : -1f;
        float y = corner.Number == 2f ? 3f : -1f;

        CanvasPixel pixel;
        pixel.Uv = new vec2(x, y) * 0.5f + 0.5f;

        // In an image, the row that your engine reads with Uv.Y = 0 is the one filled with Uv.Y = 0.
        // In the window, what is at the top of the scene appears at the top. Your program sets the case it does not use to 0.
        float height = (pixel.Uv.Y * 2f - 1f) * Data.Rows + y * Data.Window;
        pixel.Screen = new vec4(x, height, 0f, 1f);
        pixel.Clip = new vec2(x, y);
        return pixel;
    }

    // The first three numbers of a vec4.
    protected static vec3 Three(vec4 v)
    {
        return new vec3(v.X, v.Y, v.Z);
    }

    // The center is 0 and the height goes from -1 to 1. A circle comes out round in any window.
    protected vec2 Center(vec2 uv)
    {
        vec2 p = uv * 2f - 1f;
        return new vec2(p.X * Data.Resolution.X / Data.Resolution.Y, p.Y);
    }

    // A shift on the canvas, written as a UV shift.
    protected vec2 InUv(vec2 v)
    {
        return new vec2(v.X * Data.Resolution.Y / Data.Resolution.X, v.Y) * 0.5f;
    }
}
```
:::
:::unity
```csharp title="AttackShaders/Canvas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct CanvasPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec2 Uv;      // to read images: from 0 to 1
    [location(1)] public vec2 Clip;    // to use the camera: from -1 to 1
}

public struct CanvasPixelIn
{
    [location(0)] public vec2 Uv;      // to read images: from 0 to 1
    [location(1)] public vec2 Clip;    // to use the camera: from -1 to 1
}

public struct CanvasData
{
    public vec2 Resolution;
    public float Time;
    public float Rows;      // the direction of the height when an image is filled: 1, -1 or 0
    public float Window;    // the direction of the height when the window is drawn: 1, -1 or 0
    public float Linear;     // 1 if Unity converts the color when it draws in the window
}

public abstract class Canvas
{
    [uniform, layout(0, 0)]
    protected CanvasData Data;

    // Three vertices without any buffer: (-1,-1), (3,-1) and (-1,3).
    protected CanvasPixel Cover(int index)
    {
        float x = index == 1 ? 3f : -1f;
        float y = index == 2 ? 3f : -1f;

        CanvasPixel pixel;
        pixel.Uv = new vec2(x, y) * 0.5f + 0.5f;

        // In an image, the row that your engine reads with Uv.Y = 0 is the one filled with Uv.Y = 0.
        // In the window, what is at the top of the scene appears at the top. Your program sets the case it does not use to 0.
        float height = (pixel.Uv.Y * 2f - 1f) * Data.Rows + y * Data.Window;
        pixel.Screen = new vec4(x, height, 0f, 1f);
        pixel.Clip = new vec2(x, y);
        return pixel;
    }

    // The first three numbers of a vec4.
    protected static vec3 Three(vec4 v)
    {
        return new vec3(v.X, v.Y, v.Z);
    }

    // The center is 0 and the height goes from -1 to 1. A circle comes out round in any window.
    protected vec2 Center(vec2 uv)
    {
        vec2 p = uv * 2f - 1f;
        return new vec2(p.X * Data.Resolution.X / Data.Resolution.Y, p.Y);
    }

    // A shift on the canvas, written as a UV shift.
    protected vec2 InUv(vec2 v)
    {
        return new vec2(v.X * Data.Resolution.Y / Data.Resolution.X, v.Y) * 0.5f;
    }
}
```
:::

The shaders of the attack inherit from `Canvas`. You change one file and all of them are right.

:::unity
> [!SCENE] u_changes

## What changes in the shaders for Unity

A Unity material accepts single numbers, groups of four numbers and images. It does not accept a matrix as a setting. **How do I send it?** In four parts: each row is a group of four numbers.

A matrix times a vector is four dot products, one with each row. You already know them:

```csharp title="AttackShaders/CanvasWithDepth.cs" part=true
    protected static vec4 ByRows(vec4 rowX, vec4 rowY, vec4 rowZ, vec4 rowW, vec4 v)
    {
        return new vec4(dot(rowX, v), dot(rowY, v), dot(rowZ, v), dot(rowW, v));
    }
```

The result is the same as `matrix * vector`.

The second change is the image sampler. Unity looks at its **name** to know how to read. `linear_clamp` means two things: it mixes nearby pixels, and at the edge it does not repeat the image.

The third one is color. A Unity project in **Linear** mode converts each color before showing it. But `AttackImage` already gives the color of the screen. With two conversions, the image looks pale:

| What the shader gives | What Unity does | What you see |
| --- | --- | --- |
| 0.5, already converted | It converts it again | 0.73: too light |
| 0.21, with the conversion undone | It converts it | 0.5: correct |

`Color.FromScreen` does the opposite calculation to Unity's. `Linear` is 1 when it is needed and 0 when the project is in **Gamma** mode.
:::

> [!SCENE] list

## The list, without any engine

Twelve passes have fifteen connections and more than fifty values. If you mix them with the commands of the engine, changing one pass means searching all the code.

**The idea:** write the seven answers in a list of data. The engine only goes through it.

:::godot
Each pass says which images it reads **by their number**. `Image` with a 3 is the image that pass 3 filled:

```gdscript tab="GDScript" title="GodotGame/attack.gd"
class_name Attack

# The whole attack: its clock, its camera and its list of passes.
const DURATION := 8.0

# A pass: the shader, the images it reads, the values it receives and the size of the image it fills.
# The values of the camera are null: look_from writes them.
const PASSES := [
	# 0: the scene. In your game, your game draws this image.
	{shader = "TestScene", reads = {}, settings = {InverseViewProjection = null, CameraPosition = null, Sun = 0.9, Sky = 0.45}},

	# 1, 2 and 3: the attack on top of the scene.
	{shader = "AttackMark", reads = {Image = 0}, settings = {InverseViewProjection = null, CameraPosition = null,
		Radius = 2.7, Cracks = 2.1, Shine = 9.0}},
	{shader = "AttackLight", reads = {Image = 1}, settings = {InverseViewProjection = null, CameraPosition = null,
		Tint = Vector4(0.5, 0.28, 1, 1), Shine = 4.0, Haze = 0.35, Circle = 4.0}},
	{shader = "ShockWave", reads = {Image = 2}, settings = {ViewProjection = null, InverseViewProjection = null, CameraPosition = null,
		Tint = Vector4(0.5, 0.28, 1, 1), Bend = 0.16, Shine = 5.0, Pillar = 10.0}},

	# 4 to 8: the glow. Four copies, each one half the size of the one before, and the sum.
	{shader = "ReduceLight", reads = {Image = 3}, scale = 0.5, settings = {Limit = 60.0}},
	{shader = "ReduceLight", reads = {Image = 4}, scale = 0.25, settings = {Limit = 60.0}},
	{shader = "ReduceLight", reads = {Image = 5}, scale = 0.125, settings = {Limit = 60.0}},
	{shader = "ReduceLight", reads = {Image = 6}, scale = 0.0625, settings = {Limit = 60.0}},
	{shader = "AddLight", reads = {Image = 3, Half = 4, Quarter = 5, Eighth = 6, Sixteenth = 7}, settings = {Amount = 0.12, Width = 0.6}},

	# 9 and 10: the two color tables, the usual one and the one for the attack.
	{shader = "ColorTable", reads = {}, fixed = Vector2i(256, 128), settings = {Stops = 0.0, Temperature = 0.0, Contrast = 1.0, Saturation = 1.0,
		Shadows = Vector4(0.12, 0.3, 0.8, 1), Midtones = Vector4(0.6, 0.75, 1, 1), Highlights = Vector4(1, 0.85, 0.7, 1), Strength = 0.0,
		Chosen = Vector4(0.4, 0.2, 1, 1), Boost = 1.0}},
	{shader = "ColorTable", reads = {}, fixed = Vector2i(256, 128), settings = {Stops = 0.0, Temperature = 0.0, Contrast = 1.15, Saturation = 1.15,
		Shadows = Vector4(0.35, 0.1, 0.9, 1), Midtones = Vector4(0.8, 0.6, 1, 1), Highlights = Vector4(1, 0.75, 0.95, 1), Strength = 0.6,
		Chosen = Vector4(0.4, 0.2, 1, 1), Boost = 1.0}},

	# 11: the image that the player sees.
	{shader = "AttackImage", reads = {Light = 8, Table = 9, NewTable = 10}, settings = {Sharpness = 0.3, Corners = 0.35, Grain = 0.15,
		Shake = 0.022, Split = 0.014, Flash = 1.0, Cut = 0.4}},
]
```

```csharp tab="C#" title="GodotGame/Attack.cs"
using System;
using System.Collections.Generic;
using System.Numerics;

// A value that a shader receives: the name of the field and its numbers.
public class Value
{
    public readonly string Name;
    public readonly float[] Numbers;

    public Value(string name, params float[] numbers)
    {
        Name = name;
        Numbers = numbers;
    }
}

// A pass: the shader, the images it reads, the size of the image it fills and the values it receives.
public class Pass
{
    public string Shader;
    public (string Name, int Pass)[] Reads = Array.Empty<(string, int)>();
    public float Scale = 1f;                 // 1 is the size of the window, 0.5 is half
    public (int Width, int Height) Fixed;        // a size that does not depend on the window; 0 if it is not used
    public Value[] Values = Array.Empty<Value>();

    public Pass(string shader) => Shader = shader;

    public (int Width, int Height) SizeFor(int width, int height) =>
        Fixed.Width > 0 ? Fixed : (Math.Max(1, (int)(width * Scale)), Math.Max(1, (int)(height * Scale)));
}

// The whole attack: its clock, its camera and its list of passes. No engine appears here.
public class Attack
{
    private const float Duration = 8f;

    // The values of the camera have no numbers here: LookFrom writes them.
    private static readonly Value View = new("ViewProjection");
    private static readonly Value Inverse = new("InverseViewProjection");
    private static readonly Value Camera = new("CameraPosition");

    public static readonly Pass[] Passes =
    {
        // 0: the scene. In your game, your game draws this image.
        new("TestScene") { Values = new[] { Inverse, Camera, new Value("Sun", 0.9f), new Value("Sky", 0.45f) } },

        // 1, 2 and 3: the attack on top of the scene.
        new("AttackMark")
        {
            Reads = new[] { ("Image", 0) },
            Values = new[] { Inverse, Camera, new Value("Radius", 2.7f), new Value("Cracks", 2.1f), new Value("Shine", 9f) },
        },
        new("AttackLight")
        {
            Reads = new[] { ("Image", 1) },
            Values = new[] { Inverse, Camera, new Value("Tint", 0.5f, 0.28f, 1f, 1f), new Value("Shine", 4f), new Value("Haze", 0.35f), new Value("Circle", 4f) },
        },
        new("ShockWave")
        {
            Reads = new[] { ("Image", 2) },
            Values = new[] { View, Inverse, Camera, new Value("Tint", 0.5f, 0.28f, 1f, 1f), new Value("Bend", 0.16f), new Value("Shine", 5f), new Value("Pillar", 10f) },
        },

        // 4 to 8: the glow. Four copies, each one half the size of the one before, and the sum.
        Reduce(3, 0.5f),
        Reduce(4, 0.25f),
        Reduce(5, 0.125f),
        Reduce(6, 0.0625f),
        new("AddLight")
        {
            Reads = new[] { ("Image", 3), ("Half", 4), ("Quarter", 5), ("Eighth", 6), ("Sixteenth", 7) },
            Values = new[] { new Value("Amount", 0.12f), new Value("Width", 0.6f) },
        },

        // 9 and 10: the two color tables, the usual one and the one for the attack.
        Table(1f, 1f, new Value("Shadows", 0.12f, 0.3f, 0.8f, 1f), new Value("Midtones", 0.6f, 0.75f, 1f, 1f), new Value("Highlights", 1f, 0.85f, 0.7f, 1f), 0f),
        Table(1.15f, 1.15f, new Value("Shadows", 0.35f, 0.1f, 0.9f, 1f), new Value("Midtones", 0.8f, 0.6f, 1f, 1f), new Value("Highlights", 1f, 0.75f, 0.95f, 1f), 0.6f),

        // 11: the image that the player sees.
        new("AttackImage")
        {
            Reads = new[] { ("Light", 8), ("Table", 9), ("NewTable", 10) },
            Values = new[]
            {
                new Value("Sharpness", 0.3f), new Value("Corners", 0.35f), new Value("Grain", 0.15f), new Value("Shake", 0.022f),
                new Value("Split", 0.014f), new Value("Flash", 1f), new Value("Cut", 0.4f),
            },
        },
    };
```
:::
:::silknet raylib xna unity
Start with what repeats. A **value** is a name and its numbers. A **pass** is the answer to the seven questions:
:::
:::silknet raylib xna
```csharp title="Attack.cs" plain=true part=true
using System;
using System.Collections.Generic;
using System.Numerics;

// A value that a shader receives: the name of the field and its numbers.
public class Value
{
    public readonly string Name;
    public readonly float[] Numbers;

    public Value(string name, params float[] numbers)
    {
        Name = name;
        Numbers = numbers;
    }
}

// A pass: the shader, the images it reads, the size of the image it fills and the values it receives.
public class Pass
{
    public string Shader;
    public (string Name, int Pass)[] Reads = Array.Empty<(string, int)>();
    public float Scale = 1f;                 // 1 is the size of the window, 0.5 is half
    public (int Width, int Height) Fixed;        // a size that does not depend on the window; 0 if it is not used
    public Value[] Values = Array.Empty<Value>();

    public Pass(string shader) => Shader = shader;

    public (int Width, int Height) SizeFor(int width, int height) =>
        Fixed.Width > 0 ? Fixed : (Math.Max(1, (int)(width * Scale)), Math.Max(1, (int)(height * Scale)));
}
```
:::
:::unity
```csharp title="Assets/Attack.cs" plain=true part=true
using System;
using System.Collections.Generic;
using System.Numerics;

// A value that a shader receives: the name of the field and its numbers.
public class Value
{
    public readonly string Name;
    public readonly float[] Numbers;

    public Value(string name, params float[] numbers)
    {
        Name = name;
        Numbers = numbers;
    }
}

// A pass: the shader, the images it reads, the size of the image it fills and the values it receives.
public class Pass
{
    public string Shader;
    public (string Name, int Pass)[] Reads = Array.Empty<(string, int)>();
    public float Scale = 1f;                 // 1 is the size of the window, 0.5 is half
    public (int Width, int Height) Fixed;        // a size that does not depend on the window; 0 if it is not used
    public Value[] Values = Array.Empty<Value>();

    public Pass(string shader) => Shader = shader;

    public (int Width, int Height) SizeFor(int width, int height) =>
        Fixed.Width > 0 ? Fixed : (Math.Max(1, (int)(width * Scale)), Math.Max(1, (int)(height * Scale)));
}
```
:::
:::silknet raylib xna unity

Now the list. Each pass says which images it reads **by their number**: `("Image", 3)` is the image that pass 3 filled.
:::
:::silknet raylib xna
```csharp title="Attack.cs" plain=true part=true
// The whole attack: its clock, its camera and its list of passes. No engine appears here.
public class Attack
{
    private const float Duration = 8f;

    // The values of the camera have no numbers here: LookFrom writes them.
    private static readonly Value View = new("ViewProjection");
    private static readonly Value Inverse = new("InverseViewProjection");
    private static readonly Value Camera = new("CameraPosition");

    public static readonly Pass[] Passes =
    {
        // 0: the scene. In your game, your game draws this image.
        new("TestScene") { Values = new[] { Inverse, Camera, new Value("Sun", 0.9f), new Value("Sky", 0.45f) } },

        // 1, 2 and 3: the attack on top of the scene.
        new("AttackMark")
        {
            Reads = new[] { ("Image", 0) },
            Values = new[] { Inverse, Camera, new Value("Radius", 2.7f), new Value("Cracks", 2.1f), new Value("Shine", 9f) },
        },
        new("AttackLight")
        {
            Reads = new[] { ("Image", 1) },
            Values = new[] { Inverse, Camera, new Value("Tint", 0.5f, 0.28f, 1f, 1f), new Value("Shine", 4f), new Value("Haze", 0.35f), new Value("Circle", 4f) },
        },
        new("ShockWave")
        {
            Reads = new[] { ("Image", 2) },
            Values = new[] { View, Inverse, Camera, new Value("Tint", 0.5f, 0.28f, 1f, 1f), new Value("Bend", 0.16f), new Value("Shine", 5f), new Value("Pillar", 10f) },
        },

        // 4 to 8: the glow. Four copies, each one half the size of the one before, and the sum.
        Reduce(3, 0.5f),
        Reduce(4, 0.25f),
        Reduce(5, 0.125f),
        Reduce(6, 0.0625f),
        new("AddLight")
        {
            Reads = new[] { ("Image", 3), ("Half", 4), ("Quarter", 5), ("Eighth", 6), ("Sixteenth", 7) },
            Values = new[] { new Value("Amount", 0.12f), new Value("Width", 0.6f) },
        },

        // 9 and 10: the two color tables, the usual one and the one for the attack.
        Table(1f, 1f, new Value("Shadows", 0.12f, 0.3f, 0.8f, 1f), new Value("Midtones", 0.6f, 0.75f, 1f, 1f), new Value("Highlights", 1f, 0.85f, 0.7f, 1f), 0f),
        Table(1.15f, 1.15f, new Value("Shadows", 0.35f, 0.1f, 0.9f, 1f), new Value("Midtones", 0.8f, 0.6f, 1f, 1f), new Value("Highlights", 1f, 0.75f, 0.95f, 1f), 0.6f),

        // 11: the image that the player sees.
        new("AttackImage")
        {
            Reads = new[] { ("Light", 8), ("Table", 9), ("NewTable", 10) },
            Values = new[]
            {
                new Value("Sharpness", 0.3f), new Value("Corners", 0.35f), new Value("Grain", 0.15f), new Value("Shake", 0.022f),
                new Value("Split", 0.014f), new Value("Flash", 1f), new Value("Cut", 0.4f),
            },
        },
    };
```
:::
:::unity
```csharp title="Assets/Attack.cs" plain=true part=true
// The whole attack: its clock, its camera and its list of passes. No engine appears here.
public class Attack
{
    private const float Duration = 8f;

    // The values of the camera have no numbers here: LookFrom writes them.
    private static readonly Value View = new("ViewProjection");
    private static readonly Value Inverse = new("InverseViewProjection");
    private static readonly Value Camera = new("CameraPosition");

    public static readonly Pass[] Passes =
    {
        // 0: the scene. In your game, your game draws this image.
        new("TestScene") { Values = new[] { Inverse, Camera, new Value("Sun", 0.9f), new Value("Sky", 0.45f) } },

        // 1, 2 and 3: the attack on top of the scene.
        new("AttackMark")
        {
            Reads = new[] { ("Image", 0) },
            Values = new[] { Inverse, Camera, new Value("Radius", 2.7f), new Value("Cracks", 2.1f), new Value("Shine", 9f) },
        },
        new("AttackLight")
        {
            Reads = new[] { ("Image", 1) },
            Values = new[] { Inverse, Camera, new Value("Tint", 0.5f, 0.28f, 1f, 1f), new Value("Shine", 4f), new Value("Haze", 0.35f), new Value("Circle", 4f) },
        },
        new("ShockWave")
        {
            Reads = new[] { ("Image", 2) },
            Values = new[] { View, Inverse, Camera, new Value("Tint", 0.5f, 0.28f, 1f, 1f), new Value("Bend", 0.16f), new Value("Shine", 5f), new Value("Pillar", 10f) },
        },

        // 4 to 8: the glow. Four copies, each one half the size of the one before, and the sum.
        Reduce(3, 0.5f),
        Reduce(4, 0.25f),
        Reduce(5, 0.125f),
        Reduce(6, 0.0625f),
        new("AddLight")
        {
            Reads = new[] { ("Image", 3), ("Half", 4), ("Quarter", 5), ("Eighth", 6), ("Sixteenth", 7) },
            Values = new[] { new Value("Amount", 0.12f), new Value("Width", 0.6f) },
        },

        // 9 and 10: the two color tables, the usual one and the one for the attack.
        Table(1f, 1f, new Value("Shadows", 0.12f, 0.3f, 0.8f, 1f), new Value("Midtones", 0.6f, 0.75f, 1f, 1f), new Value("Highlights", 1f, 0.85f, 0.7f, 1f), 0f),
        Table(1.15f, 1.15f, new Value("Shadows", 0.35f, 0.1f, 0.9f, 1f), new Value("Midtones", 0.8f, 0.6f, 1f, 1f), new Value("Highlights", 1f, 0.75f, 0.95f, 1f), 0.6f),

        // 11: the image that the player sees.
        new("AttackImage")
        {
            Reads = new[] { ("Light", 8), ("Table", 9), ("NewTable", 10) },
            Values = new[]
            {
                new Value("Sharpness", 0.3f), new Value("Corners", 0.35f), new Value("Grain", 0.15f), new Value("Shake", 0.022f),
                new Value("Split", 0.014f), new Value("Flash", 1f), new Value("Cut", 0.4f),
            },
        },
    };
```
:::
:::silknet raylib xna unity

`ReduceLight` repeats four times and `ColorTable` twice. Two short methods avoid copying those lines:
:::
:::silknet raylib xna
```csharp title="Attack.cs" plain=true part=true
    private readonly Dictionary<string, float[]> camera = new();

    public float Seconds { get; private set; }
    public bool Paused { get; set; }

    private static Pass Reduce(int source, float scale) =>
        new("ReduceLight") { Reads = new[] { ("Image", source) }, Scale = scale, Values = new[] { new Value("Limit", 60f) } };

    private static Pass Table(float contrast, float saturation, Value shadows, Value midtones, Value highlights, float strength) =>
        new("ColorTable")
        {
            Fixed = (256, 128),
            Values = new[]
            {
                new Value("Stops", 0f), new Value("Temperature", 0f), new Value("Contrast", contrast), new Value("Saturation", saturation),
                shadows, midtones, highlights, new Value("Strength", strength), new Value("Chosen", 0.4f, 0.2f, 1f, 1f), new Value("Boost", 1f),
            },
        };
```
:::
:::unity
```csharp title="Assets/Attack.cs" plain=true part=true
    private readonly Dictionary<string, float[]> camera = new();

    public float Seconds { get; private set; }
    public bool Paused { get; set; }

    private static Pass Reduce(int source, float scale) =>
        new("ReduceLight") { Reads = new[] { ("Image", source) }, Scale = scale, Values = new[] { new Value("Limit", 60f) } };

    private static Pass Table(float contrast, float saturation, Value shadows, Value midtones, Value highlights, float strength) =>
        new("ColorTable")
        {
            Fixed = (256, 128),
            Values = new[]
            {
                new Value("Stops", 0f), new Value("Temperature", 0f), new Value("Contrast", contrast), new Value("Saturation", saturation),
                shadows, midtones, highlights, new Value("Strength", strength), new Value("Chosen", 0.4f, 0.2f, 1f, 1f), new Value("Boost", 1f),
            },
        };
```
:::

> [!SCENE] read

Read one pass out loud: *"`AttackLight` reads the image of pass 1 and receives a tint, a shine, a haze and a circle"*. It is the same thing you saw in the panel of the viewer.

:::silknet raylib xna unity
The values go **in the same order** as in the `Settings` struct of each shader. There is not a single word of {{engine}} in the list. If one day you change engines, this file stays the same.
:::
:::godot
The name of each value is the name of the field in the `Settings` struct of the shader. There is almost nothing of Godot in the list. If one day you change engines, this data stays the same.
:::

> [!SCENE] clock

### A clock that waits

In the viewer, time started by itself and repeated. In a game, the attack starts when the person presses a button. That is why the attack has **its own clock**:

| Moment | `Seconds` | What you see |
| --- | --- | --- |
| Nobody has pressed | 0 | The calm courtyard |
| You press `Space` | 0.0001, and it grows | The charge |
| 3.3 seconds later | 3.3 | The impact |
| When it reaches 8 | It goes back to 0 | The calm courtyard |

This is the whole clock:

:::godot
```gdscript tab="GDScript" title="GodotGame/attack.gd"
# The clock waits at 0. Launch starts it, and when it reaches 8 it goes back to 0.
func launch() -> void:
	paused = false
	seconds = 0.0001


func advance(delta: float) -> void:
	if paused or seconds <= 0.0:
		return
	seconds += delta
	if seconds >= DURATION:
		seconds = 0.0


# Goes to an exact moment and stays there. It is useful to look at one frame calmly.
func go_to(new_time: float) -> void:
	seconds = clampf(new_time, 0.0, DURATION)
	paused = true
```

```csharp tab="C#" title="GodotGame/Attack.cs"
    // The clock waits at 0. Launch starts it, and when it reaches 8 it goes back to 0.
    public void Launch()
    {
        Paused = false;
        Seconds = 0.0001f;
    }

    public void Advance(float delta)
    {
        if (Paused || Seconds <= 0f) return;
        Seconds += delta;
        if (Seconds >= Duration) Seconds = 0f;
    }

    // Goes to an exact moment and stays there. It is useful to look at one frame calmly.
    public void GoTo(float seconds)
    {
        Seconds = Math.Clamp(seconds, 0f, Duration);
        Paused = true;
    }
```
:::
:::silknet raylib xna
```csharp title="Attack.cs" plain=true part=true
    // The clock waits at 0. Launch starts it, and when it reaches 8 it goes back to 0.
    public void Launch()
    {
        Paused = false;
        Seconds = 0.0001f;
    }

    public void Advance(float delta)
    {
        if (Paused || Seconds <= 0f) return;
        Seconds += delta;
        if (Seconds >= Duration) Seconds = 0f;
    }

    // Goes to an exact moment and stays there. It is useful to look at one frame calmly.
    public void GoTo(float seconds)
    {
        Seconds = Math.Clamp(seconds, 0f, Duration);
        Paused = true;
    }
```
:::
:::unity
```csharp title="Assets/Attack.cs" plain=true part=true
    // The clock waits at 0. Launch starts it, and when it reaches 8 it goes back to 0.
    public void Launch()
    {
        Paused = false;
        Seconds = 0.0001f;
    }

    public void Advance(float delta)
    {
        if (Paused || Seconds <= 0f) return;
        Seconds += delta;
        if (Seconds >= Duration) Seconds = 0f;
    }

    // Goes to an exact moment and stays there. It is useful to look at one frame calmly.
    public void GoTo(float seconds)
    {
        Seconds = Math.Clamp(seconds, 0f, Duration);
        Paused = true;
    }
```
:::

`Plan` gives 0 at second 0. That is why you can leave the passes on and no effect is visible. In chapter 24 you will turn them off to save time.

> [!SCENE] camera

### The camera

The viewer also gave you the camera. **What do the passes need from it?** Three things:

| Value | What for |
| --- | --- |
| `ViewProjection` | To take a point of the world to the image |
| `InverseViewProjection` | To take a pixel of the image to the world |
| `CameraPosition` | To know where each ray starts |

The first one comes from two matrices: where the camera is, and how much it covers. The second one is its inverse:

:::godot
```gdscript tab="GDScript" title="GodotGame/attack.gd"
# The matrices of the camera, with the same calculations that the Shader Viewer does.
func look_from(position: Vector3, target: Vector3, aspect: float) -> void:
	var place := Transform3D(Basis(), position).looking_at(target)
	var view := Projection.create_perspective(45.0, aspect, 0.05, 100.0) * Projection(place.affine_inverse())
	_camera.ViewProjection = view
	_camera.InverseViewProjection = view.inverse()
	_camera.CameraPosition = Vector4(position.x, position.y, position.z, 1)


# The value written in the list of passes, or the one of the camera if the list has null.
func read(field: String, value: Variant) -> Variant:
	return _camera[field] if value == null else value
```

```csharp tab="C#" title="GodotGame/Attack.cs"
    // The matrices of the camera, with the same calculations that the Shader Viewer does.
    public void LookFrom(Vector3 position, Vector3 target, float aspect)
    {
        Matrix4x4 view = Matrix4x4.CreateLookAt(position, target, Vector3.UnitY)
            * Matrix4x4.CreatePerspectiveFieldOfView(MathF.PI / 4f, aspect, 0.05f, 100f);
        Matrix4x4.Invert(view, out Matrix4x4 inverse);
        camera["ViewProjection"] = AsNumbers(view);
        camera["InverseViewProjection"] = AsNumbers(inverse);
        camera["CameraPosition"] = new[] { position.X, position.Y, position.Z, 1f };
    }

    // The numbers of a value: the ones in the list of passes, or the ones of the camera if the list has none.
    public float[] Read(Value value) => value.Numbers.Length > 0 ? value.Numbers : camera[value.Name];

    private static float[] AsNumbers(Matrix4x4 m) => new[]
    {
        m.M11, m.M12, m.M13, m.M14, m.M21, m.M22, m.M23, m.M24,
        m.M31, m.M32, m.M33, m.M34, m.M41, m.M42, m.M43, m.M44,
    };
}
```
:::
:::silknet raylib xna
```csharp title="Attack.cs" plain=true part=true
    // The matrices of the camera, with the same calculations that the Shader Viewer does.
    public void LookFrom(Vector3 position, Vector3 target, float aspect)
    {
        Matrix4x4 view = Matrix4x4.CreateLookAt(position, target, Vector3.UnitY)
            * Matrix4x4.CreatePerspectiveFieldOfView(MathF.PI / 4f, aspect, 0.05f, 100f);
        Matrix4x4.Invert(view, out Matrix4x4 inverse);
        camera["ViewProjection"] = AsNumbers(view);
        camera["InverseViewProjection"] = AsNumbers(inverse);
        camera["CameraPosition"] = new[] { position.X, position.Y, position.Z, 1f };
    }

    // The numbers of a value: the ones in the list of passes, or the ones of the camera if the list has none.
    public float[] Read(Value value) => value.Numbers.Length > 0 ? value.Numbers : camera[value.Name];

    private static float[] AsNumbers(Matrix4x4 m) => new[]
    {
        m.M11, m.M12, m.M13, m.M14, m.M21, m.M22, m.M23, m.M24,
        m.M31, m.M32, m.M33, m.M34, m.M41, m.M42, m.M43, m.M44,
    };
}
```
:::
:::unity
```csharp title="Assets/Attack.cs" plain=true part=true
    // The matrices of the camera, with the same calculations that the Shader Viewer does.
    public void LookFrom(Vector3 position, Vector3 target, float aspect)
    {
        Matrix4x4 view = Matrix4x4.CreateLookAt(position, target, Vector3.UnitY)
            * Matrix4x4.CreatePerspectiveFieldOfView(MathF.PI / 4f, aspect, 0.05f, 100f);
        Matrix4x4.Invert(view, out Matrix4x4 inverse);
        camera["ViewProjection"] = AsNumbers(view);
        camera["InverseViewProjection"] = AsNumbers(inverse);
        camera["CameraPosition"] = new[] { position.X, position.Y, position.Z, 1f };
    }

    // The numbers of a value: the ones in the list of passes, or the ones of the camera if the list has none.
    public float[] Read(Value value) => value.Numbers.Length > 0 ? value.Numbers : camera[value.Name];

    private static float[] AsNumbers(Matrix4x4 m) => new[]
    {
        m.M11, m.M12, m.M13, m.M14, m.M21, m.M22, m.M23, m.M24,
        m.M31, m.M32, m.M33, m.M34, m.M41, m.M42, m.M43, m.M44,
    };
}
```
:::

In your game, give this method the position of **your** camera. If the scene and the attack use different cameras, the circle slides over the floor.

> [!SCENE] painter

## The painter

The painter goes through the list and gives the commands to the engine. It does three jobs, and each one happens at a different moment:

| When | What it does |
| --- | --- |
| Once, at the start | It loads the shaders |
| When the size of the window changes | It creates the images |
| In every frame | It sends the values and draws the twelve passes |

Creating an image is slow. If you create eleven in every frame, the game stutters. That is why the images are kept and used again.

The images store **16 bits with decimals** in each channel. With the usual 8 bits, light cannot go above 1 and the glow disappears. Besides, the alpha has to store a distance, and with 8 bits it would only have 256 values.

:::silknet
> [!SCENE] p_silk

### In Silk.NET with WebGPU

WebGPU wants to know **before drawing** which layout everything has. These are its words:

| Word | What it is |
| --- | --- |
| `RenderPipeline` | The shader, plus the format of the image it fills |
| `BindGroupLayout` | The layout of a group of resources: "an image goes here, a block goes here" |
| `BindGroup` | The real resources, in those places |
| `RenderPassEncoder` | The commands of one pass |

**First, what it keeps.** For each pass: its pipeline, its two blocks of values and its image.

```csharp title="Painter.cs" plain=true part=true
// Draws the list of passes of Attack.cs with WebGPU.
public sealed unsafe class Painter
{
    // 16 bits with decimals per channel: light can go above 1 and alpha can store a distance.
    private const TextureFormat WithLight = TextureFormat.Rgba16float;
    private const TextureFormat Screen = TextureFormat.Bgra8Unorm;

    // What the graphics card needs to draw a pass.
    private struct ReadyPass
    {
        public RenderPipeline* Pipeline;
        public Buffer* Data;      // size, time and vertical direction
        public Buffer* Settings;    // the values of the pass
        public Texture* Image;
        public TextureView* View;
        public int Width, Height;
    }

    // A resource that the shader declares: its group, its number inside the group, its name and its type.
    private record Resource(int Group, uint Number, string Name, string Type);

    private readonly WebGPU wgpu = WebGPU.GetApi();
    private readonly List<Resource>[] resources = new List<Resource>[Attack.Passes.Length];
    private readonly nint[][] layouts = new nint[Attack.Passes.Length][];    // one BindGroupLayout per group
    private readonly nint[][] groups = new nint[Attack.Passes.Length][];    // one BindGroup per group
    private readonly ReadyPass[] readyPasses = new ReadyPass[Attack.Passes.Length];
    private readonly Instance* instance;
    private readonly Surface* surface;
    private readonly Device* device;
    private readonly Queue* queue;
    private readonly Sampler* sampler;
    private int width, height;
```

**At the start**, it asks for the graphics card. It also creates the image sampler: it mixes nearby pixels, and at the edge it does not repeat the image.

```csharp title="Painter.cs" plain=true part=true
    public Painter(IWindow window)
    {
        instance = wgpu.CreateInstance(new InstanceDescriptor());
        surface = WindowSurface.Create(wgpu, instance, window);

        Adapter* adapter = null;
        Device* received = null;
        wgpu.InstanceRequestAdapter(instance, new RequestAdapterOptions { CompatibleSurface = surface },
            new PfnRequestAdapterCallback((_, a, _, _) => adapter = a), null);
        wgpu.AdapterRequestDevice(adapter, new DeviceDescriptor(),
            new PfnRequestDeviceCallback((_, d, _, _) => received = d), null);
        device = received;
        queue = wgpu.DeviceGetQueue(device);

        sampler = wgpu.DeviceCreateSampler(device, new SamplerDescriptor
        {
            MagFilter = FilterMode.Linear,
            MinFilter = FilterMode.Linear,
            AddressModeU = AddressMode.ClampToEdge,
            AddressModeV = AddressMode.ClampToEdge,
            AddressModeW = AddressMode.ClampToEdge,
            MaxAnisotropy = 1,
        });

        for (int i = 0; i < readyPasses.Length; i++) PrepareShader(i);
        Resize(window.FramebufferSize.X, window.FramebufferSize.Y);
    }
```

**Which number does each resource have?** The compiler writes it in the WGSL text, for example `@group(0) @binding(2) var Image`. `PrepareShader` reads that line. This way the shader and the program cannot contradict each other.

```csharp title="Painter.cs" plain=true part=true
    private static bool IsLast(int i) => i == Attack.Passes.Length - 1;

    // The shader, the layout of its resources and its two blocks of values. It is done once.
    private void PrepareShader(int i)
    {
        Pass pass = Attack.Passes[i];
        ref ReadyPass ready = ref readyPasses[i];

        // The Metal backend already uses the name VertexOutput: we give the shader's struct another one.
        string wgsl = Compiled.Read(pass.Shader).Replace("VertexOutput", "VertexOut");
        var source = new ShaderModuleWGSLDescriptor
        {
            Chain = new ChainedStruct { SType = SType.ShaderModuleWgslDescriptor },
            Code = (byte*)SilkMarshal.StringToPtr(wgsl),
        };
        ShaderModule* module = wgpu.DeviceCreateShaderModule(device, new ShaderModuleDescriptor { NextInChain = (ChainedStruct*)&source });

        // The file says the group and the number of each resource. Reading them from there avoids writing them twice.
        resources[i] = Regex.Matches(wgsl, @"@group\((\d+)\) @binding\((\d+)\)\s*var(?:<uniform>)? (\w+): (\w+)")
            .Select(m => new Resource(int.Parse(m.Groups[1].Value), uint.Parse(m.Groups[2].Value), m.Groups[3].Value, m.Groups[4].Value)).ToList();
        int count = resources[i].Max(r => r.Group) + 1;
        layouts[i] = new nint[count];
        groups[i] = new nint[count];
        for (int g = 0; g < count; g++)
        {
            Resource[] own = resources[i].Where(r => r.Group == g).ToArray();
            var layout = new BindGroupLayoutEntry[own.Length];
            for (int n = 0; n < own.Length; n++)
            {
                layout[n] = new BindGroupLayoutEntry { Binding = own[n].Number, Visibility = ShaderStage.Vertex | ShaderStage.Fragment };
                if (own[n].Type == "texture_2d") layout[n].Texture = new TextureBindingLayout { SampleType = TextureSampleType.Float, ViewDimension = TextureViewDimension.Dimension2D };
                else if (own[n].Type == "sampler") layout[n].Sampler = new SamplerBindingLayout { Type = SamplerBindingType.Filtering };
                else layout[n].Buffer = new BufferBindingLayout { Type = BufferBindingType.Uniform };
            }
            fixed (BindGroupLayoutEntry* e = layout)
                layouts[i][g] = (nint)wgpu.DeviceCreateBindGroupLayout(device, new BindGroupLayoutDescriptor { EntryCount = (nuint)own.Length, Entries = e });
        }

        ready.Data = CreateBlock(32);
        ready.Settings = CreateBlock(256);

        // The pipeline: the shader, the layout of its resources and the format of the image that it fills.
        PipelineLayout* allLayouts;
        fixed (nint* f = layouts[i]) allLayouts = wgpu.DeviceCreatePipelineLayout(device, new PipelineLayoutDescriptor { BindGroupLayoutCount = (nuint)count, BindGroupLayouts = (BindGroupLayout**)f });
        var target = new ColorTargetState { Format = IsLast(i) ? Screen : WithLight, WriteMask = ColorWriteMask.All };
        var fragment = new FragmentState { Module = module, EntryPoint = (byte*)SilkMarshal.StringToPtr("Fragment"), TargetCount = 1, Targets = &target };
        ready.Pipeline = wgpu.DeviceCreateRenderPipeline(device, new RenderPipelineDescriptor
        {
            Layout = allLayouts,
            Vertex = new VertexState { Module = module, EntryPoint = (byte*)SilkMarshal.StringToPtr("Vertex") },
            Primitive = new PrimitiveState { Topology = PrimitiveTopology.TriangleList, CullMode = CullMode.None },
            Multisample = new MultisampleState { Count = 1, Mask = ~0u },
            Fragment = &fragment,
        });
    }
```

`Compiled.cs` joins the name in the list with the text of the shader. `add` wrote that text inside the shader project, so the game does not look for any file:

```csharp title="Compiled.cs" plain=true
using ProductionShaders;
using YotsubaShader;

// The WGSL text of each shader. The add command wrote it.
public static class Compiled
{
    public static string Read(string shader) => shader switch
    {
        "TestScene" => new TestScene().ToWgsl(),
        "AttackMark" => new AttackMark().ToWgsl(),
        "AttackLight" => new AttackLight().ToWgsl(),
        "ShockWave" => new ShockWave().ToWgsl(),
        "ReduceLight" => new ReduceLight().ToWgsl(),
        "AddLight" => new AddLight().ToWgsl(),
        "ColorTable" => new ColorTable().ToWgsl(),
        "AttackImage" => new AttackImage().ToWgsl(),
        _ => throw new ArgumentException($"There is no shader named {shader}."),
    };
}
```

**When the window changes**, it creates the images. Each one has two permissions: one pass draws on it (`RenderAttachment`) and another one reads it (`TextureBinding`). Then it joins each resource of the shader with its image. The images are new, and that is why they have to be joined again.

```csharp title="Painter.cs" plain=true part=true
    // The images depend on the size of the window: they are created again every time it changes.
    public void Resize(int newWidth, int newHeight)
    {
        if (newWidth < 1 || newHeight < 1) return;
        (width, height) = (newWidth, newHeight);
        wgpu.SurfaceConfigure(surface, new SurfaceConfiguration
        {
            Device = device,
            Format = Screen,
            Usage = TextureUsage.RenderAttachment,
            Width = (uint)width,
            Height = (uint)height,
            PresentMode = PresentMode.Fifo,
            AlphaMode = CompositeAlphaMode.Auto,
        });

        for (int i = 0; i < readyPasses.Length; i++)
        {
            ref ReadyPass ready = ref readyPasses[i];
            if (ready.Image != null)
            {
                wgpu.TextureViewRelease(ready.View);
                wgpu.TextureRelease(ready.Image);
            }

            (ready.Width, ready.Height) = Attack.Passes[i].SizeFor(width, height);
            if (IsLast(i)) continue;
            ready.Image = wgpu.DeviceCreateTexture(device, new TextureDescriptor
            {
                Usage = TextureUsage.RenderAttachment | TextureUsage.TextureBinding,
                Dimension = TextureDimension.Dimension2D,
                Size = new Extent3D((uint)ready.Width, (uint)ready.Height, 1),
                Format = WithLight,
                MipLevelCount = 1,
                SampleCount = 1,
            });
            ready.View = wgpu.TextureCreateView(ready.Image, null);
        }

        for (int i = 0; i < readyPasses.Length; i++) BindResources(i);
    }

    // Joins each resource of the shader with its block or with the image that another pass filled.
    private void BindResources(int i)
    {
        Pass pass = Attack.Passes[i];
        ref ReadyPass ready = ref readyPasses[i];
        for (int g = 0; g < groups[i].Length; g++)
        {
            if (groups[i][g] != 0) wgpu.BindGroupRelease((BindGroup*)groups[i][g]);
            Resource[] own = resources[i].Where(r => r.Group == g).ToArray();
            var entries = new BindGroupEntry[own.Length];
            for (int n = 0; n < own.Length; n++)
            {
                entries[n] = new BindGroupEntry { Binding = own[n].Number };
                if (own[n].Type == "texture_2d") entries[n].TextureView = readyPasses[pass.Reads.First(x => x.Name == own[n].Name).Pass].View;
                else if (own[n].Type == "sampler") entries[n].Sampler = sampler;
                else if (own[n].Name == "Data") { entries[n].Buffer = ready.Data; entries[n].Size = 32; }
                else { entries[n].Buffer = ready.Settings; entries[n].Size = 256; }
            }
            fixed (BindGroupEntry* e = entries)
                groups[i][g] = (nint)wgpu.DeviceCreateBindGroup(device, new BindGroupDescriptor { Layout = (BindGroupLayout*)layouts[i][g], EntryCount = (nuint)own.Length, Entries = e });
        }
    }
```

**In every frame**, it opens a pass, draws 3 vertices and closes it. Twelve times. At the end it sends all the commands together and shows the window.

```csharp title="Painter.cs" plain=true part=true
    public void Draw(Attack attack)
    {
        SurfaceTexture current;
        wgpu.SurfaceGetCurrentTexture(surface, &current);
        if (current.Texture == null) return;
        TextureView* window = wgpu.TextureCreateView(current.Texture, null);
        CommandEncoder* commands = wgpu.DeviceCreateCommandEncoder(device, null);

        for (int i = 0; i < readyPasses.Length; i++)
        {
            ref ReadyPass ready = ref readyPasses[i];
            WriteValues(i, attack);

            var color = new RenderPassColorAttachment
            {
                View = IsLast(i) ? window : ready.View,
                LoadOp = LoadOp.Clear,
                StoreOp = StoreOp.Store,
            };
            RenderPassEncoder* pass = wgpu.CommandEncoderBeginRenderPass(commands, new RenderPassDescriptor { ColorAttachmentCount = 1, ColorAttachments = &color });
            wgpu.RenderPassEncoderSetPipeline(pass, ready.Pipeline);
            for (int g = 0; g < groups[i].Length; g++) wgpu.RenderPassEncoderSetBindGroup(pass, (uint)g, (BindGroup*)groups[i][g], 0, null);
            wgpu.RenderPassEncoderDraw(pass, 3, 1, 0, 0);
            wgpu.RenderPassEncoderEnd(pass);
            wgpu.RenderPassEncoderRelease(pass);
        }

        CommandBuffer* list = wgpu.CommandEncoderFinish(commands, null);
        wgpu.QueueSubmit(queue, 1, &list);
        wgpu.SurfacePresent(surface);
        wgpu.CommandBufferRelease(list);
        wgpu.CommandEncoderRelease(commands);
        wgpu.TextureViewRelease(window);
        wgpu.TextureRelease(current.Texture);
    }
```

**Where does each value go inside the block?** WebGPU has a rule: a `vec4` and a matrix start at a multiple of 4. Look at the end of `ColorTable`:

| Value | Places it takes |
| --- | --- |
| `Highlights`, a `vec4` | 12 to 15 |
| `Strength`, a number | 16 |
| Nothing | 17 to 19 |
| `Chosen`, a `vec4` | 20 to 23 |

`WriteValues` leaves that gap. Without it, `Chosen` would receive numbers of another value.

```csharp title="Painter.cs" plain=true part=true
    private void WriteValues(int i, Attack attack)
    {
        ref ReadyPass ready = ref readyPasses[i];

        // Size, time, and the direction of the height: one for the images and the opposite one for the window.
        bool window = IsLast(i);
        Write(ready.Data, [ready.Width, ready.Height, attack.Seconds, window ? 0f : 1f, window ? -1f : 0f]);

        // Inside a block, a vec2 starts at an even position, and a vec3, a vec4 or a matrix starts at a multiple of 4.
        var numbers = new List<float>();
        foreach (Value value in Attack.Passes[i].Values)
        {
            float[] own = attack.Read(value);
            int step = own.Length switch { 1 => 1, 2 => 2, _ => 4 };
            while (numbers.Count % step != 0) numbers.Add(0f);
            numbers.AddRange(own);
        }
        Write(ready.Settings, numbers.ToArray());
    }

    private void Write(Buffer* block, float[] numbers)
    {
        fixed (float* p = numbers) wgpu.QueueWriteBuffer(queue, block, 0, p, (nuint)(numbers.Length * sizeof(float)));
    }

    private Buffer* CreateBlock(ulong bytes) =>
        wgpu.DeviceCreateBuffer(device, new BufferDescriptor { Usage = BufferUsage.Uniform | BufferUsage.CopyDst, Size = bytes });
}
```

The surface of the window needs different lines on each system. They are in `WindowSurface.cs`, and [the Silk.NET guide](../engines/silknet-reference.md) explains them.

`Program.cs` opens the window and joins the two parts:

```csharp title="Program.cs" plain=true
using System.Numerics;
using Silk.NET.Input;
using Silk.NET.Maths;
using Silk.NET.Windowing;

var options = WindowOptions.Default with
{
    Size = new Vector2D<int>(960, 600),
    Title = "Space: launch the attack",
    API = GraphicsAPI.None,
};

using IWindow window = Window.Create(options);
var attack = new Attack();
Painter? painter = null;

window.Load += () =>
{
    painter = new Painter(window);
    foreach (IKeyboard keyboard in window.CreateInput().Keyboards) keyboard.KeyDown += (_, key, _) => Press(key);
};
window.FramebufferResize += size => painter?.Resize(size.X, size.Y);
window.Update += delta => attack.Advance((float)delta);
window.Render += _ =>
{
    Vector2D<int> size = window.FramebufferSize;
    if (size.X < 1 || size.Y < 1) return;
    attack.LookFrom(new Vector3(0f, 0.0646f, 3.5858f), new Vector3(0f, -0.25f, 0.1f), (float)size.X / size.Y);
    painter?.Draw(attack);
};
window.Run();

void Press(Key key)
{
    switch (key)
    {
        case Key.Space: attack.Launch(); break;
        case Key.P: attack.Paused = !attack.Paused; break;
        case Key.I: attack.GoTo(3.36f); break;    // the impact
        case Key.Right: attack.GoTo(attack.Seconds + 0.05f); break;
        case Key.Left: attack.GoTo(attack.Seconds - 0.05f); break;
        case Key.Escape: window.Close(); break;
    }
}
```
:::
:::raylib
> [!SCENE] p_ray

### In raylib

The images of `LoadRenderTexture` store 8 bits per channel, and raylib does not send blocks of uniforms. **What do I do?** raylib draws with OpenGL, and you can ask it for the OpenGL functions. `Gl.cs` gathers them with short names.

| What the pass needs | What it uses |
| --- | --- |
| An image with decimals | An `RGBA16F` texture and a `Framebuffer` to draw on it |
| The values | A block at binding 0 and another one at 1 |
| The images it reads | A unit number for each `sampler2D` |
| The triangle | `glDrawArrays` with 3 vertices and no data |

**At the start**, it loads the shaders and numbers their blocks and their images:

```csharp title="Painter.cs" plain=true part=true
using Raylib_cs;
using YotsubaShader.Language;

// Draws the list of passes of Attack.cs with raylib's OpenGL.
public class Painter
{
    private readonly uint[] programs = new uint[Attack.Passes.Length];
    private readonly uint[] images = new uint[Attack.Passes.Length];
    private readonly uint[] framebuffers = new uint[Attack.Passes.Length];    // framebuffer 0 is the window
    private readonly uint data = Gl.GenBuffer(), settings = Gl.GenBuffer(), noVertices = Gl.GenVertexArray();
    private int width, height;

    public Painter()
    {
        for (int i = 0; i < programs.Length; i++)
        {
            Pass pass = Attack.Passes[i];
            programs[i] = Raylib.LoadShaderFromMemory(Compiled.Read(pass.Shader, Stage.Vertex), Compiled.Read(pass.Shader, Stage.Fragment)).Id;
            if (!IsLast(i)) framebuffers[i] = Gl.GenFramebuffer();

            Gl.UseProgram(programs[i]);
            Gl.NumberBlocks(programs[i]);
            for (int n = 0; n < pass.Reads.Length; n++) Gl.NumberImage(programs[i], pass.Reads[n].Name, n);
        }
    }

    private static bool IsLast(int i) => i == Attack.Passes.Length - 1;
```

`Compiled.cs` joins the name in the list with the text of the shader. `add` wrote that text inside the shader project, so the game does not look for any file:

```csharp title="Compiled.cs" plain=true
using ProductionShaders;
using YotsubaShader;
using YotsubaShader.Language;

// The GLSL text of each stage of a shader. The add command wrote it.
public static class Compiled
{
    public static string Read(string shader, Stage stage) => shader switch
    {
        "TestScene" => new TestScene().ToGlsl(stage),
        "AttackMark" => new AttackMark().ToGlsl(stage),
        "AttackLight" => new AttackLight().ToGlsl(stage),
        "ShockWave" => new ShockWave().ToGlsl(stage),
        "ReduceLight" => new ReduceLight().ToGlsl(stage),
        "AddLight" => new AddLight().ToGlsl(stage),
        "ColorTable" => new ColorTable().ToGlsl(stage),
        "AttackImage" => new AttackImage().ToGlsl(stage),
        _ => throw new ArgumentException($"There is no shader named {shader}."),
    };
}
```

**When the window changes**, it creates the images and joins each one to its framebuffer:

```csharp title="Painter.cs" plain=true part=true
    // The images depend on the size of the window: they are created again every time it changes.
    private void Prepare(int newWidth, int newHeight)
    {
        if (newWidth == width && newHeight == height) return;
        (width, height) = (newWidth, newHeight);
        for (int i = 0; i < images.Length - 1; i++)
        {
            if (images[i] != 0) Gl.DeleteTexture(images[i]);
            var (w, h) = Attack.Passes[i].SizeFor(width, height);
            images[i] = Gl.CreateImage(w, h);
            Gl.AttachImage(framebuffers[i], images[i]);
        }
    }
```

**In every frame**, it chooses where it draws, sends the values, connects the images and draws the triangle:

```csharp title="Painter.cs" plain=true part=true
    public void Draw(Attack attack, int windowWidth, int windowHeight)
    {
        Prepare(windowWidth, windowHeight);

        // raylib mixes each drawing with what is below. A pass replaces the whole image, alpha included.
        Gl.Disable(Gl.Blend);
        Gl.Disable(Gl.CullFace);    // raylib does not draw a triangle that is facing backwards
        Gl.BindVertexArray(noVertices);

        for (int i = 0; i < programs.Length; i++)
        {
            Pass pass = Attack.Passes[i];
            var (w, h) = pass.SizeFor(width, height);
            Gl.BindFramebuffer(framebuffers[i]);
            Gl.Viewport(w, h);
            Gl.UseProgram(programs[i]);

            // Size, time, and the direction of the height. In OpenGL the first row is the bottom one, also in the window.
            bool window = IsLast(i);
            Gl.Write(data, 0, [w, h, attack.Seconds, window ? 0f : 1f, window ? 1f : 0f, 0f, 0f, 0f]);
            Gl.Write(settings, 1, AsBlock(pass, attack));
            for (int n = 0; n < pass.Reads.Length; n++) Gl.BindTexture((uint)n, images[pass.Reads[n].Pass]);

            Gl.DrawArrays(Gl.Triangles, 3);
        }

        // Leaves everything the way raylib expects it.
        for (uint n = 5; n-- > 0;) Gl.BindTexture(n, 0);
        Gl.BindVertexArray(0);
        Gl.UseProgram(0);
        Gl.Enable(Gl.Blend);
        Gl.Enable(Gl.CullFace);
    }
```

The last lines of `Draw` are important. raylib remembers how it left OpenGL. If you change it and do not put it back, its next drawing comes out wrong. Look at `CullFace` too: raylib does not draw the triangles that are facing backwards, and in some code styles the triangle of a pass is. That is why `Draw` turns that option off at the start and on at the end.

**Where does each value go inside the block?** OpenGL has a rule: a `vec4` and a matrix start at a multiple of 4. In `ColorTable`, `Strength` takes place 16 and `Chosen`, which is a `vec4`, starts at 20. `AsBlock` leaves places 17, 18 and 19 empty.

```csharp title="Painter.cs" plain=true part=true
    // Inside a block, a vec2 starts at an even position, and a vec3, a vec4 or a matrix starts at a multiple of 4.
    private static float[] AsBlock(Pass pass, Attack attack)
    {
        var numbers = new List<float>();
        foreach (Value value in pass.Values)
        {
            float[] own = attack.Read(value);
            int step = own.Length switch { 1 => 1, 2 => 2, _ => 4 };
            while (numbers.Count % step != 0) numbers.Add(0f);
            numbers.AddRange(own);
        }
        while (numbers.Count % 4 != 0) numbers.Add(0f);
        return numbers.ToArray();
    }
}
```

```csharp title="Gl.cs" plain=true
using System.Runtime.InteropServices;
using Raylib_cs;

// The OpenGL functions that the painter uses. raylib already created the context: we only ask it where they are.
public static unsafe class Gl
{
    public const uint Triangles = 0x0004, Blend = 0x0BE2, Texture2D = 0x0DE1, HalfFloat = 0x140B, Rgba = 0x1908, Rgba16f = 0x881A;
    public const uint MagFilter = 0x2800, MinFilter = 0x2801, WrapS = 0x2802, WrapT = 0x2803, Linear = 0x2601, ClampToEdge = 0x812F;
    public const uint Texture0 = 0x84C0, UniformBuffer = 0x8A11, DynamicDraw = 0x88E8, Framebuffer = 0x8D40, ColorAttachment0 = 0x8CE0;
    public const uint ActiveUniformBlocks = 0x8A36, CullFace = 0x0B44;

    private static void* Find(string name)
    {
        nint text = Marshal.StringToHGlobalAnsi(name);
        void* binding = Rlgl.GetProcAddress((sbyte*)text);
        Marshal.FreeHGlobal(text);
        return binding;
    }

    private static readonly delegate* unmanaged<uint, void> enable = (delegate* unmanaged<uint, void>)Find("glEnable"), disable = (delegate* unmanaged<uint, void>)Find("glDisable"),
        useProgram = (delegate* unmanaged<uint, void>)Find("glUseProgram"), activeTexture = (delegate* unmanaged<uint, void>)Find("glActiveTexture"), bindVertexArray = (delegate* unmanaged<uint, void>)Find("glBindVertexArray");
    private static readonly delegate* unmanaged<int, uint*, void> genBuffers = (delegate* unmanaged<int, uint*, void>)Find("glGenBuffers"),
        genTextures = (delegate* unmanaged<int, uint*, void>)Find("glGenTextures"), deleteTextures = (delegate* unmanaged<int, uint*, void>)Find("glDeleteTextures"),
        genFramebuffers = (delegate* unmanaged<int, uint*, void>)Find("glGenFramebuffers"), genVertexArrays = (delegate* unmanaged<int, uint*, void>)Find("glGenVertexArrays");
    private static readonly delegate* unmanaged<uint, uint, void> bindBuffer = (delegate* unmanaged<uint, uint, void>)Find("glBindBuffer"),
        bindTexture = (delegate* unmanaged<uint, uint, void>)Find("glBindTexture"), bindFramebuffer = (delegate* unmanaged<uint, uint, void>)Find("glBindFramebuffer");
    private static readonly delegate* unmanaged<uint, uint, int, void> texParameter = (delegate* unmanaged<uint, uint, int, void>)Find("glTexParameteri");
    private static readonly delegate* unmanaged<uint, int, int, int, int, int, uint, uint, void*, void> texImage = (delegate* unmanaged<uint, int, int, int, int, int, uint, uint, void*, void>)Find("glTexImage2D");
    private static readonly delegate* unmanaged<uint, uint, uint, uint, int, void> framebufferTexture = (delegate* unmanaged<uint, uint, uint, uint, int, void>)Find("glFramebufferTexture2D");
    private static readonly delegate* unmanaged<uint, nint, void*, uint, void> bufferData = (delegate* unmanaged<uint, nint, void*, uint, void>)Find("glBufferData");
    private static readonly delegate* unmanaged<uint, uint, uint, void> bindBufferBase = (delegate* unmanaged<uint, uint, uint, void>)Find("glBindBufferBase"),
        uniformBlockBinding = (delegate* unmanaged<uint, uint, uint, void>)Find("glUniformBlockBinding");
    private static readonly delegate* unmanaged<uint, sbyte*, uint> blockIndex = (delegate* unmanaged<uint, sbyte*, uint>)Find("glGetUniformBlockIndex");
    private static readonly delegate* unmanaged<uint, sbyte*, int> uniformLocation = (delegate* unmanaged<uint, sbyte*, int>)Find("glGetUniformLocation");
    private static readonly delegate* unmanaged<uint, uint, int*, void> getProgram = (delegate* unmanaged<uint, uint, int*, void>)Find("glGetProgramiv");
    private static readonly delegate* unmanaged<int, int, void> uniform1 = (delegate* unmanaged<int, int, void>)Find("glUniform1i");
    private static readonly delegate* unmanaged<int, int, int, int, void> viewport = (delegate* unmanaged<int, int, int, int, void>)Find("glViewport");
    private static readonly delegate* unmanaged<uint, int, int, void> drawArrays = (delegate* unmanaged<uint, int, int, void>)Find("glDrawArrays");

    public static void Enable(uint what) => enable(what);
    public static void Disable(uint what) => disable(what);
    public static void UseProgram(uint program) => useProgram(program);
    public static void BindVertexArray(uint id) => bindVertexArray(id);
    public static void BindFramebuffer(uint id) => bindFramebuffer(Framebuffer, id);
    public static void Viewport(int width, int height) => viewport(0, 0, width, height);
    public static void DrawArrays(uint layout, int vertices) => drawArrays(layout, 0, vertices);
    public static void DeleteTexture(uint id) => deleteTextures(1, &id);
    public static uint GenBuffer() { uint id; genBuffers(1, &id); return id; }
    public static uint GenFramebuffer() { uint id; genFramebuffers(1, &id); return id; }
    public static uint GenVertexArray() { uint id; genVertexArrays(1, &id); return id; }

    public static void BindTexture(uint unit, uint id)
    {
        activeTexture(Texture0 + unit);
        bindTexture(Texture2D, id);
    }

    // An empty image with 16 bits with decimals per channel, read by mixing nearby pixels and without repeating.
    public static uint CreateImage(int width, int height)
    {
        uint id;
        genTextures(1, &id);
        BindTexture(0, id);
        texImage(Texture2D, 0, (int)Rgba16f, width, height, 0, Rgba, HalfFloat, null);
        texParameter(Texture2D, MinFilter, (int)Linear);
        texParameter(Texture2D, MagFilter, (int)Linear);
        texParameter(Texture2D, WrapS, (int)ClampToEdge);
        texParameter(Texture2D, WrapT, (int)ClampToEdge);
        return id;
    }

    public static void AttachImage(uint framebuffer, uint image)
    {
        BindFramebuffer(framebuffer);
        framebufferTexture(Framebuffer, ColorAttachment0, Texture2D, image, 0);
    }

    // Writes a block of uniforms and puts it at its binding.
    public static void Write(uint block, uint binding, float[] numbers)
    {
        bindBuffer(UniformBuffer, block);
        fixed (float* p = numbers) bufferData(UniformBuffer, numbers.Length * sizeof(float), p, DynamicDraw);
        bindBufferBase(UniformBuffer, binding, block);
    }

    // Each block of the shader reads from one binding: 0 for the screen data and 1 for the settings of the pass.
    public static void NumberBlocks(uint program)
    {
        int count;
        getProgram(program, ActiveUniformBlocks, &count);
        fixed (byte* name = "CanvasData\0"u8)
        {
            uint data = blockIndex(program, (sbyte*)name);
            for (uint b = 0; b < count; b++) uniformBlockBinding(program, b, b == data ? 0u : 1u);
        }
    }

    // The sampler with this name reads from this texture unit.
    public static void NumberImage(uint program, string name, int unit)
    {
        nint text = Marshal.StringToHGlobalAnsi(name);
        uniform1(uniformLocation(program, (sbyte*)text), unit);
        Marshal.FreeHGlobal(text);
    }
}
```

`Program.cs` opens the window and joins the two parts:

```csharp title="Program.cs" plain=true
using System.Numerics;
using Raylib_cs;

Raylib.SetConfigFlags(ConfigFlags.ResizableWindow | ConfigFlags.VSyncHint);
Raylib.InitWindow(960, 600, "Space: launch the attack");

var attack = new Attack();
var painter = new Painter();

while (!Raylib.WindowShouldClose())
{
    if (Raylib.IsKeyPressed(KeyboardKey.Space)) attack.Launch();
    if (Raylib.IsKeyPressed(KeyboardKey.P)) attack.Paused = !attack.Paused;
    if (Raylib.IsKeyPressed(KeyboardKey.I)) attack.GoTo(3.36f);    // the impact
    if (Raylib.IsKeyPressed(KeyboardKey.Right)) attack.GoTo(attack.Seconds + 0.05f);
    if (Raylib.IsKeyPressed(KeyboardKey.Left)) attack.GoTo(attack.Seconds - 0.05f);
    attack.Advance(Raylib.GetFrameTime());

    int width = Raylib.GetRenderWidth(), height = Raylib.GetRenderHeight();
    attack.LookFrom(new Vector3(0f, 0.0646f, 3.5858f), new Vector3(0f, -0.25f, 0.1f), (float)width / height);

    Raylib.BeginDrawing();
    painter.Draw(attack, width, height);
    Raylib.EndDrawing();
}
Raylib.CloseWindow();
```
:::
:::xna
> [!SCENE] p_xna

### In {{engine}}

| What the pass needs | What it uses |
| --- | --- |
| The shader | An `Effect` |
| An image with decimals | A `RenderTarget2D` with the format `HalfVector4` |
| The values | `Parameters["Settings_Shine"]`: the field, an underscore and the name |
| The triangle | Three `Corner`, with `DrawUserPrimitives` |

The compiler removes the values that a shader does not use. Then its parameter does not exist and is `null`. That is why the code writes `?.SetValue`.
:::
:::fna

FNA has two differences:

- The images are not parameters. They go by number in `GraphicsDevice.Textures`, in the same order in which the shader declares them.
- The matrices are sent with `SetValueTranspose`.
:::
:::xna

> [!SCENE] xna_load

**At the start**, it creates one `Effect` per pass. It also defines `Corner`, the data of each vertex:

```csharp title="Painter.cs" plain=true part=true
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;

// What travels to the graphics card for each corner of the triangle: its number.
public readonly struct Corner(float number) : IVertexType
{
    private static readonly VertexDeclaration Layout = new(
        new VertexElement(0, VertexElementFormat.Single, VertexElementUsage.TextureCoordinate, 0));

    public readonly float Number = number;

    VertexDeclaration IVertexType.VertexDeclaration => Layout;
}

// Draws the list of passes of Attack.cs.
public class Painter
{
    private static readonly Corner[] Triangle = [new(0f), new(1f), new(2f)];

    private readonly GraphicsDevice device;
    private readonly Effect[] shaders = new Effect[Attack.Passes.Length];
    private readonly RenderTarget2D?[] images = new RenderTarget2D?[Attack.Passes.Length];
    private int width, height;

    public Painter(GraphicsDevice device)
    {
        this.device = device;
        for (int i = 0; i < shaders.Length; i++) shaders[i] = new Effect(device, Compiled.Read(Attack.Passes[i].Shader));
    }

    private static bool IsLast(int i) => i == Attack.Passes.Length - 1;
```

**When the window changes**, it creates the images:

```csharp title="Painter.cs" plain=true part=true
    // The images depend on the size of the window: they are created again every time it changes.
    private void Prepare(int newWidth, int newHeight)
    {
        if (newWidth == width && newHeight == height) return;
        (width, height) = (newWidth, newHeight);

        // HalfVector4 is 16 bits with decimals per channel: light can go above 1 and alpha can store a distance.
        for (int i = 0; i < images.Length - 1; i++)
        {
            images[i]?.Dispose();
            var (w, h) = Attack.Passes[i].SizeFor(width, height);
            images[i] = new RenderTarget2D(device, w, h, false, SurfaceFormat.HalfVector4, DepthFormat.None);
        }
    }
```

**In every frame**, it chooses where it draws, sends the values, connects the images and draws the triangle:
:::
:::monogame kni
```csharp title="Painter.cs" plain=true part=true
    public void Draw(Attack attack, int windowWidth, int windowHeight)
    {
        Prepare(windowWidth, windowHeight);
        device.BlendState = BlendState.Opaque;
        device.DepthStencilState = DepthStencilState.None;
        device.RasterizerState = RasterizerState.CullNone;

        for (int i = 0; i < shaders.Length; i++)
        {
            Pass pass = Attack.Passes[i];
            Effect shader = shaders[i];
            var (w, h) = pass.SizeFor(width, height);

            // The target: its image, or the window if it is the last pass.
            device.SetRenderTarget(images[i]);

            // Size, time, and the direction of the height: one for the images and the opposite one for the window.
            bool window = IsLast(i);
            shader.Parameters["Data_Resolution"]?.SetValue(new Vector2(w, h));
            shader.Parameters["Data_Time"]?.SetValue(attack.Seconds);
            shader.Parameters["Data_Rows"]?.SetValue(window ? 0f : -1f);
            shader.Parameters["Data_Window"]?.SetValue(window ? 1f : 0f);
            foreach (Value value in pass.Values) Write(shader.Parameters[$"Settings_{value.Name}"], attack.Read(value));

            for (int n = 0; n < pass.Reads.Length; n++)
            {
                shader.Parameters[pass.Reads[n].Name]?.SetValue(images[pass.Reads[n].Pass]);
                device.SamplerStates[n] = SamplerState.LinearClamp;
            }

            shader.CurrentTechnique.Passes[0].Apply();
            device.DrawUserPrimitives(PrimitiveType.TriangleList, Triangle, 0, 1);
        }
    }

    // A parameter is null when the shader does not use that value: there is nothing to write.
    private static void Write(EffectParameter? parameter, float[] v)
    {
        switch (v.Length)
        {
            case 1: parameter?.SetValue(v[0]); break;
            case 4: parameter?.SetValue(new Vector4(v[0], v[1], v[2], v[3])); break;
            case 16: parameter?.SetValue(new Matrix(v[0], v[1], v[2], v[3], v[4], v[5], v[6], v[7], v[8], v[9], v[10], v[11], v[12], v[13], v[14], v[15])); break;
        }
    }
}
```
:::
:::fna
```csharp title="Painter.cs" plain=true part=true
    public void Draw(Attack attack, int windowWidth, int windowHeight)
    {
        Prepare(windowWidth, windowHeight);
        device.BlendState = BlendState.Opaque;
        device.DepthStencilState = DepthStencilState.None;
        device.RasterizerState = RasterizerState.CullNone;

        for (int i = 0; i < shaders.Length; i++)
        {
            Pass pass = Attack.Passes[i];
            Effect shader = shaders[i];
            var (w, h) = pass.SizeFor(width, height);

            // The target: its image, or the window if it is the last pass.
            device.SetRenderTarget(images[i]);

            // Size, time, and the direction of the height: one for the images and the opposite one for the window.
            bool window = IsLast(i);
            shader.Parameters["Data_Resolution"]?.SetValue(new Vector2(w, h));
            shader.Parameters["Data_Time"]?.SetValue(attack.Seconds);
            shader.Parameters["Data_Rows"]?.SetValue(window ? 0f : -1f);
            shader.Parameters["Data_Window"]?.SetValue(window ? 1f : 0f);
            foreach (Value value in pass.Values) Write(shader.Parameters[$"Settings_{value.Name}"], attack.Read(value));

            for (int n = 0; n < pass.Reads.Length; n++)
            {
                // In FNA the images go by number, in the order in which the shader declares them.
                device.Textures[n] = images[pass.Reads[n].Pass];
                device.SamplerStates[n] = SamplerState.LinearClamp;
            }

            shader.CurrentTechnique.Passes[0].Apply();
            device.DrawUserPrimitives(PrimitiveType.TriangleList, Triangle, 0, 1);
        }
    }

    // A parameter is null when the shader does not use that value: there is nothing to write.
    // FNA expects the matrices by columns: SetValueTranspose turns them around.
    private static void Write(EffectParameter? parameter, float[] v)
    {
        switch (v.Length)
        {
            case 1: parameter?.SetValue(v[0]); break;
            case 4: parameter?.SetValue(new Vector4(v[0], v[1], v[2], v[3])); break;
            case 16: parameter?.SetValueTranspose(new Matrix(v[0], v[1], v[2], v[3], v[4], v[5], v[6], v[7], v[8], v[9], v[10], v[11], v[12], v[13], v[14], v[15])); break;
        }
    }
}
```
:::
:::xna

`BlendState.Opaque` is necessary. With another value, the graphics card mixes the result with what was below and uses the alpha as transparency. But here the alpha is a distance.

`Compiled.cs` joins the name in the list with the bytes of the shader:
:::
:::monogame
```csharp title="Compiled.cs" plain=true
using ProductionShaders;
using YotsubaShader;

// The bytes of each shader. The add command wrote them.
public static class Compiled
{
    public static byte[] Read(string shader) => shader switch
    {
        "TestScene" => new TestScene().ToMGFX(MonoGamePlatform.DesktopGL),
        "AttackMark" => new AttackMark().ToMGFX(MonoGamePlatform.DesktopGL),
        "AttackLight" => new AttackLight().ToMGFX(MonoGamePlatform.DesktopGL),
        "ShockWave" => new ShockWave().ToMGFX(MonoGamePlatform.DesktopGL),
        "ReduceLight" => new ReduceLight().ToMGFX(MonoGamePlatform.DesktopGL),
        "AddLight" => new AddLight().ToMGFX(MonoGamePlatform.DesktopGL),
        "ColorTable" => new ColorTable().ToMGFX(MonoGamePlatform.DesktopGL),
        "AttackImage" => new AttackImage().ToMGFX(MonoGamePlatform.DesktopGL),
        _ => throw new ArgumentException($"There is no shader named {shader}."),
    };
}
```
:::
:::kni
```csharp title="Compiled.cs" plain=true
using ProductionShaders;
using YotsubaShader;

// The bytes of each shader. The add command wrote them.
public static class Compiled
{
    public static byte[] Read(string shader) => shader switch
    {
        "TestScene" => new TestScene().ToKNIWebGL_FX(),
        "AttackMark" => new AttackMark().ToKNIWebGL_FX(),
        "AttackLight" => new AttackLight().ToKNIWebGL_FX(),
        "ShockWave" => new ShockWave().ToKNIWebGL_FX(),
        "ReduceLight" => new ReduceLight().ToKNIWebGL_FX(),
        "AddLight" => new AddLight().ToKNIWebGL_FX(),
        "ColorTable" => new ColorTable().ToKNIWebGL_FX(),
        "AttackImage" => new AttackImage().ToKNIWebGL_FX(),
        _ => throw new ArgumentException($"There is no shader named {shader}."),
    };
}
```
:::
:::fna
```csharp title="Compiled.cs" plain=true
using ProductionShaders;
using YotsubaShader;

// The bytes of each shader. The add command wrote them.
public static class Compiled
{
    public static byte[] Read(string shader) => shader switch
    {
        "TestScene" => new TestScene().ToFNA_FX(),
        "AttackMark" => new AttackMark().ToFNA_FX(),
        "AttackLight" => new AttackLight().ToFNA_FX(),
        "ShockWave" => new ShockWave().ToFNA_FX(),
        "ReduceLight" => new ReduceLight().ToFNA_FX(),
        "AddLight" => new AddLight().ToFNA_FX(),
        "ColorTable" => new ColorTable().ToFNA_FX(),
        "AttackImage" => new AttackImage().ToFNA_FX(),
        _ => throw new ArgumentException($"There is no shader named {shader}."),
    };
}
```
:::
:::xna

`Program.cs` opens the window and joins the parts:

```csharp title="Program.cs" plain=true
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;

using var game = new MyGame();
game.Run();

public class MyGame : Game
{
    private readonly Attack attack = new();
    private Painter painter = null!;
    private KeyboardState before;

    public MyGame()
    {
        _ = new GraphicsDeviceManager(this)
        {
            GraphicsProfile = GraphicsProfile.HiDef,    // allows images with decimals
            PreferredBackBufferWidth = 960,
            PreferredBackBufferHeight = 600,
        };
        Window.Title = "Space: launch the attack";
        Window.AllowUserResizing = true;
    }

    protected override void LoadContent() => painter = new Painter(GraphicsDevice);

    protected override void Update(GameTime gameTime)
    {
        KeyboardState keys = Keyboard.GetState();
        bool Pressed(Keys key) => keys.IsKeyDown(key) && before.IsKeyUp(key);

        if (Pressed(Keys.Space)) attack.Launch();
        if (Pressed(Keys.P)) attack.Paused = !attack.Paused;
        if (Pressed(Keys.I)) attack.GoTo(3.36f);    // the impact
        if (Pressed(Keys.Right)) attack.GoTo(attack.Seconds + 0.05f);
        if (Pressed(Keys.Left)) attack.GoTo(attack.Seconds - 0.05f);
        if (Pressed(Keys.Escape)) Exit();

        before = keys;
        attack.Advance((float)gameTime.ElapsedGameTime.TotalSeconds);
        base.Update(gameTime);
    }

    protected override void Draw(GameTime gameTime)
    {
        int width = GraphicsDevice.PresentationParameters.BackBufferWidth;
        int height = GraphicsDevice.PresentationParameters.BackBufferHeight;
        attack.LookFrom(new(0f, 0.0646f, 3.5858f), new(0f, -0.25f, 0.1f), (float)width / height);
        painter.Draw(attack, width, height);
        base.Draw(gameTime);
    }
}
```
:::
:::godot
> [!SCENE] p_godot

### In Godot

In Godot you do not give a command for each pass. You place nodes, and Godot draws them in order:

| What the pass needs | What it uses |
| --- | --- |
| An image with decimals | A `SubViewport` with `use_hdr_2d` |
| The shader | A `ShaderMaterial` on a `MeshInstance2D` |
| The images it reads | `get_texture()` of the `SubViewport` of another pass |
| The values | `Settings_Shine`: the field, an underscore and the name |

Two details decide if it comes out right:

- **`transparent_bg`.** Without it, Godot sets the alpha to 1 and you lose the distance.
- **`blend_disabled`.** Without it, Godot uses the alpha as transparency. The code adds that line to the shader when it loads it.

**At the start**, it creates the nodes and connects the images:

```gdscript tab="GDScript" title="GodotGame/painter.gd"
class_name Painter
extends Node2D

# Draws the list of passes of attack.gd. Each pass is a SubViewport: an image that Godot fills in every frame.
var _materials: Array[ShaderMaterial] = []
var _triangles: Array[MeshInstance2D] = []
var _images: Array[SubViewport] = []


func _is_last(i: int) -> bool:
	return i == Attack.PASSES.size() - 1


func _ready() -> void:
	var triangle := _create_triangle()
	for i in Attack.PASSES.size():
		var own := ShaderMaterial.new()
		own.shader = _read_shader(Attack.PASSES[i].shader)
		var drawing := MeshInstance2D.new()
		drawing.mesh = triangle
		drawing.material = own
		_materials.append(own)
		_triangles.append(drawing)
		if _is_last(i):
			add_child(drawing)  # the last pass is drawn in the window
			continue
		var image := SubViewport.new()
		image.use_hdr_2d = true  # 16 bits with decimals per channel
		image.transparent_bg = true  # keeps the alpha
		image.disable_3d = true
		image.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		add_child(image)
		image.add_child(drawing)
		_images.append(image)

	for i in Attack.PASSES.size():
		for field in Attack.PASSES[i].reads:
			_materials[i].set_shader_parameter(field, _images[Attack.PASSES[i].reads[field]].get_texture())
```

```csharp tab="C#" title="GodotGame/Painter.cs"
using Godot;

// Draws the list of passes of Attack.cs. Each pass is a SubViewport: an image that Godot fills in every frame.
public partial class Painter : Node2D
{
    private readonly ShaderMaterial[] materials = new ShaderMaterial[Attack.Passes.Length];
    private readonly MeshInstance2D[] triangles = new MeshInstance2D[Attack.Passes.Length];
    private readonly SubViewport?[] images = new SubViewport?[Attack.Passes.Length];

    private static bool IsLast(int i) => i == Attack.Passes.Length - 1;

    public override void _Ready()
    {
        ArrayMesh triangle = CreateTriangle();
        for (int i = 0; i < Attack.Passes.Length; i++)
        {
            Pass pass = Attack.Passes[i];
            materials[i] = new ShaderMaterial { Shader = ReadShader(pass.Shader) };
            triangles[i] = new MeshInstance2D { Mesh = triangle, Material = materials[i] };
            if (IsLast(i))
            {
                AddChild(triangles[i]);    // the last pass is drawn in the window
            }
            else
            {
                images[i] = new SubViewport
                {
                    UseHdr2D = true,        // 16 bits with decimals per channel
                    TransparentBg = true,   // keeps the alpha
                    Disable3D = true,
                    RenderTargetUpdateMode = SubViewport.UpdateMode.Always,
                };
                AddChild(images[i]);
                images[i]!.AddChild(triangles[i]);
            }
        }

        for (int i = 0; i < Attack.Passes.Length; i++)
        {
            foreach (var (name, other) in Attack.Passes[i].Reads) materials[i].SetShaderParameter(name, images[other]!.GetTexture());
        }
    }
```

Two functions help it: one reads the shader and the other one creates the triangle.

```gdscript tab="GDScript" title="GodotGame/painter.gd"
# Godot mixes each drawing with what is below. A pass replaces the whole image, alpha included: blend_disabled.
func _read_shader(file: String) -> Shader:
	var source := FileAccess.get_file_as_string("res://yotsuba_shaders/ProductionShaders/%s.canvasitem.gdshader" % file)
	var shader := Shader.new()
	shader.code = source.replace("shader_type canvas_item;", "shader_type canvas_item;\nrender_mode blend_disabled, unshaded;")
	return shader


# The three corners that Cover calculates. Godot needs them here too, to know which area the drawing takes.
func _create_triangle() -> ArrayMesh:
	var data := []
	data.resize(Mesh.ARRAY_MAX)
	data[Mesh.ARRAY_VERTEX] = PackedVector2Array([Vector2(-1, -1), Vector2(3, -1), Vector2(-1, 3)])
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, data)
	return mesh
```

```csharp tab="C#" title="GodotGame/Painter.cs"
    // Godot mixes each drawing with what is below. A pass replaces the whole image, alpha included: blend_disabled.
    private static Shader ReadShader(string name)
    {
        string source = Godot.FileAccess.GetFileAsString($"res://yotsuba_shaders/ProductionShaders/{name}.canvasitem.gdshader");
        return new Shader { Code = source.Replace("shader_type canvas_item;", "shader_type canvas_item;\nrender_mode blend_disabled, unshaded;") };
    }

    // The three corners that Cover calculates. Godot needs them here too, to know which area the drawing takes.
    private static ArrayMesh CreateTriangle()
    {
        var data = new Godot.Collections.Array();
        data.Resize((int)Mesh.ArrayType.Max);
        data[(int)Mesh.ArrayType.Vertex] = new[] { new Vector2(-1, -1), new Vector2(3, -1), new Vector2(-1, 3) };
        var mesh = new ArrayMesh();
        mesh.AddSurfaceFromArrays(Mesh.PrimitiveType.Triangles, data);
        return mesh;
    }
```

**In every frame**, it sets the sizes and sends the values. Drawing is the job of Godot:

```gdscript tab="GDScript" title="GodotGame/painter.gd"
func prepare(attack: Attack, window: Vector2i) -> void:
	for i in Attack.PASSES.size():
		var step: Dictionary = Attack.PASSES[i]
		var size := Attack.size_for(step, window)
		var in_window := _is_last(i)
		if not in_window:
			_images[i].size = size

		# The shader places the corners between -1 and 1. The node takes them to pixels: the center and half the size.
		_triangles[i].position = Vector2(size) / 2.0
		_triangles[i].scale = Vector2(size) / 2.0

		# Size, time, and the direction of the height: one for the images and the opposite one for the window.
		var own := _materials[i]
		own.set_shader_parameter("Data_Resolution", Vector2(size))
		own.set_shader_parameter("Data_Time", attack.seconds)
		own.set_shader_parameter("Data_Rows", 0.0 if in_window else 1.0)
		own.set_shader_parameter("Data_Window", -1.0 if in_window else 0.0)
		for field in step.settings:
			own.set_shader_parameter("Settings_" + field, attack.read(field, step.settings[field]))
```

```csharp tab="C#" title="GodotGame/Painter.cs"
    public void Prepare(Attack attack, int width, int height)
    {
        for (int i = 0; i < Attack.Passes.Length; i++)
        {
            Pass pass = Attack.Passes[i];
            var (w, h) = pass.SizeFor(width, height);
            if (images[i] is { } image) image.Size = new Vector2I(w, h);

            // The shader places the corners between -1 and 1. The node takes them to pixels: the center and half the size.
            triangles[i].Position = new Vector2(w, h) / 2f;
            triangles[i].Scale = new Vector2(w, h) / 2f;

            // Size, time, and the direction of the height: one for the images and the opposite one for the window.
            bool window = IsLast(i);
            ShaderMaterial material = materials[i];
            material.SetShaderParameter("Data_Resolution", new Vector2(w, h));
            material.SetShaderParameter("Data_Time", attack.Seconds);
            material.SetShaderParameter("Data_Rows", window ? 0f : 1f);
            material.SetShaderParameter("Data_Window", window ? -1f : 0f);
            foreach (Value value in pass.Values) material.SetShaderParameter($"Settings_{value.Name}", Convert(attack.Read(value)));
        }
    }

    private static Variant Convert(float[] v) => v.Length switch
    {
        1 => v[0],
        4 => new Vector4(v[0], v[1], v[2], v[3]),
        _ => new Projection(new Vector4(v[0], v[1], v[2], v[3]), new Vector4(v[4], v[5], v[6], v[7]),
            new Vector4(v[8], v[9], v[10], v[11]), new Vector4(v[12], v[13], v[14], v[15])),
    };
}
```

The order of the `SubViewport` nodes in the tree is the order of the list. This way each pass reads what has just been drawn, and not the image of the previous frame.

The main node joins the two parts:

```gdscript tab="GDScript" title="GodotGame/my_game.gd"
extends Node2D

var _attack := Attack.new()
var _painter := Painter.new()


func _ready() -> void:
	add_child(_painter)
	get_window().title = "Space: launch the attack"


func _process(delta: float) -> void:
	_attack.advance(delta)
	var window := get_viewport_rect().size
	_attack.look_from(Vector3(0, 0.0646, 3.5858), Vector3(0, -0.25, 0.1), window.x / window.y)
	_painter.prepare(_attack, Vector2i(window))


func _unhandled_key_input(event: InputEvent) -> void:
	if not event.is_pressed() or event.is_echo():
		return
	match event.keycode:
		KEY_SPACE: _attack.launch()
		KEY_P: _attack.paused = not _attack.paused
		KEY_I: _attack.go_to(3.36)  # the impact
		KEY_RIGHT: _attack.go_to(_attack.seconds + 0.05)
		KEY_LEFT: _attack.go_to(_attack.seconds - 0.05)
		KEY_ESCAPE: get_tree().quit()
```

```csharp tab="C#" title="GodotGame/MyGame.cs"
using Godot;

public partial class MyGame : Node2D
{
    private readonly Attack attack = new();
    private readonly Painter painter = new();

    public override void _Ready()
    {
        AddChild(painter);
        GetWindow().Title = "Space: launch the attack";
    }

    public override void _Process(double delta)
    {
        attack.Advance((float)delta);
        Vector2 size = GetViewportRect().Size;
        attack.LookFrom(new(0f, 0.0646f, 3.5858f), new(0f, -0.25f, 0.1f), size.X / size.Y);
        painter.Prepare(attack, (int)size.X, (int)size.Y);
    }

    public override void _UnhandledKeyInput(InputEvent input)
    {
        if (input is not InputEventKey { Pressed: true, Echo: false } key) return;
        switch (key.Keycode)
        {
            case Key.Space: attack.Launch(); break;
            case Key.P: attack.Paused = !attack.Paused; break;
            case Key.I: attack.GoTo(3.36f); break;    // the impact
            case Key.Right: attack.GoTo(attack.Seconds + 0.05f); break;
            case Key.Left: attack.GoTo(attack.Seconds - 0.05f); break;
            case Key.Escape: GetTree().Quit(); break;
        }
    }
}
```
:::
:::unity
> [!SCENE] p_unity

### In Unity

| What the pass needs | What it uses |
| --- | --- |
| The shader | A `Material` |
| An image with decimals | A `RenderTexture` with the format `ARGBHalf` |
| The values | `Settings_Shine`: the field, an underscore and the name |
| The triangle | `DrawProcedural` inside a `CommandBuffer` |

Unity does not draw a triangle that faces away. When the sign of `Rows` changes, the triangle turns around. That is why the code sends the corners in both directions: there is always one that is visible.

```csharp title="Assets/Painter.cs" plain=true part=true
using UnityEngine;
using UnityEngine.Rendering;

// Draws the list of passes of Attack.cs with a CommandBuffer: a list of commands for the graphics card.
public class Painter
{
    private readonly Material[] materials = new Material[Attack.Passes.Length];
    private readonly RenderTexture[] images = new RenderTexture[Attack.Passes.Length];
    private readonly CommandBuffer commands = new() { name = "Attack" };

    // The order of the corners, in both directions: Unity does not draw a triangle that faces away.
    private readonly GraphicsBuffer corners = new(GraphicsBuffer.Target.Index, 6, sizeof(int));
    private int width, height;

    public Painter()
    {
        corners.SetData(new[] { 0, 1, 2, 0, 2, 1 });
        for (int i = 0; i < materials.Length; i++)
        {
            materials[i] = new Material(Resources.Load<Shader>("ProductionShaders/" + Attack.Passes[i].Shader));
        }
    }

    private static bool IsLast(int i) => i == Attack.Passes.Length - 1;
```

**When the window changes**, it creates the images:

```csharp title="Assets/Painter.cs" plain=true part=true
    // The images depend on the size of the window: they are created again every time it changes.
    private void Prepare(int newWidth, int newHeight)
    {
        if (newWidth == width && newHeight == height) return;
        (width, height) = (newWidth, newHeight);

        // ARGBHalf is 16 bits with decimals per channel: light can go above 1 and alpha can store a distance.
        for (int i = 0; i < images.Length - 1; i++)
        {
            if (images[i] != null) images[i].Release();
            var (w, h) = Attack.Passes[i].SizeFor(width, height);
            images[i] = new RenderTexture(w, h, 0, RenderTextureFormat.ARGBHalf, RenderTextureReadWrite.Linear)
            {
                filterMode = FilterMode.Bilinear,
                wrapMode = TextureWrapMode.Clamp,
            };
        }
    }
```

**In every frame**, it prepares the commands. A `CommandBuffer` is a list of commands. First you write all of them and then Unity runs them together.

```csharp title="Assets/Painter.cs" plain=true part=true
    public void Draw(Attack attack, RenderTexture window, int windowWidth, int windowHeight)
    {
        Prepare(windowWidth, windowHeight);
        commands.Clear();

        // In Direct3D, Metal and Vulkan the first row of an image is the top one. In OpenGL it is the bottom one.
        float direction = SystemInfo.graphicsUVStartsAtTop ? -1f : 1f;

        for (int i = 0; i < materials.Length; i++)
        {
            Pass pass = Attack.Passes[i];
            Material material = materials[i];
            var (w, h) = pass.SizeFor(width, height);

            // Size, time, and the direction of the height: one for the images and another one for the window.
            bool inWindow = IsLast(i);
            material.SetVector("Data_Resolution", new Vector4(w, h, 0f, 0f));
            material.SetFloat("Data_Time", attack.Seconds);
            material.SetFloat("Data_Rows", inWindow ? 0f : direction);
            material.SetFloat("Data_Window", !inWindow ? 0f : window == null ? 1f : direction);
            material.SetFloat("Data_Linear", QualitySettings.activeColorSpace == ColorSpace.Linear ? 1f : 0f);
            foreach (Value value in pass.Values) Write(material, value.Name, attack.Read(value));
            foreach (var (name, other) in pass.Reads) material.SetTexture(name, images[other]);

            if (inWindow) commands.SetRenderTarget(window);
            else commands.SetRenderTarget(images[i]);
            commands.DrawProcedural(corners, Matrix4x4.identity, material, 0, MeshTopology.Triangles, 6);
        }

        Graphics.ExecuteCommandBuffer(commands);
    }
```

Writing a value is still missing. One or four numbers go straight in. A matrix goes in four rows:

```csharp title="Assets/Painter.cs" plain=true part=true
    private static void Write(Material material, string name, float[] v)
    {
        if (v.Length == 1) material.SetFloat("Settings_" + name, v[0]);
        else if (v.Length == 4) material.SetVector("Settings_" + name, new Vector4(v[0], v[1], v[2], v[3]));
        else
        {
            // A matrix travels as four rows. In the list, the numbers of one row are four places apart.
            string shortName = name == "ViewProjection" ? "View" : "Inverse";
            for (int f = 0; f < 4; f++) material.SetVector("Settings_" + shortName + "XYZW"[f], new Vector4(v[f], v[4 + f], v[8 + f], v[12 + f]));
        }
    }
}
```

`OnRenderImage` is the method that Unity calls when the camera has finished. The passes go there:

```csharp title="Assets/MyGame.cs" plain=true
using UnityEngine;

// It goes on the camera. Unity calls OnRenderImage when the camera finishes its image.
[RequireComponent(typeof(Camera))]
public class MyGame : MonoBehaviour
{
    private readonly Attack attack = new();
    private Painter painter;

    private void Start() => painter = new Painter();

    private void Update()
    {
        if (Input.GetKeyDown(KeyCode.Space)) attack.Launch();
        if (Input.GetKeyDown(KeyCode.P)) attack.Paused = !attack.Paused;
        if (Input.GetKeyDown(KeyCode.I)) attack.GoTo(3.36f);    // the impact
        if (Input.GetKeyDown(KeyCode.RightArrow)) attack.GoTo(attack.Seconds + 0.05f);
        if (Input.GetKeyDown(KeyCode.LeftArrow)) attack.GoTo(attack.Seconds - 0.05f);
        attack.Advance(Time.deltaTime);
    }

    private void OnRenderImage(RenderTexture scene, RenderTexture window)
    {
        attack.LookFrom(new(0f, 0.0646f, 3.5858f), new(0f, -0.25f, 0.1f), (float)Screen.width / Screen.height);
        painter.Draw(attack, window, Screen.width, Screen.height);
    }
}
```
:::

> [!SCENE] check

## Check that it is the same image

"It looks similar" is not enough. A small mistake in one pass becomes big when you add another ten. Compare:

1. This is the image of the Shader Viewer, with the same passes and the same camera, at second 3.36:

![Second 3.36 in the Shader Viewer](../../assets/production/visor-impacto.jpg)

2. In your program, press `I`. It goes to that same moment and stays still.
3. Put the two images together. Look at the edges of the wave, the color of the sky and the rings on the floor.

:::monogame kni fna godot unity silknet
With {{engine}}, fewer than 3 values in every 1000 are different. They are at the edge of the columns, where each graphics card rounds in its own way.

:::
> [!SCENE] wrong

The two images have to be the same at first sight.

If something does not match, turn off the passes one by one from the end. The first pass that is wrong is the one you have to check:

| What you see | Where to look |
| --- | --- |
| All black | A shader that is not compiled, or an image that is not connected |
| Everything upside down | `Window` |
| The circle is not on the floor | `Rows`, or the matrix of the camera |
| There is no glow | The format: 8 bits instead of 16 |
| The columns do not hide the attack | The alpha: the distance has been lost |
| Pale colors | The color is converted twice |

Chapter 25 is about these mistakes.

> [!SCENE] try

## Challenges

1. Change `Tint` in `AttackLight` and in `ShockWave` to a green. You only have to touch the list.
2. Add a key that launches the attack at double speed. Which method do you change?
3. Remove `AttackMark` from the list. Which numbers do you have to change in the passes that come after it? Think how to avoid it with names instead of numbers.

## Explain it yourself

Explain what the seven questions of a pass are, and answer all seven for `AddLight`.
