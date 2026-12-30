---
title: "Color grading: the mood of the scene"
summary: Change the color of the whole image with five operations, store them in a table and go from one mood to another at no extra cost.
order: 18
---

**The problem:** the scene is well lit, but it always feels the same. In a game, the same courtyard can be calm, sad or dangerous. You do not want to change 60 lights, the sky and all the materials each time.

![The same courtyard with four different moods](../../assets/production/animos.jpg)

The four images have the same light and the same models. Only the last pass changes.

**What do I need?** A rule that receives a color and returns another one. **And for that?** To decide what you want to change and find the calculation for each thing.

## From a word to a calculation

Start with a word: *cold*. Then ask what you see in a cold image. There is more blue, the colors are grayer and the shadows are not black. Each answer is an operation:

| What you want to see | What you change | Operation |
| --- | --- | --- |
| More blue or more orange | The balance between red and blue | Temperature |
| Darker shadows and brighter lights | The distance to the middle gray | Contrast |
| Shadows of one color and lights of another | Each zone separately | Three zones |
| More vivid or grayer colors | The distance to gray | Saturation |
| A single color that stands out | The saturation of that hue | Boost |

All of them work with amounts of light, before the curve that prepares the color for the screen.

### Temperature

It multiplies red by a number and divides blue by the same number. With `0.5`, red is multiplied by 1.41 and blue is divided by 1.41: the image is warmer. With `-0.5` the opposite happens.

Doing this also changes the amount of light. That is why the code divides by `Color.Shine(balance)`: the hue changes, and the light is kept.

### Contrast

**Where do you measure from?** From 0.18, the middle gray that you already used in the exposure. Divide by 0.18, raise the result to a power and multiply by 0.18 again. With contrast 1.5:

| Light | Divided by 0.18 | Raised to 1.5 | Result |
| --- | --- | --- | --- |
| 0.045 | 0.25 | 0.125 | 0.0225, half |
| 0.18 | 1 | 1 | 0.18, the same |
| 0.72 | 4 | 8 | 1.44, double |

The dark goes down, the bright goes up and the center stays in its place.

### Three zones

Many films use blue shadows and orange lights. **What do I need?** To know if a color is a shadow, a midtone or a highlight. **And for that?** To count how many stops away it is from the middle gray. A stop is double the light, or half.

| Light | Stops | Shadow | Midtone | Highlight |
| --- | --- | --- | --- | --- |
| 0.02 | -3.2 | 0.96 | 0.04 | 0 |
| 0.05 | -1.8 | 0.42 | 0.58 | 0 |
| 0.18 | 0 | 0 | 1 | 0 |
| 1 | 2.5 | 0 | 0.11 | 0.89 |

The three numbers always add up to 1, so there are no jumps between one zone and another. Each zone multiplies the light by its own color.

![The zones of the courtyard: blue for the shadows, gray for the midtones and yellow for the highlights](../../assets/production/zonas.jpg)

### Saturation and a single color

The gray of a color is its brightness repeated three times. `mix(gray, light, 0)` is gray, with 1 nothing changes and with 2 the color moves twice as far from gray.

To make a single color stand out, compare directions. Subtract from each color its average: what is left tells which way it moves away from gray. If that direction is similar to the one of the chosen color, the dot product is close to 1. This way you can leave the courtyard in gray and keep the violet of the dragon.

## Store everything in a table

The five operations use powers and logarithms in each pixel. But the result only depends on the color that comes in: the same color always gives the same answer.

**What if you calculate the answers only once?** You make a list of colors, calculate the result of each one and store it in an image. After that, each pixel only looks up its answer. That image is called a **color table**, or LUT.

**How many colors do you store?** With 32 values of red, 32 of green and 32 of blue there are 32768. The colors that fall between two values are mixed.

**How do you store three numbers in an image, which only has width and height?** You make 32 squares. Inside each square, red goes across and green goes up. The number of the square is blue. In 8 columns and 4 rows, the image measures 256 × 128.

![On the left, the table without changes; on the right, the one of the cold mood](../../assets/production/tabla.jpg)

### Light does not end at 1

The light of an effect can be 20. If you spread 32 values evenly between 0 and 65, the first one after 0 is 2.1: all the shadows would fall in the same place.

**How is it better to spread them?** By stops, because that is how the eye sees. A logarithm counts the stops:

| Light | Place in the table, from 0 to 31 |
| --- | --- |
| 0 | 0 |
| 0.002 | 2.1 |
| 0.18 | 13.5 |
| 1 | 18.5 |
| 10 | 25.4 |
| 65 | 31 |

