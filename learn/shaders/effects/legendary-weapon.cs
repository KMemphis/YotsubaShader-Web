title: Legendary Weapon | Arma legendaria
model: fan
loop: 4

== surface LegendaryWeapon | Gold and runes | Oro y runas
palette: #241202 #7a4706 #d49a16 #ffd34d #fffbe6
controls: Intensity=0.8 Intensity|Intensidad, Runes=0.85 Rune glow|Brillo de runas, Carving=0.6 Carving|Tallado

float Stroke(float x, float y, float ax, float ay, float bx, float by)
{
    float dx = bx - ax;
    float dy = by - ay;
    float h = saturate(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
    float ex = x - ax - dx * h;
    float ey = y - ay - dy * h;
    return sqrt(ex * ex + ey * ey);
}

float Glyph(float x, float y, float id)
{
    float a = Hash(float3(id, 1.7f, 3.1f));
    float b = Hash(float3(id, 5.3f, 0.9f));
    float c = Hash(float3(id, 2.2f, 8.4f));
    float sa = a > 0.5f ? 1f : -1f;
    float sb = b > 0.5f ? 1f : -1f;
    float d = Stroke(x, y, 0f, -1f, 0f, 1f);
    d = min(d, Stroke(x, y, 0f, 1f - a * 0.5f, 0.65f * sa, 0.45f - a * 0.5f));
    d = min(d, Stroke(x, y, 0f, 0.1f, 0.65f * sb, 0.6f - c * 1.1f));
    d = min(d, Stroke(x, y, 0f, -0.9f + c * 0.4f, -0.65f * sa, -0.35f + b * 0.3f));
    return d;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float lum = tex.X * 0.3f + tex.Y * 0.59f + tex.Z * 0.11f;

    float carve = saturate(pow(saturate(lum * 2.3f), lerp(0.6f, 1.2f, P.Carving)));
    float3 view = normalize(float3(P.CameraPos.X, P.CameraPos.Y, P.CameraPos.Z) - p);
    float3 mirror = reflect(view * -1f, n);
    float sky = 0.5f + 0.5f * sin(mirror.Y * 5f + mirror.X * 3f);
    float tone = 0.12f + carve * 0.6f + sky * 0.18f;
    float4 color = Ramp(saturate(tone)) * (0.55f + 0.55f * Light(n));
    float shine = pow(saturate(dot(mirror, normalize(float3(0.4f, 0.6f, 0.7f)))), 16f);
    color = color + Ramp(0.9f) * (shine * (0.2f + carve * 0.5f) + Fresnel(p, n) * 0.2f);

    float s = p.X * 0.85f + p.Y * 0.5f;
    float centre = lerp(-1.7f, 1.7f, t);
    float wide = exp(-pow((s - centre) * 5f, 2f));
    float thin = exp(-pow((s - centre + 0.3f) * 18f, 2f));
    float sweep = (wide + thin * 0.6f) * P.Intensity;
    color = color + Ramp(0.95f) * (sweep * (0.25f + carve * 0.85f));

    float dx = p.X;
    float dy = p.Y + 0.4f;
    float radius = sqrt(dx * dx + dy * dy);
    float angle = atan2(dx, dy);
    float sector = (angle + 1.1f) / 0.32f;
    float id = floor(sector);
    if (id >= 0f && id < 7f)
    {
        float x = (frac(sector) - 0.5f) * 0.32f * radius / 0.075f;
        float y = (radius - 0.7f) / 0.125f;
        float d = Glyph(x, y, id + 7f);
        float k = t * 9f;
        float lit = smoothstep(id, id + 0.5f, k) * (1f - smoothstep(8f, 8.9f, k));
        float flash = exp(-pow((k - id - 0.5f) * 2.5f, 2f));
        float groove = 1f - smoothstep(0.22f, 0.5f, d);
        float core = 1f - smoothstep(0.1f, 0.22f, d);
        float halo = exp(-d * 3f) * saturate(1.6f - abs(x)) * saturate(1.6f - abs(y));
        color = Mix(color, Ramp(0f), groove * 0.85f);
        color = Mix(color, Ramp(0.2f), core * (1f - lit));
        color = Mix(color, Ramp(1f), core * lit * P.Runes);
        color = color + Ramp(0.7f) * (halo * (lit * 0.55f + flash * 0.9f) * P.Runes);
    }
    color.W = 1f;
    return color;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float s = p.X * 0.85f + p.Y * 0.5f;
    float wide = exp(-pow((s - lerp(-1.7f, 1.7f, t)) * 4f, 2f));
    return normalize(p + float3(0f, 0.001f, 0f)) * (wide * 0.015f * P.Intensity);
}
