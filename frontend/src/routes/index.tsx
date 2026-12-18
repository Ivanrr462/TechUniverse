import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { ProductImage } from "@/components/ui/ProductImage";
import { buttonClass } from "@/components/ui/Button";
import { useProducts } from "@/hooks/useProducts";
import { useWishlist } from "@/hooks/useWishlist";
import { formatPrice } from "@/lib/format";
import { specLine } from "@/lib/product-media";
import type { Producto } from "@/types";

const SHOP_SEARCH = { categoria: "", buscar: "", orden: "novedad" as const, page: 1 };

/**
 * Una sección por categoría, en este orden. El primer id es el protagonista y el resto forma
 * su fila; todos con foto oficial del modelo (DESIGN.md, v4). `pad` compensa la forma de las
 * fotos de cada categoría para que los productos de una fila se vean a una escala parecida.
 */
const SHELVES: { categoria: string; title: string; ids: number[]; pad?: string }[] = [
  { categoria: "Smartphones", title: "Smartphones", ids: [1, 2, 3, 27, 4, 5, 14] },
  { categoria: "Portatiles", title: "Portátiles", ids: [36, 31, 38, 42, 50], pad: "p-[9%]" },
  { categoria: "Tablets", title: "Tablets", ids: [61, 62, 63, 66, 69] },
  { categoria: "Audio", title: "Audio", ids: [92, 90, 91, 93, 113, 95] },
  { categoria: "Televisores", title: "Televisores", ids: [126, 122, 120, 128, 133, 143, 132], pad: "p-[8%]" },
  { categoria: "Fotografia", title: "Fotografía", ids: [209, 197, 208, 196, 180, 185, 183], pad: "p-[10%]" },
  { categoria: "Videojuegos", title: "Videojuegos", ids: [240, 242, 262, 255, 244], pad: "p-[14%]" },
  { categoria: "Accesorios", title: "Accesorios", ids: [210, 221, 214, 215, 216, 220, 218], pad: "p-[10%]" },
];

/** En escritorio la fila encaja exacta en el ancho de la página: protagonista + 2 (lg) o + 1 (md). */
const RAIL_ITEM = "w-[min(66vw,280px)] shrink-0 snap-start md:w-[calc(40%-10px)] lg:w-[calc(25%-15px)]";

const DESCRIPTION =
  "Smartphones, portátiles, tablets, audio, televisores, cámaras y consolas con el precio final a la vista y garantía oficial de 2 años.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TechUniverse: tienda de tecnología" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "TechUniverse: tienda de tecnología" },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: Home,
});

function Home() {
  const productsQuery = useProducts();
  const { data: wishlist } = useWishlist();
  const wishIds = useMemo(() => new Set((wishlist ?? []).map((p) => p.id)), [wishlist]);

  const all = useMemo(() => productsQuery.data ?? [], [productsQuery.data]);
  const loading = productsQuery.isLoading;
  const failed = productsQuery.isError;
  const empty = !loading && !failed && all.length === 0;

  const { shelves, deals } = useMemo(() => {
    const byId = new Map(all.map((p) => [p.id, p]));
    const shelves = SHELVES.map((s) => ({
      ...s,
      products: s.ids.map((id) => byId.get(id)).filter((p): p is Producto => Boolean(p)),
    })).filter((s) => s.products.length > 0);
    const discounted = all.filter((p) => p.descuento > 0);
    const deals = { count: discounted.length, max: Math.max(0, ...discounted.map((p) => p.descuento)) };
    return { shelves, deals };
  }, [all]);

  return (
    <Layout>
      <StoreHeader
        loading={loading}
        failed={failed}
        empty={empty}
        total={all.length}
        onRetry={() => productsQuery.refetch()}
      />

      {!failed && !empty && (
        <>
          <QuickLinks available={loading ? null : new Set(shelves.map((s) => s.categoria))} />

          {loading
            ? SHELVES.slice(0, 2).map((s) => <ShelfSkeleton key={s.categoria} title={s.title} />)
            : shelves.map((s, i) => (
                <Fragment key={s.categoria}>
                <Shelf
                  key={s.categoria}
                  id={`seccion-${s.categoria}`}
                  title={s.title}
                  link={{ label: `Ver ${s.title.toLowerCase()}`, categoria: s.categoria }}
                >
                  <Lead product={s.products[0]} eager={i === 0} />
                  {s.products.slice(1).map((p) => (
                    <li key={p.id} className={RAIL_ITEM}>
                      <ProductCard product={p} compact fill pad={s.pad} sizes="280px" wishlisted={wishIds.has(p.id)} />
                    </li>
                  ))}
                </Shelf>
                {i === Math.min(2, shelves.length - 1) && deals.count > 0 && (
                  <DealsBand count={deals.count} max={deals.max} />
                )}
                </Fragment>
              ))}
        </>
      )}
    </Layout>
  );
}

/**
 * Palabras que suben desde su máscara al cargar, 45 ms entre una y otra. El lector de pantalla
 * oye la frase entera: las piezas están ocultas para él.
 */
