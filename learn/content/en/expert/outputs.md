---
title: Several outputs and outlines
summary: One draw can leave several images at once. With the normals and the distance, you draw comic lines over the whole scene.
order: 10
---

**The problem:** you want black lines around the objects and along their folds, as in a comic. A pixel knows its own normal, but not that of its neighbor. Without comparing them it cannot know whether it is on an edge.

## The idea

**What do I need?** To compare the normal and the distance of this pixel with those of its neighbors.

**And for that?** Those values must already be calculated, in a texture.

**And for that?** A first pass that stores them. But I also need the color. Do I have to draw the scene twice?

No. ⟦Fragment⟧ can return **several values at once**, and each one goes to a different image. You write a struct where each field says which output it goes to:

```csharp
public struct OutputGeometry
{
    [location(0)] public vec4 Color;
    [location(1)] public vec4 NormalAndDepth;
}
```

The model is drawn once and two images remain. This is called **MRT**, *multiple render targets*.

## The numbers of the edge

You read four diagonal neighbors and subtract them in pairs. If the surface is smooth, the subtractions give almost zero:

| Place | Difference of normals | Difference of distance | Line? |
| --- | --- | --- | --- |
| Smooth surface | 0 | 0 | No |
| Fold or sharp edge | Large | Small | Yes, because of the normal |
| An arm in front of the body | May be 0 | Large | Yes, because of the distance |

You need **both** tests. The normal does not see the arm if it points the same way as the body. The distance does not see a sharp edge, because the distance does not jump there.

The difference of distance is divided by the distance itself. That way a gap of 10 centimeters matters up close, and from far away it does not fill everything with lines.

## The shader

Create `Geometry.cs`. It contains both passes:

```csharp title="Geometry.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct OutputGeometry
{
    [location(0)] public vec4 Color;
    [location(1)] public vec4 NormalAndDepth;   // xyz: normal, w: distance to the camera
}

// A single draw that leaves two images: the color and the data of the surface.
public class Geometry : Scene
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex.Position, vertex.Normal, vertex);
    }

    [ShaderStage(Stage.Fragment)]
    public OutputGeometry Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        float light = max(dot(n, ToLightSource()), 0f);
        float tier = smoothstep(0.28f, 0.32f, light) * 0.5f + smoothstep(0.7f, 0.74f, light) * 0.3f + 0.2f;
        vec3 tone = mix(new vec3(0.25f, 0.2f, 0.65f), new vec3(1f, 0.75f, 0.55f), tier);

        OutputGeometry output;
        output.Color = new vec4(tone, 1f);
        output.NormalAndDepth = new vec4(n, distance(pixel.Point, Three(Data.CameraPosition)));
        return output;
    }
}

public struct OutlineSettings
{
    public float Thickness;    // ui: 0.5..4 default 1.5
    public float Normals;  // ui: 0..2 default 0.8
    public float Depth;     // ui: 0..20 default 8
    public int View;       // ui: 0..2 default 0
}

public class Outline : Canvas
{
    [uniform, layout(0, 1)] protected OutlineSettings Settings;
    [layout(0, 2)] protected sampler2D SceneColor;
    [layout(0, 3)] protected sampler2D SceneData;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    // Where there is no model the distance is 0: it is replaced with a very far one.
    private static float Far(float distance)
    {
        return distance < 0.001f ? 20f : distance;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 t = Settings.Thickness / Data.Resolution;
        // Four diagonal neighbors: two crossed differences.
        vec4 a = textureLod(SceneData, pixel.Uv + t, 0f);
        vec4 b = textureLod(SceneData, pixel.Uv - t, 0f);
        vec4 c = textureLod(SceneData, pixel.Uv + new vec2(t.X, -t.Y), 0f);
        vec4 d = textureLod(SceneData, pixel.Uv + new vec2(-t.X, t.Y), 0f);

        vec3 n1 = new vec3(a.X - b.X, a.Y - b.Y, a.Z - b.Z);
        vec3 n2 = new vec3(c.X - d.X, c.Y - d.Y, c.Z - d.Z);
        float normals = sqrt(dot(n1, n1) + dot(n2, n2));
        float near = min(min(Far(a.W), Far(b.W)), min(Far(c.W), Far(d.W)));
        float background = (abs(Far(a.W) - Far(b.W)) + abs(Far(c.W) - Far(d.W))) / near;

        float line = clamp(max(smoothstep(0.4f, 1.4f, normals * Settings.Normals), smoothstep(0.2f, 0.9f, background * Settings.Depth)), 0f, 1f);
        vec4 e = textureLod(SceneColor, pixel.Uv, 0f);
        vec3 color = new vec3(e.X, e.Y, e.Z);
        if (Settings.View == 1) { vec4 m = textureLod(SceneData, pixel.Uv, 0f); return new vec4(m.X * 0.5f + 0.5f, m.Y * 0.5f + 0.5f, m.Z * 0.5f + 0.5f, 1f); }
        if (Settings.View == 2) { return new vec4(new vec3(line), 1f); }
        return new vec4(mix(color, new vec3(0.04f, 0.02f, 0.1f), line), 1f);
    }
}
```

`Geometry` stores the distance in the fourth number of the second output. A texture has four numbers per pixel, so a normal and a distance both fit. Using all four saves a whole image.

![The stored data, the lines and the result](../../assets/expert/contornos.jpg)

## See it

1. Choose `Geometry` with the dragon.
2. Press **+** and add `Outline`. In **Textures**, choose `1. Geometry` for `SceneColor`, and `1. Geometry, output 2` for `SceneData`. The Shader Viewer counts the outputs from 1: the second one is the one that has the number `1` in the code.
3. Change `View`: `1` shows the stored normals and `2` only the lines.
4. Move `Thickness`, `Normals` and `Depth`.

![Adding the second pass, connecting the two outputs and changing the view](../../assets/expert/en/see-outputs.mp4)

## What this idea makes possible

When the normal, the distance and the color of the whole scene are stored, any effect can use them:

- **Many lights.** You store the data of each pixel and calculate the light afterwards, once per pixel. It is the *deferred rendering* that many engines use.
- **Dark corners in the whole scene** (*SSAO*): comparing the distance of each pixel with the ones around it.
- **Reflections on the floor** (*SSR*): sending a ray inside the image itself.
- **Fog and focus** that depend on the distance.

## When to use it and when not to

| Use it | Do not use it |
| --- | --- |
| Several effects need the same data | A single effect that can already calculate its own |
| Outlines in the whole scene | The outline of a single object: it is cheaper to draw it twice, the second time a little larger |

Each extra image is written and stored. On a phone, four outputs can cost more than the shader.

## Challenges

1. Paint the lines with a darker version of the object's color, instead of black.
2. Also store an object number, and draw lines only between different objects.
3. Make the lines thinner with the distance.

## Explain it yourself

Explain why the outline needs two passes, using the second idea from chapter 2.
