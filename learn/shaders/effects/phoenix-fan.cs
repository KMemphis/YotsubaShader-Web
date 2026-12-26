title: Phoenix Fan | Abanico del fénix
model: fan
loop: 3

== surface PhoenixFan | Burning plumage | Plumaje ardiente
palette: #1c0308 #a8120c #ff5a0f #ffb52e #fff3c4
controls: Intensity=0.8 Intensity|Intensidad, Heat=0.6 Heat|Calor, Filigree=0.7 Filigree|Filigrana

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float Edge(float2 uv, float w)
{
    float a = Lum(uv + float2(w, 0f)) - Lum(uv - float2(w, 0f));
    float b = Lum(uv + float2(0f, w)) - Lum(uv - float2(0f, w));
    return sqrt(a * a + b * b);
}

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float3 Carve(float3 n, float2 uv, float amount)
{
    float w = 0.0012f;
    float a = Lum(uv + float2(w, 0f)) - Lum(uv - float2(w, 0f));
    float b = Lum(uv + float2(0f, w)) - Lum(uv - float2(0f, w));
    float3 side = normalize(cross(n, float3(0.13f, 0.98f, 0.17f)));
    float3 up = cross(side, n);
    return normalize(n - side * (a * amount) + up * (b * amount));
}

float RoomLight(float3 r)
{
    float sky = 0.10f + 0.28f * smoothstep(-0.3f, 0.9f, r.Y);
    float key = smoothstep(0.62f, 0.86f, dot(r, normalize(float3(0.55f, 0.65f, 0.62f))));
    float strip = smoothstep(0.17f, 0.05f, abs(r.X + 0.62f)) * smoothstep(-0.5f, 0.1f, r.Y);
    float low = smoothstep(0.12f, 0.02f, abs(r.Y + 0.32f)) * 0.28f;
    return sky + key * 0.95f + strip * 0.6f + low;
}

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float2 d = float2(p.X, p.Y + 0.62f);
    float reach = saturate(length(d) / 1.42f);
    float angle = atan2(d.X, d.Y);
    float lines = Edge(uv, 0.0015f);
    float lum = Lum(uv);

    float barb = 0.5f + 0.5f * sin(angle * 150f + sin(reach * 26f) * 1.6f);
    float warp = Noise3(float3(angle * 5f, reach * 4f - t * 4f, p.Z * 4f), 4f);
    float flame = Fbm3(float3(angle * 11f + warp * 1.4f, reach * 7f - t * 8f, p.Z * 6f), 8f);
    float heat = reach * 0.62f + (flame - 0.5f) * 0.75f + barb * 0.07f + (P.Heat - 0.6f) * 0.5f;
    float coal = smoothstep(0.62f, 0.3f, flame + reach * 0.25f);
    float4 feather = Ramp(saturate(0.12f + heat * 0.85f)) * (0.55f + 0.65f * saturate(heat + 0.35f));
    feather = Mix(feather, Ramp(0.06f) * (0.8f + 0.5f * barb), coal * 0.8f);

    float3 c = Carve(n, uv, 2.2f);
    float shine = RoomLight(reflect(-Eye(p), c));
    float gold = smoothstep(0.1f, 0.26f, lines + lum * 0.22f) * P.Filigree;
    float4 metal = Ramp(0.62f + shine * 0.22f) * (0.3f + shine * 0.85f);
    float glint = smoothstep(0.06f, 0f, abs(frac(reach * 0.8f - t) - 0.5f));
    float4 color = Mix(feather, metal, gold * 0.85f) + Ramp(0.95f) * (glint * (0.25f + gold * 0.75f) * 0.6f);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float reach = saturate(length(float2(p.X, p.Y + 0.62f)) / 1.42f);
    float sway = sin((t + p.X * 0.35f) * 6.2831853f) * 0.02f + sin((t * 2f - reach) * 6.2831853f) * 0.008f;
    return float3(0f, 0f, sway * reach * reach * P.Intensity);
}

== shell PhoenixFanTonguesOfFire add all | Tongues of fire | Lenguas de fuego
palette: #2a0402 #b01c06 #ff6a10 #ffc244 #fff2c0
controls: Intensity=0.8 Intensity|Intensidad, Height=0.6 Height|Altura

float3 Lift(float3 p)
{
    float t = frac(P.Phase);
    float2 d = float2(p.X, p.Y + 0.62f);
    float reach = saturate(length(d) / 1.42f);
    float a = Noise3(float3(p.X * 6f, p.Y * 5f - t * 6f, p.Z * 6f), 6f);
    float push = reach * reach * (0.05f + 0.3f * a * a) * P.Height;
    return float3(d.X * push * 0.6f, push + d.Y * push * 0.3f, 0.02f * sin(p.X * 9f + t * 6.2831853f));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float reach = saturate(length(float2(p.X, p.Y + 0.62f)) / 1.42f);
    float warp = Noise3(float3(p.X * 6f, p.Y * 5f - t * 6f, p.Z * 6f), 6f);
    float f = Fbm3(float3(p.X * 10f + warp, p.Y * 5f - t * 9f, p.Z * 10f), 9f);
    float a = smoothstep(0.46f, 0.74f, f + reach * 0.16f) * smoothstep(0.35f, 0.95f, reach);
    float4 c = Ramp(0.3f + a * 0.55f);
    c.W = a * 0.7f * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Lift(p);
}

== shell PhoenixFanSparks add all | Sparks | Chispas
palette: #3a0c02 #c23a06 #ff8a1e #ffd070 #fff6dc
controls: Intensity=0.8 Intensity|Intensidad, Amount=0.5 Amount|Cantidad

float Embers(float3 q, float period, float amount)
{
    float3 c = floor(q);
    float3 f = q - c;
    float h = Hash(float3(c.X, Wrap(c.Y, period), c.Z));
    if (h > amount) return 0f;
    float k = h / amount;
    float3 o = float3(0.28f + 0.44f * frac(k * 13.7f), 0.28f + 0.44f * frac(k * 31.3f), 0.28f + 0.44f * frac(k * 71.9f));
    float size = 0.1f + 0.17f * frac(k * 5.3f);
    float d = distance(f, o);
    return smoothstep(size, size * 0.25f, d) + 0.35f * smoothstep(size * 1.7f, 0f, d);
}

float3 Away(float3 p, float3 n)
{
    return n * 0.1f + float3(0f, 0.1f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 12f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 9f, q.Z), 9f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
