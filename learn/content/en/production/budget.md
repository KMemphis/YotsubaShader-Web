---
title: Budget and quality levels
summary: Measure how long each pass takes, remove the work that nobody sees and let the game choose the quality.
order: 24
routes: true
---

> [!SCENE] intro

**The problem:** the attack runs well on your computer. But the player has another graphics card. If theirs is four times slower, your image of 15 milliseconds takes 60, and the game stutters.

Lowering everything "a little" fixes nothing, because you do not know what is slow. First you measure and then you decide.

In this chapter you do three things:

- You measure the milliseconds of each pass.
- You remove the work that is not visible.
- You create four quality levels, and the game goes down a level by itself.

> [!SCENE] budget

## How much time you have

**What do I need?** A smooth game. **And for that?** Each image has to be ready on time.

A normal screen asks for 60 images in one second. One second is 1000 milliseconds:

| Images per second | Calculation | Time for each one |
| --- | --- | --- |
| 30 | 1000 / 30 | 33.3 ms |
| 60 | 1000 / 60 | 16.7 ms |
| 120 | 1000 / 120 | 8.3 ms |

Those 16.7 ms are for **everything**: the characters, the world, the shadows, the menus and also your attack. Time is a budget, and you share it out before you spend it. This is one possible way:

| Part | Time |
| --- | --- |
| The world and the characters | 10 ms |
| The attack and the color | 4 ms |
| What you leave free | 2.7 ms |

The last row is important. There are moments with more enemies and more lights. If you spend the 16.7 in a quiet moment, you have nothing left for those.

> [!SCENE] why

## Why a stopwatch does not work

The first idea is to put a stopwatch around `Draw`. Try it, and you will see a very small number. It is false.

**Why?** The processor does not draw. It writes a list of commands and goes on with its own work. The graphics card carries them out **later**:

| Who | What it does | What your stopwatch measures |
| --- | --- | --- |
| The processor | Writes "draw this pass" | This |
| The graphics card | Calculates millions of pixels | Not this |

You have measured how long it takes to ask, not how long the work takes. There are two ways to really measure:

1. **Ask the card.** It writes down the time when a pass starts and when it ends.
2. **Repeat and wait.** You draw the same pass many times, wait for the card to finish, and divide.

:::silknet godot
{{engine}} allows the first one, which is the most direct.
:::
:::raylib xna unity
In {{engine}} you will use the second one. It works in any engine, because it only needs to draw and wait.
:::

> [!SCENE] project

## Download the project and measure

This is the project of chapter 23 with the changes of this chapter:

:::godot
```buttons
{{glsl: [GDScript](/assets/production/game/en/budget-godotgd-glsl.zip)}}
{{hlsl: [GDScript](/assets/production/game/en/budget-godotgd-hlsl.zip)}}
{{msl: [GDScript](/assets/production/game/en/budget-godotgd-msl.zip)}}
{{wgsl: [GDScript](/assets/production/game/en/budget-godotgd-wgsl.zip)}}
{{spirv: [GDScript](/assets/production/game/en/budget-godotgd-spirv.zip)}}
{{glsl: [C#](/assets/production/game/en/budget-godot-glsl.zip)}}
{{hlsl: [C#](/assets/production/game/en/budget-godot-hlsl.zip)}}
{{msl: [C#](/assets/production/game/en/budget-godot-msl.zip)}}
{{wgsl: [C#](/assets/production/game/en/budget-godot-wgsl.zip)}}
{{spirv: [C#](/assets/production/game/en/budget-godot-spirv.zip)}}
```
:::
:::monogame kni fna unity raylib silknet
```buttons
{{glsl: [Download the project for {{engine}}](/assets/production/game/en/budget-{{route}}-glsl.zip)}}
{{hlsl: [Download the project for {{engine}}](/assets/production/game/en/budget-{{route}}-hlsl.zip)}}
{{msl: [Download the project for {{engine}}](/assets/production/game/en/budget-{{route}}-msl.zip)}}
{{wgsl: [Download the project for {{engine}}](/assets/production/game/en/budget-{{route}}-wgsl.zip)}}
{{spirv: [Download the project for {{engine}}](/assets/production/game/en/budget-{{route}}-spirv.zip)}}
```
:::

You compile it and open it as before:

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

Then open the `GodotGame` folder with Godot and press **Play** (`F5`).

On a Mac, first choose the driver that can measure. Open **Project > Project Settings**, turn on **Advanced Settings**, and in **Rendering > Rendering Device** set `Driver.macos` to `vulkan`.
:::
:::unity
```bash
yotsuba compile AttackShaders/AttackShaders.csproj --target unity --output ../UnityGame/Assets/Resources
```

Copy the files of `UnityGame/Assets` into your project. There is a new one, `Quality.cs`. `MyGame` is still on the camera, and you do not have to touch anything else.
:::

> [!SCENE] keys

:::unity
It has five new keys. The name of the level is shown at the top left:
:::
:::silknet raylib xna godot
It has five new keys. The name of the level is shown in the title of the window:
:::

| Key | What it does |
| --- | --- |
| `M` | Measures the passes and writes their milliseconds in the console |
| `1` | High quality |
| `2` | Medium quality |
| `3` | Low quality |
| `4` | Minimum quality |

Press `I` to go to the impact, make the window big and press `M`.

:::silknet
> [!SCENE] m_silk

## Ask the card

