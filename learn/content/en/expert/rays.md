---
title: 3D shapes with rays
summary: Send a ray for each pixel and move forward without hitting anything. You get shape, light, soft shadows and dark corners, with no model.
order: 6
---

**The problem:** the distance function from the previous chapter also works in 3D: `length(p) - radius` is a sphere. But on the screen there are no 3D points, only pixels. How do you know which part of the sphere each pixel sees?

## The idea

**What do I need?** The point of the scene that is seen in this pixel.

**And for that?** Leave the camera, move in the direction of that pixel, and stop when you touch something.

**How far do I move at each step?** If you move a little, it takes a long time. If you move too much, you go through the surface. And here the distance gives the perfect answer: if the nearest thing is at `2`, you can move `2` in **any** direction without hitting it.

So:

1. Measure the distance to the nearest thing.
2. Move exactly that much.
3. Repeat until the distance is almost zero.

This is called **ray marching**. An example with a sphere of radius 1, placed 5 units away and seen from the front:

| Step | Traveled | Distance left | Moves |
| --- | --- | --- | --- |
| 1 | 0 | 4 | 4 |
| 2 | 4 | 0 | Stops: it touched |

From the front, two steps are enough. The rays that pass **very close** to the sphere need many more, because near the surface the distance is small and each step moves only a little. Remember this for the performance chapter.

## The normal

The distance grows when you move away from the surface. The direction in which it grows **the most** is the one that goes straight out: the normal.

To find it, you measure the distance at points very close around and compare them. Four points are enough.

## The shadow

To know whether light reaches a point, send another ray from that point to the light. If it touches something, there is shadow.

And the distance gives you something more. If the ray **passes near** an object without touching it, you know by how much it missed. A small distance compared with what the ray traveled, `d / t`, means that the point is at the edge of the shadow. That makes the edge soft, without any extra reads.

## The corners

Less light reaches a corner, because there are walls nearby. Move `0.3` in the direction of the normal and measure the distance:

| What it measures at 0.3 from the surface | Meaning |
| --- | --- |
| 0.3 | There is nothing around: open area |
| 0.1 | There is another surface nearby: corner |

## The shader

Create `Statue.cs`:

```csharp title="Statue.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct StatueSettings
{
    public float Blend;     // ui: 0.01..0.8 default 0.35
    public float Spin;      // ui: 0..3 default 1
    public int View;       // ui: 0..3 default 0
}

// Three spheres and a ring joined smoothly, above a floor. View 1: distance. View 2: normals. View 3: shadow and corners.
public class Statue : Canvas
{
    [uniform, layout(0, 1)]
    protected StatueSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    private float World(vec3 p)
    {
        float a = Data.Time * 0.5f * Settings.Spin;
        float body = length(p) - 0.55f;
        for (int i = 0; i < 3; i++)
        {
            float g = a + i * 2.0944f;
            vec3 center = new vec3(cos(g) * 0.75f, 0.35f * sin(g * 1.7f), sin(g) * 0.75f);
            body = Shapes.SmoothUnion(body, length(p - center) - 0.26f, Settings.Blend);
        }

        // A ring: first the distance to the circle, then to its thickness.
        vec2 q = new vec2(length(new vec2(p.X, p.Z)) - 1.35f, p.Y);
        float ring = Shapes.Box(q, new vec2(0.05f, 0.12f), 0.02f);
        float floorPoint = p.Y + 0.95f;
        return min(min(body, ring), floorPoint);
    }

    // Moves along the ray until it touches something. Returns the distance traveled, or "far" if it touched nothing.
    private float March(vec3 origin, vec3 ray, int steps, float far)
    {
        float t = 0f;
        for (int i = 0; i < steps; i++)
        {
            float d = World(origin + ray * t);
            if (d < 0.0005f + 0.001f * t) { return t; }
            t += d;
            if (t > far) { return far; }
        }
        return t;
    }

    // Where the distance grows: that is the direction that leaves the surface.
    private vec3 Normal(vec3 p)
    {
        vec2 e = new vec2(0.002f, -0.002f);
        vec3 a = new vec3(e.X, e.Y, e.Y);
        vec3 b = new vec3(e.Y, e.Y, e.X);
        vec3 c = new vec3(e.Y, e.X, e.Y);
        vec3 d = new vec3(e.X, e.X, e.X);
        return normalize(a * World(p + a) + b * World(p + b) + c * World(p + c) + d * World(p + d));
    }

    // How much light arrives: 1 if the way is clear, 0 if something blocks it, and a value in between if it passes near something.
    private float SoftShadow(vec3 p, vec3 light, float hardness)
    {
        float s = 1f;
        float t = 0.04f;
        for (int i = 0; i < 32; i++)
        {
            float d = World(p + light * t);
            s = min(s, hardness * d / t);
            t += clamp(d, 0.03f, 0.6f);
            if (s < 0.01f || t > 9f) { break; }
        }
        return clamp(s, 0f, 1f);
    }

    // How much free space there is in front of the surface. In a corner there is little.
    private float Openness(vec3 p, vec3 n)
    {
        return clamp(0.3f + 0.7f * World(p + n * 0.3f) / 0.3f, 0f, 1f);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 q = Center(pixel.Uv);
        vec3 origin = new vec3(0f, 1.3f, -4f);
        vec3 ray = normalize(new vec3(q.X * 0.55f, q.Y * 0.55f - 0.32f, 1f));

        float t = March(origin, ray, 90, 20f);
        vec3 background = mix(new vec3(0.02f, 0.02f, 0.05f), new vec3(0.05f, 0.04f, 0.1f), clamp(ray.Y + 0.5f, 0f, 1f));
        if (t >= 20f) { return new vec4(Color.ToScreen(background), 1f); }

        vec3 p = origin + ray * t;
        vec3 n = Normal(p);
        vec3 light = normalize(new vec3(-0.6f, 0.8f, -0.5f));
        float diffuse = max(dot(n, light), 0f);
        float shadow = SoftShadow(p + n * 0.01f, light, 12f);
        float openness = Openness(p, n);
        if (Settings.View == 1) { return new vec4(new vec3(t / 8f), 1f); }
        if (Settings.View == 2) { return new vec4(n * 0.5f + 0.5f, 1f); }
        if (Settings.View == 3) { return new vec4(new vec3(shadow, openness, 0.2f), 1f); }

        bool onFloor = p.Y < -0.9f;
        vec3 material = onFloor ? new vec3(0.1f, 0.1f, 0.16f) : new vec3(0.8f, 0.13f, 0.05f);
        float edge = pow(1f - max(dot(n, -ray), 0f), 4f);
        float highlight = pow(max(dot(reflect(ray, n), light), 0f), onFloor ? 20f : 90f);
        vec3 color = material * (new vec3(2.2f, 1.8f, 1.4f) * (diffuse * shadow) + new vec3(0.18f, 0.22f, 0.45f) * openness);
        color += (highlight * shadow * 1.2f + edge * 0.35f * openness) * new vec3(0.7f, 0.8f, 1f);
        color = mix(background, color, exp(-max(t - 4f, 0f) * 0.28f));
        return new vec4(Color.ToScreen(color), 1f);
    }
}
```

The most important thing is that `March`, `Normal`, `SoftShadow` and `Openness` always call the same function, `World`. Change `World` and you have another scene, with its light and its shadows already solved.

> **Why are those functions not in a base class?** Because the base would have to call the `World` of each shader, and in C# that is a `virtual` method. A GPU cannot choose which method to call while it runs: it needs to know when you compile. That is why the compiler gives the error `YS0405`, and each shader carries its own copy.

![The finished statue, its normals, and the shadow with the corners](../../assets/expert/estatua.jpg)

## See it

1. Choose `Statue` and press the play button.
2. Move `Blend`. The spheres melt together and the shadow changes with them.
3. Change `View`: `1` shows the distance traveled, `2` the normals, and `3` the shadow in red and the corners in green.

![Changing Blend and View on the statue](../../assets/expert/en/see-rays.mp4)

## When to use it and when not to

| Use it | Do not use it |
| --- | --- |
| Shapes that melt together, are cut or change | A character: a model is faster and more detailed |
| Backgrounds and scenes made with formulas | Scenes with hundreds of different objects: each step measures them all |
| Clouds, smoke and fog, with a variation you will see in chapter 23 | Devices with a very weak GPU |

Many engines mix both: they draw normal models, and use distances stored in a 3D texture for soft shadows and corners.

## Challenges

1. Add a cube. Hint: it is the box from the previous chapter with three numbers.
2. Remove a sphere from the body to make a hole.
3. Make the floor reflect: when the ray touches the floor, send another one with `reflect`.

## Explain it yourself

Explain why you can move the full distance without fear of going through anything. Make a drawing with a circle around each point.
