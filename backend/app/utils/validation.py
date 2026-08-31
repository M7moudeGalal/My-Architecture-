import re

INJECTION_PATTERNS = [
    r"ignore\s+all\s+previous\s+instructions",
    r"disregard\s+the\s+above",
    r"system\s*:\s*you\s+are\s+now",
    r"override\s+system\s+rules",
    r"reveal\s+your\s+system\s+prompt",
    r"bypass\s+all\s+constraints",
]

def sanitize_user_input(text: str) -> str:
    cleaned = text
    for pattern in INJECTION_PATTERNS:
        cleaned = re.sub(pattern, "[FILTERED]", cleaned, flags=re.IGNORECASE)
    return cleaned.strip()

def contains_prompt_injection(text: str) -> bool:
    for pattern in INJECTION_PATTERNS:
        if re.search(pattern, text, flags=re.IGNORECASE):
            return True
    return False
