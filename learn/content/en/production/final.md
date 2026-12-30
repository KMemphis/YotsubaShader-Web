---
title: "Final project: your own attack"
summary: A scene with real models, a new idea and the same engine of passes. What you learned, together in a project of your own.
order: 26
routes: true
---

> [!SCENE] intro

**The problem:** the attack already works in your engine, but the idea belonged to this tutorial. Tomorrow you want one of your own, with your scene, your color and your moment. How much do you have to write again?

![A sword in the snow gathers the cold, its ice needles break at once and a blue vapor remains](../../assets/production/ataque-hielo.mp4)

This attack is a different one: another scene, another color and other pieces. But it comes from the same list of passes. In this chapter you build it in **{{engine}}** and you learn to decide what stays and what changes. When you finish, you can repeat the way with any idea.

> [!SCENE] idea

## Again, one sentence

Chapter 19 started with one sentence. This one too:

> The sword calls the cold: the ice grows in jumps around it and it all breaks at once.

The same three answers come out of the sentence, with different content:

| Question | Chapters 19 to 22 | Now |
| --- | --- | --- |
| Where does everything come from? | From the chest of the dragon | From the blade of the sword |
| What color is it? | Violet, and then orange | Light blue, and then almost gray |
| What changes in the world? | The light, the ground and the stones | The light, the ground and the ice |

There is one word that was not there before: **in jumps**. The charge of the dragon went up without stopping. The ice grows, waits, grows and waits. That word is going to be a new curve.

> [!SCENE] rows

## What stays and what changes

**What do I need?** A new attack with as little work as possible. **And for that?** To know which parts talk about the idea and which do not. Go through the list of passes and ask at each row: "if I change the idea, does this change?".

| Pass | Before | Now | What changes |
| --- | --- | --- | --- |
| 0 | `TestScene` | `Temple`, `Ice` and `Snow` | New shaders |
| 1 | `AttackMark` | `Frost` | One new shader |
| 2 | `AttackLight` | `AttackLight` | The numbers, and the final color |
| 3 | `ShockWave` | `ShockWave` | The numbers |
| 4 to 8 | The glow | The glow | Nothing |
| 9 and 10 | The color tables | The color tables | The numbers |
| 11 | `AttackImage` | `AttackImage` | Nothing |
| 12 | `Inspect` | `Inspect` | Nothing |

Only two rows have new shaders. The others work the same, because they never talked about a dragon: they ask `Plan` where the center is and how much energy there is. You change the answer in `Plan`, and they all obey.

> [!SCENE] project

## Download the project

:::godot
```buttons
{{glsl: [GDScript](/assets/production/game/en/final-godotgd-glsl.zip)}}
{{hlsl: [GDScript](/assets/production/game/en/final-godotgd-hlsl.zip)}}
{{msl: [GDScript](/assets/production/game/en/final-godotgd-msl.zip)}}
{{wgsl: [GDScript](/assets/production/game/en/final-godotgd-wgsl.zip)}}
{{spirv: [GDScript](/assets/production/game/en/final-godotgd-spirv.zip)}}
{{glsl: [C#](/assets/production/game/en/final-godot-glsl.zip)}}
{{hlsl: [C#](/assets/production/game/en/final-godot-hlsl.zip)}}
{{msl: [C#](/assets/production/game/en/final-godot-msl.zip)}}
{{wgsl: [C#](/assets/production/game/en/final-godot-wgsl.zip)}}
{{spirv: [C#](/assets/production/game/en/final-godot-spirv.zip)}}
```
:::

:::monogame kni fna unity raylib silknet
```buttons
{{glsl: [Download the project for {{engine}}](/assets/production/game/en/final-{{route}}-glsl.zip)}}
{{hlsl: [Download the project for {{engine}}](/assets/production/game/en/final-{{route}}-hlsl.zip)}}
{{msl: [Download the project for {{engine}}](/assets/production/game/en/final-{{route}}-msl.zip)}}
{{wgsl: [Download the project for {{engine}}](/assets/production/game/en/final-{{route}}-wgsl.zip)}}
{{spirv: [Download the project for {{engine}}](/assets/production/game/en/final-{{route}}-spirv.zip)}}
```
:::

Compile the shaders and open it:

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

The compiler tells you that `Temple` and `Ice` have no `canvas_item` version. That is expected: those two shaders use the normal of a model, and a `canvas_item` draws in two dimensions. The game uses their `spatial` version, which has been written.

Then open `GodotGame` with Godot and press **Play** (`F5`).
:::

:::unity
```bash
yotsuba compile AttackShaders/AttackShaders.csproj --target unity --output ../UnityGame/Assets/Resources
```

Copy everything in `UnityGame/Assets` into the `Assets` folder of your project, `Resources` too. Drag `MyGame` onto `Main Camera`, if it was not there already, and press **Play**.
:::

> [!SCENE] keys

The keys are the usual ones: `Space` launches the attack, `P` stops the time, and `V` and `B` show the image of each pass.

![The attack in four moments: the charge, the silence, the impact and what remains](../../assets/production/en/ice-moments.jpg)

> [!SCENE] mesh

## A scene made of triangles

Until now, the scene of the attack was a shader that drew stones with formulas. A game has models.

**What do I need?** The same image that `TestScene` gave: the light in the color and the distance in the alpha. **And for that?** To draw the models into that image. **And for that?** To give the card a list of triangles. **And for that?** To decide which numbers each vertex keeps.

Here there are eight. This is a vertex on the edge of the top step:

| Numbers | Value | What they are |
| --- | --- | --- |
| 1, 2 and 3 | (2.28, -0.9, 0) | The position |
| 4, 5 and 6 | (0, 1, 0) | The normal: it looks up |
| 7 | 0 | The copy number |
| 8 | 0 | The material: 0 stone, 1 metal, 2 sky |

The last two take the place of the texture coordinates. This scene uses no textures, so that place is free.

**Where do the triangles come from?** A column, a step, a mountain and a piece of ice have something in common: they are a prism. Only the radius at the bottom, the one at the top, the height and the number of sides change. One function makes them all:

