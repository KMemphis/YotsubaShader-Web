---
title: A street with life, and the rain
summary: Make the ground, the curb, a street lamp, a cart and some barrels, place them with snapping and wet the street with a rain shader.
order: 20
part: Environments
---

**The problem:** you already have real houses, but the street is a gray rectangle. The fronts come out of the ground as if someone had stuck them there. And nothing tells you that people live here.

A street has three layers: **the ground**, what is **fixed**, like a street lamp, and what **someone has left**, like a barrel. They are made in that order.

![The street in the rain](../../assets/blender/streets-rain.jpg)

## Before modeling

**Where does the water go?** It seems a strange question, but it decides the shape of every old street. The ground goes down toward a channel and the sidewalk is higher, so that no water gets into the houses. If you make that shape, the ground is no longer flat, and the rain will have somewhere to gather.

**Where does a cart go through?** It needs two and a half meters free. Everything else goes against the wall.

**Who has left each thing?** Someone is unloading a cart in front of a shop. That gives you the barrels, the crates and the sign. The bench belongs to a neighbor.

| Measurement | Value |
| --- | --- |
| Height of the sidewalk | 0.16 |
| Depth of the channel | 0.1 |
| A paving stone | 0.24 by 0.16 |
| A street lamp | 3.2 high |
| A cart wheel | 0.96 wide |

## The ground

1. In a new file, press `Shift + A` and type `mesh plane`. Go down to the second result and press `Enter`.
2. Give it `13.2`, `4.1` and put it at `0`, `-3.15`, `0`. Name it `Road` and apply everything.
3. Go in with `Tab`. Put the mouse on the short edge and press `Ctrl + R`, click and `Esc`. It is a cut along the street.
4. Press `G`, `Y`, `-0.7` and `Enter`.
5. Press `Ctrl + B`, `0.2` and `Enter`. The cut opens into two.
6. Press `G`, `Z`, `-0.1` and `Enter`. Go out with `Tab`.

![A cut that opens and goes down](../../assets/blender/clips/c20-road.mp4)

They are ten centimeters. Standing up you hardly see them, but the light changes on each face and the ground stops being a patch of a single color.

**And the paving stones?** There are more than a thousand. With 9 faces each, the ground would have more triangles than the two houses together, and you look at them from above. The shader draws them. Model only what changes the silhouette: the edge of the sidewalk, yes; the stone in the middle, no.

## The curb: copies that follow a curve

The sidewalk gets wider in front of the shop. The curb has to follow that shape, with separate stones.

1. Draw a `curve bezier`, as in the chapter on curves. It goes from `-6.6`, `-1` to `6.6`, `-1.7`, and goes down in the middle. Name it `CurbLine`.
2. Add a cube of `0.645`, `0.3`, `0.2` at `0`, `0`, `0`. Name it `Curb` and apply everything.
3. Add a **Bevel** with **Amount** `0.02`.
4. Add an **Array** and change **Shape** to **Curve**.
5. In **Curve Object**, choose `CurbLine`.
6. Change **Count Method** to **Distance** and type `0.66`.

![The stones follow the line](../../assets/blender/clips/c20-curb.mp4)

**Why Distance?** With **Count** you say how many you want, and they are spread out: if you make the curve longer, they move apart. With **Distance** you say how often there is one. You make the curve longer and more stones come out.

**Why is the stone lying down?** When it follows a curve, the width of the piece goes along it and its Y points up. That is why the `0.3`, which is the height, goes in Y.

**Why is each stone a bit shorter than the distance?** `0.645` against `0.66` leaves a gap of a centimeter and a half. That dark line is what you see from afar.

Make the sidewalk with a plane that reaches the curb, at `0.16` high.

## A wheel: copies in a circle

