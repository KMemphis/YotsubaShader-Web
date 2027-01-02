---
title: Monumental architecture
summary: Raise the observatory with a staircase, a turned tower, twelve columns and a dome. Learn what makes a building look huge, and open the dome with a shader.
order: 22
part: Environments
---

**The problem:** in the plan of chapter 17, the observatory is a cylinder with a sphere on top. If you only make it bigger, it does not look bigger: it looks like a can seen up close. What does a huge building have that a toy does not?

Today you make the staircase, the tower, the columns and the dome. At the end, a shader turns it and opens it.

![The observatory by night and by day](../../assets/blender/monument-night.jpg)

## What makes something look huge

The eye does not measure meters. **It compares.** It looks for something whose size it already knows and counts how many times it fits.

![The same building, seen in two ways](../../assets/blender/monument-scale.jpg)

It is the same model. On the left it looks like a scale model. On the right it is imposing. Three things change:

| What | Scale model | Building |
| --- | --- | --- |
| Height of the camera | From above | At eye level: 1.6 m |
| Lens | Long, 120 mm | Short, 21 mm |
| Reference | A small person | A person nearby and steps |

And there are three things you model:

- **Pieces with a human size.** A step is always 15 centimeters high, in a palace too. A railing is 90. If you make the steps half a meter high, the building shrinks.
- **Detail in three sizes.** Big: the tower. Medium: the columns. Small: the balusters and the moldings. A toy only has the big one.
- **Repetition.** Twelve equal columns let you count. A single one says nothing.

**Where do you arrive from?** The staircase is not in front of the door. It is where the street ends, to one side. The player climbs, sees the tower from the side and turns. That way they see that it is round before going in.

## The staircase

The ramp of chapter 17 went up 3 meters in 6. How many steps is that? 3 divided by 0.15 is **20**. And 6 divided by 20 is **0.3** deep. It is exactly a comfortable staircase.

1. Open `place.blend` and delete `Ramp`, `Tower` and `Dome`, or work in a new file with a box of 13 by 12 by 3. Here, the center of the tower is the point `0`, `0`.
2. Add a cube of `4`, `0.31`, `0.15` at `-3.5`, `-12.85`, `0.075`. Name it `Stairs` and apply the scale.
3. Add an **Array** with the **Offset** method and **Count** `20`. Put `0`, `0.3` and `0.15`.
4. Add the side: a cube of `0.4`, `6.1`, `0.45` at `-1.3`, `-9.95`, `0.225`. Name it `Side` and apply the scale.
5. Go in with `Tab`, press `2`, select the top edge that touches the terrace and press `G`, `Z`, `2.9` and `Enter`.

![Twenty steps from one](../../assets/blender/clips/c22-steps.mp4)

**Why 0.31 deep, if it moves 0.3?** That centimeter goes under the next step. Without it, you would see a line of light between the two.

**Why apply the scale?** The **Array** measures in the space of the object. If its scale is 0.15, it moves 0.15 times what you type, and the staircase comes out flat.

## The tower: draw half a profile

Everything round can be drawn as a line and given a full turn. That is what a potter's wheel does with clay. In Blender, the modifier is called **Screw**.

1. Add a `mesh plane`. Name it `Tower`. Go in with `Tab`, press `1`, `M` and choose **At Center**. A single point is left.
2. Press `G`, `X`, `3.95` and `Enter`. Then `G`, `Z`, `3` and `Enter`.
3. Draw the profile with `E`. Each time, an axis and a number:

| Press | What you draw |
| --- | --- |
| `E`, `Z`, `0.8` | The base |
| `E`, `X`, `-0.45` | Its top edge |
| `E`, `Z`, `7.5` | The wall |
| `E`, `X`, `0.8` | It comes out over the columns |
| `E`, `Z`, `1.25` | The frieze |
| `E`, `X`, `0.45` | The cornice comes out |
| `E`, `Z`, `0.8` | Its side |
| `E`, `X`, `-1.25` | Back to the inside |

4. Go out with `Tab`. Add a **Screw** and put `48` in **Steps Viewport** and in **Render**.
5. Press `F3` and type `shade auto smooth`.

![A line goes around and becomes a tower](../../assets/blender/clips/c22-drum.mp4)

