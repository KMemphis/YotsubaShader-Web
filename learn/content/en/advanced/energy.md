---
title: Energy and aura
summary: Turn an ordinary weapon into a charged one, with veins of light on it and flames around it.
order: 14
---

**What you want to achieve:** an ordinary iron sword that looks charged with power.

**What it is for:** it shows that a weapon is upgraded, that an ability is ready or that a character has a temporary advantage.

"Charged with power" is too big to program. Divide it into parts that can be seen:

- Veins of light on the metal.
- A pulse that climbs the weapon.
- Flames around it.

The first two are **on** the model. The third one is **outside** it, so it will be another shader.

## The veins

You already know the piece: noise used as thin lines. `1f - abs(noise * 2f - 1f)` is `1` where the noise is `0.5`, and `pow` makes them thinner.

With that, the veins come out round and slow. **What do they lack?** Tension: they should twist. In the chapter about functions you saw how to warp a simple shape: you change its input. Here the position is changed with another noise **before** the noise of the veins is read. That is the `Warp` function.

There are three noises inside `Warp`, one per axis, and each one is read at a different place. Numbers like `5.2` and `7.1` only separate those places, so the three axes do not move the same way.

## The pulse

"A pulse climbs and repeats". "Repeats" is `fract`. "Climbs" is subtracting time from the height:

```csharp
float travel = fract(pixel.Local.Y * 0.5f - Data.Time * 0.45f);
float pulse = pow(travel, 6f);
```

`fract` gives a gradient from `0` to `1`. `pow` with `6` leaves almost everything at `0` and only keeps the end. The result is a band with one soft side and one hard side, and that gives a feeling of speed.

## The shader

Create `Veins.cs`:

```csharp title="Veins.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct VeinSettings
{
    public float Charge;          // ui: 0..1 default 1
    public float Scale;         // ui: 1..10 default 3
    public float Thinness;         // ui: 2..60 default 26
    public float Speed;      // ui: 0..3 default 0.7
    public vec4 LowColor;       // ui: color default 0.05, 0.45, 1, 1
    public vec4 HighColor;       // ui: color default 0.75, 0.2, 1, 1
}

public class Veins : Material
{
    [uniform, layout(0, 1)]
    protected VeinSettings Settings;

    // Thin lines: they are 1 where the noise crosses 0.5 and drop very fast at the sides.
    protected static float Lines(vec3 p, float thinness)
    {
        float noise = Noise.Layers(p, 4);
        float near = 1f - abs(noise * 2f - 1f);
        return pow(near, thinness);
    }

    // The noise is read at a point that another noise has moved before.
    protected static vec3 Warp(vec3 p, float time)
    {
        float x = Noise.Layers(p + new vec3(0f, -time, 0f), 3);
        float y = Noise.Layers(p + new vec3(5.2f, -time, 1.3f), 3);
        float z = Noise.Layers(p + new vec3(2.8f, -time, 7.1f), 3);
        return p + (new vec3(x, y, z) - 0.5f) * 1.6f;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex.Position, vertex.Normal, vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = ReadNormal(pixel, 1f);
        vec3 v = ToCamera(pixel.Point);
        float time = Data.Time * Settings.Speed;

        // Big veins and small veins that climb the model.
        vec3 p = pixel.Local * Settings.Scale;
        vec3 warped = Warp(p, time);
        float big = Lines(warped + new vec3(0f, -time, 0f), Settings.Thinness);
        float thin = Lines(warped * 2.7f + new vec3(0f, -time * 2f, 0f), Settings.Thinness * 1.5f);

        // A pulse of light that travels along the model from bottom to top.
        float travel = fract(pixel.Local.Y * 0.5f - Data.Time * 0.45f);
        float pulse = pow(travel, 6f);

        float height = Saturate(pixel.Local.Y * 0.5f + 0.5f);
        vec3 color = mix(Three(Settings.LowColor), Three(Settings.HighColor), height);

        float rim = pow(1f - Saturate(dot(n, v)), 3f);
        float energy = big * (0.8f + pulse * 4f) + thin * 0.25f + rim * (0.25f + pulse * 0.8f);

        vec3 light = Illuminate(pixel, n) * mix(1f, 0.45f, Settings.Charge);
        light += color * (energy * 2.4f * Settings.Charge);
        light += new vec3(1f) * (big * big * pulse * 5f * Settings.Charge);
        return new vec4(light, 1f);
    }
}
```

Look at how the masks are combined:

- `big * (0.8f + pulse * 4f)`: the veins always shine a little, and they shine a lot when the pulse goes by. **Multiplying one mask by another makes the first one obey the second one.**
- `mix(1f, 0.45f, Settings.Charge)` darkens the material when there is energy. Light stands out more if what surrounds it is dark.
- White only appears where the vein and the pulse coincide. A color looks more intense when its center is white.

