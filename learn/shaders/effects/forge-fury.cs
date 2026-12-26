title: Forge Fury | Furia de la forja
model: warrior
loop: 4

== surface ForgeFury | Molten metal | Metal fundido
palette: #2a0805 #a82408 #ff6a10 #ffb545 #fff4dc
controls: Intensity=0.75 Intensity|Intensidad, Seams=0.7 Seam glow|Brillo de las juntas, Embers=0.7 Cape embers|Brasas de la capa

float Lum(float4 c)
{
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float Beat(float3 p, float t)
{
    float wave = 0.5f + 0.5f * sin(t * 12.56637f - p.X * 1.6f - p.Y * 1.2f);
    return wave * wave * (3f - 2f * wave);
}

float Sparks(float3 p, float t)
{
    float sway = sin(p.Y * 9f + t * 6.2831853f) * 0.35f;
    float3 q = float3(p.X * 21f + sway, p.Y * 21f - t * 8f, p.Z * 21f);
    float3 cell = float3(floor(q.X), floor(q.Y), floor(q.Z));
    float3 id = float3(cell.X, Wrap(cell.Y, 8f), cell.Z);
    float h = Hash(id);
    float k = Hash(id + float3(17f, 31f, 7f));
    float3 center = float3(0.35f + 0.3f * h, 0.35f + 0.3f * k, 0.5f);
    float d = length(q - cell - center);
    float twinkle = 0.6f + 0.4f * sin((t * 2f + k) * 6.2831853f);
    return saturate(1f - d / 0.38f) * step(0.45f, h) * twinkle;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 skin = BaseColor(uv);
    float lum = Lum(skin);
    float high = max(skin.X, max(skin.Y, skin.Z));
    float low = min(skin.X, min(skin.Y, skin.Z));
    float red = max(skin.X, 0.02f);
    float warm = (skin.Y - skin.Z) / red;

    float hx = (p.X - 0.12f) / 0.21f;
    float hy = (p.Y - 0.58f) / 0.26f;
    float body = smoothstep(0.85f, 1.25f, sqrt(hx * hx + hy * hy));
    float smoke = (1f - smoothstep(-0.25f, -0.15f, p.X)) * smoothstep(0.36f, 0.42f, p.Y);

    float metal = (1f - smoothstep(0.17f, 0.34f, (high - low) / (high + 0.03f))) * body * (1f - smoke);
    float cape = smoothstep(0.42f, 0.6f, 1f - skin.Y / red) * (1f - smoothstep(0.07f, 0.17f, warm)) * body;
    float lamp = smoothstep(0.35f, 0.55f, warm) * smoothstep(0.45f, 0.65f, skin.X) * body;

    float e = 0.004f;
    float around = Lum(BaseColor(uv + float2(e, 0f))) + Lum(BaseColor(uv - float2(e, 0f)));
    around = around + Lum(BaseColor(uv + float2(0f, e))) + Lum(BaseColor(uv - float2(0f, e)));
    float groove = saturate((around * 0.25f - lum) * 14f);
    float seam = saturate(groove + 0.6f * (1f - smoothstep(0.05f, 0.15f, lum)));

    float beat = Beat(p, t);
    float flow = Fbm3(float3(p.X * 4f, p.Y * 4f - t * 4f, p.Z * 4f), 4f);
    float cannon = 1f - smoothstep(-0.5f, -0.2f, p.X);
    float plate = smoothstep(0.32f, 0.68f, flow) * 0.5f + 0.1f + cannon * 0.22f;
    float heat = plate * (0.55f + 0.6f * beat);
    heat = heat + seam * P.Seams * (0.4f + 0.45f * beat);
    heat = saturate(heat * lerp(0.6f, 1.2f, P.Intensity));

    float light = Light(n);
    float4 color = skin * light;
    float power = saturate(P.Intensity * 1.6f);
    float4 molten = Ramp(heat) * (0.75f + saturate(lum * 1.6f) * 0.4f + 0.15f * light);
    color = Mix(color, molten, metal * smoothstep(0.08f, 0.5f, heat) * 0.92f * power);
    color = color + Ramp(0.5f) * (metal * Fresnel(p, n) * (0.1f + 0.25f * beat) * power);

    float veil = Fbm3(float3(p.X * 5f, p.Y * 5f - t * 5f, p.Z * 5f), 5f);
    float patch = Noise3(float3(p.X * 3f + 9f, p.Y * 3f - t * 3f, p.Z * 3f), 3f);
    float vein = saturate(1f - abs(veil - 0.5f) * 26f) * smoothstep(0.4f, 0.65f, patch);
    float spark = Sparks(p, t);
    float ember = cape * P.Embers * power;
    color = color + Ramp(0.35f + 0.25f * vein) * (vein * 0.8f * ember);
    color = color + Ramp(0.5f + 0.45f * spark) * (saturate(spark * 1.8f) * 1.2f * ember);
    color = color + Ramp(0.25f) * (smoothstep(0.45f, 0.75f, patch) * 0.25f * ember);

    color = color + Ramp(0.65f) * (lamp * (0.15f + 0.55f * beat) * power);
    color.W = 1f;
    return color;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float power = saturate(P.Intensity * 1.6f);

    float cannon = (1f - smoothstep(-0.55f, -0.2f, p.X)) * smoothstep(-0.1f, 0.15f, p.Y);
    float3 swell = (p - float3(-0.45f, 0.2f, 0.15f)) * (cannon * Beat(p, t) * 0.07f);

    float cloth = (1f - smoothstep(-0.35f, -0.05f, p.Z)) * (1f - smoothstep(-0.5f, 0.3f, p.Y));
    float wave = sin(p.X * 5f + p.Y * 6f - t * 12.56637f);
    float3 flutter = float3(0.008f * wave, 0f, 0.028f * wave) * cloth;
    return (swell + flutter) * power;
}