`ToTable` does this calculation and `FromTable` does the opposite.

Create `Grade.cs`, with the five operations:

```csharp title="Grade.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public static class Grade
{
    // Multiplies by a color without changing how much light there is.
    private static vec3 Tint(vec3 color, float strength)
    {
        vec3 even = color / max(Color.Shine(color), 0.001f);
        return mix(new vec3(1f), even, strength);
    }

    // More than 0: warm. Less than 0: cold.
    public static vec3 Temperature(vec3 light, float amount)
    {
        vec3 balance = exp2(new vec3(amount, 0f, -amount));
        return light * balance / Color.Shine(balance);
    }

    // Moves each value away from 0.18, the middle gray, or closer to it. The middle gray does not change.
    public static vec3 Contrast(vec3 light, float amount)
    {
        return pow(max(light, new vec3(0f)) / 0.18f, new vec3(amount)) * 0.18f;
    }

    // How much this value belongs to the shadows, to the midtones and to the highlights. They add up to 1.
    public static vec3 Zones(vec3 light)
    {
        float stops = log2((Color.Shine(light) + 0.0001f) / 0.18f);
        float shadows = 1f - smoothstep(-3.5f, -0.5f, stops);
        float highlights = smoothstep(0.5f, 3f, stops);
        return new vec3(shadows, 1f - shadows - highlights, highlights);
    }

    // Each zone receives its own color.
    public static vec3 ThreeZones(vec3 light, vec3 shadows, vec3 midtones, vec3 highlights, float strength)
    {
        vec3 part = Zones(light) * strength;
        return light * Tint(shadows, part.X) * Tint(midtones, part.Y) * Tint(highlights, part.Z);
    }

    // 0 is gray, 1 changes nothing and 2 moves the color twice as far from gray.
    public static vec3 Saturation(vec3 light, float amount)
    {
        vec3 gray = new vec3(Color.Shine(light));
        return max(mix(gray, light, amount), new vec3(0f));
    }

    // From 0 to 1: how similar the hue of this light is to the chosen hue.
    public static float Similarity(vec3 light, vec3 chosen)
    {
        vec3 a = light - (light.X + light.Y + light.Z) / 3f;
        vec3 b = chosen - (chosen.X + chosen.Y + chosen.Z) / 3f;
        float same = dot(a, b) / max(length(a) * length(b), 0.00001f);
        return smoothstep(0.6f, 0.95f, same);
    }
}
```

And `ColorTable.cs`, which applies them to the 32768 colors:

```csharp title="ColorTable.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct TableSettings
{
    public float Stops;          // ui: -4..4 step 0.1 default 0
    public float Temperature;    // ui: -1..1 default 0
    public float Contrast;      // ui: 0.5..2 default 1
    public float Saturation;     // ui: 0..2 default 1
    public vec4 Shadows;         // ui: color default 0.12,0.3,0.8
    public vec4 Midtones;          // ui: color default 0.6,0.75,1
    public vec4 Highlights;           // ui: color default 1,0.85,0.7
    public float Strength;         // ui: 0..1 default 0
    public vec4 Chosen;         // ui: color default 0.4,0.2,1
    public float Boost;         // ui: 0..3 default 1
}

// What the pass that writes the table and the one that reads it share: 32 squares of 32 x 32 in 8 columns and 4 rows.
public abstract class CanvasWithTable : Canvas
{
    // From an amount of light to a place in the table, from 0 to 1. Each stop takes almost the same space.
    protected static vec3 ToTable(vec3 light)
    {
        return clamp((log2(light + 0.002f) - log2(0.002f)) / 15f, new vec3(0f), new vec3(1f));
    }

    // The opposite: from a place in the table to an amount of light.
    protected static vec3 FromTable(vec3 place)
    {
        return (exp2(place * 15f) - 1f) * 0.002f;
    }
}

// It is drawn in an image of 256 x 128: one pixel for each of the 32768 colors.
public class ColorTable : CanvasWithTable
{
    [uniform, layout(0, 1)] protected TableSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        // Which pixel of the table this is: red and green go inside the square, and blue is the number of the square.
        vec2 p = floor(pixel.Uv * new vec2(256f, 128f));
        vec2 square = floor(p / 32f);
        vec2 inside = p - square * 32f;
        vec3 light = FromTable(new vec3(inside.X, inside.Y, square.Y * 8f + square.X) / 31f);

        light = Grade.Temperature(light * exp2(Settings.Stops), Settings.Temperature);
        light = Grade.Contrast(light, Settings.Contrast);
        light = Grade.ThreeZones(light, Three(Settings.Shadows), Three(Settings.Midtones), Three(Settings.Highlights), Settings.Strength);

        // The chosen hue can have its own saturation.
        float similarity = Grade.Similarity(light, Three(Settings.Chosen));
        light = Grade.Saturation(light, Settings.Saturation * mix(1f, Settings.Boost, similarity));

        return new vec4(Color.HueCurve(light), 1f);
    }
}
```

