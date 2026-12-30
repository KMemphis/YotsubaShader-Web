---
title: Anime style
summary: Two tones with a clear limit, shadows with color, a line of light on the silhouette and an outline with the same width everywhere on the screen.
order: 5
---

**The problem:** the materials of the previous chapters imitate reality. An anime character does not look for that. Its shadow has a clear edge, its color stays alive in the shadow and a dark line separates it from the background.

If you give it the realistic material, the face fills with grays and the drawing loses its strength. It needs **another way of turning light into color**.

## The character

Download [elf.glb](/assets/production/elf.glb). It is a model by VRoid Project with a CC0 license: you can use it, change it and publish it. For this tutorial it has two new animations and two more values in each vertex.

**Why two more values?** The whole character is drawn with a single shader. That shader has to know whether a pixel is skin, hair or clothes, because each part follows a different rule. The model says it in the **color of the vertex**:

| Number | What it stores | Values |
| --- | --- | --- |
| `Color.X` | Which part it is | 0 clothes, 0.25 skin, 0.5 face, 0.75 hair, 1 eyes |
| `Color.Y` | Width of the outline | 0 no outline, 1 full width |
| `Color.Z` | Thin area, where light gets through. In the eyes, which parts show through the hair | 0 to 1 |
| `Color.W` | How much the wind moves it | 0 to 1 |

Nobody sees that color. They are four numbers that travel with the model. Many anime games store their data like this, because it does not cost any texture.

`Character.cs` reads that data. Chapters 5 to 8 use it:

```csharp title="Character.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// The character brings two more values in each vertex.
public struct CharacterVertex
{
    [location(0)] public vec3 Position;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Color;     // X: which part it is. Y: outline width. Z: thin area, or part of the eye that shows over the hair. W: how much it moves
    [location(4)] public vec4 Tangent;   // the smooth normal, for the outline
}

public struct CharacterPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Part;
}

public struct CharacterPixelIn
{
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Part;
}

// What all the shaders of the character share.
public abstract class Character : Scene
{
    [layout(0, 2)] protected sampler2D BaseColor;
    [layout(0, 3)] protected sampler2D MetalMap;

    protected CharacterPixel PlaceCharacter(CharacterVertex v)
    {
        vec4 world = Data.World * new vec4(v.Position, 1f);

        CharacterPixel o;
        o.Screen = Data.ViewProjection * world;
        o.Point = Three(world);
        o.Normal = Three(Data.World * new vec4(v.Normal, 0f));
        o.Uv = v.Uv;
        o.Part = v.Color;
        return o;
    }

    // The color of the texture, as light. The holes of the texture are not drawn.
    protected vec3 ReadColor(vec2 uv)
    {
        vec4 c = texture(BaseColor, uv);
        if (c.W < 0.5f) { discard(); }
        return Color.ToLight(Three(c));
    }

    // 1 if the pixel belongs to that part: 0 clothes, 1 skin, 2 face, 3 hair, 4 eyes.
    protected static float Is(float part, float which)
    {
        return step(abs(part * 4f - which), 0.5f);
    }
}
```

`Is` answers a question: does this pixel belong to that part? It returns 1 if the answer is yes and 0 if it is no. Then you multiply an effect by that number, and the effect only appears in its place.

## From a soft light to two tones

**What do I need?** A pixel that is in the light or in the shadow, with nothing in between.

**And for that?** A number that says how much light it receives, and a cut that splits it in two.

You already know the number: `dot(n, l)`. It is 1 if the surface faces the light, 0 if it is sideways and -1 if it faces away. With `* 0.5 + 0.5` it goes from 0 to 1, and so you can place the cut anywhere, also in the area that faces away.

The cut is ⟦smoothstep⟧ with two values that are very close. With `Limit` 0.5 and `Softness` 0.03:

| Angle with the light | `dot(n, l)` | `half` | `light` |
| --- | --- | --- | --- |
| 0° | 1 | 1 | 1 |
| 60° | 0.5 | 0.75 | 1 |
| 88° | 0.03 | 0.52 | 0.89 |
| 92° | -0.03 | 0.48 | 0.11 |
| 120° | -0.5 | 0.25 | 0 |

Almost every angle gives 0 or 1. Only the ones close to 90° change.

