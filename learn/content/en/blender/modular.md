---
title: Pieces that repeat and a street of houses
summary: Make seven pieces that fit together, build three different houses with them and change the boxes of the city for real houses.
order: 18
part: Environments
---

**The problem:** the city has fourteen houses made of boxes. If you model fourteen real houses, it takes a month. If you model one and copy it, it shows at first sight.

The solution is not to model houses. You model **pieces**: a piece of wall, a window, a door, a corner. With the same pieces in another order you get another house.

![The street, made with seven pieces](../../assets/blender/modular-town.jpg)

## The rule before the pieces

For two pieces to fit without looking, they all have to follow the same measurements. Decide them now:

| Rule | Value | Why |
| --- | --- | --- |
| Width | 1 or 2 meters | The house is 6 by 5: it can always be filled |
| Height | 3 meters | It is one floor, as in the plan |
| Origin | Bottom left, on the outside | The piece at 2 starts exactly at 2 |
| Thickness | Inward | On the outside, they all stay on the same line |
| Ornaments | Inside their square | So they don't step on the piece beside them |

**What happens if you skip the last one?** My first window was 1 meter wide and the shutters stuck out at the sides. On its own it looked fine. Next to the door, the shutter covered half the door. The solution was to make the window 2 meters wide, with the shutters inside.

![The seven pieces](../../assets/blender/modular-kit.jpg)

## The wall

1. In a new file, delete everything. Add a `mesh cube` of `1`, `0.2`, `3` at `0.5`, `0.1`, `1.5`. Name it `Wall`.
2. Press `Ctrl + A` and choose **All Transforms**.

![The simplest piece](../../assets/blender/clips/c18-wall.mp4)

The origin point has gone to the center of the scene, which is the corner of the wall. It is the same trick as in the box house.

## A wall with a hole

Move `Wall` aside. In the study you opened the window with a **Boolean**. Here you are going to use another way, which leaves the mesh clean: cut the wall into squares and open the one in the center.

1. Add a cube of `2`, `0.2`, `3` at `1`, `0.1`, `1.5`. Name it `Window` and apply everything.
2. Go in with `Tab`. Put the mouse on the top edge and press `Ctrl + R`. Type `2`, click and press `Esc`. They are two vertical cuts.
3. Press `S`, `X`, `1.35` and `Enter`. The cuts move apart to 0.55 and 1.45.
4. Put the mouse on the left edge and repeat `Ctrl + R`, `2`, click and `Esc`. Press `S`, `Z`, `1.5` and `Enter`. Then `G`, `Z`, `0.15` and `Enter`.
5. Press `3`. Select the face in the center. Turn the view and, with `Shift`, select the one behind too.
6. Press `F3`, search for `bridge edge loops` and press `Enter`. Go out with `Tab`.

![Two cuts, another two, and the hole](../../assets/blender/clips/c18-hole.mp4)

**What does Bridge do?** It joins two borders with new faces. With two faces selected, it deletes them and joins their borders. The result is a tunnel: the opening of the window, with its thickness.

**Why 1.35?** `Ctrl + R` with 2 spreads the cuts into three equal parts: 0.67 and 1.33. They are 0.33 from the center, and you want them at 0.45. You divide 0.45 by 0.33 and get 1.35.

## The frame and the glass

1. Add a cube of `0.9`, `0.12`, `1.5` at `1`, `0.08`, `1.65`. Name it `Frame`. Press `Ctrl + A` and choose **Scale**.
2. Go in with `Tab`, press `3` and select the front face and the back one.
3. Press `I`, `0.08` and `Enter`. Each face now has a smaller one inside.
4. Repeat `bridge edge loops`. It is now a frame. Go out with `Tab`.
5. Add the glass, `Glass`: `0.74`, `0.04`, `1.34` at `1`, `0.1`, `1.65`.
6. Add a bar, `Bar`: `0.05`, `0.07`, `1.34` at `1`, `0.09`, `1.65`.

![A frame made with the same idea](../../assets/blender/clips/c18-frame.mp4)

Three boxes are missing:

| Piece | Size | Position |
| --- | --- | --- |
| `BarAcross` | `0.74`, `0.07`, `0.05` | `1`, `0.09`, `1.95` |
| `Sill`, under the window | `1.1`, `0.26`, `0.09` | `1`, `-0.03`, `0.855` |
| `Lintel`, above the window | `1.14`, `0.16`, `0.14` | `1`, `-0.02`, `2.47` |

**Why does the sill stick out?** In a real house it keeps the rain away from the wall. In your model it makes a shadow, and that shadow says that the window has depth. They are 12 triangles very well spent.

