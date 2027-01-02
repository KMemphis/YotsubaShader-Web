---
title: Jewels, metal and glass
summary: Model a cut gem, a ring, a bottle and a medal. Learn why they shine, and follow the light inside the gem with a shader.
order: 24
part: Environments
---

**The problem:** you make a blue gem, a yellow ring and a gray bottle. You give them the right colors and they look like plastic. Why doesn't the gold look like gold?

Because gold has almost no color of its own. Neither does the gem, nor the glass. What you see in them is **what they have around them**. Today you make the pieces and then a shader that gives them something to reflect.

![A ring, a bottle and a medal](../../assets/blender/jewels-tray.jpg)

## What light does in each material

| Material | What happens to the light | What you have to model |
| --- | --- | --- |
| Wood, stone | It spreads in all directions | The general shape |
| Metal | It bounces as in a mirror | The edges and the curves |
| Glass | It goes through, and bends | The outline and the thickness of the mouth |
| Gem | It goes in, bounces inside and comes out | The flat faces and their angles |

This table tells you where to put the work. On a stone, the detail is on the surface. On a metal, it is on the **edges**.

**And how much detail?** A ring is 2 centimeters. In the game, you only see it up close when someone looks at it on purpose. Get the silhouette and the edges right, and forget the rest.

## Work in centimeters

Blender is set up for objects of meters. With something of 2 centimeters two things happen: the numbers are awkward, and when you get close the view **cuts the object**.

1. In the **Scene** tab, open **Units** and change **Length** to **Centimeters**.
2. Press `N` and choose the **View** tab. Set **Clip Start** to `0.01`.

![The view cuts the ring until you change Clip Start](../../assets/blender/clips/c24-units.mp4)

**What is Clip Start?** The distance from which the view starts drawing. It was at 1 centimeter. Whatever got closer than that disappeared.

**Why not make it big and shrink it at the end?** You can. But then the bevels and the thicknesses lose their meaning: 0.04 is no longer something you can measure on a real jewel.

## The gem

A cut gem has three parts. Above, the **crown**, with a flat face called the table. In the middle, the edge. Below, the **pavilion**, which ends in a point.

1. Add a `mesh cylinder`. In its panel, set **Vertices** to `8`, **Radius** to `0.8` and **Depth** to `0.06`. Name it `Gem`.
2. Go in with `Tab` and press `3`. Select the top face. Press `E`, `0.214`, `Enter` and `S`, `0.57`, `Enter`.
3. Look from below and select the other face. Press `E`, `0.643` and `Enter`. Then `M` and **At Center**.
4. Go out with `Tab` and press `R`, `Z`, `22.5` and `Enter`.

![A cylinder with eight sides becomes a gem](../../assets/blender/clips/c24-gem.mp4)

**Where do 0.214 and 0.643 come from?** From two angles. With those heights, the crown goes down 34 degrees and the pavilion 41. Gem cutters got to them by trying for centuries: with those angles, the light that goes in from above comes out from above again. With a flatter pavilion, it escapes below and the stone goes dull.

**Why don't you smooth the faces?** Because each face is a flat mirror. If you smooth, the gem turns into a drop.

## The ring

1. Add a `mesh cylinder` with **Vertices** `6`, **Radius** `0.065`, **Depth** `0.92`. In **Location** put `0.54`, `0`, `-0.37`, and in **Rotation** `0`, `40`, `0`. Name it `Claw`.
2. Apply everything with `Ctrl + A`. Go in with `Tab` and select the top face. Press `E`, `Z`, `0.12`, and then `E`, `X`, `-0.13`, and `S`, `0.5`. Go out with `Tab`.
3. Add an **Array** with **Shape** set to **Circle** and **Count** to `8`. Press `R`, `Z`, `22.5` and `Enter`.
4. Add a `mesh torus`. Set **Major Radius** to `0.97` and **Minor Radius** to `0.1`. In **Location**, `0`, `0`, `-1.74`, and in **Rotation**, `90`, `0`, `0`. Name it `Band`.
5. Press `S`, `Y`, `2` and `Enter`. Then apply `shade smooth`.

