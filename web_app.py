from __future__ import annotations

import io
import json
import math
import os
import re
import shutil
import ssl
import threading
import unicodedata
import urllib.request
import uuid
import wave
from collections import Counter
from dataclasses import dataclass
from pathlib import Path

import certifi
import numpy as np
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from llama_cpp import Llama
from phonemizer import phonemize
from piper_onnx import Piper
from pydantic import BaseModel


BASE_DIR = Path(__file__).parent
STATIC_DIR = BASE_DIR / "static"
PRESET_CHAT_ID = "central-university"
PRESET_SOURCE_NAME = "Центральный университет"
PRESET_DOCUMENT_PATHS = [
    BASE_DIR / "data" / "central_university.md",
    BASE_DIR / "data" / "olympiads_fast_track.md",
]

RUSSIAN_VOICE_NAME = "ru_RU-irina-medium"
ENGLISH_VOICE_NAME = "en_US-lessac-medium"
VOICE_SPECS = {
    "ru": {
        "name": RUSSIAN_VOICE_NAME,
        "base_url": "https://huggingface.co/rhasspy/piper-voices/resolve/main/ru/ru_RU/irina/medium",
    },
    "en": {
        "name": ENGLISH_VOICE_NAME,
        "base_url": "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/lessac/medium",
    },
}

LLM_NAME = "Qwen2.5-1.5B-Instruct-Q4_K_M.gguf"
LLM_PATH = BASE_DIR / "models" / LLM_NAME
LLM_URL = (
    "https://huggingface.co/bartowski/Qwen2.5-1.5B-Instruct-GGUF/"
    f"resolve/main/{LLM_NAME}"
)

CHAT_MARKERS = ("<|im_start|>", "<|im_end|>", "<|endoftext|>")
TOKEN_RE = re.compile(r"[a-zа-яё0-9]+", re.IGNORECASE)
SUMMARY_TERMS = {
    "перескажи",
    "пересказ",
    "кратко",
    "summary",
    "summarize",
    "резюме",
    "сводка",
    "обзор",
    "суть",
    "основное",
    "основные",
    "ключев",
    "пункт",
    "пункты",
    "тезис",
    "тезисы",
    "вывод",
    "выводы",
    "список",
    "составь",
    "темы",
    "о чем",
    "о чём",
}
QUERY_STOP_WORDS = {
    "а",
    "алло",
    "бы",
    "был",
    "была",
    "были",
    "было",
    "вам",
    "вас",
    "вот",
    "всем",
    "всех",
    "где",
    "да",
    "для",
    "его",
    "если",
    "ещё",
    "еще",
    "же",
    "здравствуй",
    "здравствуйте",
    "зовут",
    "из",
    "или",
    "как",
    "какой",
    "какая",
    "какие",
    "каких",
    "какую",
    "ко",
    "мне",
    "меня",
    "можешь",
    "москва",
    "москве",
    "москвы",
    "мой",
    "моя",
    "мы",
    "на",
    "надо",
    "нам",
    "нас",
    "не",
    "ну",
    "о",
    "об",
    "он",
    "она",
    "они",
    "подскажи",
    "пожалуйста",
    "привет",
    "про",
    "расскажи",
    "с",
    "себя",
    "сделать",
    "скажите",
    "скажи",
    "так",
    "там",
    "тебя",
    "то",
    "ты",
    "у",
    "университет",
    "университета",
    "хочу",
    "центрального",
    "центральный",
    "что",
    "чтобы",
    "это",
    "я",
}
ALLOWED_TEXT_EXTENSIONS = {
    ".txt",
    ".md",
    ".markdown",
    ".rst",
    ".csv",
    ".json",
    ".jsonl",
    ".yaml",
    ".yml",
    ".toml",
    ".ini",
    ".cfg",
    ".log",
}
MAX_UPLOAD_BYTES = 5 * 1024 * 1024


class ChatRequest(BaseModel):
    clientId: str
    chatId: str
    question: str
    voice: bool = False


class TtsRequest(BaseModel):
    text: str


@dataclass
class SearchResult:
    chunk: int
    text: str
    score: float


@dataclass
class ChatMessage:
    role: str
    text: str


@dataclass
class ChatSession:
    id: str
    title: str
    source_name: str | None
    document_text: str
    index: RagIndex | None
    read_only: bool = False
    messages: list[ChatMessage] | None = None

    def __post_init__(self) -> None:
        if self.messages is None:
            self.messages = []

    @property
    def ready(self) -> bool:
        return self.index is not None