function MaskedWords({ text, start = 0 }: { text: string; start?: number }) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i}>
            <span className="word-mask">
              <span style={{ "--d": `${100 + (start + i) * 30}ms` } as CSSProperties}>{w}</span>
            </span>
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </>
  );
}

function StoreHeader({
  loading,
  failed,
  empty,
  total,
  onRetry,
}: {
  loading: boolean;
  failed: boolean;
  empty: boolean;
  total: number;
  onRetry: () => void;
}) {
  return (
    <section aria-labelledby="tienda-titulo" className="wrap pt-12 md:pt-20">
      <div className="grid gap-5 md:grid-cols-12 md:items-end">
        <h1 id="tienda-titulo" className="max-w-[19ch] text-display md:col-span-8">
          <MaskedWords text="Tu próximo equipo te espera" />{" "}
          <span className="block text-muted">
            <MaskedWords text="Al precio final, sin letra pequeña" start={5} />
          </span>
        </h1>
        <div aria-live="polite" className="enter-after md:col-span-4 md:pb-3">
          {failed ? (
            <div className="flex flex-col items-start gap-4">
              <p className="text-lead">No hemos podido cargar el catálogo. Comprueba tu conexión y vuelve a intentarlo.</p>
              <button type="button" onClick={onRetry} className={buttonClass("primary", "lg")}>
                <RotateCw strokeWidth={1.5} /> Volver a intentarlo
              </button>
            </div>
          ) : empty ? (
            <div className="flex flex-col items-start gap-4">
              <p className="text-lead">Ahora mismo no hay productos a la venta.</p>
              <Link to="/ayuda" className="link text-sm text-ink">
                Ir a la ayuda
              </Link>
            </div>
          ) : (
            <p className="max-w-[30ch] text-muted">
              {loading ? "Cargando el catálogo…" : "Productos de las marcas que ya conoces. El precio que ves es el que pagas, con 2 años de garantía oficial."}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/** Accesos a cada sección: la imagen es su protagonista. */
function QuickLinks({ available }: { available: Set<string> | null }) {
  const go = (e: MouseEvent, categoria: string) => {
    const target = document.getElementById(`seccion-${categoria}`);
    if (!target) return;
    e.preventDefault();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    target.focus({ preventScroll: true });
  };
  const item = "group flex flex-col items-center rounded-panel px-1 pb-2 pt-1 text-center";
  const thumb = (id: number) => (
    <span className="relative block size-20">
      <ProductImage
        product={{ id }}
        sizes="80px"
        pad="p-1"
        eager
        className="transition-transform duration-300 ease-ui [@media(hover:hover)]:group-hover:-translate-y-0.5"
      />
    </span>
  );
  const label = (text: string) => <span className="mt-2 text-xs font-medium leading-tight text-ink sm:text-sm">{text}</span>;
  const shelves = available ? SHELVES.filter((s) => available.has(s.categoria)) : SHELVES;

  return (
    <nav aria-label="Secciones de la tienda" className="mt-10 md:mt-14">
      <ul className="wrap grid grid-cols-4 gap-x-1 max-[359px]:grid-cols-3 gap-y-4 sm:flex sm:snap-x sm:overflow-x-auto sm:py-1 sm:pb-2 sm:[scroll-padding-inline:var(--gut)] sm:[scrollbar-width:none] lg:justify-between">
        {shelves.map((s, i) => (
          <li
            key={s.categoria}
            className="stagger-in min-w-0 sm:w-28 sm:shrink-0 sm:snap-start"
            style={{ "--stagger": `${220 + i * 45}ms` } as CSSProperties}
          >
            <a href={`#seccion-${s.categoria}`} onClick={(e) => go(e, s.categoria)} className={item}>
              {thumb(s.ids[0])}
              {label(s.title)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

type ShelfLink = { label: string; categoria: string };

const ARROW =
  "press inline-grid size-11 place-items-center rounded-pill bg-surface text-ink [@media(hover:hover)]:enabled:hover:bg-ink [@media(hover:hover)]:enabled:hover:text-card disabled:opacity-35 [&_svg]:size-5";

function Shelf({ id, title, link, children }: { id: string; title: string; link: ShelfLink; children: ReactNode }) {
  const rail = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const scroll = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
  };
  const titleId = `${id}-titulo`;

  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={titleId}
      className="scroll-mt-[var(--nav)] border-t border-line py-14 outline-none first-of-type:border-t-0 md:py-20"
    >
      <div className="wrap flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id={titleId} className="text-h1">
          {title}
        </h2>
        <div className="flex items-center gap-6">
          <Link to="/productos" search={{ ...SHOP_SEARCH, categoria: link.categoria }} className="link text-sm text-ink">
            {link.label}
          </Link>
          <div className="hidden gap-2 md:flex">
            <button
              type="button"
              onClick={() => scroll(-1)}
              disabled={edges.start}
              aria-label={`Anteriores en ${title}`}
              className={ARROW}
            >
              <ChevronLeft strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              disabled={edges.end}
              aria-label={`Siguientes en ${title}`}
              className={ARROW}
            >
              <ChevronRight strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
      {/* En móvil la fila sangra hasta el borde para invitar a deslizar; desde md queda dentro de
          los mismos márgenes que el resto de la página. */}
      <div className="wrap">
        <ul
          ref={rail}
          onScroll={measure}
          className="rail -mx-[var(--gut)] mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gut)] pb-4 [scroll-padding-inline:var(--gut)] [scrollbar-width:none] md:mx-0 md:gap-5 md:px-0 md:[scroll-padding-inline:0]"
        >
          {children}
        </ul>
      </div>
    </section>
  );
}

/** El protagonista de la sección: tarjeta grande con foto oficial, su ficha resumida y una acción. */
function Lead({ product, eager }: { product: Producto; eager?: boolean }) {
  const hasDiscount = product.descuento > 0;
  const specIsData = Boolean(specLine(product));
  const spec = specLine(product) ?? firstSentence(product.descripcion);
  return (
    <li className="w-[min(84vw,600px)] shrink-0 snap-start md:w-[calc(60%-10px)] lg:w-[calc(50%-10px)]">
      <article className="lift group relative flex h-full min-h-[440px] flex-col overflow-hidden rounded-frame bg-card ring-1 ring-line md:min-h-[540px]">
        <div className="p-6 pb-0 md:p-9 md:pb-0">
          <h3 className="text-h2 font-medium">
            <Link
              to="/productos/$id"
              params={{ id: String(product.id) }}
              className="rounded-control after:absolute after:inset-0 after:z-[1] after:content-['']"
            >
              {product.nombre}
            </Link>
          </h3>
          {spec && <p className={`mt-1 line-clamp-1 text-muted ${specIsData ? "font-mono text-[0.8125rem]" : "text-sm"}`}>{spec}</p>}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 num">
              <span className="font-mono text-lg font-medium">{formatPrice(product.precioDescuento)}</span>
              {hasDiscount && (
                <>
                  <span className="font-mono text-muted line-through">{formatPrice(product.precio)}</span>
                  <span className="tag-off rounded-xs bg-highlight px-1.5 py-0.5 font-mono text-label font-medium text-highlight-ink">
                    −{product.descuento}{"\u00a0"}%
                  </span>
                </>
              )}
            </p>
            <Link
              to="/productos/$id"
              params={{ id: String(product.id) }}
              aria-label={`Ver ${product.nombre}`}
              className={`${buttonClass("primary", "md")} relative z-10`}
            >
              Ver producto
            </Link>
          </div>
        </div>
        <div className="relative mt-2 min-h-[240px] flex-1">
          <ProductImage
            product={product}
            sizes="(min-width: 1024px) 620px, (min-width: 768px) 560px, 84vw"
            pad="p-[3%_8%_7%]"
            eager={eager}
            className="[@media(hover:hover)]:group-hover:scale-[1.02]"
          />
        </div>
      </article>
    </li>
  );
}

/** Primera frase de la descripción, para las fichas sin especificaciones. */
function firstSentence(text?: string) {
  const t = text?.trim();
  if (!t) return null;
  const cut = t.split(/(?<=[.!?])\s/)[0];
  return cut.replace(/\.$/, "");
}

/** Cierre de la página: las ofertas, sin repetir productos ya mostrados en las secciones. */
function DealsBand({ count, max }: { count: number; max: number }) {
  return (
    <section aria-labelledby="ofertas-titulo" className="py-2 md:py-4">
      <div className="wrap">
        <div className="flex flex-col gap-6 rounded-frame bg-inv-bg p-7 text-inv-ink md:flex-row md:items-end md:justify-between md:p-12">
          <div>
            <h2 id="ofertas-titulo" className="text-h1">
              Ofertas
            </h2>
            <p className="mt-3 max-w-[36ch] text-inv-muted">
              {count === 1 ? "1 producto rebajado" : `${count} productos rebajados`}, hasta un{" "}
              <span className="tag-off rounded-xs bg-highlight px-1.5 py-0.5 font-mono text-label font-medium text-highlight-ink num">−{max}{"\u00a0"}%</span>.
              El descuento ya está aplicado en el precio.
            </p>
          </div>
          <Link to="/ofertas" className={`${buttonClass("inverse", "lg")} self-start md:self-auto`}>
            Ver ofertas <ArrowRight strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function ShelfSkeleton({ title }: { title: string }) {
  return (
    <div className="border-t border-line py-14 first-of-type:border-t-0 md:py-20" aria-hidden="true">
      <div className="wrap">
        <p className="text-h1 text-line-strong">{title}</p>
        <div className="mt-8 flex gap-5 overflow-hidden">
          <div className="h-[440px] w-[min(84vw,600px)] shrink-0 animate-pulse rounded-frame bg-surface md:h-[540px] md:w-[calc(60%-10px)] lg:w-[calc(50%-10px)]" />
          {[0, 1].map((i) => (
            <div key={i} className={`h-[440px] animate-pulse rounded-frame bg-surface md:h-[540px] ${RAIL_ITEM}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