1. Add a `mesh cylinder` of `0.96`, `0.96`, `0.08` at `0`, `0`, `0.48`, with rotation `90`, `0`, `0`. Name it `Rim` and apply the scale.
2. Go in with `Tab`, press `3` and select the two big faces, with `Shift`. Press `I`, `0.07` and `Enter`. Then `F3` and `bridge edge loops`. It is the same frame as the window, but round.
3. Go out with `Tab`. Add a spoke: a cube of `0.38`, `0.035`, `0.045` at `0.23`, `0`, `0`. Name it `Spokes` and apply everything.
4. Press `G`, `Z`, `0.48` and `Enter`.
5. Give it an **Array** with **Shape** set to **Circle**, **Central Axis** to **Y** and **Count** to `8`.
6. Add the hub: a cylinder of `0.16`, `0.16`, `0.18` at `0`, `0`, `0.48`, turned the same way.

![Eight spokes come out of one](../../assets/blender/clips/c20-wheel.mp4)

**Why do you apply the spoke before raising it?** The copies turn around the origin point. When you apply everything, the origin goes to `0`, `0`, `0`, which is one end of the spoke. Then you raise both things together to the center of the wheel.

With two wheels, an axle and some boards you already have the cart. Rest it on its front legs, turned a little: someone put it down there a moment ago.

## A barrel

1. Add a cylinder of `0.48`, `0.48`, `0.84` at `0`, `0`, `0.42`. Name it `Barrel` and apply everything.
2. Go in with `Tab`, put the mouse on one side and press `Ctrl + R`, `3`, click and `Esc`.
3. Press `S`, `Shift + Z`, `1.22` and `Enter`. The three cuts get wider.
4. Press `2` and `Alt + click` the cut in the middle. Press `S`, `Shift + Z`, `1.07` and `Enter`.
5. Go out with `Tab`. Add a hoop: a cylinder of `0.565`, `0.565`, `0.06` at `0`, `0`, `0.18`. Name it `Hoop`. Copy it with `Alt + D`, `Z`, `0.48` and `Enter`.

![Three cuts and two hoops](../../assets/blender/clips/c20-barrel.mp4)

**What does `Shift + Z` do?** It locks the Z axis: the scale goes in X and in Y at the same time. The barrel gets wider without growing taller.

**Are three cuts enough?** Yes. The belly of the barrel shows at its edge. With more cuts it would be rounder, but from two meters away you cannot tell.

## The street lamp and the rest

| What | How |
| --- | --- |
| Street lamp | A post with 8 sides and a wider base. On top, the lantern of your second model, bigger |
| Crates | A cube with a strip on each corner. Three sizes |
| Bench | Three boards of `1.5` and two legs |
| Sign | A bar that comes out of the wall and a board that hangs |

Join each object with `Ctrl + J` and leave its origin on the ground, under the center. You need it for the next step.

## Place things with snapping

The street goes up and down. Placing each thing by hand, with numbers, is slow. **Snapping** rests it on the ground for you.

1. At the top, next to the magnet icon, open the arrow. In **Snap Base** choose **Center**, and in **Snap Target**, **Face**.
2. Press `Shift + Tab`. Snapping turns on.
3. Select the barrel, press `Alt + D` and move the mouse to the sidewalk. Click.
4. Repeat for the second one.
5. Press `R`, `Z`, `40` and `Enter`. Then `S`, `0.9` and `Enter`.
6. Press `Shift + Tab` to turn it off.

![The barrel climbs onto the sidewalk by itself](../../assets/blender/clips/c20-place.mp4)

**Why Center?** It says which point of the object sticks. With **Center** it is the origin point, which is at the base. With **Closest** it would be the point nearest to the mouse, and the barrel could end up sunk.

**Why do you turn and shrink the copy?** Two identical barrels stand out. A turn changes the light it gets, and 10 percent less is enough for them to look like two.

### How to group things

- **Make groups of three:** something big, something medium and something small. Two barrels and a crate work. Six barrels in a row look like a warehouse.
- **Put things against something:** a wall, a corner or each other. A barrel in the middle of the street is a mistake, or a clue.
- **Leave empty places.** The piece of sidewalk with nothing on it makes the group stand out.