@dataclass
class ClientState:
    chats: dict[str, ChatSession]
    active_chat_id: str


@dataclass
class RagIndex:
    source_name: str
    chunks: list[str]
    chunk_numbers: list[int]
    token_counts: list[Counter[str]]
    doc_lengths: list[int]
    doc_freqs: Counter[str]
    avg_doc_length: float

    @classmethod
    def build(cls, source_name: str, chunks: list[str], chunk_numbers: list[int]) -> "RagIndex":
        token_counts = [Counter(tokenize(chunk)) for chunk in chunks]
        doc_lengths = [sum(counter.values()) for counter in token_counts]
        doc_freqs: Counter[str] = Counter()

        for counter in token_counts:
            doc_freqs.update(counter.keys())

        avg_doc_length = sum(doc_lengths) / max(1, len(doc_lengths))
        return cls(source_name, chunks, chunk_numbers, token_counts, doc_lengths, doc_freqs, avg_doc_length)

    def search(self, query: str, limit: int = 5) -> list[SearchResult]:
        query_terms = tokenize(query)
        if not query_terms:
            return self.fallback(limit)

        scores: list[tuple[float, int]] = []
        total_docs = len(self.chunks)
        k1 = 1.5
        b = 0.75

        for doc_index, counter in enumerate(self.token_counts):
            score = 0.0
            doc_length = self.doc_lengths[doc_index] or 1
            chunk_text = self.chunks[doc_index].lower()

            for term in query_terms:
                frequency = counter.get(term, 0)
                if not frequency:
                    continue

                doc_frequency = self.doc_freqs[term]
                idf = math.log(1 + (total_docs - doc_frequency + 0.5) / (doc_frequency + 0.5))
                denominator = frequency + k1 * (1 - b + b * doc_length / self.avg_doc_length)
                score += idf * frequency * (k1 + 1) / denominator

            score += search_boost(query_terms, chunk_text)

            if score > 0:
                scores.append((score, doc_index))

        scores.sort(reverse=True)
        results = [
            SearchResult(chunk=self.chunk_numbers[index], text=self.chunks[index], score=score)
            for score, index in scores[:limit]
        ]
        return results or self.fallback(limit)

    def fallback(self, limit: int = 5) -> list[SearchResult]:
        return [
            SearchResult(chunk=self.chunk_numbers[index], text=self.chunks[index], score=0.0)
            for index in range(min(limit, len(self.chunks)))
        ]

    def overview(self, limit: int = 8, max_context_chars: int = 6000) -> list[SearchResult]:
        results: list[SearchResult] = []
        total_chars = 0

        for index, chunk in enumerate(self.chunks):
            if len(results) >= limit:
                break

            if results and total_chars + len(chunk) > max_context_chars:
                break

            results.append(SearchResult(chunk=self.chunk_numbers[index], text=chunk, score=0.0))
            total_chars += len(chunk)

        return results


app = FastAPI(title="Local RAG Voice Assistant")
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

state_lock = threading.Lock()
llm_lock = threading.Lock()
tts_lock = threading.Lock()
clients: dict[str, ClientState] = {}
llm: Llama | None = None
piper: Piper | None = None
espeak_voice = "ru"
voice_cache: dict[str, tuple[Piper, str]] = {}


def sanitize_text(text: str) -> str:
    text = unicodedata.normalize("NFC", text or "")
    text = "".join(ch for ch in text if not 0xD800 <= ord(ch) <= 0xDFFF)

    for marker in CHAT_MARKERS:
        text = text.replace(marker, " ")

    text = text.replace("\x00", " ")
    return " ".join(text.split()).strip()


def normalize_document_text(text: str) -> str:
    text = unicodedata.normalize("NFC", text or "")
    text = "".join(ch for ch in text if not 0xD800 <= ord(ch) <= 0xDFFF)
    text = text.replace("\x00", " ")
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def tokenize(text: str) -> list[str]:
    return TOKEN_RE.findall(sanitize_text(text).lower())


def unique_terms(terms: list[str]) -> list[str]:
    seen: set[str] = set()
    result: list[str] = []

    for term in terms:
        if term in seen:
            continue
        seen.add(term)
        result.append(term)

    return result


