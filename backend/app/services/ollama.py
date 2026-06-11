import asyncio
import json
import socket
from time import perf_counter
from typing import Any, Dict, List
from urllib import error as urllib_error
from urllib import request as urllib_request

OLLAMA_GENERATE_URL = "http://localhost:11434/api/generate"
OLLAMA_CHAT_URL = "http://localhost:11434/api/chat"
OLLAMA_MODEL = "llama3.2:3b"
OLLAMA_TIMEOUT_SECONDS = 120
OLLAMA_TEMPERATURE = 0.5
OLLAMA_TOP_P = 0.8
OLLAMA_MAX_NEW_TOKENS = 128
OLLAMA_KEEP_ALIVE = "30m"


class OllamaServiceError(Exception):
    pass


class OllamaUnavailableError(OllamaServiceError):
    pass


class OllamaModelUnavailableError(OllamaServiceError):
    pass


def _looks_like_model_error(message: str) -> bool:
    lowered = message.lower()
    return "model" in lowered and "not found" in lowered


def _safe_read_http_error(exc: urllib_error.HTTPError) -> str:
    try:
        return exc.read().decode("utf-8", errors="replace")
    except Exception:
        return ""


def _parse_streaming_generate_body(body: str) -> Dict[str, Any]:
    # Ollama can return newline-separated JSON chunks when streaming is enabled.
    aggregated_response_parts: list[str] = []
    last_payload: Dict[str, Any] = {}

    for raw_line in body.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        try:
            payload_json = json.loads(line)
        except json.JSONDecodeError:
            continue

        last_payload = payload_json
        response_chunk = str(payload_json.get("response", ""))
        if response_chunk:
            aggregated_response_parts.append(response_chunk)

    if aggregated_response_parts:
        last_payload["response"] = "".join(aggregated_response_parts)

    return last_payload


def _parse_streaming_chat_body(body: str) -> Dict[str, Any]:
    # Chat responses arrive as newline-delimited chunks with nested message content.
    aggregated_response_parts: list[str] = []
    last_payload: Dict[str, Any] = {}

    for raw_line in body.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        try:
            payload_json = json.loads(line)
        except json.JSONDecodeError:
            continue

        last_payload = payload_json
        message_payload = payload_json.get("message") or {}
        message_content = str(message_payload.get("content", ""))
        if message_content:
            aggregated_response_parts.append(message_content)

    if aggregated_response_parts:
        final_message = dict(last_payload.get("message") or {})
        final_message["content"] = "".join(aggregated_response_parts)
        last_payload["message"] = final_message

    return last_payload


def _parse_json_or_streaming_body(
    body: str,
    parser: Any,
) -> Dict[str, Any]:
    if "\n" in body:
        return parser(body)
    return json.loads(body)