## Read the table

Red and green fall between pixels, and the graphics card mixes them by itself. Blue falls between two squares: you have to read both and mix them yourself.

| Blue in the table | First square | Second square | Mix |
| --- | --- | --- | --- |
| 13.5 | 13 | 14 | Half of each one |
| 18.25 | 18 | 19 | 75 % of the first |

## Change the mood

With two tables you can go from one to the other: you read both and mix them with a number from 0 to 1. That is `Change`. In a game, that number can be the health of the player, the time of day or the moment of an attack.

## The final touches

The last pass does four more things. All of them are small:

- **Sharpness:** the TAA pass softens the image a little. Here each pixel moves away from the average of its four neighbors. The result never leaves the colors that are around, so no bright lines appear at the edges.
- **Corners:** they receive a little less light. The eye goes to the center.
- **Grain:** a very weak noise that changes in each frame. It joins the drawn parts with the smooth parts.
- **Bands:** the screen only has 256 levels. In a smooth sky, the jump from one level to the next is seen as a line. A noise of a single level spreads that jump and the line disappears.

Create `ColoredImage.cs`:

```csharp title="ColoredImage.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct ColorSettings
{
    public float Change;       // ui: 0..1 default 0
    public float Sharpness;      // ui: 0..1 default 0.3
    public float Corners;     // ui: 0..1 default 0.35
    public float Grain;        // ui: 0..1 default 0.15
    public int Compare;       // ui: 0..1 default 0
    public int View;          // ui: 0..1 default 0
}

// What any final image does: look up each color in the table and give the last touches.
public abstract class GradedImage : CanvasWithTable
{
    [layout(0, 2)] protected sampler2D Light;
    [layout(0, 3)] protected sampler2D Table;
    [layout(0, 4)] protected sampler2D NewTable;

    // The place of this red and this green inside the square of a blue.
    private static vec2 InSquare(vec3 p, float layer)
    {
        float row = floor(layer / 8f);
        vec2 square = new vec2(layer - row * 8f, row);
        return (square * 32f + new vec2(p.X, p.Y) + 0.5f) / new vec2(256f, 128f);
    }

    // Blue falls between two squares: both are read and mixed.
    protected vec3 LookUp(vec3 light, float change)
    {
        vec3 p = ToTable(light) * 31f;
        float layer = min(floor(p.Z), 30f);
        vec2 below = InSquare(p, layer);
        vec2 above = InSquare(p, layer + 1f);
        float part = p.Z - layer;
        vec3 one = Three(textureLod(Table, below, 0f));
        vec3 next = Three(textureLod(Table, above, 0f));
        one = mix(one, next, part);
        vec3 other = Three(textureLod(NewTable, below, 0f));
        next = Three(textureLod(NewTable, above, 0f));
        other = mix(other, next, part);
        return mix(one, other, change);
    }

    protected static float Random(vec2 p)
    {
        return fract(sin(dot(p, new vec2(12.9898f, 78.233f))) * 43758.5453f);
    }

    // Moves away from the average of the four neighbors, without leaving the colors that are around.
    protected vec3 Sharpen(vec2 uv, float amount)
    {
        vec2 step_ = new vec2(1f) / Data.Resolution;
        vec3 center = Three(textureLod(Light, uv, 0f));
        vec3 a = Three(textureLod(Light, uv + new vec2(step_.X, 0f), 0f));
        vec3 b = Three(textureLod(Light, uv - new vec2(step_.X, 0f), 0f));
        vec3 c = Three(textureLod(Light, uv + new vec2(0f, step_.Y), 0f));
        vec3 d = Three(textureLod(Light, uv - new vec2(0f, step_.Y), 0f));
        vec3 lowest = min(center, min(min(a, b), min(c, d)));
        vec3 highest = max(center, max(max(a, b), max(c, d)));
        return clamp(center + (center - (a + b + c + d) * 0.25f) * amount * 2f, lowest, highest);
    }

    // The corners receive less light.
    protected static vec3 Darken(vec3 light, vec2 uv, float amount)
    {
        vec2 p = uv * 2f - 1f;
        float edge = 1f + dot(p, p) * 0.5f * amount;
        return light / (edge * edge);
    }

    // The grain changes in each frame and shows more in the midtones.
    // The screen only has 256 levels: a noise of one level avoids the bands in the sky.
    protected vec3 AddGrain(vec3 color, vec2 uv, float amount)
    {
        vec2 point = floor(uv * Data.Resolution);
        float random = Random(point + fract(Data.Time) * 61f) - 0.5f;
        float middle = Color.Shine(color);
        float level = (Random(point + 17f) - 0.5f) / 255f;
        return color + random * amount * 0.25f * middle * (1f - middle) + level;
    }
}

// The last pass: changes each color for the one the table says.
public class ColoredImage : GradedImage
{
    [uniform, layout(0, 1)] protected ColorSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec3 original = Three(textureLod(Light, pixel.Uv, 0f));
        if (Settings.View == 1)
        {
            // Blue: shadows. Gray: midtones. Yellow: highlights.
            vec3 zone = Grade.Zones(original);
            vec3 map = new vec3(0.08f, 0.2f, 0.9f) * zone.X + new vec3(0.35f) * zone.Y + new vec3(1f, 0.75f, 0.1f) * zone.Z;
            return new vec4(map, 1f);
        }

        vec3 light = Darken(Sharpen(pixel.Uv, Settings.Sharpness), pixel.Uv, Settings.Corners);
        vec3 color = LookUp(light, Settings.Change);
        if (Settings.Compare == 1 && pixel.Uv.X < 0.5f)
        {
            color = Color.HueCurve(original);
        }
        color = Color.ToScreen(color);
        return new vec4(AddGrain(color, pixel.Uv, Settings.Grain), 1f);
    }
}
```

