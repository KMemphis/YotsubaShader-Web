---
title: "Shader 5: a photo underwater"
summary: How to read an image from the shader and change it.
order: 16
---

> [!SCENE] intro

The four previous shaders made up the color of each pixel with calculations. In this last one, the color comes from an image: a photo. And since the color goes through your function before it reaches the screen, you can do whatever you want to it.

You will take this photo:

![An orange and white clownfish among the tentacles of an anemone](../../assets/get-started/pez.jpg)

and make it look like this, rippling as if you were looking at it through water:

![The same photo with a bluish tint, darkened edges and slightly wavy shapes](../../assets/get-started/agua-1.png)

Everything you already know comes together in this shader: `Uv`, your own functions, `sin`, `mix` and the time uniform. The only new thing is reading the image.

> [!SCENE] texture

## An image inside a shader: the texture

An image used by a shader is called a **texture**. It is declared just like the uniform from the previous chapter, as a field of the class with its address:

```csharp
[layout(0, 1)]
public sampler2D Photo;
```

- `sampler2D` is the type. It means "a 2D image I can read". It is in `YotsubaShader.GlslSyntax.Resources.Types`.
- `layout(0, 1)` is its address: group 0, number 1. Number 0 is already taken by the clock, and two pieces of data cannot have the same address.

Your program is the one that loads the photo and leaves it at that address, just as it did with the clock.

> [!SCENE] read

## Reading a color from the photo

To read the texture you use the `texture` function. You give it the texture and a point, and it returns the color at that point:

```csharp
vec4 photo = texture(Photo, new vec2(u, v));
```

The point is given with two numbers from `0` to `1`. `(0, 0)` is the top left corner of the photo and `(1, 1)` the bottom right. They are the same coordinates `Uv` uses.

That is why, if you give each pixel the color of the photo at its own `Uv`, the photo shows up on screen as is, unchanged:

```csharp
vec4 photo = texture(Photo, new vec2(pixel.Uv.X, pixel.Uv.Y));
```

`texture` is not in the `Math` class, but in another one called `Intrinsic`, where the functions that talk to the hardware live. It is used with another `using static`:

```csharp
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
```

> [!SCENE] trick

## Reading from a shifted point

The whole effect rests on the fact that you are not forced to read the photo exactly at the pixel's `Uv`. You can read it **a little to the side**.

If every pixel read a little to the right, the whole photo would look shifted. But if each pixel drifts by a different amount, the photo deforms. And if that amount follows a wave, the photo ripples:

```csharp
float u = pixel.Uv.X + sin(pixel.Uv.Y * 25f + t * 2f) * 0.012f;
float v = pixel.Uv.Y + sin(pixel.Uv.X * 20f + t * 1.5f) * 0.012f;

vec4 photo = texture(Photo, new vec2(u, v));
```

Look at the first line piece by piece:

- `pixel.Uv.X` is the point where the pixel would normally read.
- `sin(pixel.Uv.Y * 25f + t * 2f)` is a wave that depends on the height of the pixel. Each row of pixels gets a different value, between `-1` and `1`.
- `* 0.012f` makes the wave very small. The largest drift is 1.2% of the width of the photo. With more, the image breaks apart; with less, you cannot notice it.
- `+ t * 2f` is the same as in the previous chapter: adding the time makes the wave travel.

The second line does the same for the height, with other numbers so the two waves do not move in step.

![The fish photo with wavy outlines, with no color change](../../assets/get-started/agua-ondas.png)

The photo did not move. What changed is which point each pixel reads from.

> [!SCENE] tint

## Tinting it blue

Under water everything looks bluish, because water dims the red. We will do the same: lower the red a lot, the green a little, and leave the blue.

```csharp
vec3 original = new vec3(photo.X, photo.Y, photo.Z);
vec3 seaBlue = new vec3(photo.X * 0.2f, photo.Y * 0.7f, photo.Z * 1f + 0.1f);
vec3 color = mix(original, seaBlue, 0.6f);
```

