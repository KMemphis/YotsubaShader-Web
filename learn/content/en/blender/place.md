---
title: Plan a place before you build it
summary: Make the model of a city with boxes, walk through it and find the mistakes before you model.
order: 17
part: Environments
---

**The problem:** you have made a study. Now you want the city around it. The first thing you feel like doing is modeling a beautiful house. Two weeks later you have ten houses. You stand in the street, and the street is narrow, you can't see where to go and the square is empty. Work has to be thrown away.

In this chapter you make the whole city with boxes, in one afternoon. Then you walk through it with the eyes of a person. The big mistakes show up here, when fixing them takes ten seconds.

![The model of the city](../../assets/blender/place-plan.jpg)

## First, on paper

Answer these questions before you open Blender:

- **Where is the player going?** To the observatory. It is the goal, and it has to be seen from the beginning.
- **Which way do they go?** They come in through a gate, go up a street, reach a square and climb a staircase.
- **What do they feel in each place?** The street is narrow and dark. The square is wide and bright. That change makes the arrival noticeable.
- **What do they find if they leave the path?** Some ruins, behind the houses.

With that you already have four zones. Now they need measurements.

### Everything is measured with a person

| Thing | Measurement | Why |
| --- | --- | --- |
| Person | 1.75 m tall | It is the ruler for everything else |
| Height of the eyes | 1.65 m | The game is seen from there |
| One floor of a house | 3 m | A comfortable ceiling and the thickness of the floor |
| Old street | 5 m wide | A cart and two people fit |
| Square | 20 to 25 m | You can recognize someone on the other side |
| Walking | 1.5 m per second | To count the path in time |

**How long does a path last?** Divide the meters by 1.5. From the gate to the observatory there are about 40 meters: 27 seconds. A walk of half a minute with nothing to see already feels long. That is why the city is small.

## The zones on the floor

1. In a new file, delete everything. Add a `mesh cube` and press `N`. Give it `56`, `64` and `0.4` in **Dimensions**, and put it at `0`, `0`, `-0.2`. Name it `Ground`.
2. Add the street: `5`, `19`, `0.04` at `-7`, `-18.5`, `0.02`. Name it `Street`.
3. Add the square: `24`, `20`, `0.04` at `2.5`, `1`, `0.02`. Name it `Square`.
4. Add the person: `0.45`, `0.3`, `1.75` at `-7`, `-25`, `0.875`. Name it `Person`.
5. Open the small arrow at the top right of the view. In **Color**, in the **Object** part, choose **Random**. Tick **Shadow** further down.

![The ground, the street, the square and a person](../../assets/blender/clips/c17-zones.mp4)

**What is Random for?** It gives each object a random color. With thirty gray boxes together you can't tell where one ends. It does not change the model, only the view.

**Why the person from the beginning?** Because a box with nothing beside it can be a house or a shoe box. With the person in front, you know.

## One house, and only one

1. Add a cube of `5`, `6`, `6` at `0`, `0`, `3`. It is two floors. Name it `House`.
2. Add the roof: `5.5`, `6.5`, `1.8` at `0`, `0`, `6.9`.
3. Go in with `Tab`, press `3` and select the top face. Press `S`, `X`, `0` and `Enter`. The face closes and a line is left.
4. Press `M` and choose **By Distance**. It joins the vertices that have ended up in the same place. Go out with `Tab`.
5. Holding `Shift`, click the house. Press `Ctrl + J`.
6. Press `Ctrl + A` and choose **All Transforms**.
7. Take the house to `-12`, `-24`, `0`.

![A house made of two boxes](../../assets/blender/clips/c17-house.mp4)

**Why do I make it at the center and then move it?** Because of the origin point. When you apply everything with the house at the center, the origin is on the floor, right below. So with height 0 the house always stands on the floor, and when you stretch it, it grows upward.

## The street fills up

1. With the house selected, press `Alt + D`, `Y`, `6.5` and `Enter`.
2. Press `Shift + R` three times. Each time it repeats the last action. There are now five houses.
3. Select the first three, with `Shift` and a click. Press `Alt + D`, `X`, `10` and `Enter`. It is the other side of the street.
4. Change the height of each house. In **Dimensions Z**, type a different number in each one.

![One house becomes a street](../../assets/blender/clips/c17-rows.mp4)

| Side | Heights, from the gate |
| --- | --- |
| Left | `7.8`, `9.6`, `7.8`, `11.4`, `8.5` |
| Right | `9.5`, `7.3`, `8.6` |

**Why Alt + D?** Because the copies share the mesh, like the books of the study. In the next chapter you change the box house for a real one. You only touch one, and they all change.

**Why different heights?** With all of them equal, the roofs make a straight line and the street looks like a wall. Different heights draw an edge that you recognize against the sky.

