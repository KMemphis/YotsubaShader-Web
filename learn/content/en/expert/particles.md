---
title: Twenty thousand particles
summary: A buffer that remembers. Each thread moves one particle, and the next frame starts where this one ended.
order: 16
---

**The problem:** you want a whirl of energy with twenty thousand particles that turn, slow down and are born again. Moving twenty thousand objects on the processor and sending them to the GPU on every frame is too much.

**What is new in this chapter:** until now, each compute started from zero. Here the buffer **keeps** its numbers from one frame to the next.

## The idea

**What do I need?** To move each particle a little on every frame.

**And for that?** I need to know where it was and how fast it was going.

**And where do I store that?** In a buffer that nobody clears. Each thread always does the same:

1. **Reads** its particle.
2. **Changes** its numbers.
3. **Writes** the particle in the same cell.

The GPU can do this without conflicts, because each thread touches **only its own cell**. Nobody reads another one's.

## What a particle stores

```csharp title="Particle.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

// A particle takes 32 bytes: two vec4, with no gaps.
public struct Particle
{
    public vec4 Location;       // xyz: position, w: life it has left (from 1 to 0)
    public vec4 Speed;   // xyz: velocity, w: random number that does not change
}
```

**Why two `vec4` and not four named fields?** Because the GPU places data by rules. A `vec3` followed by a `float` can leave empty gaps depending on the language, and then your C# and your shader would read different places. With groups of four numbers there are never gaps. The fourth number is used for something else: here, the life.

## Moving a particle

The basic calculation has only two lines:

```csharp
velocity = velocity + force * dt;
position = position + velocity * dt;
```

`dt` is the time that passed since the previous frame. Without it, particles would go twice as fast on a monitor with 120 frames per second as on one with 60.

| Frames per second | `dt` | Movement per frame at speed 1 | Movement in one second |
| --- | --- | --- | --- |
| 60 | 0.0167 | 0.0167 | 1 |
| 120 | 0.0083 | 0.0083 | 1 |

## Giving shape to the movement

Pushing particles with forces is hard to control. There is an easier way: decide **what velocity a particle should have** at each place, and make it get closer to that.

For a whirl, the wanted velocity is the sum of three parts:

| Part | Direction | Effect |
| --- | --- | --- |
| Turning | Sideways, around the center | Faster when closer |
| Keeping the shape | Toward the radius for that height | Narrow in the middle and open at the top |
| Rising | Up | Each one at its own pace |

The damping uses `exp(-Damping * dt)`. You already know this curve: the result is the same with 60 and with 120 frames per second.

A **field of swirls** is added to that. If you push particles with normal noise, they pile up at some points and leave others empty. The trick is to use how the noise **changes** instead of the noise itself. That way, everything that enters a place also leaves it. It is called *curl noise*.

## Being born and dying

When its life reaches zero, the particle is not deleted. It is placed at the beginning again with life `1`. That way the buffer always has the same size, and nothing has to be created or destroyed.

The first frame needs care: the buffer starts full of zeros, and all the particles would be born at the same time, in a single wave. That is why, the first time, each one receives a random life.

```csharp title="MoveParticles.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct MoveSettings
{
    public float DeltaTime;
    public float Time;
    public float Strength;     // ui: 0..3 default 1
    public float Swirl;   // ui: 0..1 default 0.25
    public float Damping;      // ui: 0.5..12 default 4
}

public class MoveParticles
{
    [uniform, layout(0, 0)] protected MoveSettings Settings;
    [buffer, layout(0, 1)] protected Particle[] Particles;

    private static vec3 Spawn(int i, float lap)
    {
        float a = Noise.Random(new vec3(i, 1f, lap)) * 6.2832f;
        float r = 0.55f + 0.5f * Noise.Random(new vec3(i, 2f, lap));
        return new vec3(cos(a) * r, -0.95f + 0.15f * Noise.Random(new vec3(i, 3f, lap)), sin(a) * r);
    }

    // A field where all that enters a point also leaves it: the air turns, but never gathers.
    private vec3 Field(vec3 p)
    {
        vec3 q = p * 1.7f + new vec3(0f, -Settings.Time * 0.25f, 0f);
        float e = 0.12f;
        float a1 = Noise.Smooth(q + new vec3(0f, e, 0f)) - Noise.Smooth(q - new vec3(0f, e, 0f));
        float a2 = Noise.Smooth(q + new vec3(0f, 0f, e)) - Noise.Smooth(q - new vec3(0f, 0f, e));
        float a3 = Noise.Smooth(q + new vec3(e, 0f, 0f)) - Noise.Smooth(q - new vec3(e, 0f, 0f));
        return new vec3(a1 - a2, a2 - a3, a3 - a1) / (2f * e);
    }

    [ShaderStage(Stage.Compute)]
    [layout_local_size(64)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        int i = (int)id.X;
        Particle p = Particles[i];
        vec3 place = new vec3(p.Location.X, p.Location.Y, p.Location.Z);
        vec3 velocity = new vec3(p.Speed.X, p.Speed.Y, p.Speed.Z);
        float life = p.Location.W;
        float random = Noise.Random(new vec3(i, 7f, 3f));
        float dt = min(Settings.DeltaTime, 0.033f);

        if (life <= 0f)
        {
            // Its life is over: it is born again somewhere else on the ring.
            float lap = floor(Settings.Time * 10f);
            place = Spawn(i, lap);
            velocity = new vec3(0f);
            life = 1f;
            if (p.Speed.W == 0f)
            {
                // The buffer starts at zero. The first time they spread over the whole height, each with its own life.
                life = Noise.Random(new vec3(i, 9f, 5f));
                place = place + new vec3(0f, (1f - life) * 1.8f, 0f);
            }
        }

        // Each height has its radius: wide at the bottom, narrow in the middle and open at the top.
        float radius = length(new vec2(place.X, place.Z)) + 0.0001f;
        float wantedRadius = 0.28f + 0.75f * place.Y * place.Y + 0.22f * random;
        vec3 outward = new vec3(place.X, 0f, place.Z) / radius;
        vec3 side = new vec3(-outward.Z, 0f, outward.X);

        vec3 wanted = side * (0.55f / (radius + 0.2f)) + outward * ((wantedRadius - radius) * 3f) + new vec3(0f, 0.55f + random * 0.5f, 0f);
        wanted = wanted * Settings.Strength + Field(place) * Settings.Swirl;

        // Gets closer to the wanted velocity. With exp, the result does not depend on the frames per second.
        velocity = mix(wanted, velocity, exp(-Settings.Damping * dt));
        place += velocity * dt;
        life -= dt * (0.3f + 0.35f * Noise.Random(new vec3(i, 4f, 8f)));

        p.Location = new vec4(place, life);
        p.Speed = new vec4(velocity, random + 0.001f);
        Particles[i] = p;
    }
}
```

