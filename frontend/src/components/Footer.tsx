import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/ui/Logo";

const SHOP_SEARCH = { categoria: "", buscar: "", orden: "novedad" as const, page: 1 };

const linkClass =
  "text-ink underline-offset-4 decoration-1 transition-colors duration-150 hover:underline";

export function Footer() {
  return (
    <footer className="mt-24 bg-surface text-ink">
      <div className="wrap pb-12 pt-16">
        <div className="grid gap-x-8 gap-y-12 grid-cols-2 sm:grid-cols-3 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="col-span-2 sm:col-span-3 md:col-span-1">
            <Link to="/" aria-label="TechUniverse, inicio" className="inline-block rounded-control">
              <Logo />
            </Link>
            <p className="mt-4 max-w-[36ch] text-muted">
              Smartphones, portátiles, audio, televisores y cámaras de las marcas que ya
              conoces, con garantía oficial de 2 años.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted">Tienda</h3>
            <ul className="mt-4 grid gap-3">
              <li>
                <Link to="/productos" search={SHOP_SEARCH} className={linkClass}>
                  Todos los productos
                </Link>
              </li>
              <li>
                <Link to="/ofertas" className={linkClass}>
                  Ofertas
                </Link>
              </li>
              <li>
                <Link to="/categorias" className={linkClass}>
                  Categorías
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted">Cuenta</h3>
            <ul className="mt-4 grid gap-3">
              <li>
                <Link to="/login" className={linkClass}>
                  Iniciar sesión
                </Link>
              </li>
              <li>
                <Link to="/registro" className={linkClass}>
                  Crear cuenta
                </Link>
              </li>
              <li>
                <Link to="/carrito" className={linkClass}>
                  Mi cesta
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className={linkClass}>
                  Favoritos
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted">Ayuda</h3>
            <ul className="mt-4 grid gap-3">
              {[
                ["garantia", "Garantía"],
                ["devoluciones", "Devoluciones"],
                ["contacto", "Contacto"],
                ["privacidad", "Aviso legal"],
              ].map(([hash, label]) => (
                <li key={hash}>
                  <Link to="/ayuda" hash={hash} className={linkClass}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-16 border-t border-line pt-6 text-label text-muted">
          © {new Date().getFullYear()} TechUniverse
        </p>
      </div>
    </footer>
  );
}