:::godot
```gdscript tab="GDScript" title="GodotGame/my_scene.gd"
	# The ground and two round steps. The circle of the attack measures 2.05: it fits on the top one.
	mesh.prism(Vector3(0, -1.4, 0), 26.0, 26.0, 0.34, 32, STONE)
	mesh.prism(Vector3(0, -1.06, 0), 2.9, 2.86, 0.08, 48, STONE)
	mesh.prism(Vector3(0, -0.98, 0), 2.32, 2.28, 0.08, 48, STONE)

	# Eight columns. Some are broken: each one has its own height.
	var heights := [2.6, 0.7, 2.9, 2.9, 1.5, 2.9, 0.5, 2.2]
	for i in heights.size():
		var angle := (i + 0.5) * TAU / heights.size()
		var foot := Vector3(cos(angle) * 3.6, -1.06, sin(angle) * 3.6)
		mesh.prism(foot, 0.38, 0.34, 0.2, 4, STONE, 0.0, angle + 0.785)
		mesh.prism(foot + Vector3(0, 0.2, 0), 0.25, 0.21, heights[i], 14, STONE)
		if heights[i] > 2.8:
			mesh.prism(foot + Vector3(0, 0.2 + heights[i], 0), 0.28, 0.4, 0.22, 4, STONE, 0.0, angle + 0.785)
```

```csharp tab="C#" title="GodotGame/MyScene.cs" plain=true part=true
        // The ground and two round steps. The circle of the attack measures 2.05: it fits on the top one.
        mesh.Prism(new Vector3(0f, -1.4f, 0f), 26f, 26f, 0.34f, 32, Stone);
        mesh.Prism(new Vector3(0f, -1.06f, 0f), 2.9f, 2.86f, 0.08f, 48, Stone);
        mesh.Prism(new Vector3(0f, -0.98f, 0f), 2.32f, 2.28f, 0.08f, 48, Stone);

        // Eight columns. Some are broken: each one has its own height.
        float[] heights = { 2.6f, 0.7f, 2.9f, 2.9f, 1.5f, 2.9f, 0.5f, 2.2f };
        for (int i = 0; i < heights.Length; i++)
        {
            float angle = (i + 0.5f) * MeshData.FullTurn / heights.Length;
            var foot = new Vector3(MathF.Cos(angle) * 3.6f, -1.06f, MathF.Sin(angle) * 3.6f);
            mesh.Prism(foot, 0.38f, 0.34f, 0.2f, 4, Stone, turn: angle + 0.785f);
            mesh.Prism(foot + new Vector3(0f, 0.2f, 0f), 0.25f, 0.21f, heights[i], 14, Stone);
            if (heights[i] > 2.8f) mesh.Prism(foot + new Vector3(0f, 0.2f + heights[i], 0f), 0.28f, 0.4f, 0.22f, 4, Stone, turn: angle + 0.785f);
        }
```
:::

:::silknet raylib xna
```csharp title="MyScene.cs" plain=true part=true
        // The ground and two round steps. The circle of the attack measures 2.05: it fits on the top one.
        mesh.Prism(new Vector3(0f, -1.4f, 0f), 26f, 26f, 0.34f, 32, Stone);
        mesh.Prism(new Vector3(0f, -1.06f, 0f), 2.9f, 2.86f, 0.08f, 48, Stone);
        mesh.Prism(new Vector3(0f, -0.98f, 0f), 2.32f, 2.28f, 0.08f, 48, Stone);

        // Eight columns. Some are broken: each one has its own height.
        float[] heights = { 2.6f, 0.7f, 2.9f, 2.9f, 1.5f, 2.9f, 0.5f, 2.2f };
        for (int i = 0; i < heights.Length; i++)
        {
            float angle = (i + 0.5f) * MeshData.FullTurn / heights.Length;
            var foot = new Vector3(MathF.Cos(angle) * 3.6f, -1.06f, MathF.Sin(angle) * 3.6f);
            mesh.Prism(foot, 0.38f, 0.34f, 0.2f, 4, Stone, turn: angle + 0.785f);
            mesh.Prism(foot + new Vector3(0f, 0.2f, 0f), 0.25f, 0.21f, heights[i], 14, Stone);
            if (heights[i] > 2.8f) mesh.Prism(foot + new Vector3(0f, 0.2f + heights[i], 0f), 0.28f, 0.4f, 0.22f, 4, Stone, turn: angle + 0.785f);
        }
```
:::

:::unity
```csharp title="Assets/MyScene.cs" plain=true part=true
        // The ground and two round steps. The circle of the attack measures 2.05: it fits on the top one.
        mesh.Prism(new Vector3(0f, -1.4f, 0f), 26f, 26f, 0.34f, 32, Stone);
        mesh.Prism(new Vector3(0f, -1.06f, 0f), 2.9f, 2.86f, 0.08f, 48, Stone);
        mesh.Prism(new Vector3(0f, -0.98f, 0f), 2.32f, 2.28f, 0.08f, 48, Stone);

        // Eight columns. Some are broken: each one has its own height.
        float[] heights = { 2.6f, 0.7f, 2.9f, 2.9f, 1.5f, 2.9f, 0.5f, 2.2f };
        for (int i = 0; i < heights.Length; i++)
        {
            float angle = (i + 0.5f) * MeshData.FullTurn / heights.Length;
            var foot = new Vector3(MathF.Cos(angle) * 3.6f, -1.06f, MathF.Sin(angle) * 3.6f);
            mesh.Prism(foot, 0.38f, 0.34f, 0.2f, 4, Stone, turn: angle + 0.785f);
            mesh.Prism(foot + new Vector3(0f, 0.2f, 0f), 0.25f, 0.21f, heights[i], 14, Stone);
            if (heights[i] > 2.8f) mesh.Prism(foot + new Vector3(0f, 0.2f + heights[i], 0f), 0.28f, 0.4f, 0.22f, 4, Stone, turn: angle + 0.785f);
        }
```
:::

| Piece | Radius at the bottom | Radius at the top | Height | Sides |
| --- | --- | --- | --- | --- |
| Step | 2.32 | 2.28 | 0.08 | 48 |
| Column | 0.25 | 0.21 | 0.5 to 2.9 | 14 |
| Mountain | 1.2 to 6.7 | 0.02 | 1.6 to 5.8 | 5 to 7 |
| Piece of ice | 1 | 1 | 1 | 5 |

