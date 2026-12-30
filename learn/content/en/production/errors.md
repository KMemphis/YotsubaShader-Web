---
title: Visual errors
summary: Find the pass that fails, understand why it fails and fix it. Nine errors that you will cause yourself.
order: 25
routes: true
---

> [!SCENE] intro

**The problem:** the image comes out wrong, and nobody tells you. The project compiles, the game opens and the console is empty. But there is a stain where the crystal was.

A shader does not stop when a calculation goes wrong. It stores the result, and the next pass reads it as if it were good.

In this chapter you break the attack nine times, on purpose. Each time you do the same:

1. You look for the pass where the error is born.
2. You look at the numbers in its image.
3. You find the line and fix it.

> [!SCENE] search

## First, in which pass?

**What do I need?** To know which line is wrong. **And for that?** To know which pass it is in. **And for that?** To see the image of each pass, not only the last one.

The passes go in a row. Each one reads the image of the previous one, so an error goes from one to the next:

| Pass | Its image |
| --- | --- |
| 0 `TestScene` | Good |
| 1 `AttackMark` | Good |
| 2 `AttackLight` | Bad |
| 3 `ShockWave` | Bad |
| 11 `AttackImage` | Bad |

You see the error in pass 11, but that pass is not to blame. **The guilty one is the first that comes out wrong.** The others only repeat what they read.

With twelve passes you can look at all of them. If one day you have forty, start with the one in the middle. If it is bad, the error was born before. If it is good, it was born after. Each look removes half: 40, 20, 10, 5, 3, 2, 1. Six looks are enough.

> [!SCENE] inspect

## A pass that shows the others

**How do I see the image of a pass?** With another pass. It reads that image and draws it on the window.

But copying it is not enough. The screen only shows numbers from 0 to 1, and your images store more things. That is why it has three modes:

| Mode | What it shows | What it is for |
| --- | --- | --- |
| 0, light | The color, with the curve `x / (x + 1)` | To see the image, also what goes above 1 |
| 1, distance | The alpha: black is near, white is 20 meters | To know whether the distance is still there |
| 2, warnings | One color for each kind of number | To find the broken numbers |

In the warnings mode, each color answers a question:

| Color | What it means | Is it an error? |
| --- | --- | --- |
| Gray | Between 0 and 1 | No |
| Orange | More than 1 | No. It is strong light, and the glow needs it |
| Blue | Less than 0 | Yes. Negative light does not exist |
| Pink | It is not a number, or it is infinite | Yes |

This is the shader. First, the warnings:

```csharp title="AttackShaders/Inspect.cs" part=true
    // A broken number is neither greater nor smaller than anything: both comparisons fail. Infinity fails one.
    private static bool IsNumber(float x)
    {
        return x > -60000f && x < 60000f;
    }

    // Pink: it is not a number. Blue: it is negative. Orange: it goes above 1. Gray: all good.
    private static vec3 Warnings(vec3 light)
    {
        vec3 color = new vec3(0.1f + 0.4f * clamp(Color.Shine(light), 0f, 1f));
        if (max(light.X, max(light.Y, light.Z)) > 1f) { color = new vec3(1f, 0.6f, 0.15f); }
        if (min(light.X, min(light.Y, light.Z)) < 0f) { color = new vec3(0.2f, 0.45f, 1f); }

        bool fine = IsNumber(light.X) && IsNumber(light.Y) && IsNumber(light.Z);
        if (!fine) { color = new vec3(1f, 0f, 0.7f); }
        return color;
    }
```

**Why does `IsNumber` make two comparisons?** A broken number cannot be compared. If you ask whether it is greater, the answer is no. If you ask whether it is smaller, it is also no. A good number says yes to both questions of `IsNumber`.

The fragment chooses the mode:

