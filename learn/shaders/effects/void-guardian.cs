title: Void Guardian | Guardián del vacío
model: warrior
loop: 4

== surface VoidGuardian | Midnight armor | Armadura de medianoche
palette: #07040f #2a1458 #8038ff #d49aff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Trim=0.65 Light trim|Filos de luz, Energy=0.6 Energy|Energía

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

float Stars(float3 p, float freq, float amount)
{
    float3 d = Eye(p) * freq + p * (freq * 0.22f);
    float3 c = floor(d);
    float h = Hash(c);
    if (h > amount) return 0f;
    float k = h / amount;
    float3 o = float3(0.3f + 0.4f * frac(k * 13.7f), 0.3f + 0.4f * frac(k * 31.3f), 0.3f + 0.4f * frac(k * 71.9f));
    float s = 0.06f + 0.16f * frac(k * 5.3f) * frac(k * 5.3f);
    float dist = distance(d - c, o);
    return smoothstep(s, s * 0.2f, dist) * (0.55f + 0.45f * sin((P.Phase * floor(1f + 3f * frac(k * 9.1f)) + k * 7f) * 6.2831853f));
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
    float4 plate = Ramp(0.05f + lum * 0.22f + shine * 0.1f) * (0.4f + shine * 1.1f) + Ramp(0.95f) * (pow(shine, 4f) * 0.45f);

    float deep = Fbm3(float3(p.X * 4f, p.Y * 4f - t * 2f, p.Z * 4f), 2f);
    float4 cape = Ramp(0.04f + smoothstep(0.4f, 0.75f, deep) * 0.5f) * (0.55f + 0.6f * Light(n)) + Ramp(1f) * (Stars(p, 34f, 0.14f) * 0.9f);
    float4 color = Mix(plate, cape, red);
    float line = smoothstep(0.1f, 0.26f, Edge(uv, 0.0014f)) * (1f - flesh);
    float wave = pow(0.5f + 0.5f * sin((length(p - float3(-0.45f, 0.45f, 0.1f)) * 1.5f - t * 2f) * 6.2831853f), 5f);
    color = color + Ramp(0.55f) * (line * (0.14f + wave) * P.Trim * 1.2f) + Ramp(0.42f) * (wave * 0.22f * P.Energy);
    float4 body = tex * float4(0.86f, 0.78f, 1.05f, 1f) * (Light(n) * 1.25f) + Ramp(0.5f) * (wave * 0.25f * P.Energy);
    color = Mix(color, body, flesh);
    float hot = saturate(plume + smoothstep(0.3f, 0.55f, tex.X - tex.Z) * (1f - flesh));
    color = Mix(color, Ramp(0.62f + 0.3f * wave) * 1.2f, hot);

    float4 made = color + Ramp(0.55f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * 0.8f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float back = smoothstep(0f, -0.2f, p.Z) * smoothstep(0.3f, -0.4f, p.Y);
    return float3(sin((p.Y * 1.2f + t) * 6.2831853f) * 0.016f, 0f, 0f) * (back * P.Intensity);
}

== shell VoidGuardianHexShield add front | Hex shield | Escudo hexagonal
palette: #1a0a4a #4a1ec8 #9a4dff #dcb0ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Grid=0.6 Grid|Panal

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float2 Planar(float3 p, float3 n)
{
    float ax = abs(n.X);
    float ay = abs(n.Y);
    float az = abs(n.Z);
    if (ay > ax && ay > az) return float2(p.X, p.Z);
    if (ax > az) return float2(p.Z, p.Y);
    return float2(p.X, p.Y);
}

float3 Hexa(float2 q)
{
    float ax = q.X - floor(q.X) - 0.5f;
    float ay = q.Y - floor(q.Y / 1.7320508f) * 1.7320508f - 0.8660254f;
    float bx = q.X - 0.5f - floor(q.X - 0.5f) - 0.5f;
    float by = q.Y - 0.8660254f - floor((q.Y - 0.8660254f) / 1.7320508f) * 1.7320508f - 0.8660254f;
    float gx = ax;
    float gy = ay;
    if (bx * bx + by * by < ax * ax + ay * ay)
    {
        gx = bx;
        gy = by;
    }
    float d = max(abs(gx), abs(gx) * 0.5f + abs(gy) * 0.8660254f);
    return float3(0.5f - d, q.X - gx, q.Y - gy);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 h = Hexa(Planar(p, n) * 7f);
    float line = smoothstep(0.09f, 0.02f, h.X);
    float glow = Hash(float3(floor(h.Y * 3f + 50f), 3f, floor(h.Z * 3f + 50f)));
    float blink = pow(0.5f + 0.5f * sin((t + glow) * 6.2831853f), 6f);
    float wave = pow(0.5f + 0.5f * sin((p.Y * 0.8f - t) * 6.2831853f), 8f);
    float rim = pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f);
    float a = rim * 0.75f + line * P.Grid * (0.12f + 0.75f * wave + rim * 0.6f) + blink * 0.16f * P.Grid;
    float4 c = Ramp(0.3f + a * 0.6f);
    c.W = saturate(a * 0.4f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return n * (0.05f * (1f + 0.12f * sin((frac(P.Phase) + p.Y) * 6.2831853f)));
}

== shell VoidGuardianAura add back | Aura | Aura
palette: #0c0428 #3a14a0 #8a3cff #d4a4ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 5f, p.Y * 3.5f - t * 4f, p.Z * 5f), 4f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 2f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.12f + a * 0.36f);
    c.W = saturate(a * 0.7f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 4f, p.Z * 4f), 4f);
    return (n * (0.04f * (0.5f + w)) + float3(0f, 0.03f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
