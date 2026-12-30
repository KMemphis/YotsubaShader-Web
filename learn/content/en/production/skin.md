---
title: Skin, cloth and light that gets through
summary: Ears that light up against the light, a reddish border on the skin, fuzz on the cloth and metal with a drawn reflection.
order: 7
---

**The problem:** the skin, the coat and the buckles of the character use the same rule. Everything looks made of the same material, with a different color.

In chapter 2 you separated the materials with roughness and metal. Here the style is different, so you need another question: **what does this material do with light that no other one does?**

| Material | What it does with light |
| --- | --- |
| Skin | It lets it in, and it leaves through another side |
| Cloth | It collects it at the edges, with its small fibers |
| Metal | It reflects what is around it |

One rule for each. They are short, and together they change the whole character.

## The light that gets through

Put your hand in front of a lamp. The edges of the fingers look red: the light enters from behind, crosses the skin and leaves through the front. It comes out red because blood absorbs green and blue.

**What do I need to know?** Two things:

1. **Whether the area is thin.** An ear lets light through and a head does not. The model stores it in `Color.Z`.
2. **Whether the light comes from behind.** That happens when the light and the camera are on opposite sides.

For the second one, compare the direction of the camera `v` with the direction opposite to the light `-l`:

| The light is | `dot(v, -l)` | To the power of 3 |
| --- | --- | --- |
| Behind the ear | 1 | 1 |
| Behind, at 45° | 0.71 | 0.35 |
| At the side | 0 | 0 |
| In front | -1, becomes 0 | 0 |

`l + n * 0.35` bends the direction a little with the normal. Without that, the whole ear would light up the same and look flat.

The color of the light that comes out is `1, 0.16, 0.1`: a lot of red and almost nothing of the rest.

## The border of the skin

Look at the limit between light and shadow on a real face. It does not go straight from light to dark: there is a **redder** band in the middle. It is the same reason. At that border, the light enters through the lit area and leaves a little further on, already in the shadow.

**What do I need?** To know which pixels are close to the limit. You already have `half` and `Limit`: their difference is the distance.

| `half - Limit` | `near` | The skin is multiplied by |
| --- | --- | --- |
| 0 | 1 | 1.09, 0.72, 0.66 |
| 0.055 | 0.5 | 1.05, 0.86, 0.83 |
| 0.11 or more | 0 | 1, 1, 1 |

Red goes up, and green and blue go down. It is a narrow band, and it is what makes the skin look alive.

## The fuzz of the cloth

A wool coat has thousands of small fibers that point outward. From the front you hardly see them. At the edge you see them sideways, many at once, and they all collect light.

You already know how to measure that: `1 - dot(n, v)`. The power 2.5 decides how far the light reaches toward the middle:

| `dot(n, v)` | Place | `Fuzz` |
| --- | --- | --- |
| 1 | From the front | 0 |
| 0.5 | Halfway | 0.18 |
| 0.2 | Near the edge | 0.57 |
| 0 | The edge | 1 |

**How is it different from the line of light?** The line has a cut and draws a clear edge. The fuzz has no cut: it grows little by little and makes the cloth look soft.

## Metal with a drawn reflection

A metal reflects what is around it. In chapter 3 you read that reflection from a real sky. In this style it is better to **draw it**: a dark floor, a light sky and a white light above, with clear edges between them.

The direction of the reflection is `reflect(-v, n)`, and you only need its height `r.Y`:

| `r.Y` | What it reflects | Color |
| --- | --- | --- |
| Less than -0.12 | The floor | Dark violet |
| More than 0.2 | The sky | Light blue |
| More than 0.8 | The light above | Almost white |

When the character turns, those areas slide over the buckles. That is what the eye recognizes as metal.

**How do I know which pixels are metal?** The model brings a second texture, and its blue channel is 1 on the buttons and the buckles. In the shader it is `MetalMap`.