WebGPU stores times in a list called `QuerySet`. Each pass writes down two: the start and the end. **How long did it take?** It looks easy: end minus start.

But the card does not wait for one pass to end before it starts the next one. It does the part it can, and then it waits. Look at three passes in a row:

| Pass | Starts | Ends | End minus start | Real work |
| --- | --- | --- | --- | --- |
| 0 | 0 | 7 | 7 | 7 |
| 1 | 0.5 | 7.5 | 7 | 0.5 |
| 2 | 0.6 | 8 | 7.4 | 0.5 |

Pass 1 did not work for 7 ms. It was waiting. **The idea:** its work counts from the moment the previous one ends. It is the **larger** of two numbers: when it starts, and when the previous one ends.

This is the meter. First, what it needs:

```csharp title="Meter.cs" plain=true part=true
// Measures the milliseconds of each pass. The card writes down the time when a pass starts and when it ends.
public sealed unsafe class Meter
{
    private const int Repeats = 60;

    private readonly WebGPU wgpu;
    private readonly Device* device;
    private readonly Queue* queue;
    private readonly Wgpu extra;
    private readonly QuerySet* times;
    private readonly Buffer* written, readable;
    private readonly uint count;
    private readonly List<double>[] durations;
    private int left;

    public Meter(WebGPU wgpu, Device* device, Queue* queue, int passes)
    {
        this.wgpu = wgpu;
        this.device = device;
        this.queue = queue;
        wgpu.TryGetDeviceExtension(device, out extra);
        count = (uint)passes * 2;
        times = wgpu.DeviceCreateQuerySet(device, new QuerySetDescriptor { Type = QueryType.Timestamp, Count = count });
        written = wgpu.DeviceCreateBuffer(device, new BufferDescriptor { Usage = BufferUsage.QueryResolve | BufferUsage.CopySrc, Size = count * 8 });
        readable = wgpu.DeviceCreateBuffer(device, new BufferDescriptor { Usage = BufferUsage.MapRead | BufferUsage.CopyDst, Size = count * 8 });
        durations = new List<double>[passes];
    }

    public bool Measuring => left > 0;

    public void Begin()
    {
        for (int i = 0; i < durations.Length; i++) durations[i] = new List<double>();
        left = Repeats;
    }

    // The two times of pass i: the start and the end.
    public RenderPassTimestampWrites TimesOf(int i) =>
        new() { QuerySet = times, BeginningOfPassWriteIndex = (uint)i * 2, EndOfPassWriteIndex = (uint)i * 2 + 1 };
```

The times are in the memory of the card. You have to copy them to a place that the processor can read, and wait. Then, the subtraction:

```csharp title="Meter.cs" plain=true part=true
    // After sending the commands: wait for the card, copy the times to a place the processor can read, and subtract.
    public void Read(bool[] drawn)
    {
        extra.DevicePoll(device, true, null);
        CommandEncoder* commands = wgpu.DeviceCreateCommandEncoder(device, null);
        wgpu.CommandEncoderResolveQuerySet(commands, times, 0, count, written, 0);
        wgpu.CommandEncoderCopyBufferToBuffer(commands, written, 0, readable, 0, count * 8);
        CommandBuffer* list = wgpu.CommandEncoderFinish(commands, null);
        wgpu.QueueSubmit(queue, 1, &list);

        bool ready = false;
        wgpu.BufferMapAsync(readable, MapMode.Read, 0, count * 8, new PfnBufferMapCallback((_, _) => ready = true), null);
        while (!ready) extra.DevicePoll(device, true, null);

        ulong* time = (ulong*)wgpu.BufferGetConstMappedRange(readable, 0, count * 8);
        ulong previous = 0;
        for (int i = 0; i < durations.Length; i++)
        {
            // A pass can start before the previous one ends, and wait. Its work counts from the moment the previous one ends.
            if (!drawn[i]) continue;
            ulong start = Math.Max(time[i * 2], previous), end = Math.Max(time[i * 2 + 1], start);
            durations[i].Add((end - start) / 1e6);    // the times are in nanoseconds
            previous = end;
        }
        wgpu.BufferUnmap(readable);
        wgpu.CommandBufferRelease(list);
        wgpu.CommandEncoderRelease(commands);

        if (--left == 0) Write();
    }
```

A single measurement cannot be trusted. It may happen while another program uses the card. That is why it measures 60 images, sorts the numbers and keeps **the one in the middle**:

```csharp title="Meter.cs" plain=true part=true
    // The middle value: half of the times it took less and the other half it took more.
    private void Write()
    {
        double sum = 0;
        for (int i = 0; i < durations.Length; i++)
        {
            durations[i].Sort();
            double milliseconds = durations[i].Count > 0 ? durations[i][durations[i].Count / 2] : 0;
            sum += milliseconds;
            Console.WriteLine($"{i,2}  {Attack.Passes[i].Shader,-16} {milliseconds:0.000} ms");
        }
        Console.WriteLine($"    Total            {sum:0.000} ms");
    }
}
```

Measuring forces a wait, and that slows the game down too. That is why it only measures when you press `M`.
:::
:::raylib xna unity
> [!SCENE] m_repeat

## Repeat and wait

