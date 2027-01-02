---
title: An interior you can be inside
summary: Build a kitchen with a fireplace, beams and stairs, work inside it without the walls getting in the way and light the fire with a shader.
order: 19
part: Environments
---

**The problem:** you model a room, put the camera inside and everything goes wrong. The walls block the view while you work. With the camera inside you only see one corner. And the room looks like an empty box with things in the middle.

An interior is thought out the other way around from a house. Here nobody sees the box from outside: the camera lives inside.

![The kitchen with its shader](../../assets/blender/interior-shader.jpg)

## Before modeling

**What do people do here?** They cook, eat and get warm. That already gives three things: a fireplace, a table and firewood.

**What do you look at first when you come in?** The fire. It goes on the back wall, facing the door.

**Where do people walk?** From the door to the table and from the table to the stairs. Leave at least 80 centimeters free in each passage.

**Where does the light come from?** From the fireplace and from a window. Two lights of two colors: orange and blue.

| Measurement | Value |
| --- | --- |
| The room | 6 by 5 meters, 3 high |
| The table | 0.78 high |
| A bench | 0.46 high |
| A step | 0.2 high and 0.25 deep |

**Does it fit in the house of the previous chapter?** Not quite: the house is 6 by 5 on the outside, and it has walls. In games it is normal for the interior to be a separate model and a bit bigger. The camera needs room to move, and nobody compares the two sizes.

## A box seen from inside

1. In a new file, add a `mesh cube` of `6`, `5`, `3` at `0`, `0`, `1.5`. Name it `Room` and apply everything with `Ctrl + A`.
2. Go in with `Tab`, press `A` and then `Alt + N`. Choose **Flip**. Go out with `Tab`.
3. Open the small arrow at the top right of the view and check **Backface Culling** (do not draw the faces that look away).

![The walls in front stop being visible](../../assets/blender/clips/c19-room.mp4)

**What has changed?** Each face has a front side: the one its normal points to. In a cube, the normals point outward. **Flip** turns them inward. With **Backface Culling**, Blender only draws the faces that look at you. From outside, the walls on the side of the camera look away from you and are not drawn.

Turn the view: you always see the interior. The walls are still there.

**Is it not a trick just for working?** No. Games don't draw the faces that look away either, because it saves half the work. With the normals outward, you would see the sky when you go into the room.

## The window

It is the same idea as the front of the house: cut the wall into squares. This time, the square is pushed outward.

1. Go in with `Tab`. Put the mouse on the bottom edge of the right wall and press `Ctrl + R`, `2`, click and `Esc`.
2. Press `S`, `Y`, `0.84` and `Enter`. Then `G`, `Y`, `-0.3` and `Enter`.
3. Put the mouse on the vertical corner at the back and repeat `Ctrl + R`, `2`, click and `Esc`. Press `S`, `Z`, `1.2` and `Enter`. Then `G`, `Z`, `0.1` and `Enter`.
4. Press `3` and `Alt + A`. Select the square of the window.
5. Press `E`, `-0.25` and `Enter`. The wall gains thickness.
6. Press `X` and choose **Faces**. Go out with `Tab`.

![Cut, push and open](../../assets/blender/clips/c19-window.mp4)

**Why is the number negative?** `E` pushes toward where the face looks, and these faces look inward. With the minus sign, it goes outward.

**Why 25 centimeters?** The thickness of the wall is seen at the window and at the door, and nowhere else. With a thin wall, the house looks like cardboard. In an old house it is thick.

Open the door and the stair opening in the same way:

| Opening | Where | Push |
| --- | --- | --- |
| Door | Front wall, X from `-0.1` to `0.9`, Z from `0` to `2.1` | `-0.25` |
| Stairs | Ceiling, X from `-3` to `-2`, Y from `0` to `2.5` | `-0.8` |

## The beams

1. Add a cube of `0.2`, `4.98`, `0.24` at `-1.6`, `0`, `2.87`. Name it `Beams` and apply the scale.
2. Give it an **Array** of `5` with **Offset** `1.1`, `0`, `0`.

![Five beams at the same distance](../../assets/blender/clips/c19-beams.mp4)