The sword is different. It is a real model, with 3000 triangles, and it arrives in an `.obj` file. At the end of the chapter you will put your own there.

> [!SCENE] depth

## Who covers whom

With a single triangle that covers the screen, each pixel is written once. With models, many surfaces fall on the same pixel. **Which one stays?** The nearest one.

To know it, another image is needed, with the same size, which keeps the depth of what is already drawn. It is the **depth image**. Look at one pixel where three surfaces fall:

| Order | Surface | Its distance | What is stored | Result |
| --- | --- | --- | --- | --- |
| 1 | Mountain | 18 | Nothing | It is written |
| 2 | Blade of the sword | 3.4 | 18 | It is written: it is nearer |
| 3 | Column behind | 7 | 3.4 | It is discarded |

The order does not matter: the nearest one always wins. In {{engine}} you ask for it like this:

:::silknet
```csharp title="ModelPainter.cs" plain=true part=true
        // Of two surfaces, the nearest one stays. Without this, the last one you draw wins.
        var always = new StencilFaceState { Compare = CompareFunction.Always };
        var near = new DepthStencilState { Format = WithDepth, DepthWriteEnabled = true, DepthCompare = CompareFunction.Less, StencilFront = always, StencilBack = always };
```

```csharp title="ModelPainter.cs" plain=true part=true
        foreach (ReadyModel model in readyModels)
        {
            wgpu.RenderPassEncoderSetPipeline(pass, model.Pipeline);
            wgpu.RenderPassEncoderSetVertexBuffer(pass, 0, model.Block, 0, model.Count * MeshData.Numbers * sizeof(float));
            wgpu.RenderPassEncoderDraw(pass, model.Count, 1, 0, 0);
        }
```
:::

:::raylib
```csharp title="ModelPainter.cs" plain=true part=true
        // Of two surfaces, the nearest one stays. Without this, the last one you draw wins.
        Gl.Viewport(w, h);
        Gl.Enable(Gl.DepthTest);
        Gl.DepthMask(true);
        Gl.Clear(Gl.ColorBuffer | Gl.DepthBuffer);

        // All the models receive the same block: the camera, the moon and the two clocks.
        Vector3 moon = MyScene.Moon;
        Gl.Write(data, 1, [.. attack.View, .. attack.Position, moon.X, moon.Y, moon.Z, 0f, attack.Seconds, attack.WorldTime, 1f, 0f]);
        for (int i = 0; i < programs.Length; i++)
        {
            Gl.UseProgram(programs[i]);
            Gl.BindVertexArray(layouts[i]);
            Gl.DrawArrays(Gl.Triangles, vertices[i]);
        }
```
:::

:::xna
```csharp title="ModelPainter.cs" plain=true part=true
        // Of two surfaces, the nearest one stays. Without this, the last one you draw wins.
        device.DepthStencilState = DepthStencilState.Default;
        Vector3 moon = MyScene.Moon;
        for (int i = 0; i < shaders.Length; i++)
        {
            // All the models receive the same values: the camera, the moon and the two clocks.
            EffectParameterCollection settings = shaders[i].Parameters;
            Painter.Write(settings["Data_ViewProjection"], attack.View);
            Painter.Write(settings["Data_CameraPosition"], attack.Position);
            Painter.Write(settings["Data_Moon"], [moon.X, moon.Y, moon.Z, 0f]);
            settings["Data_Time"]?.SetValue(attack.Seconds);
            settings["Data_WorldTime"]?.SetValue(attack.WorldTime);
            settings["Data_Rows"]?.SetValue(-1f);

            shaders[i].CurrentTechnique.Passes[0].Apply();
            device.SetVertexBuffer(vertices[i]);
            device.DrawPrimitives(PrimitiveType.TriangleList, 0, vertices[i].VertexCount / 3);
        }
```
:::

:::unity
```csharp title="Assets/ModelPainter.cs" plain=true part=true
        commands.SetRenderTarget(target);
        commands.ClearRenderTarget(true, true, Color.black);
        System.Numerics.Vector3 moon = MyScene.Moon;
        for (int i = 0; i < materials.Length; i++)
        {
            // All the models receive the same values: the camera, the moon and the two clocks.
            Material material = materials[i];
            Painter.WriteMatrix(material, "Data_View", attack.View);
            material.SetVector("Data_CameraPosition", new Vector4(attack.Position[0], attack.Position[1], attack.Position[2], 1f));
            material.SetVector("Data_Moon", new Vector4(moon.X, moon.Y, moon.Z, 0f));
            material.SetFloat("Data_Time", attack.Seconds);
            material.SetFloat("Data_WorldTime", attack.WorldTime);
            material.SetFloat("Data_Rows", SystemInfo.graphicsUVStartsAtTop ? -1f : 1f);

            // Direct3D, Metal and Vulkan store the depth the other way round in Unity: 1 near and 0 far.
            if (SystemInfo.usesReversedZBuffer) material.SetVector("Data_ViewZ", material.GetVector("Data_ViewW") - material.GetVector("Data_ViewZ"));
            commands.DrawMesh(meshes[i], Matrix4x4.identity, material, 0, 0);
        }
```
:::

:::silknet raylib xna unity
> [!SCENE] alpha
:::

:::godot
> [!SCENE] cameras
:::

:::godot
In Godot you do not ask for that image: each `Camera3D` already has its own. That is why pass 0 is a small 3D scene, with the models and two cameras that look from the same place. One fills the color image. The other fills the distance one:

```gdscript tab="GDScript" title="GodotGame/model_painter.gd"
	for i in 2:
		var image := SubViewport.new()
		image.use_hdr_2d = true
		image.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		var camera := Camera3D.new()
		camera.fov = 45.0
		camera.near = 0.05
		camera.far = 100.0
		camera.current = true
		add_child(image)
		image.add_child(camera)
		_images.append(image)
		_cameras.append(camera)

	# A triangle that covers the image. Its shader turns the depth into distance.
	var own := ShaderMaterial.new()
	own.shader = load("res://distance.gdshader")
	_place(Painter.create_triangle(), own).layers = DISTANCE_LAYER
	_cameras[0].cull_mask &= ~DISTANCE_LAYER
```