`photo.X`, `photo.Y` and `photo.Z` are the red, green and blue of the color you read. `seaBlue` is that same color with red at 20% and green at 70%.

The final `mix` keeps 60% of the blue version and 40% of the original. That way the fish is still orange, but muted. If you want deeper water, raise the `0.6f`.

> [!SCENE] vignette

## Darkening the edges

The last touch is to darken the corners, like in an old photo. That is called a vignette, and it is once again the distance to the center:

```csharp
public static float Vignette(float u, float v)
{
    float x = u * 2f - 1f;
    float y = v * 2f - 1f;
    float distance = sqrt(x * x + y * y);
    return 1f - smoothstep(0.5f, 1.4f, distance);
}
```

A new function shows up here, `smoothstep(start, end, value)`. It returns `0` if the value is below `start`, `1` if it is above `end`, and in between it rises from `0` to `1` smoothly. It is used to make transitions with no hard cuts.

In this case: up to a distance of `0.5` from the center it returns `0`, and from there to `1.4` it rises. Since we want the opposite (light in the center, shade at the edges), we flip it with `1f - ...`.

![A white circle in the center that darkens toward the corners](../../assets/get-started/vineta.png)

That image is the vignette on its own: white is `1` and black is `0`. When you multiply the color of the photo by that number, the center stays the same and the edges get darker:

```csharp
float shade = Vignette(pixel.Uv.X, pixel.Uv.Y);

return new vec4(color.X * shade, color.Y * shade, color.Z * shade, 1f);
```

Multiplying a color by a number between `0` and `1` is how you darken it.

## The complete shader

```csharp title="MyShaders/Underwater.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace MyShaders;

public class Underwater
{
    [uniform, layout(0, 0)]
    public Clock Time;

    [layout(0, 1)]
    public sampler2D Photo;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex({{vertexType}} corner)
    {
        Pixel pixel;
        pixel.Position = new vec4(corner.{{pos}}.X, corner.{{pos}}.Y, 0f, 1f);
        pixel.Uv = corner.{{uv}};
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float t = Time.Seconds;

        float u = pixel.Uv.X + sin(pixel.Uv.Y * 25f + t * 2f) * 0.012f;
        float v = pixel.Uv.Y + sin(pixel.Uv.X * 20f + t * 1.5f) * 0.012f;

        vec4 photo = texture(Photo, new vec2(u, v));

        vec3 original = new vec3(photo.X, photo.Y, photo.Z);
        vec3 seaBlue = new vec3(photo.X * 0.2f, photo.Y * 0.7f, photo.Z * 1f + 0.1f);
        vec3 color = mix(original, seaBlue, 0.6f);

        float shade = Vignette(pixel.Uv.X, pixel.Uv.Y);

        return new vec4(color.X * shade, color.Y * shade, color.Z * shade, 1f);
    }

    public static float Vignette(float u, float v)
    {
        float x = u * 2f - 1f;
        float y = v * 2f - 1f;
        float distance = sqrt(x * x + y * y);
        return 1f - smoothstep(0.5f, 1.4f, distance);
    }
}
```

> [!SCENE] shared

The `struct Clock` is not declared again: it is the one from `Plasma.cs`. Two shaders can share the same data `struct`, and your program can send the same clock to both.

:::godot
## Giving the photo to Godot

