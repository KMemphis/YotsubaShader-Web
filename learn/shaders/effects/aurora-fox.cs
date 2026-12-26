title: Aurora Fox | Zorro de aurora
model: fox
loop: 6

== surface AuroraFox | Aurora fur | Pelaje de aurora
palette: #3a1a9e #9440f5 #10b5cc #2ef08c #effff8
controls: Intensity=0.75 Intensity|Intensidad, Sparkles=0.65 Snow sparkles|Destellos de nieve, FaceGlow=0.35 Aurora on face|Aurora en la cara

float WhiteMask(float4 skin)
{
    float high = max(skin.X, max(skin.Y, skin.Z));
    float low = min(skin.X, min(skin.Y, skin.Z));
    float saturation = (high - low) / max(high, 0.02f);
    return (1f - smoothstep(0.14f, 0.32f, saturation)) * smoothstep(0.16f, 0.4f, high);
}

float Sparkle(float3 p, float t, float scale)
{
    float3 q = p * scale;
    float3 cell = float3(floor(q.X), floor(q.Y), floor(q.Z));
    float a = Hash(cell);
    float b = Hash(cell + float3(17f, 5f, 31f));
    float c = Hash(cell + float3(41f, 23f, 7f));
    float3 center = cell + float3(0.3f + a * 0.4f, 0.3f + b * 0.4f, 0.3f + c * 0.4f);
    float spot = 1f - smoothstep(0.08f, 0.3f, distance(q, center));
    float turns = 1f + floor(b * 2.99f);
    float pulse = saturate(sin((t * turns + c) * 6.2831853f));
    return spot * pow(pulse, 6f) * step(0.45f, a);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float turn = 6.2831853f;
    float4 skin = BaseColor(uv);
    float light = Light(n);
    float4 lit = skin * light;
    float white = WhiteMask(skin);

    float3 toFace = p - float3(0f, 0.32f, 0.5f);
    float face = 1f - smoothstep(0.2f, 0.42f, length(toFace));
    float body = lerp(0.22f, 1f, smoothstep(-0.62f, -0.42f, p.Y));
    float amount = white * body * lerp(1f, P.FaceGlow, face) * P.Intensity;

    float warp = Fbm3(float3(p.X * 1.8f, p.Y * 1.5f - t * 2f, p.Z * 1.8f), 2f);
    float sway = sin((p.X + p.Z) * 3f + t * turn) * 0.12f;
    float path = p.Y * 1.1f + warp * 1.5f + sway;
    float wave = 0.5f + 0.5f * sin((path - t) * turn);
    float curtain = pow(wave, 2.2f);
    float rays = Noise3(float3(p.X * 13f + warp * 4f, p.Y * 2f - t * 4f, p.Z * 13f), 4f);
    float glow = curtain * (0.55f + 0.75f * rays);

    float hue = 0.5f + 0.5f * sin((p.Y * 0.7f + p.X * 0.45f + warp * 1.3f + t) * turn);
    float4 tint = Ramp(lerp(0.2f, 0.76f, hue));

    float detail = dot(float3(skin.X, skin.Y, skin.Z), float3(0.3f, 0.59f, 0.11f));
    float4 dyed = tint * (detail * (0.35f + 0.75f * light));
    float4 color = Mix(lit, dyed, saturate(amount * (0.7f + 0.45f * curtain)));
    color = color + tint * (glow * amount * (0.25f + 0.6f * detail));
    color = color + tint * (Fresnel(p, n) * amount * 0.3f);

    float stars = Sparkle(p, t, 24f) + Sparkle(p + float3(3.7f, 1.3f, 5.1f), t, 38f) * 0.8f;
    float twinkle = stars * white * lerp(1f, 0.45f, face) * P.Sparkles * 1.6f;
    color = color + Ramp(1f) * twinkle;
    color.W = 1f;
    return color;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float wave = sin((p.Y * 1.1f - t) * 6.2831853f);
    float body = smoothstep(-0.5f, -0.1f, p.Y) * (1f - smoothstep(0.05f, 0.35f, p.Y));
    return float3(p.X, 0f, p.Z) * (wave * body * 0.025f * P.Intensity);
}