**What do I need?** The stopwatch has to stop when the card finishes. **And for that?** To force the processor to wait for it.
:::
:::raylib
OpenGL has a command for waiting: `glFinish`. It does not return until the card has finished everything.
:::
:::xna
{{engine}} has no command for waiting. **So what do I do?** Ask for something that only exists when the card finishes: one pixel of the result. `GetData` reads it, and it does not return until it is ready.
:::
:::unity
Unity has no command for waiting. **So what do I do?** Ask for something that only exists when the card finishes: one pixel of the result. `AsyncGPUReadback` asks for it and `WaitForCompletion` waits for it.
:::
:::raylib xna unity

But waiting takes time too, and that time is added to the time of the pass. **How do I remove it?** With two measurements and a subtraction:

| Measurement | What it contains |
| --- | --- |
| Draw 1 time | The wait + 1 pass |
| Draw 101 times | The wait + 101 passes |
| The difference | 100 passes, without the wait |

With numbers: if 1 time takes 3 ms and 101 times take 103 ms, the difference is 100. Divided by 100 repeats, the pass takes 1 ms. The wait has disappeared from the calculation.
:::
:::raylib
```csharp title="Painter.cs" plain=true part=true
    // The milliseconds of each pass. It draws it once and then many times: the difference is the pass alone.
    public void Measure(Attack attack, int windowWidth, int windowHeight)
    {
        Begin();
        double sum = 0;
        for (int i = 0; i < programs.Length; i++)
        {
            if (!Attack.Passes[i].IsOn(attack.Seconds) || Attack.Passes[i].Once) continue;
            Time(i, attack, windowWidth, windowHeight, 1);    // the first time does not count: the card is still preparing the shader
            double once = Time(i, attack, windowWidth, windowHeight, 1);
            double many = Time(i, attack, windowWidth, windowHeight, Repeats + 1);
            double milliseconds = (many - once) / Repeats;
            sum += milliseconds;
            Console.WriteLine($"{i,2}  {Attack.Passes[i].Shader,-16} {milliseconds:0.000} ms");
        }
        Console.WriteLine($"    Total            {sum:0.000} ms");
        End();
    }

    private double Time(int i, Attack attack, int windowWidth, int windowHeight, int times)
    {
        Gl.Finish();
        var clock = Stopwatch.StartNew();
        for (int n = 0; n < times; n++)
        {
            DrawPass(i, attack, windowWidth, windowHeight);
            Gl.BindFramebuffer(tiny);    // changing the image forces the previous drawing to finish
            Gl.Viewport(1, 1);
            Gl.DrawArrays(Gl.Triangles, 3);
        }
        Gl.Finish();    // the processor waits for the card
        return clock.Elapsed.TotalMilliseconds;
    }
```
:::
:::xna
```csharp title="Painter.cs" plain=true part=true
    // The milliseconds of each pass. It draws it once and then many times: the difference is the pass alone.
    public void Measure(Attack attack, int windowWidth, int windowHeight)
    {
        using var test = new RenderTarget2D(device, windowWidth, windowHeight, false, SurfaceFormat.HalfVector4, DepthFormat.None);
        double sum = 0;
        for (int i = 0; i < shaders.Length; i++)
        {
            if (!Attack.Passes[i].IsOn(attack.Seconds) || Attack.Passes[i].Once) continue;
            RenderTarget2D target = IsLast(i) ? test : images[i]!;
            Time(i, attack, target, 1);    // the first time does not count: the card is still preparing the shader
            double once = Time(i, attack, target, 1);
            double many = Time(i, attack, target, Repeats + 1);
            double milliseconds = (many - once) / Repeats;
            sum += milliseconds;
            Console.WriteLine($"{i,2}  {Attack.Passes[i].Shader,-16} {milliseconds:0.000} ms");
        }
        Console.WriteLine($"    Total            {sum:0.000} ms");
        device.SetRenderTarget(null);
    }

    private double Time(int i, Attack attack, RenderTarget2D target, int times)
    {
        var clock = Stopwatch.StartNew();
        for (int n = 0; n < times; n++)
        {
            device.SetRenderTarget(tiny);    // changing the image forces the previous drawing to finish
            DrawPass(i, attack, target, target.Width, target.Height);
        }

        // Reading one pixel forces the processor to wait for the card.
        device.SetRenderTarget(null);
        target.GetData(0, new Rectangle(0, 0, 1, 1), onePixel, 0, 1);
        return clock.Elapsed.TotalMilliseconds;
    }
```
:::
:::unity
```csharp title="Assets/Painter.cs" plain=true part=true
    // The milliseconds of each pass. It draws it once and then many times: the difference is the pass alone.
    public void Measure(Attack attack, int windowWidth, int windowHeight)
    {
        var test = new RenderTexture(windowWidth, windowHeight, 0, RenderTextureFormat.ARGBHalf, RenderTextureReadWrite.Linear);
        var tiny = new RenderTexture(1, 1, 0);
        var text = new StringBuilder();
        double sum = 0;
        for (int i = 0; i < materials.Length; i++)
        {
            if (!Attack.Passes[i].IsOn(attack.Seconds) || Attack.Passes[i].Once) continue;
            RenderTexture target = IsLast(i) ? test : images[i];
            Time(i, attack, target, tiny, 1);    // the first time does not count: the card is still preparing the shader
            double once = Time(i, attack, target, tiny, 1);
            double many = Time(i, attack, target, tiny, Repeats + 1);
            double milliseconds = (many - once) / Repeats;
            sum += milliseconds;
            text.AppendLine($"{i,2}  {Attack.Passes[i].Shader,-16} {milliseconds:0.000} ms");
        }
        Debug.Log($"{text}    Total            {sum:0.000} ms");
        test.Release();
        tiny.Release();
    }

    private double Time(int i, Attack attack, RenderTexture target, RenderTexture tiny, int times)
    {
        commands.Clear();
        for (int n = 0; n < times; n++)
        {
            // Changing the image forces the previous drawing to finish.
            commands.SetRenderTarget(tiny);
            commands.ClearRenderTarget(false, true, Color.black);
            DrawPass(i, attack, target, target.width, target.height);
        }
        var clock = Stopwatch.StartNew();
        Graphics.ExecuteCommandBuffer(commands);

        // Asking for one pixel and waiting for it forces the processor to wait for the card.
        AsyncGPUReadback.Request(target, 0, 0, 1, 0, 1, 0, 1).WaitForCompletion();
        return clock.Elapsed.TotalMilliseconds;
    }
```
:::
:::raylib xna unity