**Why 4.98 and not 5?** Because with 5, the end of the beam and the wall are in exactly the same place. The computer does not know which one goes in front, and both flicker. One centimeter avoids it.

**What are they for in the picture?** A plain ceiling is a huge patch with nothing in it. The beams give it rhythm, and their lines lead your eyes to the back, toward the fire.

## The fireplace

1. Add one side: `0.35`, `0.7`, `1.25` at `0.075`, `2.15`, `0.625`. Name it `Side`. Press `Alt + D`, `X`, `1.65` and `Enter`.
2. Add the beam on top: `2.2`, `0.82`, `0.2` at `0.9`, `2.09`, `1.35`. Name it `Shelf`.
3. Add the hood: `1.9`, `0.72`, `1.55` at `0.9`, `2.14`, `2.225`. Name it `Hood` and apply the scale.
4. Go in with `Tab`, press `3` and select the top face. Press `S`, `X`, `0.47` and `Enter`. Then `S`, `Y`, `0.55` and `Enter`.
5. Press `G`, `Y`, `0.16` and `Enter`. Go out with `Tab`.

![The hood gets narrower toward the ceiling](../../assets/blender/clips/c19-hearth.mp4)

**Why the last move?** When the face shrank, it moved away from the wall. With `G` it touches it again. The front part is sloped and the back one is straight.

Add a stone on the floor of `2.1`, `0.8`, `0.12` and another one behind the fire of `1.3`, `0.1`, `1.13`.

## The stairs

**How many steps?** Divide the height of the floor by the height of a step: 3 divided by 0.2 is 15. **How much space do they take?** 15 times 0.25 is 3.75 meters. They fit along a wall of 5. Always do this sum before drawing: many stairs in games hit the wall because nobody did it.

1. Add a step of `0.95`, `0.28`, `0.2` at `-2.52`, `-1.35`, `0.1`. Name it `Stairs` and apply the scale.
2. Give it an **Array** of `15` with **Offset** `0`, `0.25`, `0.2`.

![One step repeated fifteen times](../../assets/blender/clips/c19-stairs.mp4)

**Why does the step measure 0.28 if it moves 0.25?** Each one goes 3 centimeters under the next one. That way no gaps are seen.

## The table: two Arrays

1. Add the top: `1.9`, `0.85`, `0.07` at `0.6`, `-0.5`, `0.745`. Name it `Top`.
2. Add a leg: `0.09`, `0.09`, `0.71` at `-0.25`, `-0.83`, `0.355`. Name it `Legs` and apply the scale.
3. Give it an **Array** of `2` with **Offset** `1.7`, `0`, `0`.
4. Close its panel with the arrow and add another **Array** of `2` with **Offset** `0`, `0.66`, `0`.

![The second Array repeats the result of the first](../../assets/blender/clips/c19-table.mp4)

**Why do you get four legs?** The first **Array** makes two. The second one receives those two and repeats them. If you change the table tomorrow, you move two numbers.

With boxes and cylinders you make what is missing:

| What | How |
| --- | --- |
| Window frame | A frame like the one on the front, `1.4` by `1.2`, with one bar each way |
| Door | Four boards of `0.235`, `0.06`, `2.05` and two crossbars |
| Benches | A seat of `1.6`, `0.3`, `0.06` and two wide legs |
| Shelves | Two boards of `0.28`, `1.3`, `0.05` next to the window |
| Pots | Cylinders with 12 sides, with the top face smaller |
| Firewood | Cylinders with 8 sides and `0.5` long, in a pile |

**When is a room full?** When each thing answers "who left it there?". The glass is on the table because someone has been drinking. The firewood is next to the fire because it is needed. An ornament that does not answer is not needed.

## Look from inside

1. Add a `camera` at `-2.2`, `-2.2`, `1.7`, with rotation `84`, `0`, `-44`. Set **Focal Length** to `19`.
2. Add a `light point` at `0.9`, `1.7`, `1.05`, inside the fire. Set **Power** to `60`.
3. Check **Temperature** and type `1900`.
4. Press `0` on the numeric keypad. Then `Z` and `8`, **Rendered**.

![The same room, with the light of the fire](../../assets/blender/clips/c19-light.mp4)