**Around what does it turn?** Around the origin point. That is why you move the point in **Edit Mode**: the origin stays at the center of the tower.

**Why 48 steps?** The tower is 23 meters around. With 48, each face is half a meter wide. With 16 you would see the corners at the edge. Above 64 you don't notice it.

When you have it, refine the profile. The moldings are more points on the same line. If you change it, the whole tower changes.

## The columns

A column that is a perfect cylinder looks weak. The old ones are straight in the first third and then get thinner. The eye reads it as strength.

1. Add a cylinder of `0.6`, `0.6`, `6.8` at `3.9`, `0`, `7.5`. Name it `Columns`.
2. Press `/`. It stays alone in the view, and nothing covers it.
3. Press `Ctrl + A` and choose **All Transforms**. Go in with `Tab`, press `Ctrl + R`, click and `Esc`. Then `G`, `Z`, `-1.1` and `Enter`.
4. Press `3`, select the top face and press `S`, `0.84` and `Enter`. Go out with `Tab` and press `/` again.
5. Add an **Array** with **Shape** set to **Circle** and **Count** to `12`.
6. Press `R`, `Z`, `15` and `Enter`. That leaves a gap in front, for the door.

![Twelve columns around](../../assets/blender/clips/c22-column.mp4)

**Why do you turn 15 degrees?** Twelve columns are 30 degrees apart. Half of that is 15. A column must never be in front of a door: in old buildings there is always an even number.

## The dome

1. Add a `mesh uv sphere` of `7.4`, `7.4`, `8.2` at `0`, `0`, `14.1`. Name it `Dome`.
2. Look from the front. Go in with `Tab` and press `1` and `Alt + Z`. With `B`, enclose the bottom half. Press `X` and choose **Vertices**.
3. Press `Alt + Z`, go out with `Tab` and apply `shade auto smooth`.
4. Add a **Solidify** with **Thickness** `0.1`.
5. Add a cube of `1.5`, `4`, `4.5` at `0`, `-2.2`, `16.6`. Name it `Slit`.
6. Select the dome and add a **Boolean**. In **Object**, choose `Slit`. Then hide `Slit` with `H`.
7. Add the telescope: a cylinder of `0.9`, `0.9`, `4.8` at `0`, `-1.5`, `16.1`, with rotation `45`, `0`, `0`.

![Half a sphere, a cut and a telescope](../../assets/blender/clips/c22-dome.mp4)

**Why 8.2 high and not 7.4?** A dome a bit higher than half a sphere looks better from below. From the ground, a perfect half sphere looks flattened.

**Why Solidify before Boolean?** The cut shows the thickness. Without thickness, the dome looks like paper.

So that it can open, the doors are two separate parts. Copy the faces of the dome that cover the cut, separate them with `P`, and make each half 3 percent bigger. They are the ones the shader will move.

## Dress the tower with the sheet

Use `trim-normal` and `trim-data` from the previous chapter. There is only one new rule.

**What happens when the strip goes all the way around?** The end has to match the beginning. The frieze is 27.02 meters around, and the sky repeats every meter. 27.02 is not exact: you would see half a moon cut off. Stretch the UV to **27**. It is two centimeters in 27 meters, and nobody notices.

**And high up?** The frieze of the tower is at 12 meters. A star of 30 centimeters can hardly be seen from the ground. There, use the strip at **double** size. Old builders also made bigger what went higher.

| Piece | How |
| --- | --- |
| Balusters | A profile with **Screw** at 6 steps and an **Array** every 0.32 |
| Windows | The opening of the houses, with an arch. One every 30 degrees |
| Portal | The one of chapter 21, with `append`, on a body that comes out of the tower |
| Ribs of the dome | A thin strip of faces, with an **Array** in a circle |

The observatory has 34,500 triangles. Of them, 18,000 are balusters: the small detail is the one that costs. In chapter 63 you will change them for simpler ones when they are far away.

## With shaders: the dome moves

Until now, you have done almost everything in `Fragment`, which decides colors. But the viewer also runs `Vertex`, once per vertex, and there you can **move the model**.

**How does only the dome turn, if everything is one object?** Ask for the position. What is above 14 meters and less than 4 from the center, turns. The rest stays.