## The shutters

1. Add a cube of `0.43`, `0.05`, `1.5` at `0.315`, `-0.03`, `1.65`. Name it `Leaf`.
2. Add a strip of `0.35`, `0.04`, `0.05` at `0.315`, `-0.07`, `1`. Name it `Slat` and apply the scale.
3. Give it an **Array** of `3` with **Offset** `0`, `0`, `0.65`.
4. Search for `visual geometry` with `F3`. It turns the modifier into mesh.
5. With `Shift`, click `Leaf`. Press `Ctrl + J` and name it `Shutter`.
6. Press `Alt + D`, `X`, `1.37` and `Enter`.

![A shutter and its copy](../../assets/blender/clips/c18-shutter.mp4)

## Paint and join

Paint each object in **Vertex Paint** before joining. Afterward it would be slower to select the faces.

| What it is | Color | Objects |
| --- | --- | --- |
| Wall | `000000` | `Window`, `Wall` |
| Stone | `00FF00` | `Sill`, `Lintel` |
| Wood | `FFFF00` | `Frame`, `Bar`, `BarAcross` |
| Painted | `0000FF` | Both `Shutter` |
| Glass | `FF0000` | `Glass` |

Before joining, duplicate everything except the shutters. That copy, joined, is another piece: `WindowPlain`.

1. Hide the other pieces and press `A`.
2. With `Shift`, click the wall. Now it is the active object.
3. Press `Ctrl + J`.

![Nine objects become one](../../assets/blender/clips/c18-join.mp4)

**Why does the wall have to be the active one?** Because the joined object keeps the origin of the active one. The origin of the wall is at the corner. The origin of the glass is at its center, and with it the piece would no longer fit.

## The other pieces

You already know how to make them all. These are their measurements:

| Piece | Parts |
| --- | --- |
| `Door`, 1 m | Wall with an opening from 0.05 to 0.95 and 2.3 high. Wooden frame of 0.09. Painted leaf of `0.72`, `0.05`, `2.21` with four panels of `0.24`, `0.04`, `0.7`. Stone step of `1`, `0.4`, `0.14`. Small wooden roof of `1`, `0.34`, `0.1` |
| `Corner` | Two stone blocks, one of `0.36`, `0.36`, `0.48` and another of `0.3`, `0.3`, `0.52` on top. An **Array** of 3, every meter |
| `Ledge` | The line between two floors: stone of `1`, `0.16`, `0.16` |
| `Base` | The bottom strip: stone of `1`, `0.14`, `0.7` |

If you get stuck with one, open it in [modular.blend](/assets/blender/files/modular.blend) and look at its parts. Put the pieces in a row, in front, and keep them in a collection named `Kit`.

## Build the front

1. Select `Window` and press `Alt + D` and `Enter`. Put the copy at `0`, `0`, `0`.
2. Do the same with `Door`, at `2`, `0`, `0`. And with `Wall`, at `3`, `0`, `0`.
3. Select the first window and press `Alt + D`, `X`, `4` and `Enter`.
4. Put a `Base` on each meter, except under the door.

![The ground floor, piece by piece](../../assets/blender/clips/c18-front.mp4)

**Do you see what you have not done?** You have not moved the view closer to join borders. All the numbers are whole: 0, 2, 3 and 4. That is what you get for following the rule.

### The upper floor, and changing a piece

1. Put a `Ledge` at `0`, `0`, `3` and copy it five times, every meter.
2. Select the first window and press `Alt + D`, `Z`, `3` and `Enter`.
3. Press `Alt + D`, `X`, `2` and `Enter`. Then `Shift + R`.
4. Click the window in the center. With `Shift`, click `WindowPlain`, the one in the row.
5. Press `Ctrl + L` and choose **Link Object Data**.

![The window in the center changes its mesh](../../assets/blender/clips/c18-floor.mp4)

**Link Object Data** gives one object the mesh of another. The object does not move: only what it is changes. Since both windows are 2 meters wide, they fit the same. This is how you change a front in seconds.

## The other sides

The same pieces work for the four sides. You only turn them.

1. Copy `Wall` and put it at `6`, `0`, `0`.
2. Set **Rotation Z** to `90`. Now the width goes to the back and the thickness goes inward.
3. Press `Alt + D`, `Y`, `1` and `Enter`.
4. Copy `Window`, put it at `6`, `2`, `0` and turn it the same way. Close it with another wall at `6`, `4`, `0`.
5. Put a `Corner` at `6`, `0`, `0` and another one 3 meters higher.

![The right side, with the pieces turned](../../assets/blender/clips/c18-side.mp4)