There is one detail in `Time`: between two repeats it draws on an image of a single pixel. Without that change, some cards see that the last drawing covers the others, and only calculate that one. It would measure less than what it takes in the game.

That change also costs something: about 0.05 ms. That is why the very small passes never go below that number.
:::
:::godot
> [!SCENE] m_godot

## Ask the card

Godot already knows how to measure each `SubViewport`. You only have to ask for it, and wait a few images for the numbers to arrive:

```gdscript tab="GDScript" title="GodotGame/painter.gd"
# Godot writes down the milliseconds of each SubViewport. The last pass is in the window.
func measure(on: bool) -> void:
	for i in Attack.PASSES.size():
		RenderingServer.viewport_set_measure_render_time(_view(i), on)


func durations(attack: Attack) -> String:
	var sum := 0.0
	var text := ""
	for i in Attack.PASSES.size():
		if not attack.is_on(Attack.PASSES[i]) or _done.has(i):
			continue
		var milliseconds := RenderingServer.viewport_get_measured_render_time_gpu(_view(i))
		sum += milliseconds
		text += "%2d  %-16s %.3f ms\n" % [i, Attack.PASSES[i].shader, milliseconds]
	return text + "    Total            %.3f ms" % sum


func _view(i: int) -> RID:
	return get_tree().root.get_viewport_rid() if _is_last(i) else _images[i].get_viewport_rid()
```

```csharp tab="C#" title="GodotGame/Painter.cs"
    // Godot writes down the milliseconds of each SubViewport. The last pass is in the window.
    public void Measure(bool on)
    {
        for (int i = 0; i < Attack.Passes.Length; i++) RenderingServer.ViewportSetMeasureRenderTime(View(i), on);
    }

    public string Durations(Attack attack)
    {
        double sum = 0;
        string text = "";
        for (int i = 0; i < Attack.Passes.Length; i++)
        {
            if (!Attack.Passes[i].IsOn(attack.Seconds) || done[i]) continue;
            double milliseconds = RenderingServer.ViewportGetMeasuredRenderTimeGpu(View(i));
            sum += milliseconds;
            text += $"{i,2}  {Attack.Passes[i].Shader,-16} {milliseconds:0.000} ms\n";
        }
        return text + $"    Total            {sum:0.000} ms";
    }

    private Rid View(int i) => (images[i] as Viewport ?? GetTree().Root).GetViewportRid();
```

Each pass lives in its own `SubViewport`, and that is why each one has its number. The last one draws in the window, so you ask for the window.

The main node waits 60 images after you press `M`. The first measurements are wrong, because the card is still preparing the shaders.
:::

> [!SCENE] result

## Read the numbers

This is how long each pass takes at second 3.36, with a window of 2560 × 1440, on a Mac with the M5 chip:

| Pass | Shader | Time |
| --- | --- | --- |
| 0 | `TestScene` | 11.41 ms |
| 1 | `AttackMark` | 0.94 ms |
| 2 | `AttackLight` | 0.68 ms |
| 3 | `ShockWave` | 0.75 ms |
| 4 to 7 | `ReduceLight` | 0.54 ms |
| 8 | `AddLight` | 1.57 ms |
| 11 | `AttackImage` | 0.55 ms |
| | Total | 16.4 ms |

Your computer will give other numbers. What matters is **how the time is shared**, and that changes little from one card to another.

The test scene is the most expensive part. In your game, that place belongs to your game. What you have created is all the rest: 5 ms. In the budget you had 4. You are over by 1.

Now you know where to look. `AddLight` is your slowest pass: it takes twice as long as `ShockWave`. **Why?** Count its reads: nine positions, in four images, are 36 reads in each pixel. Plus one of the scene, 37.

:::silknet godot
> [!NOTE]
> When the card has time to spare, it slows down to use less energy. Then the same pass takes longer. Always compare measurements made with the same window size.
:::

> [!SCENE] pixels

## The cost is the pixels

A full screen pass does the same calculation in each pixel. **With half the pixels, it takes half the time.** Look at how many each image has:

| Image | Calculation | Pixels |
| --- | --- | --- |
| 1920 × 1080 | 1920 · 1080 | 2.1 million |
| 2560 × 1440 | 2560 · 1440 | 3.7 million |
| 3840 × 2160 | 3840 · 2160 | 8.3 million |