class OllamaService:
    async def chat_with_diagnostics(
        self,
        messages: List[Dict[str, str]],
        *,
        temperature: float = OLLAMA_TEMPERATURE,
        top_p: float = OLLAMA_TOP_P,
        max_new_tokens: int = OLLAMA_MAX_NEW_TOKENS,
    ) -> tuple[str, Dict[str, float]]:
        return await asyncio.to_thread(
            self._chat_sync_with_diagnostics,
            messages,
            temperature,
            top_p,
            max_new_tokens,
        )

    async def chat(
        self,
        messages: List[Dict[str, str]],
        *,
        temperature: float = OLLAMA_TEMPERATURE,
        top_p: float = OLLAMA_TOP_P,
        max_new_tokens: int = OLLAMA_MAX_NEW_TOKENS,
    ) -> str:
        return await asyncio.to_thread(
            self._chat_sync,
            messages,
            temperature,
            top_p,
            max_new_tokens,
        )

    async def generate_with_diagnostics(
        self,
        message: str,
        *,
        temperature: float = OLLAMA_TEMPERATURE,
        top_p: float = OLLAMA_TOP_P,
        max_new_tokens: int = OLLAMA_MAX_NEW_TOKENS,
    ) -> tuple[str, Dict[str, float]]:
        return await asyncio.to_thread(
            self._generate_sync_with_diagnostics,
            message,
            temperature,
            top_p,
            max_new_tokens,
        )

    async def generate(
        self,
        message: str,
        *,
        temperature: float = OLLAMA_TEMPERATURE,
        top_p: float = OLLAMA_TOP_P,
        max_new_tokens: int = OLLAMA_MAX_NEW_TOKENS,
    ) -> str:
        return await asyncio.to_thread(
            self._generate_sync,
            message,
            temperature,
            top_p,
            max_new_tokens,
        )

    def _generate_sync_with_diagnostics(
        self, message: str, temperature: float, top_p: float, max_new_tokens: int
    ) -> tuple[str, Dict[str, float]]:
        # Keep one payload shape for both normal chat and diagnostics logging.
        payload = {
            "model": OLLAMA_MODEL,
            "prompt": message,
            "stream": True,
            "keep_alive": OLLAMA_KEEP_ALIVE,
            "options": {
                "temperature": temperature,
                "top_p": top_p,
                "num_predict": max_new_tokens,
            },
        }
        encoded_payload = json.dumps(payload).encode("utf-8")
        req = urllib_request.Request(
            url=OLLAMA_GENERATE_URL,
            data=encoded_payload,
            headers={"Content-Type": "application/json"},
            method="POST",
        )

        http_started_at = perf_counter()
        response_received_at = http_started_at

        try:
            with urllib_request.urlopen(req, timeout=OLLAMA_TIMEOUT_SECONDS) as response:
                response_received_at = perf_counter()
                body = response.read().decode("utf-8", errors="replace")
        except urllib_error.HTTPError as exc:
            error_body = _safe_read_http_error(exc)
            if exc.code == 404 and _looks_like_model_error(error_body):
                raise OllamaModelUnavailableError(
                    f"Ollama model '{OLLAMA_MODEL}' is unavailable. Pull it with: ollama pull {OLLAMA_MODEL}"
                )
            if exc.code == 404:
                raise OllamaUnavailableError("Ollama endpoint not found. Verify Ollama is running on port 11434.")
            if exc.code >= 500:
                raise OllamaUnavailableError("Ollama service is unavailable. Please try again.")
            raise OllamaUnavailableError("Ollama request failed.")
        except urllib_error.URLError as exc:
            reason = getattr(exc, "reason", "")
            if isinstance(reason, socket.timeout):
                raise OllamaUnavailableError("Ollama request timed out.")
            raise OllamaUnavailableError("Unable to connect to Ollama service.")
        except (socket.timeout, TimeoutError):
            raise OllamaUnavailableError("Ollama request timed out.")

        parse_started_at = perf_counter()
        try:
            payload_json = _parse_json_or_streaming_body(
                body,
                _parse_streaming_generate_body,
            )
        except json.JSONDecodeError:
            raise OllamaUnavailableError("Invalid response received from Ollama service.")
        parse_ms = (perf_counter() - parse_started_at) * 1000

        error_message = str(payload_json.get("error", "")).strip()
        if error_message:
            if _looks_like_model_error(error_message):
                raise OllamaModelUnavailableError(
                    f"Ollama model '{OLLAMA_MODEL}' is unavailable. Pull it with: ollama pull {OLLAMA_MODEL}"
                )
            raise OllamaUnavailableError("Ollama service returned an error.")

        response_text = str(payload_json.get("response", "")).strip()
        if not response_text:
            raise OllamaUnavailableError("Ollama returned an empty response.")

        diagnostics = {
            "http_request_start_ms": 0.0,
            "http_response_receive_ms": (response_received_at - http_started_at) * 1000,
            "json_parse_ms": parse_ms,
            "http_total_ms": (perf_counter() - http_started_at) * 1000,
            "keep_alive": OLLAMA_KEEP_ALIVE,
            "num_predict": float(max_new_tokens),
            "ollama_load_duration_ms": float(payload_json.get("load_duration", 0)) / 1_000_000,
            "ollama_total_duration_ms": float(payload_json.get("total_duration", 0)) / 1_000_000,
            "ollama_eval_duration_ms": float(payload_json.get("eval_duration", 0)) / 1_000_000,
            "ollama_prompt_eval_duration_ms": float(payload_json.get("prompt_eval_duration", 0)) / 1_000_000,
        }
        return response_text, diagnostics

    def _chat_sync_with_diagnostics(
        self, messages: List[Dict[str, str]], temperature: float, top_p: float, max_new_tokens: int
    ) -> tuple[str, Dict[str, float]]:
        # Use the chat endpoint when we already have system, user, and assistant roles prepared.
        payload = {
            "model": OLLAMA_MODEL,
            "messages": messages,
            "stream": True,
            "keep_alive": OLLAMA_KEEP_ALIVE,
            "options": {
                "temperature": temperature,
                "top_p": top_p,
                "num_predict": max_new_tokens,
            },
        }
        encoded_payload = json.dumps(payload).encode("utf-8")
        req = urllib_request.Request(
            url=OLLAMA_CHAT_URL,
            data=encoded_payload,
            headers={"Content-Type": "application/json"},
            method="POST",
        )

        http_started_at = perf_counter()
        response_received_at = http_started_at

        try:
            with urllib_request.urlopen(req, timeout=OLLAMA_TIMEOUT_SECONDS) as response:
                response_received_at = perf_counter()
                body = response.read().decode("utf-8", errors="replace")
        except urllib_error.HTTPError as exc:
            error_body = _safe_read_http_error(exc)
            if exc.code == 404 and _looks_like_model_error(error_body):
                raise OllamaModelUnavailableError(
                    f"Ollama model '{OLLAMA_MODEL}' is unavailable. Pull it with: ollama pull {OLLAMA_MODEL}"
                )
            if exc.code == 404:
                raise OllamaUnavailableError("Ollama chat endpoint not found. Verify Ollama is running on port 11434.")
            if exc.code >= 500:
                raise OllamaUnavailableError("Ollama service is unavailable. Please try again.")
            raise OllamaUnavailableError("Ollama chat request failed.")
        except urllib_error.URLError as exc:
            reason = getattr(exc, "reason", "")
            if isinstance(reason, socket.timeout):
                raise OllamaUnavailableError("Ollama request timed out.")
            raise OllamaUnavailableError("Unable to connect to Ollama service.")
        except (socket.timeout, TimeoutError):
            raise OllamaUnavailableError("Ollama request timed out.")

        parse_started_at = perf_counter()
        try:
            payload_json = _parse_json_or_streaming_body(
                body,
                _parse_streaming_chat_body,
            )
        except json.JSONDecodeError:
            raise OllamaUnavailableError("Invalid response received from Ollama service.")
        parse_ms = (perf_counter() - parse_started_at) * 1000

        error_message = str(payload_json.get("error", "")).strip()
        if error_message:
            if _looks_like_model_error(error_message):
                raise OllamaModelUnavailableError(
                    f"Ollama model '{OLLAMA_MODEL}' is unavailable. Pull it with: ollama pull {OLLAMA_MODEL}"
                )
            raise OllamaUnavailableError("Ollama service returned an error.")

        response_text = str((payload_json.get("message") or {}).get("content", "")).strip()
        if not response_text:
            raise OllamaUnavailableError("Ollama returned an empty response.")

        diagnostics = {
            "http_request_start_ms": 0.0,
            "http_response_receive_ms": (response_received_at - http_started_at) * 1000,
            "json_parse_ms": parse_ms,
            "http_total_ms": (perf_counter() - http_started_at) * 1000,
            "keep_alive": OLLAMA_KEEP_ALIVE,
            "num_predict": float(max_new_tokens),
            "ollama_load_duration_ms": float(payload_json.get("load_duration", 0)) / 1_000_000,
            "ollama_total_duration_ms": float(payload_json.get("total_duration", 0)) / 1_000_000,
            "ollama_eval_duration_ms": float(payload_json.get("eval_duration", 0)) / 1_000_000,
            "ollama_prompt_eval_duration_ms": float(payload_json.get("prompt_eval_duration", 0)) / 1_000_000,
        }
        return response_text, diagnostics

    def _generate_sync(self, message: str, temperature: float, top_p: float, max_new_tokens: int) -> str:
        response_text, _ = self._generate_sync_with_diagnostics(message, temperature, top_p, max_new_tokens)
        return response_text

    def _chat_sync(self, messages: List[Dict[str, str]], temperature: float, top_p: float, max_new_tokens: int) -> str:
        # Keep the public helper tiny and let the diagnostics path own the real request logic.
        response_text, _ = self._chat_sync_with_diagnostics(messages, temperature, top_p, max_new_tokens)
        return response_text
