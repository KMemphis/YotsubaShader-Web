---
title: Light, camera and render
summary: Light a scene with the sun of a window, the sky, a lantern and a light from behind, choose the camera, make your first final image and take the same lights to a shader.
order: 15
part: Fundamentals
---

**The problem:** you have a chest with a good model and good textures. You put it in a room and it still looks like a test object. It does not need more detail. It needs light.

Light decides what you see first, what time it is and what the person looking feels. In this chapter you turn on four lights, one by one, and place a camera. At the end you write those same lights in a shader.

![The final render](../../assets/blender/portrait-render.jpg)

Start with [portrait-start.blend](/assets/blender/files/portrait-start.blend). It has the chest, the lantern from chapter 3, a floor and two walls. The one on the left has a window. It has no lights.

## Before you turn anything on

Ask yourself where the light comes from in that room. If every light has a reason, people believe the image.

| Light | Where it comes from | What it is for |
| --- | --- | --- |
| Sun | Comes in through the window | It is the main one. It draws the shape |
| Sky | Arrives from everywhere | Lets you see something in the shadows |
| Lantern | Is on the table or on the floor | Gives warmth and leads the eye |
| From behind | Another window you cannot see | Separates the chest from the wall |

**Why not a single, very strong light?** Because with a single light, whatever it does not reach stays black. And with the same light on every side, the object looks flat. You need one that leads and others that are weaker.

![Each light on its own: sun, sky, lantern and behind](../../assets/blender/portrait-lights.jpg)

## The sun

1. Press `Z` and `8`, **Rendered**. Now the view shows the real lights. Almost everything is black.
2. Add `light sun`. In the object tab, type the position `-3`, `-2`, `2.4` and the rotation `52`, `0`, `-60`.
3. Open the light tab. Set **Strength** to `8`.
4. Check **Temperature** and type `4500`. It is an afternoon sun.
5. Set **Angle** to `12` and look at the shadow of the window. Then set it to `1`.

![The sun comes in through the window](../../assets/blender/clips/c15-sun.mp4)

**What does Angle change?** The size of the sun as seen from the ground. A small light makes shadows with a clean edge. A large light makes blurry shadows. It happens with every light, and it is what changes an image the most after the strength.

**What is Temperature?** The color of the light, measured in kelvin. The lower it is, the more orange.

| Kelvin | Light |
| --- | --- |
| 1900 | A candle |
| 2200 | A lantern |
| 4500 | Afternoon sun |
| 6500 | Midday, white |
| 10000 | Blue sky, in the shade |

The sun has no place, only a direction. It does not matter where you put it: what counts is the rotation.

## The sky

1. Open the world tab, the one with the red circle.
2. In **Color**, type `596F95` in **Hex**. It is a dull blue.
3. Lower **Strength** to `0.3`.

![The color of the sky in the shadows](../../assets/blender/clips/c15-world.mp4)

**Why blue?** Because in a room, whatever does not get sun gets sky. Orange sun and blue shadow are opposite colors, and each one makes the other stand out more.

## The lantern

1. Add `light point` at `-0.52`, `-0.12`, `0.16`. It is right inside the glass.
2. Set **Temperature** to `2200`, **Power** to `6` and **Radius** to `0.03`.
3. You cannot see anything. The glass is a closed object and it blocks the light.
4. Click the glass. In the object tab, open **Visibility**. In **Ray Visibility**, uncheck **Shadow**.

![The lantern turns on](../../assets/blender/clips/c15-lantern.mp4)

**Why does the sun have 8 and the lantern 6, if the sun is much stronger?** Because they do not measure the same thing. The lantern spreads its strength in watts, and loses most of it as it moves away. The sun gives the same light at every point, because it is very far away.

## The light from behind

1. Add `light area` at `0.9`, `0.8`, `1.2`, with rotation `50`, `0`, `132`.
2. Set **Power** to `15` and **Size** to `0.5`.

![The edge of the chest](../../assets/blender/clips/c15-rim.mp4)

Look at the right side of the chest and the rim of the lid. Before, they got lost in the wall. Now you can see where the chest ends and where the background starts.

There is one more light, **Spot**. It is like a flashlight: a cone with an edge. Use it for a theater or for a lighthouse.

## The camera

1. Add `camera` at `0.95`, `-2.1`, `0.75`, with rotation `77`, `0`, `27`.
2. Press `0` on the number pad to look through it. If you do not have one, search for `view camera` with `F3`.
3. In the camera tab, set **Focal Length** to `24`. Then to `70`.
4. Check **Depth of Field** and open it. Click the eyedropper of **Focus on Object** and then the chest.
5. Set **F-Stop** to `2`.

![The camera, the lens and the focus](../../assets/blender/clips/c15-camera.mp4)

**What does Focal Length do?** The higher it is, the smaller the piece of the scene that fits. That is why, to see the chest at the same size, with 18 you get very close and with 135 you move away.

![The same scene with 18, 50 and 135 millimeters](../../assets/blender/portrait-lens.jpg)

