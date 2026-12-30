---
title: Bones and wind
summary: Move the character inside the shader, with the matrices of its bones, and add wind to the hair and the coat.
order: 8
---

**The problem:** until now the character moved because the Shader Viewer moved it before calling your shader. In a game, **your shader** does that work. And if you have another movement, such as the wind, it also has to be there.

## What a bone is

This model has 23,838 vertices. Nobody moves them one by one. Instead, a few **bones** are moved, and each vertex follows its own.

A bone is not visible. It is a **matrix**: it says how much a part of the body has moved and turned **from the original pose**. This character has 147.

**Why from the original pose?** Because the vertices are stored in that pose, with the arms open. If a bone has not moved, its matrix changes nothing, and the vertex stays where it was.

The animation only changes the matrices. The stored vertices are always the same.

## A vertex with several bones

**What do I need?** An elbow that bends without breaking.

If each vertex followed a single bone, the ones of the upper arm would go with the upper arm and the ones of the forearm with the forearm. A gap would open at the elbow.

**And for that?** The vertices of the elbow follow **both**, a little of each. The model stores two more values:

| Value | What it stores | Example at the elbow |
| --- | --- | --- |
| `Joints` | The numbers of four bones | 12, 13, 0, 0 |
| `Weights` | How much each one counts | 0.5, 0.5, 0, 0 |

The four weights add up to 1. If they add up to less, the vertex moves toward the origin and the model shrinks.

The matrix of the vertex is the sum of the four, each one times its weight:

| Forearm turned 90° | Weight of the upper arm | Weight of the forearm | The vertex turns |
| --- | --- | --- | --- |
| Far from the elbow, above | 1 | 0 | 0° |
| At the elbow | 0.5 | 0.5 | 45° |
| Far from the elbow, below | 0 | 1 | 90° |

With that matrix you move the position. And also **the normal**. If you forget it, the arm turns and its shadow stays as it was.

## The list of bones

The 147 matrices arrive in a list. `ImmutableArray` means that the shader can read it and cannot write to it. Graphics cards ask for it like this in the `Vertex` method.

The Shader Viewer looks for the name `Bones` to deliver the matrices of the animation.

## The wind

The hair and the coat should not move only with the body. You will add a movement to each vertex. Ask yourself three questions.

**1. How much does each point move?** The root of the hair is attached to the head and the tip is loose. `Color.W` stores that number. When you square it, the upper part stays almost still:

| `Color.W` | Squared |
| --- | --- |
| 0 | 0 |
| 0.25 | 0.06 |
| 0.5 | 0.25 |
| 1 | 1 |

**2. When does it move?** If all the points move at once, the whole coat moves the same and looks rigid. The wind reaches one side before the other. `dot(point, toward)` says how far a point is in the direction of the wind, and when you subtract the time from it, the wave **moves forward**.

**3. Why does it look natural?** For two reasons. There are two waves with different speeds, and their sum takes a long time to repeat. And `gust` rises and falls slowly, because real wind does not always blow the same.

The movement is `toward * (0.5 + wave)`. The 0.5 is important: the wind **pushes** to one side, and the wave comes and goes around that push.

