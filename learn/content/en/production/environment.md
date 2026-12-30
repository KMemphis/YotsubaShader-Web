---
title: The light that comes from everywhere
summary: Light a model with a whole sky, using only three texture reads per pixel.
order: 3
---

**The problem:** the metal of the previous chapter reflects only three lamps. Between them it looks black. In reality a metal reflects the sky, the ground and everything around it. The light comes **from everywhere**.

![The same metal dragon, with a sky around it](../../assets/production/cielo.jpg)

## The idea

**What do I need?** The light that comes from any direction. That fits in an image of the whole surroundings: the file `atardecer.hdr`.

**And how much of that light reaches the camera?** You would have to look at hundreds of directions, multiply each one by the formula of the material and add them. In every pixel. In every image. Impossible.

**So?** The sum has to be done **before**. The calculation is divided into two parts that do not depend on each other:

| Part | What it depends on | When it is calculated |
| --- | --- | --- |
| The light of the surroundings, already mixed | The direction and the roughness | Once, when the sky is loaded |
| How much the material reflects | The angle and the roughness | In every pixel, with a short formula |

This method is called *split sum*: the sum divided in two. Almost every engine uses it.

## The part of the light

### The reflection

A smooth surface reflects a single direction. A rough one mixes many nearby directions, and the reflection comes out blurry.

So the surroundings are stored several times, blurrier each time, in the levels of one texture. The shader chooses the level with the roughness:

| Roughness | Level | What you see |
| --- | --- | --- |
| 0 | 0 | The sharp sky |
| 0.5 | 3 | Patches of color |
| 1 | 6 | A soft color |

One read with ⟦textureLod⟧ replaces hundreds.

The texture is a **cube**: six images that surround the model. It is not read with a UV. It is read with a direction. In the code its type is `samplerCube`.

### The soft light

Clay does not reflect one direction: it receives the light of the whole half of the sky in front of it. That is stored in another cube, a very small one, 32 pixels per side. It is read with the normal, and that is enough because this light changes very slowly.

The Shader Viewer prepares both cubes when it opens a `.hdr`. To a texture named `Irradiance` it gives the soft light, and to the others it gives the reflections.

## The part of the material

How much of that light does the surface reflect? It depends on two things:

- **The color of the metal**, `f0`. From the front, it counts a lot.
- **The edge.** From the side, almost everything is reflected, whatever the color.

The result has the form `f0 * A + B`. `B` is `Pbr.Edge`, and `A` is what remains to reach `Pbr.OneBounce`:

| Surface | f0 | From the front | At the edge |
| --- | --- | --- | --- |
| Clay | 0.04 | Almost nothing | A light reflection |
| Gold | 1, 0.78, 0.45 | Golden reflection | Almost white reflection |

And the diffuse light receives the rest: `1 - part`. What was already reflected cannot go in.

## The code

`Sky` draws the background. Each pixel calculates where it looks and reads the cube in that direction:

```csharp title="Sky.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct SkyData
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public float Sharpness;    // ui: 0..6 default 0
}

// The background: each pixel looks in its own direction and reads the light that comes from there.
public class Sky : Canvas
{
    [uniform, layout(0, 1)] protected SkyData Camera;
    [layout(0, 2)] protected samplerCube Surroundings;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec4 far = Camera.InverseViewProjection * new vec4(pixel.Clip.X, pixel.Clip.Y, 1f, 1f);
        vec3 point = Three(far) / far.W;
        vec3 camera = Three(Camera.CameraPosition);
        vec4 light = textureLod(Surroundings, normalize(point - camera), Camera.Sharpness);
        return new vec4(Three(light), 1f);
    }
}
```

The matrix `InverseViewProjection` goes the opposite way: it receives a place on the screen and returns a point of the world.

`Ambient` derives from `Material`, so it already knows how to read the surface and calculate a lamp:

```csharp title="Ambient.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct AmbientSettings
{
    public vec4 MetalTint;     // ui: color default 1,0.78,0.45
    public float Metal;         // ui: 0..1 default 0
    public float Roughness;     // ui: 0..1 default 0.5
    public float Sun;           // ui: 0..10 default 0
    public int View;           // ui: 0..4 default 0
}

// The light of one lamp and the light that comes from everywhere, in the same material.
public class Ambient : Material
{
    [uniform, layout(0, 1)] protected AmbientSettings Settings;
    // The first has several levels, each one blurrier. The second stores the light that reaches each side.
    [layout(0, 6)] protected samplerCube Reflections;
    [layout(0, 7)] protected samplerCube Irradiance;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        Surface s = ReadSurface(pixel);
        s.Color = mix(s.Color, Three(Settings.MetalTint), Settings.Metal);
        s.Metal = mix(s.Metal, 1f, Settings.Metal);
        s.Roughness = SteadyRoughness(s.Normal, clamp(s.Roughness + Settings.Roughness - 0.5f, 0.05f, 1f));

        vec3 v = ToCamera(pixel.Point);
        float nv = clamp(dot(s.Normal, v), 0.02f, 1f);
        vec3 f0 = mix(new vec3(0.04f), s.Color, s.Metal);

        // Light of the surroundings, part 1: the reflection. The roughness chooses the level of the image.
        vec3 r = reflect(-v, s.Normal);
        vec3 incoming = Three(textureLod(Reflections, r, s.Roughness * 6f));
        float edge = Pbr.Edge(nv, s.Roughness);
        float whole = Pbr.OneBounce(nv, s.Roughness);
        vec3 part = f0 * max(whole - edge, 0f) + edge;
        // A tilted relief can reflect something that is inside the model: no light comes from there.
        float open = Saturate(1f + 1.3f * dot(r, normalize(pixel.Normal)));
        vec3 highlight = incoming * part * Pbr.Recover(nv, s.Roughness, f0) * (open * open);

        // Part 2: the light that goes in and comes back out. What was already reflected does not go in.
        vec3 soft = Three(textureLod(Irradiance, s.Normal, 0f));
        vec3 diffuse = soft * s.Color * (new vec3(1f) - part) * (1f - s.Metal);

        vec3 direct = DirectLight(s, ToLightSource(), v, Three(Data.LightColor) * Settings.Sun, 1f);

        if (Settings.View == 1) { return new vec4(highlight, 1f); }
        if (Settings.View == 2) { return new vec4(diffuse, 1f); }
        if (Settings.View == 3) { return new vec4(part, 1f); }
        if (Settings.View == 4) { return new vec4(incoming, 1f); }
        return new vec4(highlight + diffuse + direct, 1f);
    }
}
```

There is a new line that avoids a very visible error. A tilted relief can reflect a direction that points **into** the model. No light comes from there, but the texture does not know it. `open` compares the reflection with the flat normal and turns it off in those cases.

## See it

1. Choose `Sky`. Open the sun menu, **HDRI environment**, and choose `atardecer.hdr`. Uncheck **Show it behind the model**: `Sky` draws the background, and that way it also goes through the curve.
2. Press **+** and add `Ambient` with `dragon.glb`. In **Drawing**, change **Draws on** to **The previous image**.
3. Add `FinalImage`.
4. Move **Turn** in the sun menu. The sky turns, and the light of the dragon changes with it.
5. Raise `Metal` to 1 and move `Roughness`. You will see the reflection go from sharp to blurry.
6. Change `View`: 1 is the reflection, 2 the soft light, 3 the part that is reflected and 4 the light that arrives.

![Opening the sky, drawing the dragon on top and changing its material](../../assets/production/en/see-environment.mp4)

![The soft light, the reflection and the sum of both](../../assets/production/entorno.jpg)

Look at the reflection of the dragon without metal. Almost everything is black, and only the outline lights up. It is Fresnel, and it is the reason why an object looks as if it is **inside** the scene.

## When to use it and when not to

| Use it | Do not use it |
| --- | --- |
| Whenever there are metals | If your game has flat colors |
| So that several objects look as if they are in the same place | For the reflection of a nearby object: the cube only knows what is very far away |
| As fill light, with the sun calculated separately | In a closed room with the sky from outside: each place needs its own cube |

In a 1348 × 684 window, with an Apple M5 chip, `Ambient` takes 1.4 ms. The three lamps with varnish of the previous chapter take 1.2 ms. For almost the same price, here the light comes from every direction, because the difficult sum is already done.

## Challenges

1. Add the varnish of chapter 2 to `Ambient`. You need one more read. From which cube and from which level?
2. Set `Sun` to 3 and move the light to the sun in the sky. Why does it look wrong if the light comes from another side?
3. Make a glass: without diffuse light, and with the background read in the direction that `refract` gives.

## Explain it yourself

Explain why a blurry reflection can be read only once, if in reality it mixes hundreds of directions.
