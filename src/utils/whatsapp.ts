interface OpenWhatsAppOrderOptions {
  phoneNumber: string;
  message: string;
}

export const openWhatsAppOrder = async ({
  phoneNumber,
  message,
}: OpenWhatsAppOrderOptions) => {
  if (typeof window === "undefined") {
    throw new Error("WhatsApp is only available in the browser.");
  }

  const encodedMessage = encodeURIComponent(message);
  const url = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

  const opened = window.open(url, "_blank");
  if (!opened) {
    throw new Error("Unable to open WhatsApp. Pop-up may have been blocked.");
  }
};