```csharp title="AttackShaders/Inspect.cs" part=true
    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec4 stored = textureLod(Image, pixel.Uv, 0f);
        vec3 light = Three(stored);

        // Light: the curve fits what goes above 1 into the screen. Distance: black is near and white is 20 meters.
        vec3 color = Color.ToScreen(Color.SimpleCurve(light));
        if (Settings.Mode > 0.5f) { color = new vec3(clamp(stored.W / 20f, 0f, 1f)); }
        if (Settings.Mode > 1.5f) { color = Warnings(light); }
        return new vec4(color, 1f);
    }
}
```

> [!SCENE] project

## Download the project and look

It is the project of the previous chapter with `Inspect` at the end of the list:

:::godot
```buttons
{{glsl: [GDScript](/assets/production/game/en/errors-godotgd-glsl.zip)}}
{{hlsl: [GDScript](/assets/production/game/en/errors-godotgd-hlsl.zip)}}
{{msl: [GDScript](/assets/production/game/en/errors-godotgd-msl.zip)}}
{{wgsl: [GDScript](/assets/production/game/en/errors-godotgd-wgsl.zip)}}
{{spirv: [GDScript](/assets/production/game/en/errors-godotgd-spirv.zip)}}
{{glsl: [C#](/assets/production/game/en/errors-godot-glsl.zip)}}
{{hlsl: [C#](/assets/production/game/en/errors-godot-hlsl.zip)}}
{{msl: [C#](/assets/production/game/en/errors-godot-msl.zip)}}
{{wgsl: [C#](/assets/production/game/en/errors-godot-wgsl.zip)}}
{{spirv: [C#](/assets/production/game/en/errors-godot-spirv.zip)}}
```
:::

:::monogame kni fna unity raylib silknet
```buttons
{{glsl: [Download the project for {{engine}}](/assets/production/game/en/errors-{{route}}-glsl.zip)}}
{{hlsl: [Download the project for {{engine}}](/assets/production/game/en/errors-{{route}}-hlsl.zip)}}
{{msl: [Download the project for {{engine}}](/assets/production/game/en/errors-{{route}}-msl.zip)}}
{{wgsl: [Download the project for {{engine}}](/assets/production/game/en/errors-{{route}}-wgsl.zip)}}
{{spirv: [Download the project for {{engine}}](/assets/production/game/en/errors-{{route}}-spirv.zip)}}
```
:::

Compile the shaders with this command. **Repeat it after each change in a shader:**

:::silknet
```bash
yotsuba add AttackShaders/AttackShaders.csproj --target wgsl
```

```bash
dotnet run --project Game -c Release
```

You can also run `yotsuba add` and open `Game.sln` with your editor.
:::

:::raylib
```bash
yotsuba add AttackShaders/AttackShaders.csproj --target glsl:330
```

```bash
dotnet run --project Game -c Release
```

You can also run `yotsuba add` and open `Game.sln` with your editor.
:::

:::xna
```bash
yotsuba add AttackShaders/AttackShaders.csproj --target spirv --target {{plugin}}
```

```bash
dotnet run --project Game -c Release
```

You can also run `yotsuba add` and open `Game.sln` with your editor.
:::

:::godot
```bash
yotsuba compile AttackShaders/AttackShaders.csproj --target godot --output ../GodotGame/yotsuba_shaders
```

Then open `GodotGame` with Godot and press **Play** (`F5`).
:::

:::unity
```bash
yotsuba compile AttackShaders/AttackShaders.csproj --target unity --output ../UnityGame/Assets/Resources
```

Copy the files of `UnityGame/Assets` into your project again and press **Play**.
:::

> [!SCENE] keys

There are two new keys:

| Key | What it does |
| --- | --- |
| `V` | Shows the image of the next pass. After the last one, it goes back to the game |
| `B` | Changes the mode: light, distance and warnings |

:::unity
The number and the name of the pass appear at the top left. Press `Space`, wait until the circle is drawn and press `P` to stop the time. Now press `V` several times:
:::

:::silknet raylib xna godot
The number and the name of the pass appear in the title of the window. Press `Space`, wait until the circle is drawn and press `P` to stop the time. Now press `V` several times:
:::