![The sword without charge, with half charge and with full charge](../../assets/advanced/venas.jpg)

## The aura

1. What do I want to see? Flames that leave the surface, rise and break up.
2. What do they depend on? On the distance to the surface and on a noise that rises.
3. What data gives the distance to the surface? **None of the ones we have.**

When a value is missing, you have to create it. The solution is to draw the model many times, each time a little bigger. Each copy is a layer, and the number of the layer **is** the distance to the surface.

The GPU can draw the same model many times in a single order. That is called drawing with **instances**, and `[gl_InstanceIndex]` says which copy is being drawn.

Create `Aura.cs`:

```csharp title="Aura.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct AuraSettings
{
    public int Layers;            // ui: 1..32 default 16
    public float Thickness;         // ui: 0..0.6 default 0.2
    public float Lift;         // ui: 0..0.8 default 0.3
    public float Strength;         // ui: 0..4 default 1
    public vec4 InnerColor;     // ui: color default 0.35, 0.75, 1, 1
    public vec4 OuterColor;      // ui: color default 0.55, 0.1, 1, 1
}

public struct AuraPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec4 LocalLayer;
}

public struct AuraPixelIn
{
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec4 LocalLayer;
}

// Draw it before the model, with Instances equal to Layers and Blending set to Add.
public class Aura : Scene
{
    [uniform, layout(0, 1)]
    protected AuraSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public AuraPixel Vertex(VertexIn vertex, [gl_InstanceIndex] int number)
    {
        // 0 in the layer that touches the model and almost 1 in the farthest one.
        float n = number;
        float layer = n / Settings.Layers;

        vec3 p = vertex.Position + vertex.Normal * (Settings.Thickness * layer);
        p.Y += Settings.Lift * layer * layer;
        Pixel placed = Place(p, vertex.Normal, vertex);

        AuraPixel pixel;
        pixel.Screen = placed.Screen;
        pixel.Point = placed.Point;
        pixel.Normal = placed.Normal;
        pixel.LocalLayer = new vec4(p, layer);
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(AuraPixelIn pixel)
    {
        vec3 p = Three(pixel.LocalLayer);
        float layer = pixel.LocalLayer.W;

        // Noise stretched upward that rises with time.
        vec3 place = p * new vec3(5f, 2f, 5f) - new vec3(0f, Data.Time * 1.6f, 0f);
        float noise = Noise.Layers(place, 3);

        // The farther the layer is, the less flame is left.
        float flame = smoothstep(layer * 0.55f + 0.2f, layer * 0.55f + 0.5f, noise);
        float front = abs(dot(normalize(pixel.Normal), ToCamera(pixel.Point)));
        float amount = flame * front * (1f - layer);

        vec3 color = mix(Three(Settings.InnerColor), Three(Settings.OuterColor), sqrt(layer));
        return new vec4(color * (amount * Settings.Strength * 5f / Settings.Layers), 1f);
    }
}
```

What matters is in three lines:

- `layer` goes from `0` to almost `1`. It is the value we were missing.
- The limit of `flame` goes up with `layer`. Far from the model only the highest parts of the noise are left, and that is why the flames end in a tip.
- `front` fades the edges of each layer. Without it, you would see the outline of the sixteen copies.

`Aura` has its own structures, `AuraPixel` and `AuraPixelIn`, because it needs to send one more value, `layer`, from `Vertex` to `Fragment`.

## Join the two

The aura is drawn **before** the model. This way the model covers the center and only the light around it can be seen.

1. Choose `Aura` and load the sword. In the **Drawing** column, set **Blending** to **Add**, **Instances** to `16` and uncheck **Depth test**.

![Choose Aura with the sword and change Blending, Instances and Depth test](../../assets/advanced/en/see-aura.mp4)
2. Add `Veins` with **+**. In **Model**, choose `sword.glb`.
3. Add `Glow` and `Develop`.

![Add Veins with the sword, Glow and Develop, and move Charge](../../assets/advanced/en/see-veins.mp4)

**Add** adds the light of each layer to what is already in the image. Unchecking **Depth test** means that no layer covers the others.

![The sword with one layer, with five layers and with sixteen](../../assets/advanced/aura.jpg)

With few layers you see steps. With sixteen, the aura is continuous. More layers cost more time, so use as few as possible.

## In a game

`Charge` and `Strength` are the values that the game changes. Raise them from `0` to `1` while the player holds the button, and lower them when the attack is released.

## Challenges

1. Change the colors for three elements: fire, ice and poison. Is the color enough, or would you also change the speed and the shape?
2. Make the veins appear only on the metal. Hint: `ReadMetal`.
3. Make the flames fall instead of rise. Which two signs do you have to change?
