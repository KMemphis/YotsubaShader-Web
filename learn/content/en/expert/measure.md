---
title: Measure before you change
summary: How many milliseconds you have, what each pass costs and how to find out where the problem is.
order: 26
---

**The problem:** the game is slow. The first thing you want to do is change the shader that looks most complicated. Many times it is not the guilty one.

This is the rule of the last three chapters: **measure, change one thing, measure again.**

## How much time you have

| Frames per second | Time per frame |
| --- | --- |
| 30 | 33.3 ms |
| 60 | 16.7 ms |
| 120 | 8.3 ms |

**Everything** has to fit in that time: shadows, scene, effects, interface. An effect that uses 4 ms at 60 frames per second takes a quarter of it.

Use milliseconds, never frames per second. Going from 60 to 50 looks the same as going from 200 to 190. It is not:

| Change | Real cost |
| --- | --- |
| From 200 to 190 | 0.26 ms |
| From 60 to 50 | 3.3 ms |

## Look at the time of each pass

The Shader Viewer shows the GPU milliseconds beside each pass. With the final scene you can see which part weighs the most.

1. Open the scene from chapter 25 and press play.
2. Look at the time of each pass.
3. Make the window twice as large. Which passes go up and which do not?

![The milliseconds of each pass in the Shader Viewer](../../assets/expert/en/see-measure.mp4)

> The time changes a little on every frame. Wait a few seconds and look at the value that repeats the most. Close other programs that use the GPU.

## Find the cause with three tests

You do not need to understand the shader to know what is holding it back. Change one thing and look at the time:

| Test | If the time goes down a lot | Then the problem is |
| --- | --- | --- |
| Cut the resolution in half | To a quarter | ⟦Fragment⟧: too much work per pixel |
| Replace the textures with 1 × 1 ones | Quite a lot | The texture reads |
| Use a model with few triangles | Quite a lot | ⟦Vertex⟧, or very small triangles |
| None of them changes anything | Not at all | The GPU is waiting for the processor |

The last row surprises many people. If the processor takes 20 ms to prepare the frame, it does not matter whether your shader takes 2 ms or 1 ms.

## Draw the cost

A number says **how much**. An image says **where**. In chapter 7, view `1` of `Temple` painted the steps of each ray: blue for few, red for many. You can do the same with any loop:

```csharp
return new vec4(mix(blue, red, used / (float)maximum), 1f);
```

To know how many times the same pixel is painted, return a very dark color with **Blending** at **Add**. Where the image shines, many layers are drawn on top of each other. The particles will surprise you.

## Tools for your game

| Tool | Where |
| --- | --- |
| RenderDoc | Windows, Linux and Android: see each draw step by step |
| Xcode, *Metal Debugger* | Mac and iPhone: cost per line of shader |
| PIX | Windows with Direct3D 12 |
| NVIDIA Nsight and AMD Radeon GPU Profiler | Detailed times for each brand |

Always measure on **the weakest device** the game will be played on. A desktop GPU can hide a problem that is huge on a phone.

## Reason before you go on

1. An effect takes 6 ms at 1920 × 1080 and 1.5 ms at 960 × 540. Where is the work?
2. You improve a pass of 0.4 ms and now it takes half. Your frame takes 20 ms. Was it worth it?
3. You remove all the lights and the time does not change. What do you look at next?

Answers: in the pixels, because there are four times fewer and it takes four times less; hardly, you gained 1 %; the processor, or a pass that does not use lights.

## Explain it yourself

Explain why "it dropped 10 frames per second" does not say whether the change was large or small.
