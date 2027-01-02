---
title: Terrain
summary: Make a valley of 120 meters with mountains, a river and a path. Learn to decide its shape before modeling, and to let the shader put the rock, the grass and the snow where they belong.
order: 25
part: Environments
---

**The problem:** you add a grid, put noise on it and mountains appear in one click. But you walk through them and everything is the same: up, down, up. Why does a real valley take you somewhere and yours doesn't?

Because noise does not know where you want the player to go. You do. Today you make the valley you will use until chapter 33: first the big shape by hand, and noise only for the detail.

![The finished valley](../../assets/blender/terrain-valley.jpg)

## Decide before modeling

Answer these questions with a pencil:

| Question | In our valley |
| --- | --- |
| Where does the player come in? | From the south, along a path |
| What do they see first? | A waterfall at the back, 90 meters away |
| Where do they stop to look? | On a hill of 5 meters, at the end of the path |
| What keeps them from leaving? | Mountains on the sides |
| What divides the valley into areas? | A river that crosses it from north to south |

**Why doesn't the path go straight to the waterfall?** Because you would get there in a minute. The path turns and the hill hides the pond. You see the waterfall, you stop seeing it and you see it again from closer. That is what makes you want to go on.

**And why a river?** Water always goes to the lowest place. If you draw the river first, you already know where the low part is. Everything else goes up from there.

![The valley from above and from the eyes of the player](../../assets/blender/terrain-plan.jpg)

Always look at both views. From above you decide. From the eyes of the player you check.

## The grid

1. Add a `mesh grid`. In its panel, put `60`, `60` and **Size** `120`. Name it `Valley`.
2. Go in with `Tab` and press `1`. Select a point near the left edge.
3. Press `O`. **Proportional Editing** turns on.
4. Press `G`, `Z` and type `22`. Before accepting, move the mouse wheel until the mountain is wide. Press `Enter`.
5. Make three more: another one on the left and two on the right.
6. Go out with `Tab` and apply `shade smooth`.

![A point goes up and the neighbors follow it](../../assets/blender/clips/c25-grid.mp4)

**What does proportional editing do?** You move a point and the ones around it follow: the close ones a lot, the far ones a little. The circle shows how far it reaches. The wheel changes it.

**Why 60 divisions?** 120 meters divided by 60 are squares of 2 meters. A human step is 0.7. With squares of 2 meters, the ground feels smooth. With squares of 10, you would walk on plates. The final file uses 1 meter.

| Side of the square | Triangles in 120 m | What for |
| --- | --- | --- |
| 10 m | 288 | Distant mountains |
| 2 m | 7,200 | Trying the shape |
| 1 m | 28,800 | The ground you walk on |
| 0.25 m | 460,800 | Too much: put stones and grass on top |

## The river bed

1. Go in with `Tab`. Select a point on the bottom edge.
2. With `Ctrl`, click further up. Blender selects the shortest path between the two points. Go on like this, making curves, to the other edge.
3. Press `G`, `Z`, `-3`. With the wheel, make the circle small, about 9 meters. Press `Enter`.
4. Press `Ctrl` and the `+` of the numeric keypad three times.
5. With `F3`, type `smooth vertices`. Repeat it three times.

![The bed goes down and is then smoothed](../../assets/blender/clips/c25-bed.mp4)

**Why does it make curves?** The water hits one side, wears it down and bounces to the other. A straight river is a canal: someone made it.

**Why smooth?** The grid only has straight lines, so a curve comes out in steps. `Smooth vertices` brings each point closer to the average of its neighbors.

For the pond, select a group of points halfway along the river and go down a little more. For the waterfall, raise everything to the north: 9 meters at once where the water falls, and little by little at the sides.

## Noise, at the end

1. With the valley selected, add a **Displace** and press **New**.
2. Go to the **Texture** tab. In **Type**, choose **Clouds**.
3. Set **Size** to `14` and **Depth** to `4`.
4. Go back to the modifiers and set **Strength** to `7`.

