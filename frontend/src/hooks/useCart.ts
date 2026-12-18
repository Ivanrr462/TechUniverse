import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { addToCart, fetchCart, removeCartItem, updateCartItem } from "@/services/cart.service";
import { getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth.store";

export function useCart() {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: ["cesta"],
    queryFn: fetchCart,
    enabled: Boolean(token),
  });
}

export function useCartActions() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["cesta"] });

  const add = useMutation({
    mutationFn: ({ id, cantidad = 1 }: { id: number; cantidad?: number }) => addToCart(id, cantidad),
    onSuccess: () => {
      toast.success("Añadido a la cesta", {
        action: { label: "Ver cesta", onClick: () => router.history.push("/carrito") },
      });
      invalidate();
    },
    onError: (e) => toast.error(getApiErrorMessage(e, "No se pudo añadir a la cesta")),
  });

  const update = useMutation({
    mutationFn: ({ id, cantidad }: { id: number; cantidad: number }) => updateCartItem(id, cantidad),
    onSuccess: invalidate,
    onError: (e) => toast.error(getApiErrorMessage(e, "No se pudo actualizar la cantidad")),
  });

  const remove = useMutation({
    mutationFn: (item: { id: number; cantidad?: number; nombre?: string }) => removeCartItem(item.id),
    onSuccess: (_data, item) => {
      // Quitar es un toque: se puede deshacer desde el aviso, con las mismas unidades.
      toast(`${item.nombre ?? "Producto"} quitado de la cesta`, {
        action: {
          label: "Deshacer",
          onClick: () => {
            addToCart(item.id, item.cantidad ?? 1)
              .then(invalidate)
              .catch((e) => toast.error(getApiErrorMessage(e, "No se pudo volver a añadir")));
          },
        },
      });
      invalidate();
    },
    onError: (e) => toast.error(getApiErrorMessage(e, "No se pudo eliminar el producto")),
  });

  return { add, update, remove, isAuthenticated: Boolean(token) };
}
