---
title: "TAA: smooth edges with the previous frames"
summary: Remove the steps of the edges by joining many frames, without leaving ghosts behind what moves.
order: 17
---

**The problem:** look closely at the horn of the dragon. The edge is a staircase. When the camera turns, the steps move and the thin lines flicker.

![The edge with steps and the same smooth edge](../../assets/production/bordes.jpg)

**Where do the steps come from?** Each pixel asks a single question, at its center: is there dragon here or is there sky? The answer is yes or no. But at the edge, the dragon can fill 60 % of the pixel. The right color is 60 % dragon and 40 % sky.

**What do I need?** To ask in many places of the same pixel. **And for that?** There are two ways:

| How | What is drawn | Problem |
| --- | --- | --- |
| Many questions in one frame | The scene 16 times | It costs 16 times more |
| One question in each frame | The scene once | You have to remember the answers |

**TAA** is the second way. It means smoothing the edges with the help of time.

## Move the camera less than a pixel

If the camera does not move, the pixel always asks in the same place and the answer is always the same. **How do you get a different question?** Move the whole image a part of a pixel in each frame.

That movement is called **jitter**. These are the first ones, measured in pixels from the center:

| Frame | Across | Up |
| --- | --- | --- |
| 1 | 0 | -0.17 |
| 2 | -0.25 | 0.17 |
| 3 | 0.25 | -0.39 |
| 4 | -0.38 | -0.06 |

They are chosen numbers: each one falls in a gap that the previous ones left free. With random numbers, several would fall together. After 16 frames, the list starts again.

The Shader Viewer does this work for you. When a shader has a value called `Jitter`, it moves the camera of all the passes and tells you how much it has moved it. In your engine you will do it yourself, in chapter 23.

## Remember

**Where do you store the previous answers?** In the image that this same pass drew in the previous frame. It is the texture `Previous`.

Each frame mixes a little of the new with what was already there:

```csharp
vec3 joined = mix(now, old, Settings.Memory);
```

With `Memory` at 0.92, the new one weighs 8 %. An old frame weighs less and less:

| After | How much everything before weighs |
| --- | --- |
| 10 frames | 43 % |
| 30 frames | 8 % |
| 60 frames | Less than 1 % |

In half a second, the image has forgotten almost everything old. The result is similar to the average of about 24 questions.

![Without memory, with memory 0.5 and with memory 0.92](../../assets/production/memoria.jpg)

## Find the same point

If the camera turns, what was in this pixel before is now in another one. **What do I need?** To read the previous image in the place where this point was. **And for that?** The same thing that you calculated for the trail:

- **What moves by itself:** its velocity is stored in the image `Velocities`.
- **What is still:** the distance gives you the point, and `PreviousViewProjection` tells where it was seen.

There is a detail with the jitter. The current camera shakes, and the previous matrix does not. If you compare the two, the result shifts a little in each frame and the image becomes blurry. That is why the shader takes `Jitter` into account.

### The edge moves with what is in front

At the edge, a pixel can be sky now and dragon in the next frame. **Which movement belongs to it?** The one of the dragon, because it is what moves the edge. That is why the shader looks at nine pixels and uses the one that is closest to the camera.

### Read between four pixels

The previous place almost never falls at the center of a pixel. A normal read mixes the four neighbors and loses a little detail. Once, you do not notice it. But here you read the previous image, which already came from another read, and that one from another: after 30 frames, everything is blurry.

`ReadPrevious` uses a curve that looks at 16 pixels and gives a negative weight to the farthest ones. This way it recovers the detail. The 16 reads are reduced to 9, because the graphics card mixes the pixels of the center by itself.

## The ghosts

A light passes in front of the wall and leaves. The wall appears again, but the previous image still has the light in that place. With 92 % of memory, the light takes half a second to disappear:

![Without a limit, copies of the lights appear; with a limit they disappear](../../assets/production/fantasmas.jpg)

**How do you know that an old color is no longer useful?** Compare it with what is around it now. In the nine neighbor pixels there is only gray stone. A violet color cannot come from there: it is old.

**What do you do with it?** You bring it closer to the possible colors. The shader calculates two numbers with the nine neighbors:

1. **The average:** the normal color of the area.
2. **The variation:** how far they are from the average. On a smooth wall it is small; at an edge it is large.

The old color has to be between the average minus the variation and the average plus the variation:

| Area | Average | Variation | Old color | Result |
| --- | --- | --- | --- | --- |
| Smooth wall | 0.20 | 0.02 | 0.90 | 0.22 |
| Smooth wall | 0.20 | 0.02 | 0.21 | 0.21 |
| Edge | 0.50 | 0.40 | 0.70 | 0.70 |

In the first row, the ghost disappears. In the third one, the edge keeps its smoothing. `Margin` decides how much variation you allow: with a large number the ghosts come back and with a small one the flicker comes back.

## The strong lights

A light has brightness 9 and the stone has 0.2. A pixel that is half in one and half in the other should look halfway. Do the calculation in two ways:

| Calculation | Average | On the screen |
| --- | --- | --- |
| With the real numbers | 4.6 | White: the step is still there |
| Compressed between 0 and 1 | 0.53, which becomes 1.1 again | Halfway |

`Squeeze` divides the color by `1 + the largest of its three numbers`: 9 becomes 0.9 and 0.2 becomes 0.17. After the mix, `Release` does the opposite calculation.

Create `SmoothEdges.cs`:

```csharp title="SmoothEdges.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct EdgeSettings
{
    public mat4 InverseViewProjection;
    public mat4 PreviousViewProjection;
    public vec4 CameraPosition;
    public vec2 Jitter;        // how much the camera has moved in this frame: less than a pixel
    public float Memory;      // ui: 0..0.98 default 0.92
    public float Margin;       // ui: 0.5..4 default 1.25
    public int Clamp;        // ui: 0..1 default 1
}

// Joins this frame with the previous ones. Each one looks at a different place inside the pixel.
public class SmoothEdges : CanvasWithDepth
{
    [uniform, layout(0, 1)] protected EdgeSettings Settings;
    [layout(0, 2)] protected sampler2D Image;
    [layout(0, 3)] protected sampler2D Velocities;
    [layout(0, 5)] protected sampler2D Previous;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    // A light of 9 would weigh much more than the stone. This way they all stay between 0 and 1, and then it is undone.
    private static vec3 Squeeze(vec3 color)
    {
        return color / (1f + max(color.X, max(color.Y, color.Z)));
    }

    private static vec3 Release(vec3 color)
    {
        return color / max(1f - max(color.X, max(color.Y, color.Z)), 0.0001f);
    }

    // Where the thing that you see here was in the previous image.
    private vec2 Before(vec2 uv, float reach)
    {
        // The previous camera does not shake and the current one does: the shake is removed to compare the same thing.
        vec2 shake = Settings.Jitter;
        vec4 own = textureLod(Velocities, ToCenter(uv), 0f);
        if (own.W > 0.5f)
        {
            vec2 v = new vec2(own.X, own.Y) - shake;
            return uv - InTheImage(new vec4(v.X, v.Y, 0f, 1f)) + InTheImage(new vec4(0f, 0f, 0f, 1f));
        }
        vec3 point = PointAt(uv, reach, Settings.InverseViewProjection, Three(Settings.CameraPosition));
        vec4 where = Settings.PreviousViewProjection * new vec4(point, 1f);
        vec2 place = new vec2(where.X, where.Y) / where.W + shake;
        return InTheImage(new vec4(place.X, place.Y, 0f, 1f));
    }

    // Chooses one of three numbers.
    private static float OfThree(int which, float a, float b, float c)
    {
        return which == 0 ? a : which == 1 ? b : c;
    }

    // Reads the previous image between four pixels without making it blurry: nine reads with a curve.
    private vec3 ReadPrevious(vec2 uv)
    {
        vec2 place = uv * Data.Resolution;
        vec2 center = floor(place - 0.5f) + 0.5f;
        vec2 f = place - center;
        vec2 w0 = f * (f * (1f - f * 0.5f) - 0.5f);
        vec2 w1 = f * f * (f * 1.5f - 2.5f) + 1f;
        vec2 w2 = f * (f * (2f - f * 1.5f) + 0.5f);
        vec2 w3 = f * f * (f * 0.5f - 0.5f);
        vec2 w12 = w1 + w2;
        vec2 p0 = (center - 1f) / Data.Resolution;
        vec2 p1 = (center + w2 / w12) / Data.Resolution;
        vec2 p3 = (center + 2f) / Data.Resolution;

        vec3 sum = new vec3(0f);
        for (int i = 0; i < 9; i++)
        {
            vec2 where = new vec2(OfThree(i % 3, p0.X, p1.X, p3.X), OfThree(i / 3, p0.Y, p1.Y, p3.Y));
            float weight = OfThree(i % 3, w0.X, w12.X, w3.X) * OfThree(i / 3, w0.Y, w12.Y, w3.Y);
            sum += Three(textureLod(Previous, where, 0f)) * weight;
        }
        return max(sum, new vec3(0f));
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec4 scene = textureLod(Image, ToCenter(pixel.Uv), 0f);
        vec3 now = Squeeze(Three(scene));

        // The nine pixels around: their average, how much they vary and which one is closest to the camera.
        vec3 average = new vec3(0f);
        vec3 squares = new vec3(0f);
        vec2 nearest = pixel.Uv;
        float reach = scene.W;
        for (int i = 0; i < 9; i++)
        {
            vec2 q = new vec2((float)(i % 3), (float)(i / 3)) - 1f;
            vec2 uv = ToCenter(pixel.Uv + q / Data.Resolution);
            vec4 data = textureLod(Image, uv, 0f);
            vec3 color = Squeeze(Three(data));
            average += color / 9f;
            squares += color * color / 9f;
            if (data.W < reach) { reach = data.W; nearest = uv; }
        }

        // The edge moves with what is in front: its movement is used.
        vec2 before = pixel.Uv + Before(nearest, reach) - nearest;
        bool outside = before.X < 0f || before.X > 1f || before.Y < 0f || before.Y > 1f;
        if (outside) { return new vec4(Three(scene), scene.W); }

        vec3 old = Squeeze(ReadPrevious(before));
        vec3 spread = sqrt(max(squares - average * average, new vec3(0f))) * Settings.Margin;
        vec3 limited = clamp(old, average - spread, average + spread);
        if (Settings.Clamp == 1) { old = limited; }

        vec3 joined = mix(now, old, Settings.Memory);
        joined = Release(joined);
        return new vec4(joined, scene.W);
    }
}
```