A shader cannot open files by itself: your scene gives it the image. The viewer script already has a slot for that, the `photo` property (in C#, `Photo`). It sends the image to the shader's `Photo` texture right after loading it.

1. Copy `pez.jpg` into `GodotGame/` and let Godot import it.
2. Open `viewer.tscn`, select the root `Viewer` and write `Underwater` in **Shader Name**.
3. Drag `pez.jpg` from the FileSystem dock to the **Photo** property of the Inspector.

Press **Play Scene** (`Cmd/Ctrl+R`): the clownfish appears rippling, tinted blue and with dark edges, exactly as in the other routes.

![Godot after pressing Play: the game window shows the clownfish with waves, a blue tint and dark edges](../../assets/get-started/godot/en/fish.gif)

## A bonus for Godot: the whole 3D scene underwater

The shader does not care where the image comes from. In Godot an image can also be **what a camera sees**. You are going to render a seabed in 3D and use that render as the `Photo`, so the water effect covers a full scene.

> [!NOTE]
> This is a **temporary** scene, only to show off. When you finish you give `Underwater` the clownfish again and the tutorial goes on as in every other route.

The models are from the [Pirate Kit by Kenney](https://kenney.nl/assets/pirate-kit), license CC0 (public domain). Download it and copy these files from `Models/GLB format/` into `GodotGame/kenney/`: `ship-wreck.glb`, `patch-sand.glb`, `rocks-sand-a.glb`, `rocks-sand-b.glb`, `chest.glb`, `barrel.glb`, `crate-bottles.glb`, `cannon.glb`. Copy the `Textures/colormap.png` file too, next to them, because the models use it for their colors. Then use **Project → Reload Current Project** so Godot imports them.

Open `viewer.tscn`, save it as `underwater.tscn` (**Scene → Save Scene As…**) and add these nodes as children of `Viewer`:

- **`SubViewport`**: a small invisible screen where the 3D scene is drawn. In the Inspector set **Size** to `1152 × 648`, **Render Target → Update Mode** to `Always` and turn **Own World 3D** on. That last one is important: it gives the SubViewport its own world, so the camera of `Viewer` does not see its objects.

Everything below goes inside `SubViewport`:

| Node | Type | What you set |
| --- | --- | --- |
| `Camera3D` | `Camera3D` | Position `(0, 7.5, 15)`, Rotation X `-25°`, **FOV** `65` |
| `Sun` | `DirectionalLight3D` | Rotation X `-60°`, **Energy** `0.7`, Shadow **Enabled** |
| `Environment` | `WorldEnvironment` | New Environment: sky in dark teal, **Fog** enabled with a teal color and **Density** `0.006` |
| `Floor` | `MeshInstance3D` | **Mesh → New PlaneMesh**, size `120 × 120`, Position Y `0.85`, sand-colored material |
| `Sand0` … `Sand8` | `patch-sand.glb` | Drag the file from the FileSystem into the scene. Nine copies in a grid: X `-8, 0, 8` and Z `-4, 2, 8`, Y `-0.1` |
| `Wreck` | `ship-wreck.glb` | Position `(0.5, 0.3, -1)`, Rotation Y `25°` |
| `RocksA`, `RocksB` | `rocks-sand-a.glb`, `rocks-sand-b.glb` | Positions `(-5.5, 0, 3.5)` and `(6, 0, 4)` |
| `Chest`, `Barrel`, `Crate`, `Cannon` | `chest.glb`, `barrel.glb`, `crate-bottles.glb`, `cannon.glb` | Spread them in front of the wreck, around Z `5` to `6.5` |

![The Inspector of the SubViewport: preview of the seabed, size 1152 by 648, update mode Always and Own World 3D on](../../assets/get-started/godot/en/agua-escena.jpg)

Now connect the two. Select the root `Viewer` and, in **Photo**, choose **New ViewportTexture**. Godot asks which viewport: pick `SubViewport`. The root keeps `Underwater` in **Shader Name**.

Press **Play Scene**:

![A seabed with a shipwreck, rocks, a chest and a barrel, tinted blue with dark edges and a slow ripple](../../assets/get-started/godot/en/sea.gif)

The wreck, the rocks and the sand are plain Godot models. Everything you see tinted, rippling and darkened at the edges is your `Underwater` shader, which received the camera image as if it were a photo.

To go back to the standard chapter, open `viewer.tscn`: it still has `Underwater` and the clownfish in **Photo**.
:::

:::unity
## In Unity the texture and the sampler are declared separately

The Unity plugin does not accept `sampler2D`: if you compile the file as it is, it stops with `IR/HLSL texture mismatch`. Make three changes in `MyShaders/Underwater.cs`. Add these three `using` lines; install the `YotsubaShader.HlslSyntax` package with `dotnet add MyShaders package YotsubaShader.HlslSyntax`:

```csharp
using YotsubaShader.HlslSyntax.Resources.Types;
using YotsubaShader.HlslSyntax.Types;
using static YotsubaShader.HlslSyntax.Methods.Intrinsic;
```

Replace the declaration of `Photo` with a texture and a sampler:

```csharp
[layout(0, 1)]
public Texture2D Photo;

[layout(0, 2)]
public SamplerState sampler_Photo;
```

And replace the line that read the texture with this one:

```csharp
float4 photo = Photo.Sample(sampler_Photo, new float2(u, v));
```

The name `sampler_Photo` is required: that is how Unity applies the image settings to that sampler.

## Give the photo to Unity

A shader cannot open files: the program hands it the image.

1. Copy `pez.jpg` into `UnityGame/Assets/`.
2. Compile with `yotsuba compile`.
3. Select `Viewer`, write `Underwater` in **Shader Name** and drag `pez` from the Project window onto the **Photo** field.

Press **Play**. The fish appears with ripples, a blue tint and dark edges:

![Unity in Play mode: a clownfish with ripples, a blue tint and dark edges](../../assets/get-started/unity/pez.gif)

## A Unity extra: a 3D scene with the water effect

The image the shader receives can be **what a camera sees**. This script builds a sea bed with basic Unity shapes, draws it into a `RenderTexture` and gives that texture to the viewer as its photo.

> [!NOTE]
> This exercise is **optional**. When you finish, remove the component and `Underwater` uses the fish again.

Create the script `Assets/SeaBed.cs` in Unity and write it in Rider:

```csharp title="UnityGame/Assets/SeaBed.cs"
using UnityEngine;

// Draws a 3D scene into a texture and gives it to the Viewer as its photo.
[RequireComponent(typeof(Viewer))]
public class SeaBed : MonoBehaviour
{
    // The scene is built far away, so the main camera does not see it.
    static readonly Vector3 Origin = new(1000f, 0f, 0f);

    void Awake()
    {
        var texture = new RenderTexture(1280, 720, 24);

        var mainCamera = new GameObject("SeaCamera").AddComponent<Camera>();
        mainCamera.transform.position = Origin + new Vector3(0f, 6f, -13f);
        mainCamera.transform.rotation = Quaternion.Euler(22f, 0f, 0f);
        mainCamera.clearFlags = CameraClearFlags.SolidColor;
        mainCamera.backgroundColor = new Color(0.05f, 0.3f, 0.4f);
        mainCamera.targetTexture = texture;

        var sand = new Color(0.85f, 0.72f, 0.45f);
        var wood = new Color(0.45f, 0.26f, 0.12f);
        var rock = new Color(0.4f, 0.42f, 0.45f);

        Create(PrimitiveType.Plane, new Vector3(0f, 0f, 4f), new Vector3(5f, 1f, 4f), Vector3.zero, sand);
        // The sunken ship: a tilted hull and two masts.
        Create(PrimitiveType.Cube, new Vector3(0f, 1.2f, 3f), new Vector3(7f, 2f, 2.5f), new Vector3(0f, 25f, 12f), wood);
        Create(PrimitiveType.Cylinder, new Vector3(-1.5f, 3.5f, 3.5f), new Vector3(0.3f, 2.5f, 0.3f), new Vector3(0f, 0f, 18f), wood);
        Create(PrimitiveType.Cylinder, new Vector3(1.8f, 3f, 2.5f), new Vector3(0.25f, 2f, 0.25f), new Vector3(0f, 0f, -10f), wood);
        // Rocks, a chest and a barrel.
        Create(PrimitiveType.Sphere, new Vector3(-6f, 0.5f, 1f), new Vector3(3f, 2f, 2.5f), Vector3.zero, rock);
        Create(PrimitiveType.Sphere, new Vector3(6.5f, 0.4f, 2f), new Vector3(2.5f, 1.6f, 2f), Vector3.zero, rock);
        Create(PrimitiveType.Cube, new Vector3(2.8f, 0.45f, -1.5f), new Vector3(1.4f, 0.9f, 0.9f), new Vector3(0f, -20f, 0f), new Color(0.75f, 0.55f, 0.1f));
        Create(PrimitiveType.Cylinder, new Vector3(-3f, 0.7f, -1f), new Vector3(1f, 0.7f, 1f), Vector3.zero, wood);

        GetComponent<Viewer>().photo = texture;
    }

    static void Create(PrimitiveType type, Vector3 position, Vector3 scale, Vector3 turn, Color color)
    {
        GameObject item = GameObject.CreatePrimitive(type);
        item.transform.position = Origin + position;
        item.transform.localScale = scale;
        item.transform.rotation = Quaternion.Euler(turn);
        item.GetComponent<Renderer>().material.color = color;
    }
}
```

Select `Viewer`, press **Add Component**, choose **Sea Bed** and press **Play**:

![A sea bed with a sunken ship, rocks, a chest and a barrel, with ripples and a blue tint](../../assets/get-started/unity/agua.gif)
:::


:::raylib
## Giving the photo to the viewer

A shader cannot open files by itself: your program gives it the image. The viewer from the [viewer chapter](visor.md) already has the lines for it: if there is a `pez.png` file in the folder where you run it, it loads it as a texture and puts it on the rectangle. raylib reads PNG, so this is the photo in that format:

![The clownfish photo in PNG format](../../assets/get-started/pez.png)

1. Save the image as `pez.png`, inside the `Tutorial` folder.
2. Compile and run:

{{register Underwater}}

The clownfish appears rippling, tinted blue and with dark edges, exactly as in the other routes.

These are the two lines of the viewer that matter:

```csharp
Texture2D photo = File.Exists("pez.png") ? Raylib.LoadTexture("pez.png") : default;
// ...
Rlgl.SetTexture(photo.Id);
```

`Rlgl.SetTexture` leaves the photo in texture unit 0, which is where the `Photo` of your shader (`sampler2D`) reads from.
:::

:::silknet
## Giving the photo to the viewer

A shader cannot open files by itself: your program gives it the image. The viewer from the [viewer chapter](visor.md) already has the lines for it: if there is a `pez.jpg` file in the folder where you run it, it loads it, uploads it as a texture and leaves it where your shader's `Photo` reads from.

1. Save the clownfish photo from the start of this chapter as `pez.jpg`, inside the `Tutorial` folder.
2. Compile and run. WebGPU needs one change first, explained below the commands:

{{register Underwater}}

The clownfish appears rippling, tinted blue and with dark edges, exactly as in the other routes.

### Where the photo lands

The shader says `[layout(0, 1)]` for `Photo`: group 0, number 1. Every API has its own way of putting the image there. This is the line of the viewer that does it:

```csharp tab="OpenGL"
gl.ActiveTexture(TextureUnit.Texture0);
gl.BindTexture(TextureTarget.Texture2D, photo);
```
```csharp tab="OpenGL ES"
gl.ActiveTexture(TextureUnit.Texture0);
gl.BindTexture(TextureTarget.Texture2D, photo);
```
```csharp tab="Vulkan"
bindings[0] = new DescriptorSetLayoutBinding { Binding = 0, DescriptorType = DescriptorType.UniformBuffer, /* ... */ };
bindings[1] = new DescriptorSetLayoutBinding { Binding = 1, DescriptorType = DescriptorType.CombinedImageSampler, /* ... */ };
```
```csharp tab="WebGPU"
layoutEntries[0] = new BindGroupLayoutEntry { Binding = 0, /* uniform block */ };
layoutEntries[1] = new BindGroupLayoutEntry { Binding = 1, /* texture */ };
layoutEntries[2] = new BindGroupLayoutEntry { Binding = 2, /* sampler */ };
```

- In **OpenGL** and **OpenGL ES** the sampler `Photo` reads texture unit 0, so the viewer binds the photo there.
- In **Vulkan** number 1 of set 0 is a `CombinedImageSampler`: the image and how to read it go together. Number 0 is the clock.
- In **WebGPU** the image and how to read it are **two different resources**: the texture goes in number 1 and the sampler in 2.

### WebGPU: the texture and its sampler

Because WebGPU separates them, the shader has to declare them separately too. In the GLSL style, `sampler2D` is a single field; in WGSL, two. So for WebGPU, replace `MyShaders/Underwater.cs` with this version, written in the WGSL style. The effect is the same, line by line; what changes is how `Photo` is declared and read:

```csharp title="MyShaders/Underwater.cs"
using YotsubaShader.WgslSyntax;
using YotsubaShader.WgslSyntax.Resources;
using YotsubaShader.WgslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.WgslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.WgslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace MyShaders;

public class Underwater
{
    [uniform, @group(0), @binding(0)]
    public Clock Time;

    [@group(0), @binding(1)]
    public texture_2d<float> Photo;

    [@group(0), @binding(2)]
    public sampler PhotoSampler;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex({{vertexType}} corner)
    {
        Pixel pixel;
        pixel.Position = new vec4(corner.{{pos}}.X, corner.{{pos}}.Y, 0f, 1f);
        pixel.Uv = corner.{{uv}};
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float t = Time.Seconds;

        float u = pixel.Uv.X + sin(pixel.Uv.Y * 25f + t * 2f) * 0.012f;
        float v = pixel.Uv.Y + sin(pixel.Uv.X * 20f + t * 1.5f) * 0.012f;

        vec4<float> photo = textureSample(Photo, PhotoSampler, new vec2<float>(u, v));

        vec3 original = new vec3(photo.X, photo.Y, photo.Z);
        vec3 seaBlue = new vec3(photo.X * 0.2f, photo.Y * 0.7f, photo.Z * 1f + 0.1f);
        vec3 color = mix(original, seaBlue, 0.6f);

        float shade = Vignette(pixel.Uv.X, pixel.Uv.Y);

        return new vec4(color.X * shade, color.Y * shade, color.Z * shade, 1f);
    }

    public static float Vignette(float u, float v)
    {
        float x = u * 2f - 1f;
        float y = v * 2f - 1f;
        float distance = sqrt(x * x + y * y);
        return 1f - smoothstep(0.5f, 1.4f, distance);
    }
}
```

The two new fields are `texture_2d<float>` (the image) and `sampler` (how to read it, with filtering), and `textureSample` takes both. Compile and run it with the WebGPU command above.
:::

> [!SCENE] far

## Look how far you have come

Read the `Fragment` method again. It does ten lines of calculations, and each one is something you learned in a chapter:

| Line | Where it comes from |
| --- | --- |
| `pixel.Uv.X`, `new vec4(...)` | Shader 1 |
| The `Vignette` function | Shader 2 |
| `sqrt`, `mix` | Shader 3 |
| `Time.Seconds`, `sin(... + t)` | Shader 4 |
| `texture(Photo, ...)` | This chapter |

Almost every effect you see in a game is made with these same pieces: reading an image, shifting a little where it is read from, mixing colors and using distances.

> [!SCENE] play

## Play with it

- Change `0.012f` to `0.05f` in both lines. The photo deforms much more.
- Remove the blue tint by returning `original` instead of `color`. You are left with just the ripples.
- Turn the photo black and white: calculate `float gray = (photo.X + photo.Y + photo.Z) / 3f;` and return `new vec4(gray, gray, gray, 1f)`.

> [!SCENE] learned

## What you learned

- A texture is an image the shader can read. It is declared as a `sampler2D` field with its `[layout(group, binding)]`.
- `texture(image, point)` returns the color of the image at that point. The point goes from `0` to `1`, just like `Uv`.
- Reading the image at a different point from the one that corresponds is the basis of almost every distortion effect.
- Multiplying a color by a number darkens it. `smoothstep` makes the change from one value to another smooth.

You have finished all five shaders. Before closing, the chapter [When something goes wrong](debugging.md) gathers the method for finding errors and the questions almost everyone asks.

---

Clownfish photo: Janderk, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Common_clownfish.jpg), public domain.