def build_search_query(question: str) -> str:
    clean_question = sanitize_text(question)
    lower_question = clean_question.lower()
    original_terms = tokenize(clean_question)
    terms = [
        term
        for term in original_terms
        if term not in QUERY_STOP_WORDS and (len(term) > 2 or term in {"ai", "ml", "ии", "цу", "егэ"})
    ]

    expanded_terms: list[str] = []
    if any(term in lower_question for term in ("поступ", "абитуриент", "мечта", "посовет", "совет", "с чего начать")):
        expanded_terms.extend(
            [
                "поступление",
                "бакалавриат",
                "егэ",
                "баллы",
                "грант",
                "олимпиады",
                "направления",
                "приемная",
                "комиссия",
            ]
        )

    if any(term in lower_question for term in ("программ", "код", "разработ", "backend", "frontend", "software")):
        expanded_terms.extend(["разработка", "программирование", "информатика", "prod", "алгоритмы"])

    if any(term in lower_question for term in ("ии", "ai", "ml", "нейро", "данн", "аналит")):
        expanded_terms.extend(["искусственный интеллект", "анализ данных", "dano", "ai challenge"])

    if any(term in lower_question for term in ("эконом", "бизнес", "финанс", "обществ")):
        expanded_terms.extend(["бизнес", "аналитика", "экономика", "dano", "deadline"])

    if any(term in lower_question for term in ("общеж", "общаг", "кампус", "отел", "прожив", "засел", "адрес")):
        expanded_terms.extend(["кампус-отели", "проживание", "заселение", "адрес"])

    if any(term in lower_question for term in ("егэ", "балл", "экзам", "предмет")):
        expanded_terms.extend(["поступление", "егэ", "баллы", "предметы", "профильная математика"])

    if any(term in lower_question for term in ("грант", "олимпиад", "конкурс", "бви", "фаст")):
        expanded_terms.extend(["грант", "олимпиады", "конкурс грантов", "фаст-трек"])

    query_terms = unique_terms(terms + tokenize(" ".join(expanded_terms)))
    if not query_terms:
        return clean_question

    return " ".join(query_terms)


def search_boost(query_terms: list[str], chunk_text: str) -> float:
    terms = set(query_terms)
    boost = 0.0

    if terms & {"егэ", "балл", "баллы", "экзамен", "предмет", "предметы", "поступление", "бакалавриат"}:
        if "поступление и егэ" in chunk_text or "для направлений" in chunk_text:
            boost += 7.0
        if "направления и места" in chunk_text or "направления бакалавриата" in chunk_text:
            boost += 5.0
        if "олимпиады и гранты" in chunk_text or "конкурс грантов" in chunk_text:
            boost += 4.0

    if terms & {"олимпиада", "олимпиады", "олимпиад", "грант", "гранты"}:
        if "олимпиады и гранты" in chunk_text or "конкурс грантов" in chunk_text:
            boost += 5.0
        if "что рекомендовать" in chunk_text or "олимпиады и проектные конкурсы" in chunk_text:
            boost += 5.0

    if terms & {"программировать", "программирование", "программист", "код", "prod", "backend", "frontend", "алгоритмы"}:
        if "что рекомендовать программисту" in chunk_text or "prod" in chunk_text:
            boost += 8.0

    if terms & {"экономика", "экономику", "экономист", "финансы", "финансист", "бизнес", "дедлайн", "deadline"}:
        if "что рекомендовать тем, кто знает экономику" in chunk_text or "deadline" in chunk_text or "финансист" in chunk_text:
            boost += 8.0

    if terms & {"ии", "ai", "ml", "нейросети", "нейросеть", "данные", "аналитика", "dano"}:
        if "искусственный интеллект" in chunk_text or "dano" in chunk_text or "ai challenge" in chunk_text:
            boost += 6.0

    if terms & {"общежитие", "общага", "кампус", "отель", "проживание", "заселение"}:
        if "кампус-отели" in chunk_text or "проживание" in chunk_text:
            boost += 5.0

    if terms & {"направление", "направления", "программа", "программы", "major", "majors"}:
        if "направления бакалавриата" in chunk_text or "majors" in chunk_text:
            boost += 3.0

    return boost


def is_overview_question(question: str) -> bool:
    clean_question = sanitize_text(question).lower()
    return any(term in clean_question for term in SUMMARY_TERMS)


