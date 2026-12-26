title: Void Staff | Bastón del vacío
model: staff
loop: 2.6

== surface VoidStaff | Void staff | Bastón del vacío
palette: #0a0218 #5a10e0 #b41cff #ff35dc #fff4ff
controls: Intensity=0.8 Intensity|Intensidad, BandWidth=0.5 Band thickness|Grosor de las bandas, Plasma=0.65 Orb swirl|Remolino del orbe, Tips=0.75 Tip glow|Brillo de las puntas, Gloss=0.6 Black gloss|Brillo del negro

float3 Axis()
{
    return normalize(float3(0.569f, 0.813f, 0.121f));
}

float3 OrbCenter()
{
    return Axis() * 0.68f;
}

float4 PlasmaColor(float3 p, float3 n, float t)
{
    float3 q = Rotate(p - OrbCenter(), Axis(), t * 6.2831853f) * 11f;
    float warp = Noise3(float3(q.X + 7f, q.Y - t * 4f, q.Z), 4f) - 0.5f;
    float bend = warp * lerp(0.5f, 3.5f, P.Plasma);
    float cloud = Fbm3(float3(q.X + bend, q.Y - t * 4f, q.Z - bend), 4f);
    float vein = 1f - saturate(abs(cloud - 0.5f) * 9f);
    float facing = 1f - Fresnel(p, n);
    float heat = 0.42f + facing * facing * 0.3f + vein * 0.4f - saturate(0.5f - cloud) * 0.9f;
    float pulse = 0.05f * sin(t * 6.2831853f);
    return Ramp(saturate(heat + pulse)) * 1.25f;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 axis = Axis();
    float s = dot(p, axis);
    float power = saturate(P.Intensity * 2.5f);
    float gain = lerp(0.7f, 1.3f, P.Intensity);
    float4 skin = BaseColor(uv);

    float3 view = normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
    float3 halfA = normalize(view + normalize(float3(0.4f, 0.8f, 0.5f)));
    float3 halfB = normalize(view + normalize(float3(-0.7f, 0.2f, -0.4f)));
    float shine = pow(saturate(dot(n, halfA)), 60f) + 0.5f * pow(saturate(dot(n, halfB)), 40f);
    float rim = Fresnel(p, n);
    float4 black = skin * (0.14f * Light(n));
    black = black + float4(0.8f, 0.76f, 1f, 0f) * (shine * P.Gloss * 0.6f);
    black = black + Ramp(0.25f) * (rim * rim * rim * 0.2f * P.Gloss);
    float4 color = Mix(skin * Light(n), black, power);

    float3 side = normalize(cross(axis, float3(0f, 0f, 1f)));
    float3 front = cross(side, axis);
    float around = atan2(dot(n, side), dot(n, front) + 0.0001f) / 6.2831853f;
    float turn = frac(s * 4f + around - t * 2f);
    float d = abs(turn - 0.5f);
    float shaft = smoothstep(-0.95f, -0.85f, s) * (1f - smoothstep(0.36f, 0.46f, s));
    float width = lerp(0.12f, 0.32f, P.BandWidth) * shaft + 0.001f;
    float band = (1f - smoothstep(width * 0.88f, width, d)) * step(0.05f, shaft);
    float heat = saturate(1f - d / width);
    float4 energy = Ramp(saturate(0.3f + heat * 1.05f)) * gain;
    color = Mix(color, energy, band * power);

    float top = max(skin.X, skin.Z);
    float purple = smoothstep(0.35f, 0.55f, (top - skin.Y) / (top + 0.02f));
    purple = purple * smoothstep(0.02f, 0.07f, top);
    float away = distance(p, OrbCenter());
    float crown = smoothstep(0.44f, 0.52f, s);
    float rune = purple * crown * (0.55f + 0.25f * sin(t * 6.2831853f + away * 12f));
    color = Mix(color, Ramp(0.5f) * gain, saturate(rune * power));

    float tip = smoothstep(0.2f, 0.29f, away) * crown;
    float beat = 0.88f + 0.12f * sin(t * 12.56637f);
    float tipGlow = saturate(tip * beat * P.Tips * 1.5f);
    color = Mix(color, Ramp(saturate(0.3f + tipGlow * 0.65f)) * gain, tipGlow * power);

    float solid = 1f - smoothstep(0.1f, 0.135f, away);
    float near = 1f - smoothstep(0.16f, 0.2f, away);
    float orb = saturate(max(solid, purple * near));
    color = Mix(color, PlasmaColor(p, n, t) * gain, orb * power);

    color.W = 1f;
    return color;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 away = p - OrbCenter();
    float near = 1f - smoothstep(0.08f, 0.2f, length(away));
    float beat = 0.5f + 0.5f * sin(t * 6.2831853f);
    return away * (near * beat * 0.12f * P.Intensity);
}
