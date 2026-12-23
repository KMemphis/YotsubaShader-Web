using UnityEngine;

// Usa el shader del Visor como cielo y construye delante una escena 3D sencilla.
[RequireComponent(typeof(Visor))]
public class CieloApocaliptico : MonoBehaviour
{
    void Start()
    {
        Camera camara = Camera.main;
        camara.transform.position = new Vector3(0f, 1.6f, -8f);

        Crear(PrimitiveType.Plane, new Vector3(0f, 0f, 8f), new Vector3(8f, 1f, 8f), new Color(0.16f, 0.05f, 0.04f));

        var torre = new Color(0.12f, 0.09f, 0.09f);
        Crear(PrimitiveType.Cube, new Vector3(-6f, 2.5f, 6f), new Vector3(1.6f, 5f, 1.6f), torre);
        Crear(PrimitiveType.Cube, new Vector3(-2.5f, 3.5f, 11f), new Vector3(1.6f, 7f, 1.6f), torre);
        Crear(PrimitiveType.Cube, new Vector3(3f, 2f, 7f), new Vector3(1.6f, 4f, 1.6f), torre);
        Crear(PrimitiveType.Cube, new Vector3(7f, 3f, 10f), new Vector3(1.6f, 6f, 1.6f), torre);

        Light luz = FindAnyObjectByType<Light>();
        luz.color = new Color(1f, 0.5f, 0.2f);
    }

    void Update()
    {
        // El rectángulo del cielo se dibuja antes que el resto de la escena.
        var rectangulo = GetComponent<MeshRenderer>();
        if (rectangulo != null) rectangulo.sharedMaterial.renderQueue = 1000;
    }

    static void Crear(PrimitiveType tipo, Vector3 posicion, Vector3 escala, Color color)
    {
        GameObject objeto = GameObject.CreatePrimitive(tipo);
        objeto.transform.position = posicion;
        objeto.transform.localScale = escala;
        objeto.GetComponent<Renderer>().material.color = color;
    }
}