| Lens | How it looks | When |
| --- | --- | --- |
| 18 to 28 | What is near looks huge | Rooms, large places |
| 35 to 50 | Natural | Almost everything |
| 70 to 135 | Calm, without distortion | Objects and faces |

**What does F-Stop do?** A low number keeps a narrow strip in focus. The rest comes out blurry. It helps people look at the chest and not at the wall. With an object of sixty centimeters, do not go below 2: with more blur it looks like a miniature.

To move the camera without typing numbers, press the padlock that appears on the right of the view. Now, when you turn the view, you move the camera.

**Where do I put the chest in the image?** Not in the exact center. Divide the image into three parts. Put what matters near one of the lines. Here the chest is on the right, and the lantern, on the left, balances it.

## The final image

Blender has two ways of drawing:

| | EEVEE | Cycles |
| --- | --- | --- |
| How it works | Like a game: it uses shortcuts | It follows rays of light that bounce |
| Time for this image | Two seconds | Two minutes |
| Light that bounces off the walls | Approximate | Real |

1. In the render tab, change **Render Engine** to **Cycles**. The view fills with dots and slowly gets clean.
2. In **Render**, set **Max Samples** to `128`. **Denoise** is already checked: it removes the dots that are left.
3. In the output tab you can see the size: `1920` by `1080`.
4. Press `F12` and wait. The image opens by itself.
5. Save it with **Image**, **Save As**.

![The render with Cycles](../../assets/blender/clips/c15-render.mp4)

Look at the wall. With Cycles it is warmer, because the light from the wooden floor bounces onto it.

**And why do I want an image, if I am making a game?** For three things. You see your model the way the player would see it and you find mistakes. You show your work. And it gives you a goal: the shader has to get close to that image.

## With shaders: the same four lights

**What do I want to see?** The chest in the viewer, with the shadow of the window on it, without any window existing.

- **What is a light for a shader?** A direction, a color and a strength. The result of each one is added.
- **How are the sun and the lantern different?** The sun has a fixed direction. The direction of the lantern changes at each point, and its strength drops with the distance.
- **How can there be a shadow without a window?** From each point you go toward the sun until you reach the wall. You look at the place where you hit. If it is glass, light comes in. If it is a bar, it does not.
- **And the sky?** It has no direction. It lights everything, except the gaps. That is what the image you baked is for.

Use `chest.glb`, from chapter 14. Create `Portrait.cs`:

```csharp title="Portrait.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct PortraitSettings
{
    public float Hour;      // ui: 0..1 default 0.6
    public float Window;    // ui: 0..2 default 1
    public float Softness;  // ui: 0..1 default 0.15
    public float Sky;       // ui: 0..2 default 1
    public float Lantern;   // ui: 0..2 default 1
    public float Outline;   // ui: 0..2 default 1
    public float Relief;    // ui: 0..1 default 1
}

public class Portrait : Scene
{
    [uniform, layout(0, 1)]
    protected PortraitSettings Settings;

    [layout(0, 2)]
    protected sampler2D ColorMap;

    [layout(0, 3)]
    protected sampler2D NormalMap;

    [layout(0, 4)]
    protected sampler2D MapAO;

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

    // What one light gives to this point: the matte part and the reflection.
    protected static vec3 Illuminate(vec3 n, vec3 camera, vec3 toLight, vec3 paint, float brass)
    {
        float matte = max(dot(n, toLight), 0f);
        vec3 middle = normalize(toLight + camera);
        float reflection = pow(max(dot(n, middle), 0f), mix(18f, 45f, brass)) * mix(0.1f, 0.9f, brass);
        vec3 tone = mix(new vec3(1f, 1f, 1f), paint * 1.4f, brass);
        return paint * matte + tone * (reflection * step(0.001f, matte));
    }

    // 1 where the sun comes in through the window and 0 where there is wall or a bar.
    protected float ThroughWindow(vec3 point, vec3 toSun)
    {
        float path = (-5f - point.X) / toSun.X;
        vec3 hit = point + toSun * path;
        vec2 pane = new vec2(hit.Z - 3f, hit.Y - 4.03f) / new vec2(1f, 1.08f);
        float edge = 0.02f + Settings.Softness * 0.45f;
        vec2 bars = abs(fract(pane + new vec2(0.5f, 0.5f)) - new vec2(0.5f, 0.5f));
        float free = smoothstep(0.07f - edge * 0.5f, 0.07f + edge, min(bars.X, bars.Y));
        float inside = 1f - smoothstep(2f - edge, 2f + edge, max(abs(pane.X), abs(pane.Y)));
        return free * inside;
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
        // 1. The chest, with its three images.
        vec3 paint = Three(texture(ColorMap, pixel.Uv));
        paint = paint * paint;
        vec3 n = ReadNormal(normalize(pixel.Normal), pixel.Point, pixel.Uv);
        float open = texture(MapAO, pixel.Uv).X;
        float brass = smoothstep(0.1f, 0.2f, paint.Y);
        vec3 camera = ToCamera(pixel.Point);

        // 2. The sun: one direction, the same for every point. With Hour it rises and loses the orange.
        vec3 toSun = normalize(new vec3(-0.682f, mix(0.4f, 0.75f, Settings.Hour), 0.394f));
        vec3 sunTint = mix(new vec3(1f, 0.42f, 0.14f), new vec3(1f, 0.86f, 0.66f), Settings.Hour);
        float enters = ThroughWindow(pixel.Point, toSun);
        vec3 fromSun = Illuminate(n, camera, toSun, paint, brass) * sunTint * (enters * Settings.Window * 2.6f);

        // 3. The sky: it arrives from everywhere, except in the gaps.
        float upward = n.Y * 0.35f + 0.65f;
        vec3 fromSky = paint * new vec3(0.3f, 0.45f, 0.85f) * (upward * open * Settings.Sky * 0.5f);

        // 4. The lantern: it comes out of one point and gets weaker with the distance.
        vec3 away = new vec3(-1.5f, -0.1f, 1.3f) - pixel.Point;
        float distance = length(away);
        float flame = 1f + 0.06f * sin(Data.Time * 9f) + 0.05f * sin(Data.Time * 23f);
        float strength = Settings.Lantern * flame * 1.5f / (distance * distance + 0.1f);
        vec3 fromLantern = Illuminate(n, camera, away / distance, paint, brass) * new vec3(1f, 0.45f, 0.13f) * strength;

        // 5. The light from behind: it draws the top edge.
        vec3 toBack = normalize(new vec3(3f, 3.37f, -2.67f) - pixel.Point);
        vec3 fromBack = Illuminate(n, camera, toBack, paint, brass) * (Settings.Outline * 0.6f);

        // 6. The lights are added. Then whatever goes over 1 is lowered, without cutting it.
        vec3 sum = (fromSun + fromLantern + fromBack) * mix(0.5f, 1f, open) + fromSky;
        vec3 color = sum / (sum + new vec3(0.75f, 0.75f, 0.75f)) * 1.5f;
        return new vec4(pow(color, new vec3(0.5f, 0.5f, 0.5f)), 1f);
    }
}
```

