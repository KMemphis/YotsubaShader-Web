---
title: Ornaments with a single texture
summary: Sculpt seven strips of ornament, bake them into two images and dress a whole portal with them. Then a shader wears the gold away and sends a light along the moldings.
order: 21
part: Environments
---

**The problem:** the observatory needs an entrance that says something important happens inside. Stars, moons, moldings, columns with grooves. If you model each ornament in each place, the portal will have hundreds of thousands of triangles. And when you want to change a star, you will have to change them all.

In this chapter you sculpt each ornament **once**, on a sheet. Then you place that sheet on very simple pieces.

![The portal by night and by day](../../assets/blender/ornament-portal.jpg)

This portal has 2,500 triangles. The sheet it comes from has more than 30,000, but those never reach the game.

## Before modeling

**What do the ornaments of a building have in common?** Almost all of them are **strips**: they repeat along a line. A cornice, a frieze, the edge of an arch and the grooves of a column are drawings that go in one direction.

**What happens if I put all the strips in one image?** A single image works for the whole building. It is called a **trim sheet**, a sheet of moldings. Each strip takes the full width, from side to side, so it can repeat without end.

**How big is the image?** Decide it before you start. Here, **2 meters by 2 meters**. With that rule, a molding of 25 centimeters always uses a strip of 25 centimeters, and all the detail comes out at the same size.

| Strip | Height | Where it is used |
| --- | --- | --- |
| Sky: stars and moons | 0.5 | The frieze and the bases |
| Ovals | 0.25 | The cornice and the capitals |
| Rings | 0.25 | The arch |
| Grooves | 0.5 | The columns |
| Rope | 0.125 | Between one piece and another |
| Steps | 0.125 | The edges |
| Plain | 0.25 | Everything else |

Add up the heights: they make exactly 2 meters. Always leave a plain strip. You will need it more than any other.

## Sculpt the strips

Work on the ground, looking from above. X is the length of the strip and Z is the relief.

1. Add a `mesh plane`. It already measures 2 by 2. Name it `Sheet`. The bake will go onto it.
2. Add another plane, a bit bigger, of `2.2` by `2.2`, at Z `-0.001`. Name it `Back`. It is the bottom of the relief.
3. Add a `mesh cone`. Open the **Add Cone** panel, at the bottom left, and type `10` in **Vertices**, `0.15` in **Radius 1**, `0` in **Radius 2** and `0.05` in **Depth**.
4. Put it at `-0.75`, `0.75`, `0.025` and name it `Stars`.
5. Go in with `Tab`, press `1` and `Alt + click` the bottom edge. Press `F3` and type `checker deselect`. Every other vertex stays selected.
6. Press `S`, `0.42` and `Enter`. Go out with `Tab`. Now it is a star.
7. Add an **Array**. Change the method to **Offset** and put `1` in X.

![From a cone to a row of stars](../../assets/blender/clips/c21-star.mp4)

**Why does the last star go past the sheet?** On purpose. What is cut at the right edge has to continue at the left one. If each ornament repeats every 1, 0.5, 0.2 or 0.1 meters, it always fits, because 2 divides exactly by all of them.

**How much relief?** Between 2 and 5 centimeters. With less, you don't notice it. With more, the trick fails from the side.

The rest comes from shapes you already know:

| Ornament | How |
| --- | --- |
| Moon | A cylinder minus another, with **Boolean**, and a **Bevel** |
| Oval | Half a stretched sphere, inside a flattened `mesh torus` |
| Rings | A torus and two small spheres |
| Grooves | A profile with five half circles, stretched in X |
| Rope | A long sphere turned 40 degrees, every 10 centimeters |
| Steps | A profile with two steps and a curve |

When you finish, paint with **Vertex Paint**: white for what will be gold, and black for the rest.

## Three pieces of data in one image

The shader is going to ask three things at each point: does it stick out? Is it a hollow? Does it have gold? They are three numbers. And an image keeps three numbers in each pixel: red, green and blue. They fit in **a single image**.

| Channel | What it keeps |
| --- | --- |
| Red | The height: 0 at the bottom, 1 at 6 centimeters |
| Green | How open it is: 1 in the open, 0 in a corner |
| Blue | The gold: 1 yes, 0 no |

