---
title: The final scene
summary: A sanctuary with water, columns, reflections and a guardian of energy. Each technique is where it solves a problem.
order: 25
---

Now everything together. Not to put many techniques in one scene, but to learn the hardest part: **deciding which one to use in each place**.

## First, the scene in one sentence

> A stone guardian wakes up in a round hall, at night, over calm water. Energy climbs up its body and lights the columns.

## Then, one decision for each part

| Part | Options | Chosen | Why |
| --- | --- | --- | --- |
| Hall and columns | Model or distances | Distances, repeating the angle | It is a simple, repeated shape, and it gives shadows and reflections with nothing else |
| Water | Simulate waves or move the normal | Move the normal | It is calm and nobody touches it |
| Place of the water | Taking steps or one division | One division | It is a plane: the answer is exact |
| Reflection | A texture or a ray | A second ray | The hall is already a function: you only have to send the ray again |
| Guardian | Distances or model | Model | It has a lot of detail made by an artist |
| Columns covering the guardian | GPU depth or by hand | A second output with the distance | The hall has no triangles and does not fill the depth |
| Glow | Square or two lines | Two lines | The same result with far fewer reads |

Read the **Why** column again. It is the part you have to be able to do on your own.

## The passes

| Order | Pass | Reads | Writes |
| --- | --- | --- | --- |
| 1 | `Sanctuary` | The camera | Color and distance |
| 2 | `Guardian` | The distance of the hall | On top of the color |
| 3 | `LineBlur`, horizontal | The color | A blurry copy |
| 4 | `LineBlur`, vertical | The copy | The finished copy |
| 5 | `Final` | The color and the copy | The screen |

## The hall

The rays have to leave the **same camera** that the model uses. If not, the guardian would float somewhere else. `InverseViewProjection` goes the opposite way from usual: it receives a place on the screen and returns a point in the world. With one near point and one far point, the direction is their difference.

The ten columns are a single one. The angle is repeated, as chapter 7 said.