![Noise breaks the smooth shapes](../../assets/blender/clips/c25-noise.mp4)

**What does Displace do?** It moves each point according to the gray of a texture. What is light goes up and what is dark goes down.

**Why does noise go at the end?** Because it only adds. If you start with noise, later you have to fight it to make a path.

**Why not the same everywhere?** In the mountains you want a lot, and in the meadow almost nothing. In **Vertex Group** you can say where it acts: paint the mountains in **Weight Paint** and choose that group.

When you like the shape, apply the modifier and touch it up by hand: flatten the hill and the path.

## With shaders: let the terrain paint itself

Painting 120 meters by hand is slow, and if you change a mountain you have to repeat it. Better: write **rules**.

**Where is there grass on a real mountain?** Where the soil can stay, that is, on flat ground. On steep ground the soil falls and you see the rock. And the snow stays high up, but not on the walls either.

They are two questions, and the shader already has the answers: **how much it slopes** and **how high it is**.

| Slope | Height | Material |
| --- | --- | --- |
| Little | Low | Grass |
| A lot | Any | Rock |
| Little | High | Snow |

![Three settings: more rock, contour lines and more snow](../../assets/blender/terrain-rules.jpg)

**What can't it know?** Where you have decided that the path goes. That is painted. Prepare `Mask`:

1. Paint everything `00FF00`. Add red on the path and blue on the shore and in the river bed.
2. Do the **Bake** of chapter 23, with **Distance** at `9` meters. In the color, connect the three channels as you did there.
3. Export as `valley.glb`.

Create `Terrain.cs`:

```csharp title="Terrain.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct TerrainSettings
{
    public float Slope;      // ui: 0..1 default 0.5
    public float SnowLine;   // ui: 0..40 default 21
    public float Contours;   // ui: 0..1 default 0
    public float Clouds;     // ui: 0..1 default 0.6
    public float Haze;       // ui: 0..1 default 0.4
    public float Evening;    // ui: 0..1 default 0.35
    public vec4 GrassColor;  // ui: color default 0.2,0.36,0.08
}

public class Terrain : Scene
{
    [uniform, layout(0, 1)]
    protected TerrainSettings Settings;

    // One meter in the viewer: 2 / 120.
    protected const float Meter = 0.016667f;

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

    // Three sizes of patches together: big, medium and small.
    protected static float Layers(vec3 p)
    {
        return Patches(p) * 0.5f + Patches(p * 2.3f) * 0.3f + Patches(p * 5.1f) * 0.2f;
    }

    // The rock: almost horizontal layers, cracks from top to bottom and grain.
    protected static float RockHeight(vec3 q)
    {
        float layer = q.Z * 0.3f + Layers(q * 0.11f) * 3.2f;
        float edge = abs(fract(layer) - 0.5f) * 2f;
        float crack = Layers(new vec3(q.X * 0.8f, q.Y * 0.8f, q.Z * 0.22f));
        return smoothstep(0.1f, 0.6f, edge) * 0.28f + crack * 0.75f + Layers(q * 1.1f) * 0.35f;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // 1. The point in meters, with the water at height 0.
        vec3 P = pixel.Point;
        vec3 q = new vec3(P.X, -P.Z, P.Y) / Meter + new vec3(0f, 0f, 15.913f);
        vec3 n = normalize(new vec3(pixel.Normal.X, -pixel.Normal.Z, pixel.Normal.Y));
        float path = pixel.Color.X;
        float air = pixel.Color.Y;
        float shore = pixel.Color.Z;
        float grain = Patches(q * 2.2f);
        float noise = Layers(q * 0.35f);

        // 2. The main question: how much does the ground slope? 0 is flat and 1 is a wall.
        float steep = 1f - n.Z;
        float limit = mix(0.06f, 0.55f, Settings.Slope);
        float rock = smoothstep(limit - 0.05f, limit + 0.05f, steep + (noise - 0.5f) * 0.22f);

        // 3. The grass: three sizes of patches, so that it does not repeat.
        vec3 grass = Three(Settings.GrassColor);
        float meadow = Layers(q * 0.06f);
        vec3 dry = grass * new vec3(1.75f, 1.2f, 0.8f);
        vec3 color = mix(grass * 0.7f, dry, smoothstep(0.35f, 0.7f, meadow));
        color = color * (0.62f + 0.45f * noise + 0.3f * grain);

        // 4. The rock, with its own relief. Compare the height at three neighboring places.
        float high = RockHeight(q);
        float stepX = RockHeight(q + new vec3(0.25f, 0f, 0f)) - high;
        float stepY = RockHeight(q + new vec3(0f, 0.25f, 0f)) - high;
        float stepZ = RockHeight(q + new vec3(0f, 0f, 0.25f)) - high;
        vec3 stone = mix(new vec3(0.2f, 0.19f, 0.2f), new vec3(0.46f, 0.42f, 0.37f), smoothstep(0.4f, 1f, high));
        color = mix(color, stone, rock);
        vec3 m = normalize(n - new vec3(stepX, stepY, stepZ) * (rock * 1.9f));

        // 5. The path and the shore, which you have painted. The edge breaks with the grain.
        float trodden = smoothstep(0.35f, 0.65f, path + (grain - 0.5f) * 0.5f);
        vec3 earth = new vec3(0.33f, 0.24f, 0.15f) * (0.7f + 0.5f * grain);
        color = mix(color, earth, trodden * (1f - rock));
        float wet = smoothstep(0.3f, 0.6f, shore + (noise - 0.5f) * 0.3f);
        vec3 sand = mix(new vec3(0.42f, 0.36f, 0.25f), new vec3(0.17f, 0.15f, 0.12f), smoothstep(0.6f, 1f, shore)) * (0.75f + 0.4f * grain);
        color = mix(color, sand, wet * (1f - rock * 0.7f));

        // 6. The snow: high up, and only where it can stay.
        float above = smoothstep(-2.5f, 2.5f, q.Z - Settings.SnowLine + (noise - 0.5f) * 9f);
        float stays = smoothstep(0.42f, 0.66f, m.Z);
        float snow = above * stays;
        color = mix(color, new vec3(0.68f, 0.72f, 0.79f), snow);
        m = normalize(mix(m, n, snow * 0.7f));

        // 7. The cut of the terrain: layers of earth, as in a scale model.
        float cut = step(59.97f, max(abs(q.X), abs(q.Y))) * step(n.Z, 0.35f);
        float stratum = fract(q.Z * 0.22f + Layers(q * 0.05f) * 1.5f);
        vec3 cutTone = mix(new vec3(0.17f, 0.11f, 0.07f), new vec3(0.3f, 0.21f, 0.14f), smoothstep(0.1f, 0.5f, stratum) * (1f - smoothstep(0.8f, 0.95f, stratum)));
        color = mix(color, cutTone * (0.8f + 0.3f * noise), cut);
        m = normalize(mix(m, n, cut));

        // 8. The light. The clouds are shadows that move over the ground.
        vec3 sun = ToLightSource();
        vec3 light = new vec3(sun.X, -sun.Z, sun.Y);
        light = normalize(new vec3(light.X, light.Y, light.Z * mix(1f, 0.35f, Settings.Evening)));
        vec3 sunTone = mix(new vec3(1.5f, 1.42f, 1.25f), new vec3(1.9f, 1.05f, 0.5f), Settings.Evening);
        vec3 skyTone = mix(new vec3(0.36f, 0.47f, 0.62f), new vec3(0.3f, 0.3f, 0.48f), Settings.Evening);
        float wind = Data.Time * 1.6f;
        float cloud = Layers(new vec3(q.X + wind, q.Y + wind * 0.4f, 3f) * 0.028f);
        float shade = 1f - Settings.Clouds * 0.75f * smoothstep(0.45f, 0.62f, cloud);
        float direct = max(dot(m, light), 0f) * shade * (0.3f + 0.7f * air);
        vec3 result = color * (sunTone * direct + skyTone * (air * (0.55f + 0.35f * m.Z)));

        // 9. The contour lines: one line every two meters.
        float contour = abs(fract(q.Z * 0.5f) - 0.5f);
        float line = smoothstep(0.5f - 0.09f * sqrt(Saturate(steep * 4f) + 0.02f), 0.5f, contour) * (1f - cut);
        result = mix(result, new vec3(1f, 0.75f, 0.3f), line * Settings.Contours);

        // 10. The air: what is far gets closer to the color of the sky, and more in the low parts.
        vec3 eye = Three(Data.CameraPosition);
        float distant = length(eye - P) / Meter;
        float veil = 1f - exp(-Settings.Haze * Settings.Haze * distant * 0.012f * (0.5f + exp(-max(q.Z, 0f) * 0.09f)));
        vec3 airTone = mix(new vec3(0.55f, 0.67f, 0.8f), new vec3(0.78f, 0.55f, 0.42f), Settings.Evening);
        result = mix(result, airTone, veil);
        return new vec4(pow(result, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

Read it in parts:

| Part | What it does |
| --- | --- |
| 2 | `n.Z` is 1 on flat ground and 0 on a wall. `1 - n.Z` is the slope |
| 3 | Grass with patches of three sizes, so that you don't see it repeat |
| 4 | Rock with relief: it compares its height with that of three neighboring points |
| 5 | What you painted, with the edge broken by the grain |
| 6 | Snow needs two things: height and flat ground |
| 8 | Shadows of clouds that move forward with `Time` |
| 9 | One line every two meters |
| 10 | The air covers what is far, and more in the low parts |

**Why do you add noise before comparing?** Without it, the border between grass and rock would be a smooth line. When you add it **before** the `smoothstep`, the line breaks, but each material is still sharp. If you mixed the colors at 50 %, you would have a strip of mud.

**What are the contour lines for?** For you, not for the player. Lines close together are a wall. Lines far apart are a meadow. At a glance you see whether your path climbs too much.

**Why doesn't the shader use the UV?** On a wall, the UV stretches, because the grid has become longer. Here everything comes from the position in meters. A wall and a meadow have the same grain.

### Look at it

1. Choose **Terrain** and drag `valley.glb`.
2. Move `Slope`. The rock moves over the grass.
3. Lower `SnowLine` from 40 to 0. Winter comes down to the valley.
4. Raise `Contours` to 1. Look for the steepest wall.
5. Move `Clouds`, `Haze` and `Evening`.
6. Change `GrassColor` to an ochre. Now it is autumn.

![The rules paint the valley](../../assets/blender/en/see-terrain.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| When you move a point everything moves | The circle is huge | Use the wheel to make it small |
| Later, when you move something else, the neighbors move too | **Proportional Editing** is still on | Press `O` again |
| The mountains look like dunes | There are no steep areas | Go higher with a smaller circle |
| The noise is made of spikes | **Size** is smaller than the squares | **Size** bigger than 2 squares |
| The terrain looks faceted | It is missing `shade smooth` | Apply it |
| Everything comes out as rock | `n` is not the direction of Blender | Check that you use `n.Z` and not `n.Y` |

## Challenges

1. Draw another valley with the same five questions: an island, a canyon or a crater.
2. Add a rule: sand below 1 meter of height.
3. Make the snow stay more on the side that does not look at the sun. Hint: the product of `m` and `light`.
4. Animate `SnowLine` with `Time` to see the year go by.

## Files

- [valley.blend](/assets/blender/files/valley.blend): the valley at 1 meter per square.
- [valley.glb](/assets/blender/files/valley.glb): for the viewer.

## Explain it yourself

A friend has made a huge map with noise and says nobody finishes exploring it. What five questions would you ask them before touching anything?
