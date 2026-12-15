import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/Layout";

export const Route = createFileRoute("/ayuda")({
  head: () => ({
    meta: [
      { title: "Ayuda: garantía, devoluciones y contacto | TechUniverse" },
      {
        name: "description",
        content: "Cómo funciona la garantía oficial de 2 años, cómo devolver un producto y cómo contactar con TechUniverse.",
      },
    ],
  }),
  component: Ayuda,
});

const SECTIONS = [
  { id: "garantia", label: "Garantía" },
  { id: "devoluciones", label: "Devoluciones" },
  { id: "contacto", label: "Contacto" },
  { id: "privacidad", label: "Aviso legal y privacidad" },
] as const;

function Ayuda() {
  return (
    <Layout>
      <div className="wrap py-12 md:py-16">
        <h1 className="text-h1">Ayuda</h1>
        <p className="mt-3 max-w-2xl text-lead text-muted">
          Garantía, devoluciones y cómo hablar con nosotros.
        </p>

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <nav aria-label="En esta página" className="lg:col-span-3">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 lg:sticky lg:top-[calc(var(--nav)+32px)] lg:flex-col">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="link text-ink">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="grid max-w-[68ch] gap-12 lg:col-span-9">
            <section id="garantia" aria-labelledby="garantia-titulo">
              <h2 id="garantia-titulo" className="text-h2">
                Garantía oficial de 2 años
              </h2>
              <p className="mt-4">
                Todos los productos del catálogo tienen la garantía oficial del fabricante durante 2 años
                desde la entrega, para cualquier defecto de fabricación.
              </p>
              <p className="mt-4">
                Para usarla, escríbenos con el número de pedido y una descripción del problema. Te
                diremos si el producto se repara, se sustituye o se gestiona directamente con el servicio
                técnico del fabricante.
              </p>
            </section>

            <section id="devoluciones" aria-labelledby="devoluciones-titulo">
              <h2 id="devoluciones-titulo" className="text-h2">
                Devoluciones
              </h2>
              <p className="mt-4">
                Como marca la ley, puedes desistir de una compra online en un plazo de 14 días naturales
                desde que recibes el producto, sin dar explicaciones. Escríbenos dentro de ese plazo y te
                indicaremos cómo devolverlo.
              </p>
            </section>

            <section id="contacto" aria-labelledby="contacto-titulo">
              <h2 id="contacto-titulo" className="text-h2">
                Contacto
              </h2>
              <p className="mt-4">
                Escríbenos a{" "}
                <a href="mailto:soporte@techuniverse.example" className="link text-ink">
                  soporte@techuniverse.example
                </a>
                . Si tu consulta es sobre un pedido, incluye su número.
              </p>
            </section>

            <section id="privacidad" aria-labelledby="privacidad-titulo">
              <h2 id="privacidad-titulo" className="text-h2">
                Aviso legal y privacidad
              </h2>
              <p className="mt-4">
                Usamos los datos de tu cuenta (nombre y correo) solo para gestionar tu sesión, tu cesta y
                tus favoritos.
              </p>
              <p className="mt-6">
                <Link to="/" className="link text-ink">
                  Volver al inicio
                </Link>
              </p>
            </section>
          </div>
        </div>
      </div>
    </Layout>
  );
}
