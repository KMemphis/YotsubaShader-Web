---
title: Gala clothes, crowns and armor
summary: Take a breastplate from a chest, repeat plates for the shoulders, and paint velvet, brocade and polished steel.
order: 42
part: Characters and creatures
---

**The problem:** a gala dress and a suit of armor are not different only in shape. If you paint the velvet red and the steel gray, both look like plastic.

What changes is how each material answers the light. Today you will make the hard pieces in Blender, and then three materials that are nothing alike.

![A gala dress and a suit of armor](../../assets/blender/gala-two.jpg)

## Before modeling: where does it bend?

Armor is metal, and metal does not bend. But the person who wears it does. How is that solved?

Look at your arm and bend it. Some areas do not change shape, and others do.

| Area | What it does | What piece it wears |
| --- | --- | --- |
| Chest, forearm, thigh | Does not change | One whole plate |
| Shoulder, waist, foot | Bends little by little | Narrow plates, one below another |
| Armpit, neck | Bends a lot | Chain mail: linked rings |

With those three ideas you can design any armor, even if it never existed.

## A breastplate taken from the chest

The plate follows the body. So you take it from the body, like the cap in chapter 40.

1. Open [armour-start.blend](/assets/blender/files/armour-start.blend). The torso has a vertex group, `Chest`.
2. Enter with `Tab` and clear the selection with `Alt + A`.
3. In **Object Data Properties**, choose the group and press **Select**.
4. With the mouse over the view, press `Shift + D` and then `Esc`. The copy stays in the same place.
5. Press `P` and choose **Selection**. Leave with `Tab`.
6. Choose the new object and call it `Breastplate`.
7. Enter with `Tab`, select all with `A`, press `Alt + S` and type `0.02`. Leave with `Tab`.
8. Add the **Smooth** modifier and set **Repeat** to `30`.
9. Add **Solidify** and set **Thickness** to `0.004`.

![The chest becomes a plate](../../assets/blender/clips/c42-plate.mp4)

**Why two centimeters?** Below the metal there is padded cloth. If the plate touches the skin, it looks like paint.

**Why smooth it so much?** A smith hits a sheet of metal from the inside until it curves. They can copy the general shape, but not every muscle. **Smooth** removes the muscles and leaves the curve. It also straightens the border.

## Plates for the shoulder

Each plate is the same as the one before, a little lower and a little smaller. That is a job for **Array**.

1. Open [plate-start.blend](/assets/blender/files/plate-start.blend). There is only one curved plate.
2. Add the **Array** modifier.
3. In **Offset**, set **X** to `0`, **Y** to `0` and **Z** to `-0.62`.
4. Set **Count** to `4`.
5. In **Scale**, set **X** and **Y** to `0.94`.
6. Add **Solidify** and set **Thickness** to `0.003`.

![Four plates that overlap](../../assets/blender/clips/c42-lames.mp4)

**Why -0.62 and not -1?** With `-1`, each plate starts where the one before ends. When the arm bends, a gap would open. With `-0.62`, more than a third stays hidden below the one above. That part is what allows the movement.

**Why is the lower one smaller?** So that it fits inside the one above. Also, the arm gets narrower.

## The rolled border

Look at a can or a pot: the border is never simply cut. It is folded outwards. That way it does not cut and does not lose its shape.

On armor it does one more thing: it catches the light. A smooth plate reflects only one area of the room. The border, which is round, reflects many, and always has a bright line.

In the final model, each plate ends in four rows of faces that turn back. To make it yourself, choose the border with `Alt + click`, extrude with `E`, and move it away with `Alt + S`. Repeat until it turns.

## The crown

A crown is a ring with half of its points raised.

1. In an empty file, add a `mesh cylinder` and open its panel.
2. Set **Vertices** to `16`, **Radius** to `0.1` and **Depth** to `0.05`. In **Cap Fill Type**, choose **Nothing**.
3. Enter with `Tab`, clear the selection with `Alt + A` and `Alt + click` the top border.
4. Press `F3` and search for `checker deselect`. One point out of two is removed.
5. Press `G`, `Z` and type `0.05`. Then `S` and `1.12`.
6. Leave with `Tab`, add **Solidify** and set **Thickness** to `0.004`.

Now the stones. They are all the same and sit in a circle:

1. Add a `mesh ico sphere`. In its panel, set **Radius** to `0.009` and **Location Z** to `0.025`.
2. Add **Array** and, in **Shape**, choose **Circle**.
3. Set **Count** to `8` and **Radius** to `0.1`.

![Eight points and eight stones](../../assets/blender/clips/c42-crown.mp4)

**Why not smooth the stones?** A cut stone has flat faces. Each face reflects something different, and that is why it sparkles. If you use `shade smooth`, it looks like candy.

![The finished crown](../../assets/blender/gala-crown.jpg)

## With shaders: three questions for the light

Before you write a material, ask yourself three questions:

| Question | Velvet | Brocade | Steel |
| --- | --- | --- | --- |
| Where does it shine? | At the edges | Depends on the direction of the thread | Where it reflects something bright |
| What color is the shine? | The color of the cloth | The color of the thread | The color of what it reflects |
| Does it change when you move? | Yes | Yes | Yes, a lot |

### Velvet

It is a field of little hairs standing up, very close together. If you look from the front, you look between them, towards the dark bottom. If you look from the side, you see their sides, which are lit.

So the center is dark and the edge, bright. It is the opposite of a plastic ball.

![Without velvet and with velvet](../../assets/blender/gala-velvet.jpg)

**How is it written?** `1 - dot(hair, eye)` is `0` from the front and `1` from the side. That number lightens the color of the cloth.

### Brocade

The pattern and the ground can be made of the same thread. What changes is the direction: in the ground, the threads run along; in the pattern, across.

A thread shines in a band that crosses it, like hair. When the light comes from one side, the pattern shines. When it comes from the other, it goes dark.

![The same flower with the light in two places](../../assets/blender/gala-silk.jpg)

### Steel

Polished metal has almost no color of its own. What you see is the room. If the room is gray and empty, the steel looks gray and empty.

That is why the shader invents a room: a dark floor, a bright sky and four windows. The `Room` function receives a direction and returns a color.

![Polished steel and engraved borders](../../assets/blender/gala-steel.jpg)

**And gold?** It is the same steel, with another tone. Metal multiplies the room by its color. Plastic does not: its shine is always white.

Export as `gala.glb` and create `Gala.cs`:

```csharp title="Gala.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct GalaSettings
{
    public float Turn;        // ui: 0..1 default 0.1
    public float Velvet;      // ui: 0..1 default 0.7
    public float Brocade;     // ui: 0..1 default 0.7
    public float Motif;       // ui: 0..1 default 0.4
    public float Polish;      // ui: 0..1 default 0.7
    public float Engraving;   // ui: 0..1 default 0.6
    public float Wear;        // ui: 0..1 default 0.35
    public vec4 VelvetColor;  // ui: color default 0.2,0.01,0.02
    public vec4 SilkColor;    // ui: color default 0.34,0.27,0.17
}

public class Gala : Scene
{
    [uniform, layout(0, 1)]
    protected GalaSettings Settings;

    protected static float Random(vec3 p)
    {
        return fract(sin(p.X * 127.1f + p.Y * 311.7f + p.Z * 74.7f) * 4375.5f);
    }

    // Soft patches in space: the eight corners of a cube, mixed.
    protected static float Patches(vec3 p)
    {
        vec3 i = floor(p);
        vec3 f = fract(p);
        vec3 s = f * f * (new vec3(3f, 3f, 3f) - f * 2f);
        float a = mix(Random(i), Random(i + new vec3(1f, 0f, 0f)), s.X);
        float b = mix(Random(i + new vec3(0f, 1f, 0f)), Random(i + new vec3(1f, 1f, 0f)), s.X);
        float c = mix(Random(i + new vec3(0f, 0f, 1f)), Random(i + new vec3(1f, 0f, 1f)), s.X);
        float d = mix(Random(i + new vec3(0f, 1f, 1f)), Random(i + new vec3(1f, 1f, 1f)), s.X);
        return mix(mix(a, b, s.Y), mix(c, d, s.Y), s.Z);
    }

    // It is 1 when the piece is of this kind and 0 in the others.
    protected static float Is(float kind, float number)
    {
        return step(abs(kind - number), 0.5f);
    }

    // The remainder of a division, always positive.
    protected static float Remainder(float a, float b)
    {
        return a - b * floor(a / b);
    }

    // A direction written in the axes of the cloth (across, along, outwards), turned to the world.
    protected static vec3 FromClothToWorld(vec3 n, vec3 point, vec2 uv, vec3 local)
    {
        vec3 pointX = dFdx(point);
        vec3 pointY = dFdy(point);
        vec2 uvX = dFdx(uv);
        vec2 uvY = dFdy(uv);
        vec3 sideY = cross(pointY, n);
        vec3 sideX = cross(n, pointX);
        vec3 t = sideY * uvX.X + sideX * uvY.X;
        vec3 b = sideY * uvX.Y + sideX * uvY.Y;
        float along = sqrt(max(max(dot(t, t), dot(b, b)), 1e-20f));
        float signOf = sign(dot(pointX, sideY));
        return (t * local.X + b * local.Y) * (signOf / along) + n * local.Z;
    }

    // What the metal reflects: a dark floor, a bright band at eye height and sky above.
    protected static vec3 Room(vec3 d, float blur)
    {
        float y = d.Y;
        vec3 floor_ = mix(new vec3(0.1f, 0.085f, 0.075f), new vec3(0.04f, 0.035f, 0.035f), Saturate(-y));
        vec3 ceiling = mix(new vec3(0.75f, 0.78f, 0.85f), new vec3(0.16f, 0.2f, 0.3f), Saturate(y * 1.3f));
        float width = 0.05f + blur * 0.5f;
        vec3 color = mix(floor_, ceiling, smoothstep(-width, width, y + 0.04f));
        float window_ = smoothstep(0.35f - width, 0.35f + width, sin(atan(d.X, d.Z) * 4f)) * smoothstep(0.05f - width, 0.05f + width, y) * smoothstep(0.75f + width, 0.75f - width, y);
        return color + new vec3(1.5f, 1.4f, 1.25f) * (window_ * (1f - blur * 0.6f));
    }

    // The motif of the brocade: a flower inside a net of curves. It is 1 inside the pattern.
    protected static float FlowerMotif(vec2 uv)
    {
        float row = floor(uv.Y);
        float halfStep = Remainder(row, 2f) * 0.5f;
        float x = fract(uv.X + halfStep) - 0.5f;
        float y = fract(uv.Y) - 0.5f;
        float r = sqrt(x * x + y * y);
        float a = atan(x, y + 0.0001f);
        float petals = 0.2f + 0.085f * cos(a * 6f);
        float flower = smoothstep(0.012f, -0.012f, r - petals);
        flower = flower * smoothstep(-0.01f, 0.012f, abs(r - 0.105f) - 0.014f);
        float net = abs(abs(x) - 0.5f + 0.24f * cos(y * 6.2832f) * 0.5f + 0.12f);
        float branch = smoothstep(0.034f, 0.018f, net);
        float hx = abs(x) - 0.33f;
        float hy = abs(y) - 0.3f;
        float leaf = smoothstep(0.012f, -0.012f, sqrt(hx * hx * 3.2f + hy * hy) + hx * hy * 2f - 0.095f);
        return max(flower, max(branch, leaf));
    }

    // The shine of a thread, as in hair: a band that crosses the thread.
    protected static float ThreadShine(vec3 thread, vec3 halfway, float hardness)
    {
        float cross_ = dot(thread, halfway);
        return pow(sqrt(max(1f - cross_ * cross_, 0f)), hardness);
    }

    [ShaderStage(Stage.Vertex)]
    public MeshPixel Vertex(MeshVertex vertex)
    {
        vec4 world = Data.World * new vec4(vertex.Position, 1f);
        MeshPixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = Three(world);
        pixel.Normal = Three(Data.World * new vec4(vertex.Normal, 0f));
        pixel.Uv = new vec2(vertex.Uv.X, 1f - vertex.Uv.Y);
        pixel.Color = vertex.Color;
        pixel.Sides = new vec2(vertex.Uv1.X, 1f - vertex.Uv1.Y);
        return pixel;
    }

    // 1. Velvet: thousands of hairs standing up. From the front you see the gaps between them; from the side, their sides.
    protected vec3 PaintVelvet(vec3 n, vec3 point, vec3 eye, vec3 light, float open)
    {
        vec3 tone = Three(Settings.VelvetColor);
        vec3 combed = new vec3(Patches(point * 7f) - 0.5f, Patches(point * 7f + new vec3(9f, 4f, 2f)) - 0.5f, Patches(point * 7f + new vec3(3f, 8f, 5f)) - 0.5f);
        vec3 hair = normalize(n + combed * (0.9f * Settings.Wear + 0.25f));
        float front = Saturate(dot(hair, eye));
        float sideLight = pow(1f - front, 1.6f);
        float bright = mix(0.55f, 0.1f + 1.7f * sideLight, Settings.Velvet);
        float direct = Saturate((dot(n, light) + 0.3f) / 1.3f) * (0.25f + 0.75f * open);
        vec3 shine = (tone * 1.5f + new vec3(0.06f, 0.05f, 0.055f)) * (pow(1f - front, 4f) * Settings.Velvet * (0.4f + direct) * open);
        return tone * (bright * (direct * 1.9f + 0.5f * open * open)) + shine;
    }

    // 2. Brocade: in the ground the threads run along, and in the pattern, across. The same turn darkens one and lights the other.
    protected vec3 PaintBrocade(vec3 n, vec3 point, vec2 uv, vec3 eye, vec3 light, float open)
    {
        vec3 tone = Three(Settings.SilkColor);
        float size = mix(0.07f, 0.26f, Settings.Motif);
        float pattern = FlowerMotif(uv / size) * step(0.001f, Settings.Brocade);
        vec3 halfway = normalize(light + eye);
        vec3 along = normalize(FromClothToWorld(n, point, uv, new vec3(0f, 1f, 0f)));
        vec3 width = normalize(FromClothToWorld(n, point, uv, new vec3(1f, 0f, 0f)));
        float ground = ThreadShine(along, halfway, 22f);
        float gold = ThreadShine(width, halfway, 30f);
        vec3 goldThread = new vec3(0.62f, 0.38f, 0.12f);
        vec3 ofPattern = mix(tone, goldThread, Settings.Brocade);
        vec3 color = mix(tone, ofPattern, pattern);
        float direct = Saturate((dot(n, light) + 0.15f) / 1.15f) * (0.2f + 0.8f * open);
        float front = Saturate(dot(n, halfway));
        float shine = mix(ground * 0.35f, gold * 0.9f, pattern) * front;
        return color * (direct * 1.15f + 0.3f * open * open) + (color + new vec3(0.06f, 0.05f, 0.03f)) * (shine * open);
    }

    // 3. Metal: almost all its color is what it reflects.
    protected vec3 PaintMetal(vec3 n, vec3 point, vec2 uv, vec3 eye, vec3 light, vec3 tone, float edge, float open)
    {
        // The blows of the hammer tilt the surface a little.
        vec3 q = point * 26f;
        vec3 dent = new vec3(Patches(q) - 0.5f, Patches(q + new vec3(7f, 1f, 3f)) - 0.5f, Patches(q + new vec3(2f, 6f, 9f)) - 0.5f);
        vec3 fine = normalize(n + dent * (0.22f * Settings.Wear));

        // The engraving: a band of leaves a couple of centimeters from the border.
        float band = smoothstep(0.011f, 0.013f, edge) * smoothstep(0.032f, 0.03f, edge);
        float wave = sin(uv.X * 130f + sin(edge * 300f) * 1.6f);
        float leaves = smoothstep(-0.15f, 0.15f, wave * cos((edge - 0.0215f) * 260f));
        float rimLine = smoothstep(0.0016f, 0.0006f, abs(edge - 0.011f)) + smoothstep(0.0016f, 0.0006f, abs(edge - 0.032f));
        float groove = Saturate(band * (1f - leaves) + rimLine) * Settings.Engraving;

        // Scratches: thin lines in one direction, different in each area.
        float scratch = Patches(new vec3(uv.X * 900f, uv.Y * 14f, 1f)) * Patches(point * 8f + new vec3(4f, 4f, 4f));
        float blur = mix(0.75f, 0.06f, Settings.Polish) + 0.5f * groove + 0.55f * scratch * Settings.Wear;
        vec3 mirrored = reflect(-eye, fine);
        float rim = pow(1f - Saturate(dot(fine, eye)), 5f);
        vec3 color = mix(tone, new vec3(1f, 1f, 1f), rim * 0.7f);
        vec3 halfway = normalize(light + eye);
        float spark = pow(Saturate(dot(fine, halfway)), mix(20f, 260f, Settings.Polish)) * mix(0.6f, 3f, Settings.Polish);
        float dirt = mix(1f, open * open, 0.75f);
        vec3 result = color * (Room(mirrored, Saturate(blur)) + new vec3(1f, 0.97f, 0.9f) * spark) * dirt;
        result = result + tone * (Saturate(dot(fine, light)) * 0.28f * open);
        return result * (1f - 0.7f * groove);
    }

    // 4. Chain mail: rows of rings, each one moved half a ring.
    protected static vec3 PaintMail(vec3 n, vec2 uv, vec3 eye, vec3 light, float open)
    {
        vec2 q = uv / 0.011f;
        float row = floor(q.Y);
        float x = fract(q.X + Remainder(row, 2f) * 0.5f) - 0.5f;
        float y = fract(q.Y) - 0.5f;
        float r = sqrt(x * x + y * y * 0.8f);
        float ring = smoothstep(0.17f, 0.06f, abs(r - 0.38f));
        float ringLight = 0.55f + 0.9f * Saturate(y + 0.25f) + 0.3f * x;
        vec2 change = fwidth(q);
        float near_ = 1f - smoothstep(0.4f, 1.3f, max(change.X, change.Y));
        float shape = mix(0.42f, ring * ringLight, near_);
        float direct = Saturate(dot(n, light)) * (0.2f + 0.8f * open);
        float shine = pow(Saturate(dot(n, normalize(light + eye))), 14f);
        return new vec3(0.36f, 0.37f, 0.4f) * (shape * (direct * 1.5f + shine * 0.9f + 0.28f * open));
    }

    // 5. Stones: the face reflects the room, and the bottom returns the light with its color.
    protected static vec3 PaintGem(vec3 n, vec3 eye, vec3 light, vec3 tone)
    {
        vec3 inside = refract(-eye, n, 0.6f);
        vec3 returns = new vec3(inside.X, -inside.Y, -inside.Z);
        float sparkle = pow(Saturate(dot(returns, light) * 0.5f + 0.5f), 4f);
        float rim = 0.06f + 0.94f * pow(1f - Saturate(dot(n, eye)), 5f);
        vec3 outside = Room(reflect(-eye, n), 0.05f);
        return tone * (0.25f + sparkle * 2.4f) + outside * (rim * 1.3f);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(MeshPixelIn pixel)
    {
        vec3 P = pixel.Point;
        vec3 eye = ToCamera(P);
        vec3 n = normalize(pixel.Normal);
        n = n * mix(-1f, 1f, step(0f, dot(n, eye)));
        float turnAngle = Settings.Turn * 6.2832f;
        vec3 light = normalize(new vec3(sin(turnAngle), 0.7f, cos(turnAngle)));
        float open = pixel.Color.Y;
        float kind = floor(pixel.Sides.X);
        float edge = pixel.Sides.Y * 0.25f;
        vec3 halfway = normalize(light + eye);

        // 6. What is not gala: linen, white cloth, leather, wood and marble.
        vec3 tone = mix(new vec3(0.5f, 0.41f, 0.3f), new vec3(0.72f, 0.69f, 0.62f), Is(kind, 1f));
        tone = mix(tone, new vec3(0.09f, 0.04f, 0.02f), Is(kind, 7f));
        float grain = Patches(new vec3(P.X * 40f, P.Y * 90f, P.Z * 12f));
        tone = mix(tone, new vec3(0.24f, 0.11f, 0.045f) * (0.7f + 0.6f * grain), Is(kind, 8f));
        float vein = abs(Patches(P * 5f) + 0.5f * Patches(P * 11f) - 0.75f);
        vec3 marble = mix(new vec3(0.3f, 0.3f, 0.33f), new vec3(0.72f, 0.7f, 0.67f), smoothstep(0f, 0.09f, vein));
        tone = mix(tone, marble, Is(kind, 13f));
        tone = tone * (1f - Is(kind, 14f) * 0.97f);
        float direct = Saturate((dot(n, light) + 0.15f) / 1.15f) * (0.2f + 0.8f * open);
        float plain = step(6.5f, kind) * (1f - Is(kind, 14f));
        vec3 result = tone * (direct * 1.3f + 0.3f * open * open) + new vec3(0.2f, 0.2f, 0.19f) * (pow(Saturate(dot(n, halfway)), 50f) * plain);

        // 7. Each kind of piece is painted with its own function.
        vec3 velvet = PaintVelvet(n, P, eye, light, open);
        vec3 brocade = PaintBrocade(n, P, pixel.Uv, eye, light, open);
        float isGold = max(Is(kind, 4f), Is(kind, 9f));
        vec3 metalTone = mix(new vec3(0.56f, 0.57f, 0.6f), new vec3(0.95f, 0.62f, 0.24f), isGold);
        vec3 metal = PaintMetal(n, P, pixel.Uv, eye, light, metalTone, mix(edge, 1f, isGold), open);
        vec3 mail = PaintMail(n, pixel.Uv, eye, light, open);
        vec3 gemTone = mix(new vec3(0.55f, 0.008f, 0.025f), new vec3(0.012f, 0.06f, 0.5f), Is(kind, 11f));
        vec3 gem = PaintGem(n, eye, light, gemTone);
        float profile = 1f - Saturate(dot(n, eye));
        vec3 pearl = mix(new vec3(0.72f, 0.66f, 0.6f), new vec3(0.55f, 0.6f, 0.66f), profile) * (direct * 1.1f + 0.35f) + new vec3(0.8f, 0.8f, 0.8f) * pow(Saturate(dot(n, halfway)), 70f);
        result = mix(result, brocade, Is(kind, 2f));
        result = mix(result, velvet, Is(kind, 3f));
        result = mix(result, metal, max(Is(kind, 5f), isGold));
        result = mix(result, mail, Is(kind, 6f));
        result = mix(result, gem, max(Is(kind, 10f), Is(kind, 11f)));
        result = mix(result, pearl, Is(kind, 12f));
        result = result * 1.35f / (result * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(result, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**How does the engraving know where the border is?** The second UV keeps the distance to the border of each plate, just like in the clothes of chapter 41. The engraving goes between one and three centimeters from the border.

**Why is the chain mail not modeled?** It would have thousands of rings. Below the plates only small parts are seen. The shader draws rows of rings, and each row moves half a ring.

### Look at it

1. Choose **Gala** and drag `gala.glb`.
2. Lower **Velvet** to `0` and raise it again. Look at the edge of the skirt.
3. Move **Turn**. The flowers light up and go dark.
4. Change **Motif**. The flower grows.
5. Lower **Polish**. The windows become blurry.
6. Raise **Engraving** and look at the borders.
7. Change **VelvetColor**.
8. Drag `crown.glb`. The same shader paints the crown.

![Velvet, brocade, steel and crown](../../assets/blender/en/see-gala.mp4)

## Common mistakes

| What you see | Why | How to fix it |
| --- | --- | --- |
| The armor looks like cloth | The plate follows every muscle | Raise **Repeat** in **Smooth** |
| The plates leave gaps | They do not overlap | An **Offset Z** closer to `0` |
| The metal looks like gray plastic | It reflects nothing | Give it a room, or raise **Polish** |
| The velvet looks like satin | It shines in the center | The shine goes at the edge: `1 - dot` |
| The stones look like balls | They are smoothed | `shade flat` |
| The pattern is crooked on the sleeve | Its UVs are not in meters | Scale them as in chapter 41 |

## Challenges

1. Make the plates of the waist: whole rings, each wider than the one above. Which one goes on top?
2. Make a crown with points of two heights.
3. Change the room: a sunset, with an orange band. What happens to the steel?
4. Add **Rust**: orange, with no shine and only in the gaps.
5. Design a metal glove. First draw where the hand bends.

## Files

- [armour-start.blend](/assets/blender/files/armour-start.blend): the torso with its group.
- [plate-start.blend](/assets/blender/files/plate-start.blend): one plate.
- [gala.blend](/assets/blender/files/gala.blend): the finished dress and armor.
- [crown.blend](/assets/blender/files/crown.blend): the crown and its cushion.
- [gala.glb](/assets/blender/files/gala.glb) and [crown.glb](/assets/blender/files/crown.glb): for the viewer.

## Explain it yourself

You have a metal spoon and a gray plastic one, of the same color. What would you look at to know which is which? Explain it with the three questions.