![The street by day, without a shader](../../assets/blender/streets-day.jpg)

## With shaders: let it rain

**What changes when it rains?** If you look at a wet street, four things happen. Make a list and you already have the shader:

- **Everything gets darker.** The water fills the pores and the surface gives back less light.
- **It starts to reflect**, above all what you look at from the side.
- **The water gathers** in the lowest places: first in the joints, then in the channel.
- **The drops** are seen falling, and leave ripples in the puddles.

**How does the shader know where the lowest place is?** By the height of the point. Here you notice that the street is not flat: the channel you modeled fills up first. A puddle is everything that stays below a level.

**What is reflected in a puddle?** The ray that goes from the eye to the water bounces. You follow it to the wall of the houses and ask: is there a window here? Is it lit? Since the houses follow the rule of the kit, the answer comes from a sum. There is no need to draw the street twice.

**And the falling drops?** They are three big standing planes, at different distances. On each one only some thin lines that go down are left. The rest is removed with `discard`, as in the flame.

Prepare the model:

1. Bring `HouseA` and `HouseB` with `append`, from `modular.blend`. Put them at X `-3.3` and `3.3`, with Y at `2.5`.
2. Add three standing planes of `13.2` by `7.5`, at Y `-5`, `-3.9` and `-2.6`. With their full UV.
3. Paint: the ground and the sidewalk with `00FFFF`, the rain planes with `FFFFFF` and the rest with the colors of the houses. The iron of the lamp uses the color of the wood.
4. Export as `street-rain.glb`.

Create `Rain.cs`:

