---
title: How to think about an effect
summary: Five questions to go from an idea to a shader, and a workshop to see any number on the screen.
order: 4
---

**What you want to achieve:** have a method to build any effect, including those that nobody has explained to you.

This is the most important chapter of the tutorial. The others put it into practice.

## A shader answers one question

`Fragment` runs once for each pixel, and it always answers the same thing: **what color is this pixel?** It does not know what the pixels next to it do. It only knows its own data.

That is why you cannot think "I draw a line here". You have to think the other way around: "is this pixel on the line?". If the answer is yes, you paint it. And because a shader works with numbers, the answer is a number too:

- `0` means no.
- `1` means yes.
- A value in between means partly.

That number is called a **mask**. Almost every effect is one or several masks and a color for each one.

## The five questions

1. **What do I want to see?** Describe it with a simple sentence. "A band of light climbs the sword".
2. **What does it depend on?** Look for the words that point to a value. "Climbs" talks about height and time. "Band" talks about the distance to a height.
3. **What data gives me that?** The height is `pixel.Local.Y`. The time is `Data.Time`.
4. **Which function turns that data into a mask from 0 to 1?** For a band with soft edges, `exp(-abs(distance))`.
5. **What do I do with the mask?** I can add light, mix two colors, move a vertex or remove the pixel.

The answer to question 1 can be too big. Then divide it and start again with each part. "A magic sword" cannot be programmed. "Bright veins, a pulse that climbs and light on the rim" are three masks, and each one has its five questions.

## The data you always have

These are the starting points. Learn them well, because every effect comes from here:

| Question | Data | Range |
| --- | --- | --- |
| How high am I? | `pixel.Local.Y` | from -1 to 1 |
| How far am I from a point? | `length(pixel.Local - point)` | from 0 up |
| Does the surface face the camera? | `dot(n, v)` | 1 facing it, 0 sideways |
| Does the surface face the light? | `dot(n, l)` | 1 facing it, 0 sideways |
| Does the surface face up? | `n.Y` | from -1 to 1 |
| What does the texture say? | `texture(...)` | from 0 to 1 |
| How much time has passed? | `Data.Time` | seconds |
| What has the game decided? | a field of `Settings` | the one you choose |

The Shader Viewer centers each model and adjusts it to fit between `-1` and `1`. That is why the height has that range.

### What ⟦dot⟧ is

`dot` receives two arrows of length 1 and returns a number that says how much their directions agree. If they point the same way, it gives `1`. If they form a right angle, it gives `0`. If they point opposite ways, it gives `-1`.

It is calculated like this: `a.X * b.X + a.Y * b.Y + a.Z * b.Z`. Check it with `(0, 1, 0)` and `(0, 1, 0)`: it gives `0 + 1 + 0 = 1`. With `(0, 1, 0)` and `(1, 0, 0)` it gives `0`.

## The workshop

To reason well you need to **see the numbers**. This shader shows a number as a gray: black is `0` and white is `1`. Create `Workshop.cs`:

```csharp title="Workshop.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct WorkshopSettings
{
    public int Test;       // ui: 0..9 default 0
    public float Move;      // ui: -1..1 default 0
    public float Width;      // ui: 0.01..1 default 0.3
}

// A place to test: it shows a number as a gray. Black is 0 and white is 1.
public class Workshop : Scene
{
    [uniform, layout(0, 1)]
    protected WorkshopSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex.Position, vertex.Normal, vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 p = pixel.Local;
        vec3 n = normalize(pixel.Normal);
        float move = Settings.Move;
        float width = Settings.Width;

        // The data we start from.
        float height = p.Y * 0.5f + 0.5f;
        float distance = length(p);
        float front = Saturate(dot(n, ToCamera(pixel.Point)));

        float number = height;
        if (Settings.Test == 1) { number = distance; }
        if (Settings.Test == 2) { number = front; }
        if (Settings.Test == 3) { number = step(move, p.Y); }
        if (Settings.Test == 4) { number = smoothstep(move - width, move + width, p.Y); }
        if (Settings.Test == 5) { number = exp(-abs(p.Y - move) / width * 4f); }
        if (Settings.Test == 6) { number = pow(1f - front, 1f / width); }
        if (Settings.Test == 7) { number = fract(p.Y / width - Data.Time * 0.5f); }
        if (Settings.Test == 8) { number = sin(p.Y / width * 6f - Data.Time * 2f) * 0.5f + 0.5f; }

        return new vec4(new vec3(number), 1f);
    }
}
```

Open it with the jar and move **Test** between `0` and `2`:

![Choose Workshop, load the jar and move Test from 0 to 2](../../assets/advanced/en/see-workshop.mp4)

![The height, the distance to the center and how much the surface faces the camera, in gray](../../assets/advanced/taller1.jpg)

- **0, height.** Black at the bottom and white at the top. `p.Y * 0.5f + 0.5f` takes the range `-1..1` to `0..1`.
- **1, distance to the center.** Darker near the center of the model and lighter far from it.
- **2, front.** White where the surface faces the camera and black on the rim.

You will use the other tests in the next chapter.

> [!TIP]
> When an effect does not come out right, do not guess. Return the mask alone, `new vec4(new vec3(number), 1f)`, and look at it. If the mask is wrong, the mistake is in the mathematics. If it is right, the mistake is in what you do with it afterwards.

## A complete example

**Idea:** "the lower part of the object is wet".

1. What do I want to see? The lower part darker and shinier.
2. What does it depend on? On the height.
3. What data gives me that? `pixel.Local.Y`.
4. Which function? A smooth change from 1 to 0 around a height: `1f - smoothstep(-0.3f, 0.1f, pixel.Local.Y)`.
5. What do I do with it? I mix the normal color with a darker one, and I lower the roughness.

That is all. You do not need to know a "wetness shader". You need to know how to answer the questions.

## Challenges

Answer these questions on paper, without writing code:

1. "Snow piles up on top of the object". What does it depend on? What data gives it?
2. "The object gets hot near the player's hand". What value does the game have to send?
3. "An object blinks when it can be picked up". What data changes? Which function goes up and down again and again?

The answers: `n.Y`; the position of the hand, to measure the distance; and `Data.Time` with `sin`.