| Side | Starts at | Rotation |
| --- | --- | --- |
| Front | `0`, `0` | `0` |
| Right | `6`, `0` | `90` |
| Back | `6`, `5` | `180` |
| Left | `0`, `5` | `270` |

**Why is the corner separate?** Where two sides meet, the walls cross. The stone piece covers it. In old houses it is there for the same reason: it is where the wall gets the most knocks.

## The roof

1. Add a cube of `6`, `5`, `2.2` at `3`, `2.5`, `7.1`. Name it `Gable` and apply the scale.
2. Go in with `Tab`, press `3` and select the top face. Press `S`, `Y`, `0` and `Enter`. Then `M` and **By Distance**.
3. Select the two sloping faces. Press `Shift + D` and `Enter`, and then `P` and **Selection**. Go out with `Tab`.
4. Click the roof. If you select `Gable`, click again in the same place: Blender goes to the one below. Name it `Roof`.
5. Press `S`, `1.12` and `Enter`. Then `G`, `Z`, `0.1` and `Enter`.
6. Add a **Solidify** modifier with **Thickness** `0.2`.

![The roof comes out of the walls](../../assets/blender/clips/c18-roof.mp4)

Paint `Gable` black, like the wall, and `Roof` with `FF00FF`.

**Why does the roof stick out?** Because the shadow of that edge separates the wall from the roof. Without it, the house looks like a box with a lid.

## One single mesh

Each house has 84 objects. For the city you want one.

1. Hide the `Kit` collection. Press `A` and, with `Shift`, click the roof.
2. Press `Shift + D` and `Enter`. You work on a copy, and the loose pieces stay so you can change things later.
3. Search for `visual geometry` with `F3`. Press `Ctrl + J` and name the result `HouseA`.
4. Press `Shift + H`. It hides everything that is not selected.
5. Press `G`, `X`, `-3`, `Enter`, and `G`, `Y`, `-2.5`, `Enter`. Apply everything with `Ctrl + A`.

![From 84 objects to one](../../assets/blender/clips/c18-one.mp4)

**Why Shift + D and not Alt + D?** With `Alt + D`, the copies share the mesh with the pieces of the kit. When you join them, you would break the kit. `Shift + D` copies the mesh too.

Make two more houses with the same pieces: `HouseB`, with three floors, and `HouseC`, with the door at one end. Mine are in `modular.blend`, in the `Houses` collection.

## From boxes to houses

Open `place.blend`, the plan of the previous chapter.

1. Search for `append` with `F3`. Go into `modular.blend`, into `Collection`, and bring `Houses`.
2. Select the boxes you want to change, with `Shift`. The last one, `HouseA`.
3. Press `Ctrl + L` and **Link Object Data**.
4. Press `Alt + S`. It sets the scale back to 1.
5. Turn each house so that its door faces the street. On the left side, `90`. On the right one, `-90`.

![The boxes become houses](../../assets/blender/clips/c18-town.mp4)

**Why remove the scale?** In the plan you stretched the box to change its height. If you stretch a real house, you stretch the windows too. The height is no longer changed with the scale: it is changed with one more floor.

Repeat with `HouseB` and `HouseC`. They are three meshes for fourteen houses. Look through the `Gate` camera: the street still leads to the tower.

## With shaders: a city that lights up

**What do I want to see?** The windows at night, some lit and some not, and each house with its own color.

The three houses are three meshes with six painted colors. Nobody has marked which window is which. How does the shader tell them apart?

- **What do I know about each window?** Where it is. The rule of the kit says that floors are 3 meters high and that the centers of the windows fall on a whole number.
- **How do I get its address?** You divide the height by 3 and keep the whole part: it is the floor. You round the width: it is the window.
- **How do I decide if it is lit?** With a random number that comes from its address. It is always the same for the same window.
- **And the color of the house?** The same way, with the number of the house.

It is the same idea as the cells of letters in the study. There, the shader invented the grid. Here, you have built it.

To see it up close use [street.glb](/assets/blender/files/street.glb): the three houses in a row, every 6.5 meters, with the ground and a person. The ground is painted with `00FFFF` and the person, white.

Create `Facade.cs`:

```csharp title="Facade.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct FacadeSettings
{
    public float Night;    // ui: 0..1 default 0.8
    public float Lit;      // ui: 0..1 default 0.55
    public float Variety;  // ui: 0..1 default 1
    public float Tiles;    // ui: 0..1 default 1
    public float Dirt;     // ui: 0..1 default 0.6
    public vec4 Inside;    // ui: color default 1,0.66,0.28
}

public class Facade : Scene
{
    [uniform, layout(0, 1)]
    protected FacadeSettings Settings;

    // How much one meter measures in the viewer: 2 / 22.
    protected const float Meter = 0.0909f;

    // A number between 0 and 1 that is always the same for the same three values.
    protected static float Random(vec3 p)
    {
        return fract(sin(dot(p, new vec3(12.9898f, 78.233f, 37.719f))) * 43758.5453f);
    }

    // Soft patches: it mixes the random numbers of the eight corners.
    protected static float Patches(vec3 p)
    {
        vec3 c = floor(p);
        vec3 f = fract(p);
        vec3 s = f * f * (new vec3(3f, 3f, 3f) - f * 2f);
        float a = mix(Random(c), Random(c + new vec3(1f, 0f, 0f)), s.X);
        float b = mix(Random(c + new vec3(0f, 1f, 0f)), Random(c + new vec3(1f, 1f, 0f)), s.X);
        float d = mix(Random(c + new vec3(0f, 0f, 1f)), Random(c + new vec3(1f, 0f, 1f)), s.X);
        float e = mix(Random(c + new vec3(0f, 1f, 1f)), Random(c + new vec3(1f, 1f, 1f)), s.X);
        return mix(mix(a, b, s.Y), mix(d, e, s.Y), s.Z);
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

        // 1. From the viewer to meters, as in Blender: X to the right, Y to the back, Z up.
        vec3 m = new vec3(pixel.Point.X, -pixel.Point.Z, pixel.Point.Y) / Meter + new vec3(0f, -2.5f, 5.62f);

        // 2. Which piece is it? What you painted in Blender.
        vec3 k = step(new vec3(0.5f, 0.5f, 0.5f), Three(pixel.Color));
        float glass = k.X * (1f - k.Y) * (1f - k.Z);
        float stone = k.Y * (1f - k.X) * (1f - k.Z);
        float shutter = k.Z * (1f - k.X) * (1f - k.Y);
        float wood = k.X * k.Y * (1f - k.Z);
        float roof = k.X * k.Z * (1f - k.Y);
        float ground = k.Y * k.Z * (1f - k.X);
        float person = k.X * k.Y * k.Z;

        // 3. Which house is it? There is one every 6.5 meters.
        float house = floor((m.X + 9.75f) / 6.5f);
        float luck = Random(new vec3(house, 3f, 7f));
        vec3 plaster = mix(new vec3(0.72f, 0.60f, 0.44f), new vec3(0.60f, 0.36f, 0.26f), step(0.45f, luck) * Settings.Variety);
        plaster = mix(plaster, new vec3(0.52f, 0.58f, 0.60f), step(0.8f, luck) * Settings.Variety);
        vec3 painted = mix(new vec3(0.10f, 0.26f, 0.24f), new vec3(0.34f, 0.10f, 0.08f), step(0.5f, fract(luck * 7f)) * Settings.Variety);

        vec3 color = plaster;
        color = mix(color, new vec3(0.42f, 0.40f, 0.37f), stone);
        color = mix(color, painted, shutter);
        color = mix(color, new vec3(0.17f, 0.10f, 0.06f), wood);
        color = mix(color, new vec3(0.20f, 0.19f, 0.18f), ground);
        color = mix(color, new vec3(0.55f, 0.12f, 0.16f), person);

        // 4. The tiles: rows of 25 centimeters. Each row covers a bit of the one below.
        float tileRow = m.Z / 0.25f;
        float tileColumn = m.X / 0.3f + floor(tileRow) * 0.5f;
        float curve = abs(fract(tileColumn) - 0.5f) * 2f;
        float tileShade = mix(1f, 0.55f + 0.45f * fract(tileRow), Settings.Tiles) * (1f - curve * curve * 0.45f * Settings.Tiles);
        float baked = Random(new vec3(floor(tileColumn), floor(tileRow), house));
        vec3 clay = mix(new vec3(0.40f, 0.14f, 0.08f), new vec3(0.58f, 0.26f, 0.15f), baked * Settings.Tiles);
        color = mix(color, clay * tileShade, roof);

        // 5. The dirt: patches, and more of it near the ground.
        float patch = Patches(m * 1.3f) * 0.6f + Patches(m * 5f) * 0.4f;
        float low = exp(max(m.Z, 0f) * -0.9f);
        color *= 1f - Settings.Dirt * (1f - glass) * (patch * 0.45f + low * 0.4f);

        // 6. The light outside: from day to night.
        vec3 sun = normalize(new vec3(0.5f, 0.75f, 0.75f));
        vec3 day = new vec3(0.42f, 0.46f, 0.55f) + new vec3(1.0f, 0.90f, 0.72f) * max(dot(n, sun), 0f);
        vec3 moon = new vec3(0.10f, 0.13f, 0.22f) + new vec3(0.16f, 0.21f, 0.36f) * max(dot(n, sun), 0f);
        color *= mix(day, moon, Settings.Night);

        // 7. Each window has an address: house, meter, floor and front.
        float along = mix(m.X - (house * 6.5f - 9.5f), m.Y + 2.5f, step(0.5f, abs(n.X)));
        vec3 address = new vec3(house * 10f + floor(along + 0.5f), floor(m.Z / 3f), floor(n.X * 2f + n.Z + 0.5f));
        float turnOn = Random(address);
        float lit = step(turnOn, Settings.Lit) * Settings.Night;
        float tall = fract(m.Z / 3f);
        float curtain = smoothstep(0.20f, 0.24f, abs(along - floor(along + 0.5f)));
        vec3 within = Three(Settings.Inside) * (0.7f + 0.9f * tall) * (1f - curtain * 0.5f) * (0.75f + 0.5f * fract(turnOn * 31f));
        vec3 v = ToCamera(pixel.Point);
        float rim = pow(1f - max(dot(n, v), 0f), 3f);
        vec3 unlit = mix(new vec3(0.16f, 0.24f, 0.32f), new vec3(0.02f, 0.03f, 0.06f), Settings.Night) * (0.5f + rim);
        vec3 pane = mix(unlit, within, lit);
        color = mix(color, pane, glass);

        // 8. What comes out of the windows lights the ground in front.
        float ahead = Saturate(-m.Y - 2.4f) * exp((m.Y + 2.5f) * 0.55f);
        color += Three(Settings.Inside) * (ground * ahead * Settings.Lit * Settings.Night * 0.30f);
        return new vec4(color, 1f);
    }
}
```