```csharp title="Rain.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace BlenderShaders;

public struct RainSettings
{
    public float Rain;       // ui: 0..1 default 0.7
    public float Wet;        // ui: 0..1 default 0.85
    public float Puddles;    // ui: 0..1 default 0.55
    public float Night;      // ui: 0..1 default 0.75
    public float Ripples;    // ui: 0..1 default 0.6
    public vec4 StreetLamp;  // ui: color default 1,0.68,0.34
}

public class Rain : Scene
{
    [uniform, layout(0, 1)]
    protected RainSettings Settings;

    // One meter in the viewer: 2 / 13.32.
    protected const float Meter = 0.1502f;

    protected static float Random(vec2 p)
    {
        return fract(sin(dot(p, new vec2(12.9898f, 78.233f))) * 43758.5453f);
    }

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

    // The axes of Blender: X to the right, Y to the back, Z up.
    protected static vec3 Axes(vec3 p)
    {
        return new vec3(p.X, -p.Z, p.Y);
    }

    // Height of a paving stone: 1 in the center and 0 in the joint.
    protected static float PavingStone(vec2 p)
    {
        vec2 q = new vec2(p.X / 0.24f, p.Y / 0.16f);
        q.X += fract(floor(q.Y) * 0.5f) + Random(new vec2(floor(q.Y), 5f)) * 0.3f;
        vec2 d = abs(fract(q) - new vec2(0.5f, 0.5f)) * 2f;
        float side = max(d.X * d.X * d.X, d.Y * d.Y);
        return Saturate(1.15f - side * 1.15f) * (0.75f + 0.25f * Random(floor(q)));
    }

    // The ripples of the drops: one in each cell, at its own pace. It returns how much the water tilts.
    protected static vec2 Ripple(vec2 p, float time)
    {
        vec2 cell = floor(p);
        float luck = Random(cell);
        float turn = time * 1.4f + luck * 7f;
        vec2 center = new vec2(0.3f + 0.4f * Random(cell + new vec2(floor(turn), 2f)), 0.3f + 0.4f * Random(cell + new vec2(4f, floor(turn))));
        vec2 v = fract(p) - center;
        float r = length(v) + 0.0001f;
        float age = fract(turn);
        float ring = sin((r - age * 0.5f) * 40f) * smoothstep(0.1f, 0f, abs(r - age * 0.5f)) * (1f - age);
        return v * (ring / r);
    }

    // The front of the houses, summed up: it tells what is seen in a reflection.
    protected vec3 FarFacade(float x, float z)
    {
        float house = step(0f, x);
        float along = x - mix(-6.3f, 0.3f, house);
        float opening = floor(along / 2f) * 2f + 1f;
        float storey = floor(z / 3f);
        float middle = step(abs(opening - 3f), 0.5f);
        float first = step(abs(opening - 1f), 0.5f);
        float low = step(storey, 0.5f);
        float missing = max(max(low * (1f - house) * middle, low * house * first), (1f - low) * house * middle);
        float tall = z - storey * 3f;
        float window = step(abs(along - opening), 0.4f) * step(0.95f, tall) * step(tall, 2.35f) * (1f - missing);
        float lit = step(Random(new vec2(opening + house * 20f, storey)), 0.6f) * Settings.Night;
        vec3 plaster = mix(new vec3(0.62f, 0.52f, 0.38f), new vec3(0.52f, 0.32f, 0.24f), house) * mix(0.75f, 0.10f, Settings.Night);
        vec3 light = mix(new vec3(0.10f, 0.13f, 0.17f), new vec3(1.5f, 0.95f, 0.42f), lit);
        return mix(plaster, light, window);
    }

    protected vec3 Sky(vec3 r)
    {
        vec3 day = mix(new vec3(0.62f, 0.68f, 0.74f), new vec3(0.42f, 0.50f, 0.60f), Saturate(r.Z));
        vec3 night = mix(new vec3(0.09f, 0.11f, 0.17f), new vec3(0.03f, 0.04f, 0.08f), Saturate(r.Z));
        return mix(day, night, Settings.Night);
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
        float time = Data.Time;
        vec3 n = normalize(Axes(pixel.Normal));
        vec3 m = Axes(pixel.Point) / Meter + new vec3(0f, 0.05f, 5.65f);
        vec3 v = normalize(Axes(ToCamera(pixel.Point)));

        // 1. Which piece is it?
        vec3 k = step(new vec3(0.5f, 0.5f, 0.5f), Three(pixel.Color));
        float pane = k.X * (1f - k.Y) * (1f - k.Z);
        float stone = k.Y * (1f - k.X) * (1f - k.Z);
        float painted = k.Z * (1f - k.X) * (1f - k.Y);
        float wood = k.X * k.Y * (1f - k.Z);
        float roof = k.X * k.Z * (1f - k.Y);
        float ground = k.Y * k.Z * (1f - k.X);
        float curtain = k.X * k.Y * k.Z;

        // 2. The rain: three big planes. Each column has drops that go down, and the rest is removed.
        if (curtain > 0.5f)
        {
            float column = floor(m.X / 0.07f);
            float luck = Random(new vec2(column, floor(m.Y * 3f)));
            float falling = m.Z * 0.5f + time * (4.5f + luck * 2f) + luck * 37f;
            float drop = Random(new vec2(column, floor(falling)));
            float thin = abs(fract(m.X / 0.07f) - 0.5f);
            if (drop > Settings.Rain * 0.28f || fract(falling) > 0.35f || thin > 0.09f) { discard(); }
            return new vec4(mix(new vec3(0.72f, 0.76f, 0.80f), new vec3(0.22f, 0.26f, 0.34f), Settings.Night), 1f);
        }

        // 3. The ground: the height of the stone tilts the normal.
        float stoneHeight = PavingStone(new vec2(m.X, m.Y));
        float e = 0.012f;
        float dx = PavingStone(new vec2(m.X + e, m.Y)) - stoneHeight;
        float dy = PavingStone(new vec2(m.X, m.Y + e)) - stoneHeight;
        vec3 withStone = normalize(n + new vec3(-dx, -dy, 0f) * (0.45f * ground));

        // 4. The puddle: the water reaches a height. What stays below it is covered.
        float height = m.Z + stoneHeight * 0.022f + (Patches(new vec2(m.X, m.Y) * 0.9f) - 0.5f) * 0.10f;
        float sidewalk = step(-1.05f - 0.7f * smoothstep(-1.5f, 2.5f, m.X), m.Y);
        float level = mix(-0.17f, 0.045f, Settings.Puddles) + sidewalk * 0.13f;
        float puddle = smoothstep(0.006f, -0.006f, height - level) * ground;

        // 5. In the puddle the normal is flat, plus the ripples of the drops.
        vec2 ripple = Ripple(new vec2(m.X, m.Y) * 3.1f, time) + Ripple(new vec2(m.Y, m.X) * 4.3f + new vec2(7f, 3f), time * 1.1f);
        vec3 water = normalize(new vec3(ripple.X, ripple.Y, 0f) * (Settings.Ripples * Settings.Rain * 0.30f) + new vec3(0f, 0f, 1f));
        vec3 normal = normalize(mix(withStone, water, puddle));

        // 6. The color of each thing, when dry.
        float patch = Patches(new vec2(m.X + m.Y, m.Z) * 1.7f) * 0.6f + Patches(new vec2(m.X - m.Y, m.Z) * 6f) * 0.4f;
        float wall = (1f - k.X) * (1f - k.Y) * (1f - k.Z);
        vec3 color = mix(new vec3(0.62f, 0.52f, 0.38f), new vec3(0.52f, 0.32f, 0.24f), step(0f, m.X)) * wall;
        color += new vec3(0.42f, 0.40f, 0.37f) * stone + new vec3(0.14f, 0.09f, 0.06f) * wood;
        color += mix(new vec3(0.30f, 0.17f, 0.09f), new vec3(0.10f, 0.24f, 0.22f), step(-0.13f, m.Y)) * painted;
        color += new vec3(0.40f, 0.16f, 0.09f) * roof;
        color += new vec3(0.33f, 0.31f, 0.29f) * (ground * (0.45f + 0.65f * stoneHeight));
        color *= 0.75f + 0.4f * patch;

        // 7. Wet: the color gets darker and the surface reflects.
        float reach = mix(1f, 0.45f + 0.55f * exp(-max(m.Z, 0f) * 0.5f), wall);
        float wet = Settings.Wet * reach * (1f - pane);
        color *= 1f - 0.5f * wet;

        // 8. The light: the sky, and a street lamp at a fixed point.
        vec3 sky = mix(new vec3(0.78f, 0.82f, 0.88f), new vec3(0.17f, 0.21f, 0.32f), Settings.Night) * (0.65f + 0.35f * normal.Z);
        vec3 lamp = new vec3(0.35f, -0.95f, 2.98f);
        vec3 path = lamp - m;
        float near = 1f / (1f + 0.35f * dot(path, path));
        vec3 light = Three(Settings.StreetLamp) * (max(dot(normal, normalize(path)), 0f) * near * 5.5f * Settings.Night);
        vec3 windows = Three(Settings.StreetLamp) * (ground * exp(-abs(m.Y) * 0.7f) * 0.25f * Settings.Night);
        color *= sky + light + windows;

        // 9. The reflection: follow the ray that bounces. Does it hit the houses or the sky?
        vec3 r = reflect(-v, normal);
        r.Z = abs(r.Z);
        float steps = -m.Y / max(r.Y, 0.001f);
        vec3 q = m + r * steps;
        float covered = step(0.001f, r.Y) * step(abs(q.X), 6.3f) * step(q.Z, mix(6f, 9f, step(0f, q.X))) * ground;
        vec3 above = Sky(r);
        vec3 across = FarFacade(q.X, q.Z);
        vec3 reflection = mix(above, across, covered);

        // 10. The lamp in the reflection: how close the ray passes to it.
        float advance = max(dot(path, r), 0f);
        float miss = length(path - r * advance);
        reflection += Three(Settings.StreetLamp) * (exp(-miss * miss * mix(14f, 40f, puddle)) * 2.6f * Settings.Night);

        // 11. From the side it reflects more than from the front. Water, more than wet stone.
        float rim = pow(1f - max(dot(normal, v), 0f), 5f);
        float strength = mix(wet * (0.05f + 0.35f * rim), 0.28f + 0.72f * rim, puddle);
        color = mix(color, color * 0.5f, puddle);
        color += reflection * (strength * (1f - pane));

        // 12. The panes: the lit windows and the street lamp.
        vec3 glass = FarFacade(m.X, m.Z) + Sky(reflect(-v, n)) * 0.25f;
        float isLamp = step(length(new vec2(m.X - 0.35f, m.Y + 0.95f)), 0.4f);
        glass = mix(glass, Three(Settings.StreetLamp) * (0.35f + 2.2f * Settings.Night), isLamp);
        color = mix(color, glass, pane);
        color = color / (new vec3(1f, 1f, 1f) + color * 0.45f) * 1.2f;
        return new vec4(color, 1f);
    }
}
```

