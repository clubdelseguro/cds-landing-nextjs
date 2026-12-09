export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ message: "Método no permitido" });
  }

  const rut = typeof req.body?.rut === "string" ? req.body.rut.trim() : "";
  if (!rut) {
    return res.status(400).json({ message: "Ingresa el RUT del asegurado" });
  }

  try {
    const response = await fetch("https://api.dev.clubdelseguro.cl/api/proposals/geotag", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ rut }),
    });

    const data = await response.json().catch(() => ({}));
    return res.status(response.status).json(data);
  } catch (error) {
    return res.status(500).json({ message: "No se pudo consultar la geolocalización" });
  }
}