## Drawing them without a model

Each particle is a rectangle of six vertices. There is no vertex buffer. The ⟦Vertex⟧ method receives two numbers: which vertex it is and **which copy**. With the copy number it reads its particle, and with the vertex number it knows which corner it is.

```csharp title="DrawParticles.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct DrawSettings
{
    public float Scale;     // ui: 0.002..0.06 default 0.0065
    public float Trail;     // ui: 0..0.2 default 0.035
}

public struct ParticlePixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec2 Side;
    [location(1)] public vec3 Tone;
}

public struct ParticlePixelIn
{
    [location(0)] public vec2 Side;
    [location(1)] public vec3 Tone;
}

// No model: six vertices per particle. The position is read from the buffer that the compute wrote.
public class DrawParticles : Scene
{
    [uniform, layout(0, 1)] protected DrawSettings Settings;
    [buffer, layout(0, 2)] protected ImmutableArray<Particle> Particles;

    [ShaderStage(Stage.Vertex)]
    public ParticlePixel Vertex([gl_VertexIndex] int vertex, [gl_InstanceIndex] int which)
    {
        Particle p = Particles[which];
        float x = vertex == 1 || vertex == 2 || vertex == 4 ? 1f : -1f;
        float y = vertex == 2 || vertex == 4 || vertex == 5 ? 1f : -1f;

        vec3 place = new vec3(p.Location.X, p.Location.Y, p.Location.Z);
        vec3 velocity = new vec3(p.Speed.X, p.Speed.Y, p.Speed.Z);
        float life = p.Location.W;
        float scale = Settings.Scale * smoothstep(0f, 0.25f, life) * (1f - smoothstep(0.9f, 1f, life)) * (0.5f + p.Speed.W);

        // The rectangle stretches in the direction the particle moves and always faces the camera.
        vec3 advance = normalize(velocity + new vec3(0f, 0.0001f, 0f));
        vec3 width = normalize(cross(advance, ToCamera(place)));
        vec3 point = place + width * (x * scale) + advance * (y * (scale + length(velocity) * Settings.Trail));

        ParticlePixel o;
        o.Screen = Data.ViewProjection * new vec4(point, 1f);
        o.Side = new vec2(x, y);
        o.Tone = mix(new vec3(1f, 0.16f, 0.35f), new vec3(0.25f, 0.65f, 1f), smoothstep(-0.7f, 0.9f, place.Y)) * (0.4f + 0.8f * p.Speed.W);
        return o;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(ParticlePixelIn pixel)
    {
        float r = clamp(1f - dot(pixel.Side, pixel.Side), 0f, 1f);
        return new vec4(pixel.Tone * (r * r * 0.4f) + new vec3(r * r * r * r * 0.12f), 1f);
    }
}
```

The rectangle stretches in the direction of the movement. That is why fast particles look like lines and slow ones like dots. The width is calculated with `cross` between the movement and the direction of the camera, so that it always faces you.

![The whirl: twenty thousand particles, two shaders and no data sent from the processor](../../assets/expert/particulas.jpg)

## See it

1. Choose `MoveParticles`. In **Buffers**, set `Particles` to `20000`. In **Drawing**, set **Compute groups** to `313`, `1` and `1`, the calculation from the previous chapter.
2. Add `DrawParticles` with **Vertices** at `6`, **Instances** at `20000`, **Blending** at **Add** and without **Depth test**.
3. Press play and move `Strength`, `Swirl` and `Damping`.
4. Change `313` to `100`. Only the first 6400 move.

![Setting up the buffer and the instances, and moving the values](../../assets/expert/en/see-particles.mp4)

## In a game

- **Attacks:** change the wanted velocity and you have an explosion, a ring or a beam. The rest of the code is the same.
- **Rain and snow:** a particle that leaves the view of the camera comes back in on the other side.
- **Hitting the ground:** compare the height of the particle with the depth of the scene.

One limit you should know: the data is on the GPU. If your game needs to know in C# where each particle is, bringing it back takes several frames. For something that hurts the player, calculate that part on the processor.

## Challenges

1. Make the particles run away from a point that moves.
2. Turn the whirl into a sphere. Which part of the wanted velocity do you change?
3. Make them be born on the surface of a model. Which buffer would you need to read?

## Explain it yourself

Explain why two threads never get in each other's way in this compute, and what would happen if each particle needed to look at the others.
