---
title: "A special attack: from the idea to the plan"
summary: Design an eight second attack before you draw it. Divide the time, write each curve and try it with simple shapes.
order: 19
---

**The problem:** you want to make a special attack like the ones in the games you enjoy. It has lights, stones, a wave, cracks and sparks. If you start with the first shader that comes to mind, you end up with ten effects that do not look like the same attack.

![Four moments of the attack: the charge, the silence, the impact and what is left](../../assets/production/ataque.jpg)

This is what you are going to build in four chapters. In this one you will not draw any effect. You will **decide**, and check that the decision works.

## Start with a sentence

Write the attack in a single sentence, without talking about shaders:

> The dragon gathers the energy of the courtyard in its chest and releases it all at once.

**What is it for?** To decide what goes in and what does not. The lights of the courtyard go to the dragon: they go in, because it *gathers the energy*. A lightning bolt that falls from the sky does not go in: the sentence says that the energy comes from its chest.

Now take three answers from the sentence:

| Question | Answer |
| --- | --- |
| Where does everything come from? | From the chest of the dragon, a single point |
| What color is it? | Violet. When it cools down, orange |
| What changes in the world? | The light of the courtyard, the floor and the stones |

All the passes are going to use the same point and the same colors. That makes ten effects look like one.

## What the player has to understand

An attack does not only have to be beautiful. The player has to understand what happens, and when. Divide the attack into parts and write what each one says:

| Part | Seconds | What the player understands |
| --- | --- | --- |
| Charge | 0 to 3 | "Something strong is coming, I have time to move" |
| Silence | 3 to 3.2 | "It is now" |
| Impact | 3.2 to 3.3 | "It has hit" |
| Wave | 3.3 to 4.8 | "It has reached this far" |
| Heat | 3.3 to 7 | "This floor still burns" |
| Calm | 5.6 to 8 | "It is over" |

The charge is the longest part and the impact is the shortest. **Why?** Because you notice a hit by the difference with what was there before. Three seconds that grow little by little make a tenth of a second seem huge.

The silence uses the same idea. Before the impact the scene stays almost black for two tenths of a second. The white screen that comes after seems brighter, even with the same light.

## From a part to a curve

Each part has a duration. You still have to decide **how** it changes within that time. For that you need a number that says how far the part has advanced:

```text
progress = (time - start) / (end - start), limited between 0 and 1
```

With a part that goes from second 0 to second 3:

| Time | Progress |
| --- | --- |
| 0 | 0 |
| 1.5 | 0.5 |
| 3 | 1 |
| 5 | 1, it already ended |

The progress always rises at the same speed. Things in the world almost never move like that. With three shapes you can write almost everything:

### Starts slowly and speeds up

Multiply the progress by itself. It is used for the **charge**: the tension grows more and more.

| Progress | Progress × progress |
| --- | --- |
| 0.25 | 0.06 |
| 0.5 | 0.25 |
| 0.75 | 0.56 |
| 1 | 1 |

At half the time there is only a quarter of the energy. The other three quarters arrive in the second half.

### Starts fast and slows down

Do the calculation the other way round. Calculate what is **missing**, multiply it by itself three times and subtract it from 1. It is used for the **wave**: it starts with a lot of force and the air slows it down.

| Progress | What is missing | Result |
| --- | --- | --- |
| 0.1 | 0.9 | 0.27 |
| 0.25 | 0.75 | 0.58 |
| 0.5 | 0.5 | 0.88 |
| 1 | 0 | 1 |

In the first tenth of the time, the wave has already covered more than a quarter of the way.

### Appears all at once and fades out

`exp(-3.5 × seconds)` is 1 at the moment of the impact. Every 0.2 seconds half of it is left. It is used for the **hit** and, with a smaller number, for the **heat**.

| Seconds after | Hit, with 3.5 | Heat, with 0.75 |
| --- | --- | --- |
| 0 | 1 | 1 |
| 0.2 | 0.5 | 0.86 |
| 0.5 | 0.17 | 0.69 |
| 1 | 0.03 | 0.47 |

After one second you can no longer see the hit, and the stones are still hot.

## A single clock

**Where do you write these curves?** If each shader has its own times, changing the moment of the impact forces you to correct ten files. And if you forget one, the wave comes out before the hit.

Write them once, in a static class. All the passes ask it: *how much charge is there now?*

Create `Plan.cs`:

