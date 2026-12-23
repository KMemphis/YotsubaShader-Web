using UnityEngine;

// Dibuja una escena 3D en una textura y se la entrega al Visor como si fuera la foto.
[RequireComponent(typeof(Visor))]
public class FondoMarino : MonoBehaviour
{
    // La escena se construye lejos, para que la cámara principal no la vea.
    static readonly Vector3 Origen = new(1000f, 0f, 0f);

    void Awake()
    {
        var textura = new RenderTexture(1280, 720, 24);

        var camara = new GameObject("CamaraMarina").AddComponent<Camera>();
        camara.transform.position = Origen + new Vector3(0f, 6f, -13f);
        camara.transform.rotation = Quaternion.Euler(22f, 0f, 0f);
        camara.clearFlags = CameraClearFlags.SolidColor;
        camara.backgroundColor = new Color(0.05f, 0.3f, 0.4f);
        camara.targetTexture = textura;

        var arena = new Color(0.85f, 0.72f, 0.45f);
        var madera = new Color(0.45f, 0.26f, 0.12f);
        var roca = new Color(0.4f, 0.42f, 0.45f);

        Crear(PrimitiveType.Plane, new Vector3(0f, 0f, 4f), new Vector3(5f, 1f, 4f), Vector3.zero, arena);
        // El barco hundido: un casco inclinado y dos mástiles.
        Crear(PrimitiveType.Cube, new Vector3(0f, 1.2f, 3f), new Vector3(7f, 2f, 2.5f), new Vector3(0f, 25f, 12f), madera);
        Crear(PrimitiveType.Cylinder, new Vector3(-1.5f, 3.5f, 3.5f), new Vector3(0.3f, 2.5f, 0.3f), new Vector3(0f, 0f, 18f), madera);
        Crear(PrimitiveType.Cylinder, new Vector3(1.8f, 3f, 2.5f), new Vector3(0.25f, 2f, 0.25f), new Vector3(0f, 0f, -10f), madera);
        // Rocas, un cofre y un barril.
        Crear(PrimitiveType.Sphere, new Vector3(-6f, 0.5f, 1f), new Vector3(3f, 2f, 2.5f), Vector3.zero, roca);
        Crear(PrimitiveType.Sphere, new Vector3(6.5f, 0.4f, 2f), new Vector3(2.5f, 1.6f, 2f), Vector3.zero, roca);
        Crear(PrimitiveType.Cube, new Vector3(2.8f, 0.45f, -1.5f), new Vector3(1.4f, 0.9f, 0.9f), new Vector3(0f, -20f, 0f), new Color(0.75f, 0.55f, 0.1f));
        Crear(PrimitiveType.Cylinder, new Vector3(-3f, 0.7f, -1f), new Vector3(1f, 0.7f, 1f), Vector3.zero, madera);

        GetComponent<Visor>().foto = textura;
    }

    static void Crear(PrimitiveType tipo, Vector3 posicion, Vector3 escala, Vector3 giro, Color color)
    {
        GameObject objeto = GameObject.CreatePrimitive(tipo);
        objeto.transform.position = Origen + posicion;
        objeto.transform.localScale = escala;
        objeto.transform.rotation = Quaternion.Euler(giro);
        objeto.GetComponent<Renderer>().material.color = color;
    }
}
