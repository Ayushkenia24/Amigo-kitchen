import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/Cart";

const StickyOrderButton = () => {
  const { openCart } = useCart();

  return (
    <div className="fixed bottom-6 right-6 z-50 lg:hidden">
      <Button
        size="lg"
        className="w-14 h-14 rounded-full shadow-2xl bg-warm-orange hover:bg-warm-orange-dark animate-pulse-glow"
        type="button"
        onClick={openCart}
        aria-label="Open cart and checkout"
      >
        <ShoppingBag className="w-6 h-6 text-white" />
      </Button>
    </div>
  );
};

export default StickyOrderButton;
