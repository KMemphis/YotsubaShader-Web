---
title: Light without a limit
summary: A screen only shows values up to 1, but the light of an effect can be worth 24. Learn to turn one into the other without losing the color.
order: 1
---

**The problem:** you want orange cracks of fire that shine a lot. You raise the intensity, and instead of a stronger orange you get **yellow**. If you raise it more, you get white. The color you chose is lost exactly where it matters most.

## Why the color is lost

A color is three numbers. The orange of this chapter is `(1, 0.16, 0.02)`: a lot of red, a little green and almost no blue. What makes it orange is **the proportion** between the three.

Multiply it by 24:

| | Red | Green | Blue |
| --- | --- | --- | --- |
| The color | 1 | 0.16 | 0.02 |
| Times 24 | 24 | 3.84 | 0.48 |
| What fits on the screen | **1** | **1** | 0.48 |

The screen cannot show more than 1. Red and green both stay at 1, and red with green gives yellow. The light was correct. The mistake is in **the last step**, the one that turns it into a screen color.

## The idea

**What do I need?** A value of 24 has to fit between 0 and 1 without losing its proportion.

**And for that?** A function that receives any amount of light and returns a number between 0 and 1. It is called **tone mapping**, and also *tone curve*.

**And for that?** The light has to arrive whole at that step. If an earlier pass already cut it at 1, there is nothing left to convert.

That gives the rule of this whole tutorial:

> Every pass works with **light**. Only the last pass works with **screen color**.

An image that stores values greater than 1 is called **HDR**. The Shader Viewer already stores the result of every pass that way, with 16 bits per channel.

## Light and screen color are not the same

A screen does not read 0.5 as half of the light. The number stored in an image and the light that comes out are linked by a power:

| Number in the image | Real light: ⟦pow⟧(x, 2.2) |
| --- | --- |
| 0.25 | 0.05 |
| 0.5 | 0.22 |
| 0.75 | 0.53 |
| 1 | 1 |

Why does it matter? Because light adds up. Two equal lamps give twice the light. If you add the numbers of the image, the result is false:

| Adding two grays of 0.5 | Calculation | Result |
| --- | --- | --- |
| Wrong: the numbers are added | 0.5 + 0.5 | 1, white |
| Right: the light is added | 0.22 + 0.22 = 0.44, and ⟦pow⟧(0.44, 1 / 2.2) | 0.69, light gray |

The correct order has three steps: the color texture becomes light, all the calculations are done, and at the end the light becomes screen color. Normals, roughness and metal are **not** converted, because they are not colors: they are data.

## Three curves

### Curve 1: divide

`light / (light + 1)` never reaches 1. With light 1 it gives 0.5, and with light 24 it gives 0.96. It is very easy, but it treats each channel separately:

| | Red | Green | Blue |
| --- | --- | --- | --- |
| Light | 24 | 3.84 | 0.48 |
| Curve 1 | 0.96 | 0.79 | 0.32 |

Green went from being one sixth of red to being almost equal. It still comes out yellow.

### Curve 2: contrast

It is the one you used in the previous tutorials. It darkens the shadows and lightens the middle, and the image gains strength. It also treats each channel separately, so it changes the hue of very intense colors.

### Curve 3: keep the hue

**What do I need?** The proportion must not change. **And for that?** Compress a single number and multiply the three channels by the same amount. That number is the largest channel.

1. If the largest is less than 0.6, nothing is touched.
2. If it is greater, the excess is compressed between 0.6 and 1.
3. The three channels are multiplied by `new / largest`. The proportion stays the same.

One detail is missing. A very intense light looks white in the center, and without that white it looks flat. That is why the curve mixes in a little white, and more of it when the excess is larger:

| | Red | Green | Blue | It looks |
| --- | --- | --- | --- | --- |
| Light | 24 | 3.84 | 0.48 | |
| Only proportion | 0.99 | 0.16 | 0.02 | Flat orange |
| With 37% white | 0.99 | 0.46 | 0.38 | Orange that shines |

![Without a curve, with curve 1 and with curve 3](../../assets/production/curvas.jpg)

## The code

Create `Color.cs`, with the conversions and the three curves:

