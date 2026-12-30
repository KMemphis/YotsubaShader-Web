---
title: Passes and glow
summary: Use the image of one shader as the input of another one and create the glow around strong light.
order: 10
---

**What you want to achieve:** make strong light spread around itself. This shows that something is very bright, even though the screen cannot give more light.

**What do you need?** Each pixel has to know the light of its neighbors. But `Fragment` only knows its own data. The solution is to do it in two steps: first the scene is drawn into an image, and then another shader **reads that image as a texture**.

## What a pass is

A pass is a shader that is drawn into an image. The next pass can read that image. In the Shader Viewer you add them with the **+** button of the list, and they run in the order of the **Passes** row.

The image in between keeps numbers greater than `1`. That is very important: a pixel with light `6` and another with light `1` look equally white on the screen, but the next shader can tell them apart.

## The base class for the screen

A screen shader does not draw a model. It draws a rectangle that covers the whole image. Create `Screen.cs`:

```csharp title="Screen.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

// What comes from the rectangle that covers the screen.
public struct Corner
{
    [location(0)] public vec3 Position;
}

public struct ScreenPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec2 Uv;
}

public struct ScreenPixelIn
{
    [location(0)] public vec2 Uv;
}

public abstract class Screen
{
    [layout(0, 0)] protected sampler2D Previous;

    protected static ScreenPixel Cover(Corner corner)
    {
        ScreenPixel pixel;
        pixel.Screen = new vec4(corner.Position.X, corner.Position.Y, 0f, 1f);
        pixel.Uv = new vec2(corner.Position.X, corner.Position.Y) * 0.5f + 0.5f;
        return pixel;
    }

    protected vec3 Read(vec2 uv)
    {
        vec4 c = texture(Previous, uv);
        return new vec3(c.X, c.Y, c.Z);
    }

    // Average of 33 reads in a line. The reads near the center weigh more.
    protected static float Weight(float x)
    {
        return exp(-x * x / 18f) + 0.35f * exp(-x * x / 120f);
    }
}
```

This class does not derive from `Scene`, because it needs neither matrices nor a camera. It is another base, for another family of shaders.{{hlsl msl wgsl:  In `Cover`, the vertical has a minus because in this style the first row of the image is the top one.}}

The position of a corner goes from `-1` to `1`, and the UV from `0` to `1`. You already know the conversion: times `0.5` and plus `0.5`.

## Step 1: keep only the strong light and spread it

**Which part of the light is strong?** The part above a threshold. You subtract the threshold and divide by the total, to get what proportion is left. With light `4` and threshold `1`, `3 / 4` is left.

**How does it spread?** Each pixel calculates an average of its neighbors. The near ones count more and the far ones count less. That "how much it counts" is the **weight**, and you already know the function that drops with distance: `exp`.

**How many neighbors?** Here is a useful trick. Reading a square of 33 × 33 neighbors is 1089 reads per pixel, which is too many. But spreading first horizontally and then vertically gives almost the same result with 33 + 33 reads. That is why there are two passes.

Create `Glow.cs`:

```csharp title="Glow.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct GlowSettings
{
    public vec2 TexelSize;
    public float Threshold;     // ui: 0..4 default 0.9
    public float Width;      // ui: 0.5..6 default 2.5
}

// Second to last pass: keeps the strong light and spreads it horizontally.
public class Glow : Screen
{
    [uniform, layout(0, 1)]
    protected GlowSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public ScreenPixel Vertex(Corner corner)
    {
        return Cover(corner);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(ScreenPixelIn pixel)
    {
        vec3 sum = new vec3(0f);
        float total = 0f;
        for (int i = -16; i <= 16; i++)
        {
            float x = i;
            vec2 place = pixel.Uv + new vec2(Settings.TexelSize.X * Settings.Width * x, 0f);
            vec3 light = min(Read(place), new vec3(20f));

            // Only the light above the threshold counts.
            float maximum = max(light.X, max(light.Y, light.Z));
            float part = max(maximum - Settings.Threshold, 0f) / max(maximum, 0.001f);

            float weight = Weight(x);
            sum += light * (part * weight);
            total += weight;
        }
        return new vec4(sum / total, 1f);
    }
}
```