![The game, and pass 2 in the three modes: light, distance and warnings](../../assets/production/en/inspect.jpg)

Look at these images carefully. **This is how they are when everything is fine**, and you need to know them to notice a change.

In the list of passes, `Inspect` takes the last place. It does not know which pass it will read, so it writes `Chosen`, and `SourceOf` changes it for the pass that you chose with `V`:

:::godot
```gdscript tab="GDScript" title="GodotGame/attack.gd"
	# 12: the image of another pass, to look for a mistake.
	{shader = "Inspect", reads = {Image = CHOSEN}, settings = {Mode = null}},

```

```csharp tab="C#" title="GodotGame/Attack.cs" plain=true part=true
        // 12: the image of another pass, to look for a mistake.
        new("Inspect")
        {
            Reads = new[] { ("Image", Chosen) },
            Values = new[] { new Value("Mode") },
        },
```
:::

:::silknet raylib xna
```csharp title="Attack.cs" plain=true part=true
        // 12: the image of another pass, to look for a mistake.
        new("Inspect")
        {
            Reads = new[] { ("Image", Chosen) },
            Values = new[] { new Value("Mode") },
        },
```
:::

:::unity
```csharp title="Assets/Attack.cs" plain=true part=true
        // 12: the image of another pass, to look for a mistake.
        new("Inspect")
        {
            Reads = new[] { ("Image", Chosen) },
            Values = new[] { new Value("Mode") },
        },
```
:::

:::silknet raylib monogame kni godot unity
> [!SCENE] nan
:::

:::fna
> [!SCENE] nan_fna
:::

## Error 1: a number that is not a number

:::silknet raylib monogame kni godot unity
You want the light of the attack to be softer on the stone. A square root raises the low values: the root of 0.25 is 0.5. It seems a good idea. In `AttackLight`, change the line of `facing` for this one:

```csharp title="AttackShaders/AttackLight.cs" part=true
float facing = sqrt(dot(n, toward / sqrt(d2)));
```
:::

:::fna
You want the light of the attack to be more visible on the edges of the stone. A division raises the low values: 0.1 divided by 0.5 is 0.2, and 0.1 divided by 0.1 is 1. It seems a good idea. In `AttackLight`, change the line of `facing` for this one:

```csharp title="AttackShaders/AttackLight.cs" part=true
float facing = 0.1f / max(dot(n, toward / sqrt(d2)), 0f);
```
:::

Compile, open the game and launch the attack:

:::silknet raylib monogame kni godot unity
![On the left, the crystal is a black stain with a white edge. On the right, pass 2 in the warnings mode: the crystal is pink](../../assets/production/en/error-root.jpg)
:::

:::fna
![On the left, the crystal is a white stain with a white edge. On the right, pass 2 in the warnings mode: the crystal is pink](../../assets/production/en/error-division.jpg)
:::

The crystal has disappeared. Look for the pass: 1 is good and 2 has a pink area. The error is born in 2, `AttackLight`, which is the one you changed.

:::silknet raylib monogame kni godot unity
**Why there?** `dot` is negative when the surface looks the other way. And the root of a negative number does not exist: no number times itself gives a negative result. The card stores a special value, **NaN**, which means "not a number".
:::

:::fna
**Why there?** `dot` is negative when the surface looks the other way. `max` turns it into 0, and then you divide by 0. That result does not exist. The card stores a special value, **infinity**.
:::

There are two special values. These calculations give an infinity or a **NaN**, which means "not a number":

| Calculation | Input | Output |
| --- | --- | --- |
| `sqrt(x)` | -1 | NaN |
| `x / y` | 0 and 0 | NaN |
| `x / y` | 1 and 0 | Infinity |
| `pow(x, 0.5f)` | -2 | NaN |
| `log2(x)` | 0 | Minus infinity |
| `normalize(v)` | (0, 0, 0) | NaN |

:::fna
In FNA, the rows of `sqrt`, `pow` and `log2` are different: the format of its shaders removes the sign before the calculation, and `sqrt(-1)` gives 1. There is no stain, but the result is not the one you wanted either. That is worse, because you do not see it.
:::