**Why not use an exact cut?** With ⟦step⟧, a pixel jumps from 0 to 1 and the edge looks like stairs. `Softness` leaves a very short step, and the edge is clean.

## A shadow with color

The easy way to make a shadow is to multiply by a gray. The color loses strength and the character looks dirty.

An artist does not use gray. They choose a colder color for the shadow: violet on white, blue on blue. **How is that done with numbers?** Multiplying each channel by a different value. The tint `0.55, 0.45, 0.75` keeps more blue than green:

| Color | In the light | In the shadow | What you see |
| --- | --- | --- | --- |
| Hair | 0.8, 0.7, 0.75 | 0.44, 0.32, 0.56 | Violet |
| Coat | 0.05, 0.05, 0.15 | 0.03, 0.02, 0.11 | A darker blue |

The shadow is darker and it also **changes color**. That is why it does not look dirty.

## The line of light

A dark character on a dark background gets lost. **What do I need?** To separate it from the background. **And for that?** Light right on the silhouette.

On the silhouette, the surface is sideways to the camera: `dot(n, v)` is almost 0. Then `1 - dot(n, v)` is almost 1. Another cut, between 0.74 and 0.82, turns that value into a line with a clear edge, just like the shadow.

The line is stronger on the side of the light: `mix(0.15, 1, light)`. And it does not appear on the face or in the eyes, because there it would look like something else.

```csharp title="Anime.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct AnimeSettings
{
    public vec4 ShadowTint;   // ui: color default 0.55,0.45,0.75
    public float Limit;       // ui: 0..1 default 0.5
    public float Softness;     // ui: 0.001..0.5 default 0.03
    public float Rim;        // ui: 0..2 default 1
    public int View;          // ui: 0..3 default 0
}

// Two tones with a clear limit and a line of light on the silhouette.
public class Anime : Character
{
    [uniform, layout(0, 1)] protected AnimeSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public CharacterPixel Vertex(CharacterVertex vertex)
    {
        return PlaceCharacter(vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CharacterPixelIn pixel)
    {
        vec3 color = ReadColor(pixel.Uv);
        vec3 n = normalize(pixel.Normal);
        vec3 v = ToCamera(pixel.Point);
        vec3 l = ToLightSource();

        // From -1..1 to 0..1, and then a cut.
        float half = dot(n, l) * 0.5f + 0.5f;
        float light = smoothstep(Settings.Limit - Settings.Softness, Settings.Limit + Settings.Softness, half);

        // The shadow is the same color multiplied by a tint: it is never black.
        vec3 total = mix(color * Three(Settings.ShadowTint), color, light) * Three(Data.LightColor);

        // The line of light: only on the silhouette, and mostly on the side of the light.
        float silhouette = smoothstep(0.74f, 0.82f, 1f - Saturate(dot(n, v)));
        total += (color + 0.12f) * silhouette * mix(0.15f, 1f, light) * Settings.Rim * (1f - Is(pixel.Part.X, 4f)) * (1f - Is(pixel.Part.X, 2f));

        if (Settings.View == 1) { total = new vec3(half); }
        if (Settings.View == 2) { total = new vec3(light); }
        if (Settings.View == 3) { total = new vec3(silhouette); }
        return new vec4(total, 1f);
    }
}
```

## The outline

**What do I need?** A dark line around the character. **And for that?** To draw the model twice: the second time, a little bigger and dark.

If you do it like that, the big model covers the normal one. **How do I stop it from covering it?** By drawing only the faces that look away. In the middle they are behind the character and you do not see them. At the edge they stick out, and that is the line.

### Where it grows

Each vertex moves in the direction of its normal. Here a problem appears: on a corner, the model has several vertices at the same point, each one with a different normal. Each one goes its own way and the line **opens up**.

The solution is a second normal, the same for all the vertices that share the point: the average of all of them. The model stores it in `Tangent`, because this style does not use the tangent for anything else.

### How much it grows

If the model grows one centimeter, the line is thick up close and disappears from far away. It is better to measure in **pixels**.

The screen goes from -1 to 1, and that is 2 units. In a window of 1000 pixels, one pixel measures `2 / 1000 = 0.002`. For 2.2 pixels, `2.2 * 0.002 = 0.0044`.

