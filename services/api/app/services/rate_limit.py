"""Small in-memory sliding-window rate limiter.

The site runs a single API container, so process memory is enough to stop casual abuse and
bound Claude spend without adding Redis. Limits are per uvicorn worker: with
WEB_CONCURRENCY=N the effective ceiling is up to N times the configured value. Move this to a
shared store if the API is ever scaled out.
"""

import ipaddress
import math
import time
from collections import deque
from collections.abc import Callable

from fastapi import Request

# Sweep idle keys once this many are tracked, so one-off IPs don't accumulate forever. The sweep
# walks every key, so it runs at most once per interval rather than on every hit.
_SWEEP_THRESHOLD = 10_000
_SWEEP_INTERVAL = 60.0
# Hard ceiling on tracked keys so a flood of distinct addresses can't grow memory without bound.
# Past it the least recently added key is dropped, which at worst resets that client's window.
_MAX_KEYS = 50_000


class SlidingWindowLimiter:
    """Allows at most `limit` hits per key within any rolling `window` seconds."""

    def __init__(
        self,
        limit: int,
        window: float,
        clock: Callable[[], float] = time.monotonic,
        max_keys: int = _MAX_KEYS,
    ) -> None:
        self.limit = limit
        self.window = window
        self._clock = clock
        self._max_keys = max_keys
        # dicts keep insertion order, so the first key is the oldest one tracked.
        self._hits: dict[str, deque[float]] = {}
        self._last_sweep = float("-inf")

    def hit(self, key: str) -> float | None:
        """Record a hit for `key`. Returns None if allowed, else seconds until a slot frees up.

        Rejected hits are not recorded, so a client that keeps retrying is not locked out longer.
        """
        now = self._clock()
        if len(self._hits) > _SWEEP_THRESHOLD and now - self._last_sweep >= _SWEEP_INTERVAL:
            self._sweep(now)
        hits = self._hits.get(key)
        if hits is None:
            while len(self._hits) >= self._max_keys:
                del self._hits[next(iter(self._hits))]
            hits = self._hits[key] = deque()
        while hits and hits[0] <= now - self.window:
            hits.popleft()
        if len(hits) >= self.limit:
            return max(hits[0] + self.window - now, 0.0)
        hits.append(now)
        return None

    def _sweep(self, now: float) -> None:
        self._last_sweep = now
        cutoff = now - self.window
        for key in [k for k, hits in self._hits.items() if not hits or hits[-1] <= cutoff]:
            del self._hits[key]


def retry_after_header(seconds: float) -> dict[str, str]:
    """Retry-After takes whole seconds; round up so clients never retry too early."""
    return {"Retry-After": str(max(1, math.ceil(seconds)))}


def _rate_key(address: str) -> str:
    """IPv6 clients usually control a whole /64, so they share one key per /64 prefix."""
    try:
        ip = ipaddress.ip_address(address)
    except ValueError:
        return address
    if isinstance(ip, ipaddress.IPv6Address):
        if ip.ipv4_mapped is not None:
            return str(ip.ipv4_mapped)
        return str(ipaddress.ip_network(f"{ip}/64", strict=False))
    return str(ip)


def client_ip(request: Request) -> str:
    """Best-effort client key for rate limiting (an IPv4 address or an IPv6 /64 prefix).

    Caddy has no trusted_proxies configured, so it ignores any incoming X-Forwarded-For and sets
    it from the peer address: the last (normally only) entry is the real client. Earlier entries
    can only be client-supplied. If a CDN is ever put in front with trusted_proxies, Caddy will
    keep the CDN's chain and this must pick the right entry instead.
    """
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        last = forwarded.split(",")[-1].strip()
        if last:
            return _rate_key(last)
    return _rate_key(request.client.host) if request.client else "unknown"