def is_olympiad_recommendation_question(question: str) -> bool:
    clean_question = sanitize_text(question).lower()
    has_olympiad_intent = any(term in clean_question for term in ("олимпиад", "конкурс", "грант", "фаст-трек", "fast-track"))
    has_recommendation_intent = any(term in clean_question for term in ("какие", "что писать", "писать", "подойдет", "подойдёт", "рекоменду", "умею", "знаю"))
    return has_olympiad_intent and has_recommendation_intent


def build_olympiad_recommendation(question: str) -> str:
    clean_question = sanitize_text(question).lower()
    items: list[str] = []

    if any(term in clean_question for term in ("программ", "код", "backend", "frontend", "разработ", "алгоритм")):
        items.extend(
            [
                "`PROD` — олимпиада по промышленной разработке. Для 10–11 классов: победитель заключительного этапа — грант 100%, призер — 75%, участник — 40%.",
                "Всероссийская командная олимпиада школьников по программированию — для 10–11 классов, победитель или призер получает грант 50%.",
                "Турнир «Решись!» от Центрального университета, особенно IT-трек: в перечне есть гранты 40–50% за сильные результаты.",
                "Кружок по олимпиадному программированию от «Яндекс.Кружок» — статус выпускника дает грант 50%.",
                "Курсы Т-Образования по алгоритмам и структурам данных — статус выпускника дает грант 50%.",
                "`Innopolis Open`, «ТехноКубок», Вузовско-академическая олимпиада по информатике и открытые олимпиады по программированию — хорошие дополнительные варианты по информатике.",
            ]
        )

    if any(term in clean_question for term in ("эконом", "финанс", "бизнес", "обществ", "аналитик", "deadline", "дедлайн")):
        items.extend(
            [
                "`DANO` — национальная олимпиада по анализу данных. Для 10–11 классов: победитель заключительного этапа — грант 100%, призер — 75%, участник — 40%.",
                "`DEADLINE` — кейс-чемпионат Центрального университета, не срок подачи. Для 10–11 классов: победитель заключительного этапа — 100%, призер — 75%, участник — 40%.",
                "«Высшая проба» по экономике или обществознанию — полезна для Бизнеса и аналитики.",
                "«Миссия выполнима. Твое призвание — финансист!» — вариант для финансов и обществознания.",
                "«Сибириада. Шаг в мечту», Плехановская олимпиада и олимпиада имени Н. Д. Кондратьева — дополнительные варианты по экономике.",
            ]
        )

    if any(term in clean_question for term in ("ии", "ai", "ml", "нейро", "данн", "data")):
        items.extend(
            [
                "`AI Challenge` — конкурс для интереса к искусственному интеллекту: победитель или призер получает грант 50%.",
                "`DANO` — хороший вариант для анализа данных и аналитики.",
                "Всероссийская олимпиада по искусственному интеллекту и `Northern Eurasia OAI` — варианты для ИИ-направления.",
                "`Innopolis Open`, профиль Искусственный интеллект, тоже подходит.",
            ]
        )

    if not items:
        items = [
            "`PROD` — если ближе программирование и разработка.",
            "`DANO` — если ближе аналитика, данные, экономика или бизнес.",
            "`DEADLINE` — если интересны кейсы, бизнес-задачи и проектное мышление.",
            "`AI Challenge` — если интересен искусственный интеллект.",
            "ВсОШ по математике, информатике, физике или экономике — самый сильный вариант: победители и призеры заключительного этапа дают 100% грант.",
        ]

    unique_items = list(dict.fromkeys(items))
    intro = "По загруженному перечню для гранта и фаст-трека тебе стоит рассмотреть:"
    return intro + "\n" + "\n".join(f"{index}. {item}" for index, item in enumerate(unique_items[:8], start=1))


def download_file(url: str, destination: Path) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    tmp_destination = destination.with_suffix(destination.suffix + ".download")
    ssl_context = ssl.create_default_context(cafile=certifi.where())

    with urllib.request.urlopen(url, context=ssl_context) as response, tmp_destination.open("wb") as file:
        shutil.copyfileobj(response, file)

    tmp_destination.replace(destination)


def ensure_model_files() -> None:
    for spec in VOICE_SPECS.values():
        voice_dir = BASE_DIR / "voices" / spec["name"]
        model_path = voice_dir / f"{spec['name']}.onnx"
        config_path = voice_dir / f"{spec['name']}.onnx.json"

        if not model_path.exists():
            download_file(f"{spec['base_url']}/{model_path.name}", model_path)

        if not config_path.exists():
            download_file(f"{spec['base_url']}/{config_path.name}", config_path)

    if not LLM_PATH.exists():
        download_file(LLM_URL, LLM_PATH)


