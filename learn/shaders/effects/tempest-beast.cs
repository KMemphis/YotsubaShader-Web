title: Tempest Beast | Bestia de tempestad
model: beast
loop: 4

== surface TempestBeast | Inner storm | Tormenta interior
palette: #060a1c #1c3a78 #4a9cff #cfeaff #fff2c0
controls: Intensity=0.8 Intensity|Intensidad, Clouds=0.6 Clouds|Nubes, Flash=0.65 Lightning|Relámpagos

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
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

float Bolt(float3 q, float period, float t)
{
    float a = Noise3(float3(q.X * 1.7f + 5f, q.Y * 1.7f - t * period, q.Z * 1.7f), period) - 0.5f;
    float b = Noise3(float3(q.X * 4.3f, q.Y * 4.3f + t * period * 2f, q.Z * 4.3f + 3f), period * 2f) - 0.5f;
    float s = Noise3(float3(q.X + a * 1.5f + b * 0.5f, q.Y + b * 0.8f + t * period, q.Z + a * 1.2f - b * 0.4f), period);
    return abs(s - 0.5f);
}

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.8f)));
    float3 d = p * 3.4f + Eye(p) * 0.8f;
    float warp = Fbm3(float3(d.X, d.Y - t * 2f, d.Z), 2f);
    float cloud = Fbm3(float3(d.X * 2f + warp * 2.6f, d.Y * 2f - t * 3f, d.Z * 2f + warp), 3f);
    float puff = smoothstep(0.42f, 0.7f, cloud);

    float beat = floor(t * 8f);
    float age = frac(t * 8f);
    float3 at = float3(Hash(float3(beat, 1f, 2f)) * 1.4f - 0.7f, Hash(float3(beat, 5f, 3f)) * 0.8f - 0.3f, 0.1f);
    float reach = exp(-length(p - at) * 4.6f);
    float flash = reach * exp(-age * 3.2f) * (0.7f + 0.3f * step(0.5f, frac(age * 4f))) * P.Flash;
    float bolt = Bolt(p * 5f + float3(beat * 0.37f, 0f, 0f), 3f, 0f);
    float line = (exp(-bolt * 85f) + exp(-bolt * 16f) * 0.25f) * saturate(0.35f + flash * 2.4f);

    float4 color = Ramp(0.02f + puff * 0.4f * P.Clouds) * (0.5f + 0.7f * Light(n)) + Ramp(0.5f) * (pow(shine, 3f) * 0.5f);
    color = color + Ramp(0.6f) * (flash * (0.2f + puff * puff * 0.9f)) + Ramp(0.9f) * (line * 1.5f);
    float hot = smoothstep(0.12f, 0.35f, tex.X - max(tex.Y, tex.Z));
    color = Mix(color, Ramp(0.9f), hot * 0.9f);

    float4 made = color + Ramp(0.55f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * (0.6f + flash));
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 3f, p.Z * 4f), 3f);
    return n * ((w - 0.4f) * 0.03f * P.Clouds * P.Intensity);
}

== shell TempestBeastCharge add back | Charge | Carga
palette: #06142c #1f5fc0 #5fb4ff #d0ecff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 6f, p.Y * 4.2f - t * 5f, p.Z * 6f), 5f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 1.8f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.15f + a * 0.38f);
    c.W = saturate(a * 0.8f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 5f, p.Z * 4f), 5f);
    return (n * (0.045f * (0.5f + w)) + float3(0f, 0.05f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}

== shell TempestBeastLowClouds normal all | Low clouds | Nubes bajas
palette: #10182a #2a3c58 #4c6888 #8fb0d0 #d6ecff
controls: Intensity=0.8 Intensity|Intensidad, Density=0.6 Density|Densidad

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 3f, p.Y * 3f - t * 3f, p.Z * 3f), 3f);
    float f = Fbm3(float3(p.X * 5f + warp * 1.6f, p.Y * 4f - t * 3f, p.Z * 5f + warp), 3f);
    float facing = abs(dot(n, Eye(p)));
    float a = smoothstep(0.48f, 0.78f, f) * smoothstep(0f, 0.55f, facing) * smoothstep(0.1f, -0.45f, p.Y);
    float4 c = Ramp(0.15f + f * 0.45f);
    c.W = saturate(a * 0.55f * (0.4f + P.Density)) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 3.5f, p.Y * 3.5f - t * 3f, p.Z * 3.5f), 3f);
    return n * (0.03f * (0.4f + w)) + float3(0f, 0.06f * w * w, 0f);
}
