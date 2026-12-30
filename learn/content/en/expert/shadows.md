---
title: Shadows
summary: Draw the scene from the light, store what it sees, and ask at each point whether the light reaches it.
order: 11
---

**The problem:** in chapter 6 you sent a ray to the light. It worked because the scene was a distance function. A game model is thousands of triangles, and a pixel cannot go through them all.

## The idea

**What do I need?** To know whether there is something between this point and the light.

**In other words:** if I stand where the light is and look at the point, do I see it?

**And what does the light see?** You already know how to calculate that: you draw the scene with the camera placed at the light. You do not need the color. Only the distance of the first thing found in each direction.

That image is the **shadow map**. Then, at each pixel of the normal scene:

1. Calculate where on the map this point falls.
2. Read the distance stored there.
3. Compare it with the distance from this point to the light.

| Stored distance | Distance of my point | Result |
| --- | --- | --- |
| 5 | 5 | The light sees me: lit |
| 3 | 5 | There is something before me: shadow |

## The three usual problems

**Stains on lit surfaces.** The map has few pixels, and each one stores a single distance for an area of the surface. Because of a small error, a point believes that it covers itself. Remedy: a **margin** in the comparison, called *bias*, and moving the point a little in the direction of its normal.

**The shadow separates from the object.** This is what happens if the margin is too large. You have to find the smallest one that removes the stains.

**Edges with stairs.** Each comparison gives yes or no. Remedy: do **several** at nearby points and use the average.

| Comparisons with light | Out of | Light |
| --- | --- | --- |
| 16 | 16 | 1 |
| 4 | 16 | 0.25 |
| 0 | 16 | 0 |

Careful: you have to average the **results** of comparing, not the distances. The average of a near distance and a far one is a place where there is nothing.

## Where to put the reads

If every pixel reads the same 16 points, you see 16 shadows on top of each other. That is why the points are spread in a spiral and each pixel **rotates** the spiral by a different angle. The error becomes a very fine grain that the eye almost does not notice.

`2.39996` is the angle, in radians, that spreads points best in a circle. It appears in many shaders. `sqrt` keeps them from piling up in the center, because the outer rings are larger and need more points.

## The shader

Create `Shadows.cs`:

