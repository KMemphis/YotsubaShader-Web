---
title: Relief without more triangles
summary: Use the normal map to give a smooth surface cracks, scales and dents.
order: 8
---

**What you want to achieve:** show the small details without adding triangles to the model.

**What do you need?** Light depends on the normal. If you change the normal of a pixel, its light changes, and the eye sees relief. So you need **a different normal for each pixel**. It is saved in the normal texture.

## The problem: the texture does not know how the model is turned

The texture keeps each normal with three numbers, measured relative to the surface:

- `X`: how much it tilts toward the right of the image.
- `Y`: how much it tilts toward the top of the image.
- `Z`: how much it points straight out.

But "the right of the image" points to a different place on each part of the model. So, **what do I need?** To know, at each pixel, which direction of the world is the right of the image and which one is its up. They are called `t` and `b`.

## How to find those directions

**What do I need to find them?** To see how two values change between one pixel and the next: the point in the world and the UV coordinate.

The GPU has two functions for that. `dFdx(value)` says how much a value changes when you go to the pixel on the right. `dFdy(value)` says how much it changes when you go to the next pixel vertically.

If moving one pixel changes the point in some direction, and at the same time `U` grows, that direction is the right of the image. The two changes give the two exact directions.

`cross(a, b)` appears here too. It receives two arrows and returns another one that forms a right angle with both. It keeps `t` and `b` flat on the surface, without leaving it.

## The code

Add this function at the end of the `Model` class:

```csharp title="Model.cs"
    // The normal of the surface, corrected with the normal map.
    protected vec3 ReadNormal(PixelIn pixel, float strength)
    {
        vec3 map = Three(texture(NormalMap, pixel.Uv)) * 2f - 1f;

        vec3 n = normalize(pixel.Normal);

        // How much the point and the UV coordinate change from one pixel to the next.
        vec3 pointX = dFdx(pixel.Point);
        vec3 pointY = dFdy(pixel.Point);
        vec2 uvX = dFdx(pixel.Uv);
        vec2 uvY = dFdy(pixel.Uv);

        // Those changes give the two directions of the image on the model.
        vec3 sideY = cross(pointY, n);
        vec3 sideX = cross(n, pointX);
        vec3 t = sideY * uvX.X + sideX * uvY.X;
        vec3 b = sideY * uvX.Y + sideX * uvY.Y;
        float size = sqrt(max(max(dot(t, t), dot(b, b)), 1e-20f));

        // The vertical of the screen grows upward in some graphics APIs and downward in others.
        // This sign gives the same relief in all of them.
        float direction = sign(dot(pointX, sideY));

        vec3 tilted = (t * map.X - b * map.Y) * (direction * strength / size);
        return normalize(tilted + n * map.Z);
    }
```

Read it in parts:

1. The texture gives values from `0` to `1`. `* 2f - 1f` takes them to `-1..1`. It is the opposite of the operation you used to see the normals.
2. The changes of the point and of the UV are calculated.
3. `t` and `b` come out. `size` adjusts them so the size of the model does not affect the relief. `direction` is `1` or `-1`, and it makes the relief point to the same side in every graphics API.
4. Everything is added: some of `t`, some of `b` and the rest from the original normal.

`b` is subtracted because in these files the `V` coordinate grows downward, and the texture keeps the up direction.

`strength` only multiplies the tilt. With `0` the relief disappears and with `2` it is exaggerated.

> [!NOTE]
> Many programs save those directions inside the model, with the name of tangents. Calculating them in the shader has an advantage: it works with any model, even if it does not bring them. The ones in this tutorial do not.

## Try it

Create `Relief.cs`:

```csharp title="Relief.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct ReliefSettings
{
    public float Strength;     // ui: 0..3 default 1
}

public class Relief : Model
{
    [uniform, layout(0, 1)]
    protected ReliefSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex.Position, vertex.Normal, vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = ReadNormal(pixel, Settings.Strength);
        vec3 l = ToLightSource();
        vec3 h = normalize(l + ToCamera(pixel.Point));

        float diffuse = max(dot(n, l), 0f);
        float highlight = pow(max(dot(n, h), 0f), 60f) * diffuse;

        vec3 light = ReadColor(pixel.Uv) * (diffuse * 2f + 0.2f) + highlight;
        return new vec4(Color.ToScreen(light), 1f);
    }
}
```

1. Choose `Relief` in the list and set the jar in **Shape**.
2. In **Uniforms**, lower `Strength` to `0`. The surface becomes smooth.
3. Raise `Strength` little by little and turn the jar to see how the light changes.

![Move Strength from 0 to a high value and turn the jar](../../assets/advanced/en/see-relief.mp4)

![The jar without relief, with normal relief and with exaggerated relief](../../assets/advanced/relieve.jpg)

The shape of the jar is the same in the three images. Only the normal changes, and with it the light. Look at the outline of the model: it is still smooth, because no triangle has moved.

## Challenges

1. Make the strength depend on the height, so the relief is stronger at the bottom.
2. Animate the strength with `sin(Data.Time)`. In which effect would that help you?
3. Tilt the normal with a function of yours instead of the texture: add `new vec3(sin(pixel.Local.Y * 40f) * 0.3f, 0f, 0f)` before `normalize`. You have just created relief with mathematics.