```csharp title="Sanctuary.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct RayData
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public vec4 LightDirection;
    public vec2 Resolution;
    public float Time;
}

public struct OutputSanctuary
{
    [location(0)] public vec4 Color;
    [location(1)] public vec4 Distance;   // x: distance to the camera
}

// The hall: a floor of water, repeated columns and a stone ring. It uses the same camera as the models.
public class Sanctuary
{
    [uniform, layout(0, 0)] protected RayData Data;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        CanvasPixel pixel;
        float x = index == 1 ? 3f : -1f;
        float y = index == 2 ? 3f : -1f;
        pixel.Screen = new vec4(x, y, 0f, 1f);
        pixel.Uv = new vec2(x, y);
        return pixel;
    }

    private float World(vec3 p)
    {
        // Ten columns in a circle by writing only one: the angle repeats.
        float angle = atan(p.Z, p.X);
        float part = 6.2832f / 10f;
        float a = angle - part * round(angle / part);
        float r = length(new vec2(p.X, p.Z));
        vec2 c = new vec2(cos(a), sin(a)) * r - new vec2(5f, 0f);
        float column = length(c) - 0.3f - 0.018f * cos(atan(c.Y, c.X) * 12f);
        float foot = Shapes.Box(new vec2(length(c), abs(p.Y - 0.7f) - 1.7f), new vec2(0.44f, 0.14f), 0.03f);
        float crown = Shapes.Box(new vec2(r - 5f, p.Y - 2.75f), new vec2(0.42f, 0.22f), 0.04f);
        float tier = Shapes.Box(new vec2(r, p.Y + 1.1f), new vec2(1.5f, 0.1f), 0.03f);
        return min(min(column, foot), min(crown, tier)) * 0.9f;
    }

    private vec3 Normal(vec3 p)
    {
        vec2 e = new vec2(0.0015f, -0.0015f);
        vec3 a = new vec3(e.X, e.Y, e.Y);
        vec3 b = new vec3(e.Y, e.Y, e.X);
        vec3 c = new vec3(e.Y, e.X, e.Y);
        vec3 d = new vec3(e.X, e.X, e.X);
        return normalize(a * World(p + a) + b * World(p + b) + c * World(p + c) + d * World(p + d));
    }

    private float March(vec3 origin, vec3 ray, int steps, float far)
    {
        float t = 0.02f;
        for (int i = 0; i < steps; i++)
        {
            float d = World(origin + ray * t);
            if (d < 0.001f * t + 0.0004f) { return t; }
            t += d;
            if (t > far) { break; }
        }
        return far;
    }

    private vec3 Sky(vec3 ray)
    {
        float n = Noise.Layers(ray * 3.2f + new vec3(0f, Data.Time * 0.02f, 0f), 4);
        vec3 night = mix(new vec3(0.01f, 0.015f, 0.05f), new vec3(0.1f, 0.06f, 0.22f), clamp(ray.Y + 0.2f, 0f, 1f));
        float star = step(0.9985f, Noise.Random(floor(ray * 220f)));
        return night + new vec3(0.25f, 0.3f, 0.75f) * pow(clamp(n - 0.35f, 0f, 1f), 2f) * 3f + star * 0.8f;
    }

    private vec3 Illuminate(vec3 p, vec3 n, vec3 ray)
    {
        // The center gives warm light; the moon gives blue light.
        vec3 center = new vec3(0f, 0.2f, 0f) - p;
        float d2 = dot(center, center);
        float heat = max(dot(n, center / sqrt(d2)), 0f) * 5f / (1f + d2);
        vec3 moon = normalize(new vec3(Data.LightDirection.X, Data.LightDirection.Y, Data.LightDirection.Z));
        float cold = max(dot(n, moon), 0f);
        if (cold > 0f) { cold *= March(p + n * 0.01f, moon, 24, 7f) < 7f ? 0.05f : 1f; }
        float openness = clamp(0.3f + World(p + n * 0.25f) / 0.25f * 0.7f, 0f, 1f);
        vec3 stone = new vec3(0.5f, 0.48f, 0.55f) * (0.6f + 0.5f * Noise.Layers(p * 4f, 3));
        return stone * (new vec3(1f, 0.45f, 0.16f) * heat * (0.8f + 0.2f * sin(Data.Time * 3f)) + new vec3(0.35f, 0.5f, 1f) * cold * 0.9f + new vec3(0.05f, 0.07f, 0.16f) * openness);
    }

    [ShaderStage(Stage.Fragment)]
    public OutputSanctuary Fragment(CanvasPixelIn pixel)
    {
        // Two points of the ray of this pixel: one near and one far. The direction is their difference.
        vec4 near = Data.InverseViewProjection * new vec4(pixel.Uv.X, pixel.Uv.Y, 0.1f, 1f);
        vec4 far = Data.InverseViewProjection * new vec4(pixel.Uv.X, pixel.Uv.Y, 0.9f, 1f);
        vec3 a = new vec3(near.X, near.Y, near.Z) / near.W;
        vec3 b = new vec3(far.X, far.Y, far.Z) / far.W;
        vec3 origin = new vec3(Data.CameraPosition.X, Data.CameraPosition.Y, Data.CameraPosition.Z);
        vec3 ray = normalize(b - a);

        float t = March(origin, ray, 90, 40f);
        // The water is a plane: its distance comes from one division, with no steps.
        float tWater = ray.Y < -0.001f ? (-1.12f - origin.Y) / ray.Y : 1000f;
        bool water = tWater > 0f && tWater < t;
        if (water) { t = tWater; }
        vec3 color = Sky(ray);
        if (t < 60f)
        {
            vec3 p = origin + ray * t;
            vec3 n;
            if (water)
            {
                // The water has no shape: its normal moves and the reflected ray is followed.
                float wave = 0.08f / (1f + t * 0.12f);
                float o = Noise.Smooth(new vec3(p.X * 3f, Data.Time * 0.5f, p.Z * 3f)) - 0.5f;
                float u = Noise.Smooth(new vec3(p.Z * 3f, Data.Time * 0.5f + 9f, p.X * 3f)) - 0.5f;
                n = normalize(new vec3(o * wave, 1f, u * wave));
                vec3 r = reflect(ray, n);
                float t2 = March(p + n * 0.02f, r, 48, 14f);
                vec3 q = p + r * t2;
                vec3 highlight = t2 < 14f ? Illuminate(q, Normal(q), r) : Sky(r);
                float fresnel = 0.08f + 0.92f * pow(1f - max(dot(n, -ray), 0f), 5f);
                float heat = 1.6f / (1f + dot(p, p) * 1.2f);
                color = mix(new vec3(0.004f, 0.01f, 0.025f), highlight, clamp(fresnel + 0.25f, 0f, 1f)) + new vec3(1f, 0.4f, 0.12f) * heat * 0.12f;
            }
            else
            {
                n = Normal(p);
                color = Illuminate(p, n, ray);
            }
            color = mix(Sky(ray) * 0.5f, color, exp(-max(t - 6f, 0f) * 0.09f));
        }

        OutputSanctuary output;
        output.Color = new vec4(color, 1f);
        output.Distance = new vec4(t, 0f, 0f, 1f);
        return output;
    }
}
```

