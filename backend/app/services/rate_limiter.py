import time
from collections import deque
from threading import Lock
from typing import Callable, Deque, Dict


class InMemoryRateLimiter:
    def __init__(self, now_provider: Callable[[], float] | None = None) -> None:
        # Tests can pass a fake clock through now_provider.
        self._now_provider = now_provider or time.monotonic
        self._requests_by_key: Dict[str, Deque[float]] = {}
        self._lock = Lock()

    def allow(self, key: str, limit: int, window_seconds: int) -> bool:
        now = self._now_provider()
        cutoff = now - window_seconds

        with self._lock:
            bucket = self._requests_by_key.setdefault(key, deque())
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()

            # If the user already used all allowed requests in the current window, block this one.
            if len(bucket) >= limit:
                return False

            bucket.append(now)
            return True

    def clear(self) -> None:
        with self._lock:
            self._requests_by_key.clear()


chat_complete_rate_limiter = InMemoryRateLimiter()