![Eight claws and a band](../../assets/blender/clips/c24-ring.mp4)

**Why a claw at each corner?** The gem is really held there: each claw goes over the edge and presses it. Even if nobody thinks about it, a gem that floats is noticed.

**Why is the band wider than it is thick?** A band of wire looks like a toy. In the final ring, also, the top part is twice as wide as the bottom one, to receive the gem.

## The edge that shines

No real object has a perfect corner. On wood it hardly matters. On metal it changes everything.

1. Make two equal plates of `1.8`, `2.2`, `0.3`.
2. To one of them, add a **Bevel** with **Amount** `0.04` and **Segments** `3`.
3. Turn the view and look at the edges.

![The same plate, without a bevel and with a bevel](../../assets/blender/clips/c24-edge.mp4)

**Why does the edge shine?** A flat face looks at a single place: it reflects one point of the room. A round edge looks at many at once. There is always one that points to a light, and a light line appears there.

That is why the medal has a thick edge, a raised star and 24 little balls. They are not decoration: they are places to catch light.

## The bottle

1. Add a `mesh uv sphere` with **Radius** `1.45`. Name it `Flask`.
2. Go in with `Tab`, press `1` and select the top point. Press `Ctrl` and the `+` of the numeric keypad. Press `X` and choose **Faces**.
3. Press `2`. With `Alt`, click the edge of the hole.
4. Press `E`, `Z`, `0.7`. It is the neck.
5. Make the mouth: `E`, `Z`, `0.01` and `S`, `1.45`. Then `E`, `Z`, `0.16`. Then `E`, `Z`, `0.01` and `S`, `0.6`. Then `E`, `Z`, `-0.35`.
6. Go out with `Tab` and apply `shade auto smooth`.

![A ball, a neck and a mouth](../../assets/blender/clips/c24-flask.mp4)

**Why does the last step go down inside?** So that you see the thickness. The glass of the ball does not need an inner wall: nobody can tell two transparent layers apart. At the mouth it does, because you see the edge from the side.

**No numeric keypad on your laptop?** Open the **Select** menu, **More/Less** and **More**.

## With shaders: follow the light

A game cannot calculate all the rays of a room. But here only three small objects matter. For each pixel, you can follow **one** ray.

**What do they reflect?** In the viewer there is no room. Invent it: a method that receives a direction and returns a color. Above a ceiling, around it five windows, and a lamp. It is called `Room`. The gold, the glass and the gem ask it the same thing: "if I look over there, what do I see?".

**Why does a gem shine more than glass?** Light bends when it goes in. How much it bends is the **index**: 1 in air, 1.5 in glass, 2.4 in diamond. With a high index something else happens: if the ray reaches a face at a steep slant, it cannot get out. It bounces inside.

![The same gem with index 1, 1.5 and 2.4](../../assets/blender/jewels-index.jpg)

**How does the shader know where the faces are?** It does not see the mesh. But you know the angles: 8 faces at 34 degrees, 8 at 41 and a flat one on top. With that it calculates 17 planes and looks for the one the ray touches first. That is why you had to turn the gem 22.5 degrees: the faces in Blender and those in the shader have to match.

Prepare the model:

1. Paint `Mask`: the gem `FF0000`, the bottle `FF00FF`, the gold `FFFF00`, the cloth `0000FF`, the wood `00FF00` and the cork `00FFFF`.
2. Use the `Mix` material of chapter 23, with **Ambient Occlusion** at `0.8` centimeters. This time, pass it through a **Map Range** that goes from `0.4` to `1`, and **multiply** `Mask` by it.
3. Do the **Bake** into `Color` and export as `jewels.glb`.