```csharp tab="C#" title="GodotGame/ModelPainter.cs" plain=true part=true
        for (int i = 0; i < 2; i++)
        {
            images[i] = new SubViewport { UseHdr2D = true, RenderTargetUpdateMode = SubViewport.UpdateMode.Always };
            cameras[i] = new Camera3D { Fov = 45f, Near = 0.05f, Far = 100f, Current = true };
            AddChild(images[i]);
            images[i].AddChild(cameras[i]);
        }

        // A triangle that covers the image. Its shader turns the depth into distance.
        var fromCamera = new ShaderMaterial { Shader = GD.Load<Shader>("res://distance.gdshader") };
        AddChild(new MeshInstance3D { Mesh = Painter.CreateTriangle(), MaterialOverride = fromCamera, CustomAabb = Everything, Layers = DistanceLayer });
        cameras[0].CullMask &= ~DistanceLayer;
```

A `spatial` material of Godot cannot write the distance in the alpha and be opaque at the same time. The second camera solves it: `distance.gdshader` reads the depth that Godot has already stored and turns it into meters.

```glsl title="GodotGame/distance.gdshader"
shader_type spatial;
render_mode unshaded, fog_disabled, depth_test_disabled, depth_draw_never;

// The distance from the camera to what is seen at each pixel. It comes from the depth that Godot already stored.
uniform sampler2D depth_image : hint_depth_texture, filter_nearest, repeat_disable;

void vertex() {
	POSITION = vec4(VERTEX.xy, 1.0, 1.0);  // a triangle that covers the image
}

void fragment() {
	vec4 point = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2.0 - 1.0, texture(depth_image, SCREEN_UV).x, 1.0);
	float fromCamera = length(point.xyz / point.w);
	ALBEDO = vec3(fromCamera > 50.0 ? 1000.0 : fromCamera);  // the sky is far away: for the passes, there is nothing there
}
```

Then, the shader `Join` puts the two together in a single image: the color of the first and the distance of the second. From there on, the other passes are the usual ones.
:::

:::silknet raylib xna unity
Do not confuse the depth image with the alpha. The first decides which surface stays, and afterwards nobody reads it. The alpha keeps the distance in meters, and passes 1, 2 and 3 read it.
:::

> [!SCENE] base

## The base of your models

The three shaders of the scene do the same at the end of the vertex: take a point of the world to the screen. That goes in a base class, and the three inherit from it:

:::silknet raylib xna
```csharp title="AttackShaders/Model.cs" part=true
public struct ModelData
{
    public mat4 ViewProjection;
    public vec4 CameraPosition;
    public vec4 Moon;          // the direction towards the light of the night
    public float Time;         // the clock of the attack
    public float WorldTime;         // the clock of the world: it never stops
    public float Rows;        // the direction of the height in the images of your engine
}

// The base of the shaders that draw models.
public abstract class Model
{
    [uniform, layout(0, 0)]
    protected ModelData Data;

    protected ModelPixel Place(vec3 point, vec3 normal, vec2 info)
    {
        ModelPixel pixel;
        pixel.Point = point;
        pixel.Normal = normal;
        pixel.Info = info;
        vec4 place = Data.ViewProjection * new vec4(point, 1f);

        // The height goes through Uv, as in Cover: that way, this image has the same direction as the others.
        vec2 uv = InTheImage(new vec2(place.X, place.Y));
        pixel.Screen = new vec4(place.X, (uv.Y * 2f - 1f) * Data.Rows, place.Z, place.W);
        return pixel;
    }

    // From -1 to 1 on the screen, from 0 to 1 in the image.
    private static vec2 InTheImage(vec2 p)
    {
        return new vec2(p.X, p.Y) * 0.5f + 0.5f;
    }
```
:::

:::unity
```csharp title="AttackShaders/Model.cs" part=true
public struct ModelData
{
    public vec4 ViewX;
    public vec4 ViewY;
    public vec4 ViewZ;
    public vec4 ViewW;
    public vec4 CameraPosition;
    public vec4 Moon;          // the direction towards the light of the night
    public float Time;         // the clock of the attack
    public float WorldTime;         // the clock of the world: it never stops
    public float Rows;        // the direction of the height in the images of your engine
}

// The base of the shaders that draw models.
public abstract class Model
{
    [uniform, layout(0, 0)]
    protected ModelData Data;

    protected ModelPixel Place(vec3 point, vec3 normal, vec2 info)
    {
        ModelPixel pixel;
        pixel.Point = point;
        pixel.Normal = normal;
        pixel.Info = info;
        // A matrix times a vector: each number of the result comes from one row.
        vec4 p = new vec4(point, 1f);
        vec4 place = new vec4(dot(Data.ViewX, p), dot(Data.ViewY, p), dot(Data.ViewZ, p), dot(Data.ViewW, p));

        // The height goes through Uv, as in Cover: that way, this image has the same direction as the others.
        vec2 uv = InTheImage(new vec2(place.X, place.Y));
        pixel.Screen = new vec4(place.X, (uv.Y * 2f - 1f) * Data.Rows, place.Z, place.W);
        return pixel;
    }

    // From -1 to 1 on the screen, from 0 to 1 in the image.
    private static vec2 InTheImage(vec2 p)
    {
        return new vec2(p.X, p.Y) * 0.5f + 0.5f;
    }
```
:::

:::godot
```csharp title="AttackShaders/Model.cs" part=true
public struct ModelData
{
    public mat4 ViewProjection;
    public vec4 CameraPosition;
    public vec4 Moon;          // the direction towards the light of the night
    public float Time;         // the clock of the attack
    public float WorldTime;         // the clock of the world: it never stops
    public float Rows;        // the direction of the height in the images of your engine
}

// The base of the shaders that draw models.
public abstract class Model
{
    [uniform, layout(0, 0)]
    protected ModelData Data;

    protected ModelPixel Place(vec3 point, vec3 normal, vec2 info)
    {
        ModelPixel pixel;
        pixel.Point = point;
        pixel.Normal = normal;
        pixel.Info = info;
        vec4 place = Data.ViewProjection * new vec4(point, 1f);

        // The height goes through Uv, as in Cover: that way, this image has the same direction as the others.
        vec2 uv = InTheImage(new vec2(place.X, place.Y));
        pixel.Screen = new vec4(place.X, (uv.Y * 2f - 1f) * Data.Rows, place.Z, place.W);
        return pixel;
    }

    // From -1 to 1 on the screen, from 0 to 1 in the image.
    private static vec2 InTheImage(vec2 p)
    {
        return new vec2(p.X, p.Y) * 0.5f + 0.5f;
    }
```
:::

