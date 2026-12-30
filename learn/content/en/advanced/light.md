---
title: Light
summary: Calculate how much light each point receives and what part of it bounces toward the camera.
order: 6
---

**What you want to achieve:** give the model volume, with light areas and dark areas.

**What do you need?** To know two things about each pixel: how much light it receives and how much light bounces toward the camera.

## How much light it receives

A surface receives more light when it faces the lamp, and less when it is sideways. That is one of the questions of the table: "does the surface face the light?". The data is `dot(n, l)`, where `n` is the normal and `l` is the direction to the light.

If the surface faces the other way, `dot` gives a negative number. Negative light does not exist, so we use `max(..., 0f)` to make `0` the minimum. This part is called **diffuse** light.

## How much light bounces toward the camera

On a polished object you see a very light spot: the **highlight**. It appears where the light that arrives bounces exactly toward the camera.

**What do I need to know that?** A direction halfway between the light and the camera. It is called `h`, and you get it by adding the two arrows and leaving the result with length 1:

```csharp
vec3 h = normalize(l + v);
```

If the normal agrees with `h`, the light bounces toward the camera. Measuring whether two arrows agree is `dot` again: `dot(n, h)`.

The result is a very wide gradient, and a highlight is small. You already know the function that makes a gradient narrower: `pow`. The bigger the exponent, the smaller and harder the light spot.

## The shader

Create `BasicLight.cs`:

```csharp title="BasicLight.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct LightSettings
{
    public vec4 ObjectColor;     // ui: color default 0.9, 0.35, 0.25, 1
    public float Ambient;       // ui: 0..1 default 0.15
    public float Highlight;        // ui: 0..2 default 0.6
    public float Hardness;         // ui: 2..200 default 40
}

public class BasicLight : Scene
{
    [uniform, layout(0, 1)]
    protected LightSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex.Position, vertex.Normal, vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 l = ToLightSource();
        vec3 v = ToCamera(pixel.Point);
        vec3 h = normalize(l + v);

        float diffuse = max(dot(n, l), 0f);
        float highlight = pow(max(dot(n, h), 0f), Settings.Hardness) * Settings.Highlight * diffuse;

        vec3 light = Three(Data.LightColor);
        vec3 color = Three(Settings.ObjectColor) * (light * diffuse + Settings.Ambient) + light * highlight;

        return new vec4(pow(color, new vec3(1f / 2.2f)), 1f);
    }
}
```

The color line joins the pieces:

- `light * diffuse` is the light that arrives.
- `Settings.Ambient` is a small amount that the whole model receives. Without it, the back would be black.
- `light * highlight` is **added** at the end, because the highlight is light from the lamp and does not take the color of the object.

## See it in the Shader Viewer

1. Choose `BasicLight` in the list.
2. In **Model**, open **Shape** and choose `jar.glb`.
3. In **Uniforms**, move `Ambient`. With `0`, the part without light is black.
4. Move `Highlight` to give more or less shine, and `Hardness` to make the spot of light bigger or smaller.

![Choose BasicLight with the jar and move its three values](../../assets/advanced/en/see-light.mp4)

![The jar with only diffuse light, with ambient light and with a highlight](../../assets/advanced/luz.jpg)

## Why the last line uses ⟦pow⟧

The screen does not show the numbers the way you calculate them. If you give it `0.5`, it shows quite a bit less than half of the light. To make up for that, the color is raised to `1 / 2.2` right before you return it.

Remember the rule: **calculate with amounts of light and convert to a screen color only once, at the end.**

## In a game

This calculation is fast, and it works for distant objects or for games with a simple style. The game controls the direction and the color of the light.

## Challenges

1. Turn the light into three flat tones, for a cartoon style. Hint: `floor(diffuse * 3f) / 3f`.
2. Make the areas in shadow bluish. Hint: `mix(shadowColor, lightColor, diffuse)`.
3. Add rim light: `pow(1f - max(dot(n, v), 0f), 3f)`. Why does it help to separate a character from the background?
