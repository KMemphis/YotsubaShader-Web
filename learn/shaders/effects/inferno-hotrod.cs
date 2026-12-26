title: Inferno Hotrod | Bólido infernal
model: car
loop: 3

== surface InfernoHotrod | Lava and black lacquer | Lava y laca negra
palette: #0a0304 #6a0d04 #ff4a0a #ffb52a #fff6d0
controls: Intensity=0.8 Intensity|Intensidad, Flames=0.65 Painted flames|Llamas pintadas, Heat=0.65 Heat|Calor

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
    float lum = Lum(uv);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 0.8f)));
    float4 lacquer = Ramp(0.02f + lum * 0.05f) + Ramp(0.95f) * (pow(shine, 3f) * 0.42f) + Ramp(0.3f) * (shine * 0.16f);

    float back = (0.95f - p.Z) * 0.55f;
    float tongue = Noise3(float3(p.X * 9f, p.Z * 2.2f + t * 3f, p.Y * 9f), 3f);
    float lick = Noise3(float3(p.X * 7f + 5f, p.Y * 7f, p.Z * 3f + 11f), 64f) * 0.55f + tongue * 0.45f;
    float wave = 0.06f * sin((p.Z * 2f + t * 2f) * 6.2831853f);
    float body = lick + 0.24f + wave - back * 0.9f - 0.12f + (P.Flames - 0.65f) * 0.5f;
    float inside = smoothstep(0.16f, 0.2f, body);
    float line = exp(-abs(body - 0.18f) * 46f);
    float4 fire = Ramp(0.4f + saturate(body - 0.18f) * 0.62f) * (0.6f + shine * 0.5f);
    float4 color = Mix(lacquer, fire, inside) + Ramp(0.62f) * (line * 0.8f);

    float seam = smoothstep(0.16f, 0.34f, Edge(uv, 0.0015f));
    float boil = Fbm3(float3(p.X * 10f, p.Y * 10f - t * 4f, p.Z * 10f), 4f);
    color = color + Ramp(0.48f + boil * 0.2f) * (seam * smoothstep(0.35f, 0.6f, boil) * P.Heat * 1.1f);
    float front = length(float2(p.Z - 0.5f, p.Y + 0.2f));
    float rear = length(float2(p.Z + 0.57f, p.Y + 0.2f));
    float r = min(front, rear);
    float wheel = smoothstep(0.2f, 0.17f, r) * smoothstep(0.22f, 0.27f, abs(p.X));
    float hot = smoothstep(0.17f, 0.02f, r) + 0.4f * exp(-abs(r - 0.15f) * 60f);
    color = color + Ramp(0.42f + hot * 0.35f) * (wheel * hot * P.Heat * 0.9f);
    float low = smoothstep(-0.05f, -0.34f, p.Y);

    float4 made = color + Ramp(0.45f) * (low * 0.12f + pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.45f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    return float3(0f, sin(t * 37.69911f) * 0.002f * smoothstep(-0.15f, 0.1f, p.Y), 0f) * P.Intensity;
}

== shell InfernoHotrodFireTrail add all | Fire trail | Estela de fuego
palette: #1a0402 #a82404 #ff6a12 #ffc040 #fff4cc
controls: Intensity=0.8 Intensity|Intensidad, Height=0.6 Height|Altura

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 4.8f, p.Y * 4f - t * 7f, p.Z * 4.8f), 7f);
    float f = Fbm3(float3(p.X * 8f + warp * 1.3f, p.Y * 4.8f - t * 7f, p.Z * 8f + warp), 7f);
    float side = 1f - 0.55f * saturate(abs(dot(n, Eye(p))));
    float a = smoothstep(0.46f, 0.72f, f) * smoothstep(-0.1f, 0.35f, p.Y) * side;
    float4 c = Ramp(0.22f + a * 0.45f);
    c.W = saturate(a * 0.95f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 5f, p.Y * 4f - t * 7f, p.Z * 5f), 7f);
    return n * 0.02f + float3(0.02f * sin((p.Y * 1.5f - t) * 6.2831853f), 0.2f * w * w, 0f) * (0.4f + P.Height);
}

== shell InfernoHotrodEmbers add all | Embers | Pavesas
palette: #4a0c02 #e03a06 #ff8a1e #ffd070 #fff6dc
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
    return n * 0.1f + float3(0f, 0.04f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 15f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 9f, q.Z), 9f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