`TexelSize` is the size of a pixel in UV coordinates, and the Shader Viewer fills it in. Adding it to the UV takes you to the next pixel.

## Step 2: finish and join

The last pass spreads vertically, adds the original scene and turns the light into a screen color. Create `Develop.cs`:

```csharp title="Develop.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct DevelopSettings
{
    public vec2 TexelSize;
    public float Width;      // ui: 0.5..6 default 2.5
    public float Strength;     // ui: 0..3 default 0.6
    public float Split;    // ui: 0..0.02 default 0.002
    public float Wave;       // ui: 0..1 default 0
}

// Last pass: joins the scene with its glow and turns it into a screen color.
public class Develop : Screen
{
    [uniform, layout(0, 1)]
    protected DevelopSettings Settings;

    [layout(0, 2)] protected sampler2D Scene;

    // Reads the scene with red and blue slightly apart toward the edges.
    protected vec3 ReadSplit(vec2 uv, vec2 offset)
    {
        float red = texture(Scene, uv + offset).X;
        float green = texture(Scene, uv).Y;
        float blue = texture(Scene, uv - offset).Z;
        return new vec3(red, green, blue);
    }

    [ShaderStage(Stage.Vertex)]
    public ScreenPixel Vertex(Corner corner)
    {
        return Cover(corner);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(ScreenPixelIn pixel)
    {
        float aspect = Settings.TexelSize.Y / Settings.TexelSize.X;
        vec2 center = pixel.Uv - 0.5f;
        float distance = length(new vec2(center.X * aspect, center.Y));

        // A wave that pushes the image outward while it advances.
        float front = (distance - Settings.Wave * 1.3f) * 14f;
        float push = exp(-front * front) * sin(Settings.Wave * 3.1415927f) * 0.06f;
        vec2 uv = pixel.Uv - center * push;

        vec3 scene = ReadSplit(uv, center * (Settings.Split + push * 0.4f));

        // Spreads the glow vertically.
        vec3 sum = new vec3(0f);
        float total = 0f;
        for (int i = -16; i <= 16; i++)
        {
            float x = i;
            float weight = Weight(x);
            sum += Read(uv + new vec2(0f, Settings.TexelSize.Y * Settings.Width * x)) * weight;
            total += weight;
        }

        vec3 light = scene + sum / total * Settings.Strength;
        light = light * (1f - dot(center, center) * 0.7f);
        return new vec4(Color.ToScreen(light), 1f);
    }
}
```

It also adds three details, and each one is a small operation:

- **Split** reads the red slightly outward and the blue slightly inward. The edges of the image get a line of color.
- **Wave** pushes the image from the center. The game takes that value from `0` to `1` when a very strong ability is used.
- The line with `dot(center, center)` darkens the corners, to lead the eye to the center.

## See it in the Shader Viewer

1. Choose **Realistic** and set `ForScreen` to `0`. Now the shader gives the light without conversion, and `Develop` takes care of converting it.
2. Press **+** on `Glow` and then on `Develop`.
3. In **Background**, choose an almost black color. The background counts as light too.

![Set ForScreen to 0, add Glow and Develop, and darken the background](../../assets/advanced/en/see-passes.mp4)

`Develop` reads two images. The Shader Viewer connects the first one to the previous pass, and the second one to the scene before the effects.

![The sword without conversion, only its strong light spread out, and the final image](../../assets/advanced/pasadas.jpg)

The image uses the energy shader of a later chapter, because an object without strong light has no glow. If `Realistic` looks almost the same with the passes, that is correct.

> [!IMPORTANT]
> From here on, all the effects give light without conversion. To see them well, always add `Glow` and `Develop` at the end of the list. The Shader Viewer remembers the passes of each shader.

## In a game

These two passes are applied once to the whole image, not to each object. Many engines already bring their own glow. If you use the one of the engine you do not need `Glow`, but now you know what each of its settings does.

## Challenges

1. Raise `Threshold` until only the strongest light glows. What happens if you set it to `0`?
2. Turn the image to black and white when the player's health is low. Hint: `dot(color, new vec3(0.2f, 0.7f, 0.1f))` gives how light a color is, and `mix` makes the change gradual.
3. Paint only the edges of the screen red. What data tells you whether a pixel is near the edge?