```csharp title="Color.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public static class Color
{
    // The color stored in an image becomes an amount of light.
    public static vec3 ToLight(vec3 color)
    {
        return pow(color, new vec3(2.2f));
    }

    // The amount of light becomes the number that the screen expects.
    public static vec3 ToScreen(vec3 light)
    {
        return pow(clamp(light, new vec3(0f), new vec3(1f)), new vec3(1f / 2.2f));
    }

    // How much light the eye sees: green counts a lot and blue counts very little.
    public static float Shine(vec3 light)
    {
        return dot(light, new vec3(0.2126f, 0.7152f, 0.0722f));
    }

    // Curve 1: divides the light by itself plus 1. It never reaches 1.
    public static vec3 SimpleCurve(vec3 light)
    {
        return light / (light + 1f);
    }

    // Curve 2: with contrast. It compresses the darks and the lights, and leaves the middle almost straight.
    public static vec3 ContrastCurve(vec3 light)
    {
        return light * (light * 2.51f + 0.03f) / (light * (light * 2.43f + 0.59f) + 0.14f);
    }

    // Curve 3: keeps the hue. It compresses only the largest channel and removes saturation as it gets close to white.
    public static vec3 HueCurve(vec3 light)
    {
        float highest = max(light.X, max(light.Y, light.Z));
        if (highest < 0.6f) { return light; }

        float excess = highest - 0.6f;
        float newMax = 0.6f + 0.4f * excess / (excess + 0.4f);
        float towardWhite = 1f - 1f / (0.025f * (highest - newMax) + 1f);
        return mix(light * (newMax / highest), new vec3(newMax), towardWhite);
    }
}
```

Now a shader that gives a lot of light. `Embers` puts cracks of energy on a dark model:

```csharp title="Embers.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct EmberSettings
{
    public vec4 EnergyColor;     // ui: color default 1,0.16,0.02
    public float Intensity;      // ui: 0..60 default 24
    public float Amount;        // ui: 0..1 default 0.7
}

// A dark model with cracks that give a lot of light. The output is light, not a screen color.
public class Embers : Scene
{
    [uniform, layout(0, 1)] protected EmberSettings Settings;
    [layout(0, 2)] protected sampler2D ColorMap;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = ToCamera(pixel.Point);
        vec3 skin = Color.ToLight(Three(texture(ColorMap, pixel.Uv)));

        // Normal light of the scene: values between 0 and 1.
        float light = max(dot(n, ToLightSource()), 0f) * 0.55f + 0.05f;
        vec3 color = skin * skin * light;

        // The cracks: the places where a layer of noise crosses 0.5. One large and one small.
        vec3 p = pixel.Point * 4f + new vec3(0f, -Data.Time * 0.1f, 0f);
        float large = abs(Noise.Layers(p, 4) - 0.5f);
        float small = abs(Noise.Layers(p * 2.7f + 7.7f, 3) - 0.5f);
        float crack = exp(-large * 55f) + exp(-small * 70f) * 0.35f * exp(-large * 14f);

        // More energy at the bottom, and a wave that climbs up the body.
        float zone = smoothstep(Settings.Amount + 0.35f, Settings.Amount - 0.55f, pixel.Point.Y * 0.6f + 0.35f);
        float wave = 0.55f + 0.45f * sin(Data.Time * 2f - pixel.Point.Y * 4f);

        // Here the light goes above 1: 24 means 24 times more than a normal white.
        float edge = pow(1f - Saturate(dot(n, v)), 5f);
        float energy = (crack * zone * (0.4f + wave) + edge * 0.08f) * Settings.Intensity;
        color += Three(Settings.EnergyColor) * energy;

        return new vec4(color, 1f);
    }
}
```

The cracks come from a single idea: a layer of noise gives numbers between 0 and 1, and the places where it is exactly 0.5 form lines. `abs(noise - 0.5f)` is the distance to that line, and `exp` turns it into a glow that fades to the sides.

Look at the last line: it returns the light as it is. `Embers` knows nothing about the screen.

## The last pass

`FinalImage` receives the light and does two things: it decides how much light comes in and it applies the curve.

The amount that comes in is called **exposure**. It is counted in stops, and each stop doubles the light: `exp2(1)` is 2, `exp2(2)` is 4 and `exp2(-1)` is one half.

