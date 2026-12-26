title: Fire Fan | Abanico de fuego
model: fan-fire
loop: 2

== surface FireFan | Living fire | Fuego vivo
palette: #0d0302 #6e0802 #d91c02 #ff5a00 #ffb21c
controls: Intensity=0.8 Intensity|Intensidad, Char=0.5 Charring|Carbonizado

float Flame(float3 p, float t)
{
    float x = p.X;
    float y = p.Y + 0.45f;
    float r = sqrt(x * x + y * y);
    float a = atan2(x, y);
    float warp = Noise3(float3(a * 3f, r * 3f - t * 6f, p.Z * 3f), 6f) - 0.5f;
    return Fbm3(float3(a * 6.5f + warp * 2.2f, r * 2.5f - t * 5f, p.Z * 2f), 5f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float f = Flame(p, t);
    float heat = saturate((f - lerp(0.42f, 0.54f, P.Char)) * 3.8f + 0.3f);
    float4 skin = BaseColor(uv);
    float grain = (skin.X + skin.Y + skin.Z) * 0.333f;

    float4 coal = Ramp(0f) * (0.6f + grain * 1.6f);
    float spark = Noise3(float3(p.X * 16f, p.Y * 16f - t * 8f, p.Z * 16f), 8f);
    coal = Mix(coal, Ramp(0.3f), saturate((spark - 0.66f) * 5f) * 0.7f);

    float4 fire = Ramp(saturate(heat * 1.02f));
    fire = fire * (0.86f + grain * 0.55f);
    float amount = smoothstep(0.08f, 0.42f, heat) * saturate(P.Intensity * 1.6f);
    float4 original = skin * Light(n);
    float4 burnt = Mix(original, coal, saturate(P.Intensity * 1.5f));
    float4 color = Mix(burnt, fire, amount);
    color.W = 1f;
    return color;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float wave = Noise3(float3(p.X * 4f, p.Y * 4f - t * 8f, p.Z * 4f), 8f) - 0.5f;
    float reach = saturate((p.Y + 0.35f) * 1.2f);
    return float3(wave * 0.025f, wave * 0.035f, 0f) * (reach * P.Intensity);
}

== shell FireFanFlameTongues add all | Flame tongues | Lenguas de fuego
palette: #1a0200 #7a0802 #d91c02 #ff5a00 #ffa316
controls: Intensity=0.75 Intensity|Intensidad, Height=0.6 Height|Altura

float Tongue(float3 p, float t)
{
    float x = p.X;
    float y = p.Y + 0.45f;
    float r = sqrt(x * x + y * y);
    float a = atan2(x, y);
    float sway = Noise3(float3(a * 2f, r * 2f - t * 4f, 1.7f), 4f) - 0.5f;
    float f = Fbm3(float3(a * 7f + sway * 2.5f, r * 1.3f - t * 4f, p.Z * 1.5f), 4f);
    return saturate((f - 0.44f) * 3.6f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float heat = Tongue(p, t);
    float x = p.X;
    float y = p.Y + 0.45f;
    float r = sqrt(x * x + y * y);
    float4 color = Ramp(saturate(0.2f + heat * 0.75f));
    float reach = smoothstep(0.25f, 0.8f, r) * smoothstep(-0.05f, 0.25f, y);
    color.W = saturate(heat * 1.2f) * reach * P.Intensity * 0.85f;
    return color;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float heat = Tongue(p, t);
    float x = p.X;
    float y = p.Y + 0.45f;
    float r = sqrt(x * x + y * y);
    float reach = smoothstep(0.35f, 1.05f, r) * smoothstep(-0.05f, 0.35f, y);
    float3 dir = normalize(float3(x, y + 0.7f, 0f) + float3(0f, 0.001f, 0f));
    float rise = heat * reach * lerp(0.06f, 0.28f, P.Height);
    float flick = sin(t * 18.849556f + p.Y * 11f + p.X * 7f) * 0.025f * heat * reach;
    return dir * rise + float3(flick, 0f, 0f) + n * 0.012f;
}