## The houses of the square

These face the square, so two of them are turned.

1. Select the last house on the right. Press `Alt + D` and `Enter`. The copy is left on top.
2. Type its position, `5.5`, `-12`, `0`. Set **Rotation Z** to `90` and the height to `8`.
3. Repeat for the next one: `12`, `-12`, `0`, with height `9.8`.
4. Add another one at `17`, `-5`, `0`, not turned and with height `8`.

![Two houses turned toward the square](../../assets/blender/clips/c17-square.mp4)

Add the city wall too, with five boxes:

| Name | Size | Position |
| --- | --- | --- |
| `WallLeft` | `18`, `1.4`, `6` | `-19`, `-29`, `3` |
| `WallRight` | `31`, `1.4`, `6` | `12.5`, `-29`, `3` |
| `GateTop` | `5`, `1.6`, `2` | `-7`, `-29`, `5.5` |
| `GateLeft` | `2.4`, `2.4`, `8.5` | `-10.5`, `-29`, `4.25` |
| `GateRight` | `2.4`, `2.4`, `8.5` | `-3.5`, `-29`, `4.25` |

And the ruins: five cylinders `0.9` wide, named `Column`. They all have different heights, because they are broken.

| Position in X, Y | Height |
| --- | --- |
| `24`, `-6` | `4.5` |
| `24`, `-2` | `5` |
| `24`, `2` | `2.2` |
| `20.5`, `-6` | `5` |
| `20.5`, `2` | `1.4` |

## The goal

The observatory is the tallest thing in the city. Put it in the far corner.

1. Add the terrace: a cube of `13`, `12`, `3` at `14.5`, `11.5`, `1.5`. Name it `Terrace`.
2. Add another cube of `4`, `6`, `3` at `11`, `2.5`, `1.5`. Name it `Ramp`.
3. Go in with `Tab`, press `2` and select the top edge that is farthest from the terrace. Press `G`, `Z`, `-3` and `Enter`.
4. Press `A`, `M` and **By Distance**. Go out with `Tab`. It is now a ramp.
5. Add a `mesh cylinder` of `7.2`, `7.2`, `12` at `14.5`, `12.5`, `9`. Name it `Tower`.
6. Add a `mesh uv sphere` of `8`, `8`, `8` at `14.5`, `12.5`, `15`. Name it `Dome`.

![The terrace, the ramp, the tower and the dome](../../assets/blender/clips/c17-tower.mp4)

**Why a ramp and not a staircase?** In this model only two things matter: how much room it takes and how much it climbs, 3 meters in 6. The steps arrive in chapter 22. Many games leave this ramp, invisible, under the staircase. That way the character climbs without small jumps.

From above, everything seems fine. Now the real test.

## Look with the eyes of the player

1. Add a `camera`. Put it at `-7`, `-33`, `1.65`, with rotation `97`, `0`, `-4`. Name it `Gate`.
2. In the camera tab, set **Focal Length** to `24`.
3. Press `0` on the numeric keypad.

**What do you see?** A street that goes nowhere. The observatory is 19 meters tall, it is the biggest thing in the city, and it does not appear. The houses on the right cover it.

**What can you change?** There are three options:

| Option | What happens |
| --- | --- |
| Make the tower taller | It would have to be more than twice as tall. It no longer looks like part of this city |
| Lower the houses | The street is no longer narrow and dark |
| Move the tower | It costs nothing |

Move it to the end of the street:

4. Press numpad `0` again to leave the camera. Select the four pieces of the observatory, with `Shift` and a click.
5. Press `G`, `X`, `-18` and `Enter`. Then `G`, `Y`, `5.5` and `Enter`.
6. Look through the camera again.

![Before, the tower is not seen, and after, it is](../../assets/blender/clips/c17-look.mp4)

Now the street points at the tower, and the ramp is in line with the street. Nobody has to explain to the player where to go.

This mistake can't be seen from above. With the city finished, moving it takes days. With boxes it has been two moves.

The place the observatory leaves is empty. Close it with three houses: at `17`, `4` with height `9.6`, at `16`, `11` with `8.2` and at `8.5`, `15` with `10.2`. Between the first one and the one you already had there is a gap of two and a half meters. It is the way to the ruins.

## Walk through the city

1. Look through the `Gate` camera.
2. Press `F3`, search for `walk navigation` and press `Enter`.
3. Hold down the `W` key to go forward. Move the mouse to look. `S`, `A` and `D` go back and to the sides.
4. Press `Esc` to come back. The camera returns to its place.

![A walk from the gate to the square](../../assets/blender/clips/c17-walk.mp4)

You go toward where you look, so if you look up, you rise. With the mouse wheel you change the speed. Ask yourself at each corner: **do I know where to go?** If the answer is no, something to look at is missing.

### One camera at each stop