A 4K screen has four times more pixels than a 1080 one. The same attack, on the same card, takes four times longer. The person who bought a better screen would have the slowest game.

**What do I do?** Set a limit. The passes calculate a number of rows at most, and the last one stretches the result until it fills the window.

> [!SCENE] levels

## The four levels

A level is that limit, and nothing else. In a window of 2560 × 1440:

| Level | Rows | Size of the images | Pixels | All the passes | Without the scene |
| --- | --- | --- | --- | --- | --- |
| High | 1440 | 2560 × 1440 | 3.7 million | 16.4 ms | 5.0 ms |
| Medium | 1080 | 1920 × 1080 | 2.1 million | 9.6 ms | 3.1 ms |
| Low | 720 | 1280 × 720 | 0.9 million | 5.0 ms | 1.7 ms |
| Minimum | 540 | 960 × 540 | 0.5 million | 3.8 ms | 1.2 ms |

At the medium level, the attack takes 3.1 ms and now it fits in the 4 you had.

The minimum level has seven times fewer pixels than the high one, but it does not take seven times less. **Why?** The last pass always fills the whole window. That half millisecond does not go down at any level.

**Why a limit and not "half"?** Half of a 4K screen is 1080 rows, and it looks good. Half of a small screen is 400, and it looks blurry. With a limit, each level means the same on every screen.

![The same moment at the four levels](../../assets/production/en/levels.jpg)

At the minimum level, the edge of the crystal has steps and the thin lines break. The column of light hardly changes: it was already soft, and a soft image can be stretched.

:::godot
```gdscript tab="GDScript" title="GodotGame/quality.gd"
class_name Quality

# How much the graphics card works. The player chooses a level, or the game lowers it by itself.
# A level is a limit: how many rows of pixels are computed, at most.
const LEVELS := [["High", 1440], ["Medium", 1080], ["Low", 720], ["Minimum", 540]]
const LIMIT := 1.0 / 60.0  # the seconds each frame has

var level := 0
var automatic := true
var _average := LIMIT
var _wait := 2.0


# The player chooses: from now on the game no longer changes it.
func choose(number: int) -> void:
	level = number
	automatic = false


# The size of the images. The window keeps its own: the last pass stretches the result.
func image_size(window: Vector2i) -> Vector2i:
	var scale := minf(1.0, float(LEVELS[level][1]) / window.y)
	return Vector2i((Vector2(window) * scale).round())
```

```csharp tab="C#" title="GodotGame/Quality.cs"
// How much the graphics card works. The player chooses a level, or the game lowers it by itself.
public class Quality
{
    // A level is a limit: how many rows of pixels are computed, at most.
    public static readonly (string Name, int Rows)[] Levels = { ("High", 1440), ("Medium", 1080), ("Low", 720), ("Minimum", 540) };

    private const float Limit = 1f / 60f;    // the seconds each frame has

    private float average = Limit;
    private float wait = 2f;

    public int Level { get; private set; }
    public bool Automatic { get; private set; } = true;

    // The player chooses: from now on the game no longer changes it.
    public void Choose(int level)
    {
        Level = level;
        Automatic = false;
    }

    // The size of the images. The window keeps its own: the last pass stretches the result.
    public (int Width, int Height) ImageSize(int width, int height)
    {
        float scale = Math.Min(1f, Levels[Level].Rows / (float)height);
        return ((int)MathF.Round(width * scale), (int)MathF.Round(height * scale));
    }
```
:::
:::silknet raylib xna
```csharp title="Quality.cs" plain=true part=true
// How much the graphics card works. The player chooses a level, or the game lowers it by itself.
public class Quality
{
    // A level is a limit: how many rows of pixels are computed, at most.
    public static readonly (string Name, int Rows)[] Levels = { ("High", 1440), ("Medium", 1080), ("Low", 720), ("Minimum", 540) };

    private const float Limit = 1f / 60f;    // the seconds each frame has

    private float average = Limit;
    private float wait = 2f;

    public int Level { get; private set; }
    public bool Automatic { get; private set; } = true;

    // The player chooses: from now on the game no longer changes it.
    public void Choose(int level)
    {
        Level = level;
        Automatic = false;
    }

    // The size of the images. The window keeps its own: the last pass stretches the result.
    public (int Width, int Height) ImageSize(int width, int height)
    {
        float scale = Math.Min(1f, Levels[Level].Rows / (float)height);
        return ((int)MathF.Round(width * scale), (int)MathF.Round(height * scale));
    }
```
:::
:::unity
```csharp title="Assets/Quality.cs" plain=true part=true
// How much the graphics card works. The player chooses a level, or the game lowers it by itself.
public class Quality
{
    // A level is a limit: how many rows of pixels are computed, at most.
    public static readonly (string Name, int Rows)[] Levels = { ("High", 1440), ("Medium", 1080), ("Low", 720), ("Minimum", 540) };

    private const float Limit = 1f / 60f;    // the seconds each frame has

    private float average = Limit;
    private float wait = 2f;

    public int Level { get; private set; }
    public bool Automatic { get; private set; } = true;

    // The player chooses: from now on the game no longer changes it.
    public void Choose(int level)
    {
        Level = level;
        Automatic = false;
    }

    // The size of the images. The window keeps its own: the last pass stretches the result.
    public (int Width, int Height) ImageSize(int width, int height)
    {
        float scale = Math.Min(1f, Levels[Level].Rows / (float)height);
        return ((int)MathF.Round(width * scale), (int)MathF.Round(height * scale));
    }
```
:::

