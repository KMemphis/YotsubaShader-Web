using UnityEngine;

// Dibuja en toda la pantalla el shader cuyo nombre escribas en el Inspector.
public class Visor : MonoBehaviour
{
    public string nombreShader = "Degradado";
    public Texture foto;

    Material material;
    RenderTexture volteada;

    void Start()
    {
        Shader shader = Shader.Find("MisShaders/" + nombreShader);
        if (shader == null)
        {
            Debug.LogError($"No existe el shader MisShaders/{nombreShader}. Compílalo con yotsuba.");
            return;
        }

        material = new Material(shader);
        // Unity numera las filas de una imagen desde abajo y el tutorial cuenta la Uv desde arriba,
        // así que al shader se le entrega una copia de la foto invertida en vertical.
        if (foto != null)
        {
            volteada = new RenderTexture(foto.width, foto.height, 0);
            material.SetTexture("Foto", volteada);
        }

        // Las cuatro esquinas. El canal UV 0 lleva [location(0)] (posición) y el UV 1 lleva [location(1)] (Uv).
        float arriba = SystemInfo.graphicsUVStartsAtTop ? -1f : 1f;
        var posiciones = new Vector2[]
        {
            new(-1f, arriba), new(1f, arriba), new(-1f, -arriba), new(1f, -arriba),
        };
        var uvs = new Vector2[] { new(0f, 0f), new(1f, 0f), new(0f, 1f), new(1f, 1f) };

        var malla = new Mesh();
        malla.vertices = new Vector3[4];
        malla.SetUVs(0, posiciones);
        malla.SetUVs(1, uvs);
        // Los dos sentidos de cada triángulo, para que Unity no descarte ninguno.
        malla.triangles = new[] { 0, 1, 2, 2, 1, 3, 0, 2, 1, 2, 3, 1 };
        // La posición la calcula el shader, así que Unity no debe descartar el objeto por su posición.
        malla.bounds = new Bounds(Vector3.zero, Vector3.one * 100000f);

        gameObject.AddComponent<MeshFilter>().mesh = malla;
        gameObject.AddComponent<MeshRenderer>().material = material;

        Camera.main.clearFlags = CameraClearFlags.SolidColor;
        Camera.main.backgroundColor = Color.black;
    }

    void Update()
    {
        if (material == null) return;

        // Se copia en cada fotograma porque la imagen puede cambiar (por ejemplo, la vista de una cámara).
        if (volteada != null) Graphics.Blit(foto, volteada, new Vector2(1f, -1f), new Vector2(0f, 1f));

        Shader shader = material.shader;
        for (int i = 0; i < shader.GetPropertyCount(); i++)
        {
            string nombre = shader.GetPropertyName(i);
            if (nombre.EndsWith("_Segundos")) material.SetFloat(nombre, Time.time);
            if (nombre.EndsWith("_Ancho")) material.SetFloat(nombre, Screen.width);
            if (nombre.EndsWith("_Alto")) material.SetFloat(nombre, Screen.height);
        }
    }
}