```csharp title="Shadows.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

// The camera of the light: it looks at the center of the scene from the direction of the light.
public abstract class WithShadow : Scene
{
    // xy: place on the shadow map, from -1 to 1. z: distance from the light, from 0 to 1 (0 is the nearest).
    protected vec3 FromLight(vec3 point)
    {
        vec3 l = ToLightSource();
        vec3 right = normalize(cross(new vec3(0f, 1f, 0f), l));
        vec3 up = cross(l, right);
        return new vec3(dot(point, right) / 1.9f, dot(point, up) / 1.9f, 0.5f - dot(point, l) / 8f);
    }
}

// First pass: draws the model seen from the light and stores how near each point is. The background stays at 0: far.
public class ShadowMap : WithShadow
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        Pixel pixel = Place(vertex.Position, vertex.Normal, vertex);
        vec3 l = FromLight(pixel.Point);
        pixel.Screen = new vec4(l, 1f);
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        return new vec4(new vec3(1f - FromLight(pixel.Point).Z), 1f);
    }
}

public struct ShadowSettings
{
    public float Bias;    // ui: 0..0.05 default 0.004
    public float Radius;     // ui: 0..12 default 5
    public int Reads;    // ui: 1..32 default 16
}

public abstract class ReceivesShadow : WithShadow
{
    [uniform, layout(0, 1)] protected ShadowSettings Settings;
    [layout(0, 2)] protected sampler2D Map;

    // How much light arrives, between 0 and 1: the average of several comparisons around the point.
    protected float LightAt(vec3 point, vec3 normal, vec2 screen)
    {
        vec3 l = FromLight(point + normal * Settings.Bias * 3f);
        if (max(abs(l.X), abs(l.Y)) > 0.98f || l.Z > 0.94f) { return 1f; }    // outside the map nothing blocks the light
        vec2 uv = new vec2(l.X, l.Y) * 0.5f + 0.5f;
        float turn = fract(52.9829f * fract(dot(screen, new vec2(0.06711f, 0.00584f)))) * 6.2832f;
        float sum = 0f;
        for (int i = 0; i < Settings.Reads; i++)
        {
            float r = sqrt((i + 0.5f) / Settings.Reads) * Settings.Radius / 1000f;
            float a = i * 2.39996f + turn;
            float closeness = textureLod(Map, uv + new vec2(cos(a), sin(a)) * r, 0f).X;
            sum += closeness > 1f - l.Z + Settings.Bias ? 0f : 1f;
        }
        return sum / Settings.Reads;
    }
}

public class ModelWithShadow : ReceivesShadow
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex.Position, vertex.Normal, vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel, [gl_FragCoord] vec4 place)
    {
        vec3 n = normalize(pixel.Normal);
        float light = max(dot(n, ToLightSource()), 0f);
        if (light > 0f) { light *= LightAt(pixel.Point, n, new vec2(place.X, place.Y)); }
        vec3 v = ToCamera(pixel.Point);
        float shine = pow(max(dot(n, normalize(v + ToLightSource())), 0f), 40f) * light;
        vec3 color = new vec3(0.75f, 0.32f, 0.2f) * (light * new vec3(1.9f, 1.6f, 1.3f) + new vec3(0.12f, 0.16f, 0.3f) * (0.7f + 0.3f * n.Y)) + shine;
        return new vec4(Color.ToScreen(color), 1f);
    }
}

// The floor has no model: six made-up vertices on the plane y = -1.
public class FloorWithShadow : ReceivesShadow
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex([gl_VertexIndex] int index)
    {
        float x = index == 1 || index == 2 || index == 4 ? 7f : -7f;
        float z = index == 2 || index == 4 || index == 5 ? 7f : -7f;
        Pixel pixel;
        pixel.Point = new vec3(x, -1f, z);
        pixel.Screen = Data.ViewProjection * new vec4(pixel.Point, 1f);
        pixel.Normal = new vec3(0f, 1f, 0f);
        pixel.Uv = new vec2(x, z);
        pixel.Local = pixel.Point;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel, [gl_FragCoord] vec4 place)
    {
        float light = max(ToLightSource().Y, 0f) * LightAt(pixel.Point, new vec3(0f, 1f, 0f), new vec2(place.X, place.Y));
        vec3 color = new vec3(0.34f, 0.36f, 0.42f) * (light * new vec3(1.9f, 1.6f, 1.3f) + new vec3(0.12f, 0.16f, 0.3f));
        float far = smoothstep(2.5f, 6.5f, length(pixel.Uv));
        return new vec4(mix(Color.ToScreen(color), new vec3(0.045f, 0.05f, 0.07f), far), 1f);
    }
}
```

Inheritance organizes the work. `WithShadow` knows how to look from the light. `ReceivesShadow` adds the comparison. The model and the floor only write their color. If you add water tomorrow, it inherits from `ReceivesShadow` and already receives shadows.

The map stores `1 - distance`. That way the empty background, which is almost `0`, means "very far", and covers nothing.

The floor has no model: it is six made-up vertices, with the idea from chapter 3.

![The map seen from the light and the scene with shadow](../../assets/expert/sombras.jpg)

## See it

1. Choose `ShadowMap` with the dragon. That is what the light sees.
2. Add `FloorWithShadow` with **Vertices** at `6`, and choose the first pass for `Map`.
3. Add `ModelWithShadow` with the dragon, and choose the same pass for `Map`. In **Draws on**, choose **The previous image**.
4. Move closer to the dragon with the wheel. Set `Bias` to `0`: the skin fills with dark spots. Raise it to `0.05`: the spots go away, but the small shadows, like the one on the neck, separate or disappear.
5. Set `Reads` to `1` and then to `32`.

![Building the three passes and adjusting the margin and the reads](../../assets/expert/en/see-shadows.mp4)

## Large scenes

A single map for a whole world would have very few pixels per meter. Games use **several maps**: a very detailed one for what is near, another for farther away, and another for the horizon. They are called **cascades**. The shader chooses the map according to the distance, and the rest is the same as what you wrote.

## When to use it and when not to

| Use a shadow map | Use something else |
| --- | --- |
| Objects and lights that move | Buildings and lights that do not move: calculate the shadow once and store it in a texture |
| The sun, or a flashlight | Many small lights: almost none of them needs a shadow |

## Challenges

1. Make the shadow blurrier the farther it is from the object that casts it. Hint: compare the two distances.
2. Tint the shadow with the color of the jar as if it were made of glass. What else would the map have to store?
3. Update the map only every two frames. When would it be noticed?

## Explain it yourself

Explain why you cannot blur the shadow map and read it only once.
