---
title: Advanced shaders
summary: 3D models, several textures and mathematics, so you learn to think up and build your own effects with the Shader Viewer.
order: 0
---

In this tutorial you will work with 3D models: a dragon, a sword and a jar. The dragon already stands out, and you will make it legendary. The sword and the jar are ordinary objects, and they will end up special too.

![The iron sword with energy veins, an aura, a magic circle and particles](../../assets/advanced/final-espada.jpg)

But the effects are not the goal. **The goal is that you learn to invent your own.** A copied effect is useful once. Knowing how to reason is always useful: you see an idea, you divide it into parts, you choose the mathematics of each part and you build it.

## What you will learn

- To go from an idea to a shader, with five questions that come back in every chapter.
- To use a small group of mathematical functions and to know what shape each one draws.
- To read several textures of a model and calculate the light with them.
- To move vertices, create noise, dissolve, freeze, protect with a shield and look inside an object.
- To design **one** particle and then multiply it.
- To join several shaders in a single scene.

All the effects are useful in a game. Each chapter says what the effect is for and which value the game changes to control it.

## How the chapters are written

Each chapter starts with what you want to achieve. Then it asks: **what do I need for that?** The answer is one or two smaller pieces. If one of those pieces is also big, we ask the same question about it. When a piece is so small that it explains itself, we write it and go back, until the effect is complete.

That order is also the way of working that you will use with your own ideas.

At the end of each chapter there is a section of **challenges**. Do not skip them: that is where you combine the pieces on your own.

## What you need to know first

You should have finished [Get Started](../get-started/index.md), or know what it explains: what a shader is, what `Vertex` and `Fragment` do, what a UV coordinate is, and how to use `mix`, `clamp` and `smoothstep`.

```buttons
[Start](setup.md)
```