**And the doors?** They need to turn to different sides. The shader has to know which one is which. You could use another color, but there are none left. What is left is the **UV**: there are no ornaments on the doors, so their U is free. Put U `0` on one and U `1` on the other.

**Is moving the points enough?** No. Each point has a **normal**, the direction it looks at. If you turn the dome and not the normal, the light stays stuck and looks painted.

**How does the fog help it look huge?** Between you and something far away there is air, and the air covers a little. The farther, the more it covers. If the base gets lost in the fog, the eye understands that it is very big.

Prepare the model:

1. Paint as in the portal. Also, the copper with `FF00FF`, the ground with `00FFFF` and the two doors with `FFFFFF`.
2. Set the U of the doors: in the UV editor, select the faces of one and press `S`, `X`, `0`, `Enter`. Move them to `0`. Do the same with the other, at `1`.
3. Apply the modifiers, connect `trim-data` to **Base Color** and export as `observatory.glb`.

Create `Observatory.cs`:

```csharp title="Observatory.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct ObservatorySettings
{
    public float Turn;     // ui: 0..1 default 0
    public float Opening;  // ui: 0..1 default 0.8
    public float Fog;      // ui: 0..1 default 0.6
    public float Night;    // ui: 0..1 default 0.75
    public float Windows;  // ui: 0..1 default 0.6
    public vec4 FogColor;  // ui: color default 0.36,0.46,0.68
}

public class Observatory : Scene
{
    [uniform, layout(0, 1)]
    protected ObservatorySettings Settings;

    // Red: height. Green: open or hollow. Blue: where the gold goes.
    [layout(0, 2)]
    protected sampler2D DataMap;

    [layout(0, 3)]
    protected sampler2D NormalMap;

    // One meter in the viewer: 2 / 20.26.
    protected const float Meter = 0.0987f;

    // The height, in meters, where the part that turns begins.
    protected const float Axis = 14f;

    protected static float Random(vec2 p)
    {
        return fract(sin(dot(p, new vec2(12.9898f, 78.233f))) * 43758.5453f);
    }

    // Soft patches in two dimensions.
    protected static float Patches(vec2 p)
    {
        vec2 c = floor(p);
        vec2 f = fract(p);
        float x = f.X * f.X * (3f - 2f * f.X);
        float y = f.Y * f.Y * (3f - 2f * f.Y);
        float a = mix(Random(c), Random(c + new vec2(1f, 0f)), x);
        float b = mix(Random(c + new vec2(0f, 1f)), Random(c + new vec2(1f, 1f)), x);
        return mix(a, b, y);
    }

    // The direction you baked, turned to the face that is being drawn.
    protected vec3 ReadNormal(vec3 n, vec3 point, vec2 uv)
    {
        vec3 map = Three(texture(NormalMap, uv)) * 2f - new vec3(1f, 1f, 1f);
        vec3 pointX = dFdx(point);
        vec3 pointY = dFdy(point);
        vec2 uvX = dFdx(uv);
        vec2 uvY = dFdy(uv);
        vec3 sideY = cross(pointY, n);
        vec3 sideX = cross(n, pointX);
        vec3 t = sideY * uvX.X + sideX * uvY.X;
        vec3 b = sideY * uvX.Y + sideX * uvY.Y;
        float size = sqrt(max(max(dot(t, t), dot(b, b)), 1e-20f));
        float side = sign(dot(pointX, sideY));
        vec3 leaned = (t * map.X - b * map.Y) * (side / size);
        return normalize(leaned + n * map.Z);
    }

    // From the viewer to the meters of Blender, and back.
    protected static vec3 ToMeters(vec3 p)
    {
        return new vec3(p.X, -p.Z, p.Y) / Meter + new vec3(0f, -4.9f, 10.13f);
    }

    protected static vec3 ToViewer(vec3 q)
    {
        vec3 r = (q - new vec3(0f, -4.9f, 10.13f)) * Meter;
        return new vec3(r.X, r.Z, -r.Y);
    }

    // Turns a point around the vertical axis.
    protected static vec3 TurnPoint(vec3 q, float angle)
    {
        float c = cos(angle);
        float s = sin(angle);
        return new vec3(q.X * c - q.Y * s, q.X * s + q.Y * c, q.Z);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        // 1. Does this vertex belong to the dome? It is above the axis and close to the center.
        vec3 q = ToMeters(vertex.Position);
        float radius = length(new vec2(q.X, q.Y));
        float turns = step(Axis, q.Z) * step(radius, 4f);

        // 2. The two doors: white. The U says which one it is: 0 goes to one side and 1 to the other.
        float door = step(1.5f, vertex.Color.X * vertex.Color.Z + vertex.Color.Y);
        float which = vertex.Uv.X * 2f - 1f;
        float angle = Settings.Turn * 6.2832f + door * which * Settings.Opening * 0.25f;

        // 3. Turn the point and also its normal, or the light would not change.
        vec3 turned = TurnPoint(q, angle * turns);
        vec3 n = vertex.Normal;
        vec3 nTurned = TurnPoint(new vec3(n.X, -n.Z, n.Y), angle * turns);
        VertexIn copy = vertex;
        copy.Position = ToViewer(turned);
        copy.Normal = new vec3(nTurned.X, nTurned.Z, -nTurned.Y);
        return Place(copy);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // 4. The point in meters and the material by the painted color.
        vec3 P = pixel.Point;
        vec3 q = ToMeters(P);
        float red = step(0.5f, pixel.Color.X);
        float green = step(0.5f, pixel.Color.Y);
        float blue = step(0.5f, pixel.Color.Z);
        float stone = green * (1f - red) * (1f - blue);
        float wood = green * red * (1f - blue);
        float painted = blue * (1f - red) * (1f - green);
        float glass = red * (1f - green) * (1f - blue);
        float copper = red * blue;
        float ground = green * blue * (1f - red);

        // 5. The ornaments, with the same sheet as the portal.
        vec3 data = Three(texture(DataMap, pixel.Uv));
        vec3 camera = ToCamera(P);
        vec3 plain = normalize(pixel.Normal);
        float inside = copper * step(dot(plain, camera), 0f);
        vec3 carved = ReadNormal(plain, P, pixel.Uv);
        vec3 n = normalize(mix(plain, carved, stone));
        float open = mix(1f, data.Y, stone);
        float gold = step(0.5f, data.Z) * stone;

        // 6. The colors. Old copper is green, with darker streaks that run down.
        float around = atan(q.Y, q.X) * 3.6f;
        float big = Patches(new vec2(q.X + q.Y, q.Z) * 0.55f);
        float fine = Patches(new vec2(q.X - q.Y, q.Z) * 4f);
        float patches = big * 0.6f + fine * 0.4f;
        float streak = Patches(new vec2(around * 5f, q.Z * 0.5f));
        vec3 color = new vec3(0.52f, 0.43f, 0.33f) * (0.75f + patches * 0.4f);
        color = mix(color, new vec3(0.55f, 0.52f, 0.47f) * (0.7f + patches * 0.45f), stone);
        color = mix(color, new vec3(0.2f, 0.19f, 0.17f) * (0.7f + patches * 0.5f), ground);
        color = mix(color, new vec3(0.12f, 0.34f, 0.29f) * (0.55f + streak * 0.75f), copper);
        color = mix(color, new vec3(0.07f, 0.17f, 0.19f), painted);
        color = mix(color, new vec3(0.16f, 0.09f, 0.045f), wood);
        color = mix(color, new vec3(0.85f, 0.52f, 0.15f), gold);
        color = color * (1f - smoothstep(0.1f, 0.8f, 1f - open) * 0.7f);

        // 7. The moon or the sun, and the sky.
        vec3 light = ToLightSource();
        float soft = max(dot(n, light), 0f);
        float shine = pow(max(dot(n, normalize(light + camera)), 0f), 50f);
        vec3 byDay = new vec3(1.25f, 1.12f, 0.92f);
        vec3 byNight = new vec3(0.2f, 0.27f, 0.45f);
        vec3 lightTone = mix(byDay, byNight, Settings.Night);
        vec3 result = color * lightTone * (soft + (0.3f + 0.2f * n.Y) * open);
        float metal = max(max(gold, copper * 0.5f), wood * step(19.9f, q.Z));
        result = result + lightTone * new vec3(1f, 0.75f, 0.45f) * (metal * (shine * 1.2f + 0.12f));

        // 8. Each window decides whether it is lit. Inside, the dome has a red light.
        float opening = floor((atan(q.Y, q.X) + 1.8326f) / 0.5236f) + step(8f, q.Z) * 17f;
        float lit = step(Random(new vec2(opening, 3.7f)), Settings.Windows);
        float lens = glass * step(Axis, q.Z);
        vec3 window = mix(lightTone * 0.22f, new vec3(1f, 0.62f, 0.26f) * (0.35f + Settings.Night * 0.8f), lit);
        window = mix(window, new vec3(0.35f, 0.7f, 1f) * (0.4f + Settings.Night * 0.6f), lens);
        result = mix(result, window, glass);
        vec3 workshop = new vec3(0.62f, 0.13f, 0.06f) * (0.35f + 0.65f * smoothstep(18.5f, 14f, q.Z));
        result = mix(result, workshop, inside);

        // 9. The fog: thicker below and thicker far away. It moves slowly.
        float wind = Data.Time * 0.12f;
        float clouds = Patches(new vec2(q.X * 0.22f + wind, q.Y * 0.22f + q.Z * 0.5f)) * 0.65f + Patches(new vec2(q.X * 0.6f - wind, q.Z * 0.9f + q.Y * 0.3f)) * 0.35f;
        float low = exp(-max(q.Z, 0f) / (2.2f + clouds * 3.5f));
        float far = smoothstep(-10f, 6f, q.Y) * 0.35f;
        float fog = Saturate((low * (0.5f + clouds * 0.8f) + far) * Settings.Fog * 1.25f);
        vec3 fogTone = Three(Settings.FogColor) * mix(1.5f, 0.42f, Settings.Night);
        result = mix(result, fogTone, fog * (1f - glass * lit * 0.6f));
        return new vec4(pow(result, new vec3(0.66f, 0.66f, 0.66f)), 1f);
    }
}
```

