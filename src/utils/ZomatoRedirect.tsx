const ZOMATO_URL = "https://www.zomato.com";

export const openZomatoForAmigos = () => {
  if (typeof window === "undefined") return;
  window.open(ZOMATO_URL, "_blank");
};