One detail is missing. After the `Vertex` method, the graphics card divides the position by `W`. If you multiply the movement by `W`, that division leaves it as it was:

| Distance (`W`) | You add | After dividing |
| --- | --- | --- |
| 1 | 0.0044 | 0.0044 |
| 5 | 0.022 | 0.0044 |
| 20 | 0.088 | 0.0044 |

The line measures the same near and far.

```csharp title="Outline.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct OutlineSettings
{
    public vec2 Resolution;
    public float Width;     // ui: 0..8 default 2.2
    public float Darkness;     // ui: 0..1 default 0.25
}

// The model again, a little bigger and seen from inside: it only shows around the edge.
public abstract class Outlined : Character
{
    [uniform, layout(0, 1)] protected OutlineSettings Settings;

    protected CharacterPixel Widen(CharacterVertex vertex)
    {
        CharacterPixel o = PlaceCharacter(vertex);

        // Where the smooth normal points, measured on the screen.
        vec3 normal = Three(vertex.Tangent);
        vec4 inWorld = Data.World * new vec4(normal, 0f);
        vec4 smoothNormal = Data.ViewProjection * inWorld;
        vec2 side = normalize(new vec2(smoothNormal.X * Settings.Resolution.X, smoothNormal.Y * Settings.Resolution.Y) + 0.0001f);

        // From pixels to screen coordinates, which go from -1 to 1.
        vec2 stride = side * Settings.Width * vertex.Color.Y * 2f / Settings.Resolution;
        o.Screen = new vec4(o.Screen.X + stride.X * o.Screen.W, o.Screen.Y + stride.Y * o.Screen.W, o.Screen.Z, o.Screen.W);
        return o;
    }

    protected vec4 PaintOutline(CharacterPixelIn pixel)
    {
        vec3 color = ReadColor(pixel.Uv);
        if (pixel.Part.Y < 0.05f) { discard(); }
        return new vec4(color * Settings.Darkness * new vec3(0.7f, 0.45f, 0.7f), 1f);
    }
}

public class Outline : Outlined
{
    [ShaderStage(Stage.Vertex)]
    public CharacterPixel Vertex(CharacterVertex vertex)
    {
        return Widen(vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CharacterPixelIn pixel)
    {
        return PaintOutline(pixel);
    }
}
```

The color of the line is not black. It is the color of the texture, much darker. Around the skin it is brown and around the hair it is violet, and the drawing looks softer.

`Outlined` is separate from `Outline` because you will inherit it in chapter 8.

## See it

1. Choose `Anime` and drag `elf.glb`. The Shader Viewer gives each part its own texture.
2. Add `Outline` with **+** and open it in the list of passes. In `Model`, choose `elf.glb`: each pass has its own model. In the `Drawing` section, set `Draws on` to **The same scene, with its depth** and `Faces` to **Hide the front**.
3. Add `FinalImage` and set `Curve` to 0. The other curves change the colors that the artist chose.
4. In `Anime`, move `Limit`: the shadow moves forward and back. Raise `Softness` to 0.4 and you will see how the style is lost.
5. Change `View`: 1 is the light before the cut, 2 is after the cut and 3 is the silhouette.
6. In `Outline`, move `Width`. Then move the camera near and far with the wheel.

![The two tones, the line of light and the outline on the character](../../assets/production/en/see-anime.mp4)

![Before the cut, after the cut, with color and with the outline](../../assets/production/anime.jpg)

## When to use it and when not

| Technique | Use it | Do not use it |
| --- | --- | --- |
| Two tones | Characters and important objects | On big flat surfaces: the cut crosses a whole wall at once |
| Line of light | When the background and the character look alike | On the face and on flat objects |
| Outline | Characters seen up close or at a medium distance | On grass or crowds: each object is drawn twice |

Many games use the two tones only on the characters, and realistic materials in the world. That way the character always stands out.

## Challenges

1. Add a third tone: a darker shadow for `half` lower than 0.25.
2. Make the outline thinner when the camera is very far away.
3. Give the hair and the clothes a different shadow tint. You have `Is` to choose.

## Explain it yourself

Explain why multiplying by `W` makes the line measure the same at any distance.