```csharp title="Plan.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// The plan of the attack, written as formulas. All the passes ask it what happens at each moment.
public static class Plan
{
    // The attack lasts 8 seconds and repeats.
    public static float Clock(float seconds)
    {
        return seconds - floor(seconds / 8f) * 8f;
    }

    // How far a part has advanced: 0 before it starts, 1 when it ends.
    public static float Progress(float t, float start, float end)
    {
        return clamp((t - start) / (end - start), 0f, 1f);
    }

    // The energy rises slowly and speeds up. It is spent all at once in the impact.
    public static float Charge(float t)
    {
        float a = Progress(t, 0f, 3f);
        return a * a * (1f - Progress(t, 3.3f, 3.4f));
    }

    // The scene gets darker while it charges. Just before the impact it is almost black.
    public static float Darkness(float t)
    {
        float a = Progress(t, 0f, 2.8f);
        float silence = Progress(t, 2.95f, 3.1f);
        return (a * 0.65f + silence * 0.3f) * (1f - Progress(t, 3.3f, 3.33f));
    }

    // The impact frame: for 0.1 seconds the image has only two tones.
    public static float Frame(float t)
    {
        return step(3.2f, t) * step(t, 3.3f);
    }

    // The hit: it rises in an instant and falls more and more slowly.
    public static float Hit(float t)
    {
        float x = t - 3.3f;
        return x < 0f ? 0f : exp(-3.5f * x);
    }

    // The wave starts very fast and slows down: 0 at the center, 1 at the edge.
    public static float Wave(float t)
    {
        float missing = 1f - Progress(t, 3.3f, 4.8f);
        return 1f - missing * missing * missing;
    }

    // The heat that is left in the stones and in the dragon.
    public static float Heat(float t)
    {
        float x = t - 3.3f;
        return x < 0f ? 0f : exp(-0.75f * x) * (1f - Calm(t));
    }

    // Everything returns to its place before it repeats.
    public static float Calm(float t)
    {
        return smoothstep(5.6f, 7.8f, t);
    }

    // The point where everything comes from: the chest of the dragon.
    public static vec3 Origin()
    {
        return new vec3(0.05f, 0.12f, 0.3f);
    }
}
```

`Clock` makes the time go back to 0 every eight seconds. That way you can watch the attack again and again while you build it. In a game, the clock starts when the player presses the button.

![The six curves, from top to bottom: charge, darkness, hit, wave, heat and calm](../../assets/production/plan.jpg)

Look at the graph from left to right. The charge and the darkness grow together. In the impact they go out, and the hit, the wave and the heat begin. At the end, the calm returns everything to its place, and second 8 is the same as second 0.

## Try it with simple shapes

You still do not know if the timing is good. **How do you check it without writing the effects?** With a sketch: a circle is the dragon, some dots are the lights and a ring is the wave.

![The sketch at the same four moments](../../assets/production/boceto.jpg)

The sketch takes a few minutes. If the charge feels long or you do not notice the hit, you fix it here by changing a number. When there are already ten passes, each test is much slower.

Create `Sketch.cs`:

```csharp title="Sketch.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct SketchSettings
{
    public int View;      // ui: 0..1 default 0
}

// The attack with simple shapes: it is used to try the timing before writing any effect.
public class Sketch : Canvas
{
    [uniform, layout(0, 1)] protected SketchSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    private float Disc(vec2 p, vec2 center, float radius)
    {
        return clamp((radius - distance(p, center)) * Data.Resolution.Y * 0.5f + 0.5f, 0f, 1f);
    }

    // The six formulas of the plan, from top to bottom.
    private static float Formula(int row, float t)
    {
        if (row == 0) { return Plan.Charge(t); }
        if (row == 1) { return Plan.Darkness(t); }
        if (row == 2) { return Plan.Hit(t); }
        if (row == 3) { return Plan.Wave(t); }
        if (row == 4) { return Plan.Heat(t); }
        return Plan.Calm(t);
    }

    private static vec3 Tone(int row)
    {
        float a = (float)row * 0.9f;
        return new vec3(0.62f) + new vec3(0.36f) * cos(new vec3(a + 4.4f, a + 2.2f, a + 0.4f));
    }

    // Time goes from left to right. Each row is a formula and the white line is the current moment.
    private vec3 Graph(vec2 uv, vec2 p, float t)
    {
        float y = (1f - p.Y) * 0.5f * 6f;
        int row = (int)clamp(floor(y), 0f, 5f);
        float inside = 1f - (y - (float)row);
        float moment = uv.X * 8f;
        float value = Formula(row, moment) * 0.82f + 0.04f;
        vec3 tone = Tone(row);

        vec3 color = new vec3(0.02f, 0.02f, 0.035f);
        if (inside < value) { color = tone * mix(0.25f, 0.9f, inside / value); }
        color = color * (moment < t ? 1f : 0.45f);
        if (inside < 0.03f) { color = new vec3(0.1f); }
        return abs(moment - t) < 0.015f ? new vec3(1f) : color;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        float t = Plan.Clock(Data.Time);
        vec2 p = Center(pixel.Uv);
        if (Settings.View == 1) { return new vec4(Graph(pixel.Uv, p, t), 1f); }

        // The background and the floor get darker with the charge.
        vec3 color = p.Y < -0.5f ? new vec3(0.2f, 0.19f, 0.24f) : new vec3(0.42f, 0.36f, 0.42f);
        color = color * (1f - Plan.Darkness(t));

        // Twelve lights go to the center and return in the calm.
        vec3 violet = new vec3(0.55f, 0.4f, 1f);
        float gathered = Plan.Progress(t, 0.2f, 2.9f);
        gathered = gathered * gathered * gathered * (1f - Plan.Calm(t));
        for (int i = 0; i < 12; i++)
        {
            float a = (float)i * 0.5236f + Data.Time * 0.6f + gathered * 4f;
            vec2 place = new vec2(cos(a), sin(a) * 0.55f) * (0.95f * (1f - gathered));
            color = mix(color, violet, Disc(p, place, 0.035f));
        }

        // The character is a circle that fills with energy.
        float body = Disc(p, new vec2(0f), 0.2f);
        vec3 gray = new vec3(0.12f, 0.11f, 0.16f);
        vec3 filled = mix(gray, violet, max(Plan.Charge(t), Plan.Heat(t)));
        color = mix(color, filled, body);

        // The wave is a ring and the impact is white.
        float wave = Plan.Wave(t);
        float ring = Disc(p, new vec2(0f), wave * 2.2f) - Disc(p, new vec2(0f), wave * 2.2f - 0.09f);
        color = mix(color, new vec3(1f), ring * (1f - wave));
        color = mix(color, new vec3(1f), clamp(Plan.Hit(t) * 1.4f - 0.4f, 0f, 1f));

        // The impact frame has two tones.
        vec3 paper = new vec3(0.93f, 0.9f, 1f);
        vec3 ink = new vec3(0.03f, 0.01f, 0.08f);
        vec3 flatImage = mix(paper, ink, body);
        color = mix(color, flatImage, Plan.Frame(t));
        return new vec4(color, 1f);
    }
}
```

## See it

1. In the list, choose `Sketch`. It is drawn on its own, without a model. Press `Start again`, the circular arrow, to begin from zero. Watch the attack two or three times.
2. Set `View` to 1. The white line goes along the six curves. Set it back to 0.
3. Open `Plan.cs` in your editor. In `Hit`, change `3.5f` to `1f` and save. The flash lasts too long and the hit loses its force.
4. Now try `10f`. It is so short that you can hardly see it. Go back to `3.5f`.
5. Watch the attack again and check that the hit feels right.

![The sketch of the attack, its curves and the effect of changing a single number](../../assets/production/en/see-plan.mp4)

## Divide the work

Now you can make the list of shaders. Each row answers a question: *what has to be seen, and which pass draws it?*

| What you see | Pass | How it draws | Chapter |
| --- | --- | --- | --- |
| The lights go to the dragon | `ChargeLights` | Particles | 20 |
| The dragon fills with energy | `DragonEnergy` | The model again, adding light | 20 |
| The light changes the whole courtyard | `AttackLight` | The whole screen | 20 |
| The stones float and fly away | `Shards` | Many copies | 21 |
| The wave bends the image | `ShockWave` | The whole screen | 21 |
| The hit shakes the camera | `AttackImage` | The whole screen | 21 |
| The floor breaks and cools down | `AttackMark` | The whole screen | 22 |
| Sparks rise | `RisingEmbers` | Particles | 22 |

Look at the third column. Almost everything uses techniques that you already know. What is new is **when** each one appears.

### Set a limit before you start

The scene already uses about 2 ms in the final image. Decide now how much the attack can cost: **0.5 ms**. With a written limit, each effect has to earn its place. In chapter 22 you will check if you have met it.

## Challenges

1. Write an ice attack in one sentence. Then make its table of parts with seconds. Is the impact also the shortest part?
2. Change the `Plan` so that there are two hits in a row: a small one and a big one. How much time do you need between them to tell them apart?
3. Watch an attack from a game you like, frame by frame. Write down how long the charge, the impact and what is left last.

## Explain it yourself

Explain why the scene gets dark just before the impact, and what would happen if you removed those two tenths of a second.
