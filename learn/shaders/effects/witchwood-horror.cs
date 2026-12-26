title: Witchwood Horror | Horror del bosque brujo
model: treant
loop: 4

== surface WitchwoodHorror | Cursed wood | Madera maldita
palette: #0a0812 #4a1a6a #5ae83a #d8ff6a #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Eyes=0.65 Eyes|Ojos, Vines=0.6 Vines|Enredaderas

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

float2 Planar(float3 p, float3 n)
{
    float ax = abs(n.X);
    float ay = abs(n.Y);
    float az = abs(n.Z);
    if (ay > ax && ay > az) return float2(p.X, p.Z);
    if (ax > az) return float2(p.Z, p.Y);
    return float2(p.X, p.Y);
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
    float red = smoothstep(0.12f, 0.24f, tex.X - tex.Y);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 2f)));
    float4 wood = Ramp(0.03f + lum * 0.16f) * (0.55f + 0.8f * Light(n)) + float4(0.7f, 0.65f, 0.9f, 1f) * (pow(shine, 3f) * 0.24f);

    float bend = Noise3(p * 5f, 64f);
    float coil = abs(frac(atan2(p.Z, p.X) * 0.31831f + p.Y * 2.6f + bend * 0.9f) - 0.5f);
    float vine = smoothstep(0.1f, 0.06f, coil);
    float run = pow(0.5f + 0.5f * sin((p.Y * 1.8f - t * 2f + bend) * 6.2831853f), 3f);
    float4 stem = Ramp(0.22f + bend * 0.08f) * (0.35f + 0.75f * Light(n) + shine * 0.35f) + Ramp(0.52f) * (smoothstep(0.03f, 0.01f, coil) * (0.3f + run));
    float4 color = Mix(wood, stem, vine * P.Vines * 1.5f);

    float2 g = Planar(p, n) * float2(7.5f, 9f);
    float2 f = float2(frac(g.X) - 0.5f, frac(g.Y) - 0.5f);
    float h = Hash(float3(floor(g.X) + 40f, floor(g.Y) + 40f, 8f));
    float blink = smoothstep(0f, 0.12f, frac(t + h * 5f)) * smoothstep(1f, 0.86f, frac(t + h * 5f));
    float lid = 0.26f * blink * (1f - f.X * f.X * 8f);
    float shape = smoothstep(lid, lid - 0.05f, abs(f.Y)) * step(abs(f.X), 0.34f) * step(0.66f, h) * step(0.03f, lid);
    float iris = smoothstep(0.24f, 0.2f, length(f));
    float slit = smoothstep(0.05f, 0.025f, abs(f.X)) * smoothstep(0.2f, 0.16f, abs(f.Y));
    float4 ball = Mix(Ramp(0.4f) * 0.55f, Ramp(0.5f + 0.25f * smoothstep(0.2f, 0.05f, length(f))) * 1.2f, iris);
    color = Mix(color, Mix(ball, Ramp(0f), slit), shape * P.Eyes * 1.5f) + Ramp(0.5f) * (exp(-length(f) * 5f) * step(0.66f, h) * blink * 0.22f * P.Eyes);

    float ghost = Fbm3(float3(p.X * 9f, p.Y * 7f - t * 4f, p.Z * 9f), 4f);
    color = Mix(color, Ramp(0.42f + ghost * 0.42f) * (0.55f + ghost * 0.75f), red);

    float4 made = color + Ramp(0.46f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.3f) * 0.7f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float arm = smoothstep(0.25f, 0.6f, abs(p.X)) * smoothstep(-0.4f, 0f, p.Y);
    return float3(0f, sin((t + p.X * 1.5f) * 6.2831853f) * 0.022f, cos((t + p.Y) * 6.2831853f) * 0.012f) * (arm * P.Intensity);
}

== shell WitchwoodHorrorSwampFog normal all | Swamp fog | Niebla de pantano
palette: #140c22 #2a1a48 #3a6a4a #6ab070 #c8f0a0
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
    float a = smoothstep(0.48f, 0.78f, f) * smoothstep(0f, 0.55f, facing) * smoothstep(-0.15f, -0.55f, p.Y);
    float4 c = Ramp(0.2f + f * 0.5f);
    c.W = saturate(a * 0.5f * (0.4f + P.Density)) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 3.5f, p.Y * 3.5f - t * 3f, p.Z * 3.5f), 3f);
    return n * (0.035f * (0.4f + w)) + float3(0f, 0.05f * w * w, 0f);
}

== shell WitchwoodHorrorWisps add all | Wisps | Fuegos fatuos
palette: #1a5a0a #5ae03a #c0ff5a #f0ffb8 #ffffff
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
    return n * 0.13f + float3(0f, 0.04f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 11f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.7f, q.Y - t * 4f, q.Z), 4f, 0.05f + P.Amount * 0.13f);
    float spark = 1f - 0.5f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.25f + s * 0.6f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
