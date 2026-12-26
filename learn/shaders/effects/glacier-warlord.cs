title: Glacier Warlord | Señor del glaciar
model: warrior
loop: 5

== surface GlacierWarlord | Ice armor | Armadura de hielo
palette: #08204a #2a7ac8 #82d0f4 #dcf5ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Ice=0.65 Ice|Hielo, Frost=0.6 Frost|Escarcha

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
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

float3 Voro(float3 q)
{
    float3 c = floor(q);
    float3 f = q - c;
    float near = 9f;
    float next = 9f;
    float id = 0f;
    for (int i = 0; i < 27; i++)
    {
        int zi = i / 9;
        int yi = (i - zi * 9) / 3;
        int xi = i - zi * 9 - yi * 3;
        float3 o = float3(xi - 1f, yi - 1f, zi - 1f);
        float3 k = c + o;
        float h = Hash(k);
        float3 d = o + float3(h, frac(h * 57.31f), frac(h * 113.7f)) * 0.86f + float3(0.07f, 0.07f, 0.07f) - f;
        float dist = dot(d, d);
        if (dist < near)
        {
            next = near;
            near = dist;
            id = frac(h * 91.17f);
        }
        else if (dist < next) next = dist;
    }
    near = sqrt(near);
    return float3(near, sqrt(next) - near, id);
}

float3 Facet(float3 n, float id, float amount)
{
    float3 tilt = float3(frac(id * 17.13f) - 0.5f, frac(id * 41.7f) - 0.5f, frac(id * 73.9f) - 0.5f);
    return normalize(n + tilt * amount);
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
    float3 cell = Voro(p * 8f);
    float shine = RoomLight(reflect(-Eye(p), Facet(Carve(n, uv, 1f), cell.Z, 0.6f)));
    float pulse = 0.5f + 0.5f * sin((p.Y * 0.8f - t) * 6.2831853f);

    float4 ice = Ramp(0.1f + cell.Z * 0.2f + lum * 0.4f + shine * 0.15f) * (0.42f + shine * 0.85f) + Ramp(0.95f) * (pow(shine, 4f) * 0.65f);
    ice = ice + Ramp(0.6f) * (smoothstep(0.07f, 0.01f, cell.Y) * (0.25f + pulse * 0.4f));
    float drift = Fbm3(float3(p.X * 6f, p.Y * 6f + t * 3f, p.Z * 6f), 3f);
    float4 cape = Mix(Ramp(0.2f), Ramp(0.85f), smoothstep(0.35f, 0.7f, drift)) * (0.35f + 0.75f * Light(n));
    float4 color = Mix(ice, cape, red * 0.9f);

    float grain = Fbm3(p * 15f, 64f);
    float creep = smoothstep(0.62f, 0.44f, grain + pulse * 0.05f - P.Frost * 0.18f + 0.1f);
    float4 skin = tex * float4(0.72f, 0.88f, 1.05f, 1f) * (Light(n) * 1.3f);
    skin = Mix(skin, Ramp(0.78f) * (0.45f + 0.6f * Light(n)), creep * 0.75f);
    color = Mix(color, skin, flesh);
    float snow = smoothstep(0.66f, 0.9f, n.Y + (grain - 0.5f) * 0.6f + P.Frost * 0.1f) * (1f - flesh * 0.8f);
    color = Mix(color, Ramp(0.97f) * (0.7f + 0.35f * Light(n)), snow);
    float hot = saturate(plume + smoothstep(0.3f, 0.55f, tex.X - tex.Z) * (1f - flesh));
    color = Mix(color, Ramp(0.66f + 0.2f * pulse) * 1.15f, hot);

    float4 made = color + Ramp(0.62f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * 0.7f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float high = smoothstep(0.2f, 0.42f, p.Y) * smoothstep(0.12f, 0.25f, abs(p.X));
    float spike = pow(Noise3(p * 13f, 64f), 3.5f);
    float hang = pow(Noise3(float3(p.X * 22f, 2f, p.Z * 22f), 64f), 4f) * saturate(0.1f - n.Y);
    return (normalize(n + float3(0f, 0.8f, 0f)) * (spike * high * 0.26f) + float3(0f, -0.2f * hang, 0f)) * (P.Ice * P.Intensity);
}

== shell GlacierWarlordColdBreath normal all | Cold breath | Aliento helado
palette: #2a5a8a #6fa8d0 #a8d4ee #dff4ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Density=0.6 Density|Densidad

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 3f, p.Y * 3f - t * 4f, p.Z * 3f), 4f);
    float f = Fbm3(float3(p.X * 6f + warp * 1.6f, p.Y * 4.8f - t * 4f, p.Z * 6f + warp), 4f);
    float facing = abs(dot(n, Eye(p)));
    float a = smoothstep(0.5f, 0.8f, f) * smoothstep(0f, 0.55f, facing) * smoothstep(-1f, -0.9f, p.Y);
    float4 c = Ramp(0.35f + f * 0.45f);
    c.W = saturate(a * 0.4f * (0.4f + P.Density)) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 3.5f, p.Y * 3.5f - t * 4f, p.Z * 3.5f), 4f);
    return n * (0.03f * (0.4f + w)) + float3(0f, 0.08f * w * w, 0f);
}

== shell GlacierWarlordSnow add all | Snow | Nieve
palette: #2f78b8 #8fd0f0 #c8ecff #eefaff #ffffff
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
    return n * 0.12f + float3(0f, 0.02f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 14f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.6f, q.Y + t * 5f, q.Z), 5f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.5f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