`ImageSize` never enlarges: `Min` leaves the scale at 1 if the window is already small.

Draw the menus and the texts **after** the last pass, with the size of the window. A stretched letter is noticed at once.

> [!SCENE] off

## Turn off what does nothing

At second 0 there is no attack. `AttackMark`, `AttackLight` and `ShockWave` calculate every pixel, and the result is the same image they received. It is wasted work.

Each pass knows when it does something. You write it in the list:

| Pass | From | Until |
| --- | --- | --- |
| `AttackMark` | 3.3 | 7.8 |
| `AttackLight` | 0.0001 | 7.8 |
| `ShockWave` | 3.3 | 5 |

This is how you write it in the code:

:::godot
```gdscript tab="GDScript" title="GodotGame/attack.gd"
	{shader = "ShockWave", from = 3.3, until = 5.0, reads = {Image = 2}, settings = {ViewProjection = null, InverseViewProjection = null, CameraPosition = null,
		Tint = Vector4(0.5, 0.28, 1, 1), Bend = 0.16, Shine = 5.0, Pillar = 10.0}},
```

```csharp tab="C#" title="GodotGame/Attack.cs"
        new("ShockWave")
        {
            From = 3.3f, Until = 5f,
            Reads = new[] { ("Image", 2) },
            Values = new[] { View, Inverse, Camera, new Value("Tint", 0.5f, 0.28f, 1f, 1f), new Value("Bend", 0.16f), new Value("Shine", 5f), new Value("Pillar", 10f) },
        },
```
:::
:::silknet raylib xna
```csharp title="Attack.cs" plain=true part=true
        new("ShockWave")
        {
            From = 3.3f, Until = 5f,
            Reads = new[] { ("Image", 2) },
            Values = new[] { View, Inverse, Camera, new Value("Tint", 0.5f, 0.28f, 1f, 1f), new Value("Bend", 0.16f), new Value("Shine", 5f), new Value("Pillar", 10f) },
        },
```
:::
:::unity
```csharp title="Assets/Attack.cs" plain=true part=true
        new("ShockWave")
        {
            From = 3.3f, Until = 5f,
            Reads = new[] { ("Image", 2) },
            Values = new[] { View, Inverse, Camera, new Value("Tint", 0.5f, 0.28f, 1f, 1f), new Value("Bend", 0.16f), new Value("Shine", 5f), new Value("Pillar", 10f) },
        },
```
:::

Outside those seconds, it is not drawn. But a new problem appears: `ReduceLight` reads the image of `ShockWave`. If nobody filled it, **the image from before** is still there.

> [!SCENE] source

**Which image should it read?** The one that the pass that is off would have read. If that one is also off, the one before it. You go back until you find a pass that is on:

| Second | On | `ReduceLight` asks for 3 and receives |
| --- | --- | --- |
| 0 | None of the three | 0: the scene |
| 2 | `AttackLight` | 2 |
| 4 | All three | 3 |
| 6 | The mark and the light | 2 |

:::godot
```gdscript tab="GDScript" title="GodotGame/attack.gd"
func is_on(step: Dictionary) -> bool:
	return not step.has("until") or (seconds >= step.from and seconds <= step.until)


# Where an image comes from. If that pass is off, the image it would have read is used.
func source_of(number: int) -> int:
	while not is_on(PASSES[number]):
		number = PASSES[number].reads.values()[0]
	return number
```

```csharp tab="C#" title="GodotGame/Attack.cs"
    // Where an image comes from. If that pass is off, the image it would have read is used.
    public int SourceOf(int pass)
    {
        while (!Passes[pass].IsOn(Seconds)) pass = Passes[pass].Reads[0].Pass;
        return pass;
    }
```
:::
:::silknet raylib xna
```csharp title="Attack.cs" plain=true part=true
    // Where an image comes from. If that pass is off, the image it would have read is used.
    public int SourceOf(int pass)
    {
        while (!Passes[pass].IsOn(Seconds)) pass = Passes[pass].Reads[0].Pass;
        return pass;
    }
```
:::
:::unity
```csharp title="Assets/Attack.cs" plain=true part=true
    // Where an image comes from. If that pass is off, the image it would have read is used.
    public int SourceOf(int pass)
    {
        while (!Passes[pass].IsOn(Seconds)) pass = Passes[pass].Reads[0].Pass;
        return pass;
    }
```
:::

This works because the three passes **add** something to an image. The first image they read is the one they return when there is nothing to add.

> [!SCENE] once

### Once is enough

The two color tables always give the same result, because their values do not change. Drawing them in every image repeats a calculation you already know. With `Once`, the painter draws them the first time and keeps them.

They are small and save little. But the question is useful for everything: **does this change from one image to the next?** If it does not change, calculate it once.

The painter asks both questions before it draws:

:::silknet
```csharp title="Painter.cs" plain=true part=true
            // A pass that is off is not drawn. Neither is a color table that is already done.
            Pass data = Attack.Passes[i];
            drawn[i] = data.IsOn(attack.Seconds) && !done[i];
            if (!drawn[i]) continue;
            done[i] = data.Once;

            ref ReadyPass ready = ref readyPasses[i];
            BindResources(i, attack);
            WriteValues(i, attack);
```
:::
:::raylib
```csharp title="Painter.cs" plain=true part=true
    public void Draw(Attack attack, Quality quality, int windowWidth, int windowHeight)
    {
        var (w, h) = quality.ImageSize(windowWidth, windowHeight);
        Prepare(w, h);
        Begin();
        for (int i = 0; i < programs.Length; i++)
        {
            // A pass that is off is not drawn. Neither is a color table that is already done.
            Pass pass = Attack.Passes[i];
            if (!pass.IsOn(attack.Seconds) || done[i]) continue;
            done[i] = pass.Once;
            DrawPass(i, attack, windowWidth, windowHeight);
        }
        End();
    }
```
:::
:::xna
```csharp title="Painter.cs" plain=true part=true
    public void Draw(Attack attack, Quality quality, int windowWidth, int windowHeight)
    {
        var (w, h) = quality.ImageSize(windowWidth, windowHeight);
        Prepare(w, h);
        device.BlendState = BlendState.Opaque;
        device.DepthStencilState = DepthStencilState.None;
        device.RasterizerState = RasterizerState.CullNone;

        for (int i = 0; i < shaders.Length; i++)
        {
            // A pass that is off is not drawn. Neither is a color table that is already done.
            Pass pass = Attack.Passes[i];
            if (!pass.IsOn(attack.Seconds) || done[i]) continue;
            done[i] = pass.Once;

            // The target: its image, or the window if it is the last pass.
            if (IsLast(i)) DrawPass(i, attack, null, windowWidth, windowHeight);
            else DrawPass(i, attack, images[i], images[i]!.Width, images[i]!.Height);
        }
    }
```
:::
:::unity
```csharp title="Assets/Painter.cs" plain=true part=true
    public void Draw(Attack attack, Quality quality, RenderTexture window, int windowWidth, int windowHeight)
    {
        var (w, h) = quality.ImageSize(windowWidth, windowHeight);
        Prepare(w, h);
        commands.Clear();
        for (int i = 0; i < materials.Length; i++)
        {
            // A pass that is off is not drawn. Neither is a color table that is already done.
            Pass pass = Attack.Passes[i];
            if (!pass.IsOn(attack.Seconds) || done[i]) continue;
            done[i] = pass.Once;
            if (IsLast(i)) DrawPass(i, attack, window, windowWidth, windowHeight);
            else DrawPass(i, attack, images[i], images[i].width, images[i].height);
        }
        Graphics.ExecuteCommandBuffer(commands);
    }
```
:::
:::godot
```gdscript tab="GDScript" title="GodotGame/painter.gd"
func prepare(attack: Attack, quality: Quality, window: Vector2i) -> void:
	var inner := quality.image_size(window)
	for i in Attack.PASSES.size():
		var step: Dictionary = Attack.PASSES[i]
		var in_window := _is_last(i)
		var size := window if in_window else Attack.size_for(step, inner)
		if not in_window:
			# A pass that is off is not drawn. A color table is drawn once.
			_images[i].size = size
			if not attack.is_on(step) or _done.has(i):
				_images[i].render_target_update_mode = SubViewport.UPDATE_DISABLED
				continue
			_images[i].render_target_update_mode = SubViewport.UPDATE_ONCE if step.has("once") else SubViewport.UPDATE_ALWAYS
			if step.has("once"):
				_done[i] = true

		# Read the image of the passes that are on.
		for field in step.reads:
			_materials[i].set_shader_parameter(field, _images[attack.source_of(step.reads[field])].get_texture())
```

```csharp tab="C#" title="GodotGame/Painter.cs"
    public void Prepare(Attack attack, Quality quality, int width, int height)
    {
        var (innerWidth, innerHeight) = quality.ImageSize(width, height);
        for (int i = 0; i < Attack.Passes.Length; i++)
        {
            Pass pass = Attack.Passes[i];
            var (w, h) = IsLast(i) ? (width, height) : pass.SizeFor(innerWidth, innerHeight);
            if (images[i] is { } image)
            {
                // A pass that is off is not drawn. A color table is drawn once.
                image.Size = new Vector2I(w, h);
                bool activo = pass.IsOn(attack.Seconds) && !done[i];
                image.RenderTargetUpdateMode = !activo ? SubViewport.UpdateMode.Disabled : pass.Once ? SubViewport.UpdateMode.Once : SubViewport.UpdateMode.Always;
                if (!activo) continue;
                done[i] = pass.Once;
            }

            // Read the image of the passes that are on.
            foreach (var (name, other) in pass.Reads) materials[i].SetShaderParameter(name, images[attack.SourceOf(other)]!.GetTexture());
```
:::

> [!SCENE] inside

## Turn off work inside the shader too

`ShockWave` draws a column of light with streaks. The streaks come from a noise of three layers, and each layer mixes eight random numbers. It is the expensive part of the pass.

The column takes a narrow strip. On the rest of the screen its light is 0, and **any noise times 0 is 0**. You calculated a number to throw it away.

**The idea:** first look at whether there is light. Only then calculate the noise.

```csharp title="AttackShaders/ShockWave.cs" part=true
        float column = exp(-dot(side, side) / (thickness * thickness)) * Plan.Hit(t);
        // Where the column does not reach, its streaks are not visible: the noise is not needed there.
        if (column > 0.001f)
        {
            column = column * (0.55f + 0.9f * Noise.Layers(new vec3(side.X * 9f, tall * 1.3f - t * 9f, side.Y * 9f), 3));
        }
```