The water is so cheap because **it does not exist**. There are no waves: only a normal that trembles and a ray that bounces. What you see is the hall for the second time.

The reflection uses the Fresnel rule: from above you see the bottom, and from the side you see the reflection. It is `pow(1 - dot, 5)`, the same outline as always.

## The guardian

```csharp title="Guardian.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct GuardianSettings
{
    public float Time;
    public float Progress;    // ui: 0..1 default 0.55
}

// The model inside the hall: stone, and energy where the wave passes. What the columns cover is not drawn.
public class Guardian : Scene
{
    [uniform, layout(0, 1)] protected GuardianSettings Settings;
    [layout(0, 2)] protected sampler2D HallDistance;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex.Position, vertex.Normal, vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel, [gl_FragCoord] vec4 place)
    {
        float hall = texelFetch(HallDistance, new ivec2((int)place.X, (int)place.Y), 0).X;
        if (hall > 0.01f && hall < distance(pixel.Point, Three(Data.CameraPosition))) { discard(); }

        vec3 n = normalize(pixel.Normal);
        vec3 v = ToCamera(pixel.Point);
        float edge = pow(1f - max(dot(n, v), 0f), 3f);
        float noise = Noise.Layers(pixel.Local * 5f + new vec3(0f, -Settings.Time * 0.4f, 0f), 4);
        float height = pixel.Local.Y * 0.5f + 0.5f + (noise - 0.5f) * 0.35f;
        float wave = Settings.Progress - height;
        float energy = smoothstep(-0.02f, 0.05f, wave);
        float front = exp(-abs(wave) * 26f);
        float crack = pow(1f - abs(noise * 2f - 1f), 14f);

        float moon = max(dot(n, ToLightSource()), 0f);
        vec3 stone = new vec3(0.16f, 0.17f, 0.22f) * (moon * new vec3(0.7f, 0.9f, 1.5f) + 0.08f) + new vec3(1f, 0.4f, 0.12f) * (0.12f * max(-n.Y, 0f));
        vec3 alive = new vec3(0.32f, 0.03f, 0.02f) * (0.4f + moon) + new vec3(1f, 0.32f, 0.06f) * (crack * 3f + edge * 2.2f);
        vec3 color = mix(stone + new vec3(0.2f, 0.35f, 0.9f) * edge * 0.5f, alive, energy) + new vec3(1f, 0.62f, 0.22f) * front * 4f;
        return new vec4(color, 1f);
    }
}

public struct FinalSettings
{
    public float Glow;   // ui: 0..2 default 0.9
    public float Exposure;   // ui: 0.2..3 default 1.1
}

// Joins the scene with its blurry copy and turns the colors into screen colors.
public class Final : Canvas
{
    [uniform, layout(0, 1)] protected FinalSettings Settings;
    [layout(0, 2)] protected sampler2D Blurry;
    [layout(0, 3)] protected sampler2D Sharp;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel, [gl_FragCoord] vec4 place)
    {
        vec4 b = textureLod(Blurry, pixel.Uv, 0f);
        vec4 a = textureLod(Sharp, pixel.Uv, 0f);
        vec3 shine = max(new vec3(b.X, b.Y, b.Z) - 0.25f, new vec3(0f));
        vec3 color = (new vec3(a.X, a.Y, a.Z) + shine * Settings.Glow) * Settings.Exposure;
        vec2 p = pixel.Uv - 0.5f;
        color *= 1f - dot(p, p) * 0.9f;
        // A little randomness, smaller than one step of color, removes the bands in gradients.
        float random = fract(52.9829f * fract(dot(new vec2(place.X, place.Y), new vec2(0.06711f, 0.00584f)))) - 0.5f;
        return new vec4(Color.ToScreen(color) + random / 255f, 1f);
    }
}
```