Read it in parts:

| Part | What it does |
| --- | --- |
| `PavingStone` | It splits the ground into cells, moves each row and gives a height: 1 in the center, 0 in the joint |
| `Ripple` | In each cell a circle is born, grows and fades. It returns how much the water tilts |
| `FarFacade` | It answers which color the front has at a point. The reflections and the panes use it |
| 2 | The falling rain |
| 3 | It compares the height of the stone with the one beside it: that tilts the normal |
| 4 | The puddle: what stays below `level`. The sidewalk has its own level |
| 7 | Wet means darker and with more reflection |
| 9 | It follows the bounced ray to the wall, which is where Y equals 0 |
| 10 | It measures how close that ray passes to the lamp |
| 11 | From the side, the water reflects almost everything. From the front, little |

**Why does the water have a flat normal?** Because it covers the stone. That is how you recognize a puddle: next to it the stones have relief, and inside it everything is smooth. The ripples only move it a little.

**Is it a real reflection?** No. The cart and the barrels don't appear in the puddles, because `FarFacade` does not know them. What you want is for the eye to believe it: the lit windows and the lamp are enough. In a game you would add it to the reflections of the engine.

### Look at it

1. Choose **Rain** and drag `street-rain.glb`. Lower the camera and look at the ground.
2. Move `Puddles` from 0 to 1. The water comes out in the joints, fills the channel and covers the street.
3. Lower `Wet` to 0 and raise it. Look at the color of the walls.
4. Raise `Rain` to 1: more drops and more ripples.
5. Lower `Night` to 0. Now the puddles reflect the sky.
6. Change the color of `StreetLamp`.

