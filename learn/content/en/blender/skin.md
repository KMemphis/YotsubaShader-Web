---
title: Skin and Eyes
summary: Make light enter the skin and come out red, paint the blush and build an eye with depth. A single shader works for four different people.
order: 39
part: Characters and creatures
---

**The problem:** your head already has a good shape, but it looks like plastic. Changing the color does not fix it. With a perfect skin color, it still looks like a doll.

The difference is in the light. On painted plastic, light bounces off the surface. In skin, a part of it enters, bounces inside and comes out a little further away.

![Four people with the same shader](../../assets/blender/skin-four.jpg)

## The light that enters

Put a flashlight behind your ear. It looks red. The white light went through the flesh and only the red came out.

That happens in the whole face, even if you notice it less. Look at the edge between light and shadow: on plastic it is gray, and on skin it is reddish.

1. Open [skin-start.blend](/assets/blender/files/skin-start.blend). It brings the head of chapter 38 and a lamp at one side.
2. Press `Z` and choose **Rendered**.
3. With the head selected, go to **Material Properties** and open **Subsurface**.
4. Set **Weight** to `1`. The shadow gets softer and its edge turns red.
5. Set **Scale** to `0.02`. Now it looks like wax: the light goes too far.
6. Leave it at `0.006`.

![The edge of the shadow turns red](../../assets/blender/clips/c39-sub.mp4)

**What is Radius?** They are three distances, one per color: `1`, `0.2` and `0.1`. Red travels five times further than green, and ten times further than blue. Blood eats the green and the blue, and lets the red through.

**What is Scale?** The real size of those distances. In skin they are a few millimeters. If the head were two meters tall, the same value would hardly be seen.

| Material | How far the light goes | Which color comes out |
| --- | --- | --- |
| Painted plastic | Nothing | The color of the paint |
| Skin | Millimeters | Red |
| Wax | A centimeter or more | The color of the wax |
| Leaf | Through it | Yellow green |

This is Blender. In a game, computing those bounces for each pixel is expensive, so in the shader you will make a much cheaper version.

## Where is there more blood?

Look at yourself in a mirror. Your face does not have a single color. The nose, the cheeks and the ears are redder than the forehead. There is more blood close to the surface there.

Paint it on the vertices: black is no blood, and white is a lot.

1. Select the head and switch to **Vertex Paint** mode.
2. Choose the **Paint Soft** brush and turn on the **X** of the symmetry, at the top right.
3. Set **Size** to `60` and **Strength** to `0.25`.
4. Press `X` to switch from black to white.
5. Go several times over the cheeks, the nose and the ears.

![The blush is painted little by little](../../assets/blender/clips/c39-blush.mp4)

**Why such a low strength?** Because blush has no edge. With several soft passes, the center gets lighter and the end fades by itself.

**Why not paint directly in red?** If you store "how much blood", the shader decides the color. That way the same drawing works for light skin and for dark skin, and you can raise it when the character runs or gets angry.

A color has four numbers. In the final file I stored one piece of data in each, as in chapter 23:

| Channel | What it stores | How it is made |
| --- | --- | --- |
| R | Blood | Painted, as you just did |
| G | Hollows that get little sky | **Ambient Occlusion** |
| B | Thin flesh: ears and nose | **Ambient Occlusion** with **Inside**, from chapter 37 |
| A | Lips | Painted, following the rings of the mouth |

The second UV stores two more: who the person is, from 0 to 3, and where the sun hits the most, for the freckles.

## The eye is a ball with depth

An eye painted on a ball looks like a sticker. A real one has a transparent window, the **cornea**, and the iris is further inside.

1. Add a `mesh uv sphere`. In the panel, set **Radius** to `0.0145`.
2. Place it at `0.0311`, `-0.0665`, `0.161`, with `90` degrees on X.
3. Search for `shade smooth`.
4. Press `Ctrl + A` and choose **All Transforms**.
5. Add a **Mirror** modifier for the other eye.
6. Go in with `Tab` and look at it from the front.

![A sphere turned so that its pole looks forward](../../assets/blender/clips/c39-eye.mp4)