```csharp title="Body.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// Rules for skin, cloth and metal, in addition to the ones for the head.
public abstract class Body : Head
{
    // The light that enters from behind and leaves through the front. It only crosses the thin areas.
    protected vec3 PassThrough(float thin, vec3 n, vec3 v, vec3 l)
    {
        float behind = Saturate(dot(v, -normalize(l + n * 0.35f)));
        return new vec3(1f, 0.16f, 0.1f) * (pow(behind, 3f) * 1.6f + 0.12f * Saturate(-dot(n, l))) * thin;
    }

    // On skin, the border between light and shadow looks redder.
    protected vec3 Border(float half)
    {
        float near = 1f - smoothstep(0f, 0.11f, abs(half - Settings.Limit));
        return mix(new vec3(1f), new vec3(1.12f, 0.62f, 0.55f), near * 0.75f);
    }

    // The small fibers of the cloth collect light at the edges.
    protected float Fuzz(vec3 n, vec3 v)
    {
        return pow(1f - Saturate(dot(n, v)), 2.5f);
    }

    // An invented sky and floor, read in the direction of the reflection.
    protected vec3 DrawnReflection(vec3 n, vec3 v)
    {
        vec3 r = reflect(-v, n);
        vec3 low = new vec3(0.1f, 0.06f, 0.2f);
        vec3 high = new vec3(0.75f, 0.85f, 1.25f);
        vec3 c = mix(low, high, smoothstep(-0.12f, 0.2f, r.Y));
        return c + new vec3(2.2f, 1.9f, 1.5f) * smoothstep(0.72f, 0.8f, r.Y);
    }

    protected vec3 PaintBody(CharacterPixelIn pixel, vec3 color, vec3 n, vec3 v, vec3 l)
    {
        float half = dot(n, l) * 0.5f + 0.5f;
        float light = smoothstep(Settings.Limit - Settings.Softness, Settings.Limit + Settings.Softness, half);
        vec3 total = PaintHead(pixel, color, n, v, l, light);

        float cloth = Is(pixel.Part.X, 0f);
        float ear = step(0.01f, pixel.Part.Z);
        float skin = max(Is(pixel.Part.X, 1f), Is(pixel.Part.X, 2f) * ear);
        float metal = texture(MetalMap, pixel.Uv).Z * cloth;

        total *= mix(new vec3(1f), Border(half), skin);
        total += PassThrough(pixel.Part.Z, n, v, l) * Three(Data.LightColor) * Settings.Ears * skin;
        total += (color + 0.05f) * new vec3(0.75f, 0.7f, 1.2f) * Fuzz(n, v) * cloth * (1f - metal) * Settings.Fuzz * mix(0.5f, 1.4f, light);
        total = mix(total, (color + 0.1f) * DrawnReflection(n, v), metal * Saturate(Settings.Metal));

        // The line of light of the anime style chapter, except on the face and the eyes.
        float silhouette = smoothstep(0.74f, 0.82f, 1f - Saturate(dot(n, v)));
        float noFace = (1f - Is(pixel.Part.X, 4f)) * (1f - Is(pixel.Part.X, 2f));
        return total + (color + 0.12f) * silhouette * mix(0.15f, 1f, light) * Settings.Rim * noFace;
    }
}

public class FullBody : Body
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
        vec3 total = PaintBody(pixel, color, n, v, l);

        float thin = pixel.Part.Z * (1f - Is(pixel.Part.X, 4f));
        if (Settings.View == 1) { total = PassThrough(thin, n, v, l); }
        if (Settings.View == 2) { total = new vec3(Fuzz(n, v)) * Is(pixel.Part.X, 0f); }
        if (Settings.View == 3) { total = DrawnReflection(n, v) * texture(MetalMap, pixel.Uv).Z; }
        if (Settings.View == 4) { total = new vec3(thin); }
        return new vec4(total, 1f);
    }
}
```

Look at the order inside `PaintBody`. First the head and the shadow. Then what **multiplies** the color, then what **adds** light, and at the end the metal, which **replaces** the color. If the metal went before, the fuzz would be added on top of the buckles.

## See it

1. Choose `FullBody` with `elf.glb`. Add `Outline`, also with `elf.glb`, and `FinalImage`, as before.
2. Move the camera close to an ear and put the light behind: in `LightDirection`, write -0.6, 0.5 and -0.8. Move `Ears` from 0 to 3.
3. Put the light back in front and move `Fuzz` while you look at the coat.
4. Move `Metal` between 0 and 1 while you look at the buttons, and turn the camera.
5. Change `View`: 1 is the light that gets through, 2 the fuzz, 3 the drawn reflection and 4 the thin areas.

![The ear against the light, the fuzz of the coat and the metal buckles](../../assets/production/en/see-skin.mp4)

![Each rule on its own, and all together](../../assets/production/cuerpo.jpg)

## When to use it and when not

| Technique | Use it | Do not use it |
| --- | --- | --- |
| Light that gets through | Ears, fingers, leaves, candles, paper | On thick parts: the light does not manage to cross them |
| Reddish border | Skin | On clothes or stone |
| Fuzz | Wool, velvet, felt | On leather or silk, which are smooth |
| Drawn reflection | Metal in a drawn style | In a realistic world: there you notice that it does not reflect the scene |

## Challenges

1. A tree leaf also lets light through. What color comes out on the other side?
2. Silk reflects in a band, like hair. Use `HairRing` on the clothes and look at the result.
3. Add a horizon line to the drawn reflection: a dark band between the floor and the sky.

## Explain it yourself

Explain the difference between multiplying, adding and replacing a color, and give an example of each one in this shader.
