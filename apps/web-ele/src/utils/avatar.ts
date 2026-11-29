/**
 * 头像地址归一化。
 *
 * 后端可能返回带域名的绝对地址（如 `http://10.254.253.187/api/v1/employees/{id}/avatar`）。
 * 这类地址会绕过当前站点的 `/api` 反向代理：域名/端口与前端部署不一致时，
 * 图片请求直接 404（浏览器控制台与页面会出现 Not Found）。
 * 因此把后端自有 API 的绝对地址改写成同源相对路径，让请求继续走代理（并携带登录态）；
 * 非 API 的外部图片地址保持原样。
 */
export function resolveAvatarUrl(rawUrl?: null | string): string {
  const url = (rawUrl ?? '').trim();
  if (!url) {
    return '';
  }
  if (!/^https?:\/\//i.test(url)) {
    return url;
  }
  try {
    const { pathname, search } = new URL(url);
    return pathname.startsWith('/api/') ? `${pathname}${search}` : url;
  } catch {
    return '';
  }
}