**Why turn it 90 degrees?** At the pole of the sphere all the lines meet in circles. When you turn it, those circles end up around the pupil. If one day you want to make the cornea with a mesh, you only have to pull the center.

**Why apply everything before the Mirror?** The mirror uses the origin of the object. When you apply, the origin goes back to the center of the world, which is the middle of the face.

**Do you need to model the iris?** No. The shader knows where the ball is facing. With that it works out where the iris is and how deep.

## Four heads, one image

The four heads use the clean mesh of chapter 38, adapted to each shape. Each one has its own relief: the wrinkles of the older man are no use to the girl.

Four images? The viewer, and many games, prefer one. Each head uses a quarter.

1. Open [skin-four.blend](/assets/blender/files/skin-four.blend). The older man has an ear on his forehead: his UVs fill the whole image.
2. Select his head and go to **UV Editing**. Press `A`.
3. With the mouse over the image, press `.` and `6`, **2D Cursor**. The cursor is at the bottom corner.
4. Press `S`, `0.5`.
5. Press `G`, `X`, `0.5`, and then `G`, `Y`, `0.5`.

![The UVs go to their quarter and the face is fixed](../../assets/blender/clips/c39-quarter.mp4)

**What is lost?** Resolution. Each head has half the pixels across. For a face that will fill the screen, give it a whole image.

## With shaders: skin and eyes

With the scattering off and on, the light is the same:

![Without scattering and with scattering](../../assets/blender/skin-red.jpg)

**How do you get it without computing bounces?** With two cheap tricks:

1. **Light goes a little into the shadow.** On a normal surface, light reaches zero when the face turns 90 degrees. On skin it goes on a little more. Red goes on quite a lot, green a little and blue almost nothing.
2. **Red does not see the wrinkles.** As it travels far, it erases the small details. So red uses the soft normal of the mesh, and blue uses more of the one in the relief.

The first idea is a single formula. `w` is how much goes over:

`light = (dot(n, L) + w) / (1 + w)`

| `dot(n, L)` | What it means | `w = 0` | `w = 0.28` |
| --- | --- | --- | --- |
| `1` | Facing the light | `1` | `1` |
| `0.5` | Turned 60 degrees | `0.5` | `0.61` |
| `0` | Right at the edge | `0` | `0.22` |
| `-0.28` | A little into the shadow | `0` | `0` |

Red uses `0.28` and blue `0.06`. At the edge there is red without blue, and that is why it looks reddish.

Export as `skin.glb` and create `Skin.cs`:

```csharp title="Skin.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct SkinSettings
{
    public float Turn;        // ui: 0..1 default 0.12
    public float Scattering;  // ui: 0..1 default 1
    public float Melanin;     // ui: -1..1 default 0
    public float Blush;       // ui: 0..1 default 0.6
    public float Freckles;    // ui: 0..1 default 0.5
    public float Pores;       // ui: 0..1 default 0.7
    public float Shine;       // ui: 0..1 default 0.5
    public float Pupil;       // ui: 0..1 default 0.2
}

public class Skin : Scene
{
    [uniform, layout(0, 1)]
    protected SkinSettings Settings;

    [layout(0, 2)]
    protected sampler2D NormalMap;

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

    // One round dot per cube, in a random place. Only half of the cubes have one.
    protected static float Dots(vec3 p)
    {
        vec3 i = floor(p);
        vec3 f = fract(p);
        vec3 center = new vec3(0.3f + 0.4f * Random(i), 0.3f + 0.4f * Random(i + new vec3(3f, 1f, 2f)), 0.3f + 0.4f * Random(i + new vec3(5f, 8f, 1f)));
        float has = step(0.5f, Random(i + new vec3(2f, 9f, 4f)));
        return has * smoothstep(0.3f, 0.16f, length(f - center));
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
        float signOf = sign(dot(pointX, sideY));
        vec3 tilted = (t * map.X - b * map.Y) * (signOf / size);
        return normalize(tilted + n * map.Z);
    }

    // The skin. who: 0 girl, 1 woman, 2 man, 3 elder.
    protected vec3 PaintSkin(vec3 P, vec3 soft, vec3 fine, vec3 eye, vec3 light, vec4 info, float who, float area)
    {
        // 1. The pores: a small grain that tilts the normal. More on the nose and the cheeks.
        vec3 g = P * 260f;
        float tall = Patches(g) + 0.5f * Patches(g * 2.1f);
        vec3 gx = g + new vec3(0.35f, 0f, 0f);
        vec3 gy = g + new vec3(0f, 0.35f, 0f);
        float tallX = Patches(gx) + 0.5f * Patches(gx * 2.1f);
        float tallY = Patches(gy) + 0.5f * Patches(gy * 2.1f);
        vec3 grain = new vec3(tall - tallX, tall - tallY, 0f);
        float age = step(0.5f, who) * 0.6f + step(2.5f, who) * 0.4f;
        vec3 n = normalize(fine + grain * (Settings.Pores * (0.12f + 0.2f * area) * (0.35f + age)));

        // 2. The color: the more melanin, the more light it eats. Blue is lost before red.
        float tone = 0.35f + step(0.5f, who) * 2.3f - step(1.5f, who) * 1.7f - step(2.5f, who) * 0.35f;
        float melanin = max(tone + Settings.Melanin * 2f, 0.05f);
        vec3 color = new vec3(0.86f, 0.64f, 0.52f);
        color = new vec3(pow(color.X, 1f + melanin * 2.4f), pow(color.Y, 1f + melanin * 1.25f), pow(color.Z, 1f + melanin * 1.1f));

        // 3. The blood: nose, cheeks, ears and lips.
        vec3 blood = new vec3(color.X * 0.98f, color.Y * 0.42f, color.Z * 0.42f);
        vec3 lip = new vec3(color.X * 0.82f, color.Y * 0.36f, color.Z * 0.42f);
        color = mix(color, blood, info.X * Settings.Blush);
        color = mix(color, lip, info.W * 0.75f);

        // 4. The freckles: small spots where the sun hits the most. And large areas, so that it is not a flat color.
        float freckle = max(Dots(P * 62f), Dots(P * 95f + new vec3(7f, 3f, 5f))) * smoothstep(0.1f, 0.6f, area) * (1f - info.W);
        vec3 tanned = new vec3(color.X * 0.78f, color.Y * 0.58f, color.Z * 0.44f);
        color = mix(color, tanned, freckle * Settings.Freckles);
        color = color * (0.9f + 0.2f * Patches(P * 9f));

        // 5. Light enters and comes out a little further away. Red travels more: it uses the soft normal and goes into the shadow.
        float d = Settings.Scattering;
        vec3 nRed = normalize(mix(n, soft, 0.85f * d));
        vec3 nGreen = normalize(mix(n, soft, 0.45f * d));
        float red = Saturate((dot(nRed, light) + 0.28f * d) / (1f + 0.28f * d));
        float green = Saturate((dot(nGreen, light) + 0.12f * d) / (1f + 0.12f * d));
        vec3 nBlue = normalize(mix(n, soft, 0.25f * d));
        float blue = Saturate((dot(nBlue, light) + 0.06f * d) / (1f + 0.06f * d));
        float open = info.Y;
        vec3 shadow = new vec3(pow(open, 0.75f), pow(open, 1.05f), pow(open, 1.12f));
        vec3 direct = new vec3(red, green, blue) * shadow * 1.35f;

        // 6. Where the flesh is thin, the light from behind goes through it: ears and wings of the nose.
        float crosses = pow(Saturate(dot(-eye, light) * 0.5f + 0.6f), 2f) * Saturate(0.3f - dot(soft, light));
        vec3 through = new vec3(1f, 0.2f, 0.08f) * (crosses * info.Z * info.Z * 2.4f * d);

        // 7. The sky, the soft rim of the fuzz and the two highlights: a wide one of the skin and a narrow one of the oil.
        float rim = 1f - Saturate(dot(n, eye));
        vec3 sky = new vec3(0.19f, 0.19f, 0.24f) * ((0.65f + 0.35f * n.Y) * open);
        vec3 halfway = normalize(light + eye);
        float faces = Saturate(dot(n, halfway));
        float front = Saturate(dot(n, light) * 4f) * open;
        float wide = pow(faces, 14f) * 0.11f;
        float oil = pow(faces, 70f) * (0.14f + 0.2f * area + 0.4f * info.W) * Settings.Shine;
        float highlight = (wide + oil) * front * (1f + 3f * pow(rim, 4f));
        vec3 fuzz = new vec3(0.2f, 0.23f, 0.3f) * (pow(rim, 3f) * open * 0.35f * (0.3f + 0.7f * front));
        return color * (direct + sky + through) + fuzz + new vec3(1f, 0.95f, 0.88f) * highlight;
    }

    // The eye. n is also the point, on a sphere of radius 1.
    protected vec3 PaintEye(vec3 n, vec3 eye, vec3 light, float open, float who)
    {
        // 8. Light bends when it enters the cornea and reaches an iris that is further inside.
        vec3 axis = new vec3(0f, 0f, 1f);
        float depth = 0.8f;
        vec3 ray = refract(-eye, n, 0.75f);
        float down = min(dot(ray, axis), -0.12f);
        float stepIn = max(n.Z - depth, 0f) / -down;
        vec3 q = n + ray * stepIn;
        float r = length(new vec2(q.X, q.Y)) / 0.56f;
        float a = atan(q.Y, q.X);

        // 9. The iris: fibers that come out of the pupil, a light ring and a dark edge.
        float fibers = Patches(new vec3(cos(a) * 9f, sin(a) * 9f, r * 1.6f + who * 7f));
        float thin = Patches(new vec3(cos(a) * 26f, sin(a) * 26f, r * 2.4f));
        vec3 outer = mix(new vec3(0.1f, 0.24f, 0.3f), new vec3(0.1f, 0.05f, 0.025f), step(0.5f, who));
        outer = mix(outer, new vec3(0.1f, 0.2f, 0.11f), step(1.5f, who));
        outer = mix(outer, new vec3(0.17f, 0.23f, 0.29f), step(2.5f, who));
        vec3 inner = outer * 1.3f + new vec3(0.16f, 0.1f, 0.03f);
        float hole = mix(0.32f, 0.68f, Settings.Pupil);
        vec3 iris = mix(inner, outer, smoothstep(hole, hole + 0.3f, r));
        iris = iris * (0.55f + 0.6f * fibers + 0.5f * thin);
        iris = iris * (1f - 0.8f * smoothstep(0.76f, 1f, r));
        iris = iris * smoothstep(hole - 0.05f, hole + 0.05f, r);
        vec3 toward = new vec3(q.X, q.Y, 0f) / max(r * 0.56f, 0.001f);
        float crossed = Saturate(-dot(toward, light) * 0.9f + 0.5f);
        iris = iris * (0.7f + 1.5f * crossed * crossed);

        // 10. The white is not white: pink in the corners, with thin veins.
        float side = smoothstep(0.35f, 0.95f, length(new vec2(n.X, n.Y)));
        float vein = smoothstep(0.045f, 0f, abs(Patches(n * 7f) - 0.5f)) * side;
        vec3 white = mix(new vec3(0.74f, 0.71f, 0.68f), new vec3(0.66f, 0.42f, 0.38f), side * 0.6f);
        white = mix(white, new vec3(0.55f, 0.16f, 0.13f), vein * 0.35f);
        float edge = smoothstep(0.93f, 1.06f, r);
        vec3 color = mix(iris, white, edge * step(0f, n.Z));

        // 11. Water shine: very small and very strong, plus a window of sky.
        float direct = Saturate((dot(n, light) + 0.25f) / 1.25f);
        vec3 halfway = normalize(light + eye);
        float point = smoothstep(0.9955f, 0.9985f, dot(n, halfway));
        vec3 bounce = reflect(-eye, n);
        float window = smoothstep(0.35f, 0.9f, bounce.Y) * 0.09f;
        vec3 lights = new vec3(1.75f, 1.65f, 1.55f) * direct + new vec3(0.2f, 0.23f, 0.3f);
        float deep = smoothstep(0f, 0.8f, open);
        return color * lights * deep + new vec3(1f, 1f, 1f) * (point * 1.6f * step(0.15f, open) + window * deep);
    }

    [ShaderStage(Stage.Vertex)]
    public MeshPixel Vertex(MeshVertex vertex)
    {
        vec4 world = Data.World * new vec4(vertex.Position, 1f);
        MeshPixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = Three(world);
        pixel.Normal = Three(Data.World * new vec4(vertex.Normal, 0f));
        pixel.Uv = vertex.Uv;
        pixel.Color = vertex.Color;
        pixel.Sides = new vec2(vertex.Uv1.X, 1f - vertex.Uv1.Y);
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(MeshPixelIn pixel)
    {
        vec3 P = pixel.Point;
        vec3 n = normalize(pixel.Normal);
        vec3 eye = ToCamera(P);
        vec3 fine = ReadNormal(n, P, pixel.Uv);
        float turnAngle = Settings.Turn * 6.2832f;
        vec3 light = normalize(new vec3(sin(turnAngle), 0.45f, cos(turnAngle)));
        float isEye = step(3.5f, pixel.Sides.X);
        float who = pixel.Sides.X - isEye * 4f;

        vec3 skin = PaintSkin(P, n, fine, eye, light, pixel.Color, who, pixel.Sides.Y);
        vec3 ball = PaintEye(n, eye, light, pixel.Color.Y, who);
        vec3 result = mix(skin, ball, isEye);
        result = result * 1.35f / (result * 0.55f + new vec3(1f, 1f, 1f)); // what is very light is slowed down and does not burn out
        return new vec4(pow(result, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**How do dark and light skin come out of the same code?** With **melanin**, the natural color of skin. The more there is, the more light it eats. `pow` darkens each color with it. It is not the same as multiplying by a gray: dark skin still has red and shine.

**Why two highlights?** Skin has a wide and weak one everywhere. On the nose, the forehead and the lips there is oil, which gives another one, smaller and stronger.

**How does the iris look sunken?** The shader bends the line of sight with `refract`, as water does, and follows that ray to a plane that is further inside. If you move, the iris moves a little with respect to the edge of the eye.

![The iris from the front and from the side](../../assets/blender/skin-eye.jpg)

**Why is the white of the eye not white?** Because the eyelid casts a shadow on it and it has veins. If you make it pure white, the eye shines more than the face and looks scary.

**Why does an ear light up?** Channel B says that the flesh is thin there. When the light is behind, the shader adds a red that does not depend on the normal.

![The light behind the head](../../assets/blender/skin-ear.jpg)

### Look at it

1. Choose **Skin** and drag `skin.glb`.
2. Move **Turn** and stop with the light behind. Look at the ears.
3. With the light at the side, lower **Scattering** to `0` and raise it again. Which face is alive?
4. Move **Melanin** from `-1` to `1`.
5. Raise **Blush** and **Freckles**.
6. Get close to an eye and move **Pupil**.

![The skin changes, and the eyes have depth](../../assets/blender/en/see-skin.mp4)

## Common mistakes

| What you see | Why | How to fix it |
| --- | --- | --- |
| The face looks like wax | The light goes too far | Lower **Scale**, or **Scattering** in the shader |
| The edge of the shadow is a red band | Red goes over much more than green | Bring the two values of `w` closer |
| The blush has corners | There are few vertices and a lot of strength | Less **Strength** and more passes |
| The character looks scared | You can see white above the iris | Lower the eyelid, or raise the eye |
| The character looks sick | There is no blood in the lips or the ears | Paint them |
| An ear shows up on the forehead | The UVs are not in their quarter | `S`, `0.5`, and move |

## Challenges

1. Paint the blood of someone who has just been running. Which areas change?
2. Add **Cold**: the lips turn blue and the tip of the nose, red.
3. Make the pupil close by itself when the light is in front.
4. Create the eyes of a cat: the pupil is a vertical line. What do you change in the distance `r`?
5. Make a creature with green blood. Which two lines do you touch?

## Files

- [skin-start.blend](/assets/blender/files/skin-start.blend): the head without eyes, with the color in black.
- [skin-four.blend](/assets/blender/files/skin-four.blend): four heads, with one outside its quarter.
- [skin.blend](/assets/blender/files/skin.blend): the four, with all the data.
- [skin.glb](/assets/blender/files/skin.glb): for the viewer.

## Explain it yourself

You have to make a marble statue and a person with the same head. Light enters both materials. What would you change in the shader, and why?