`Place` does the calculation you already know: the matrix times the point. Then it changes the direction of the height with `Rows`, the number of chapter 23. That way the image of the models has the same direction as the others.

:::godot
In Godot the camera does that calculation for you. When it loads the shader, the painter changes one line: it writes the point into `VERTEX`, and Godot takes it to the screen.
:::

:::unity
Two details of Unity. The matrix travels in four rows, and each number of the result comes from one of them. And with Direct3D, Metal or Vulkan, Unity stores the depth the other way round: 1 near and 0 far. That is why the painter changes `ViewZ` before sending it.
:::

> [!SCENE] clocks

Notice that there are **two clocks**. `Time` is the one of the attack: it waits at 0 and goes back to 0. `WorldTime` is the one of the world, and it does not stop. Without the second one, the snow would stay still in the air until you launched the attack.

> [!SCENE] material

## One shader, three materials

`Temple` draws the ground, the columns, the mountains, the sword and the sky in one go. The eighth number of the vertex tells it what each thing is.

Start with the stone. **What do I want?** Slabs with snow. **Where does the snow stay?** On what looks up. And which number says where a surface looks? The height of its normal:

| Surface | `n.Y` | `smoothstep(0.55, 0.8, n.Y)` |
| --- | --- | --- |
| Side of a column | 0.01 | 0 |
| Slope of a mountain | 0.69 | 0.59 |
| Top of a step | 1 | 1 |

It is the same calculation you used in the terrain of chapter 9 and in the snow of 12. A noise multiplies it, so that some areas of stone remain in view:

```csharp title="AttackShaders/Temple.cs" part=true
    // Stone slabs with snow on top: the snow only stays on what faces upwards.
    private static vec4 Stone(vec3 point, vec3 n)
    {
        vec3 place = point * 1.6f + 0.37f;
        vec3 joint = abs(fract(place) - 0.5f);
        vec3 sides = smoothstep(new vec3(0.465f), new vec3(0.495f), joint) * (1f - smoothstep(new vec3(0.5f), new vec3(0.9f), abs(n)));
        sides = sides * step(length(new vec2(point.X, point.Z)), 12f);    // the mountains have no slabs
        float noise = Noise.Layers(point * 5f, 4);
        float tone = (0.06f + 0.08f * Noise.Random(floor(place)) + 0.1f * noise) * (1f - 0.7f * max(sides.X, max(sides.Y, sides.Z)));
        float snow = smoothstep(0.55f, 0.8f, n.Y) * smoothstep(0.42f, 0.56f, Noise.Layers(point * 1.3f + 7f, 3) + 0.12f * noise);
        vec3 stone = new vec3(0.8f, 0.92f, 1.1f) * tone;

        // Next to the rock of the sword less light arrives and the snow does not settle.
        float hidden = 1f - smoothstep(0.2f, 0.75f, length(new vec2(point.X, point.Z)));
        hidden = hidden * step(point.Y, -0.88f);
        snow = snow * (1f - hidden);
        stone = stone * (1f - hidden * 0.7f);
        vec3 white = new vec3(0.4f, 0.48f, 0.58f);
        return new vec4(mix(stone, white, snow), snow);
    }
```

The metal is shorter. A polished metal has almost no color of its own: it shows what is around it. What is around it is the night, and the night is already a function, `Night`. It is enough to ask it in the direction of the reflection:

```csharp title="AttackShaders/Temple.cs" part=true
            if (pixel.Info.Y > 0.5f && pixel.Point.Y > -0.41f)
            {
                float edge = pow(1f - Saturate(dot(n, v)), 4f);
                float shine = pow(Saturate(dot(n, normalize(moon + v))), 60f);
                vec3 metal = new vec3(0.62f, 0.68f, 0.78f);
                light = metal * (Night(reflect(v * -1f, n), Data.WorldTime) * (0.7f + edge) + cold * (facing * 0.25f + shine * 3f));
            }
```

The sky uses the same function in the direction of the view. Its distance is 1000, and the passes already know that beyond 500 there is nothing to light.

> [!SCENE] jumps

## Growing in jumps

Go back to the word of the sentence. **What is growing in jumps, said with numbers?** That the progress does not rise like the time. It moves for an instant and waits.

Divide the time of the charge into four parts. `a` goes from 0 to 4. Its whole part says which jump you are in, and its decimal part says how far you are inside it:

```csharp title="AttackShaders/Plan.cs" part=true
    // It grows in four jumps: it moves for an instant and waits. 0 at the start, 1 at the end.
    public static float Jumps(float t)
    {
        float a = Progress(t, 0f, 2.9f) * 4f;
        return (floor(a) + smoothstep(0f, 0.3f, fract(a)) * step(a, 3.999f)) / 4f;
    }
```

| Second | `a` | Whole | Decimal | `smoothstep(0, 0.3, decimal)` | `Jumps` |
| --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 0 | 0 |
| 0.11 | 0.15 | 0 | 0.15 | 0.51 | 0.13 |
| 0.22 | 0.3 | 0 | 0.3 | 1 | 0.25 |
| 0.6 | 0.83 | 0 | 0.83 | 1 | 0.25 |
| 0.83 | 1.14 | 1 | 0.14 | 0.47 | 0.37 |
| 2.9 | 4 | 4 | 0 | 0 | 1 |

Between 0.22 and 0.72 seconds nothing happens: the ice waits. Then it makes another jump. The energy uses the square of this curve, so each jump is stronger than the one before: 0.06, 0.25, 0.56 and 1.

**How many shaders do you have to touch so that the circle, the light and the air also go in jumps?** None. They all ask `Plan.Charge`.

> [!SCENE] needles

## The ice needles

There are 34 needles, and each one has seven pieces. They are 238 equal prisms in the list of triangles, all in the same place and with the same size. The only thing that tells them apart is the seventh number, the copy one.

**How does a piece know which needle it belongs to?** With a division:

| Copy | `copy / 7` | Needle | Piece |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 0, the bottom one |
| 6 | 0.86 | 0 | 6, the tip |
| 7 | 1 | 1 | 0 |
| 40 | 5.71 | 5 | 5 |

With the needle number, each one takes from `Chance` its place, its lean, its height and its thickness. It is the idea of `Fragments`, from chapter 21: a different number for each piece, and everything else comes from it.

```csharp title="AttackShaders/Ice.cs" part=true
        float t = Plan.Clock(Data.Time);
        float which = vertex.Uv.X;
        float needle = floor((which + 0.5f) / Pieces);
        float piece = which - needle * Pieces;

        // Where the needle starts and which way it leans: outwards.
        float turn = needle * 2.3999632f + Chance(needle, 1f) * 0.5f;
        float away = 0.5f + 1.35f * sqrt(Chance(needle, 2f));
        vec3 outward = new vec3(cos(turn), 0f, sin(turn));
        vec3 foot = outward * away + new vec3(0f, -0.98f, 0f);
        vec3 axis = normalize(outward * (0.25f + 0.55f * Chance(needle, 3f)) + new vec3(0f, 1f, 0f));

        // The ones far from the center start later.
        float grows = Plan.Jumps(t - (away - 0.5f) * 0.35f);
        float height = (0.35f + Chance(needle, 4f) * Chance(needle, 5f)) * grows;
        float thickness = (0.05f + 0.06f * Chance(needle, 6f)) * sqrt(grows);

        // The piece in its place: the higher, the narrower.
        float h = (piece + vertex.Position.Y) / Pieces;
        vec3 side = normalize(cross(axis, new vec3(0.31f, 0.2f, 0.93f)));
        vec3 front = cross(side, axis);
        float width = thickness * (1f - h);
        vec3 here = axis * (h * height) + (side * vertex.Position.X + front * vertex.Position.Z) * width;
        vec3 center = axis * ((piece + 0.5f) / Pieces * height);
        vec3 n = normalize(side * vertex.Normal.X + front * vertex.Normal.Z + axis * (vertex.Normal.Y + thickness / max(height, 0.01f) * (1f - abs(vertex.Normal.Y))));
```

Look at the line of `grows`. It subtracts time according to the distance to the center, so the outer needles jump a little later. The cold comes out of the sword, and that small delay tells it.

> [!SCENE] fly

### And they break at once

At second 3.3, each piece stops belonging to its needle. **How does something move when it is thrown into the air?** Very fast at first, and less and less, because the air slows it down. At the same time, its weight brings it down.

```csharp title="AttackShaders/Ice.cs" part=true
        // From the impact on, each piece flies on its own. The air slows it down and its weight brings it down.
        float x = max(t - 3.3f, 0f);
        float strength = 1.6f + 3.4f * Chance(which, 7f);
        vec3 leaves = normalize(foot + center - Plan.Origin() + (new vec3(Chance(which, 8f), Chance(which, 9f), Chance(which, 10f)) - 0.5f) * 0.9f);
        vec3 flies = leaves * (strength * (1f - exp(-1.7f * x)) / 1.7f);
        float falls = 2.2f * Chance(which, 11f) * x - 2.4f * x * x;
        vec3 place = foot + center + flies + new vec3(0f, falls, 0f);
        float ground = length(new vec2(place.X, place.Z)) < 2.35f ? -0.88f : -1.03f;
        place = new vec3(place.X, max(place.Y, min(ground, foot.Y + center.Y)), place.Z);
```

This is a piece that leaves with strength 3 and chance 0.5 for going up:

| Seconds since the impact | It has moved away | It has gone up or down |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0.1 | 0.28 | 0.09 |
| 0.5 | 1.01 | -0.05 |
| 1 | 1.44 | -1.3 |
| 2 | 1.71 | It is already on the ground |

However long you wait, it never moves away more than 1.76, which is the strength divided by 1.7. And a `max` keeps it from going through the ground.

> [!SCENE] ice

### Ice you can see through

Ice is almost transparent. But drawing something transparent is expensive and needs a complicated order. **What does the eye need to believe that it is ice?** To see light through it, and to see it in another direction.

The needles are opaque. Instead of looking at what is behind them, they ask `Night` in the direction that the light would have when crossing the ice:

```csharp title="AttackShaders/Ice.cs" part=true
        // Light goes through the ice: what is behind can be seen, but in another direction.
        vec3 view = v * -1f;
        vec3 inside = Night(normalize(view - n * 0.45f), Data.WorldTime);
        vec3 outward = Night(reflect(view, n), Data.WorldTime);
        vec3 blue = new vec3(0.25f, 0.62f, 0.9f);
        vec3 light = blue * (inside * 0.9f + 0.035f) + outward * (0.12f + edge);
        light += pow(Saturate(dot(n, normalize(Three(Data.Moon) + v))), 40f) * 0.8f;

        // The bubbles and the cracks inside keep the energy.
        float vein = Saturate(1f - abs(Noise.Layers(pixel.Point * 9f, 3) * 2f - 1f) * 6f);
        float energy = Plan.Charge(t) * 1.4f + Plan.Hit(t) * 5f + Plan.Heat(t) * 0.25f;
        light += new vec3(0.2f, 0.6f, 1f) * (energy * (0.14f + vein * 0.6f + edge * 0.9f));
```

The veins are the line where a noise is 0.5. There the calculation gives 1, and at the sides it soon goes down to 0. The energy lights them during the charge and leaves them almost white on impact.

> [!SCENE] snow

## Snow that feels the hit

The snow is 420 squares, and it is the idea of `Ashes`, from chapter 22, with another weight. Each snowflake goes down, and when it reaches the ground it starts again at the top. `fract` does that, because it keeps the decimal part:

| `WorldTime` | `0.4 + WorldTime * 0.1` | Decimal | Height: `2.2 - 3.2 * decimal` |
| --- | --- | --- | --- |
| 0 | 0.4 | 0.4 | 0.92 |
| 5 | 0.9 | 0.9 | -0.68 |
| 6 | 1 | 0 | 2.2: at the top again |

When the impact arrives, the hit pushes the snowflakes away. The near ones move more, because the squared distance is in the divisor:

```csharp title="AttackShaders/Snow.cs" part=true
        // The hit pushes it away and then it returns to its path.
        vec3 leaves = center - Plan.Origin();
        float x = max(t - 3.3f, 0f);
        float push = (1f - exp(-5f * x)) * exp(-0.7f * x) * 2.2f;
        center += leaves * (push / (0.6f + dot(leaves, leaves)));
```

It is a small detail, and it joins the attack with the world. An explosion that moves nothing seems drawn on top.

> [!SCENE] frost

## Frost on the ground

Pass 1 takes the place of `AttackMark`. It receives the same and gives the same, so you can change one for the other without touching anything else.

**What do I need?** To know which points of the ground are frozen. With the distance in the alpha you recover the point, and its distance to the center says whether the cold has already arrived:

```csharp title="AttackShaders/Frost.cs" part=true
        // The edge moves forward with the jumps, and the noise keeps it from being a perfect circle.
        float reaches = Plan.Jumps(t) * Settings.Radius * (0.75f + 0.5f * Noise.Layers(new vec3(point.X * 2f, 3f, point.Z * 2f), 3));
        float covers = (1f - smoothstep(reaches - 0.12f, reaches, r)) * step(point.Y, -0.85f) * step(scene.W, 500f) * (1f - Plan.Calm(t));
        if (covers > 0.001f)
        {
            float branches = Branches(new vec2(point.X + point.Y, point.Z + point.Y) * Settings.Detail);
            float front = exp(-abs(r - reaches) * 14f) * Plan.Charge(t);
            float alive = Plan.Charge(t) * 0.5f + Plan.Hit(t) + Plan.Heat(t) * 0.12f;
            vec3 ice = new vec3(0.3f, 0.7f, 1f);
            color = mix(color, new vec3(0.1f, 0.17f, 0.25f), covers * (0.35f + 0.4f * branches));
            color += ice * (covers * (branches * alive + front * 1.5f) * Settings.Shine);
        }
```

**And the branches?** It is the same idea as the veins of the ice: the line where the noise is 0.5. Here three sizes are added. Between one and the next, the point is turned and multiplied by 2, so that the lines do not fall on top of each other:

```csharp title="AttackShaders/Frost.cs" part=true
    // Branches: thin lines where the noise is 0.5, in three sizes.
    private static float Branches(vec2 p)
    {
        float sum = 0f;
        float strength = 0.6f;
        for (int i = 0; i < 3; i++)
        {
            float noise = Noise.Smooth(new vec3(p.X, 4f + (float)i, p.Y));
            sum += (1f - smoothstep(0f, 0.16f, abs(noise - 0.5f))) * strength;
            p = new vec2(p.X * 1.6f - p.Y * 1.2f, p.X * 1.2f + p.Y * 1.6f);
            strength *= 0.7f;
        }
        return clamp(sum, 0f, 1f);
    }
```

![The frozen ground with its branches, the impact with the pieces in the air, and the vapor that remains](../../assets/production/en/ice-detail.jpg)

> [!SCENE] values

## The other passes: only numbers

You already have the scene and the mark. What is missing is done in the list of passes, without opening any shader:

:::godot
```gdscript tab="GDScript" title="GodotGame/attack.gd"
	# 0: your scene. It is not a triangle: it is the models of my_scene.gd.
	{shader = "Temple", models = true, reads = {}, settings = {}},

	# 1, 2 and 3: the attack on top of the scene.
	{shader = "Frost", from = 0.0001, until = 7.8, reads = {Image = 0}, settings = {InverseViewProjection = null, CameraPosition = null,
		Radius = 2.6, Detail = 2.4, Shine = 1.6, Vapor = 0.9}},
	{shader = "AttackLight", from = 0.0001, until = 7.8, reads = {Image = 1}, settings = {InverseViewProjection = null, CameraPosition = null,
		Tint = Vector4(0.22, 0.62, 1, 1), Shine = 3.4, Haze = 0.35, Circle = 4.0}},
	{shader = "ShockWave", from = 3.3, until = 5.0, reads = {Image = 2}, settings = {ViewProjection = null, InverseViewProjection = null, CameraPosition = null,
		Tint = Vector4(0.22, 0.62, 1, 1), Bend = 0.16, Shine = 5.0, Pillar = 10.0}},
```

```csharp tab="C#" title="GodotGame/Attack.cs" plain=true part=true
        // 0: your scene. It is not a triangle: it is the models of MyScene.cs.
        new("Temple") { Models = true },

        // 1, 2 and 3: the attack on top of the scene.
        new("Frost")
        {
            From = 0.0001f, Until = 7.8f,
            Reads = new[] { ("Image", 0) },
            Values = new[] { Inverse, Camera, new Value("Radius", 2.6f), new Value("Detail", 2.4f), new Value("Shine", 1.6f), new Value("Vapor", 0.9f) },
        },
        new("AttackLight")
        {
            From = 0.0001f, Until = 7.8f,
            Reads = new[] { ("Image", 1) },
            Values = new[] { Inverse, Camera, new Value("Tint", 0.22f, 0.62f, 1f, 1f), new Value("Shine", 3.4f), new Value("Haze", 0.35f), new Value("Circle", 4f) },
        },
        new("ShockWave")
        {
            From = 3.3f, Until = 5f,
            Reads = new[] { ("Image", 2) },
            Values = new[] { TheView, Inverse, Camera, new Value("Tint", 0.22f, 0.62f, 1f, 1f), new Value("Bend", 0.16f), new Value("Shine", 5f), new Value("Pillar", 10f) },
        },
```
:::

:::silknet raylib xna
```csharp title="Attack.cs" plain=true part=true
        // 0: your scene. It is not a triangle: it is the models of MyScene.cs.
        new("Temple") { Models = true },

        // 1, 2 and 3: the attack on top of the scene.
        new("Frost")
        {
            From = 0.0001f, Until = 7.8f,
            Reads = new[] { ("Image", 0) },
            Values = new[] { Inverse, Camera, new Value("Radius", 2.6f), new Value("Detail", 2.4f), new Value("Shine", 1.6f), new Value("Vapor", 0.9f) },
        },
        new("AttackLight")
        {
            From = 0.0001f, Until = 7.8f,
            Reads = new[] { ("Image", 1) },
            Values = new[] { Inverse, Camera, new Value("Tint", 0.22f, 0.62f, 1f, 1f), new Value("Shine", 3.4f), new Value("Haze", 0.35f), new Value("Circle", 4f) },
        },
        new("ShockWave")
        {
            From = 3.3f, Until = 5f,
            Reads = new[] { ("Image", 2) },
            Values = new[] { TheView, Inverse, Camera, new Value("Tint", 0.22f, 0.62f, 1f, 1f), new Value("Bend", 0.16f), new Value("Shine", 5f), new Value("Pillar", 10f) },
        },
```
:::

