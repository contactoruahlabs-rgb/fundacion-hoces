import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-data";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function GET() {
  const [settings, programs] = await Promise.all([
    getSiteSettings(),
    prisma.program.findMany({ where: { status: "PUBLISHED" }, orderBy: { order: "asc" } }),
  ]);

  const lines = [
    `# ${settings.orgName}`,
    "",
    `> ${settings.slogan}. Fundación que acompaña a niños, niñas, adolescentes y familias neurodivergentes en ${settings.comuna}, ${settings.region}, Chile, a través de terapias profesionales y acompañamiento integral.`,
    "",
    "## Contacto",
    `- Dirección: ${settings.address}, ${settings.comuna}, ${settings.region}, Chile`,
    `- Teléfono / WhatsApp: ${settings.phone}`,
    settings.email && `- Correo: ${settings.email}`,
    `- Sitio web: ${SITE_URL}`,
    "",
    "## Servicios",
    ...programs.map((p) => `- [${p.name}](${SITE_URL}/servicios/${p.slug}): ${p.shortDescription}`),
    "",
    "## Páginas principales",
    `- [Quiénes somos](${SITE_URL}/quienes-somos)`,
    `- [Servicios](${SITE_URL}/servicios)`,
    `- [Equipo](${SITE_URL}/equipo)`,
    `- [Preguntas frecuentes](${SITE_URL}/preguntas-frecuentes)`,
    `- [Transparencia](${SITE_URL}/transparencia)`,
    `- [Donaciones](${SITE_URL}/donaciones)`,
    `- [Contacto](${SITE_URL}/contacto)`,
  ].filter(Boolean);

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
