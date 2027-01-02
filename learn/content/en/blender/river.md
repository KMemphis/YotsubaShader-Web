---
title: Ponds, rivers and waterfalls
summary: Put water in a riverbed, draw a waterfall that falls as it does in real life and store the depth and the current in the model. With that data, the shader makes water that flows, shows the bottom and raises foam.
order: 31
part: Environments
---

**The problem:** you put a blue plane in the riverbed. It is flat, all the same color and it ends at the shore in a perfect line. It looks like plastic. What is the water missing?

It is missing two things: **how much water there is under** each point and **where it is going**. Depth gives you the color, the bottom and the foam on the shore. The current gives you the movement.

![A river that falls and reaches a pond](../../assets/blender/river-view.jpg)

## Look at real water

| What you see | Why it happens | What data it needs |
| --- | --- | --- |
| You see the bottom at the shore; in the middle you don't | The more water, the less light gets there | Depth |
| A white line on the shore and on the rocks | The water hits them there | Almost zero depth |
| The river has streaks and the pond doesn't | Fast water stretches | Current |
| Far away it reflects the sky; at your feet it doesn't | It depends on the angle you look from | None, the shader knows it |

Today you prepare the first two pieces of data in Blender. The shader does the rest.

## A level for the water

Open `river.blend`. It is a piece of the valley with the riverbed already dug, as in the chapter on terrain. Turn off the eye of **Water** and **Waterfall**: you are going to make them yourself.

1. Add a `mesh grid` of `90` by `130` with **Size** `36`. Stretch it with `S`, `Y`, `1.44`. Name it `Water`.
2. Raise it with `G`, `Z`. The water floods the meadow.
3. Lower it. The pond shrinks and rocks appear.
4. Leave it at `0`, where the riverbed fills up well.

![The terrain decides the shape of the shore](../../assets/blender/clips/c31-surface.mp4)

**Why don't I draw the shore?** It is already drawn: it is where the terrain cuts the plane. What is left over is under the ground and you can't see it. If you change the terrain, the shore changes by itself.

**Why so many divisions?** Each vertex is going to store its depth and its current. With a vertex every 40 centimeters, the shader can tell the shore from the middle.

When you finish, delete the faces that are under the ground. You can't see them, but they have a cost.

The upper river is another plane like this one, nine meters higher.

## The waterfall: how things fall

If you make the waterfall straight, it looks like a curtain. The water goes forward and, as it falls, it goes faster and faster. How far down does it go at each moment?

| Moment | Goes forward | Goes down in that moment | Total |
| --- | --- | --- | --- |
| 1 | 0.45 m | 0.36 m | 0.36 m |
| 2 | 0.45 m | 1.08 m | 1.44 m |
| 3 | 0.45 m | 1.80 m | 3.24 m |
| 4 | 0.45 m | 2.52 m | 5.76 m |
| 5 | 0.45 m | 3.24 m | 9 m |

It always goes forward the same, but each time it goes further down: one time, three times, five, seven and nine times 0.36. That is how everything falls in real life, also a ball or a jump of your character.

1. Put a plane of `4.6` by `1` at the edge of the upper river.
2. In edit mode, select the front side.
3. Extrude it five times. Each time, `E`, `Y`, `-0.45` and then `G`, `Z` with the number in the table.
4. Leave edit mode, press `Ctrl + 2` to smooth it and apply `shade smooth`.

![Five equal steps forward, each time further down](../../assets/blender/clips/c31-fall.mp4)

The `V` of the waterfall holds the meters that the water has gone down, and the `U`, the width. The file has two sheets, one in front of the other, so that it looks thick.

## The depth

How does a vertex of the water know how far away the bottom is? It sends a ray downwards and measures how far it goes before it hits something.

1. On `Water`, create a group of nodes. Drop `store named attribute` and add `combine color`.
2. Add `object info` with **Ground**, and `raycast`. Take **Geometry** to **Target Geometry**.
3. Take **Hit Distance** to a `map range`, with **From Min** `4` and **From Max** `7`.
4. Add `position` and `vector math add`, with `4` in the last field. Take it to **Source Position**.
5. Take the result of **Map Range** to blue. Store the color with the name `Color`.

![One ray per vertex measures the bottom](../../assets/blender/clips/c31-depth.mp4)