Create a material called `Data` and put it on the whole relief:

![The nodes of the Data material](../../assets/blender/ornament-nodes.jpg)

- **Geometry** gives the position of the point. **Separate XYZ** keeps the Z.
- **Map Range** turns 0 to 0.06 meters into 0 to 1.
- **Ambient Occlusion** measures how closed the place is, up to 6 centimeters around.
- **Color Attribute** reads what you painted.
- **Combine Color** joins the three and **Emission** shows them as they are, without lights or shadows.

Now bake it. It is like the chapter of the chest, but with another type:

1. Give `Sheet` a material called `Trim` with two **Image Texture** nodes. Create `trim-normal` and `trim-data` in them, at 1024, with **Color Space** set to **Non-Color**. Leave the second one selected.
2. In **Render**, choose **Cycles**. Open **Bake** and change **Bake Type** to **Emission**.
3. Check **Selected to Active** and type `0.08` in **Extrusion**.
4. Click `Sheet`, which will be the active one, and press `A` to select everything.
5. Press **Bake**.
6. Select the node of `trim-normal`, change the type to **Normal** and press **Bake** again.
7. Save both images with **Image > Save As**.

![The relief goes into the image](../../assets/blender/clips/c21-bake.mp4)

![The relief and the data image](../../assets/blender/ornament-sheet.jpg)

**Why are the colors so strange?** Because they are not colors. They are three measurements kept together. Light blue is gold that is high and open. Dark green is a hollow without gold.

**Why Emission?** The other types of bake compute something specific. **Emission** keeps whatever you prepared with nodes. It works for any data.

## Dress a piece

While you work it helps to see something close to the result. In `Trim`, add a **Mix Color** node between a stone color and a gold color, with the blue of `trim-data` in **Factor**.

The frieze is a box:

1. Add a cube of `3.9`, `0.2`, `0.5` at Z `4.2`. Name it `Frieze`, apply the scale and give it the `Trim` material.
2. Open the **UV Editing** tab and press `A`.
3. With the mouse over the 3D view, press `F3` and type `cube projection`. Open its panel and type `2` in **Cube Size**.
4. Take the mouse to the UV editor. Press `A`, `G`, `Y`, `0.375` and `Enter`.

![The box goes onto the strip of the sky](../../assets/blender/clips/c21-frieze.mp4)

**Why 2 in Cube Size?** It is the size of your image: 2 meters. That way, one meter of a piece takes half the width of the image, always. You don't have to adjust anything by eye.

**Where does 0.375 come from?** The projection leaves the piece in the center of the image, at `0.5`. The center of the sky strip is at `0.875`. The difference is `0.375`.

| Strip | Center in V | Move |
| --- | --- | --- |
| Sky | 0.875 | 0.375 |
| Ovals | 0.6875 | 0.1875 |
| Rings | 0.5625 | 0.0625 |
| Grooves | 0.375 | -0.125 |
| Rope | 0.21875 | -0.28125 |
| Steps | 0.15625 | -0.34375 |
| Plain | 0.0625 | -0.4375 |

**And if the piece is longer than the image?** It goes past the sides and the image repeats. That is why each strip goes from edge to edge.

## A column: turn the strip

The grooves of a column go from bottom to top, and in the image they go sideways. Turn the UV.

1. Add a cube of `0.5`, `0.2`, `2.4` at `1.55`, `-0.1`, `2.2`. Name it `Shaft` and give it the material.
2. Do the projection as before, with `2`.
3. In the UV editor, press `A`, `R`, `90` and `Enter`.
4. Press `G`, `Y`, `-0.125` and `Enter`.

![The UV turns and the grooves stand up](../../assets/blender/clips/c21-pillar.mp4)

## An arch: straighten the curve

Here the projection does not work: the strip would cross the arch in a straight line. What you want is for the strip to **bend** with it.

