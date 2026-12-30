---
title: Face, eyes and hair
summary: A face shadow that always looks good, eyes with depth that show through the hair and a ring of shine on it.
order: 6
---

**The problem:** the shader of the previous chapter works on the clothes. On the face it does not. The nose, the lips and the cheeks have small reliefs, and each one makes its own patch of shadow. When the light turns, the patches jump from one place to another.

The face is what the player looks at the most. Here you will stop calculating the shadow and you will **decide** what shape it has.

![The same light: on the left with the normals, on the right with the map of the face](../../assets/production/cara.jpg)

## A shadow that you decide

**What do I need?** A face shadow with a nice shape, wherever the light is.

**And for that?** Not to use the normal. Instead, each point of the face stores a number: **at what moment it goes dark** when the light turns.

Think of the light going around the head. With the light in front, the whole face is lit. When it turns to one side, the far cheek goes dark first, then the nose and finally the other cheek. If you store that order, the shader only has to compare two numbers.

### The turn of the light

First you need to know where the light is **for the face**, not for the world. If the character turns around, the face turns with it. `ToModel` makes that change with the inverse matrix.

In the model, `Z` is the front and `X` is the side. Without the height, `turn.Y * 0.5 + 0.5` says whether the light comes from the front:

| The light is | `front` |
| --- | --- |
| In front, 0° | 1 |
| At 45° | 0.85 |
| At the side, 90° | 0.5 |
| At 135° | 0.15 |
| Behind, 180° | 0 |

### The number of each point

The UV coordinate of the face goes from one side to the other, with the nose at 0.5. From it you get `x`: -1 on the side away from the light and 1 on the side of the light. The limit is `0.52 - 0.36 * x`:

| Point | `x` | `limit` | With the light at 45° (0.85) | With the light at 90° (0.5) |
| --- | --- | --- | --- | --- |
| Cheek near the light | 1 | 0.16 | Lit | Lit |
| Nose | 0 | 0.52 | Lit | Dark |
| Far cheek | -1 | 0.88 | Dark | Dark |

A point is lit when `front` is greater than its limit. There are no patches, because the limit changes little by little from one side to the other.

### The two details that make it beautiful

- **The triangle of light** on the dark cheek. Painters and photographers have used it for centuries. Here it is an area where the limit goes down 0.25, so it goes dark later.
- **The shadow of the nose.** It is another small area where the limit goes up, so it goes dark earlier.

In a studio, a person paints this number in a texture. With formulas you get the same without painting, and you can change it with the shader open.

## Eyes with depth

The iris is drawn on an almost flat surface. **What do I need?** It has to look like it is inside the eye.

**And for that?** Ask yourself what changes when something is deeper. If you look from one side, what is deeper **moves** relative to the edge. So it is enough to read the texture in a slightly different place depending on where you look from.

`SinkIris` moves the UV coordinate like this: `view.X / view.Z * Sink`.

| The camera is | `view.X / view.Z` | The iris moves, with `Sink` 0.06 |
| --- | --- | --- |
| In front | 0 | Nothing |
| At 30° | 0.58 | 0.017 |
| At 45° | 1 | 0.03 |

The limit `max(m.Z, 0.4)` stops the division from giving a huge number when you look from the side.

## Eyes that show through the hair

In anime, the eyebrows and the eyes are visible even when the bangs cover them. That way the expression is not lost.

**What do I need?** To draw the eyes after the hair, without the hair covering them. **And for that?** One more pass, with the same model, that:

1. Discards everything that is not an eye. `Color.Z` is 1 in the parts that must show, and 0 in the white of the eye.
2. Does not compare the distance. That is why it is drawn on top of the hair.
3. Is almost transparent: 0.38.
4. Disappears if the face does not look at the camera. Without this, you would see the eyes through the back of the head.

Where the eye was already visible, the pass paints the same color on top, and nothing changes.

## The ring of the hair

The shine of a sphere is a point. The shine of hair is a **ring** around the head. Why?

Hair is made of threads. A thread reflects light to many sides at once, and only its direction matters. The light comes back to the camera when the thread is **perpendicular** to `h`, the direction between the light and the camera.

**How do I know the direction of the thread?** Hair falls down. If you take the direction "down" and remove the part that goes through the surface, you are left with the direction that goes down along the head: `below - n * dot(below, n)`.

