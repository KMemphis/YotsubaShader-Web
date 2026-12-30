---
title: Expert shaders
summary: The techniques that engines and big games use, when to use each one, and how to make everything fast.
order: 0
---

In Get Started you wrote your first shader. In Advanced shaders you learned to turn an idea into a formula. Here you will learn **how the graphics card works inside** and how to use its most powerful tools.

![The scene you will build in this tutorial](../../assets/expert/santuario.jpg)

## What you will be able to do

When you finish, you will be able to:

- look at an effect in any game and explain which techniques it is made with;
- choose the right technique for an idea of your own, and say why you did not choose another;
- calculate things on the graphics card that are not images, with compute shaders;
- measure a slow shader, find the cause and fix it;
- explain all of this to another person.

The last point matters. If you can explain something in simple words, you understand it. That is why every chapter ends with a section called **Explain it yourself**.

## The path

| Part | Chapters | What you learn |
| --- | --- | --- |
| The graphics card | 2 to 4 | What it does at each step, how to draw without a model, and what a pixel knows about its neighbors |
| Distances | 5 to 7 | Shapes, light and endless worlds with a single function |
| Image and depth | 8 to 13 | Mipmaps, early-Z, several outputs, shadows, transparency and relief |
| Compute shaders | 14 to 18 | From the first calculation to lists that thousands of threads fill at once |
| The GPU decides | 19 and 20 | Reading geometry from a buffer and drawing only what is seen |
| Images that remember | 21 to 24 | Ping-pong, fluids, volumes and accumulation |
| The final scene | 25 | Everything together, in an order that makes sense |
| Performance | 26 to 28 | Measuring, knowing what is slow and what to use instead |
| Teaching | 29 | How to check that you have mastered the subject |

## How each chapter is written

1. **The problem.** What you want to do, and why what you already know is not enough.
2. **The idea.** What you need to solve it, divided into small parts.
3. **The numbers.** Which number goes in and which number comes out, in a table.
4. **The shader.** Complete, tested and ready to copy.
5. **See it.** What to do in the Shader Viewer, with a video.
6. **When to use it and when not to.** Every technique has a price.
7. **Challenges** and **Explain it yourself**.

> Do not memorize the code. Always ask yourself two things: **what problem does it solve?** and **what does it cost?** With those two answers you can rebuild any shader.

## What you need to know first

You should have done [Advanced shaders](../advanced/index.md). This tutorial uses these ideas without explaining them again: the ⟦Vertex⟧ and ⟦Fragment⟧ stages, inheritance, `dot`, `smoothstep`, `mix`, `exp`, noise, and the passes of the Shader Viewer.

```buttons
[Start](setup.md)
```
