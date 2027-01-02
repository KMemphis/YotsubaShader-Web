---
title: Rocks, snow and ice
summary: Make a rock with cuts, a cliff with copies of that rock, and a frozen waterfall. With a single setting, the shader takes the scene from winter to spring.
order: 26
part: Environments
---

**The problem:** you make a rock with a sphere and noise. You get a potato. You add more noise and you get a potato with bumps. Why doesn't it look like stone?

Because stone does not grow or swell: **it breaks**. A broken part is flat and ends in a hard edge. Today you make rocks by cutting, you cover them with snow and you freeze a waterfall.

![The frozen waterfall](../../assets/blender/rocks-icefall.jpg)

## Look before modeling

| Material | How it forms | What shape it has |
| --- | --- | --- |
| Rock | It breaks | Flat faces and hard edges |
| River stone | The water wears it down | Round, without edges |
| Snow | It falls from above | Soft, only on flat places |
| Hanging ice | Water that drips and freezes | Wide at the top, a point at the bottom |
| Frozen waterfall | Water that falls and freezes | Columns together, wider at the foot |

**What is this table for?** Each material needs a different tool. If you know how it forms, you already know how to model it: what breaks is cut, what falls is put on top.

![The three parts: gray rock, white snow and blue ice](../../assets/blender/rocks-parts.jpg)

## A rock with seven cuts

1. Add a `mesh cube` of 2.4 × 1.8 × 1.6 meters. Raise it `0.8` and name it `Rock`. With `Ctrl + A`, choose **All Transforms**.
2. Go in with `Tab` and select everything with `A`.
3. With `F3`, type `bisect`. Drag a line that cuts a corner.
4. Open the panel and check **Fill** and **Clear Outer**. The corner disappears and the hole is closed.
5. Repeat: `A`, `bisect` and another line. Blender remembers the two boxes.
6. Turn the view after every two cuts. Seven are enough.
7. Go out and add a **Bevel** of `0.05` with a single segment.

![Seven cuts turn a cube into a rock](../../assets/blender/clips/c26-rock.mp4)

**Why turn the view?** The cut goes in the direction you are looking. If you don't turn, all the cuts come out the same and the rock looks like a coin.

**How much should you cut?** Mix: two big cuts, three medium ones and two small ones. If they are all the same size, it looks like a die.

**Why such a small Bevel?** A real edge is always a little worn, and that strip catches the light. With one segment it looks broken. With five it would look like soap.

## A cliff with a single rock

1. Select the rock and press `Alt + D`, `X`, `2.2`.
2. Turn it with `R`, `Z`, `90` and make it bigger with `S`, `1.25`.
3. Do the same three more times. Put two copies on top, a little further back.
4. A small copy goes at the foot.

![Six rocks that are the same one](../../assets/blender/clips/c26-cliff.mp4)

**Can you tell it is the same one?** No, if each copy shows another side. That is why each one is turned. Our cliff uses more than thirty blocks, but with five different rocks you can already make one.

**Why do they go back as they go up?** A vertical wall falls down. Each level rests on the one below, and it also leaves a step where the snow fits.

**Why aren't they all at the same height?** The cliff broke in layers. Keep three levels you can recognize, but move each block a little.

## Snow falls from above

1. Select the rock, go in with `Tab` and press `3`.
2. Select the faces that look up.
3. Press `Shift + D` and `Esc`. The faces have been duplicated in place.
4. Press `P` and choose **Selection**. Now they are another object: name it `Snow` and remove its **Bevel**.
5. Add **Solidify** with **Thickness** `0.2` and **Offset** `1`.
6. Add **Remesh** with **Voxel Size** `0.05` and check **Smooth Shading**.
7. Add **Smooth** with **Repeat** `10`.

![The top faces become snow](../../assets/blender/clips/c26-snow.mp4)

| Modifier | What it does here |
| --- | --- |
| Solidify | Gives 20 centimeters of thickness |
| Remesh | Makes the mesh again with equal squares |
| Smooth | Rounds the edges |

**Why Remesh before Smooth?** `Smooth` moves points. The layer only had points at the corners, so there was nothing to round. `Remesh` creates hundreds.