## The order

This pass goes after `PlaceReflection` and before the trail. There are two reasons:

- The trail, the focus and the glow spread the colors. If the edges have steps, they spread them too.
- The reflection and the contact shadows use few reads and leave a little noise. When you join frames, that noise is also reduced.

## See it

1. Open the scene of the previous chapter. Press `Magnifier` and move the pointer along the edge of the dragon. You will see the steps.
2. Add `SmoothEdges` and move it with the `Run earlier` arrow until it is after `PlaceReflection`.
3. In `Textures`, choose `Orbs, output 4` in `Velocities`. In `Previous`, choose `SmoothEdges (previous frame)`: it is the image that it drew itself before.
4. In `Trail`, choose `SmoothEdges` in `Image`.
5. Use the magnifier again. The edge is smooth.
6. In `SmoothEdges`, lower `Memory` to 0. Now you see the jitter: the image moves a little in each frame. Raise it to 0.92.
7. Set `Clamp` to 0 and turn the camera. Ghosts appear. Set it back to 1.
8. Raise `Margin` to 4, turn the camera and go back to 1.25.

![The magnifier shows the steps, the pass removes them and the limit erases the ghosts](../../assets/production/en/see-taa.mp4)

## How much it costs

On the machine where this tutorial was made, with a window of 1376 × 768, `SmoothEdges` takes **0.14** ms. Drawing the scene 16 times would cost dozens of times more.

It also uses memory: it keeps a whole image from one frame to the next.

## When to use it and when not

| Technique | Use it | Do not use it |
| --- | --- | --- |
| TAA | Scenes with a lot of detail, reflections and shadows with noise | Pixel art: the hard edges are part of the style |
| MSAA: several questions per pixel in the same frame | Virtual reality, scenes with few passes | When you already store many images: each one takes 4 times more |
| Draw at double the size | Pictures and videos | A game on a modest machine |

When the camera jumps to another place, the previous image is not useful. In that frame, set `Memory` to 0 and go back to 0.92 in the next one.

Everything that moves has to write its velocity. If a character does not write it, the shader reads the wrong place and the limit has to correct it: the character looks a little blurry when it walks.

## Challenges

1. Lower `Memory` when the velocity is high. What moves fast needs smooth edges less.
2. Change the noise of `Occlusion` in each frame. With the memory, 12 reads will give the result of many more.
3. Draw the scene in `Half` and use the jitter to recover the detail.

## Explain it

Explain why a light that has left disappears from the wall, but the edge of the dragon stays smooth.