This is the saving, with the same window:

| Second | Before | After |
| --- | --- | --- |
| 3.36 | 1.17 ms | 0.73 ms |
| 4.6 | 1.16 ms | 0.44 ms |

At second 4.6 the column is narrower, and that is why it saves more.

The image is the same. This change does not lower the quality: it only removes work that was not visible. **Always do these first**, and lower the quality afterwards.

> [!SCENE] auto

## Let the game choose

Many people never open the options menu. The game can watch how long each image takes and go down a level when it is slow.

**Is one slow image enough?** No. A single one may be chance: another program, a file that is loading. You need to know if it is slow **almost always**. That is an average, and you do not need to store all the numbers:

`average = average + (new - average) · 0.05`

Each image moves the average 5% towards its own time. It starts at 16.7 ms:

| What happens | The average | Does it go down? |
| --- | --- | --- |
| Everything at 16.7 ms | 16.7 | No |
| One image of 50 ms | 18.3 | No |
| 5 images of 25 ms | 18.6 | No |
| 11 images of 25 ms | 20.3 | Yes |

The limit is 20 ms: 20% more than what you have. With a tighter limit, the game would go down a level for no reason.

:::godot
```gdscript tab="GDScript" title="GodotGame/quality.gd"
# Watches how long each frame takes. If the average goes over the limit, it goes down one level and waits two seconds.
# A single very long frame, such as when moving the window, counts as 0.05 seconds at most.
func watch(delta: float) -> void:
	_wait -= delta
	_average += (minf(delta, 0.05) - _average) * 0.05
	if not automatic or _wait > 0.0 or _average < LIMIT * 1.2 or level == LEVELS.size() - 1:
		return
	level += 1
	_average = LIMIT
	_wait = 2.0
```

```csharp tab="C#" title="GodotGame/Quality.cs"
    // Watches how long each frame takes. If the average goes over the limit, it goes down one level and waits two seconds.
    // A single very long frame, such as when moving the window, counts as 0.05 seconds at most.
    public void Watch(float seconds)
    {
        wait -= seconds;
        average += (Math.Min(seconds, 0.05f) - average) * 0.05f;
        if (!Automatic || wait > 0f || average < Limit * 1.2f || Level == Levels.Length - 1) return;

        Level++;
        average = Limit;
        wait = 2f;
    }
}
```
:::
:::silknet raylib xna
```csharp title="Quality.cs" plain=true part=true
    // Watches how long each frame takes. If the average goes over the limit, it goes down one level and waits two seconds.
    // A single very long frame, such as when moving the window, counts as 0.05 seconds at most.
    public void Watch(float seconds)
    {
        wait -= seconds;
        average += (Math.Min(seconds, 0.05f) - average) * 0.05f;
        if (!Automatic || wait > 0f || average < Limit * 1.2f || Level == Levels.Length - 1) return;

        Level++;
        average = Limit;
        wait = 2f;
    }
}
```
:::
:::unity
```csharp title="Assets/Quality.cs" plain=true part=true
    // Watches how long each frame takes. If the average goes over the limit, it goes down one level and waits two seconds.
    // A single very long frame, such as when moving the window, counts as 0.05 seconds at most.
    public void Watch(float seconds)
    {
        wait -= seconds;
        average += (Math.Min(seconds, 0.05f) - average) * 0.05f;
        if (!Automatic || wait > 0f || average < Limit * 1.2f || Level == Levels.Length - 1) return;

        Level++;
        average = Limit;
        wait = 2f;
    }
}
```
:::

After going down, it waits two seconds. Creating the new images takes time too, and you do not want that pause to make it go down again.

> [!SCENE] never

**Why does it never go up?** Think about what you see when the game runs well. The screen asks for an image every 16.7 ms, and the game waits until it asks:

| The work takes | What you measure |
| --- | --- |
| 4 ms | 16.7 ms |
| 15 ms | 16.7 ms |
| 25 ms | 25 ms or more |

With 4 and with 15 you see the same number. You know that you arrive on time, but you do not know how much time is left. If the game went up, sometimes it would be slow, go down and go up again. That constant change is more noticeable than a low level.

And if the person chooses a level with the keyboard or in a menu, `Automatic` turns off. Their decision comes first.

> [!SCENE] order

## What to remove first

If you still need time, order the changes with two questions: **how much does it save?** and **who notices?**

| Order | What you do | Who notices |
| --- | --- | --- |
| 1 | Remove work that is not visible | Nobody |
| 2 | Calculate fewer rows | Someone who looks at thin edges |
| 3 | Use fewer reads in the glow | Someone who compares two images |
| 4 | Remove a small effect, such as the grain | Few people |
| 5 | Remove a part of the attack | Everybody |

The last row is hardly ever needed. The flash, the wave and the circle **tell** what has happened. A person with a slow computer also has to understand the hit.

> [!SCENE] try

## Challenges

1. Add an `Ultra` level with 2160 rows. How long does it take on a 4K screen, according to the table of pixels?
2. Your game runs at 30 images per second on a handheld console. Which number do you change, and what is the limit of the average now?
3. Turn off `ShockWave` at the minimum level. `SourceOf` already knows what to do with the passes that come after it. Where do you put the condition?

## Explain it yourself

Explain why a stopwatch around `Draw` gives a false number, and how you get a true one in {{engine}}.