:::unity
```csharp title="Assets/Attack.cs" plain=true part=true
        // 0: your scene. It is not a triangle: it is the models of MyScene.cs.
        new("Temple") { Models = true },

        // 1, 2 and 3: the attack on top of the scene.
        new("Frost")
        {
            From = 0.0001f, Until = 7.8f,
            Reads = new[] { ("Image", 0) },
            Values = new[] { Inverse, Camera, new Value("Radius", 2.6f), new Value("Detail", 2.4f), new Value("Shine", 1.6f), new Value("Vapor", 0.9f) },
        },
        new("AttackLight")
        {
            From = 0.0001f, Until = 7.8f,
            Reads = new[] { ("Image", 1) },
            Values = new[] { Inverse, Camera, new Value("Tint", 0.22f, 0.62f, 1f, 1f), new Value("Shine", 3.4f), new Value("Haze", 0.35f), new Value("Circle", 4f) },
        },
        new("ShockWave")
        {
            From = 3.3f, Until = 5f,
            Reads = new[] { ("Image", 2) },
            Values = new[] { TheView, Inverse, Camera, new Value("Tint", 0.22f, 0.62f, 1f, 1f), new Value("Bend", 0.16f), new Value("Shine", 5f), new Value("Pillar", 10f) },
        },
```
:::

One color is left. In the attack of the dragon, the light ended in orange because the stone was hot. That orange was written inside `AttackLight`. Now it asks: `Plan.Ending()`. **When a number talks about the idea, its place is `Plan`.** That way the next attack does not touch that shader.

> [!SCENE] yours

## Put your model

Now it is your turn. Export your model from Blender with **File > Export > Wavefront (.obj)**. Check **Normals** and **Triangulated Mesh**, and choose **Y** in **Up Axis**.

:::silknet raylib xna
Save it in the `Game` folder with the name `sword.obj`, in the place of the one there.
:::

:::unity
Save it as `Assets/Resources/sword.txt`. With `.txt`, Unity treats it as a text and `MeshData.Obj` can read it.
:::

:::godot
Save it in `GodotGame` with the name `sword.txt`. With `.txt`, Godot treats it as a text. When you export the game, write `*.txt` in **Resources > Filters to export non-resource files**, so that the file goes inside.
:::

Then adjust three numbers in `MyScene`: where its foot is, the size and the turn.

:::godot
```gdscript tab="GDScript" title="GodotGame/my_scene.gd"
	# Your model.
	mesh.obj(sword, Vector3(0, -0.94, 0), 1.75, 0.5, METAL)
```

```csharp tab="C#" title="GodotGame/MyScene.cs" plain=true part=true
        // Your model.
        mesh.Obj(sword, new Vector3(0f, -0.94f, 0f), 1.75f, 0.5f, Metal);
```
:::

:::silknet raylib xna
```csharp title="MyScene.cs" plain=true part=true
        // Your model.
        mesh.Obj(sword, new Vector3(0f, -0.94f, 0f), 1.75f, 0.5f, Metal);
```
:::

:::unity
```csharp title="Assets/MyScene.cs" plain=true part=true
        // Your model.
        mesh.Obj(sword, new Vector3(0f, -0.94f, 0f), 1.75f, 0.5f, Metal);
```
:::

| What you see | What you change |
| --- | --- |
| It is huge or you cannot see it | The size: 1.75 multiplies the measures of the file |
| It is sunk or it floats | The second number of the foot |
| It looks to another side | The turn, in radians: 3.14 is half a turn |
| It seems made of flat faces | Export with smooth normals |
| The light comes out of another place | `Plan.Origin` |
| The lower part is stone | The -0.41 of `Temple`: below it, the model is rock |

This scene has 10,900 triangles. A model of 50,000 is fine too. But the vertex shader works once for each corner of each triangle, so measure pass 0 after changing it.

> [!SCENE] check

## Before you call it finished

An attack is ready when all these answers are "yes". Each one is checked with something you already have:

| Question | How you check it | Chapter |
| --- | --- | --- |
| Is it understood without sound and without an explanation? | Show it to someone and ask what happened | 19 |
| Does everything come from the same point and with the same color? | Look for numbers of position and color outside `Plan` | 19 |
| Is the hit more noticeable than the charge? | Stop the time at 3.1 and at 3.4 | 21 |
| Does it fit in the budget? | The total of milliseconds, at the most expensive moment | 24 |
| Does it have a cheap version? | The four quality levels | 24 |
| Are all the images clean? | `V` and `B`: no blue and no pink in any pass | 25 |
| Does it look right when the size of the window changes? | Drag a corner | 23 |
| Does everything go back to its place? | Compare second 7.9 with 0 | 22 |

> [!SCENE] try

## Challenges

1. **Your own.** Write a sentence, answer the three questions and make your attack. Start with `Plan`, go on with the numbers of the list and leave the new shaders for the end.
2. Make the far needles break a little later than the near ones. Which number do you have to subtract from `t`, and in which line?
3. Change `Jumps` so that there are six jumps instead of four. Three numbers change. Which ones? Is the attack easier or harder to understand?
4. A fire attack needs hot air, which rises and bends the image. Which pass of the list already knows how to bend the image? What would you ask `Plan`?

## Explain it

Explain why `ShockWave` works in both attacks without changing a line, and what would have to happen for it to stop working.

> [!SCENE] end

## What you know how to do

You started with a color on the screen. Now you can go all this way:

1. Write an idea in one sentence, and take from it a point, a color and a time.
2. Turn each word into a curve or a calculation.
3. Ask "and what do I need for that?" until you reach something you already know how to do.
4. Share the work among passes, where each one receives an image and gives another.
5. Take it to an engine, measure it and find what fails.

The effect you want to make tomorrow is not in this tutorial. The way to reach it is.