**Why does the ray start four meters higher?** The plane continues under the ground. If the ray started there, it wouldn't hit anything and Blender would say that the bottom is very far away. Starting from above, it always hits something: the bottom, the shore or a rock.

| The ray hits at | It means | Blue |
| --- | --- | --- |
| Less than 4 m | There is earth or a rock above | 0 |
| 4 m | Right at the shore | 0 |
| 5.5 m | A meter and a half of water | 0.5 |
| 7 m or more | Three meters or more | 1 |

In `river.blend`, the ray also sees the rocks. That is why they will have foam around them later.

## The current

The current is an arrow at each point. You don't need to paint it: draw a curve along the middle of the river, in the direction of the water. It is in the file and its name is `Current`.

Each vertex looks for the nearest point of the curve and copies its direction.

1. Add `object info` with **Current**, and `curve to points` with **Length** `0.5`.
2. Add `sample nearest`. The points go in and it says which one is the nearest.
3. Add `sample index` of type **Vector**. The points go in, **Tangent** into **Value** and **Index** into **Index**.
4. Add `vector math multiply add` and put `0.5` in its six fields.
5. With `separate xyz`, take X to red and Y to green.

![Each point of the water copies the direction of the curve](../../assets/blender/clips/c31-flow.mp4)

**Why do I multiply by 0.5 and add 0.5?** A direction goes from −1 to 1, and a color, from 0 to 1. This way −1 becomes 0, 0 becomes 0.5 and 1 stays at 1. The shader does the same sum backwards.

| Direction X | `× 0.5` | `+ 0.5` | In the shader: `(c − 0.5) × 2` |
| --- | --- | --- | --- |
| −1 | −0.5 | 0 | −1 |
| 0 | 0 | 0.5 | 0 |
| 1 | 0.5 | 1 | 1 |

In the file there is one more step: the further a point is from the curve, the shorter its arrow. That is why the water runs in the middle and is almost still at the edges of the pond.

## With shaders: water that flows

The whole number of `U` still says what each thing is. To the plants and the ground of the Geometry Nodes chapter you add 10 water, 11 waterfall, 12 cut of the water, 13 drops and 14 lily pads.

Export it as `river.glb` and create `River.cs`:

```csharp title="River.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace BlenderShaders;

public struct RiverSettings
{
    public float Current;    // ui: 0..2 default 1
    public float Waves;      // ui: 0..1 default 0.5
    public float Foam;       // ui: 0..1 default 0.7
    public float Clarity;    // ui: 0..1 default 0.6
    public float Wind;       // ui: 0..1 default 0.4
    public vec4 WaterColor;  // ui: color default 0.03,0.22,0.24
}

public class River : Scene
{
    [uniform, layout(0, 1)]
    protected RiverSettings Settings;

    // One meter in the viewer: 2 / 54.876.
    protected const float Meter = 0.03645f;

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

    // A twig with eight leaves, as in the chapter on trees.
    protected static float Twig(vec2 uv)
    {
        float x = uv.X * 2f - 1f;
        float y = uv.Y * 2f - 1f;
        float best = 0.018f - abs(y) - max(x - 0.5f, 0f);
        for (int i = 0; i < 8; i++)
        {
            float side = (i % 2 == 0) ? 1f : -1f;
            float turnAngle = (i == 7) ? 0f : side * (1.05f - i * 0.06f);
            float fromX = x + 0.86f - i * 0.2f;
            float a = (fromX * cos(turnAngle) + y * sin(turnAngle)) / 0.6f;
            float b = abs(y * cos(turnAngle) - fromX * sin(turnAngle));
            float leaf = (a > 0f && a < 1f) ? 0.2f * sin(3.1416f * pow(a, 0.75f)) - b : -1f;
            best = max(best, leaf);
        }
        return best;
    }

    // Teeth on both sides of a rib: it works for the pine and for the fern.
    protected static float Teeth(vec2 uv, float times)
    {
        float y = abs(uv.Y * 2f - 1f);
        float stripe = abs(fract(uv.X * times - y * 2f) - 0.5f) * 2f;
        float edge = (0.97f - 0.7f * uv.X) * (0.5f + 0.5f * stripe);
        return min(edge - y, 1f - uv.X - 0.1f * stripe);
    }

    // The ground seen from above: earth and stones. It works for the shore and for the bottom of the water.
    protected static vec3 Bed(vec3 q)
    {
        float grain = Patches(new vec3(q.X * 3.2f, q.Y * 3.2f, 1f));
        float pebble = smoothstep(0.55f, 0.75f, Patches(new vec3(q.X * 1.7f, q.Y * 1.7f, 5f)));
        vec3 sand = mix(new vec3(0.24f, 0.18f, 0.11f), new vec3(0.5f, 0.4f, 0.27f), grain);
        return mix(sand, new vec3(0.33f, 0.33f, 0.32f) * (0.7f + 0.5f * grain), pebble);
    }

    // Two noises that move with the current. When one of them has stretched too much, the other one takes over.
    protected static float Drag(vec2 p, vec2 flow, float t)
    {
        float a = fract(t);
        float b = fract(t + 0.5f);
        vec2 pa = p - flow * a;
        vec2 pb = p - flow * b;
        float na = Layers(new vec3(pa.X, pa.Y, floor(t) * 3.7f));
        float nb = Layers(new vec3(pb.X, pb.Y, floor(t + 0.5f) * 3.7f + 50f));
        return mix(na, nb, abs(a * 2f - 1f));
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        float kind = floor(vertex.Uv.X);
        vec3 q = Axes(vertex.Position) / Meter;
        float t = Data.Time;

        // 1. The water goes up and down a little. At the shore, almost nothing.
        if (kind > 9.5f && kind < 10.5f)
        {
            float deepHere = vertex.Color.Z;
            float wave = sin(q.X * 1.3f + t * 1.7f) * 0.5f + sin(q.X * 0.6f - q.Y * 1.1f + t * 1.2f) * 0.5f;
            q = q + new vec3(0f, 0f, wave * 0.07f * Settings.Waves * smoothstep(0f, 0.3f, deepHere));
        }

        // 2. The drops come from where the water lands, go up and fall again. Each one at its own time.
        if (kind > 12.5f && kind < 13.5f)
        {
            float life = fract(t * (0.7f + 0.4f * vertex.Color.Y) * (0.4f + 0.6f * Settings.Current) + vertex.Color.Z);
            float rise = (2.2f + 2.6f * vertex.Color.Y) * life - 5.2f * life * life;
            q = q + new vec3((vertex.Color.X - 0.5f) * 2.4f * life, -2.2f * vertex.Color.Y * life, rise);
        }

        // 3. The wind moves the plants.
        float flexible = (kind < 7.5f) ? vertex.Color.X : 0f;
        float gust = Patches(new vec3(q.X * 0.16f - t * 0.7f, q.Y * 0.16f, t * 0.1f));
        float strength = Settings.Wind * (0.2f + gust * gust * 1.6f);
        float phase = q.X * 0.8f + q.Y * 0.6f;
        float bend = flexible * strength * (0.22f + 0.16f * sin(t * 2.4f + phase));
        vec3 r = q + new vec3(bend, bend * 0.3f, flexible * strength * 0.1f * sin(t * 3.1f + phase * 1.7f));

        VertexIn copy = vertex;
        copy.Position = new vec3(r.X, r.Z, -r.Y) * Meter;
        return Place(copy);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float kind = floor(pixel.Uv.X);
        vec2 uv = new vec2(fract(pixel.Uv.X), pixel.Uv.Y);
        float number = pixel.Color.Z;
        float tip = pixel.Color.X;

        vec3 P = pixel.Point;
        vec3 q = Axes(P) / Meter + new vec3(-0.882f, 0.728f, 7.032f);
        vec3 n = normalize(Axes(pixel.Normal));
        vec3 eye = Axes(ToCamera(P));
        vec3 light = Axes(ToLightSource());
        float patch = Layers(new vec3(q.X * 0.3f, q.Y * 0.3f, 2f));
        float grain = Patches(q * 3.5f);
        vec3 young = new vec3(0.24f, 0.36f, 0.07f);
        vec3 old = new vec3(0.1f, 0.2f, 0.05f);
        vec3 meadow = mix(old, young, smoothstep(0.3f, 0.7f, patch));

        float tone = fract(number * 7.3f) - 0.5f;
        float bright = fract(number * 13.7f) - 0.5f;
        vec3 varied = new vec3(1f + tone * 0.7f, 1f + tone * 0.15f, 1f - tone * 0.3f) * (1f + bright * 0.45f);

        vec3 color = new vec3(0f, 0f, 0f);
        float through = 0f;
        float open = pixel.Color.Y;
        vec3 own = new vec3(0f, 0f, 0f);
        float solid = 1f;

        // 4. The plants, as in the previous chapters.
        if (kind < 0.5f)
        {
            float leaf = Twig(new vec2(fract(uv.X * 2f), fract(uv.Y * 2f)));
            if (leaf < 0f) { discard(); }
            color = new vec3(0.15f, 0.3f, 0.055f) * varied;
            through = 0.5f;
        }
        else if (kind < 1.5f)
        {
            color = meadow * (0.45f + 0.8f * tip);
            through = 0.4f * tip;
        }
        else if (kind < 2.5f)
        {
            color = (uv.X < 0.25f) ? new vec3(0.8f, 0.8f, 0.82f) : new vec3(0.7f, 0.06f, 0.03f);
            through = 0.4f;
        }
        else if (kind < 3.5f)
        {
            float needle = Teeth(uv, 9f);
            if (needle < 0f) { discard(); }
            color = new vec3(0.04f, 0.13f, 0.065f) * varied;
            through = 0.15f;
        }
        else if (kind < 5.5f)
        {
            float groove = Patches(new vec3(uv.X * 14f, uv.Y * 2f, 1f));
            vec3 bark = mix(new vec3(0.07f, 0.05f, 0.04f), new vec3(0.28f, 0.2f, 0.15f), groove);
            vec3 white = mix(new vec3(0.6f, 0.58f, 0.53f), new vec3(0.1f, 0.09f, 0.08f), smoothstep(0.62f, 0.7f, Patches(new vec3(uv.X * 4f, uv.Y * 11f, 2f))));
            color = (kind < 4.5f) ? bark : white;
        }
        else if (kind < 6.5f)
        {
            float layer = Layers(new vec3(q.X * 0.8f, q.Y * 0.8f, q.Z * 2.6f));
            vec3 stone = mix(new vec3(0.2f, 0.19f, 0.18f), new vec3(0.5f, 0.47f, 0.43f), layer);
            vec3 moss = new vec3(0.14f, 0.22f, 0.05f);
            color = mix(stone, moss, smoothstep(0.6f, 0.95f, n.Z + layer * 0.4f - 0.2f) * 0.8f);
        }
        else if (kind < 7.5f)
        {
            float frond = Teeth(uv, 11f);
            if (frond < 0f) { discard(); }
            color = new vec3(0.13f, 0.32f, 0.07f) * varied;
            through = 0.5f;
        }
        else if (kind < 8.5f)
        {
            // 5. The ground: rock where it is steep and wet sand next to the water.
            float steep = 1f - n.Z + (patch - 0.5f) * 0.1f;
            vec3 rock = mix(new vec3(0.2f, 0.19f, 0.18f), new vec3(0.48f, 0.45f, 0.41f), Layers(new vec3(q.X * 0.5f, q.Y * 0.5f, q.Z * 1.9f)));
            vec3 earth = Bed(q);
            vec3 grass = meadow * (0.6f + 0.3f * grain);
            vec3 flatGround = mix(grass, earth, smoothstep(0.35f, 0.65f, uv.X + (grain - 0.5f) * 0.4f));
            color = mix(flatGround, rock, smoothstep(0.2f, 0.34f, steep));
            float wet = smoothstep(0.45f, 0.02f, min(abs(q.Z), abs(q.Z - 9f)));
            color = color * (1f - 0.45f * wet);
        }
        else if (kind < 9.5f)
        {
            color = mix(new vec3(0.13f, 0.08f, 0.05f), new vec3(0.28f, 0.19f, 0.12f), Layers(new vec3(q.X, q.Y, q.Z * 3f)));
        }
        else if (kind < 10.5f)
        {
            // 6. The water. The current and the depth come from the model.
            vec2 flow = new vec2(pixel.Color.X - 0.5f, pixel.Color.Y - 0.5f) * 2f;
            float strength = length(flow);
            float deep = pixel.Color.Z * 3f;
            float t = Data.Time * 0.55f * max(Settings.Current, 0.15f);
            vec2 p = new vec2(q.X, q.Y);
            vec2 carried = flow * 2.6f + new vec2(0.25f, 0.1f);
            float h = Drag(p * 0.9f, carried, t);
            float hx = Drag((p + new vec2(0.12f, 0f)) * 0.9f, carried, t);
            float hy = Drag((p + new vec2(0f, 0.12f)) * 0.9f, carried, t);
            float ripple = (0.12f + 0.5f * strength) * (0.3f + 1.4f * Settings.Waves);
            vec3 nWater = normalize(new vec3((h - hx) / 0.12f * ripple, (h - hy) / 0.12f * ripple, 1f));

            // 7. The bottom: the same ground, moved by the ripples and tinted according to the depth.
            vec3 seen = new vec3(q.X - nWater.X * deep * 0.8f, q.Y - nWater.Y * deep * 0.8f, 0f);
            vec3 bottom = Bed(seen) * 0.8f;
            float lightNet = pow(1f - abs(Patches(new vec3(seen.X * 1.6f, seen.Y * 1.6f, Data.Time * 0.6f)) * 2f - 1f), 6f);
            bottom = bottom * (1f + 1.2f * lightNet * smoothstep(1.6f, 0.2f, deep));
            float murky = 1f - exp(-deep * mix(3.2f, 0.5f, Settings.Clarity));
            vec3 inside = mix(bottom, Three(Settings.WaterColor), murky);

            // 8. The reflection of the sky: little if you look down, a lot if you look sideways.
            float side = pow(1f - Saturate(dot(nWater, eye)), 4f);
            vec3 bounced = reflect(-eye, nWater);
            vec3 skyWater = mix(new vec3(0.5f, 0.62f, 0.72f), new vec3(0.16f, 0.32f, 0.55f), Saturate(bounced.Z));
            float glint = pow(Saturate(dot(bounced, light)), 160f);

            // 9. The foam: at the shore, around the rocks, where it runs and where the waterfall lands.
            float edge = smoothstep(0.24f, 0.02f, deep + (h - 0.5f) * 0.5f);
            float fast = smoothstep(0.55f, 0.72f, h) * smoothstep(0.55f, 0.95f, strength) * 0.6f;
            float falls = smoothstep(0.95f - uv.X * 1.1f, 1.05f - uv.X * 0.8f, h + 0.25f);
            float whiteness = Saturate(edge * 0.7f + fast + falls * smoothstep(0.02f, 0.3f, uv.X)) * Settings.Foam * 1.3f;
            whiteness = Saturate(whiteness);

            own = mix(inside, skyWater, 0.06f + 0.75f * side) + new vec3(1.6f, 1.45f, 1.1f) * glint;
            own = mix(own, new vec3(0.85f, 0.9f, 0.92f), whiteness);
            solid = 0f;
        }
        else if (kind < 11.5f)
        {
            // 10. The waterfall: stretched streaks that go down faster and faster.
            float down = pixel.Color.Z;
            float along = 1f - pixel.Uv.Y;
            float runs = along - Data.Time * 5.5f * Settings.Current * 0.8f;
            float stripe = Patches(new vec3(uv.X * 16f, runs * 0.55f, 1f)) * 0.6f + Patches(new vec3(uv.X * 41f, runs * 1.1f, 7f)) * 0.4f;
            float whiteness = smoothstep(0.62f - down * 0.3f, 0.8f - down * 0.25f, stripe + down * 0.18f);
            float edge = min(uv.X, 1f - uv.X) * 5f;
            if (edge + stripe < 0.75f || (down > 0.06f && stripe < 0.27f)) { discard(); }
            vec3 water = mix(Three(Settings.WaterColor) * 1.6f, new vec3(0.3f, 0.5f, 0.58f), 0.5f);
            own = mix(water, new vec3(0.9f, 0.95f, 0.97f), whiteness * (0.35f + 0.65f * Settings.Foam));
            solid = 0f;
        }
        else if (kind < 12.5f)
        {
            own = mix(Three(Settings.WaterColor) * 0.45f, Three(Settings.WaterColor) * 1.3f, smoothstep(-2f, 0f, q.Z - ((q.Z > 5f) ? 9f : 0f)));
            solid = 0f;
        }
        else if (kind < 13.5f)
        {
            own = new vec3(0.9f, 0.95f, 0.97f);
            solid = 0f;
        }
        else
        {
            color = mix(new vec3(0.1f, 0.26f, 0.07f), new vec3(0.24f, 0.42f, 0.1f), uv.X) * (0.8f + 0.5f * number);
            through = 0.2f;
        }

        // 11. The light of what is not water.
        vec3 sun = new vec3(1.6f, 1.4f, 1.05f);
        vec3 sky = new vec3(0.42f, 0.55f, 0.72f);
        float direct = Saturate(dot(n, light) * (1f - through * 0.4f) + through * 0.4f);
        float behind = pow(max(dot(-light, eye), 0f), 2f);
        vec3 result = color * (sun * (direct * open) + sky * (0.22f + 0.45f * open)) + color * new vec3(1.5f, 1.3f, 0.6f) * (behind * through * open);
        result = result * solid + own;
        return new vec4(pow(result, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

| Part | What it does |
| --- | --- |
| 1 | Raises and lowers the water; at the shore, almost nothing |
| 2 | Throws the drops, with the same fall as the waterfall |
| 6 | Moves the noise with the current and gets the ripples from it |
| 7 | Draws the bottom inside the water |
| 8 | Reflects the sky |
| 9 | Puts foam on the shore, where it is fast and where the waterfall lands |
| 10 | Draws the streaks of the waterfall |

### Moving a drawing with the current

The easy way is to subtract `flow * time` from the position. It works for a few seconds. Then, as each point goes at a different speed, the drawing stretches until it breaks.

`Drag` fixes it with two drawings. Each one moves for a while, goes back to the start and begins again. When one of them is about to go back, you only see the other one:

| `fract(t)` | First drawing | Second drawing |
| --- | --- | --- |
| 0 | It has just gone back: hidden | Fully visible |
| 0.25 | Half visible | Half visible |
| 0.5 | Fully visible | It has just gone back: hidden |
| 0.75 | Half visible | Half visible |

The jump always happens when that drawing is hidden.

### The bottom without transparency

Transparent water brings problems: you have to sort what you draw and it costs more. Here you don't need it. The ground is painted by a function, `Bed`, so the water calls that same function and paints the bottom itself.

Then it tints it according to the depth with `1f - exp(-deep * ...)`:

| Depth | With clear water | With murky water |
| --- | --- | --- |
| 0 m | 0 | 0 |
| 0.5 m | 0.22 | 0.80 |
| 1 m | 0.39 | 0.96 |
| 3 m | 0.78 | 1 |

A 0 shows the whole bottom. A 1 only shows the color of the water. It never goes above 1, no matter how much water there is.

![The same pond, clear and murky](../../assets/blender/river-clear.jpg)

**Why do I move the bottom with the normal?** When you look through a ripple, the bottom seems to move. If you add the tilt of the ripple to the position, the same thing happens. And the deeper it is, the more you notice it.

### Look at it

1. Choose **River** and drag in `river.glb`.
2. Lower `Current` to 0. The water almost stops. Raise it to 2.
3. Lower `Foam` to 0 and raise it to 1. Look at the shore and the rocks.
4. Move `Clarity` from 0 to 1. The bottom appears, with the light that moves over it.
5. Raise `Waves` and get closer to the pond.
6. Change `WaterColor` to a dark green: it looks like a swamp.

![The current, the foam and the bottom](../../assets/blender/en/see-river.mp4)

![Without movement or foam, and with them](../../assets/blender/river-foam.jpg)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The shore flickers | The water and the ground are at the same height over a large area | Make the shore steeper |
| There is foam in the middle of the pond | The bottom rises too much at that point | Lower the terrain, or put the vertices closer |
| The water goes up the river | The curve goes backwards | **Switch Direction** on the curve |
| The water runs sideways in the corners | The nearest point belongs to another stretch | Separate the bends of the river more |
| You see the water beat | The two drawings are the same | Each one with its own number, as in `Drag` |

## Challenges

1. Make it rain: circles that grow on the pond. What data do you use so that they don't appear in the fast river?
2. Freeze the river. The ice starts at the shore, where there is little water.
3. Make a waterfall with two drops, with a ledge in the middle.
4. Put in a leaf that goes down the river following the current.

## Files

- [river.blend](/assets/blender/files/river.blend): the terrain, the water with its nodes, the waterfall and the curve.
- [river.glb](/assets/blender/files/river.glb): for the viewer.

## Explain it yourself

You are asked for a river of lava. Say which data of the water works the same, which one changes its meaning and what you would do at the shore instead of foam.