> [!SCENE] spread

These values do not stay still. Any calculation with a NaN gives another NaN: `NaN + 1` is NaN, and `NaN * 0` too. An infinity plus 1 is still infinity. That is why they go to all the following passes.

:::silknet raylib monogame kni godot unity
**And the white edge?** Look at pass 4, the first one of the glow. The crystal is no longer pink: it is orange. `ReduceLight` uses `min(light, 60)`, and many cards answer 60 when the other value is a NaN. A whole crystal with light 60 shines very strongly, and the glow spreads it around. On another card the stain can be different. The error is the same.
:::

:::fna
**And the white edge?** Look at pass 4, the first one of the glow. The crystal is no longer pink: it is orange. `ReduceLight` uses `min(light, 60)`, and 60 is less than infinity. A whole crystal with light 60 shines very strongly, and the glow spreads it around.
:::

**The fix:** before a dangerous calculation, remove the values that it does not accept.

:::silknet raylib monogame kni godot unity
```csharp title="AttackShaders/AttackLight.cs" part=true
float facing = sqrt(max(dot(n, toward / sqrt(d2)), 0f));
```
:::

:::fna
```csharp title="AttackShaders/AttackLight.cs" part=true
float facing = 0.1f / max(dot(n, toward / sqrt(d2)), 0.05f);
```
:::

The rule works for the whole table: `max(x, 0f)` before a root or `pow`, and `max(y, 0.0001f)` before a division. When you have seen it work, leave the line as it was.

:::silknet raylib monogame kni godot unity
> [!SCENE] negative
:::

:::fna
> [!SCENE] negative_fna
:::

## Error 2: negative light

During the charge, the scene gets darker. One way to darken is to subtract. In `AttackLight`, change the line of `dimmed`:

```csharp title="AttackShaders/AttackLight.cs" part=true
vec3 dimmed = color - Plan.Darkness(t) * (1f - bright) * 0.2f;
```

:::silknet raylib monogame kni godot unity
![On the left, the scene has hard blacks and reds that are too strong. On the right, the warnings: almost all the stone is blue](../../assets/production/en/error-subtract.jpg)

The darks are black without detail, and the sky is too red. In the warnings mode, pass 2 is full of blue.
:::

:::fna
![On the left, the scene has white and black areas and reds that are too strong. On the right, the warnings: almost all the stone is blue](../../assets/production/en/error-subtract-fna.jpg)

The darks are black or white, without detail, and the sky is too red. In the warnings mode, pass 2 is full of blue. The white appears in the color table: it uses `log2`, which loses the sign in FNA, and a very negative light passes for a very strong one.
:::

**Why?** Subtract 0.2 from several colors:

| Color of the scene | Subtract 0.2 | Multiply by 0.3 |
| --- | --- | --- |
| (0.60, 0.40, 0.30) | (0.40, 0.20, 0.10) | (0.18, 0.12, 0.09) |
| (0.30, 0.12, 0.08) | (0.10, -0.08, -0.12) | (0.09, 0.036, 0.024) |
| (0.05, 0.04, 0.05) | (-0.15, -0.16, -0.15) | (0.015, 0.012, 0.015) |

The second row explains the red: the green and the blue are lost, and only the red remains. The third explains the black: all three are lost.

**The fix:** light is removed by **multiplying** by a number between 0 and 1. This way no color goes below 0, and the three channels keep their proportion. That is what the original line did. Put it back.

> [!SCENE] gamma

## Error 3: too pale or too dark

The screen does not expect an amount of light. It expects the number that `ToScreen` gives. That conversion is done **once**, at the end. Try the two ways to get it wrong in `AttackImage`. First, twice:

```csharp title="AttackShaders/AttackImage.cs" part=true
vec3 color = Color.ToScreen(Color.ToScreen(LookUp(light, change)));
```

And then, none:

```csharp title="AttackShaders/AttackImage.cs" part=true
vec3 color = LookUp(light, change);
```

![On the left, the image with two conversions is pale. In the middle, the correct one. On the right, without conversion, it is very dark](../../assets/production/en/error-curve.jpg)

Compare the numbers. The middle gray of the scene is 0.18:

| Light | No conversion | Once | Twice |
| --- | --- | --- | --- |
| 0.02 | 0.02 | 0.17 | 0.45 |
| 0.18 | 0.18 | 0.46 | 0.70 |
| 0.50 | 0.50 | 0.73 | 0.87 |
| 1.00 | 1.00 | 1.00 | 1.00 |

White never changes. The darks change a lot. **That is the sign:** if white is right and the darks are gray or sunken, count the conversions.

:::silknet
Your code can have only one and the image can still come out pale. The card does the second one: if the format of the window has `Srgb` in its name, it converts each pixel when it stores it. That is why `Screen` uses a format without it.
:::

:::raylib
Your code can have only one and the image can still come out pale. The card does the second one if somebody turns on `GL_FRAMEBUFFER_SRGB`. raylib leaves it off, and this project counts on that.
:::

:::xna
Your code can have only one and the image can still come out pale. The card does the second one: a format with `Srgb` in its name converts each pixel when it stores it. This project uses the normal format, `Color`, on the window.
:::

:::godot
Your code can have only one and the image can still come out pale. Godot does the second one if you turn on **Rendering > Viewport > HDR 2D** in the project settings: it converts the whole window at the end. This project leaves it off.
:::

:::unity
Your code can have only one and the image can still come out pale. Unity does the second one when the project uses the `Linear` color space, which is the usual one in new projects. That is why the shader receives `Data.Linear`: if it is 1, it first undoes the conversion that Unity is going to repeat.
:::

> [!SCENE] flip

## Error 4: an image upside down

In chapter 23 you gave each pass the direction of the height. Change the sign of the images in the painter:

:::silknet
```csharp title="Painter.cs" plain=true part=true
Write(ready.Data, [ready.Width, ready.Height, attack.Seconds, window ? 0f : -1f, window ? -1f : 0f]);
```
:::

:::raylib
```csharp title="Painter.cs" plain=true part=true
Gl.Write(data, 0, [w, h, attack.Seconds, window ? 0f : -1f, window ? 1f : 0f, 0f, 0f, 0f]);
```
:::

:::xna
```csharp title="Painter.cs" plain=true part=true
shader.Parameters["Data_Rows"]?.SetValue(window ? 0f : 1f);
```
:::

:::godot
```gdscript tab="GDScript" title="GodotGame/painter.gd"
own.set_shader_parameter("Data_Rows", 0.0 if in_window else -1.0)
```

```csharp tab="C#" title="GodotGame/Painter.cs" plain=true part=true
material.SetShaderParameter("Data_Rows", window ? 0f : -1f);
```
:::

:::unity
```csharp title="Assets/Painter.cs" plain=true part=true
material.SetFloat("Data_Rows", inWindow ? 0f : -direction);
```
:::

![On the left, the game with colors that do not exist and the scene upside down. Then, passes 1 and 2: one upside down and the other with the light somewhere else](../../assets/production/en/error-height.jpg)

There are two errors at once. With `V` you separate them:

| What you see | Why |
| --- | --- |
| Pass 0 comes out upside down | It fills the rows in the opposite order |
| Pass 2 has no circle, and the light falls somewhere else | It reads the distance of the opposite row, and calculates false points |
| The colors at the end are impossible | The color table is upside down too: green comes out where the darks were |

**The sign:** each pass turns over what it reads. With an even number of passes the image is upright again, and the error hides. Do not trust the end: look at pass 0.

Put the sign back in its place. There are only two numbers to check, `Rows` and `Window`, and they are written in a single place.

> [!SCENE] eight

## Error 5: the image does not store what you give it

Your images use 16 bits with decimals in each channel. The most common format uses 8 bits, and takes half the memory. Change it:

:::silknet
```csharp title="Painter.cs" plain=true part=true
private const TextureFormat WithLight = TextureFormat.Rgba8Unorm;
```
:::

:::raylib
```csharp title="Gl.cs" plain=true part=true
Rgba16f = 0x8058;    // 0x881A is 16 bits with decimals; 0x8058 is 8 bits
```
:::

:::xna
```csharp title="Painter.cs" plain=true part=true
images[i] = new RenderTarget2D(device, w, h, false, SurfaceFormat.Color, DepthFormat.None);
```
:::

:::godot
```gdscript tab="GDScript" title="GodotGame/painter.gd"
image.use_hdr_2d = false
```

```csharp tab="C#" title="GodotGame/Painter.cs" plain=true part=true
UseHdr2D = false,
```
:::

:::unity
```csharp title="Assets/Painter.cs" plain=true part=true
images[i] = new RenderTexture(w, h, 0, RenderTextureFormat.ARGB32, RenderTextureReadWrite.Linear)
```
:::

![On the left, the attack has lost the circle and the glow. On the right, pass 0 in the distance mode: everything is black](../../assets/production/en/error-eight.jpg)

The attack is almost gone: there is no circle and no glow. But pass 0, in the light mode, looks normal. Press `B`. In the distance mode everything is black. In the warnings mode there is nothing orange any more.

**Why?** Eight bits store only 256 numbers, spread from 0 to 1. Everything else is cut:

| What the pass writes | With 16 bits | With 8 bits |
| --- | --- | --- |
| Light 0.5 | 0.5 | 0.502 |
| Light 0.001 | 0.001 | 0 |
| Light of a vein, 24 | 24 | 1 |
| Distance 3.4 | 3.4 | 1 |
| Distance of the sky, 1000 | 1000 | 1 |

Everything is 1 meter from the camera, the sky too. `AttackLight` looks for the floor, does not find it and does not draw the circle. And with no light above 1, the glow has nothing to spread.

**The rule:** before you choose a format, ask what each channel stores. If it is light or a distance, it needs decimals. If it is a color between 0 and 1, 8 bits are enough. Put the 16-bit format back.

> [!SCENE] half

## Error 6: half a pixel

This one is small, and many games have it. In `CanvasWithDepth`, remove the addition in `ToCenter`:

```csharp title="AttackShaders/CanvasWithDepth.cs" part=true
return floor(uv * Data.Resolution) / Data.Resolution;
```

![The same tiles, ten times larger. On the left, a dark line one pixel wide. On the right, the same line, gray and two pixels wide](../../assets/production/en/error-half.jpg)

Nothing breaks. But the image is less sharp: a dark line of one pixel is now gray and takes two.

**Why?** A pixel is a square, and its color is at the center. Look at an image of four pixels with the values 10, 20, 80 and 40. You want to read the third one:

| Place | Calculation | Where it falls | What you read |
| --- | --- | --- | --- |
| With the addition | (2 + 0.5) / 4 = 0.625 | At the center of the third | 80 |
| Without the addition | 2 / 4 = 0.5 | Between the second and the third | 50, the mix of 20 and 80 |

With the color you lose sharpness. With the distance it is worse: the mix of a column at 6 meters and the sky at 1000 is 503, a point where there is nothing.

To find it, enlarge the image and look for a thin line. **The fix:** always `(number + 0.5) / howMany`. Put the addition back.

> [!SCENE] order

## Error 7: a pass reads the wrong image

Copying a line of the list and forgetting a number is very easy. Make `AttackLight` read image 0:

:::godot
```gdscript tab="GDScript" title="GodotGame/attack.gd"
{shader = "AttackLight", from = 0.0001, until = 7.8, reads = {Image = 0}, settings = {
```

```csharp tab="C#" title="GodotGame/Attack.cs" plain=true part=true
new("AttackLight")
{
    From = 0.0001f, Until = 7.8f,
    Reads = new[] { ("Image", 0) },
```
:::