```csharp title="FinalImage.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct FinalPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec2 Uv;
    [location(1)] public float Measured;
}

public struct FinalPixelIn
{
    [location(0)] public vec2 Uv;
    [location(1)] public float Measured;
}

public struct FinalSettings
{
    public float Steps;        // ui: -4..4 step 0.1 default 0
    public float Automatic;   // ui: 0..1 default 0
    public int Curve;          // ui: 0..3 default 3
    public int View;          // ui: 0..1 default 0
}

// The last pass: chooses how much light comes in and turns the light into a screen color.
public class FinalImage : Canvas
{
    [uniform, layout(0, 1)] protected FinalSettings Settings;
    [layout(0, 2)] protected sampler2D LightAt;

    // Runs 3 times per image. The average light is measured here with 64 reads around the center.
    [ShaderStage(Stage.Vertex)]
    public FinalPixel Vertex([gl_VertexIndex] int index)
    {
        CanvasPixel corner = Cover(index);

        float sum = 0f;
        for (int i = 0; i < 64; i++)
        {
            vec2 place = (new vec2((float)(i % 8), (float)(i / 8)) + 0.5f) / 8f * 0.6f + 0.2f;
            sum += log2(Color.Shine(Three(textureLod(LightAt, place, 0f))) + 0.001f);
        }

        FinalPixel o;
        o.Screen = corner.Screen;
        o.Uv = corner.Uv;
        o.Measured = sum / 64f;
        return o;
    }

    private vec3 Apply(vec3 light)
    {
        if (Settings.Curve == 1) { return Color.SimpleCurve(light); }
        if (Settings.Curve == 2) { return Color.ContrastCurve(light); }
        if (Settings.Curve == 3) { return Color.HueCurve(light); }
        return light;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(FinalPixelIn pixel)
    {
        vec3 light = Three(textureLod(LightAt, pixel.Uv, 0f));

        // Each stop doubles the light. The automatic measure aims for an average of 0.18.
        float automatic = clamp(log2(0.18f) - pixel.Measured, -4f, 4f) * Settings.Automatic;
        light = light * exp2(Settings.Steps + automatic);

        if (Settings.View == 1)
        {
            // Blue: it fits on the screen. Yellow to red: it goes above 1.
            float m = max(light.X, max(light.Y, light.Z));
            vec3 map = m < 1f ? mix(new vec3(0.01f, 0.02f, 0.08f), new vec3(0.1f, 0.35f, 1f), m) : mix(new vec3(1f, 0.85f, 0.1f), new vec3(1f, 0.05f, 0.05f), clamp(log2(m) / 5f, 0f, 1f));
            return new vec4(map, 1f);
        }

        return new vec4(Color.ToScreen(Apply(light)), 1f);
    }
}
```

### An almost free measurement

With `Automatic` at 1, the shader measures the light of the image and chooses the exposure by itself. It is what a game needs when you leave a cave and walk into the sun.

Where is it measured? Doing it in `Fragment` means repeating 64 reads in every pixel: on a 1920 × 1080 screen that is 132 million. But the measurement is **the same for the whole image**. The `Vertex` method runs only 3 times, so there it is 192 reads. The result travels to the pixels as any other value does.

> If a calculation gives the same result in every pixel, do not do it in every pixel.

The average is made with ⟦log2⟧ of each value. With a normal average, a single point of light 1000 would change the result of the whole image. With ⟦log2⟧, that 1000 counts as 10.

## See it

1. Choose `Embers` and drag in `dragon.glb`.
2. Press **+** and add `FinalImage`.
3. Set `Curve` to 0 and look at the cracks. Then try 1, 2 and 3.
4. Set `View` to 1. Blue fits on the screen. From yellow to red, the light goes above 1: that is the information that would be lost.
5. With `Curve` at 3, raise `Intensity` in `Embers` up to 60. The orange stays.
6. Change `EnergyColor` to blue. The blue is kept too.

![Adding the last pass, checking the curves and changing the energy color](../../assets/production/en/see-color.mp4)

![On the left, where the light goes above 1. On the right, the result](../../assets/production/mapa.jpg)

## When to use each curve

| Curve | Use it | Do not use it |
| --- | --- | --- |
| 1, divide | To try something quickly | In the final image: it removes contrast |
| 2, contrast | Realistic scenes, with little color energy | Effects with very intense colors |
| 3, keep the hue | Effects, anime, colors chosen by an artist | If you want fire to turn yellow, as in a photo |

The curve is applied **once**, in the last pass. Two curves in a row give a gray image without strength. It is one of the most common mistakes when adding a new pass.

## Challenges

1. Add a curve 4 that mixes 2 and 3 in equal parts. What does it gain and what does it lose?
2. Give the cracks two colors: one in the center and another at the sides. Do you calculate it before or after the curve?
3. `Automatic` changes suddenly. Which value from the previous image would you need for it to change little by little?

## Explain it yourself

Explain why a very intense orange turns yellow, using only three numbers and the word "proportion".
