export function getOAuthRedirectUrl(baseUrl, currentUrl) {
  return new URL(baseUrl, currentUrl).toString();
}
