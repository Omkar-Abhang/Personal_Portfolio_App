from types import SimpleNamespace

from app.services import rate_limit
from app.services.rate_limit import SlidingWindowLimiter, client_ip, retry_after_header


class FakeClock:
    def __init__(self) -> None:
        self.now = 1000.0

    def __call__(self) -> float:
        return self.now


def test_allows_up_to_limit_then_reports_wait():
    clock = FakeClock()
    limiter = SlidingWindowLimiter(limit=2, window=60, clock=clock)
    assert limiter.hit("a") is None
    clock.now += 10
    assert limiter.hit("a") is None
    clock.now += 5
    # Oldest hit (t=1000) frees up at t=1060; now is 1015.
    assert limiter.hit("a") == 45
    # Other keys are independent.
    assert limiter.hit("b") is None


def test_window_slides_and_rejections_are_not_recorded():
    clock = FakeClock()
    limiter = SlidingWindowLimiter(limit=1, window=60, clock=clock)
    assert limiter.hit("a") is None
    for _ in range(5):
        clock.now += 1
        assert limiter.hit("a") is not None
    clock.now = 1060.0
    assert limiter.hit("a") is None


def test_sweep_runs_at_most_once_per_interval(monkeypatch):
    monkeypatch.setattr(rate_limit, "_SWEEP_THRESHOLD", 2)
    clock = FakeClock()
    limiter = SlidingWindowLimiter(limit=5, window=10, clock=clock)
    for key in ("a", "b", "c"):
        limiter.hit(key)
    clock.now += 11  # a, b, c are now idle
    limiter.hit("d")  # over the threshold: sweeps a, b, c
    assert list(limiter._hits) == ["d"]

    for key in ("e", "f"):
        limiter.hit(key)
    clock.now += 11  # d, e, f idle, but the last sweep was only 11s ago
    limiter.hit("g")
    assert list(limiter._hits) == ["d", "e", "f", "g"]

    clock.now += rate_limit._SWEEP_INTERVAL
    limiter.hit("h")
    assert list(limiter._hits) == ["h"]


def test_key_cap_evicts_oldest_key():
    clock = FakeClock()
    limiter = SlidingWindowLimiter(limit=1, window=60, clock=clock, max_keys=2)
    assert limiter.hit("a") is None
    assert limiter.hit("b") is None
    assert limiter.hit("b") is not None  # existing keys don't trigger eviction
    assert limiter.hit("c") is None  # cap reached: "a" is dropped
    assert list(limiter._hits) == ["b", "c"]
    assert limiter.hit("a") is None  # its window restarted


def test_retry_after_rounds_up_to_whole_seconds():
    assert retry_after_header(0.2) == {"Retry-After": "1"}
    assert retry_after_header(44.1) == {"Retry-After": "45"}
    assert retry_after_header(0) == {"Retry-After": "1"}


def _request(headers: dict[str, str], host: str | None = "10.0.0.9") -> SimpleNamespace:
    client = SimpleNamespace(host=host) if host else None
    return SimpleNamespace(headers=headers, client=client)


def test_client_ip_uses_last_forwarded_entry():
    req = _request({"x-forwarded-for": "6.6.6.6, 203.0.113.7"})
    assert client_ip(req) == "203.0.113.7"  # type: ignore[arg-type]


def test_client_ip_falls_back_to_peer_address():
    assert client_ip(_request({})) == "10.0.0.9"  # type: ignore[arg-type]
    assert client_ip(_request({}, host=None)) == "unknown"  # type: ignore[arg-type]


def test_client_ip_groups_ipv6_by_64_prefix():
    a = _request({"x-forwarded-for": "2001:db8:1:2:aaaa::1"})
    b = _request({"x-forwarded-for": "2001:db8:1:2:ffff::9"})
    other = _request({"x-forwarded-for": "2001:db8:1:3::1"})
    assert client_ip(a) == client_ip(b) == "2001:db8:1:2::/64"  # type: ignore[arg-type]
    assert client_ip(other) == "2001:db8:1:3::/64"  # type: ignore[arg-type]
    peer = _request({}, host="2001:db8:1:2::5")
    assert client_ip(peer) == "2001:db8:1:2::/64"  # type: ignore[arg-type]


def test_client_ip_keeps_ipv4_and_invalid_values():
    assert client_ip(_request({"x-forwarded-for": "203.0.113.7"})) == "203.0.113.7"  # type: ignore[arg-type]
    mapped = _request({"x-forwarded-for": "::ffff:203.0.113.7"})
    assert client_ip(mapped) == "203.0.113.7"  # type: ignore[arg-type]
    assert client_ip(_request({"x-forwarded-for": "not-an-ip"})) == "not-an-ip"  # type: ignore[arg-type]
