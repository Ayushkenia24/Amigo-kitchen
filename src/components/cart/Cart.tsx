import { createContext, useContext, useMemo, useState, ReactNode } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import Checkout from "@/components/checkout/Checkout";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "id" | "quantity">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  subtotal: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

const CartProvider = ({ children }: CartProviderProps) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isCheckout, setIsCheckout] = useState(false);

  const addItem: CartContextValue["addItem"] = (item) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.name === item.name && i.price === item.price);
      if (existing) {
        return prev.map((i) =>
          i === existing ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: `${item.name}-${item.price}-${Date.now()}`,
          name: item.name,
          price: item.price,
          quantity: 1,
        },
      ];
    });
    setIsOpen(true);
  };

  const removeItem: CartContextValue["removeItem"] = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity: CartContextValue["updateQuantity"] = (id, quantity) => {
    if (quantity <= 0) {
      removeItem(id);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const subtotal = useMemo(
    () => items.reduce((total, item) => total + item.price * item.quantity, 0),
    [items]
  );

  const openCart = () => {
    setIsCheckout(false);
    setIsOpen(true);
  };

  const closeCart = () => {
    setIsOpen(false);
    setIsCheckout(false);
  };

  const value: CartContextValue = {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    subtotal,
    isOpen,
    openCart,
    closeCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
      <Sheet open={isOpen} onOpenChange={(open) => (open ? openCart() : closeCart())}>
        <SheetContent side="right" className="flex flex-col w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{isCheckout ? "Checkout" : "Your Cart"}</SheetTitle>
          </SheetHeader>
          {!isCheckout ? (
            <div className="flex flex-col flex-1 mt-4">
              {items.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Your cart is empty. Add some delicious items from the menu to get started.
                </p>
              ) : (
                <>
                  <ScrollArea className="flex-1 pr-4">
                    <ul className="space-y-4">
                      {items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-3 border-b pb-3"
                        >
                          <div>
                            <p className="font-medium">{item.name}</p>
                            <p className="text-sm text-muted-foreground">
                              ₹{item.price.toFixed(2)} x {item.quantity}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex items-center border rounded-full">
                              <button
                                type="button"
                                className="px-3 py-1 text-sm"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                aria-label={`Decrease quantity of ${item.name}`}
                              >
                                -
                              </button>
                              <span className="px-3 py-1 text-sm">{item.quantity}</span>
                              <button
                                type="button"
                                className="px-3 py-1 text-sm"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                aria-label={`Increase quantity of ${item.name}`}
                              >
                                +
                              </button>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItem(item.id)}
                              aria-label={`Remove ${item.name} from cart`}
                            >
                              Remove
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </ScrollArea>
                  <div className="mt-4 border-t pt-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Subtotal</span>
                      <span className="font-semibold">₹{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>Delivery & taxes</span>
                      <span>Calculated at cafe</span>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        className="flex-1"
                        type="button"
                        onClick={clearCart}
                        disabled={items.length === 0}
                      >
                        Clear Cart
                      </Button>
                      <Button
                        className="flex-1 bg-warm-orange hover:bg-warm-orange-dark text-white"
                        type="button"
                        onClick={() => setIsCheckout(true)}
                        disabled={items.length === 0}
                      >
                        Proceed to Checkout
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex-1 mt-4">
              <Checkout
                items={items}
                total={subtotal}
                onBack={() => setIsCheckout(false)}
                onOrderPlaced={() => {
                  clearCart();
                  closeCart();
                }}
              />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </CartContext.Provider>
  );
};

const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

export { CartProvider, useCart };

