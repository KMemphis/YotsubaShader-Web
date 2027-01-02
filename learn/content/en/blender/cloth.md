---
title: Period Clothes and Cloth Simulation
summary: Make a skirt with a tube and let Blender fold it. Then weave the cloth in the shader, thread by thread.
order: 41
part: Characters and creatures
---

**The problem:** a skirt has a hundred folds. If you sculpt them one by one, it takes days and they look like clay. In a real skirt nobody makes them. They appear by themselves, because there is extra cloth and gravity pulls it.

Blender can calculate that. You decide how much cloth there is, where it hangs from and what it hits.

![Two outfits made with simulated cloth](../../assets/blender/cloth-two.jpg)

## Two kinds of clothes

Look at your clothes. One part follows your body and another part hangs.

| Clothes | How they are made | Examples |
| --- | --- | --- |
| Close | You copy the mesh of the body and separate it a little | Waistcoat, stockings, gloves |
| With some extra | A tube a little bigger than the body | Sleeves, trousers |
| Hanging | A big piece of cloth, held at the top | Skirt, cape |

You already know how to make the close ones: it is the cap of chapter 40, with `Shift + D` and `Alt + S`. Today you will make the other two.

## The skirt is a tube

A gathered skirt is a long rectangle sewn at its sides. Once sewn, it is a tube. Then it is squeezed at the top until it fits the waist.

1. Open [cloth-start.blend](/assets/blender/files/cloth-start.blend). It brings a tailor's dummy.
2. Add a `mesh cylinder` and open its panel.
3. Set **Vertices** to `128`, **Radius** to `0.32` and **Depth** to `0.45`.
4. In **Cap Fill Type**, choose **Nothing**: no lids. In **Location Z**, `0.65`.
5. Go in with `Tab`, put the mouse over the tube and press `Ctrl + R`. Type `40` and press `Enter` twice.
6. Go out with `Tab`, call it `Skirt` and search for `shade smooth`.

![A tube with forty cuts](../../assets/blender/clips/c41-tube.mp4)

**Why so many faces?** Cloth can only bend where there is a vertex. With eight sides, there are no folds. With 128, each fold has about ten vertices to curve.

**Why a radius of 32 centimeters?** The tube measures two meters around. The waist measures about 70 centimeters. There is three times more cloth than fits, and that extra will be the folds.

## Squeeze the waist

There is a problem. If you shrink the top border, Blender will believe that the cloth is like that, and there will be nothing extra.

You need two shapes: the flat cloth and the worn cloth. A **Shape Key** stores another position of the same vertices.

1. With the skirt selected, go to **Object Data Properties**.
2. In **Shape Keys**, press **+** twice. You get `Basis`, the flat shape, and `Key 1`.
3. With `Key 1` chosen, go in with `Tab` and clear the selection with `Alt + A`.
4. Do `Alt + click` on the top border. The whole ring is selected.
5. Press `S` and type `0.34`.
6. In **Vertex Groups**, press **+** and then **Assign**. Those vertices are the ones that are held.

![The top ring reaches the waist](../../assets/blender/clips/c41-waist.mp4)

It looks like a drum. Do not worry: it has not fallen yet.

## Let it fall

1. Select the dummy and open **Physics Properties**. Press **Collision**: the cloth will hit it.
2. Select the skirt and press **Cloth**.
3. In **Stiffness**, set **Bending** to `5`.
4. Go down to **Shape** and open it. In **Pin Group**, choose `Group`.
5. Check that **Rest Shape Key** says `Basis`. It is the shape that the cloth remembers.
6. Put the mouse in the view and press `Space`. At frame 60, stop it with `Space`.

![The cloth falls and gathers by itself](../../assets/blender/clips/c41-drop.mp4)

**What happened at the waist?** Each piece of the ring measures a third of what it remembers. The cloth wants to go back to its size. As it cannot go sideways, it goes outwards and inwards.

**What is Bending?** How hard it is for it to bend. It is what changes a cloth the most:

![Bending 0.1, 5 and 150](../../assets/blender/cloth-three.jpg)

| Bending | It looks like | Folds |
| --- | --- | --- |
| `0.1` | Silk | Many and thin |
| `5` | Wool | Few and wide |
| `150` | Thick leather | Almost none |

## A sleeve with extra cloth

A sleeve does not hang: it is held at both ends. If it measures just enough, it looks as smooth as a pipe. You have to give it a little more cloth.

1. Open [sleeve-start.blend](/assets/blender/files/sleeve-start.blend). The sleeve already has its group.
2. Select the sleeve and press **Cloth**.
3. In **Shape**, choose `Group` in **Pin Group**.
4. Set **Shrinking Factor** to `-0.06`.
5. Press `Space` and stop it at frame 40.

![The cloth grows and wrinkles](../../assets/blender/clips/c41-wrinkle.mp4)

**Why a negative number?** Shrinking `-6 %` is growing `6 %`. The cloth grows, the two ends do not move, and the extra wrinkles. It also has weight: the wrinkles gather near the cuff, as in a real sleeve.

## Keep the result

A game is not going to calculate this cloth. Keep the frame that you like the most.

1. With the skirt selected, press `F3` and search for `convert mesh`. The simulation disappears and the shape stays.
2. Add the **Solidify** modifier and set **Thickness** to `0.003`.

![The simulation becomes a mesh](../../assets/blender/clips/c41-keep.mp4)

**Is the thickness needed?** At the bottom border, yes: cloth with no thickness looks like paper. Inside it is not seen. In the final model there is only a hem: the last rows turn inwards. It costs half the triangles.

**And the body below?** Delete it where it is not seen. It saves triangles, and the skin will never go through the clothes when it moves. Leave a couple of centimeters inside each border.

## The UVs, in meters

The shader is going to weave the cloth. It needs to know how big it is. If the skirt and the cuff take the same square of UV, the threads of the skirt will be huge.

That is why here one meter of cloth is one unit of UV. The tube of Blender brings its own: `1` wide and `0.5` tall. So in **UV Editing**:

1. Select everything with `A`, press `S`, `X` and type `2.01`. It is what the tube measures around.
2. Press `S`, `Y` and type `0.9`. The height goes from `0.5` to `0.45`.

**Do they not leave the square?** Yes, and it does not matter. There is no image: the pattern is calculated.

**When do you make them?** Before you simulate. The UVs belong to the flat cloth, like the pattern of a dressmaker. When it folds, the drawing folds with it.

## With shaders: weave

Look at the plain skirt and the woven skirt:

![The same skirt without threads and with threads](../../assets/blender/cloth-thread.jpg)

**What is a cloth?** Threads that go down and threads that cross. At each crossing, one goes on top. The shader divides the UVs into cells, and each cell is a crossing.

**How does it know which one goes on top?** With a sum. Number the threads that go down and the ones that cross, add the two numbers and look at the remainder:

| Cloth | Sum | What you see |
| --- | --- | --- |
| Plain weave: shirt | Remainder of dividing by 2 | A chess board |
| Twill: wool | Remainder of dividing by 4, smaller than 2 | A diagonal |
| Herringbone: waistcoat | The twill, changing side every 8 threads | A V |

**And the checks of the skirt?** Nobody paints them. Thread number 5 is light and the ones from 12 to 19 are dark, and that repeats every 24. Where two dark ones cross, you get a dark square. Where a dark one crosses a light one, you see the diagonal.

Export as `clothes.glb` and create `Cloth.cs`:

```csharp title="Cloth.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct ClothSettings
{
    public float Turn;       // ui: 0..1 default 0.1
    public float Threads;    // ui: 0..1 default 0.6
    public float Thickness;  // ui: 0..1 default 0.3
    public float Pattern;    // ui: 0..1 default 1
    public float Fuzz;       // ui: 0..1 default 0.5
    public float Wear;       // ui: 0..1 default 0.3
    public float Wind;       // ui: 0..1 default 0.35
    public vec4 SkirtColor;  // ui: color default 0.07,0.2,0.24
    public vec4 CapeColor;   // ui: color default 0.035,0.06,0.13
}

public class Cloth : Scene
{
    [uniform, layout(0, 1)]
    protected ClothSettings Settings;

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

    // The color of a thread by its number: 24 threads and it repeats.
    protected static vec3 CheckThread(float number, vec3 ground)
    {
        float i = Remainder(number, 24f);
        float dark = step(12f, i) * step(i, 19.5f);
        float line_ = step(5f, i) * step(i, 6.5f);
        vec3 color = mix(ground, ground * 0.22f, dark);
        return mix(color, new vec3(0.6f, 0.42f, 0.2f), line_);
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
        float size = sqrt(max(max(dot(t, t), dot(b, b)), 1e-20f));
        float signOf = sign(dot(pointX, sideY));
        return (t * local.X + b * local.Y) * (signOf / size) + n * local.Z;
    }

    // The plain color of each piece.
    protected vec3 PieceColor(float kind)
    {
        vec3 color = new vec3(0.5f, 0.41f, 0.3f);
        color = mix(color, new vec3(0.78f, 0.74f, 0.66f), Is(kind, 1f));
        vec3 skirt = Three(Settings.SkirtColor);
        color = mix(color, skirt, Is(kind, 2f));
        color = mix(color, new vec3(0.36f, 0.035f, 0.045f), Is(kind, 3f));
        color = mix(color, new vec3(0.12f, 0.105f, 0.095f), Is(kind, 4f));
        color = mix(color, new vec3(0.3f, 0.17f, 0.07f), Is(kind, 5f));
        vec3 cape = Three(Settings.CapeColor);
        color = mix(color, cape, Is(kind, 6f));
        color = mix(color, new vec3(0.05f, 0.04f, 0.05f), Is(kind, 7f));
        color = mix(color, new vec3(0.1f, 0.045f, 0.022f), Is(kind, 8f));
        color = mix(color, new vec3(0.26f, 0.12f, 0.05f), Is(kind, 9f));
        return mix(color, new vec3(0.85f, 0.56f, 0.2f), Is(kind, 10f));
    }

    [ShaderStage(Stage.Vertex)]
    public MeshPixel Vertex(MeshVertex vertex)
    {
        // 1. The wind pushes what hangs. The red of the color says how much.
        vec3 P = vertex.Position;
        float hangs = vertex.Color.X * Settings.Wind;
        float wave = sin(Data.Time * 2.1f + P.X * 9f + P.Y * 5f) + 0.5f * sin(Data.Time * 3.4f + P.Z * 14f);
        vec3 outward = normalize(new vec3(vertex.Normal.X, 0f, vertex.Normal.Z) + new vec3(0f, 0f, 0.001f));
        P = P + (new vec3(0.075f, 0.015f, 0.03f) * (0.6f + 0.4f * sin(Data.Time * 0.9f)) + outward * (wave * 0.02f)) * hangs;

        vec4 world = Data.World * new vec4(P, 1f);
        MeshPixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = Three(world);
        pixel.Normal = Three(Data.World * new vec4(vertex.Normal, 0f));
        pixel.Uv = new vec2(vertex.Uv.X, 1f - vertex.Uv.Y);
        pixel.Color = vertex.Color;
        pixel.Sides = new vec2(vertex.Uv1.X, 1f - vertex.Uv1.Y);
        return pixel;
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
        float woven = 1f - step(7.5f, kind);

        // 2. The cloth is divided into threads. Each cell is the crossing of a thread that goes down and one that crosses.
        float width = mix(0.0015f, 0.008f, Settings.Thickness);
        vec2 threads = pixel.Uv / width;
        vec2 number = floor(threads);
        vec2 inside = fract(threads);

        // 3. Which one goes on top? In cotton, one yes and one no. In wool, two and two, in a diagonal.
        float direction = mix(1f, sign(Remainder(number.X, 16f) - 7.5f), Is(kind, 5f));
        float plain = step(0.5f, Remainder(number.X + number.Y, 2f));
        float twill = step(1.5f, Remainder(number.X + number.Y * direction, 4f));
        float ofWool = max(Is(kind, 2f), step(3.5f, kind));
        float down = mix(plain, twill, ofWool);

        // 4. The pattern comes from dyed threads, not from an image.
        vec3 tone = PieceColor(kind);
        vec3 downThread = mix(tone, CheckThread(number.X, tone), Is(kind, 2f) * Settings.Pattern);
        vec3 crossThread = mix(tone, CheckThread(number.Y, tone), Is(kind, 2f) * Settings.Pattern);
        float stripe = step(10.5f, Remainder(number.X, 12f)) * Is(kind, 4f) * Settings.Pattern;
        downThread = mix(downThread, new vec3(0.42f, 0.36f, 0.28f), stripe);
        crossThread = mix(crossThread, tone * 1.9f, Is(kind, 5f) * Settings.Pattern);

        // 5. From far away, a thread is smaller than a pixel. Then the mix of the two is used.
        vec2 change = fwidth(threads);
        float near_ = 1f - smoothstep(0.35f, 1.1f, max(change.X, change.Y));
        vec3 ofThread = mix(crossThread, downThread, down);
        vec3 fromFar = (crossThread + downThread) * 0.5f;
        vec3 color = mix(fromFar, ofThread, near_);

        // 6. Each thread is round: its center faces outwards and its sides, sideways.
        float force = Settings.Threads * near_ * woven;
        float sideX = (inside.X - 0.5f) * 2f;
        float sideY = (inside.Y - 0.5f) * 2f;
        vec3 round_ = new vec3(sideX * mix(0.35f, 1f, down), sideY * mix(1f, 0.35f, down), 1f);
        vec3 local = new vec3(round_.X * force, round_.Y * force, 1f);
        vec3 fine = normalize(FromClothToWorld(n, P, pixel.Uv, local));
        float gap = mix(sideY * sideY, sideX * sideX, down);
        color = color * (1f - 0.6f * gap * force);

        // 7. Wear lightens the borders and leaves patches. The seam goes one centimeter from the border.
        float edge = pixel.Sides.Y * 0.25f;
        float patches = Patches(P * 9f) * 0.6f + Patches(P * 31f) * 0.4f;
        float worn = (1f - smoothstep(0f, 0.012f, edge)) * 0.7f + smoothstep(0.55f, 0.8f, patches) * 0.45f;
        color = mix(color, color * 1.5f + new vec3(0.05f, 0.045f, 0.04f), worn * Settings.Wear * woven);
        float stitch = step(abs(edge - 0.01f), 0.0011f) * step(fract(pixel.Uv.X / 0.009f), 0.62f) * woven * step(0.5f, kind);
        color = mix(color, color * 0.45f, stitch);

        // 8. The cloth lets some light through, and its fuzz lights up at the edges.
        float direct = Saturate((dot(fine, light) + 0.2f) / 1.2f) * (0.2f + 0.8f * open);
        vec3 sky = new vec3(0.3f, 0.32f, 0.4f) * ((0.65f + 0.35f * fine.Y) * open * open);
        float rim = pow(1f - Saturate(dot(n, eye)), 3f);
        float wool = Is(kind, 2f) + Is(kind, 6f) + Is(kind, 5f) * 0.6f + Is(kind, 4f) * 0.5f;
        vec3 fuzz = (color * 1.6f + new vec3(0.05f, 0.05f, 0.055f)) * (rim * wool * Settings.Fuzz * (0.35f + direct) * open * 1.6f);

        // 9. The ribbon shines along the thread, like hair. Leather, wood and metal shine with the normal.
        vec3 halfway = normalize(light + eye);
        float ribbon = Is(kind, 3f);
        vec3 strand = normalize(FromClothToWorld(n, P, pixel.Uv, new vec3(1f, 0f, 0f)));
        float cross_ = dot(strand, halfway);
        float silk = pow(sqrt(max(1f - cross_ * cross_, 0f)), 40f) * Saturate(dot(n, halfway)) * ribbon;
        float polish = pow(Saturate(dot(n, halfway)), mix(40f, 90f, Is(kind, 10f))) * (1f - woven);
        vec3 reflection = color * (silk * 0.9f) + mix(new vec3(0.25f, 0.24f, 0.22f), color * 2.5f, Is(kind, 10f)) * polish;
        vec3 grain = color * (0.7f + 0.6f * Patches(new vec3(P.X * 40f, P.Y * 90f, P.Z * 12f)));
        color = mix(color, grain, Is(kind, 9f));

        vec3 result = color * (direct * 1.25f + sky * 0.8f) + fuzz + reflection * (open * 1.2f);
        result = result * 1.35f / (result * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(result, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**Why do the threads disappear from far away?** A thread measures about three millimeters. If four fit in a pixel, the pixel has to choose one, and when you move it chooses another: the cloth flickers. `fwidth` says how many threads fit in a pixel. When they get close to one, the shader uses the mix of the two colors.

**What is the fuzz?** Wool has little hairs that stick out. When you look at it from the front, you do not see them. At the edge there are many in a row and they catch the light. It is `1 - dot(n, eye)`, the same edge of chapter 6.

**How does the cape move?** The red of the color stores how much each point hangs: `0` at the shoulders and `1` at the bottom. The wind is multiplied by that number.

![The herringbone, the twill and the stripes up close](../../assets/blender/cloth-close.jpg)

### Look at it

1. Choose **Cloth** and drag `clothes.glb`.
2. Get close to the skirt. Do you see which thread goes on top?
3. Lower **Pattern** to `0`. The threads are still there, but they are all the same.
4. Move **Thickness**. The check grows with the thread, because it is made of threads.
5. Move away. When do you stop seeing them?
6. Lower **Fuzz** to `0` and look at the edge of the cape.
7. Raise **Wind**.
8. Change **SkirtColor**.

![Threads, pattern, fuzz and wind](../../assets/blender/en/see-cloth.mp4)

## Common mistakes

| What you see | Why | How to fix it |
| --- | --- | --- |
| The skirt falls to the floor | The **Pin Group** is missing | Choose the group in **Shape** |
| It falls smooth, with no folds | The cloth remembers the squeezed shape | **Rest Shape Key** at `Basis` |
| The body goes through the cloth | The body has no **Collision**, or the cloth started inside | Add it and start with the cloth outside |
| The skirt gets long like chewing gum | The cloth is too elastic | Raise **Tension** and **Quality Steps** |
| You change a value and nothing happens | Blender kept the previous calculation | Go back to frame 1 and press `Space` |
| The threads are huge in one piece | Its UVs are not in meters | Scale them with the real size |

## Challenges

1. Make a cape: a cone that is open at the front, held at the neck. How much cloth does it need at the bottom?
2. Make a tablecloth on a round table. Where do the folds appear?
3. Invent another check: change which thread numbers have color.
4. Add **Wet**: darker cloth, no fuzz and more shine.
5. Add a wind with **Force Field** ▸ **Wind** before you keep the mesh.

## Files

- [cloth-start.blend](/assets/blender/files/cloth-start.blend): the dummy.
- [cloth-skirt.blend](/assets/blender/files/cloth-skirt.blend): the skirt, ready. You only have to press `Space`.
- [sleeve-start.blend](/assets/blender/files/sleeve-start.blend): the arm and the smooth sleeve.
- [clothes.blend](/assets/blender/files/clothes.blend): the two finished outfits.
- [clothes.glb](/assets/blender/files/clothes.glb): for the viewer.

## Explain it yourself

You have a flag held to a pole by one side. Which vertices go in the group? Is a second shape needed, as in the skirt? Explain why.
