export const triggerBrowserShare = async ({ title, text, url }) => {
  const shareUrl = url || window.location.href;
  const shareTitle = title || document.title;
  const shareText = text || shareTitle;

  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: shareUrl,
      });
      return { status: "shared" };
    } catch (err) {
      if (err?.name === "AbortError") {
        return { status: "cancelled" };
      }
      // Fall through to menu / clipboard if navigator.share fails
    }
  }

  return { status: "fallback", url: shareUrl };
};

export const copyToClipboard = async (text) => {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(textarea);
  return ok;
};
