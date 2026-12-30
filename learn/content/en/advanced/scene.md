---
title: Everything together
summary: Combine the shaders in a scene, order the passes and take the result to your game.
order: 20
---

**What you want to achieve:** a complete scene, where each shader does one part.

You will not write new code. You will **compose**: choose which parts to use, in what order and with how much strength.

## The order

Each pass is drawn on top of the previous ones, so the order decides what covers what:

1. The floor: `Seal`.
2. The light around the object: `Aura`.
3. The object: `Veins`, `Galaxy` or `Materialize`.
4. The particles: `Rise`.
5. The image: `Glow` and `Develop`.

Choose `Seal` and add the others in that order with **+**:

![Add the passes one by one on top of the seal](../../assets/advanced/en/see-scene.mp4)

![The passes in the Shader Viewer](../../assets/advanced/en/viewer.jpg)

If you get the order wrong, press the pass in the **Passes** row and move it with the arrows. The eye button removes it for a moment, so you can see what it adds:

![Move a pass with the arrows and hide it with the eye](../../assets/advanced/en/see-order.mp4)

## The sword

| Pass | Model | Drawing |
| --- | --- | --- |
| `Seal` | Rectangle | Add |
| `Aura` | sword.glb | Add, 16 instances, no Depth test |
| `Veins` | sword.glb | No changes |
| `Rise` | Rectangle | Add, 700 instances, no Depth test |
| `Glow` | No changes | No changes |
| `Develop` | No changes | No changes |

![The iron sword with all the effects in motion](../../assets/advanced/espada.mp4)

Compare it with the sword in [Metal and clay](realistic.md). The model is the same, and not a single triangle has been touched.

## The jar

Change `Veins` to `Galaxy` and remove `Aura`. Use orange colors in `Seal` and in `Rise`, because the violet of the galaxy stands out more next to its opposite.

![The clay jar with a galaxy inside](../../assets/advanced/final-vasija.jpg)

## The dragon

The dragon already has a lot of color and a lot of detail. If you set all the effects to the maximum, it disappears under the light. Lower `Charge` to `0.6` and the `Strength` of the aura to `0.4`.

![The dragon with aura, veins, seal and particles](../../assets/advanced/final-dragon.jpg)

**A simple model accepts many effects. A detailed model needs few and soft ones.**

## Time is designed too

A very strong ability does not show everything at once. It has three moments:

| Moment | Duration | What happens |
| --- | --- | --- |
| Announcement | 0.5 s | The seal appears and the particles get closer |
| Hit | 0.1 s | Everything shines, `Wave` starts and the `Strength` of the glow goes up |
| End | 1 s | The light fades slowly and a few particles are left |

The announcement makes the hit look stronger. Without it, the player does not expect it and hardly sees it.

You can rehearse it in the Shader Viewer: the diamond next to each value in **Uniforms** saves a key at that instant. With two keys, the value changes by itself from one to the other.

1. Set `Appear` to `0` and press its diamond. The **Timeline** row appears with the first key.
2. Press a point of that row, further to the right. That is the moment of the second key.
3. Set `Appear` to `1`. The key is saved by itself.
4. Press **Play**.

![Save two keys of Appear and play the result](../../assets/advanced/en/see-keys.mp4)

## Take it to your game

The **Export** button opens the export options:

![Open Export, choose For an engine and the engine](../../assets/advanced/en/see-export.mp4)

- **Image**, **GIF** and **Video** save the result to show it.
- **For an engine** saves the shader for your engine. For Unity, Godot, MonoGame, KNI or FNA you need the plugin of that engine. If it is missing, the Hub tells you, and you install it in **Plugins**.

In the game, your code does the work that the panels do here: it fills `Data` on every frame, changes the values of `Settings`, draws the instances and chooses the blending. The chapters of [Get Started](../get-started/index.md) explain how to connect a shader to your engine.

> [!NOTE]
> These shaders use two uniform buffers: `Data` and `Settings`. MonoGame with Vulkan only accepts one per stage. If you use it, declare in your shader a single structure that contains the fields of both.

## Challenges

1. Make a version of the scene with half of the effects. Is it easier to understand?
2. Design the three moments of an ice ability with the shaders you already have.