Leave more cameras in place. When you change something, you look through all of them and you know if you have spoiled a view.

1. Add a camera at `-7`, `-13`, `1.65`, with rotation `103`, `0`, `-6` and a lens of `24`. Name it `Bend`.
2. With it selected, press `Ctrl + 0` on the numeric keypad. Now `0` looks through that one.
3. Make a third one, `Plaza`, at `4`, `-7`, `1.65`, with rotation `100`, `0`, `17`.

![The camera at the end of the street](../../assets/blender/clips/c17-cams.mp4)

![The gate, the end of the street and the square](../../assets/blender/place-views.jpg)

Look at the three. In the first one, the tower is small. In the second one it fills half the picture. In the third one you see the ramp and how to go up. Each stop gives you a little more.

## Tidy up before you go on

There are more than thirty objects and you are going to have hundreds. **Collections** are the folders of Blender.

1. In the search of the list, type `House`. Put the mouse over the list and press `A`.
2. With the mouse over the view, press `M`. Choose **New Collection**, type `Houses` and press `Enter` twice.
3. Press `Alt + A` to deselect everything. Clear the search.
4. Repeat with `Column` and the collection `Ruins`.

![The houses and the ruins, in their collection](../../assets/blender/clips/c17-sort.mp4)

**Why Alt + A?** Because the selection stays even if you search for something else. If you don't deselect them, the houses go along with the ruins.

Do the same with the observatory and with the wall. The eye of each collection hides all of it. Save the file as `place.blend`. It is the plan of the whole level.

## With shaders: measure the path and the view

**What do I want to know about my plan?** Two things that are not seen in a gray model: how long it takes to reach each place, and whether the goal stands out.

- **How do I show time?** With a line on the floor for every 10 seconds of walking. The distance is the speed times the time.
- **How do I know if something stands out?** You remove light and color, and leave only the distance. What is near is dark and what is far is light. If you recognize the tower like this, you will always recognize it.
- **What does it need from Blender?** To know what is roof, what is path and what is the goal.

### Paint the zones

Save a copy as `place-final.blend`.

1. Select the four pieces of the observatory, press `Ctrl + J` and name it `Observatory`. In **Vertex Paint**, fill it with green, `00FF00`, with `Ctrl + X`.
2. Select any house. Fill it with black.
3. Go in with `Tab`, press `3`, click the roof and press `Ctrl + L`. That selects everything joined to that face. Go out with `Tab`.
4. Go back to **Vertex Paint** and press `1`. Now you only paint the selected faces. Fill them with red, `FF0000`.
5. In the arrow of the view, in **Color**, choose **Attribute**. Look at the city.

![You paint one house and they are all painted](../../assets/blender/clips/c17-paint.mp4)

You have painted one house and all fourteen have been painted. That is the advantage of sharing the mesh.

| Object | Color | What it is |
| --- | --- | --- |
| `Street` and `Square`, joined as `Route` | Blue, `0000FF` | Path |
| `Person` | White, `FFFFFF` | Person |
| The rest, joined as `City` | Black, `000000` | Ground, wall and ruins |

Export it as `place.glb`, with **Use Vertex Color** set to **Active**, as always.

### The shader

Create `Plan.cs`:

```csharp title="Plan.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct PlanSettings
{
    public float Hour;        // ui: 0..1 default 0.35
    public float Lines;       // ui: 0..1 default 1
    public float Speed;       // ui: 1..6 default 1.5
    public float StartX;      // ui: -28..28 default -7
    public float StartY;      // ui: -32..32 default -28
    public float Fog;         // ui: 0..1 default 0.3
    public float Silhouette;  // ui: 0..1 default 0
    public vec4 Goal;         // ui: color default 1,0.72,0.3
}

public class Plan : Scene
{
    [uniform, layout(0, 1)]
    protected PlanSettings Settings;

    // How much one Blender meter measures in the viewer: 2 / 64.
    protected const float Meter = 0.03125f;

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

        // 1. Each zone with its color, from what you painted in Blender.
        float roof = pixel.Color.X * (1f - pixel.Color.Y);
        float goal = pixel.Color.Y * (1f - pixel.Color.X);
        float path = pixel.Color.Z * (1f - pixel.Color.X);
        float person = pixel.Color.X * pixel.Color.Y;
        vec3 color = mix(new vec3(0.30f, 0.31f, 0.33f), new vec3(0.42f, 0.16f, 0.10f), roof);
        color = mix(color, new vec3(0.50f, 0.45f, 0.36f), path);
        color = mix(color, Three(Settings.Goal), goal);
        color = mix(color, new vec3(0.9f, 0.1f, 0.25f), person);

        // 2. The sun crosses the sky: it rises on the right and sets on the left.
        float turn = mix(0.25f, 2.9f, Settings.Hour);
        vec3 sun = normalize(new vec3(cos(turn), sin(turn), 0.45f));
        float low = 1f - sun.Y;
        vec3 sunColor = mix(new vec3(1.1f, 1.05f, 0.95f), new vec3(1.2f, 0.6f, 0.3f), low * low);
        vec3 sky = mix(new vec3(0.14f, 0.15f, 0.18f), new vec3(0.30f, 0.38f, 0.52f), n.Y * 0.5f + 0.5f);
        color *= sky + sunColor * max(dot(n, sun), 0f);

        // 3. Time: one line for every 10 seconds of walking from the start.
        vec2 meters = new vec2(pixel.Point.X, -pixel.Point.Z) / Meter;
        float away = length(meters - new vec2(Settings.StartX, Settings.StartY));
        float stretch = Settings.Speed * 10f;
        float rest = away - stretch * floor(away / stretch + 0.5f);
        float line = 1f - smoothstep(0.15f, 0.35f, abs(rest));
        float height = pixel.Point.Y / Meter + 9.3f;
        float ground = smoothstep(0.6f, 0.8f, n.Y) * (1f - smoothstep(3.1f, 3.3f, height));
        color = mix(color, new vec3(0.25f, 0.85f, 1f), line * ground * Settings.Lines);

        // 4. The fog: what is far loses contrast.
        vec3 air = mix(new vec3(0.42f, 0.5f, 0.6f), new vec3(0.75f, 0.45f, 0.32f), low * low);
        float distance = length(Three(Data.CameraPosition) - pixel.Point) / Meter;
        float fog = 1f - exp(distance * distance * Settings.Fog * -0.00012f);
        color = mix(color, air, fog);

        // 5. The silhouette: no light and no color, only the distance.
        float middle = length(Three(Data.CameraPosition)) / Meter;
        vec3 cutout = mix(new vec3(0.02f, 0.03f, 0.05f), air, smoothstep(-35f, 22f, distance - middle));
        color = mix(color, cutout, Settings.Silhouette);
        return new vec4(color, 1f);
    }
}
```

Read it in parts:

| Part | What it does |
| --- | --- |
| `Meter` | The city measures 64 meters and the viewer makes it 2. One meter is `2 / 64` |
| 1 | White has red and green. That is why the person is `X * Y`, and each zone subtracts the others |
| 2 | `turn` is the angle of the sun. When it is low, the light turns orange |
| 3 | `rest` is the distance to the nearest line. Close to 0, it paints |
| 4 | `exp` of a negative number: 1 next to the camera and almost 0 far away |
| 5 | It compares each point with the middle of the city: in front, almost black; behind, the color of the air |

**Why divide by `Meter`?** Because that way you think in meters, as in Blender. The start is at `-7`, `-28`, the same numbers you see in the sidebar.

**Do the lines measure the path?** They measure in a straight line, without going around the houses. The real time is always the same or longer. For a straight street it is exact.

### Look at it

1. Choose **Plan** and drag `place.glb`.
2. Count the lines from the gate. The ramp starts after the second one: more than 20 seconds.
3. Raise `Speed` to 4. It is someone running. The lines move apart.
4. Move `StartX` and `StartY` to the square. Now you measure from there.
5. Raise `Silhouette` to 1 and lower the camera. The tower separates from the houses.
6. Lower `Silhouette` and move `Hour`. Look for the hour when the tower gets the light and the street does not.

![The time lines, the silhouette and the hour](../../assets/blender/en/see-place.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The house sinks when you change its height | The origin is at its center | Put it at the center of the scene and apply everything |
| `Shift + R` does something else | It repeats the last thing, whatever it is | Press it right after duplicating |
| From the camera everything looks huge | The camera is below the eyes | Its height is `1.65` |
| The city looks like a toy | Things do not have the measurements of a person | Put `Person` beside them and compare |
| An object comes out white in the viewer | You have not painted it | Paint it, even if it is black |

## Challenges

1. Add a second, small goal in the square: a fountain. From which camera is it seen first?
2. Make the street turn halfway, so the tower only appears when you turn. Is it better or worse?
3. In the shader, count the time in another way: paint green everything that is less than 20 seconds away.
4. Plan a fishing village. Answer the four questions first, on paper.

## Files

- [place-hidden.blend](/assets/blender/files/place-hidden.blend): the city with the tower in the wrong place.
- [place.blend](/assets/blender/files/place.blend): the plan, with its collections and its three cameras.
- [place-final.blend](/assets/blender/files/place-final.blend): painted for the shader.
- [place.glb](/assets/blender/files/place.glb): for the viewer.

## Explain it yourself

A friend shows you their castle from above and it is beautiful. They say that players get lost. Explain what you would ask them to do before touching any wall, and what you expect to find.