**Why multiply?** You need the three channels to know the material, and the corners as well. When you multiply, the color is still the same, but weaker in the corners. The shader reads two things from a single piece of data: **which one** it is and **how much** it is worth.

Create `Jewels.cs`:

```csharp title="Jewels.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct JewelSettings
{
    public float Turn;      // ui: 0..1 default 0.1
    public float Index;     // ui: 1..2.6 default 2.2
    public float Fire;      // ui: 0..1 default 0.5
    public float Density;   // ui: 0..2 default 1
    public float Level;     // ui: 0..1 default 0.6
    public float Glow;      // ui: 0..1 default 0.5
    public vec4 GemColor;   // ui: color default 0.1,0.45,0.95
    public vec4 DustColor;  // ui: color default 0.3,0.9,0.75
}

public class Jewels : Scene
{
    [uniform, layout(0, 1)]
    protected JewelSettings Settings;

    // One centimeter in the viewer: 2 / 9.9.
    protected const float Centimeter = 0.20202f;

    // The gem: from the center to each side, half the height of the belt and the height of the table.
    protected const float Side = 0.7391f;
    protected const float Belt = 0.03f;
    protected const float Table = 0.2444f;

    // The bottle: the radius of the ball.
    protected const float Radius = 1.45f;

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

    // A direction of the viewer in the axes of Blender.
    protected static vec3 Axes(vec3 v)
    {
        return new vec3(v.X, -v.Z, v.Y);
    }

    // The room that is reflected: a soft ceiling, five tall windows and a lamp.
    protected vec3 Room(vec3 d)
    {
        float around = atan(d.Y, d.X) / 6.2832f + Settings.Turn;
        float window = smoothstep(0.3f, 0.36f, abs(fract(around * 5f) - 0.5f));
        float height = smoothstep(0.08f, 0.16f, d.Z) * (1f - smoothstep(0.62f, 0.72f, d.Z));
        vec3 ceiling = mix(new vec3(0.1f, 0.06f, 0.06f), new vec3(0.28f, 0.33f, 0.42f), smoothstep(-0.1f, 0.5f, d.Z));
        vec3 ground = new vec3(0.09f, 0.03f, 0.035f);
        vec3 room = mix(ground, ceiling, smoothstep(-0.25f, 0.05f, d.Z));
        float lamp = pow(max(dot(d, Axes(ToLightSource())), 0f), 90f);
        return room + new vec3(1.5f, 1.45f, 1.35f) * (window * height) + new vec3(7f, 5.6f, 3.8f) * lamp;
    }

    // It follows a ray inside the gem. Each time it touches a face, one part comes out and another bounces.
    protected vec3 InsideTheGem(vec3 start, vec3 toward, float index, vec3 tint)
    {
        vec3 p = start;
        vec3 d = toward;
        vec3 sum = new vec3(0f, 0f, 0f);
        float left = 1f;
        float length = 0f;
        for (int i = 0; i < 5; i++)
        {
            float nearest = 9f;
            vec3 face = new vec3(0f, 0f, 1f);
            if (d.Z > 0.001f)
            {
                nearest = max((Table - p.Z) / d.Z, 0f);
            }
            for (int k = 0; k < 8; k++)
            {
                float angle = k * 0.785398f;
                vec3 crown = new vec3(cos(angle) * 0.5592f, sin(angle) * 0.5592f, 0.829f);
                vec3 pavilion = new vec3(cos(angle) * 0.6561f, sin(angle) * 0.6561f, -0.7547f);
                float towardCrown = dot(d, crown);
                float towardPavilion = dot(d, pavilion);
                float untilCrown = (Side * 0.5592f + Belt * 0.829f - dot(p, crown)) / max(towardCrown, 0.0001f);
                float untilPavilion = (Side * 0.6561f + Belt * 0.7547f - dot(p, pavilion)) / max(towardPavilion, 0.0001f);
                if (towardCrown > 0.001f && untilCrown > 0.0005f && untilCrown < nearest)
                {
                    nearest = untilCrown;
                    face = crown;
                }
                if (towardPavilion > 0.001f && untilPavilion > 0.0005f && untilPavilion < nearest)
                {
                    nearest = untilPavilion;
                    face = pavilion;
                }
            }
            p = p + d * nearest;
            length = length + nearest;
            vec3 outside = refract(d, -face, index);
            float bounces = 1f;
            if (dot(outside, outside) > 0.5f)
            {
                bounces = 0.1f + 0.9f * pow(1f - Saturate(dot(outside, face)), 5f);
            }
            vec3 filter = exp((tint - new vec3(1f, 1f, 1f)) * (length * Settings.Density));
            sum = sum + Room(outside) * filter * (left * (1f - bounces));
            left = left * bounces;
            d = reflect(d, face);
        }
        return sum;
    }

    // What you see through the bottle: shiny dust in the liquid and the room, bent.
    protected vec3 InsideTheFlask(vec3 start, vec3 toward)
    {
        vec3 dust = Three(Settings.DustColor);
        float crossing = max(-2f * dot(start, toward), 0f);
        float level = (Settings.Level * 2f - 1f) * Radius * 0.95f;
        float stepSize = crossing / 9f;
        float smoke = 0f;
        float sparks = 0f;
        float inside = 0f;
        for (int i = 0; i < 9; i++)
        {
            vec3 q = start + toward * (stepSize * (i + 0.5f));
            float low = smoothstep(0.03f, -0.03f, q.Z - level - 0.02f * sin(q.X * 6f + Data.Time * 1.5f));
            float spin = Data.Time * 0.25f + q.Z * 0.9f;
            vec3 r = new vec3(q.X * cos(spin) - q.Y * sin(spin), q.X * sin(spin) + q.Y * cos(spin), q.Z - Data.Time * 0.1f);
            float cloud = Patches(r * 2.2f) * 0.65f + Patches(r * 5.1f) * 0.35f;
            smoke = smoke + smoothstep(0.42f, 0.8f, cloud) * low * stepSize;
            vec3 cell = floor(r * 7f);
            vec3 rest = fract(r * 7f) - new vec3(0.5f, 0.5f, 0.5f);
            float point = smoothstep(0.3f, 0.05f, length(rest)) * step(0.9f, Random(cell));
            sparks = sparks + point * low * (0.6f + 0.4f * sin(Data.Time * 3f + Random(cell) * 40f));
            inside = inside + low * stepSize;
        }
        vec3 result = refract(toward, -normalize(start + toward * crossing), 1.33f);
        vec3 behind = Room(result) * exp((dust - new vec3(1f, 1f, 1f)) * (inside * 0.9f));
        vec3 light = dust * (smoke * 1.5f) + (dust * 0.5f + new vec3(0.5f, 0.5f, 0.5f)) * (sparks * 2.2f);
        return behind + light * (Settings.Glow * 2f);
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
        // 1. The color says what it is. How strong it is says how much air it has.
        vec3 P = pixel.Point;
        vec3 q = Axes(P) / Centimeter + new vec3(0f, 0f, 2.635f);
        vec3 painted = new vec3(pixel.Color.X, pixel.Color.Y, pixel.Color.Z);
        float strength = max(painted.X, max(painted.Y, painted.Z));
        float air = Saturate((strength - 0.4f) / 0.6f);
        float red = step(strength * 0.5f, painted.X);
        float green = step(strength * 0.5f, painted.Y);
        float blue = step(strength * 0.5f, painted.Z);

        // 2. Directions in the axes of Blender.
        vec3 n = normalize(Axes(pixel.Normal));
        vec3 eye = Axes(ToCamera(P));
        vec3 light = Axes(ToLightSource());
        float facing = Saturate(dot(n, eye));
        float edge = pow(1f - facing, 5f);
        float direct = max(dot(n, light), 0f);
        vec3 dust = Three(Settings.DustColor);
        vec3 toFlask = new vec3(1.55f, 0.95f, 2.2f) - q;
        float closeness = max(dot(n, normalize(toFlask)), 0f) / (0.6f + dot(toFlask, toFlask) * 0.45f);
        vec3 flaskLight = dust * (closeness * Settings.Glow * 2f);
        vec3 result = new vec3(0f, 0f, 0f);

        if (red > 0.5f && green < 0.5f && blue < 0.5f)
        {
            // 3. The gem. Three rays, one per color, that bend a little differently.
            vec3 inGem = q - new vec3(-2.35f, -0.55f, 3.87f);
            vec3 tint = Three(Settings.GemColor);
            float spread = Settings.Fire * 0.07f;
            float redIndex = Settings.Index - spread;
            float blueIndex = Settings.Index + spread;
            vec3 redRay = InsideTheGem(inGem, refract(-eye, n, 1f / redIndex), redIndex, tint);
            vec3 greenRay = InsideTheGem(inGem, refract(-eye, n, 1f / Settings.Index), Settings.Index, tint);
            vec3 blueRay = InsideTheGem(inGem, refract(-eye, n, 1f / blueIndex), blueIndex, tint);
            float reflects = 0.12f + 0.88f * edge;
            result = new vec3(redRay.X, greenRay.Y, blueRay.Z) * (1f - reflects) + Room(reflect(-eye, n)) * reflects;
        }
        else if (red > 0.5f && blue > 0.5f)
        {
            // 4. The bottle. The ball is followed inside. The neck is only thin glass.
            vec3 inBall = q - new vec3(1.55f, 0.95f, 2.57f);
            float neck = smoothstep(1.34f, 1.42f, inBall.Z);
            vec3 onSkin = normalize(inBall) * Radius;
            vec3 throughBall = InsideTheFlask(onSkin, refract(-eye, normalize(inBall), 0.75f));
            vec3 thin = Room(-eye) * 0.8f + dust * (0.15f * Settings.Glow);
            float reflects = 0.04f + 0.96f * edge;
            float silhouette = smoothstep(0.45f, 0.1f, facing);
            result = mix(throughBall, thin, neck) * (1f - 0.55f * silhouette) * (1f - reflects) + Room(reflect(-eye, n)) * reflects;
        }
        else if (red > 0.5f)
        {
            // 5. The gold. It has no color of its own: it tints what it reflects.
            float scratch = (Patches(q * 30f) - 0.5f) * 0.05f;
            vec3 m = normalize(n + new vec3(scratch, -scratch, scratch));
            vec3 bounce = reflect(-eye, m);
            vec3 sharp = Room(bounce);
            vec3 diffuse = Room(normalize(bounce + n * 0.35f)) * 0.5f + Room(normalize(bounce - n * 0.2f)) * 0.3f;
            vec3 gold = mix(new vec3(1f, 0.68f, 0.28f), new vec3(1f, 0.95f, 0.8f), edge);
            vec3 deep = new vec3(0.22f, 0.09f, 0.02f);
            result = mix(deep, gold, air) * (sharp * 0.6f + diffuse * 0.55f + new vec3(0.1f, 0.08f, 0.06f)) * (0.35f + 0.65f * air) + gold * flaskLight;
        }
        else if (green < 0.5f)
        {
            // 6. The velvet. It shines at the edges, the opposite of almost everything.
            float hair = Patches(q * 24f) * 0.5f + Patches(q * 60f) * 0.5f;
            vec3 cloth = new vec3(0.3f, 0.012f, 0.05f) * (0.6f + 0.7f * hair);
            float fuzz = pow(1f - facing, 2.5f);
            result = (cloth * (direct * 0.9f + 0.25f) + new vec3(0.75f, 0.12f, 0.22f) * (fuzz * (0.25f + 0.6f * direct))) * (air * air) + (cloth * 2f + new vec3(0.06f, 0.06f, 0.06f)) * flaskLight * air;
        }
        else
        {
            // 7. The varnished wood and the cork.
            float grain = Patches(new vec3(q.X * 0.9f, q.Y * 7f, q.Z * 9f)) * 0.6f + Patches(new vec3(q.X * 2f, q.Y * 22f, q.Z * 30f)) * 0.4f;
            vec3 wood = mix(new vec3(0.07f, 0.025f, 0.012f), new vec3(0.24f, 0.1f, 0.04f), grain);
            vec3 cork = new vec3(0.5f, 0.32f, 0.17f) * (0.45f + 0.8f * Patches(q * 11f));
            vec3 matte = mix(wood, cork, blue);
            float varnish = (0.04f + 0.6f * edge) * (1f - blue);
            result = matte * (direct * 1.1f + 0.35f) * air + Room(reflect(-eye, n)) * (varnish * air) + matte * flaskLight;
        }

        // 8. The very light tones get closer instead of being cut off.
        result = result / (new vec3(1f, 1f, 1f) + result * 0.35f);
        return new vec4(pow(result, new vec3(0.55f, 0.55f, 0.55f)), 1f);
    }
}
```

