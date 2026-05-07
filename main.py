from __future__ import annotations

import json
import os
import platform
import shutil
import ssl
import subprocess
import sys
import tempfile
import urllib.request
import unicodedata
import wave
from pathlib import Path

import numpy as np
import certifi
from llama_cpp import Llama
from phonemizer import phonemize
from piper_onnx import Piper


VOICE_NAME = "ru_RU-irina-medium"
VOICE_DIR = Path("voices") / VOICE_NAME
MODEL_PATH = VOICE_DIR / f"{VOICE_NAME}.onnx"
CONFIG_PATH = VOICE_DIR / f"{VOICE_NAME}.onnx.json"
HF_BASE_URL = (
    "https://huggingface.co/rhasspy/piper-voices/resolve/main/"
    "ru/ru_RU/irina/medium"
)
LLM_NAME = "Qwen2.5-1.5B-Instruct-Q4_K_M.gguf"
LLM_PATH = Path("models") / LLM_NAME
LLM_URL = (
    "https://huggingface.co/bartowski/Qwen2.5-1.5B-Instruct-GGUF/"
    f"resolve/main/{LLM_NAME}"
)
SYSTEM_PROMPT = (
    "Ты локальный голосовой помощник. Отвечай на русском языке, кратко, "
    "понятно и по делу. Если не уверен, так и скажи. В контексте ИИ и "
    "поиска RAG означает Retrieval-Augmented Generation: генерация ответа "
    "с предварительным поиском релевантного контекста."
)
CHAT_MARKERS = ("<|im_start|>", "<|im_end|>", "<|endoftext|>")


def download_file(url: str, destination: Path) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    tmp_destination = destination.with_suffix(destination.suffix + ".download")
    ssl_context = ssl.create_default_context(cafile=certifi.where())

    print(f"Скачиваю {destination.name}...")
    with urllib.request.urlopen(url, context=ssl_context) as response, tmp_destination.open("wb") as file:
        total = int(response.headers.get("Content-Length") or 0)
        downloaded = 0

        while True:
            chunk = response.read(1024 * 1024)
            if not chunk:
                break

            file.write(chunk)
            downloaded += len(chunk)

            if total:
                percent = downloaded / total * 100
                print(f"\r{percent:5.1f}% ({downloaded // 1024 // 1024} МБ)", end="")

    if total:
        print()

    tmp_destination.replace(destination)


def ensure_voice_files() -> None:
    if not MODEL_PATH.exists():
        download_file(f"{HF_BASE_URL}/{MODEL_PATH.name}", MODEL_PATH)

    if not CONFIG_PATH.exists():
        download_file(f"{HF_BASE_URL}/{CONFIG_PATH.name}", CONFIG_PATH)


def ensure_llm_file() -> None:
    if not LLM_PATH.exists():
        download_file(LLM_URL, LLM_PATH)


def load_espeak_voice(config_path: Path) -> str:
    with config_path.open("r", encoding="utf-8") as file:
        config = json.load(file)

    return config.get("espeak", {}).get("voice", "ru")


def sanitize_text(text: str) -> str:
    text = unicodedata.normalize("NFC", text)
    text = "".join(ch for ch in text if not 0xD800 <= ord(ch) <= 0xDFFF)

    for marker in CHAT_MARKERS:
        text = text.replace(marker, " ")

    text = text.replace("\x00", " ")
    return " ".join(text.split()).strip()


def text_to_phonemes(text: str, language: str) -> str:
    return phonemize(
        sanitize_text(text),
        language=language,
        backend="espeak",
        strip=True,
        preserve_punctuation=True,
        with_stress=True,
    )


def float_audio_to_int16(samples: np.ndarray) -> bytes:
    samples = np.asarray(samples, dtype=np.float32)
    samples = np.nan_to_num(samples)
    samples = np.clip(samples, -1.0, 1.0)
    return (samples * 32767).astype(np.int16).tobytes()


def save_wav(samples: np.ndarray, sample_rate: int, output_path: Path) -> None:
    with wave.open(str(output_path), "wb") as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(sample_rate)
        wav_file.writeframes(float_audio_to_int16(samples))


def play_wav(path: Path) -> None:
    if platform.system() == "Darwin" and shutil.which("afplay"):
        subprocess.run(["afplay", str(path)], check=True)
        return

    if shutil.which("aplay"):
        subprocess.run(["aplay", str(path)], check=True)
        return

    if shutil.which("ffplay"):
        subprocess.run(
            ["ffplay", "-nodisp", "-autoexit", "-loglevel", "quiet", str(path)],
            check=True,
        )
        return

    print(f"Не нашел аудиоплеер. WAV сохранен здесь: {path}")


def speak(piper: Piper, espeak_voice: str, text: str) -> None:
    text = sanitize_text(text)
    if not text:
        raise ValueError("ответ пустой после очистки текста")

    phonemes = text_to_phonemes(text, espeak_voice)
    samples, sample_rate = piper.create(phonemes, is_phonemes=True)

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp_file:
        wav_path = Path(tmp_file.name)

    try:
        save_wav(samples, sample_rate, wav_path)
        play_wav(wav_path)
    finally:
        wav_path.unlink(missing_ok=True)


def build_messages(question: str) -> list[dict[str, str]]:
    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": question},
    ]


def answer_question(llm: Llama, question: str) -> str:
    response = llm.create_chat_completion(
        messages=build_messages(sanitize_text(question)),
        max_tokens=220,
        temperature=0.6,
        top_p=0.9,
        repeat_penalty=1.08,
        stop=["<|im_end|>"],
    )
    return sanitize_text(response["choices"][0]["message"]["content"])


def main() -> int:
    sys.stdout.reconfigure(errors="replace")
    sys.stderr.reconfigure(errors="replace")

    ensure_voice_files()
    ensure_llm_file()

    print("Загружаю Piper-модель...")
    piper = Piper(str(MODEL_PATH), str(CONFIG_PATH))
    espeak_voice = load_espeak_voice(CONFIG_PATH)

    print("Загружаю локальную LLM...")
    llm = Llama(
        model_path=str(LLM_PATH),
        n_ctx=2048,
        n_threads=max(2, (os.cpu_count() or 4) - 1),
        verbose=False,
    )

    print("Готово. Пиши вопрос и жми Enter. Для выхода: пустая строка, exit или quit.")
    while True:
        try:
            question = input("> ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            return 0

        if not question or question.lower() in {"exit", "quit"}:
            return 0

        try:
            answer = answer_question(llm, question)
            print(f"\n{answer}\n")
            speak(piper, espeak_voice, answer)
        except Exception as exc:
            print(f"Не получилось ответить или озвучить текст: {exc}", file=sys.stderr)


if __name__ == "__main__":
    raise SystemExit(main())