Read it in parts:

| Part | What it does |
| --- | --- |
| `Illuminate` | The usual math: what faces the light shines more, and brass reflects with its own color |
| `ThroughWindow` | `path` is how far you have to go to reach the wall. `hit` is the point where you arrive |
| 2 | With `Hour`, the sun rises and changes from orange to almost white |
| 3 | What faces up gets a little more sky |
| 4 | It divides by the distance squared: twice as far, four times less light |
| 5 | It comes from behind, so it only touches the lid and the sides |
| 6 | `sum / (sum + 0.75)` never cuts: strong highlights get close to white without flattening |

**Where do `-5`, `3` and `4.03` come from?** They are the place of the window, with the same math as in chapter 14. It is 1.5 meters to the left, and `1.5 × 3.33` is 5. Blender puts the height in Z and the viewer in Y. That is why the `-0.9` of Blender in Y becomes `3` in Z, with the sign changed.

**And the lantern?** I put it a little further forward than in Blender. In its real place it barely touches the front of the chest, and in the viewer there is no floor or wall to show it. You can lie a little if the image gets better.

### Look at it

1. Choose **Portrait** and drag `chest.glb`.
2. Set `Window`, `Sky`, `Lantern` and `Outline` to 0. Everything goes black.
3. Raise them one by one, in that order. Look at what each one adds.
4. Move `Hour`. The shadow of the window travels across the chest.
5. Raise `Softness`. It is the **Angle** of Blender.
6. Lower `Hour` to 0 and leave only the lantern and a little sky. Now it is night.

![The four lights in the Shader Viewer](../../assets/blender/en/see-portrait.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| I move the sun and nothing changes | Only its rotation counts | Change **Rotation** |
| The light inside does not come out | The glass blocks it | Uncheck **Shadow** in **Ray Visibility** |
| Everything looks flat | The lights have the same strength | Lower all of them except one |
| Everything is blurry | The focus is at 10 meters | Choose the object in **Focus on Object** |
| The render is empty | There is no camera, or it looks elsewhere | `0` on the number pad to check it |
| Colored dots are left | Few samples | Raise **Max Samples** |

## Challenges

1. Make the same scene at night: a blue moon in the window and a stronger lantern.
2. Look for another framing, from very low. See how the chest looks bigger.
3. In the shader, change the window for a round one. Use `length(pane)` instead of the bars.
4. Make `Hour` change by itself with time.

## Files

- [portrait-start.blend](/assets/blender/files/portrait-start.blend): the room without lights.
- [portrait.blend](/assets/blender/files/portrait.blend): the four lights and the camera.
- [chest.glb](/assets/blender/files/chest.glb): the chest for the viewer.

## Explain it yourself

A friend wants a jewel to be scary. They light it from the front, with a huge white light. You can see the jewel perfectly, but it is not scary. Explain which three things you would change in that light and what each change would do.