`th` measures the angle between the thread and `h`. It is 0 if they are perpendicular. The formula `sqrt(1 - th * th)` gives 1 in that case, and the power leaves only the values that are almost 1:

| `th` | `sqrt(1 - th²)` | To the power of 90 |
| --- | --- | --- |
| 0 | 1 | 1 |
| 0.1 | 0.995 | 0.64 |
| 0.2 | 0.98 | 0.16 |
| 0.3 | 0.954 | 0.01 |

A narrow ring is left. It should not be perfect. The hair texture has strands drawn on it, and adding them before the cut makes the edge of the ring irregular.

```csharp title="Portrait.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct PortraitSettings
{
    public vec4 ShadowTint;   // ui: color default 0.58,0.46,0.8
    public float Limit;       // ui: 0..1 default 0.5
    public float Softness;     // ui: 0.001..0.5 default 0.03
    public float Rim;        // ui: 0..2 default 1
    public float FaceShadow;   // ui: 0..1 default 1
    public float Sink;       // ui: 0..0.2 default 0.06
    public float Ring;       // ui: 0..3 default 1.4
    public float Ears;       // ui: 0..3 default 1.4
    public float Fuzz;       // ui: 0..2 default 0.8
    public float Metal;        // ui: 0..2 default 1
    public int View;          // ui: 0..4 default 0
}

// Each part of the character needs its own rule. These are the ones for the head.
public abstract class Head : Character
{
    [uniform, layout(0, 1)] protected PortraitSettings Settings;

    // A direction of the world, seen from the model.
    protected vec3 ToModel(vec3 d)
    {
        return normalize(Three(Data.InverseWorld * new vec4(d, 0f)));
    }

    // How much light each point of the face receives. It does not use the normals: it uses a map made with the UV coordinate.
    protected float FaceLight(vec2 uv, vec3 light)
    {
        // The turn of the light: 1 if it comes from the front and 0 if it comes from behind.
        vec2 turn = normalize(new vec2(light.X, light.Z) + 0.0001f);
        float front = turn.Y * 0.5f + 0.5f;

        // -1 on the side away from the light and 1 on the side of the light.
        float x = (uv.X - 0.5f) * 3.2f * (turn.X >= 0f ? 1f : -1f);
        float y = uv.Y - 0.61f;

        // The turn that switches off each point. The side away from the light goes dark first.
        float limit = 0.52f - 0.36f * clamp(x, -1f, 1f);

        // A triangle of light on the dark cheek.
        float cheek = 1f - smoothstep(0.02f, 0.05f, abs(x + 0.42f) * 0.22f + abs(y) * 0.42f);
        limit -= cheek * 0.25f;

        // The shadow of the nose: a triangle that starts in the middle and widens downward.
        float down = Saturate((uv.Y - 0.625f) / 0.03f);
        float nose = step(-0.13f * down, x) * step(x, 0f) * step(uv.Y, 0.655f) * step(0.625f, uv.Y);
        limit += nose * 0.2f;
        return smoothstep(limit - 0.015f, limit + 0.015f, front);
    }

    // The iris is deep inside the eye: it is read in another place depending on where you look from.
    protected vec2 SinkIris(vec2 uv, vec3 view)
    {
        vec3 m = ToModel(view);
        return uv + new vec2(-m.X, m.Y) / max(m.Z, 0.4f) * Settings.Sink * new vec2(0.5f, 1f);
    }

    // The shine of the hair is a ring: it appears where the strand is perpendicular to the direction between the light and the camera.
    protected float HairRing(vec3 n, vec3 l, vec3 v, vec2 uv)
    {
        vec3 below = new vec3(0f, -1f, 0f);
        vec3 strand = normalize(below - n * dot(below, n) + 0.0001f);
        vec3 h = normalize(l + v);
        float th = dot(normalize(strand + n * 0.18f), h);
        float width = pow(sqrt(max(1f - th * th, 0f)), 90f);
        float drawing = texture(MetalMap, uv).X;
        return smoothstep(0.25f, 0.5f, width * (0.45f + drawing));
    }

    protected vec3 PaintHead(CharacterPixelIn pixel, vec3 color, vec3 n, vec3 v, vec3 l, float light)
    {
        float face = Is(pixel.Part.X, 2f) * (1f - step(0.01f, pixel.Part.Z)) * Settings.FaceShadow;
        float hair = Is(pixel.Part.X, 3f);
        float eye = Is(pixel.Part.X, 4f);

        light = mix(light, FaceLight(pixel.Uv, ToModel(l)), face);
        light = mix(light, 1f, eye * 0.7f);

        vec3 shadow = mix(Three(Settings.ShadowTint), new vec3(0.92f, 0.6f, 0.68f), max(face, Is(pixel.Part.X, 1f)));
        vec3 total = mix(color * shadow, color, light) * Three(Data.LightColor);
        total += (color * 0.8f + 0.2f) * HairRing(n, l, v, pixel.Uv) * hair * mix(0.25f, 1f, light) * Settings.Ring * 0.6f;
        return total;
    }
}

public class Portrait : Head
{
    [ShaderStage(Stage.Vertex)]
    public CharacterPixel Vertex(CharacterVertex vertex)
    {
        return PlaceCharacter(vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CharacterPixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = ToCamera(pixel.Point);
        vec3 l = ToLightSource();
        vec2 uv = mix(pixel.Uv, SinkIris(pixel.Uv, v), Is(pixel.Part.X, 4f));
        vec3 color = ReadColor(uv);

        float half = dot(n, l) * 0.5f + 0.5f;
        float light = smoothstep(Settings.Limit - Settings.Softness, Settings.Limit + Settings.Softness, half);
        vec3 total = PaintHead(pixel, color, n, v, l, light);

        if (Settings.View == 1) { total = new vec3(FaceLight(pixel.Uv, ToModel(l))) * Is(pixel.Part.X, 2f) + 0.02f; }
        if (Settings.View == 2) { total = new vec3(HairRing(n, l, v, pixel.Uv)) * Is(pixel.Part.X, 3f) + 0.02f; }
        if (Settings.View == 3) { total = new vec3(pixel.Part.X, pixel.Part.Y, pixel.Part.Z); }
        return new vec4(total, 1f);
    }
}

// The eyes and the eyebrows again, over the hair and almost transparent.
public class EyesOverHair : Head
{
    [ShaderStage(Stage.Vertex)]
    public CharacterPixel Vertex(CharacterVertex vertex)
    {
        return PlaceCharacter(vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CharacterPixelIn pixel)
    {
        // Not the white of the eye: it would cover the iris that is already drawn.
        if (Is(pixel.Part.X, 4f) * pixel.Part.Z < 0.5f) { discard(); }
        vec3 v = ToCamera(pixel.Point);

        // Only if the face looks at the camera.
        float front = smoothstep(0.35f, 0.7f, ToModel(v).Z);
        vec3 color = ReadColor(SinkIris(pixel.Uv, v));
        return new vec4(color * Three(Data.LightColor), 0.38f * front);
    }
}
```