def get_llm() -> Llama:
    global llm

    if llm is None:
        ensure_model_files()
        llm = Llama(
            model_path=str(LLM_PATH),
            n_ctx=4096,
            n_threads=max(2, (os.cpu_count() or 4) - 1),
            verbose=False,
        )

    return llm


def load_espeak_voice(config_path: Path) -> str:
    with config_path.open("r", encoding="utf-8") as file:
        config = json.load(file)

    return config.get("espeak", {}).get("voice", "ru")


def get_piper(language: str) -> tuple[Piper, str]:
    if language not in VOICE_SPECS:
        language = "ru"

    if language not in voice_cache:
        ensure_model_files()
        spec = VOICE_SPECS[language]
        voice_dir = BASE_DIR / "voices" / spec["name"]
        model_path = voice_dir / f"{spec['name']}.onnx"
        config_path = voice_dir / f"{spec['name']}.onnx.json"
        voice_cache[language] = (Piper(str(model_path), str(config_path)), load_espeak_voice(config_path))

    return voice_cache[language]


def decode_text_file(file_bytes: bytes) -> str:
    for encoding in ("utf-8-sig", "utf-8", "cp1251", "latin-1"):
        try:
            return file_bytes.decode(encoding)
        except UnicodeDecodeError:
            continue

    return file_bytes.decode("utf-8", errors="replace")


def split_into_chunks(text: str, max_chars: int = 1200, overlap: int = 180) -> tuple[list[str], list[int]]:
    chunks: list[str] = []
    chunk_numbers: list[int] = []
    normalized_text = normalize_document_text(text)
    paragraphs = [
        part.strip()
        for part in re.split(r"(?<=[.!?])\s+|\n{2,}|^#{1,6}\s+", normalized_text, flags=re.MULTILINE)
        if part.strip()
    ]
    current = ""

    def append_chunk(value: str) -> None:
        clean_value = sanitize_text(value)
        if clean_value:
            chunks.append(clean_value)
            chunk_numbers.append(len(chunks))

    for paragraph in paragraphs:
        if len(current) + len(paragraph) + 1 <= max_chars:
            current = f"{current} {paragraph}".strip()
            continue

        if current:
            append_chunk(current)
            current = current[-overlap:].strip()

        if len(paragraph) > max_chars:
            for start in range(0, len(paragraph), max_chars - overlap):
                append_chunk(paragraph[start : start + max_chars])
            current = ""
        else:
            current = paragraph

    if current:
        append_chunk(current)

    return chunks, chunk_numbers


def build_index_from_text(source_name: str, text: str) -> RagIndex:
    chunks, chunk_numbers = split_into_chunks(text)
    if not chunks:
        raise ValueError("Не получилось разбить документ на фрагменты.")

    return RagIndex.build(source_name, chunks, chunk_numbers)


def build_preset_chat() -> ChatSession:
    document_text = "\n\n".join(
        normalize_document_text(path.read_text(encoding="utf-8"))
        for path in PRESET_DOCUMENT_PATHS
    )
    return ChatSession(
        id=PRESET_CHAT_ID,
        title="Центральный университет",
        source_name=PRESET_SOURCE_NAME,
        document_text=document_text,
        index=build_index_from_text(PRESET_SOURCE_NAME, document_text),
        read_only=True,
        messages=[
            ChatMessage(
                role="assistant",
                text=(
                    "Я уже настроен на тему Центрального университета. "
                    "Можешь спросить про поступление, гранты, олимпиады, ЕГЭ, кампус-отели или направления бакалавриата."
                ),
            )
        ],
    )


def build_empty_chat() -> ChatSession:
    chat_id = uuid.uuid4().hex
    return ChatSession(
        id=chat_id,
        title="Новый чат",
        source_name=None,
        document_text="",
        index=None,
        read_only=False,
        messages=[ChatMessage(role="assistant", text="Загрузи текстовый файл, и я буду отвечать только по его содержимому.")],
    )


def get_client_state(client_id: str) -> ClientState:
    clean_client_id = sanitize_text(client_id)
    if not clean_client_id:
        raise HTTPException(status_code=400, detail="clientId пустой.")

    with state_lock:
        if clean_client_id not in clients:
            preset_chat = build_preset_chat()
            clients[clean_client_id] = ClientState(
                chats={preset_chat.id: preset_chat},
                active_chat_id=preset_chat.id,
            )

        return clients[clean_client_id]