1. Make the arch with an odd number of faces, so that there is one right at the top. Give it the material.
2. In **UV Editing**, press `3` and click the face at the top. Then press `A`. They are all selected, and the top one is still the **active** one: it looks lighter.
3. Press `F3` and type `reset uvs`.
4. In the UV editor, press `S`, `X`, `0.086` and `Enter`. Then `S`, `Y`, `0.125` and `Enter`. And `G`, `Y`, `0.0625` and `Enter`.
5. With the mouse over the 3D view, press `F3` and type `follow active quads`. Press **OK**.

![The faces line up](../../assets/blender/clips/c21-arch.mp4)

**What does Follow Active Quads do?** It takes the active face as a model and places the others beside it, one after another. In space the strip is an arch. In the image it is a straight line.

**Where do those numbers come from?** They are the size of a face divided by 2, which is the size of the image. The face is `0.172` wide and `0.25` high.

## The portal

With these three ways of placing the strip you can make everything:

| Piece | Size | Strip |
| --- | --- | --- |
| Wall | 5 wide, 5.3 high | Plain |
| Base of the column | 0.62, 0.32, 0.5 | Sky |
| Column | 0.5, 0.2, 2.4 | Grooves, turned |
| Capital | From 0.5 to 0.72 | Ovals |
| Arch | From 0.8 to 1.05 in radius | Rings |
| Frieze | 3.9, 0.2, 0.5 | Sky |
| Cornice | 4.3 wide, comes out 0.5 | Ovals |

Between one piece and another put a thin band of rope or steps. That way each piece ends in something. Under the cornice there is a row of small cubes, with an **Array**.

**What do I do when a piece is wider at the top than at the bottom?** That is the case of the capital. Open its UV too: the top part, wider than the bottom one. The opposite happened to me. I left the UV rectangular, and each oval came out in the shape of a heart.

**And what do I really model?** What you see from the side: the boxes, the cornice that comes out, the ball on top. The star in the center of the arch is also real, because everyone looks at it.

## With shaders: old gold and a light that runs

**How does gold get old?** The gold of a building is a very thin layer. It disappears where it is touched: what sticks out the most. And it lasts in the corners. You need the height: the red channel.

**Where does the dirt stay?** Where neither the rain nor a hand can reach: the hollows. The green channel.

**And the light?** I want it to climb the columns and then cross the frieze, from the sides to the center. For that, each point needs a number: **how long the path to it is**. At the bottom it is 0. At the top of the column it is 0.6. In the center of the frieze it is 1. Then you only have to compare: if the path is shorter than the distance covered, it is lit.

Prepare the model:

1. Paint: the wall with `000000`, the stone with `00FF00`, the door and the star with `0000FF`, the wood with `FFFF00` and the glass with `FF0000`.
2. In `Trim`, connect `trim-data` straight to **Base Color**. The viewer receives the image that is there. Leave `trim-normal` in its **Normal Map**.
3. Export as `portal.glb`.

Create `Gilding.cs`:

```csharp title="Gilding.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct GildingSettings
{
    public float Gold;      // ui: 0..1 default 1
    public float Wear;      // ui: 0..1 default 0.35
    public float Dirt;      // ui: 0..1 default 0.7
    public float Relief;    // ui: 0..1 default 1
    public float Awaken;    // ui: 0..1 default 0.75
    public float Night;     // ui: 0..1 default 0.7
    public vec4 GlowColor;  // ui: color default 0.35,0.75,1
}

public class Gilding : Scene
{
    [uniform, layout(0, 1)]
    protected GildingSettings Settings;

    // Red: height. Green: open or hollow. Blue: where the gold goes.
    [layout(0, 2)]
    protected sampler2D DataMap;

    [layout(0, 3)]
    protected sampler2D NormalMap;

    // One meter in the viewer: 2 / 5.625.
    protected const float Meter = 0.3556f;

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
        vec3 leaned = (t * map.X - b * map.Y) * (side * Settings.Relief / size);
        return normalize(leaned + n * map.Z);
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
        // 1. The point in meters, as in Blender, and the material by the painted color.
        vec3 P = pixel.Point;
        vec3 q = new vec3(P.X, -P.Z, P.Y) / Meter + new vec3(0f, -0.3f, 2.8125f);
        float red = step(0.5f, pixel.Color.X);
        float green = step(0.5f, pixel.Color.Y);
        float blue = step(0.5f, pixel.Color.Z);
        float stone = green * (1f - red);
        float iron = green * red;
        float painted = blue * (1f - red);
        float glass = red * (1f - green);

        // 2. The two images. Only the stone has ornaments.
        vec3 data = Three(texture(DataMap, pixel.Uv));
        vec3 plain = normalize(pixel.Normal);
        vec3 carved = ReadNormal(plain, P, pixel.Uv);
        vec3 n = normalize(mix(plain, carved, stone));
        float height = mix(0.5f, data.X, stone);
        float open = mix(1f, data.Y, stone);

        // 3. The gold. What sticks out the most wears away first, with an uneven edge.
        float grain = Patches(new vec2(q.X + q.Y, q.Z) * 22f) * 0.6f + Patches(new vec2(q.X - q.Y, q.Z) * 55f) * 0.4f;
        float endurance = 1.25f - Settings.Wear * 1.25f;
        float worn = smoothstep(endurance - 0.08f, endurance + 0.08f, height * 0.7f + grain * 0.5f);
        float gold = step(0.5f, data.Z) * stone * (1f - worn) * Settings.Gold;
        float star = painted * step(3.1f, q.Z);
        gold = max(gold, star * Settings.Gold);

        // 4. The stone and the rest, with big and small patches.
        float patches = Patches(new vec2(q.X + q.Y, q.Z) * 1.7f) * 0.6f + Patches(new vec2(q.X - q.Y, q.Z) * 9f) * 0.4f;
        vec3 color = new vec3(0.50f, 0.40f, 0.31f) * (0.75f + patches * 0.4f);
        color = mix(color, new vec3(0.56f, 0.52f, 0.46f) * (0.7f + patches * 0.45f), stone);
        float streaks = Patches(new vec2(q.X * 45f, q.Z * 2.5f));
        color = mix(color, new vec3(0.07f, 0.17f, 0.19f) * (0.7f + streaks * 0.6f), painted * (1f - star));
        color = mix(color, new vec3(0.11f, 0.06f, 0.035f) * (0.7f + streaks * 0.6f), iron);

        // 5. The dirt stays in the hollows.
        float dirty = smoothstep(0.05f, 0.75f, 1f - open) * Settings.Dirt;
        color = color * (1f - dirty * 0.85f);

        // 6. Two lights: the moon from above and the sky.
        vec3 light = ToLightSource();
        vec3 camera = ToCamera(P);
        float soft = max(dot(n, light), 0f);
        float shine = pow(max(dot(n, normalize(light + camera)), 0f), 40f);
        vec3 byDay = new vec3(1.25f, 1.15f, 0.98f);
        vec3 byNight = new vec3(0.17f, 0.22f, 0.36f);
        vec3 lightTone = mix(byDay, byNight, Settings.Night);
        vec3 sky = lightTone * (0.28f + 0.22f * n.Y);
        vec3 result = color * (lightTone * soft + sky * open);

        // 7. Gold has no color of its own: it reflects. Above it sees the sky and below, the street.
        vec3 r = reflect(-camera, n);
        vec3 reflection = lightTone * (0.25f + 0.75f * smoothstep(-0.5f, 0.8f, r.Y)) + lightTone * (shine * 2.5f);
        vec3 ofGold = new vec3(1f, 0.62f, 0.2f) * (reflection * (0.45f + 0.55f * open));
        result = mix(result, ofGold, gold);

        // 8. The path of the light: it climbs the sides and, at the top, goes from the ends to the center.
        float climb = q.Z / 3.9f * 0.6f;
        float crossing = 0.6f + 0.4f * (1f - Saturate(abs(q.X) / 2.1f));
        float path = mix(climb, crossing, step(3.84f, q.Z));
        float lead = Settings.Awaken * 1.15f - path;
        float lit = smoothstep(0f, 0.06f, lead);
        float tip = lit * (1f - smoothstep(0f, 0.14f, lead));

        // 9. Which strip of the image is it? The V says so. In the grooves the bottom glows.
        float grooves = step(0.5f, pixel.Uv.Y) * step(pixel.Uv.Y, 0.75f) * stone;
        float bottom = grooves * smoothstep(0.45f, 0.1f, height) * 0.75f;
        float pulse = 0.85f + 0.15f * sin(Data.Time * 2f - path * 14f);
        float ownLight = max(gold, bottom) * (lit * pulse + tip * 2f);
        vec3 tone = Three(Settings.GlowColor);
        result = result + tone * (ownLight * 0.9f) + new vec3(1f, 1f, 1f) * (ownLight * ownLight * 0.16f);

        // 10. What is near the ornament receives part of that light.
        float toArch = abs(length(new vec2(q.X, max(q.Z - 2.3f, 0f))) - 0.93f);
        float toSides = abs(abs(q.X) - 1.55f);
        float near = exp(-min(toArch, toSides) * 3.2f) * step(q.Z, 3.84f) + exp(-abs(q.Z - 4.25f) * 3f) * 0.7f;
        result = result + (color + new vec3(0.03f, 0.03f, 0.03f)) * tone * (near * lit * 0.55f * open);

        // 11. The glass: there is a lamp inside.
        float warmth = exp(-length(new vec2(q.X, q.Z - 2.35f)) * 1.6f);
        vec3 window = new vec3(1f, 0.58f, 0.22f) * (warmth * (0.25f + Settings.Night * 0.9f)) + sky * 0.25f;
        result = mix(result, window, glass);
        return new vec4(pow(result, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

Read it in parts:

| Part | What it does |
| --- | --- |
| `DataMap` | A single read gives the three numbers: `X`, `Y` and `Z` |
| `ReadNormal` | The same as in the chest. It works even when the UV is turned |
| 3 | It adds the height and an uneven grain. If it goes past `endurance`, the gold is gone |
| 5 | The hollow gets darker |
| 7 | The gold is painted with what it reflects: sky above, street below |
| 8 | The number of the path, and the comparison with the distance covered |
| 9 | It asks which strip it is on, by its V |
| 10 | The wall near a lit ornament gets light too |

**Why does the V of the grooves go from 0.5 to 0.75, if in Blender it goes from 0.25 to 0.5?** Blender counts V from the bottom. The `.glb` file counts it from the top. If you look for a strip by its number, subtract it from 1.

**Why is it useful to ask for the strip?** Because the image is the same for the whole portal. The V says which ornament it is, without painting anything else. You can make only the ropes glow, or only the sky move.

### Look at it

1. Choose **Gilding** and drag `portal.glb`.
2. Move `Awaken` from 0 to 1, slowly. Follow the light.
3. Set it to 0 and lower `Night` to 0. Now look at the gold.
4. Raise `Wear`. It goes first from the center of the moons and the ovals.
5. Lower `Relief` to 0. The pieces are boxes again: all that relief was the image.
6. Move `Dirt` and change `GlowColor`.

![The light runs along the portal](../../assets/blender/en/see-ornament.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| You see a cut every 2 meters | An ornament does not continue on the other side | Repeat it every 1, 0.5, 0.2 or 0.1 |
| The image comes out black | The ray finds no relief | Raise **Extrusion** and check that there is a bottom |
| The relief looks sunk | The normal image is in **sRGB** | Set it to **Non-Color** |
| The strip next to it shows | The UV touches the edge of the strip | Shrink it a little: `S`, `Y`, `0.98` |
| The ornament is bigger on one piece | **Cube Size** is not the same | Always `2` |
| The ovals are deformed | The face is wider at the top and its UV is not | Widen the UV too |

## Challenges

1. Add a face to the capital so that it has two rows of ovals.
2. Change the strip of the sky for leaves. How many pieces of the portal change by themselves?
3. In the shader, make the light go down instead of up. Only one sum changes.
4. Make `Wear` bigger near the ground, where people rest their hands.

## Files

- [trim-sheet.blend](/assets/blender/files/trim-sheet.blend): the relief, the `Data` material and the two images.
- [portal.blend](/assets/blender/files/portal.blend): the portal, with its UVs and its colors.
- [portal.glb](/assets/blender/files/portal.glb): for the viewer.

## Explain it yourself

Someone tells you that making a palace takes a hundred textures. Explain to them how you would do it with one, and why each strip has to go from edge to edge.
