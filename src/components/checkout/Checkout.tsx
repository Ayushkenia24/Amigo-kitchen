import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CartItem } from "@/components/cart/Cart";
import { openWhatsAppOrder } from "@/utils/whatsapp";

const checkoutSchema = z.object({
  name: z.string().min(1, "Name is required"),
  address: z.string().min(10, "Please enter a complete address"),
  paymentMethod: z.enum(["cash", "upi"], {
    required_error: "Please select a payment method",
  }),
  notes: z.string().max(300).optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

interface CheckoutProps {
  items: CartItem[];
  total: number;
  onBack: () => void;
  onOrderPlaced: () => void;
}

const ownerPhoneNumber = "919740841639";

const Checkout = ({ items, total, onBack, onOrderPlaced }: CheckoutProps) => {
  const [fallbackMessage, setFallbackMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: "",
      address: "",
      paymentMethod: "cash",
      notes: "",
    },
  });

  const handleSubmit = async (values: CheckoutFormValues) => {
    if (!items.length || total <= 0) {
      return;
    }

    setIsSubmitting(true);

    const itemsSummary = items
      .map((item) => `• ${item.name} x ${item.quantity} = ₹${(item.price * item.quantity).toFixed(2)}`)
      .join("\n");

    const message = [
      `New order for Amigo's Kitchen`,
      "",
      `Name: ${values.name}`,
      `Address: ${values.address}`,
      `Payment: ${values.paymentMethod === "cash" ? "Cash on Delivery" : "UPI"}`,
      values.notes ? `Notes: ${values.notes}` : null,
      "",
      "Items:",
      itemsSummary,
      "",
      `Total: ₹${total.toFixed(2)}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await openWhatsAppOrder({
        phoneNumber: ownerPhoneNumber,
        message,
      });
      onOrderPlaced();
    } catch (error) {
      console.error("WhatsApp order failed, showing fallback.", error);
      setFallbackMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!fallbackMessage) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fallbackMessage);
      }
    } catch (error) {
      console.error("Clipboard copy failed", error);
    }
  };

  const hasItems = items.length > 0 && total > 0;

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" type="button" onClick={onBack}>
          ← Back to cart
        </Button>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Total amount</p>
          <p className="text-lg font-semibold">₹{total.toFixed(2)}</p>
        </div>
      </div>

      <Form {...form}>
        <form
          className="space-y-4 overflow-y-auto pr-1"
          onSubmit={form.handleSubmit(handleSubmit)}
          aria-label="Checkout form"
        >
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input placeholder="Your full name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Delivery address</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Flat / Building, Street, Landmark, Area, City"
                    rows={3}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="paymentMethod"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Payment method (mock)</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex flex-col gap-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="cash" id="payment-cash" />
                      <Label htmlFor="payment-cash">Cash on Delivery</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="upi" id="payment-upi" />
                      <Label htmlFor="payment-upi">UPI (pay to cafe directly)</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Order notes (optional)</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Any extra instructions for the cafe"
                    rows={2}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white"
            disabled={!hasItems || isSubmitting}
          >
            {isSubmitting ? "Placing order..." : "Place order via WhatsApp"}
          </Button>
        </form>
      </Form>

      {fallbackMessage && (
        <div className="mt-4 border-t pt-4 space-y-2">
          <p className="text-sm font-medium text-red-600">
            WhatsApp did not open automatically.
          </p>
          <p className="text-xs text-muted-foreground">
            Please copy the message below and send it manually to our WhatsApp number{" "}
            <span className="font-semibold">+91 97408 41639</span>.
          </p>
          <Textarea
            value={fallbackMessage}
            readOnly
            rows={5}
            className="text-xs"
            aria-label="Order summary message to copy for WhatsApp"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopy}
          >
            Copy message
          </Button>
        </div>
      )}
    </div>
  );
};

export default Checkout;

