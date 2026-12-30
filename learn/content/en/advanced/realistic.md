---
title: Metal and clay
summary: The light model that today's games use, divided into three small questions.
order: 9
---

**What you want to achieve:** make iron look like iron and clay look like clay, with the same code.

**What do you need?** A highlight formula that uses the roughness and the metal. This method is called **PBR**, and almost every engine uses it.

## A surface seen up close

A surface is made of very small faces that you cannot see one by one. On a polished object, almost all of them face the same way. On a rough one, each of them faces a different way.

To know how much light reaches the camera you have to answer three questions about those faces. Each question is a function that gives a number.

### D: how many faces bounce the light toward the camera?

Those that face `h`, the direction halfway between the light and the camera. If the surface is smooth, many agree at a small spot, and the highlight is small and strong. If it is rough, few agree at each spot, and the highlight is wide and weak.

### G: how many faces are not covered?

On a rough surface, some faces cover others. `G` goes down when you see the surface very sideways and when it is very rough.

### F: what part of the light bounces?

It depends on the angle. Straight on, little light bounces. Very sideways, almost all of it does. You can see it on a varnished table: look at it from above, and then with your eyes almost at the height of the table top.

`f0` is the part that bounces straight on. In almost every material it is `4 %`. In metals it is much higher, and it also has color. That is why gold reflects light with a yellow tone.

## The code

Create `Material.cs`:

```csharp title="Material.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public abstract class Material : Model
{
    protected const float Pi = 3.14159265f;

    // D: what part of the microfacets points toward h.
    protected static float Distribution(float nh, float roughness)
    {
        float a = roughness * roughness;
        float a2 = a * a;
        float d = nh * nh * (a2 - 1f) + 1f;
        return a2 / (Pi * d * d);
    }

    // G: what part of the microfacets is not covered by others.
    protected static float Visibility(float nl, float nv, float roughness)
    {
        float k = (roughness + 1f) * (roughness + 1f) / 8f;
        float towardLight = nl / (nl * (1f - k) + k);
        float towardCamera = nv / (nv * (1f - k) + k);
        return towardLight * towardCamera;
    }

    // F: what part of the light bounces, depending on the angle.
    protected static vec3 Fresnel(float cosine, vec3 f0)
    {
        return f0 + (new vec3(1f) - f0) * pow(1f - cosine, 5f);
    }

    // Simple surroundings: dark floor, light horizon and bluish sky.
    protected static vec3 Surroundings(vec3 direction, float roughness)
    {
        float edge = mix(0.05f, 0.9f, roughness);
        float sky = smoothstep(-edge, edge, direction.Y);
        vec3 color = mix(new vec3(0.05f, 0.045f, 0.04f), new vec3(0.35f, 0.45f, 0.6f), sky);
        float horizon = exp(-abs(direction.Y) * mix(9f, 2f, roughness));
        return color + new vec3(0.45f, 0.4f, 0.35f) * horizon;
    }

    // All the light that leaves a point toward the camera, with the normal you give it.
    protected vec3 Illuminate(PixelIn pixel, vec3 n)
    {
        vec3 baseColor = ReadColor(pixel.Uv);
        float roughness = ReadRoughness(pixel.Uv);
        float metal = ReadMetal(pixel.Uv);

        vec3 l = ToLightSource();
        vec3 v = ToCamera(pixel.Point);
        vec3 h = normalize(l + v);

        float nl = max(dot(n, l), 0f);
        float nv = max(dot(n, v), 0.001f);
        float nh = max(dot(n, h), 0f);
        float hv = max(dot(h, v), 0f);

        vec3 f0 = mix(new vec3(0.04f), baseColor, metal);
        vec3 f = Fresnel(hv, f0);
        float d = Distribution(nh, roughness);
        float g = Visibility(nl, nv, roughness);

        vec3 highlight = f * (d * g / (4f * nl * nv + 0.001f));
        vec3 diffuse = baseColor * (new vec3(1f) - f) * ((1f - metal) / Pi);
        vec3 direct = (diffuse + highlight) * Three(Data.LightColor) * (nl * 4f);

        vec3 fAround = Fresnel(nv, f0) * (1f - roughness * 0.6f);
        vec3 ambient = baseColor * (1f - metal) * Surroundings(n, 1f) * 0.5f
            + fAround * Surroundings(reflect(-v, n), roughness);

        return direct + ambient;
    }
}
```

There are three small functions and one that joins them. In `Illuminate`:

- `mix(new vec3(0.04f), baseColor, metal)` answers what value `f0` has: `0.04` if it is not metal, and the color of the texture if it is.
- `highlight` multiplies the three answers, `D`, `G` and `F`. The divisor comes from the original formula, and `0.001f` avoids dividing by zero.
- `diffuse` uses `1 - f`: the light that already bounced cannot enter the object. Multiplying by `1 - metal` removes it from metals, because a metal has no diffuse light.
- `Surroundings` returns the light that arrives from any direction. Metals need something to reflect: without surroundings they would look almost black.

> [!TIP]
> You do not need to memorize these formulas. What you have to remember is the division: how many faces, how many visible ones and how much light bounces. When something looks wrong, return each number separately and look at it in gray.

## The shader

`Material` is abstract. The shader that uses it is `Realistic.cs`:

```csharp title="Realistic.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct RealisticSettings
{
    public float ForScreen;   // ui: 0..1 step 1 default 1
}

public class Realistic : Material
{
    [uniform, layout(0, 1)]
    protected RealisticSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex.Position, vertex.Normal, vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 light = Illuminate(pixel, ReadNormal(pixel, 1f));

        // 1: color ready for the screen. 0: light without conversion, for another pass.
        return new vec4(mix(light, Color.ToScreen(light), Settings.ForScreen), 1f);
    }
}
```

## See it in the Shader Viewer

1. Choose `Realistic` in the list.
2. In **Shape**, choose `dragon.glb` and turn it with the mouse. Watch how the shine moves.
3. Drag `sword.glb` onto the image and do the same. Then choose `jar.glb`.

![Realistic with the three models, one after another](../../assets/advanced/en/see-realistic.mp4)

![The dragon, the sword and the jar with their materials](../../assets/advanced/realista.jpg)

This is the starting point of the three models. From here on, the effects on the model derive from `Material`: they call `Illuminate` and add their own part. `Illuminate` receives the normal as a parameter so an effect can change it before the light is calculated.

## Challenges

1. Ignore the texture and set `metal = 1f` and `roughness = 0.15f` on the jar. What material does it look like?
2. Show only `f` as a color. Where is it lighter? Why?
3. Make a `Wet` shader with the answers of the example in [How to think about an effect](reasoning.md). You will need a version of `Illuminate` that receives the roughness as a parameter. In which class would you put it?