def get_chat_session(client_id: str, chat_id: str) -> ChatSession:
    client_state = get_client_state(client_id)
    chat = client_state.chats.get(chat_id)
    if chat is None:
        raise HTTPException(status_code=404, detail="Чат не найден.")

    return chat


def serialize_chat(chat: ChatSession) -> dict[str, object]:
    return {
        "id": chat.id,
        "title": chat.title,
        "sourceName": chat.source_name,
        "ready": chat.ready,
        "readOnly": chat.read_only,
        "chunks": len(chat.index.chunks) if chat.index else 0,
        "messages": [{"role": message.role, "text": message.text} for message in (chat.messages or [])],
    }


def sentence_key(sentence: str) -> str:
    return re.sub(r"[^a-zа-яё0-9]+", "", sanitize_text(sentence).lower())


def dedupe_text_sentences(text: str, seen: set[str] | None = None) -> str:
    local_seen = seen if seen is not None else set()
    parts = re.split(r"(?<=[.!?])\s+", sanitize_text(text))
    kept: list[str] = []

    for part in parts:
        clean_part = sanitize_text(part)
        if not clean_part:
            continue

        key = sentence_key(clean_part)
        if len(key) > 28 and key in local_seen:
            continue

        if len(key) > 28:
            local_seen.add(key)
        kept.append(clean_part)

    return sanitize_text(" ".join(kept))


def build_prompt(
    question: str,
    results: list[SearchResult],
    source_name: str,
    overview_mode: bool = False,
) -> list[dict[str, str]]:
    seen_context_sentences: set[str] = set()
    context = "\n\n".join(
        f"[Фрагмент {result.chunk}]\n{dedupe_text_sentences(result.text, seen_context_sentences)}"
        for result in results
    )
    if overview_mode:
        task = (
            "Пользователь просит пересказ, обзор или основные темы документа. "
            "Если пользователь просит пункты, тезисы или список, ответь нумерованным списком "
            "и соблюдай запрошенное количество пунктов, если оно указано. "
            "Иначе сделай краткое резюме предоставленного контекста в 3-6 предложениях. "
            "Не говори, что информации недостаточно, если в контексте есть хоть какой-то содержательный текст."
        )
    else:
        task = (
            "Ответь на русском языке. Используй только контекст выше. "
            "Отвечай по-человечески: сначала дай прямой ответ, затем 2-5 практичных пунктов, если вопрос просит совет. "
            "Если пользователь написал приветствие, имя, город или личную мотивацию, не считай это отсутствием информации: "
            "отбрось лишние личные детали и ответь по смыслу вопроса на основе контекста. "
            "Если вопрос просит экзамены, предметы, баллы, олимпиады, гранты или условия проживания, перечисли все найденные условия и числа. "
            "Не повторяй одну и ту же мысль или предложение дважды. "
            "Если ты уже перечислил хотя бы один релевантный пункт из контекста, не добавляй фразу о недостатке информации. "
            "Если точного ответа на личную ситуацию нет, скажи это мягко и дай общий следующий шаг из контекста."
        )

    user_prompt = f"Документ: {source_name}\n\nКонтекст:\n{context}\n\nВопрос пользователя: {question}\n\n{task}"

    return [
        {
            "role": "system",
            "content": (
                "Ты RAG-ассистент по загруженной документации. "
                "Отвечай дружелюбно, кратко, точно и без выдуманных фактов."
            ),
        },
        {"role": "user", "content": user_prompt},
    ]


def answer_with_rag(chat: ChatSession, question: str) -> tuple[str, list[SearchResult]]:
    index = chat.index
    if index is None:
        raise HTTPException(status_code=409, detail="Сначала загрузите текстовый документ.")

    clean_question = sanitize_text(question)
    if not clean_question:
        raise HTTPException(status_code=400, detail="Вопрос пустой.")

    overview_mode = is_overview_question(clean_question)
    search_query = build_search_query(clean_question)
    results = index.overview() if overview_mode else index.search(search_query, limit=7)

    if is_olympiad_recommendation_question(clean_question):
        return build_olympiad_recommendation(clean_question), results

    with llm_lock:
        response = get_llm().create_chat_completion(
            messages=build_prompt(clean_question, results, chat.source_name or chat.title, overview_mode),
            max_tokens=320,
            temperature=0.2,
            top_p=0.85,
            repeat_penalty=1.08,
            stop=["<|im_end|>"],
        )

    answer = dedupe_text_sentences(sanitize_text(response["choices"][0]["message"]["content"]))
    answer = remove_contradictory_refusal(answer)
    if not answer:
        answer = "Не получилось сформировать ответ по найденному контексту."

    return answer, results


