title: Ember Berserker | Berserker de brasas
model: warrior
loop: 3

== surface EmberBerserker | Rage | Furia
palette: #0c0504 #7a1206 #ff4a12 #ffb23a #fff3cc
controls: Intensity=0.8 Intensity|Intensidad, Rage=0.65 Rage|Furia, Heat=0.6 Heat|Calor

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
    float4 tex = BaseColor(uv);
    float lum = Lum(uv);
    float plume = smoothstep(0.4f, 0.46f, p.Y) * smoothstep(-0.27f, -0.33f, p.X);
    float red = smoothstep(0.08f, 0.16f, tex.X - tex.Y) * smoothstep(0.34f, 0.22f, lum);
    float flesh = smoothstep(0.1f, 0.2f, tex.X - tex.Z) * smoothstep(0.3f, 0.4f, lum) * (1f - plume);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.8f)));
    float beat = pow(0.5f + 0.5f * sin(t * 12.566371f), 2f);

    float4 iron = Ramp(0.03f + lum * 0.14f) * (0.5f + shine) + float4(1f, 0.86f, 0.75f, 1f) * (pow(shine, 3f) * 0.35f);
    float seam = smoothstep(0.12f, 0.3f, Edge(uv, 0.0014f));
    float boil = Fbm3(float3(p.X * 8f, p.Y * 8f - t * 4f, p.Z * 8f), 4f);
    iron = iron + Ramp(0.42f + boil * 0.4f) * (seam * smoothstep(0.38f, 0.62f, boil) * P.Heat * 1.3f);

    float fire = Fbm3(float3(p.X * 9f + boil * 2f, p.Y * 6f - t * 5f, p.Z * 9f), 5f);
    float burn = smoothstep(0.36f, 0.72f, fire + smoothstep(0.4f, -0.6f, p.Y) * 0.18f);
    float4 cape = Ramp(0.12f + burn * 0.62f) * (0.45f + burn * 0.75f);
    float4 color = Mix(iron, cape, red);

    float mark = abs(frac(Noise3(float3(p.X * 5f, p.Y * 3.4f, p.Z * 5f) + float3(3f, 3f, 3f), 64f) * 4f) - 0.5f) * 2f;
    float ink = smoothstep(0.78f, 0.86f, mark);
    float4 body = tex * (Light(n) * 1.25f) + Ramp(0.4f) * (0.1f * beat);
    body = Mix(body, Ramp(0.46f + beat * 0.26f) * 1.05f, ink * P.Rage * 1.3f) + Ramp(0.42f) * (smoothstep(0.5f, 0.8f, mark) * 0.35f * P.Rage);
    color = Mix(color, body, flesh);
    float hot = saturate(plume + smoothstep(0.3f, 0.55f, tex.X - tex.Z) * (1f - flesh));
    color = Mix(color, Ramp(0.72f + 0.2f * beat) * 1.2f, hot);

    float4 made = color + Ramp(0.48f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * 0.75f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float back = smoothstep(0f, -0.2f, p.Z) * smoothstep(0.3f, -0.4f, p.Y);
    float w = Noise3(float3(p.X * 5f, p.Y * 5f - t * 4f, p.Z * 5f), 4f) - 0.5f;
    return (n * (w * 0.05f) + float3(sin((p.Y * 1.2f + t) * 6.2831853f) * 0.016f, 0f, 0f)) * (back * P.Intensity);
}

== shell EmberBerserkerFlames add all | Flames | Llamas
palette: #1c0402 #a82606 #ff6a16 #ffc040 #fff4cc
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
    float a = smoothstep(0.5f, 0.76f, f) * smoothstep(-1f, -0.9f, p.Y) * side;
    float4 c = Ramp(0.22f + a * 0.42f);
    c.W = saturate(a * 0.85f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 5f, p.Y * 4f - t * 7f, p.Z * 5f), 7f);
    return n * 0.02f + float3(0.02f * sin((p.Y * 1.5f - t) * 6.2831853f), 0.2f * w * w, 0f) * (0.4f + P.Height);
}

== shell EmberBerserkerEmbers add all | Embers | Pavesas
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
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 8f, q.Z), 8f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