## See it

1. Open the scene of the previous chapter and remove `FinalImage`.
2. Add `ColorTable`. In `Resolution`, choose `256 × 128, for a color table`.
3. Add `ColorTable` again, with the same resolution. It will be the second mood.
4. Add `ColoredImage`. In `Textures`, choose `AddLight` in `Light`, the first table in `Table` and the second one in `NewTable`.
5. Set `View` to 1 to see the zones. Go back to 0.
6. Raise `Change` to 1 to see the second table and select it. Set `Temperature` to -0.35, `Contrast` to 1.15, `Saturation` to 0.75 and `Strength` to 0.6.
7. In `ColoredImage`, lower `Change` to 0 and raise it to 1 again. The courtyard goes from warm to cold.
8. Set `Compare` to 1. On the left is the image without the grading.
9. In the second table, lower `Saturation` to 0.1 and raise `Boost` to 3. Only the violet is left.

![The two tables are added, the mood is adjusted and the image goes from one to the other](../../assets/production/en/see-grading.mp4)

## How much it costs

| Pass | Time |
| --- | --- |
| `ColorTable` | **0.01** ms each |
| `ColoredImage` | **0.08** ms |

The time of `ColoredImage` does not change if you add more operations: they are only calculated for the 32768 colors of the table. In a game, the table is calculated once and stored. You only repeat it when you change a setting.

## How to choose the values

- **Change one thing at a time.** Set `Compare` to 1 and look at both sides.
- **Protect the skin and the important colors.** If the player recognizes a potion by its color, that color cannot change.
- **Check the shadows.** With a lot of contrast, a dark enemy disappears.
- **Look at the image in gray.** If it is not understood without color, the problem is in the light.

| Mood | Temperature | Contrast | Saturation | Zones |
| --- | --- | --- | --- | --- |
| Calm | 0.25 | 1.1 | 1.15 | Reddish shadows, golden lights |
| Cold | -0.35 | 1.15 | 0.75 | Blue shadows, cream lights |
| Memory | 0 | 1.35 | 0.12 | Only one color stands out |
| Power | 0 | 1.3 | 1.3 | Violet shadows, pink lights |

## Challenges

1. Make a table for a character with little health: gray, with a lot of contrast and a very vivid red.
2. Change `Change` according to the distance to the center of the screen. The center has one mood and the edges another.
3. Write `View` 2: show the image in gray to check the light.

## Explain it

Explain why the table stores the colors by counting stops and not in equal parts.