Read it in parts:

| Part | What it does |
| --- | --- |
| `Room` | The invented room. `Turn` makes it turn |
| `InsideTheGem` | Five times: it looks for the closest face, lets one part out and bounces |
| `InsideTheFlask` | It takes nine steps inside the ball and adds the dust it finds |
| 1 | It separates the material and the corners |
| 3 | It follows three rays: red, green and blue bend a little differently |
| 5 | Gold multiplies what it reflects. In the corners it becomes reddish |
| 6 | Velvet shines at the edges, because it has hairs |

**Why three rays?** Each color bends differently. That difference separates white light into colors, and it is called fire. It is what makes a diamond give off red and blue flashes.

**Why does everything reflect more at the edges?** Look at a window from the front: you see what is outside. Look at it almost from the side: it is a mirror. It happens to all materials, and it is called the Fresnel effect. In the code it is `edge`.

**What does the filter do?** The longer the path of the light inside the stone, the more color it loses. That is why a big gem is darker than a small one of the same material.

### Look at it

1. Choose **Jewels** and drag `jewels.glb`.
2. Get close to the gem and turn. The faces inside all change at once.
3. Move `Index` from 1 to 2.6. Look for the moment when it stops looking like glass.
4. Move `Fire`.
5. Move `Turn`. The room turns, and the gold tells you.
6. Change `DustColor` to orange and move `Level`. Look at the cloth next to the bottle.

![The gem, the bottle and the gold](../../assets/blender/en/see-jewels.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| When you get close, the object opens up | **Clip Start** is too big | Set it to `0.01` centimeters |
| The gem looks like a drop | You applied `shade smooth` to it | Use `shade flat` on the gem |
| The gold looks like yellow plastic | It has nothing to reflect | Give it a room with light and dark areas |
| The metal looks flat | It is missing bevels | **Bevel** of 0.04 with 3 segments |
| The faces inside do not match those outside | The gem is not turned 22.5 degrees | Turn it and apply the rotation |
| The point goes to the center of the scene | You chose **At Cursor** in `M` | Choose **At Center** |

## Challenges

1. Make an emerald: a rectangular gem, with a big table. Which planes would you have to change in the shader?
2. Change the gold for silver. You only have to touch one color.
3. Make the bottle shine more when `Level` is high.
4. Change `Room` for a sunset: the horizon orange and the sky purple. Look at what happens to everything else.

## Files

- [jewels.blend](/assets/blender/files/jewels.blend): the tray with all the pieces.
- [jewels.glb](/assets/blender/files/jewels.glb): for the viewer.

## Explain it yourself

A friend has painted a crown bright yellow and says they need a better yellow. Explain to them what is really missing.
