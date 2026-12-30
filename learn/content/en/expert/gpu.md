---
title: How the graphics card works
summary: Thousands of threads at once, groups of four pixels and a slow memory. Everything else comes from here.
order: 2
---

This chapter has no shader. It has the five ideas that explain every technique in the tutorial. When something looks strange later on, come back here: the reason is almost always one of these five.

## 1. Many threads do the same thing at once

A **thread** is one run of your shader. If the image has 1920 × 1080 pixels, the ⟦Fragment⟧ method runs about two million times per image, once per pixel.

The GPU does not run those calls one by one. It splits them into groups, and **all the threads of a group run the same line at the same time**. Only the numbers are different.

This has an important consequence. Look at this code:

```csharp
if (pixel.Uv.X > 0.5f)
{
    color = ExpensiveCalculation(pixel);
}
```

If only one thread in a group meets the condition, the whole group waits for that thread to finish. An `if` saves work when nearby pixels make the same decision. It saves little when each pixel decides something different.

## 2. Each thread is alone

A pixel cannot ask for the color that another pixel is calculating. Both work at the same time, and that color does not exist yet.

Then how do you make a blur, which mixes a pixel with its neighbors? With two **passes**. The first draws the scene into a texture. The second reads that texture, which is already finished.

Remember this rule, because it appears in almost the whole tutorial: **to read what another thread did, that work must be finished.**

## 3. Pixels are calculated four at a time

There is one small exception. ⟦Fragment⟧ always works in blocks of 2 × 2 pixels. Inside the block, the GPU can **subtract** the value of one pixel from the value of its neighbor. That subtraction is called a **derivative**, and it says how much a number changes from one pixel to the next.

Derivatives make edges smooth, choose mipmaps and calculate normals. Chapter 4 is about them.

They also have a price. If a triangle touches a single pixel of the block, the GPU calculates all four and throws three away. That is why very small triangles are expensive.

## 4. The path of a triangle

| Step | Who does it | What comes out |
| --- | --- | --- |
| Read the vertex data | The GPU, or your shader | Position, normal, UV… |
| ⟦Vertex⟧ | Your shader | Where each vertex lands on the screen |
| Rasterize | The GPU | Which pixels each triangle touches |
| Early depth test | The GPU | Drops the covered pixels |
| ⟦Fragment⟧ | Your shader | The color of each pixel |
| Blend | The GPU | The final color, joined with the one already there |

You do not program the steps of the GPU, but you do configure them. And your shader can stop one of them from working. The early depth test, for example, avoids calculating pixels that nobody will see. In chapter 9 you will check that a single line of code turns it off.

A **compute shader** does not follow this path. It receives no triangles and does not write to the screen: it receives a thread number and writes wherever you tell it to.

## 5. Calculating is fast, reading memory is slow

An addition or a multiplication takes very little time. Reading a texture or a buffer takes much longer, because the data is far from the processor.

The GPU keeps nearby the data it read a moment ago. That small, fast memory is called the **cache**. If the next piece of data is beside the previous one, it is already in the cache. If it is somewhere else, the GPU has to go and get it.

| Read | Speed |
| --- | --- |
| Neighboring pixels of a texture | Good: they are together in memory |
| Random points of a large texture | Bad: each read goes to get data from far away |
| A large texture without mipmaps, seen from far | Bad: many texels are skipped between one pixel and the next |

## The five ideas and what they explain

| Idea | Techniques that come from it |
| --- | --- |
| Many threads do the same thing | Leaving a loop early, avoiding different decisions between neighbors |
| Each thread is alone | Passes, ping-pong, barriers, atomic counters |
| Blocks of 2 × 2 | Smooth edges, mipmaps, flat normals |
| The path of the triangle | Early-Z, drawing order, indirect draw |
| Reading memory is slow | Blur in two lines, half resolution, compact data |

## Reason before you go on

1. A teammate wants each pixel to read the final color of its neighbor in the same pass. Why is that impossible?
2. A model with a million triangles is seen from very far and takes up 100 pixels. What work is being thrown away?
3. One `if` separates the left half of the screen from the right half. Another separates pixels at random. Which one saves more?

The answers: the color of the neighbor does not exist yet; almost all the vertex work, and three of every four pixels in each block; the first one, because almost every group falls entirely on one side.

## Explain it yourself

Explain in your own words, without saying "parallel", why a GPU can calculate two million pixels in a few milliseconds and yet struggles when each pixel does something different.
