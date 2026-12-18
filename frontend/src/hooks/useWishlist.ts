import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  addToWishlist,
  fetchWishlist,
  removeFromWishlist,
} from "@/services/wishlist.service";
import { getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth.store";

export function useWishlist() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: ["deseos", user?.id],
    queryFn: () => fetchWishlist(user!.id),
    enabled: Boolean(token && user?.id),
  });
}

export function useWishlistActions() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["deseos", user?.id] });

  const add = useMutation({
    mutationFn: (id: number) => addToWishlist(id),
    onSuccess: () => {
      toast.success("Guardado en favoritos");
      invalidate();
    },
    onError: (e) => toast.error(getApiErrorMessage(e, "No se ha podido guardar en favoritos")),
  });

  const remove = useMutation({
    mutationFn: (id: number) => removeFromWishlist(id),
    onSuccess: (_data, id) => {
      // Igual que en la cesta: quitar es un toque, así que se puede deshacer.
      toast("Quitado de favoritos", {
        action: {
          label: "Deshacer",
          onClick: () => {
            addToWishlist(id)
              .then(invalidate)
              .catch((e) => toast.error(getApiErrorMessage(e, "No se ha podido volver a guardar")));
          },
        },
      });
      invalidate();
    },
    onError: (e) => toast.error(getApiErrorMessage(e, "No se ha podido quitar de favoritos")),
  });

  return { add, remove, isAuthenticated: Boolean(token) };
}
