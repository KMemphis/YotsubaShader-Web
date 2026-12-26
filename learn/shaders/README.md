# Shader examples

The source of the tutorials in the **Shader examples** section. The site builds one page per file, in English and Spanish.

- `effects/<slug>.cs`: the shader, written once in the HLSL style. `lib/shader-code.mjs` adds the vertex and fragment stages and writes the other four styles.
  A file starts with its title, its `model` (the image in `src/static/shaders/before` of the main site, where all the images and videos are) and the seconds of its `loop`, and has one or more layers (`== surface Name | Label | Etiqueta`, `== shell Name add|normal all|front|back | Label | Etiqueta`), each with its palette and controls.
- `notes/<slug>.txt`: the explanation, line by line. `lib/shader-notes.mjs` pairs it with the code and the build fails if a line has no explanation.
- `notes/_shared.txt`: functions used by several effects. `notes/_lines.txt`: single lines that always mean the same.

## Format of the notes

```
summary: one sentence | una frase
idea: how the effect was thought out (can be repeated) | cómo se pensó el efecto
=== Surface 1            function name and number of the layer
# heading | título       starts a step
? why | por qué          the reason for the step
2 text | texto           explains the next 2 lines of code (braces, blank lines and the lines in _lines.txt do not count)
```

Write in plain language: say what the line calculates and why it is needed. No metaphors, comparisons or anecdotes.

`node tools/check-shaders.mjs` compiles every example in the five styles (needs the .NET SDK and the `yotsuba` tool).