**Why a lens of 19?** Inside you cannot move away: you have a wall behind you. A short lens opens the view. Below 16, the edges stretch and the table looks huge.

**Why 1900?** The temperature gives the color of a real light, in kelvin. A flame is close to 1900 and comes out orange. A cloudy sky is close to 6500 and comes out bluish white.

Look at the shadows of the legs on the floor. They all start from the fire. That drawing is what ties the furniture to the room.

![The kitchen from the door](../../assets/blender/interior-inside.jpg)

## With shaders: the fire and the walls

**What do I want in the viewer?** To see the inside of the kitchen from any side, a fire that moves and a piece of sun on the floor.

- **How do I remove the wall that is in the way?** Like **Backface Culling**: I check if the face looks away from me. If the product of its normal and the direction to the camera is negative, I remove it with `discard`.
- **And the beams and the window?** They are not a wall, so they don't look away from me. I remove them when the camera is on the other side of the wall they are attached to.
- **How do I make a flame?** With three crossed planes. On each one I draw a shape that is wide at the bottom and narrow at the top. I add patches that go up with time, and remove what is left outside.
- **How does the fire light things?** More when they are closer, and more if the face looks at it. A number that changes fast gives it the flicker.

Prepare the model in Blender:

1. Add three standing planes, crossed, above the firewood: from `0.3` to `1.1` high. Each one with its full UV, from 0 to 1.
2. Paint each thing:

| What it is | Color |
| --- | --- |
| Walls, ceiling and hood | `000000` |
| Stone and clay | `00FF00` |
| Furniture, door and stairs | `0000FF` |
| Beams, frame and firewood | `FFFF00` |
| Glass | `FF0000` |
| Flame | `FF00FF` |
| Floor | `00FFFF` |

3. Export as `kitchen.glb`, with **Use Vertex Color** set to **Active**.

Create `Hearth.cs`:

```csharp title="Hearth.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace BlenderShaders;

public struct HearthSettings
{
    public float Clear;     // ui: 0..1 default 1
    public float Fire;      // ui: 0..2 default 1
    public float Flicker;   // ui: 0..1 default 0.5
    public float Daylight;  // ui: 0..1 default 0.5
    public float Sun;       // ui: 0..1 default 0.15
    public vec4 Flame;      // ui: color default 1,0.45,0.13
}

public class Hearth : Scene
{
    [uniform, layout(0, 1)]
    protected HearthSettings Settings;

    // One meter in the viewer: 2 / 6.25.
    protected const float Meter = 0.32f;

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

    // From the viewer to Blender meters.
    protected static vec3 ToMeters(vec3 p)
    {
        return new vec3(p.X, -p.Z, p.Y) / Meter + new vec3(0.125f, -0.125f, 1.9f);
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
        vec3 n = normalize(pixel.Normal);
        vec3 m = ToMeters(pixel.Point);
        vec3 nb = new vec3(n.X, -n.Z, n.Y);    // the normal, with the axes of Blender too
        vec3 eye = ToMeters(Three(Data.CameraPosition));

        // 1. Which piece is it?
        vec3 k = step(new vec3(0.5f, 0.5f, 0.5f), Three(pixel.Color));
        float pane = k.X * (1f - k.Y) * (1f - k.Z);
        float stone = k.Y * (1f - k.X) * (1f - k.Z);
        float furniture = k.Z * (1f - k.X) * (1f - k.Y);
        float beam = k.X * k.Y * (1f - k.Z);
        float flame = k.X * k.Z * (1f - k.Y);
        float ground = k.Y * k.Z * (1f - k.X);
        float wall = (1f - k.X) * (1f - k.Y) * (1f - k.Z);

        // 2. The walls look inward. If one looks away from you, you are behind it: it is removed.
        float away = step(dot(n, ToCamera(pixel.Point)), 0f);
        float remove = wall * away;

        // 3. What is attached to a removed wall goes away with it.
        remove = max(remove, (beam * step(2.7f, m.Z) + wall * step(2.999f, m.Z)) * step(3f, eye.Z));
        remove = max(remove, (beam + pane + wall) * step(3f, eye.X) * step(2.999f, m.X));
        remove = max(remove, (beam + furniture + wall) * step(eye.Y, -2.5f) * step(m.Y, -2.499f));
        remove = max(remove, wall * step(2.5f, eye.Y) * step(1.7f, m.Y) * step(1.45f, m.Z) * step(-0.1f, m.X) * step(m.X, 1.9f));
        if (remove * Settings.Clear > 0.5f) { discard(); }

        float time = Data.Time;

        // 4. The flame: a plane with a shape that goes up. What is left outside is removed.
        vec2 uv = new vec2(pixel.Uv.X, 1f - pixel.Uv.Y);
        float noise = Patches(new vec2(uv.X * 4f + m.X * 3f, uv.Y * 3f - time * 2.6f));
        noise = noise * 0.65f + Patches(new vec2(uv.X * 9f, uv.Y * 6f - time * 4.5f)) * 0.35f;
        float wide = (1f - uv.Y) * (0.35f + 0.65f * smoothstep(0f, 0.25f, uv.Y));
        float shape = wide - abs(uv.X - 0.5f) * 1.5f + (noise - 0.5f) * 0.55f * uv.Y * 2f;
        float cut = 0.35f * (1.6f - min(Settings.Fire, 1.5f));
        if (flame > 0.5f && shape < cut) { discard(); }

        // 5. The light of the fire: stronger up close, and with a flicker.
        vec3 hearth = new vec3(0.9f, 1.7f, 1.05f);
        vec3 path = hearth - m;
        float far = dot(path, path);
        float pulse = Patches(new vec2(time * 5f, 3f)) * 0.7f + Patches(new vec2(time * 13f, 8f)) * 0.3f;
        float strength = Settings.Fire * (1f - Settings.Flicker * 0.7f * pulse);
        float facing = max(dot(nb, normalize(path)), 0f) * 0.8f + 0.2f;
        vec3 fireLight = Three(Settings.Flame) * (strength * facing * 6.5f / (1f + far));

        // 6. Daylight: a little everywhere, and a patch of sun that comes in through the window.
        vec3 toSun = normalize(new vec3(1f, mix(-0.9f, 0.9f, Settings.Sun), 0.85f));
        float steps = (3f - m.X) / toSun.X;
        vec3 crossing = m + toSun * steps;
        float within = smoothstep(-1f, -0.96f, crossing.Y) * smoothstep(0.4f, 0.36f, crossing.Y) * smoothstep(1f, 1.04f, crossing.Z) * smoothstep(2.2f, 2.16f, crossing.Z);
        float bar = smoothstep(0.02f, 0.05f, abs(crossing.Y + 0.3f)) * smoothstep(0.02f, 0.05f, abs(crossing.Z - 1.72f));
        float sunPatch = within * bar * max(dot(nb, toSun), 0f) * step(m.X, 2.99f);
        float near = 1f / (1f + 0.25f * dot(m - new vec3(3f, -0.3f, 1.6f), m - new vec3(3f, -0.3f, 1.6f)));
        vec3 dayLight = (new vec3(0.30f, 0.36f, 0.46f) * (0.25f + near) + new vec3(1.7f, 1.45f, 1.05f) * sunPatch) * Settings.Daylight;
        vec3 least = new vec3(0.020f, 0.022f, 0.035f);

        // 7. The color of each thing.
        float patch = Patches(new vec2(m.X + m.Y, m.Z) * 2.5f) * 0.6f + Patches(new vec2(m.X - m.Y, m.Z) * 9f) * 0.4f;
        vec3 color = new vec3(0.62f, 0.54f, 0.42f) * (0.8f + 0.3f * patch) * wall;
        color += new vec3(0.38f, 0.35f, 0.32f) * (0.7f + 0.5f * patch) * stone;
        color += new vec3(0.36f, 0.20f, 0.10f) * (0.7f + 0.5f * Patches(new vec2(m.X * 2f, m.Y * 30f))) * furniture;
        color += new vec3(0.15f, 0.09f, 0.055f) * (0.7f + 0.5f * patch) * beam;
        vec2 tile = new vec2(m.X / 0.5f + floor(m.Y / 0.5f) * 0.5f, m.Y / 0.5f);
        vec2 b = abs(fract(tile) - new vec2(0.5f, 0.5f));
        float joint = smoothstep(0.47f, 0.495f, max(b.X, b.Y));
        color += new vec3(0.34f, 0.27f, 0.21f) * (0.7f + 0.5f * Random(floor(tile))) * (1f - joint * 0.6f) * ground;

        // 8. The smoke darkens the hood, above the beam of the fireplace.
        float soot = smoothstep(1.1f, 0.2f, length(new vec2(m.X - 0.9f, (m.Z - 1.4f) * 0.7f))) * step(1.2f, m.Y) * step(1.4f, m.Z);
        color *= 1f - 0.55f * soot * (wall + beam);

        color *= least + fireLight + dayLight;
        color += new vec3(0.55f, 0.70f, 0.90f) * (pane * Settings.Daylight * 1.2f);

        // 9. The flame does not receive light: it gives it. Yellow at the core, orange at the edge.
        float core = Saturate((shape - cut) * 2.2f);
        vec3 burning = Three(Settings.Flame) * (1.3f + core * 1.2f) + new vec3(0.5f, 0.55f, 0.28f) * core * core;
        color = mix(color, burning, flame);

        // 10. The strong lights bend before they reach 1.
        color = color / (new vec3(1f, 1f, 1f) + color * 0.55f) * 1.25f;
        return new vec4(color, 1f);
    }
}
```