:::silknet raylib xna
```csharp title="Attack.cs" plain=true part=true
new("AttackLight")
{
    From = 0.0001f, Until = 7.8f,
    Reads = new[] { ("Image", 0) },
```
:::

:::unity
```csharp title="Assets/Attack.cs" plain=true part=true
new("AttackLight")
{
    From = 0.0001f, Until = 7.8f,
    Reads = new[] { ("Image", 0) },
```
:::

![On the left, the game after the impact, without cracks. Then, pass 1 with the cracks and pass 2 without them](../../assets/production/en/error-order.jpg)

Launch the attack and stop the time after the impact. There are no cracks on the floor. With `V`, pass 1 has them and pass 2 does not.

**Why?** Pass 1 did its work, but nobody read its image. This is what happens with each possible number in pass 2:

| Reads | What happens |
| --- | --- |
| 1 | Good: it is the previous pass |
| 0 | It skips pass 1, and its work is lost |
| 2 | It reads itself while it is being filled. The card does not allow it, or garbage comes out |
| 3 | That pass has not been drawn yet. It reads its image from the previous frame |

**The sign:** a whole effect disappears, and its pass is good when you look at it. Then the error is in the one that reads it. Put the 1 back in its place.

:::silknet raylib
> [!SCENE] value_place
:::

:::xna unity godot
> [!SCENE] value_name
:::

## Error 8: a value that does not arrive

:::silknet raylib
In {{engine}}, the values travel in a block of numbers, one after another. The shader picks them **by their place**, not by their name. In the list, change the order of two values of `AttackLight`:

```csharp title="Attack.cs" plain=true part=true
new Value("Haze", 0.35f), new Value("Shine", 4f), new Value("Circle", 4f)
```
:::

:::xna unity
In {{engine}}, each value travels with its name. If the name does not exist in the shader, nobody complains: the value is lost. In the list, misspell a name of `AttackLight`:
:::

:::xna
```csharp title="Attack.cs" plain=true part=true
new Value("Shine", 4f), new Value("Haze", 0.35f), new Value("circle", 4f)
```
:::

:::unity
```csharp title="Assets/Attack.cs" plain=true part=true
new Value("Shine", 4f), new Value("Haze", 0.35f), new Value("circle", 4f)
```
:::

:::godot
In Godot, each value travels with its name. If the name does not exist in the shader, nobody complains: the value is lost. In the list, misspell a name of `AttackLight`:

```gdscript tab="GDScript" title="GodotGame/attack.gd"
Shine = 4.0, Haze = 0.35, circle = 4.0
```

```csharp tab="C#" title="GodotGame/Attack.cs" plain=true part=true
new Value("Shine", 4f), new Value("Haze", 0.35f), new Value("circle", 4f)
```
:::

:::silknet raylib
![On the left, a violet haze covers everything. On the right, the correct image](../../assets/production/en/error-value-place.jpg)

The shader expects the shine first and the haze second. Now the shine is 0.35 and the haze is 4: eleven times more than you wanted. That is why the air covers everything.

**The sign:** a pass has all its values, but it does something exaggerated or absurd. Compare the order of the list with the order of the fields in the struct `AttackLightSettings`. They must be the same.
:::

:::xna unity godot
![On the left, the floor has no circle. On the right, the correct image](../../assets/production/en/error-value-name.jpg)

The shader expects `Circle`, with a capital letter, and receives nothing. **A value that does not arrive is 0.** The drawing on the floor is multiplied by 0 and disappears. The light and the air are still there, because they use other values.

**The sign:** a part of an effect is missing, and changing its value in the list does nothing. Compare the name with the field of the struct `AttackLightSettings`, letter by letter.
:::

A quick test works in every case: write a huge value, like 100. If the image does not change, the value does not arrive. Leave the list as it was.

> [!SCENE] bands

## Error 9: bands in the sky

The last pass adds a little noise. In `GradedImage`, remove it:

```csharp title="AttackShaders/GradedImage.cs" part=true
protected vec3 AddGrain(vec3 color, vec2 uv, float amount)
{
    return color;
}
```

