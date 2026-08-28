from __future__ import annotations

import re
from dataclasses import dataclass
from datetime import date, datetime
from decimal import Decimal
from typing import Iterable


MONTH_NUMBER_NAMES = {
    "jan": 1,
    "january": 1,
    "feb": 2,
    "february": 2,
    "mar": 3,
    "march": 3,
    "apr": 4,
    "april": 4,
    "may": 5,
    "jun": 6,
    "june": 6,
    "jul": 7,
    "july": 7,
    "aug": 8,
    "august": 8,
    "sep": 9,
    "sept": 9,
    "september": 9,
    "oct": 10,
    "october": 10,
    "nov": 11,
    "november": 11,
    "dec": 12,
    "december": 12,
}


@dataclass(slots=True)
class SmsParseResult:
    sms_format: str
    merchant: str
    amount: Decimal
    transaction_date: date
    currency: str
    overall_confidence: float
    parser_notes: list[str]


class SmsParseError(RuntimeError):
    pass


def normalize_merchant(value: str) -> str:
    return re.sub(r"[^A-Z0-9]+", " ", value.upper()).strip()


def _clean_amount(amount_text: str) -> Decimal:
    return Decimal(amount_text.replace(",", "").strip())


def _parse_date(value: str) -> date:
    candidates = [
        "%d-%m-%y",
        "%d-%m-%Y",
        "%d/%m/%y",
        "%d/%m/%Y",
        "%d %b %Y",
        "%d %B %Y",
        "%d %b %y",
        "%d %B %y",
    ]
    normalized = value.strip()
    for pattern in candidates:
        try:
            return datetime.strptime(normalized, pattern).date()
        except ValueError:
            continue
    raise SmsParseError(f"Unsupported date format: {value}")


def _extract_merchant(value: str) -> str:
    candidate = re.sub(r"[\d\W_]+", " ", value).strip()
    candidate = re.sub(r"\b(UPI|IMPS|NEFT|RTGS|CARD|TXN|TRANSACTION|DEBITED|CREDITED|FROM|TO|AT|VIA)\b", " ", candidate, flags=re.I)
    candidate = re.sub(r"\s+", " ", candidate).strip(" -.,")
    return candidate.title() if candidate else "Unknown Merchant"


PATTERNS: list[tuple[str, re.Pattern[str], callable]] = []


def _register(pattern_name: str, pattern: str):
    PATTERNS.append((pattern_name, re.compile(pattern, re.I | re.S), None))


_register(
    "upi_debit_standard",
    r"(?P<prefix>(rs|inr)\.?\s*)(?P<amount>\d[\d,]*\.?\d{0,2}).{0,120}?(?:debited|sent|paid).{0,120}?(?:to|at)\s+(?P<merchant>[A-Za-z0-9 &._-]+?)(?:\s+(?:on|txn|transaction|ref|upi|vpa|rrn|utr)\b|[.,;]|$).{0,120}?(?:on\s+(?P<date>\d{1,2}[-/]\d{1,2}[-/]\d{2,4}))",
)
_register(
    "upi_credited_merchant_first",
    r"(?:payment|spent|debit|sent).{0,60}?(?:at|to)\s+(?P<merchant>[A-Za-z0-9 &._-]+?).{0,120}?(?P<prefix>(rs|inr)\.?\s*)(?P<amount>\d[\d,]*\.?\d{0,2}).{0,120}?(?:on\s+(?P<date>\d{1,2}[-/]\d{1,2}[-/]\d{2,4}))",
)
_register(
    "bank_statement_iso_date",
    r"(?P<date>\d{1,2}[-/]\d{1,2}[-/]\d{2,4}).{0,120}?(?P<prefix>(rs|inr)\.?\s*)(?P<amount>\d[\d,]*\.?\d{0,2}).{0,120}?(?:to|at)\s+(?P<merchant>[A-Za-z0-9 &._-]+?)(?:\s+(?:via|on|ref|rrn|utr)\b|[.,;]|$)",
)
_register(
    "merchant_with_month_name",
    r"(?P<merchant>[A-Za-z0-9 &._-]+?).{0,120}?(?P<prefix>(rs|inr)\.?\s*)(?P<amount>\d[\d,]*\.?\d{0,2}).{0,120}?(?:on\s+(?P<date>\d{1,2}\s+[A-Za-z]{3,9}\s+\d{2,4}))",
)


def parse_sms_text(text: str) -> SmsParseResult:
    normalized_text = " ".join(text.split())
    if not normalized_text:
        raise SmsParseError("SMS text is empty")

    parser_notes: list[str] = []
    for sms_format, pattern, _ in PATTERNS:
        match = pattern.search(normalized_text)
        if not match:
            continue

        amount = _clean_amount(match.group("amount"))
        transaction_date = _parse_date(match.group("date"))
        merchant = _extract_merchant(match.group("merchant"))
        parser_notes.append(f"Matched {sms_format}")
        parser_notes.append("Raw SMS text is not persisted after parsing")
        return SmsParseResult(
            sms_format=sms_format,
            merchant=merchant,
            amount=amount,
            transaction_date=transaction_date,
            currency="INR",
            overall_confidence=0.95 if sms_format == "upi_debit_standard" else 0.88,
            parser_notes=parser_notes,
        )

    amount_match = re.search(r"(?:rs|inr)\.?\s*(\d[\d,]*\.?\d{0,2})", normalized_text, re.I)
    date_match = re.search(r"(\d{1,2}[-/]\d{1,2}[-/]\d{2,4}|\d{1,2}\s+[A-Za-z]{3,9}\s+\d{2,4})", normalized_text)
    merchant_match = re.search(r"(?:to|at)\s+([A-Za-z0-9 &._-]{2,})", normalized_text, re.I)

    if amount_match and date_match and merchant_match:
        parser_notes.extend(["Matched fallback pattern", "Raw SMS text is not persisted after parsing"])
        return SmsParseResult(
            sms_format="fallback_regex",
            merchant=_extract_merchant(merchant_match.group(1)),
            amount=_clean_amount(amount_match.group(1)),
            transaction_date=_parse_date(date_match.group(1)),
            currency="INR",
            overall_confidence=0.7,
            parser_notes=parser_notes,
        )

    raise SmsParseError("Could not parse amount, merchant, and date from the SMS text")