def remove_contradictory_refusal(answer: str) -> str:
    if "нет достаточной информации" not in answer.lower():
        return answer

    has_concrete_content = bool(
        re.search(
            r"`[^`]+`|PROD|DANO|DEADLINE|AI Challenge|Высшая проба|ТехноКубок|Innopolis|Яндекс|Решись|олимпиад|конкурс|грант|ЕГЭ|балл",
            answer,
            flags=re.IGNORECASE,
        )
    )
    if not has_concrete_content:
        return answer

    cleaned = re.sub(
        r"\s*В документе нет достаточной информации[^.?!]*(?:[.?!]|$)",
        "",
        answer,
        flags=re.IGNORECASE,
    )
    return sanitize_text(cleaned)


def float_audio_to_int16(samples: np.ndarray) -> bytes:
    samples = np.asarray(samples, dtype=np.float32)
    samples = np.nan_to_num(samples)
    samples = np.clip(samples, -1.0, 1.0)
    return (samples * 32767).astype(np.int16).tobytes()


def classify_tts_char(char: str) -> str | None:
    lower_char = char.lower()
    if "a" <= lower_char <= "z":
        return "en"
    if "а" <= lower_char <= "я" or lower_char == "ё":
        return "ru"
    return None


def split_tts_segments(text: str) -> list[tuple[str, str]]:
    segments: list[tuple[str, str]] = []
    current_language = "ru"
    current_text = ""

    for char in text:
        char_language = classify_tts_char(char)

        if char_language and char_language != current_language and current_text.strip():
            segments.append((current_language, current_text))
            current_text = char
            current_language = char_language
            continue

        if char_language:
            current_language = char_language

        current_text += char

    if current_text.strip():
        segments.append((current_language, current_text))

    return merge_short_tts_segments(segments)


def merge_short_tts_segments(segments: list[tuple[str, str]]) -> list[tuple[str, str]]:
    merged: list[tuple[str, str]] = []

    for language, text in segments:
        clean_text = sanitize_text(text)
        if not clean_text:
            continue

        if merged and merged[-1][0] == language:
            previous_language, previous_text = merged[-1]
            merged[-1] = (previous_language, f"{previous_text} {clean_text}")
        else:
            merged.append((language, clean_text))

    return merged


def synthesize_segment(language: str, text: str) -> tuple[np.ndarray, int]:
    local_piper, local_espeak_voice = get_piper(language)
    phonemes = phonemize(
        text,
        language=local_espeak_voice,
        backend="espeak",
        strip=True,
        preserve_punctuation=True,
        with_stress=True,
    )
    samples, sample_rate = local_piper.create(phonemes, is_phonemes=True)
    return np.asarray(samples, dtype=np.float32), sample_rate


def resample_audio(samples: np.ndarray, source_rate: int, target_rate: int) -> np.ndarray:
    if source_rate == target_rate or len(samples) == 0:
        return samples

    source_positions = np.linspace(0, len(samples) - 1, num=len(samples))
    target_length = max(1, round(len(samples) * target_rate / source_rate))
    target_positions = np.linspace(0, len(samples) - 1, num=target_length)
    return np.interp(target_positions, source_positions, samples).astype(np.float32)


def synthesize_wav(text: str) -> bytes:
    clean_text = sanitize_text(text)
    if not clean_text:
        raise HTTPException(status_code=400, detail="Текст для озвучки пустой.")

    with tts_lock:
        segment_results = [synthesize_segment(language, segment_text) for language, segment_text in split_tts_segments(clean_text)]

    if not segment_results:
        raise HTTPException(status_code=400, detail="Текст для озвучки пустой.")

    sample_rate = segment_results[0][1]
    pause = np.zeros(round(sample_rate * 0.08), dtype=np.float32)
    audio_parts: list[np.ndarray] = []

    for index, (samples, source_rate) in enumerate(segment_results):
        if index > 0:
            audio_parts.append(pause)
        audio_parts.append(resample_audio(samples, source_rate, sample_rate))

    samples = np.concatenate(audio_parts)

    wav_buffer = io.BytesIO()
    with wave.open(wav_buffer, "wb") as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(sample_rate)
        wav_file.writeframes(float_audio_to_int16(samples))

    return wav_buffer.getvalue()