![A piece of sky with more contrast. On the left, without noise, there are bands. On the right, with noise, the change is continuous](../../assets/production/en/error-bands.jpg)

Bands appear in the sky: areas of a single color, with an edge between one and the next. They are easier to see in a dark room. The image above has more contrast so that you can tell them apart.

**Why?** The window stores 256 levels in each channel. A soft sky changes very little:

| Data | Calculation | Result |
| --- | --- | --- |
| The sky goes from 0.30 to 0.34 | 0.34 - 0.30 | 0.04 |
| How many levels are in between | 0.04 × 255 | 10 |
| How wide each band is, in 600 pixels | 600 / 10 | 60 pixels |

You cannot add levels to the screen. **What do I do then?** Mix two neighboring levels. If a point is 80.5, half of the pixels store 80 and the other half 81. The eye joins the nearby pixels and sees 80.5.

That is what the noise of one level does: before storing, it adds to each pixel a random number between -0.5 and 0.5 levels. Put it back. **It always goes in the last pass**, which is the one that writes in 8 bits.

> [!SCENE] tool

## When `Inspect` is not enough

`Inspect` shows images. It does not show which values a shader has received. For that there are programs that record a whole frame: each pass, its images and its values.

:::unity
Unity has its own. Open **Window > Analysis > Frame Debugger**, press **Play** and then **Enable**. On the left there is the list of draws: yours are inside `Attack`, the name of your `CommandBuffer`. Choose one and on the right you will see the shader, its textures and its values. A value that does not arrive appears as 0.
:::

:::silknet raylib godot fna
On Windows and Linux it is [RenderDoc](https://renderdoc.org), free and open source. Open your game from RenderDoc, press `F12` at the moment of the error and open the capture. On the left there is the list of draws. Choose one: **Texture Viewer** shows the image that it reads and the one that it fills, and **Pipeline State** shows the numbers of each block.
:::

:::monogame kni
The most used is [RenderDoc](https://renderdoc.org), free and open source. With OpenGL it needs a "core" context, version 3.2 or higher. If it warns you that it cannot record your game, create on Windows a copy of the project with the {{engine}} package for Direct3D 11. In the meantime, write the values of a pass to the console: `attack.Read(value)` gives you the numbers that you send.
:::

Use these tools after you find the pass, not before. When the pass is clear, you know which draw to open and which number to look at.

> [!SCENE] table

## From the symptom to the cause

Keep this table. Start with what you see:

| What you see | Probable cause | What you look at |
| --- | --- | --- |
| Black or white stains with a bright edge | NaN or infinity | Warnings mode: pink |
| Hard blacks and colors that are too strong | Negative light | Warnings mode: blue |
| Everything pale or everything sunken, with the white right | One conversion too many or too few | How many times it goes through `ToScreen` |
| Upside down, or the light somewhere else | The sign of the height | Pass 0 |
| No glow and no circle | An 8-bit image | Distance mode: black |
| Less sharpness, edges with a halo | Half a pixel | A thin line, enlarged |
| A whole effect is missing | A pass reads another image | The number in `Reads` |
| An effect that is exaggerated, or incomplete | A value that does not arrive, or arrives somewhere else | The names and the order |
| Bands in a soft color | Few levels | The noise of the last pass |

And when you do not know where to start, change **only one thing** and look again. If you change three at once and the image gets better, you do not know which one it was.

> [!SCENE] try

## Challenges

1. Ask another person to change one line of any shader. Find the pass without looking at the code, and write down how many looks you needed.
2. Add a fourth mode to `Inspect`: it paints green the pixels where the alpha is less than 0. In which list do you have to write its name?
3. In `AttackLight`, the function `InTheAir` divides by `side`, and a `max` prevents it from being 0. Remove that `max`. Where on the screen can an infinity appear? Why is it so hard to see?

## Explain it

Explain why the crystal of the first error has a white edge, and why the pass that draws it at the end is not to blame.
