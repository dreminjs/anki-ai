export async function copyStoryShareLink(
  storyId: string,
  shareText?: string,
): Promise<boolean> {
  const url = `${window.location.origin}/read/${storyId}`;
  const payload = shareText?.trim() ? `${shareText.trim()}\n${url}` : url;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(payload);
      return true;
    }
  } catch {
    // Fallback below.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = payload;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