@app.get("/")
def index_page() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/api/status")
def status(client_id: str = "") -> dict[str, object]:
    client_state = get_client_state(client_id)
    active_chat = client_state.chats[client_state.active_chat_id]

    return {
        "ready": active_chat.ready,
        "sourceName": active_chat.source_name,
        "chunks": len(active_chat.index.chunks) if active_chat.index else 0,
        "llmModel": LLM_NAME,
        "voiceModel": f"{RUSSIAN_VOICE_NAME} + {ENGLISH_VOICE_NAME}",
        "activeChatId": active_chat.id,
        "chats": [serialize_chat(chat) for chat in client_state.chats.values()],
    }


@app.get("/api/chats")
def list_chats(client_id: str) -> dict[str, object]:
    client_state = get_client_state(client_id)
    return {
        "activeChatId": client_state.active_chat_id,
        "chats": [serialize_chat(chat) for chat in client_state.chats.values()],
    }


@app.post("/api/chats")
def create_chat(client_id: str) -> dict[str, object]:
    client_state = get_client_state(client_id)
    chat = build_empty_chat()
    with state_lock:
        client_state.chats[chat.id] = chat
        client_state.active_chat_id = chat.id

    return {"activeChatId": chat.id, "chat": serialize_chat(chat)}


@app.get("/api/document")
def get_document(client_id: str, chat_id: str) -> dict[str, object]:
    chat = get_chat_session(client_id, chat_id)
    return {
        "chatId": chat.id,
        "sourceName": chat.source_name,
        "readOnly": chat.read_only,
        "text": chat.document_text,
    }


@app.post("/api/upload")
async def upload_document(
    client_id: str = Form(...),
    chat_id: str = Form(...),
    file: UploadFile = File(...),
) -> dict[str, object]:
    chat = get_chat_session(client_id, chat_id)
    if chat.read_only:
        raise HTTPException(status_code=403, detail="Этот чат уже настроен и не редактируется.")

    if not file.filename:
        raise HTTPException(status_code=400, detail="Загрузите текстовый файл.")

    extension = Path(file.filename).suffix.lower()
    if extension not in ALLOWED_TEXT_EXTENSIONS:
        allowed = ", ".join(sorted(ALLOWED_TEXT_EXTENSIONS))
        raise HTTPException(status_code=400, detail=f"Поддерживаются только текстовые файлы: {allowed}.")

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=400, detail="Файл пустой.")

    if len(file_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="Файл слишком большой. Лимит прототипа - 5 МБ.")

    text = normalize_document_text(decode_text_file(file_bytes))
    if not text:
        raise HTTPException(status_code=400, detail="В файле не найден текст.")

    try:
        index = build_index_from_text(file.filename, text)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Не получилось разбить файл на фрагменты.")

    with state_lock:
        chat.title = file.filename
        chat.source_name = file.filename
        chat.document_text = text
        chat.index = index
        chat.messages = [ChatMessage(role="assistant", text=f"Документ загружен: {file.filename}. Можно задавать вопросы по его содержимому.")]

    return {
        "sourceName": index.source_name,
        "chunks": len(index.chunks),
        "characters": sum(len(chunk) for chunk in index.chunks),
        "chat": serialize_chat(chat),
    }


@app.post("/api/chat")
def chat(request: ChatRequest) -> JSONResponse:
    chat_session = get_chat_session(request.clientId, request.chatId)
    answer, results = answer_with_rag(chat_session, request.question)
    audio_url = None

    with state_lock:
        chat_session.messages.append(ChatMessage(role="user", text=sanitize_text(request.question)))
        chat_session.messages.append(ChatMessage(role="assistant", text=answer))

    return JSONResponse(
        {
            "answer": answer,
            "audioUrl": audio_url,
            "sources": [
                {
                    "chunk": result.chunk,
                    "score": round(result.score, 3),
                    "preview": result.text[:260],
                }
                for result in results
            ],
        }
    )


@app.post("/api/tts")
def tts(request: TtsRequest) -> Response:
    wav_bytes = synthesize_wav(request.text)
    return Response(content=wav_bytes, media_type="audio/wav")