**Which faces do you choose?** The ones that slope less than about 45 degrees. On the others, the snow slides off.

## The ice

A frozen waterfall is a curtain with columns.

1. Add a `mesh grid` of `12` by `16`. Turn it with `R`, `X`, `90`. In the `N` panel, give it 3 × 6 meters and raise it `3`.
2. Go in with `Tab` and press `2`. With `Alt + click`, select a vertical line.
3. With `Shift + Alt + click`, add every other line.
4. Press `G`, `Y`, `-0.35`. Now there are columns.
5. Select only two of them and pull them out a little more.
6. Go out, press `Ctrl + 2` and apply `shade smooth`.

![Every other line comes forward](../../assets/blender/clips/c26-fall.mp4)

**Why two thicker columns?** Where more water fell, more froze. If they are all the same, it looks like a cloth curtain.

Then widen the last rows: at the foot, the water splashed and the ice piled up.

**And the icicles?** They are cones with seven sides, with the point down. Put them where the snow ends: the sun melts it, the water reaches the edge and drips. Make groups of three to six with different lengths.

## With shaders: from winter to spring

You want the scene to thaw with a single setting. What does the shader need to know?

| Question | Where you store it |
| --- | --- |
| Is it ice? | Red of `Mask` |
| How much sky does it see? | Green, with the **Bake** of chapter 23 |
| Is it snow? | Blue |
| Is it an icicle? | In its UV |

**Why the UV?** There are no free channels left and an icicle uses no texture. In the **UV Editor**, move theirs with `G`, `X`, `2`. The shader checks whether `U` is greater than 1.5.

Export as `icefall.glb`. Create `Ice.cs`:

```csharp title="Ice.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct IceSettings
{
    public float Cold;      // ui: 0..1 default 1
    public float Depth;     // ui: 0..1 default 0.5
    public float Cracks;    // ui: 0..1 default 0.6
    public float Frost;     // ui: 0..1 default 0.4
    public float Sparkles;  // ui: 0..1 default 0.6
    public vec4 IceColor;   // ui: color default 0.16,0.5,0.62
}

public class Ice : Scene
{
    [uniform, layout(0, 1)]
    protected IceSettings Settings;

    // One meter in the viewer: 2 / 20.28.
    protected const float Meter = 0.09864f;

    protected static float Random(vec3 p)
    {
        return fract(sin(dot(p, new vec3(127.1f, 311.7f, 74.7f))) * 43758.5453f);
    }

    // Soft patches in space.
    protected static float Patches(vec3 p)
    {
        vec3 i = floor(p);
        vec3 f = fract(p);
        float x = f.X * f.X * (3f - 2f * f.X);
        float y = f.Y * f.Y * (3f - 2f * f.Y);
        float z = f.Z * f.Z * (3f - 2f * f.Z);
        float a = mix(Random(i), Random(i + new vec3(1f, 0f, 0f)), x);
        float b = mix(Random(i + new vec3(0f, 1f, 0f)), Random(i + new vec3(1f, 1f, 0f)), x);
        float c = mix(Random(i + new vec3(0f, 0f, 1f)), Random(i + new vec3(1f, 0f, 1f)), x);
        float d = mix(Random(i + new vec3(0f, 1f, 1f)), Random(i + new vec3(1f, 1f, 1f)), x);
        return mix(mix(a, b, y), mix(c, d, y), z);
    }

    protected static float Layers(vec3 p)
    {
        return Patches(p) * 0.5f + Patches(p * 2.3f) * 0.3f + Patches(p * 5.1f) * 0.2f;
    }

    // A direction of the viewer in the axes of Blender.
    protected static vec3 Axes(vec3 v)
    {
        return new vec3(v.X, -v.Z, v.Y);
    }

    // Thin lines: where the patch is worth exactly half.
    protected static float Crack(vec3 p)
    {
        float near = abs(Layers(p) - 0.5f);
        return smoothstep(0.03f, 0f, near);
    }

    // How frozen a point is. At the top the water falls fast and needs more cold.
    protected float Frozen(vec3 q)
    {
        float turn = 0.25f + 0.3f * Layers(q * 0.55f) + 0.02f * q.Z;
        return smoothstep(turn - 0.04f, turn + 0.04f, Settings.Cold * 1.1f - 0.1f);
    }

    protected static vec3 Sky(vec3 d)
    {
        vec3 high = new vec3(0.25f, 0.42f, 0.7f);
        vec3 low = new vec3(0.75f, 0.82f, 0.9f);
        return mix(low, high, Saturate(d.Z * 1.3f));
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        // 1. When it thaws, the snow of the rocks sinks and the icicles go into the wall.
        VertexIn copy = vertex;
        float warmth = 1f - smoothstep(0.2f, 0.6f, Settings.Cold);
        float high = vertex.Position.Y / Meter + 3.295f;
        float snow = step(0.5f, vertex.Color.Z) * step(0.75f, high);
        float icicle = step(1.5f, vertex.Uv.X);
        copy.Position = vertex.Position + new vec3(0f, -0.45f * snow, -1.1f * icicle) * (warmth * Meter);
        return Place(copy);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // 2. The point in meters, the directions and what you have painted.
        vec3 P = pixel.Point;
        vec3 q = Axes(P) / Meter + new vec3(-0.071f, -2.316f, 3.295f);
        vec3 n = normalize(Axes(pixel.Normal));
        vec3 eye = Axes(ToCamera(P));
        vec3 light = Axes(ToLightSource());
        float isIce = step(0.5f, pixel.Color.X);
        float air = pixel.Color.Y;
        float isSnow = smoothstep(0.35f, 0.65f, pixel.Color.Z);
        float cold = smoothstep(0.1f, 0.7f, Settings.Cold);
        float grain = Patches(q * 9f);
        vec3 sun = new vec3(1.45f, 1.36f, 1.2f);
        vec3 sky = new vec3(0.42f, 0.55f, 0.75f);
        vec3 result = new vec3(0f, 0f, 0f);

        if (isIce > 0.5f)
        {
            // 5. The ice. Look at three layers below the surface.
            float pool = step(0.9f, n.Z);
            float wrinkle = Patches(q * 3f) - 0.5f;
            vec3 m = normalize(n + new vec3(wrinkle, wrinkle * 0.6f, -wrinkle) * 0.12f);
            vec3 inside = refract(-eye, m, 0.76f);
            vec3 color = Three(Settings.IceColor);
            float veins = 0f;
            float bubbles = 0f;
            float weight = 1f;
            for (int i = 0; i < 3; i++)
            {
                float depth = (i + 0.3f) * 0.45f * (0.2f + Settings.Depth * 1.6f);
                vec3 r = q + inside * depth;
                veins = veins + Crack(r * 0.75f + new vec3(i * 7f, i * 3f, 0f)) * weight;
                bubbles = bubbles + smoothstep(0.62f, 0.85f, Patches(new vec3(r.X * 6f, r.Y * 6f, r.Z * 1.6f))) * weight;
                weight = weight * 0.55f;
            }
            float clouds = Layers((q + inside * 0.5f) * new vec3(1.3f, 1.3f, 0.35f));
            float rim = pow(1f - Saturate(dot(m, eye)), 3f);
            vec3 deep = color * mix(0.42f, 0.18f, Settings.Depth);
            vec3 pale = color * 1.1f + new vec3(0.25f, 0.28f, 0.28f);
            vec3 body = mix(deep, pale, smoothstep(0.2f, 0.85f, clouds) * 0.7f + rim * 0.25f);
            body = body + new vec3(0.5f, 0.6f, 0.62f) * (veins * Settings.Cracks * 0.5f) + new vec3(0.3f, 0.36f, 0.38f) * (bubbles * 0.35f);
            float behind = pow(max(dot(-light, eye), 0f), 3f);
            vec3 ice = body * (sun * (0.35f + 0.5f * max(dot(m, light), 0f)) + sky * 0.6f) * (0.45f + 0.55f * air) + color * (behind * 0.8f);
            float white = smoothstep(0.75f - Settings.Frost * 0.75f, 1f - Settings.Frost * 0.45f, Layers(q * 1.1f) * 0.7f + grain * 0.25f + (1f - pool) * m.Z * 0.5f);
            vec3 layer = new vec3(0.78f, 0.84f, 0.9f) * (sun * (0.25f + 0.5f * max(dot(n, light), 0f)) + sky * 0.4f);
            ice = mix(ice, layer, white * 0.8f);

            // 6. The water that is there when it is not frozen: it falls in the waterfall and moves in the pond.
            float fall = Data.Time * 5f;
            float strips = Patches(new vec3(q.X * 7f, 1f, q.Z * 1.1f + fall)) * 0.6f + Patches(new vec3(q.X * 17f, 4f, q.Z * 2.3f + fall * 1.6f)) * 0.4f;
            float foam = smoothstep(0.35f, 0.75f, strips + 0.25f * smoothstep(1.2f, 0f, q.Z));
            vec3 falling = mix(new vec3(0.1f, 0.25f, 0.3f), new vec3(0.85f, 0.92f, 0.95f), foam);
            float ripple = Patches(new vec3(q.X * 1.5f, q.Y * 1.5f + Data.Time * 0.5f, Data.Time * 0.4f)) - 0.5f;
            vec3 w = normalize(new vec3(ripple * 0.18f, ripple * 0.12f, 1f));
            float mirrorAmount = 0.03f + 0.97f * pow(1f - Saturate(dot(w, eye)), 5f);
            vec3 still = mix(new vec3(0.03f, 0.1f, 0.11f), Sky(reflect(-eye, w)), mirrorAmount);
            float splash = smoothstep(3.2f, 0.6f, length(new vec3(q.X + 0.1f, (q.Y + 1.4f) * 1.3f, 0f))) * foam;
            vec3 waterfall = falling * (sun * 0.45f + sky * 0.5f);
            vec3 pond = still + new vec3(0.5f, 0.55f, 0.58f) * splash;
            vec3 water = mix(waterfall, pond, pool);

            // 7. Each point freezes at its own moment.
            float frozen = Frozen(q);
            result = mix(water, ice, frozen);
            vec3 halfway = normalize(light + eye);
            float shine = pow(max(dot(m, halfway), 0f), 140f) * 1.6f * (1f - white * 0.8f);
            float reflected = (0.03f + 0.6f * pow(1f - Saturate(dot(m, eye)), 5f)) * frozen * (1f - white);
            vec3 seen = Sky(reflect(-eye, m));
            result = mix(result, seen, reflected) + sun * shine;
        }
        else
        {
            // 3. The rock: layers, cracks and grain. Its relief comes from comparing neighboring places.
            float high = Layers(new vec3(q.X * 0.7f, q.Y * 0.7f, q.Z * 2.1f)) + Layers(q * 2.4f) * 0.5f;
            float stepX = Layers(new vec3(q.X * 0.7f + 0.06f, q.Y * 0.7f, q.Z * 2.1f)) + Layers(q * 2.4f + new vec3(0.2f, 0f, 0f)) * 0.5f - high;
            float stepZ = Layers(new vec3(q.X * 0.7f, q.Y * 0.7f, q.Z * 2.1f + 0.18f)) + Layers(q * 2.4f + new vec3(0f, 0f, 0.2f)) * 0.5f - high;
            vec3 m = normalize(n - new vec3(stepX, 0f, stepZ) * 2.2f);
            vec3 rock = mix(new vec3(0.11f, 0.11f, 0.13f), new vec3(0.36f, 0.33f, 0.31f), smoothstep(0.45f, 1f, high));
            rock = rock * (0.8f + 0.35f * grain);

            // 4. The frost sticks to what looks up and to the edges. And the snow covers the rest.
            float sticks = Saturate(m.Z * 0.9f + 0.25f) * (0.5f + grain) + Layers(q * 1.7f) * 0.5f;
            float frost = smoothstep(1.25f - Settings.Frost, 1.55f - Settings.Frost, sticks) * cold;
            rock = mix(rock, new vec3(0.45f, 0.5f, 0.58f), frost * 0.7f);
            float ground = step(q.Z, 0.95f) * isSnow;
            vec3 soil = mix(new vec3(0.12f, 0.15f, 0.05f), new vec3(0.2f, 0.15f, 0.09f), smoothstep(0.4f, 0.65f, Layers(q * 0.8f)));
            float stays = mix(1f, Frozen(q + new vec3(3f, 5f, 0f)), ground) * isSnow;
            soil = soil * (0.6f + 0.7f * grain);
            vec3 under = mix(rock, soil, ground);
            vec3 color = mix(under, new vec3(0.5f, 0.55f, 0.64f), stays);
            m = normalize(mix(m, n + new vec3(grain - 0.5f, 0.5f - grain, 0f) * 0.1f, isSnow));
            float direct = max(dot(m, light), 0f);
            vec3 bounce = new vec3(0.35f, 0.55f, 0.95f) * (stays * 0.16f * (1f - direct));
            result = color * (sun * direct * (0.3f + 0.7f * air) + sky * (0.35f + 0.5f * air) * (0.6f + 0.4f * m.Z) + bounce);

            // 8. The sparkles of the snow: crystals that look exactly at you.
            vec3 cell = floor(q * 38f);
            vec3 crystal = normalize(new vec3(Random(cell) - 0.5f, Random(cell + new vec3(3f, 1f, 7f)) - 0.5f, Random(cell + new vec3(9f, 4f, 2f)) - 0.1f));
            float sparkle = pow(max(dot(crystal, normalize(light + eye)), 0f), 90f) * (stays + frost * 0.5f);
            result = result + new vec3(1.6f, 1.7f, 1.9f) * (sparkle * Settings.Sparkles);
        }

        return new vec4(pow(result, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

**Why does the ice look deep if it is a thin curtain?** Because the shader looks inside. `refract` bends the ray of the camera as it goes in. Then the ray moves forward three times, and at each stop it asks whether there is a crack. The cracks inside move less than the ones outside when you turn, and that is understood as depth.

| Part | What it does |
| --- | --- |
| 1 | Without cold, the snow sinks and the icicles go into the wall |
| 3 | Rock in almost horizontal layers |
| 4 | The frost sticks to what looks up |
| 5 | Three stops inside the ice, each one weaker |
| 6 | The water that was there before: it falls and makes foam |
| 7 | Each point changes at its own moment |
| 8 | Crystals that shine only when they look at you |

**Why not mix water and ice at once in the whole scene?** It would be a video fade. Here each point has its **turn**: a number taken from a soft patch. When `Cold` goes over that number, the point freezes. The ice moves forward in islands that join.

**Why does the snow have blue shadows?** The light of the sun doesn't get there, but the light of the sky does, and the sky is blue.

![Without cold, halfway and with a lot of frost](../../assets/blender/rocks-thaw.jpg)

### Look at it

1. Choose **Ice** and drag `icefall.glb`.
2. Lower `Cold` slowly to 0. Look for what thaws first.
3. Raise it to 1 again. Get close to the ice and turn the view.
4. Move `Depth` and `Cracks`.
5. Raise `Frost` and `Sparkles`.
6. Change `IceColor` to a dull green. It looks like a lake with algae.

![Winter goes away and comes back](../../assets/blender/en/see-rocks.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The rock is hollow | **Fill** is missing | Check it in the Bisect panel |
| The wrong side disappears | You dragged the other way round | Use **Clear Inner** instead of **Clear Outer** |
| The snow floats | **Offset** is positive, but the faces are flipped | `Shift + N` in edit mode |
| Blender is very slow | **Voxel Size** is too small | Start with `0.1` |
| The ice looks like blue plastic | A single color, with nothing inside | Raise `Depth` and `Cracks` |
| The snow is burnt out | Its color is almost 1 and you also light it | A white of 0.5 with sun already looks white |

## Challenges

1. Make a river stone with the same cuts: add **Remesh** and **Smooth** at the end.
2. Make an ice cave: the curtain inside an arch of rocks.
3. Animate `Cold` with `sin(Time)` so that the year repeats.
4. Change the order of the thaw: make it start at the bottom. Hint: the height is `q.Z`.

## Files

- [icefall.blend](/assets/blender/files/icefall.blend): the whole scene.
- [icefall.glb](/assets/blender/files/icefall.glb): for the viewer.

## Explain it yourself

They ask you for a split log, a dune and a melted candle. How did each thing form, and which tool would you use to start?
