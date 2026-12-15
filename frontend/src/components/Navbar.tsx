import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ArrowRight, Heart, LogOut, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { useCategories } from "@/hooks/useCategories";
import { categoryIcon, categoryLabel } from "@/lib/product-media";
import { Logo } from "@/components/ui/Logo";
import { buttonClass, iconButtonClass } from "@/components/ui/Button";

const SHOP_SEARCH = { categoria: "", buscar: "", orden: "novedad" as const, page: 1 };

const NAV = [
  { to: "/productos", label: "Tienda", search: SHOP_SEARCH },
  { to: "/ofertas", label: "Ofertas" },
  { to: "/categorias", label: "Categorías" },
] as const;

/** Mientras hay un panel abierto, el resto de la página no recibe foco ni clics. */
function setPageInert(inert: boolean) {
  for (const el of [document.getElementById("contenido"), document.querySelector("body > #root footer")]) {
    if (!el) continue;
    if (inert) el.setAttribute("inert", "");
    else el.removeAttribute("inert");
  }
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [term, setTerm] = useState("");
  const menuButton = useRef<HTMLButtonElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { user, isAuthenticated, signOut } = useAuth();
  const { data: cart } = useCart();
  const { data: categories } = useCategories();
  const count = cart?.cantidad_total ?? 0;
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Al cambiar de página se cierra todo.
  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  // Menú móvil: Escape lo cierra y devuelve el foco al botón; bloquea el scroll y la página de detrás.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setPageInert(true);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      setPageInert(false);
    };
  }, [open]);

  // Búsqueda: "/" la abre desde cualquier sitio (salvo si se está escribiendo); Escape la cierra.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.closest("input, textarea, select, [contenteditable='true']");
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setOpen(false);
        setSearchOpen(true);
      } else if (e.key === "Escape" && searchOpen) {
        setSearchOpen(false);
        searchButton.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  useEffect(() => {
    if (searchOpen) searchInput.current?.focus();
  }, [searchOpen]);

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate({ to: "/productos", search: { ...SHOP_SEARCH, buscar: term.trim() } });
  };

  const navLink =
    "nav-link relative py-2 text-[0.8125rem] font-medium uppercase tracking-[0.08em] text-ink/70 transition-colors duration-150 hover:text-ink " +
    "after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:origin-left after:scale-x-0 after:bg-ink hover:after:scale-x-100";

  return (
    <>
      <div className="bg-surface text-ink">
        <p className="wrap flex h-9 items-center justify-center text-center text-[0.8125rem]">
          <Link to="/ayuda" hash="garantia" className="truncate hover:underline">
            Garantía oficial de 2 años<span className="max-sm:hidden"> · Descuentos ya aplicados al precio</span>
          </Link>
        </p>
      </div>
      <header className="sticky top-0 z-50 bg-bg/90 backdrop-blur-md backdrop-saturate-150">
        <div className="wrap flex h-[var(--nav)] items-center gap-2 sm:gap-4 md:gap-8">
          <Link to="/" aria-label="TechUniverse, inicio" className="rounded-control">
            <Logo />
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-8 md:flex">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                search={"search" in item ? item.search : undefined}
                className={navLink}
                activeProps={{ className: "text-ink! after:scale-x-100!", "aria-current": "page" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <button
              ref={searchButton}
              type="button"
              aria-label="Buscar en la tienda"
              aria-expanded={searchOpen}
              aria-controls="buscador"
              title="Buscar (/)"
              onClick={() => {
                setOpen(false);
                setSearchOpen((v) => !v);
              }}
              className={iconButtonClass("hm-search max-[359px]:hidden")}
            >
              <IconSwap on={searchOpen} off={<Search strokeWidth={1.5} />} onIcon={<X strokeWidth={1.5} />} />
            </button>
            {isAuthenticated && (
              <Link to="/wishlist" aria-label="Favoritos" className={iconButtonClass("hm-heart hidden sm:inline-grid")}>
                <Heart strokeWidth={1.5} />
              </Link>
            )}
            <Link
              to="/carrito"
              aria-label={count > 0 ? `Cesta, ${count} ${count === 1 ? "producto" : "productos"}` : "Cesta"}
              className={iconButtonClass("hm-bag")}
            >
              <ShoppingBag strokeWidth={1.5} />
              {count > 0 && (
                <span
                  key={count}
                  aria-hidden="true"
                  className="badge-pop absolute right-0.5 top-0.5 min-w-5 rounded-full bg-ink px-1 text-center font-mono text-label leading-5 text-bg num"
                >
                  {count}
                </span>
              )}
            </Link>
            {isAuthenticated ? (
              <>
                <Link to="/cuenta" aria-label="Mi cuenta" className={iconButtonClass("hm-user hidden sm:inline-grid")}>
                  <User strokeWidth={1.5} />
                </Link>
                <button
                  type="button"
                  aria-label="Cerrar sesión"
                  onClick={() => void signOut()}
                  className={iconButtonClass("hm-logout hidden lg:inline-grid")}
                >
                  <LogOut strokeWidth={1.5} />
                </button>
              </>
            ) : (
              <Link to="/login" aria-label="Iniciar sesión" className={iconButtonClass("hm-user hidden sm:inline-grid")}>
                <User strokeWidth={1.5} />
              </Link>
            )}
            <button
              ref={menuButton}
              type="button"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
              aria-controls="menu-movil"
              onClick={() => {
                setSearchOpen(false);
                setOpen((v) => !v);
              }}
              className={iconButtonClass("hm-menu lg:hidden")}
            >
              <IconSwap on={open} off={<Menu strokeWidth={1.5} />} onIcon={<X strokeWidth={1.5} />} />
            </button>
          </div>
        </div>

        {searchOpen && (
          <div id="buscador" className="panel-in border-t border-line bg-bg">
            <form role="search" onSubmit={onSearch} className="wrap flex gap-3 py-4">
              <label htmlFor="cabecera-buscar" className="sr-only">
                Buscar productos
              </label>
              <div className="relative flex-1">
                <Search
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
                />
                <input
                  ref={searchInput}
                  id="cabecera-buscar"
                  type="search"
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder="iPhone, OLED, Sony…"
                  autoComplete="off"
                  className="h-12 w-full rounded-control border border-line-strong bg-card pl-12 pr-4 text-base text-ink placeholder:text-muted focus-visible:border-ink"
                />
              </div>
              <button type="submit" className={buttonClass("primary", "lg")}>
                Buscar
              </button>
            </form>
          </div>
        )}
      </header>

      {open && (
        <div
          id="menu-movil"
          className="panel-in fixed inset-x-0 bottom-0 top-[var(--nav)] z-40 overflow-y-auto border-t border-line bg-bg lg:hidden"
        >
          <nav aria-label="Menú" className="wrap flex flex-col pb-6 pt-14">
            {NAV.map((item, i) => (
              <Link
                key={item.to}
                to={item.to}
                search={"search" in item ? item.search : undefined}
                style={{ "--stagger": `${60 + i * 40}ms` } as CSSProperties}
                className="stagger-in flex h-14 items-center border-b border-line text-h3"
                activeProps={{ className: "text-accent", "aria-current": "page" }}
              >
                {item.label}
              </Link>
            ))}

            {categories && categories.length > 0 && (
              <div className="mt-8">
                <h2 className="text-sm text-muted">Comprar por categoría</h2>
                <ul className="mt-3 grid grid-cols-2 gap-2">
                  {categories.map((c) => {
                    const Icon = categoryIcon(c.nombre);
                    return (
                      <li key={c.id}>
                        <Link
                          to="/productos"
                          search={{ ...SHOP_SEARCH, categoria: c.nombre }}
                          className="flex h-12 items-center gap-3 rounded-control bg-surface px-3 text-sm transition-colors duration-150 hover:bg-line"
                        >
                          <Icon strokeWidth={1.5} className="size-4 shrink-0 text-muted" aria-hidden="true" />
                          <span className="truncate">{categoryLabel(c.nombre)}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3">
              {isAuthenticated ? (
                <>
                  <p className="font-mono text-label text-muted">{user?.name}</p>
                  <Link to="/cuenta" className={buttonClass("secondary", "lg")}>
                    <User strokeWidth={1.5} /> Mi cuenta
                  </Link>
                  <Link to="/wishlist" className={buttonClass("secondary", "lg")}>
                    <Heart strokeWidth={1.5} /> Favoritos
                  </Link>
                  <button type="button" onClick={() => void signOut()} className={buttonClass("secondary", "lg")}>
                    <LogOut strokeWidth={1.5} /> Cerrar sesión
                  </button>
                </>
              ) : (
                <>
                  <Link to="/registro" className={buttonClass("primary", "lg")}>
                    Crear cuenta
                  </Link>
                  <Link to="/login" className={buttonClass("secondary", "lg")}>
                    Iniciar sesión
                  </Link>
                </>
              )}
              <Link to="/ayuda" className="mt-2 inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
                Ayuda y garantía <ArrowRight strokeWidth={1.5} className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}

/** Dos iconos superpuestos: el activo se ve, el otro se funde con escala y giro. */
function IconSwap({ on, off, onIcon }: { on: boolean; off: ReactNode; onIcon: ReactNode }) {
  return (
    <span className="icon-swap" aria-hidden="true">
      <span data-hidden={on}>{off}</span>
      <span data-hidden={!on}>{onIcon}</span>
    </span>
  );
}
