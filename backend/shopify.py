import httpx

from backend.config import settings


class ShopifyError(Exception):
    """Raised when Shopify cannot be reached or returns an error."""


class ShopifyService:
    """
    Read-only Shopify service for Phoenix AI v0.1.

    No mutation methods are intentionally implemented.
    """

    def __init__(self):
        self.domain = settings.shopify_store_domain.strip()
        self.token = settings.shopify_access_token.strip()
        self.api_version = settings.shopify_api_version

    @property
    def configured(self) -> bool:
        return bool(self.domain and self.token)

    @property
    def base_url(self) -> str:
        domain = self.domain

        if domain.startswith("https://"):
            domain = domain.replace("https://", "", 1)

        if domain.startswith("http://"):
            domain = domain.replace("http://", "", 1)

        domain = domain.rstrip("/")

        return (
            f"https://{domain}"
            f"/admin/api/{self.api_version}"
        )

    def _headers(self) -> dict[str, str]:
        if not self.configured:
            raise ShopifyError(
                "Shopify is not configured. "
                "Set SHOPIFY_STORE_DOMAIN and "
                "SHOPIFY_ACCESS_TOKEN in .env."
            )

        return {
            "X-Shopify-Access-Token": self.token,
            "Accept": "application/json",
            "Content-Type": "application/json",
        }

    async def request(
        self,
        method: str,
        endpoint: str,
        params: dict | None = None,
    ) -> dict:
        """
        Generic read-only Shopify request.

        Only GET is accepted.
        """

        if method.upper() != "GET":
            raise ShopifyError(
                "Phoenix v0.1 is READ ONLY. "
                "Only GET requests are permitted."
            )

        url = f"{self.base_url}/{endpoint.lstrip('/')}"

        try:
            async with httpx.AsyncClient(
                timeout=20.0
            ) as client:

                response = await client.get(
                    url,
                    headers=self._headers(),
                    params=params,
                )

        except httpx.RequestError as exc:
            raise ShopifyError(
                f"Shopify network error: {exc}"
            ) from exc

        if response.status_code == 401:
            raise ShopifyError(
                "Shopify authentication failed. "
                "Check the access token."
            )

        if response.status_code == 403:
            raise ShopifyError(
                "Shopify denied access. "
                "Check the app permissions."
            )

        if response.status_code == 404:
            raise ShopifyError(
                "Shopify endpoint or shop not found."
            )

        if response.status_code == 429:
            raise ShopifyError(
                "Shopify rate limit reached. "
                "Try again later."
            )

        if response.status_code >= 400:
            raise ShopifyError(
                f"Shopify API error "
                f"{response.status_code}: "
                f"{response.text[:500]}"
            )

        try:
            return response.json()

        except ValueError as exc:
            raise ShopifyError(
                "Shopify returned invalid JSON."
            ) from exc

    async def get_products(
        self,
        limit: int = 50,
    ) -> dict:
        return await self.request(
            "GET",
            "/products.json",
            params={
                "limit": min(limit, 250),
            },
        )

    async def get_orders(
        self,
        limit: int = 50,
    ) -> dict:
        return await self.request(
            "GET",
            "/orders.json",
            params={
                "status": "any",
                "limit": min(limit, 250),
            },
        )

    async def get_shop(self) -> dict:
        return await self.request(
            "GET",
            "/shop.json",
        )