Read it in parts:

| Part | What it does |
| --- | --- |
| `ToMeters` | It turns a point of the viewer into Blender meters. The model is 6.25 long |
| `nb` | The normal with the axes of Blender |
| 2 and 3 | They decide what is removed, depending on where the camera is |
| 4 | The shape of the flame. The patches move up because the time is subtracted |
| 5 | The light falls with the square of the distance: twice as far, a quarter of it |
| 6 | It follows the sun ray to the wall of the window and checks if it goes through the opening, as in the study |
| 8 | Soot above the fire |
| 10 | It shrinks the strong lights so that they don't burn to white |

**Why is `nb` needed?** This was my mistake when I made it. I turned the positions to the axes of Blender and forgot the normals. The floor got no sun and the hood was black, because for the viewer "up" is Y and for Blender it is Z. If you change the axes of a point, change its directions too.

**Why does the table cast no shadow?** Because the shader only knows the point it is painting. It does not know that there is a table in the way. You would fix it by baking the shadows, as in the study, or with a shadow map in the game.

### Look at it

1. Choose **Hearth** and drag `kitchen.glb`.
2. Go all the way around. The walls go away and come back.
3. Lower `Clear` to 0. Now the kitchen is a closed box.
4. Raise `Fire` to 2 and lower it almost to 0.
5. Lower `Daylight` to 0: only the fire is left. Raise `Flicker`.
6. Raise `Daylight` to 1 and move `Sun`. The patch crosses the floor and climbs the table.

![The fire, the sun and the walls that move out of the way](../../assets/blender/en/see-interior.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| Inside you see the sky instead of the wall | The normals go outward | `Alt + N` and **Flip** |
| The window sinks into the room | You pushed toward where the face looks | Type the number with a minus sign |
| A beam flickers | It touches the ceiling in the same plane | Lower it one centimeter |
| The stairs don't reach the top | You did not do the sum | Height divided by 0.2: number of steps |
| The room looks like a toy | The furniture does not follow real sizes | Table at 0.78, seat at 0.46 |
| The flame is a rectangle | The plane has no UV | In Edit Mode, `U` and **Reset** |

## Challenges

1. Turn the kitchen into a shop without touching the walls. Which five objects tell it?
2. Make the upper floor: the stairs reach a room with the sloping ceiling of the roof.
3. In the shader, put out the fire little by little and leave the embers: the firewood glows with no flame.
4. Make the room of someone who left in a hurry. You cannot use any text.

## Files

- [kitchen.blend](/assets/blender/files/kitchen.blend): the kitchen, with its pieces separate and painted.
- [kitchen.glb](/assets/blender/files/kitchen.glb): for the viewer.

## Explain it yourself

A friend goes into their room with the camera and sees the sky where the walls should be. Explain to them what a normal is, why their walls are not seen and why that same thing helps you look inside.