Read it in parts:

| Part | What it does |
| --- | --- |
| 1 | It goes from viewer units to Blender meters. The model is 22 meters wide |
| 2 | `step` leaves each channel at 0 or 1. Each piece is a combination |
| 3 | `house` is 0, 1 or 2. That number chooses the color of the wall and of the painted wood |
| 4 | The tiles are rows of 25 centimeters. `floor(tileRow) * 0.5` moves the odd rows half a tile |
| 5 | `exp` adds more dirt near the ground, where the rain splashes |
| 7 | `address` puts together house, window, floor and side. `turnOn` is its random number |
| 8 | A little light on the ground, stronger next to the wall |

**Why `step(turnOn, Lit)`?** Because `turnOn` is between 0 and 1. If `Lit` is 0.55, the ones with a smaller number light up: a little more than half. When you raise the setting more of them light up, and the ones that were already lit do not go off.

**Why not paint the lit windows in Blender?** Because the three houses repeat through the city. All of them would have the same ones lit.

### Look at it

1. Choose **Facade** and drag `street.glb`.
2. Move `Lit` from 0 to 1, slowly. Each window has its moment.
3. Lower `Night` to 0. Look at the color of each house.
4. Set `Variety` to 0. The three are the same: that is how it would look without this trick.
5. Lower `Tiles` and `Dirt`. Compare how much each one does.

![The windows light up one by one](../../assets/blender/en/see-modular.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| There is a gap between two pieces | The origin is not at the corner | Join with the wall as the active object |
| The turned piece sticks out of the house | The thickness goes outward | The wall goes from `0` to `0.2` in Y |
| When you join one house, the others change | You joined copies that share the mesh | Duplicate first with `Shift + D` |
| `bridge edge loops` does nothing | Only one face is selected | Select the one behind too |
| The windows come out tall and narrow | The house keeps the scale of the box | `Alt + S` |
| A window lights up halfway | Its center does not fall on a whole number | Put it in its place on the grid |

## Challenges

1. Make a new 2-meter piece: a balcony, or a shop with an awning. Change a window for it.
2. Build an 8-meter house without modeling anything.
3. In the shader, turn off the upper windows after a certain hour, as if people went to sleep.
4. Look for a photo of a street in your city. How many different pieces are there really?

## Files

- [modular.blend](/assets/blender/files/modular.blend): the kit, the built pieces and the three houses.
- [town.blend](/assets/blender/files/town.blend): the city with its houses.
- [street.blend](/assets/blender/files/street.blend) and [street.glb](/assets/blender/files/street.glb): the three houses in a row.

## Explain it yourself

A friend has modeled ten beautiful windows, each one with a different size. Now they don't fit in any wall. Explain to them what they should have decided first and why that decision also helps them in the shader.