![The puddles fill up](../../assets/blender/en/see-streets.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The **Array** says there is no curve | The chosen object is not a curve | Choose `CurbLine` in **Curve Object** |
| The spokes turn far from the wheel | The origin is at the center of the spoke | Apply everything before moving the spoke |
| The barrel is half sunk | Snapping uses another point | **Snap Base** on **Center** and the origin at the base |
| Everything sticks to everything | Snapping is still on | `Shift + Tab` |
| The street looks like a warehouse | There are too many equal things | Groups of three sizes, and empty places |
| The puddles appear on the walls | You have not painted the ground with another color | Paint it with `00FFFF` |

## Challenges

1. Change the story: the shop has closed. What do you remove, what do you leave and what do you add?
2. Make a corner: bend `CurbLine` at an angle and see how the stones respond.
3. In the shader, make the rain stop: the drops end, and the puddles take longer to go.
4. Make snow instead of rain. Where does snow gather? Hint: it is not where water gathers.

## Files

- [street-rain.blend](/assets/blender/files/street-rain.blend): the street, with each object separate and painted.
- [street-rain.glb](/assets/blender/files/street-rain.glb): for the viewer.

## Explain it yourself

A friend has filled their street with forty barrels because it looked empty, and now it looks worse. Explain to them the three layers of a street and why leaving empty places helps.
