import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/Layout";
import { PageHead } from "@/components/Page";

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
  { id: "compra", label: "Cuenta y cesta" },
  { id: "garantia", label: "Garantía" },
  { id: "devoluciones", label: "Devoluciones" },
  { id: "contacto", label: "Contacto" },
  { id: "privacidad", label: "Aviso legal y privacidad" },
] as const;

function Ayuda() {
  const block = "scroll-mt-[calc(var(--nav)+24px)] grid gap-6 border-t border-line py-12 md:py-16 lg:grid-cols-12 lg:gap-12";
  const h2 = "text-h1 lg:col-span-4";
  const body = "grid max-w-[64ch] gap-4 text-lead lg:col-span-8";

  return (
    <Layout>
      <PageHead
        title="Ayuda."
        muted="Tu cuenta, la garantía, las devoluciones y cómo hablar con nosotros."
        aside={
          <nav aria-label="En esta página">
            <ul className="flex flex-wrap gap-2 md:justify-end">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="chip">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        }
      />

      <div className="wrap pb-6">
        <section id="compra" aria-labelledby="compra-titulo" className={block}>
          <h2 id="compra-titulo" className={h2}>
            Cuenta, cesta y pago
          </h2>
          <div className={body}>
            <p>
              Con una cuenta guardas tus favoritos y tu cesta se mantiene entre visitas y dispositivos.
              Los precios que ves ya llevan el descuento aplicado: es lo que pagas.
            </p>
            <p className="text-muted">
              El pago online aún no está disponible. Puedes preparar tu cesta ahora; en cuanto se pueda
              pagar, la tendrás lista tal y como la dejaste.
            </p>
          </div>
        </section>

        <section id="garantia" aria-labelledby="garantia-titulo" className={block}>
          <h2 id="garantia-titulo" className={h2}>
            Garantía oficial de 2 años
          </h2>
          <div className={body}>
            <p>
              Todos los productos del catálogo tienen la garantía oficial del fabricante durante 2 años
              desde la entrega, para cualquier defecto de fabricación.
            </p>
            <p className="text-muted">
              Para usarla, escríbenos con el número de pedido y una descripción del problema. Te
              diremos si el producto se repara, se sustituye o se gestiona directamente con el servicio
              técnico del fabricante.
            </p>
          </div>
        </section>

        <section id="devoluciones" aria-labelledby="devoluciones-titulo" className={block}>
          <h2 id="devoluciones-titulo" className={h2}>
            Devoluciones
          </h2>
          <div className={body}>
            <p>
              Como marca la ley, puedes desistir de una compra online en un plazo de 14 días naturales
              desde que recibes el producto, sin dar explicaciones.
            </p>
            <p className="text-muted">Escríbenos dentro de ese plazo y te indicaremos cómo devolverlo.</p>
          </div>
        </section>

        <section id="contacto" aria-labelledby="contacto-titulo" className={block}>
          <h2 id="contacto-titulo" className={h2}>
            Contacto
          </h2>
          <div className={body}>
            <p>
              Escríbenos a{" "}
              <a href="mailto:soporte@techuniverse.example" className="link text-ink">
                soporte@techuniverse.example
              </a>
              .
            </p>
            <p className="text-muted">Si tu consulta es sobre un pedido, incluye su número.</p>
          </div>
        </section>

        <section id="privacidad" aria-labelledby="privacidad-titulo" className={block}>
          <h2 id="privacidad-titulo" className={h2}>
            Aviso legal y privacidad
          </h2>
          <div className={body}>
            <p>
              Usamos los datos de tu cuenta (nombre y correo) solo para gestionar tu sesión, tu cesta y
              tus favoritos.
            </p>
            <p>
              <Link to="/" className="link text-base text-ink">
                Volver al inicio
              </Link>
            </p>
          </div>
        </section>
      </div>
    </Layout>
  );
}
