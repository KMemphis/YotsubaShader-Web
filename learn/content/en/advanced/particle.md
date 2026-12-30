---
title: One particle
summary: Concentrate on a single particle and design its shape, its color, its shine and its life.
order: 18
---

**What you want to achieve:** a beautiful particle. Only one.

Many effects fail because hundreds of particles are added before a single one looks good. A hundred ugly particles are a hundred problems. If one is beautiful, multiplying it is the easy part.

## Download the texture

We will use a texture by [Kenney](https://kenney.nl/assets/particle-pack), who publishes free resources for games. The pack has a CC0 license: you can use it in any project.

Download the pack or only the image of this chapter, [star_06.png](/assets/advanced/textures/star_06.png). It comes from the folder with a black background.

The image is black and white. It has no color, and that is good: each pixel is a number that says **how much particle there is**. It is a mask. You add the color.

## Where it is drawn

A particle is a rectangle with two triangles. It has a problem: if the camera turns, you see the rectangle from the side and it disappears.

**What do I need?** That it always faces the camera. **And for that?** Two directions: which way is right and which way is up, seen from the camera. `cross` gives an arrow at a right angle to two others, so:

1. `front` goes from the particle to the camera.
2. `right` is `cross` between the up of the world and `front`.
3. `up` is `cross` between `front` and `right`.

Each corner is placed with `center + right * x + up * y`.

## Its life

A particle is born, changes and disappears. Everything depends on a single number, `life`, that goes from `0` to `1`. With `fract(time / duration)` it repeats without stopping.

Designing a particle means answering what happens to each property during its life:

| Property | At birth | At the end | How |
| --- | --- | --- | --- |
| Size | Small | Big | `mix` with `sqrt(life)`: it grows fast and then slows down |
| Color | Light blue | Violet | `mix` with `life` |
| Center | White | Without white | `smoothstep` times `1f - life` |
| Edge | Complete | Consumed | The limit goes up with `life` |
| Shine | Rises very fast | Drops slowly | `smoothstep` times `(1f - life)` twice |

The shine row is the most important one. If the particle appeared and disappeared at the same speed, it would look mechanical. A spark lights up suddenly and fades slowly.

The edge row uses the subtraction with a limit: the weak parts of the texture disappear before the strong ones. The particle **is consumed**, it does not only become transparent.

## The base class

`Particle.cs` contains what all the particles share: the texture, turning toward the camera and the look. It has no stages:

```csharp title="Particle.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct ParticlePixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec2 Uv;
    [location(1)] public vec2 Life;
}

public struct ParticlePixelIn
{
    [location(0)] public vec2 Uv;
    [location(1)] public vec2 Life;
}

public abstract class Particle : Scene
{
    [layout(0, 2)] protected sampler2D Shape;

    // A random number for each particle. The seed lets you ask for several.
    protected static float RandomOf(float number, float seed)
    {
        return Noise.Random(new vec3(number, seed, 7f) + 0.5f);
    }

    // The rectangle always faces the camera.
    protected ParticlePixel FaceCamera(vec3 center, vec2 corner, float scale, float angle, vec2 uv, vec2 life)
    {
        vec3 front = ToCamera(center);
        vec3 right = normalize(cross(new vec3(0f, 1f, 0f), front));
        vec3 up = cross(front, right);

        float c = cos(angle);
        float s = sin(angle);
        float x = c * corner.X - s * corner.Y;
        float y = s * corner.X + c * corner.Y;

        vec3 point = center + (right * x + up * y) * scale;
        ParticlePixel pixel;
        pixel.Screen = Data.ViewProjection * new vec4(point, 1f);
        pixel.Uv = uv;
        pixel.Life = life;
        return pixel;
    }

    // The look of the particle, depending on how much of its life has passed.
    protected vec3 Look(vec2 uv, float life, vec3 youngColor, vec3 oldColor)
    {
        float shape = texture(Shape, uv).X;

        // The edge is consumed: the limit goes up with its life.
        float limit = life * 0.75f;
        float body = smoothstep(limit, limit + 0.35f, shape);

        // White only at the center, and from the young color to the old color with its life.
        vec3 color = mix(youngColor, oldColor, life);
        float center = smoothstep(0.8f, 1f, shape) * (1f - life);
        vec3 light = color * body + new vec3(1f) * (center * 1.5f);

        // A soft halo: the shape multiplied by itself.
        light += color * (shape * shape * 0.8f);

        // It appears fast and fades out slowly.
        float shine = smoothstep(0f, 0.08f, life) * (1f - life) * (1f - life);
        return light * (shine * 2f);
    }
}
```

## The shader

`OneParticle.cs` only writes the stages:

```csharp title="OneParticle.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct OneSettings
{
    public float Scale;         // ui: 0.1..2 default 1
    public float Duration;       // ui: 0.3..5 default 2
    public vec4 YoungColor;      // ui: color default 0.4, 0.8, 1, 1
    public vec4 OldColor;      // ui: color default 0.5, 0.1, 1, 1
}

public class OneParticle : Particle
{
    [uniform, layout(0, 1)]
    protected OneSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public ParticlePixel Vertex(VertexIn vertex)
    {
        float life = fract(Data.Time / Settings.Duration);
        vec2 corner = new vec2(vertex.Position.X, vertex.Position.Y);
        float scale = Settings.Scale * mix(0.6f, 1f, sqrt(life));
        return FaceCamera(new vec3(0f), corner, scale, life * 1.2f, vertex.Uv, new vec2(life, 0f));
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(ParticlePixelIn pixel)
    {
        vec3 light = Look(pixel.Uv, pixel.Life.X, Three(Settings.YoungColor), Three(Settings.OldColor));
        return new vec4(light, 1f);
    }
}
```

![The particle at birth, in the middle of its life and at the end](../../assets/advanced/particula.jpg)

![The whole life of the particle](../../assets/advanced/particula.mp4)

## See it

1. Choose `OneParticle`. In **Model**, choose **Rectangle**. In **Drawing**, set **Blending** to **Add**.
2. In **Textures**, choose **Image from a file…** in `Shape` and open `star_06.png`.
3. Add `Glow` and `Develop`.

![Prepare the particle and choose the texture star_06.png](../../assets/advanced/en/see-particle.mp4)
4. Set a low speed and watch the particle for a minute. Change **one single thing at a time**.

![Lower the speed to watch the particle](../../assets/advanced/en/see-slow.mp4)

We use **Add** because the particle is light: it is added to what is behind. Where the texture is black, zero is added, and the rectangle cannot be seen.

## How to know if it is good

- Can you understand it without an explanation? A spark, a drop and a leaf have very different lives.
- Does it have a part that is lighter than the rest? The eye needs a point to look at.
- Is its end smooth? If it disappears suddenly, people always notice.

## Challenges

1. Make a smoke particle. Does it grow or shrink? Does it need white at the center? Would you use **Add** or **Transparency**?
2. Make a healing particle: green, calm, that does not turn.
3. Try another texture of the pack without changing the code. Which two values do you have to adjust?