Read it in parts:

| Part | What it does |
| --- | --- |
| `ToMeters` and `ToViewer` | They go from the axes of the viewer to those of Blender, and back |
| 1 | It decides whether the vertex turns, by its height and its distance to the center |
| 2 | It recognizes the doors and adds or subtracts their angle |
| 3 | It turns the point and the normal. It works on a copy, because the input cannot be changed |
| 6 | Green streaks: patches stretched from top to bottom |
| 8 | It gives a number to each window and another to the inside of the dome |
| 9 | The fog adds two things: what is low and what is far |

**Why do the doors turn instead of sliding?** On a dome, sliding to one side **is** turning. The point moves over the curve and never leaves it.

**How does it know that you are seeing the inside?** The face looks outward. If the camera is on the other side, the product of the two directions is negative. There it paints the red light that astronomers use so as not to be dazzled.

### Look at it

1. Choose **Observatory** and drag `observatory.glb`.
2. Move `Opening` from 0 to 1. Look at the telescope.
3. Move `Turn`. The light slides over the dome: the normals turn correctly.
4. Raise `Fog` to 1 and lower it to 0. Compare how big it seems to you.
5. Lower `Windows`. They go out one by one.
6. Set `Night` to 0.

![The dome turns and opens](../../assets/blender/en/see-monument.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The building looks like a scale model | Pieces with a human size are missing | Steps of 0.15 and railings of 0.9 |
| The staircase comes out almost flat | The scale is not applied | `Ctrl + A` and **Scale** before the **Array** |
| The tower comes out as a very wide ring | You moved the object instead of the point | The point is moved in **Edit Mode** |
| The tower looks black outside | The normals look inward | In **Screw**, open **Normals** and check **Flip** |
| There is a cut star on the tower | The full turn is not a whole number | Adjust the UV to 27 |
| The light does not change when it turns | The normal is not turned | Turn it by the same angle |

## Challenges

1. Change the steps to 0.3 high, with half the copies. Look at the building from below. What has happened to its size?
2. Make a square tower with the same profile. Hint: **Screw** with 4 steps.
3. Make `Turn` move by itself, very slowly, with `Time`.
4. In the shader, open the doors only when `Night` is greater than 0.5.

## Files

- [observatory.blend](/assets/blender/files/observatory.blend): the observatory, with each part separate.
- [observatory.glb](/assets/blender/files/observatory.glb): for the viewer.

## Explain it yourself

A friend has made a castle and says it came out small, so they scaled it to double. Explain to them why it still looks small and what you would change.