`Head` contains the rules and `Portrait` draws them. It is separate for the same reason as before: the next chapter inherits from `Head` and adds skin and cloth.

## See it

1. Choose `Portrait` with `elf.glb`. Drag the picture with the right button to raise the camera to the face, and bring it closer with the wheel.
2. Add `Outline` as in the previous chapter.
3. Add `EyesOverHair`, also with `elf.glb` in `Model`. In `Drawing`, set `Draws on` to **The previous image**, `Blending` to **Transparency** and untick `Depth test`.
4. Add `FinalImage` with `Curve` at 0.
5. In `Portrait`, change `LightDirection` by hand to turn the light. Compare `FaceShadow` at 0 and at 1.
6. Look at the character from one side and move `Sink`.
7. Set `View` to 2 and turn the camera: the ring stays at the same height.

![The face shadow when the light turns, the eye and the ring of the hair](../../assets/production/en/see-face.mp4)

![The light goes around: the order in which the face goes dark](../../assets/production/giro.jpg)

## When to use it and when not

| Technique | Use it | Do not use it |
| --- | --- | --- |
| Map of the face | Characters seen up close | On characters that are small on the screen: nobody sees the difference |
| Sunken iris | Eyes drawn on a flat surface | If the model already has the iris inside |
| Eyes over the hair | Anime style | In a realistic style it looks like a mistake |

## Challenges

1. The light from above and the light from below give the same shadow on the face. How would you use the height of the light?
2. Add a second ring in the hair, wider and with the color of the hair.
3. Make the shine of the eye tremble a little with `Time`, for a sad scene.

## Explain it yourself

Explain why comparing two numbers gives a cleaner shadow than using the normal of the face.