```csharp title="Motion.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// The character in its original pose, with the bones that move each vertex.
public struct BoneVertex
{
    [location(0)] public vec3 Position;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Color;
    [location(4)] public vec4 Tangent;
    [location(5)] public uvec4 Joints;    // which four bones move it
    [location(6)] public vec4 Weights;    // how much each one counts: the four add up to 1
}

public struct WindSettings
{
    public vec4 Wind;      // ui: -1..1 default 0.8,0,0.35,0
    public float Strength;     // ui: 0..0.15 default 0.08
    public float Speed;    // ui: 0..8 default 3
    public float Wave;       // ui: 0..12 default 5
}

public static class Motion
{
    // A single matrix with the four bones, each one with its weight.
    public static mat4 Blend(mat4 a, mat4 b, mat4 c, mat4 d, vec4 weights)
    {
        return a * weights.X + b * weights.Y + c * weights.Z + d * weights.W;
    }

    // How far a point moves away. The push is constant and the wave comes and goes.
    public static vec3 Blow(vec3 point, float open, float time, WindSettings v)
    {
        vec3 toward = normalize(new vec3(v.Wind.X, v.Wind.Y, v.Wind.Z) + 0.0001f);

        // The wave crosses the model in the direction of the wind.
        float path = dot(point, toward) * v.Wave - time * v.Speed;
        float wave = sin(path) * 0.6f + sin(path * 2.3f + point.Y * 4f) * 0.3f;

        // The gusts: the wind rises and falls slowly.
        float gust = 0.6f + 0.4f * sin(time * 0.7f) * sin(time * 0.43f + 1f);

        // The square keeps the root still and moves the tip a lot.
        return (toward * (0.5f + wave) + new vec3(0f, 0.25f * wave, 0f)) * (open * open * v.Strength * gust);
    }

    // The same vertex, already placed by the bones and by the wind.
    public static CharacterVertex Apply(BoneVertex o, mat4 bone, float time, WindSettings wind)
    {
        vec4 point = bone * new vec4(o.Position, 1f);
        vec4 normal = bone * new vec4(o.Normal, 0f);
        vec4 smoothNormal = bone * new vec4(o.Tangent.X, o.Tangent.Y, o.Tangent.Z, 0f);

        CharacterVertex v;
        v.Position = new vec3(point.X, point.Y, point.Z);
        v.Position += Blow(v.Position, o.Color.W, time, wind);
        v.Normal = normalize(new vec3(normal.X, normal.Y, normal.Z));
        v.Uv = o.Uv;
        v.Color = o.Color;
        v.Tangent = new vec4(smoothNormal.X, smoothNormal.Y, smoothNormal.Z, 1f);
        return v;
    }
}

public class LivingCharacter : Body
{
    [buffer, layout(0, 5)] protected ImmutableArray<mat4> Bones;   // read only
    [uniform, layout(0, 6)] protected WindSettings Air;

    [ShaderStage(Stage.Vertex)]
    public CharacterPixel Vertex(BoneVertex o)
    {
        mat4 bone = Motion.Blend(Bones[(int)o.Joints.X], Bones[(int)o.Joints.Y], Bones[(int)o.Joints.Z], Bones[(int)o.Joints.W], o.Weights);
        return PlaceCharacter(Motion.Apply(o, bone, Data.Time, Air));
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CharacterPixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = ToCamera(pixel.Point);
        vec2 uv = mix(pixel.Uv, SinkIris(pixel.Uv, v), Is(pixel.Part.X, 4f));
        vec3 total = PaintBody(pixel, ReadColor(uv), n, v, ToLightSource());
        if (Settings.View == 1) { total = new vec3(pixel.Part.W); }
        return new vec4(total, 1f);
    }
}

// The outline needs the same movement. If not, it separates from the character.
public class LivingOutline : Outlined
{
    [buffer, layout(0, 5)] protected ImmutableArray<mat4> Bones;   // read only
    [uniform, layout(0, 6)] protected WindSettings Air;

    [ShaderStage(Stage.Vertex)]
    public CharacterPixel Vertex(BoneVertex o)
    {
        mat4 bone = Motion.Blend(Bones[(int)o.Joints.X], Bones[(int)o.Joints.Y], Bones[(int)o.Joints.Z], Bones[(int)o.Joints.W], o.Weights);
        return Widen(Motion.Apply(o, bone, Data.Time, Air));
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CharacterPixelIn pixel)
    {
        return PaintOutline(pixel);
    }
}
```

The order matters: first the bones and then the wind. If it were the other way around, turning the character would also turn the direction of the wind.

### Why the outline too

`LivingOutline` repeats the movement. The outline is a second copy of the model, and if that copy stays still, the line separates from the character. This rule holds for every pass that draws the model: the shadow, the depth and the ones to come.

That is why `Apply` is in a separate class. Both shaders call the same function and cannot give different results.

## See it

1. Choose `LivingCharacter` and drag `elf.glb`. The controls of the animation are below the picture.
2. Change the animation from **Idle** to **Walk**. Now your shader moves it.
3. Add `LivingOutline`, with `elf.glb` in `Model`, `Draws on` at **The same scene, with its depth** and `Faces` at **Hide the front**. Add `FinalImage` with `Curve` at 0.
4. Move `Strength` in `LivingCharacter` and leave the one of the outline as it is: the line separates. Give both the same value and it goes back to its place.
5. Set `View` to 1: the white areas are what the wind moves the most.
6. Lower `Speed` to 1 and raise `Wave` to 10. Then try the opposite.

![The character walks, the wind grows and the outline follows](../../assets/production/en/see-motion.mp4)

![Without wind, with wind and the areas that move](../../assets/production/viento.jpg)

## How much it costs

The `Vertex` method runs once per vertex **in each pass**. With the character and its outline, each vertex is moved twice. With a shadow, three times.

| Passes that draw the character | Vertices moved |
| --- | --- |
| 1 | 23,838 |
| 2 | 47,676 |
| 4 | 95,352 |

With many characters, games move the vertices **once** with a compute shader, store the result and all the passes read it. You already know how to write it: it is one thread per vertex, as in [Your first compute shader](../expert/compute-first.md).

## When to use it and when not

| Technique | Use it | Do not use it |
| --- | --- | --- |
| Bones in `Vertex` | One or several characters with few passes | With dozens of characters and many passes: use a compute shader |
| Wind in the shader | Hair, clothes, grass, flags, leaves | If the cloth must collide with the body: that needs a simulation |

The wind does not know where the body is. With a lot of `Strength`, the coat can go through a leg. That is why the maximum is 0.15.

## Challenges

1. The wind does not change the normal. How would you calculate it by moving two neighboring points?
2. Make the character create its own wind when it walks: the coat must go backward.
3. Add `EyesOverHair` to this character. What do you have to change so that the eyes follow the head?

## Explain it yourself

Explain what would happen at the elbow if each vertex followed a single bone.