`texelFetch` reads one exact pixel, without mixing neighbors. That is the right thing for data: the average between the distance of a column and that of the sky means nothing.

The first decision of the shader is a `discard()`. You already know that it turns off early-Z. Here it is accepted, because the guardian is a single object and the columns cover little of it.

## The blur

It is for the glow, and you will analyze it in chapter 27. Create `Blur.cs`:

```csharp title="Blur.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct BlurSettings
{
    public int Radius;       // ui: 1..24 default 12
    public vec2 Direction;  // default 1,0
}

public abstract class Average : Canvas
{
    [uniform, layout(0, 1)] protected BlurSettings Settings;
    [layout(0, 2)] protected sampler2D Picture;

    protected float Weight(float x)
    {
        float s = Settings.Radius * 0.5f;
        return exp(-x * x / (2f * s * s));
    }

    protected vec3 Read(vec2 uv)
    {
        vec4 c = textureLod(Picture, uv, 0f);
        return new vec3(c.X, c.Y, c.Z);
    }
}

// Reads a whole square of neighbors: with radius 12 that is 625 reads per pixel.
public class SquareBlur : Average
{
    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 t = 1f / Data.Resolution;
        vec3 sum = new vec3(0f);
        float total = 0f;
        for (int y = -Settings.Radius; y <= Settings.Radius; y++)
        {
            for (int x = -Settings.Radius; x <= Settings.Radius; x++)
            {
                float weight = Weight(x) * Weight(y);
                sum += Read(pixel.Uv + new vec2(x, y) * t) * weight;
                total += weight;
            }
        }
        return new vec4(sum / total, 1f);
    }
}

// Reads only one line. It is used twice: first horizontal and then vertical.
// Each read falls between two pixels and the sampler returns both already mixed: half the reads.
public class LineBlur : Average
{
    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 t = Settings.Direction / Data.Resolution;
        vec3 sum = Read(pixel.Uv);
        float total = 1f;
        for (int i = 1; i <= Settings.Radius; i += 2)
        {
            float a = Weight(i);
            float b = Weight(i + 1f);
            float ab = a + b;
            vec2 place = t * (i + b / ab);
            sum += (Read(pixel.Uv + place) + Read(pixel.Uv - place)) * ab;
            total += 2f * ab;
        }
        return new vec4(sum / total, 1f);
    }
}
```

![The sanctuary](../../assets/expert/santuario.jpg)

## See it

1. Choose `Sanctuary`.
2. Add `Guardian` with the dragon. For `HallDistance`, choose `1. Sanctuary, output 2`. Turn on **Depth test** and, in **Draws on**, choose **The previous image**.
3. Add `LineBlur` with `Direction` at `1, 0`, and another one with `0, 1`. Each one reads the previous pass.
4. Add `Final`. For `Sharp`, choose the pass of the guardian. For `Blurry`, the last blur.
5. Press play, move `Progress` and turn the camera.

![Building the five passes and waking up the guardian](../../assets/expert/en/see-sanctuary.mp4)

## What to remove

When something is not noticed, you do not need it. Try turning off each part and look at the image:

- `Glow` at `0`. Is the feeling of energy lost?
- Without the second ray of the water. Is the place lost?
- With half the steps. Do you notice?

If you turn something off and nobody realizes, you have just made your game faster.

## Challenges

1. Change the time of day: make it dawn. Which three numbers do you have to touch?
2. Use the water from chapter 21 instead of this one, with waves that start at the feet of the guardian.
3. Design your own scene. Write the sentence and the table of decisions **first**, and then the code.

## Explain it yourself

Choose one row of the table of decisions and defend the opposite option. In which game would it be better?
