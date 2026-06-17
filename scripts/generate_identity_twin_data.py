from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd


ROOT = Path(__file__).resolve().parents[1]
DATA_ROOT = ROOT.parent
OUTPUT_ROOT = ROOT / "src" / "app" / "data" / "generated"

CUSTOMER_COUNT = 100_000
DEMO_CUSTOMER_TARGET = 16

PERSONA_CONFIG = {
    "mobile-native-explorer": {
        "label": "Mobile Native Explorer",
        "story": "High device familiarity, dense digital activity, and flexible trust posture across everyday identity journeys.",
        "deviceTolerance": "high",
        "recoverySensitivity": "medium",
        "stepUpThreshold": 58,
        "palette": "#00d4ff",
    },
    "structured-professional": {
        "label": "Structured Professional",
        "story": "Stable identity context with consistent devices, predictable account posture, and low appetite for abrupt recovery drift.",
        "deviceTolerance": "medium",
        "recoverySensitivity": "medium",
        "stepUpThreshold": 54,
        "palette": "#00ff88",
    },
    "senior-steady-state": {
        "label": "Senior Steady-State",
        "story": "Low-variance behavior with trusted locations, narrow device spread, and stronger friction when recovery context shifts.",
        "deviceTolerance": "low",
        "recoverySensitivity": "very-high",
        "stepUpThreshold": 46,
        "palette": "#ffb020",
    },
    "business-operator": {
        "label": "Business Operator",
        "story": "Higher-value movement, broader beneficiary graph, and elevated sensitivity to network and beneficiary anomalies.",
        "deviceTolerance": "medium",
        "recoverySensitivity": "high",
        "stepUpThreshold": 62,
        "palette": "#ff6b35",
    },
}

HIGH_RISK_EVENTS = {"PASSWORD_RESET", "PIN_RESET", "MOBILE_CHANGE", "EMAIL_CHANGE", "DEVICE_REGISTRATION"}
RECOVERY_EVENTS = {"PASSWORD_RESET", "PIN_RESET"}
CONTEXT_SHIFT_EVENTS = {"DEVICE_REGISTRATION", "MOBILE_CHANGE", "EMAIL_CHANGE", "BIOMETRIC_UPDATE"}
LOW_RISK_LABELS = {"Low": 0.0, "Medium": 0.5, "High": 1.0}


def safe_number(value: Any, digits: int = 2) -> float:
    if pd.isna(value):
        return 0.0
    numeric = float(value)
    if not math.isfinite(numeric):
        return 0.0
    return round(numeric, digits)


def sanitize_for_json(payload: Any) -> Any:
    if isinstance(payload, dict):
        return {key: sanitize_for_json(value) for key, value in payload.items()}
    if isinstance(payload, list):
        return [sanitize_for_json(item) for item in payload]
    if isinstance(payload, tuple):
        return [sanitize_for_json(item) for item in payload]
    if isinstance(payload, (np.integer, int)):
        return int(payload)
    if isinstance(payload, (np.floating, float)):
        if not math.isfinite(float(payload)):
            return 0.0
        return float(payload)
    return payload


def clamp(value: float, min_value: float = 0.0, max_value: float = 100.0) -> float:
    return max(min_value, min(max_value, value))


def normalize_bool(value: Any) -> bool:
    if isinstance(value, bool):
        return value
    text = str(value).strip().lower()
    return text in {"true", "1", "y", "yes"}


def income_rank(label: str) -> int:
    text = str(label).lower()
    if "high" in text:
        return 3
    if "medium" in text:
        return 2
    return 1


def relationship_years(customer_since: str) -> int:
    timestamp = pd.to_datetime(customer_since, errors="coerce")
    if pd.isna(timestamp):
        return 0
    return int(((pd.Timestamp("2026-06-01") - timestamp).days) / 365.25)


def build_device_agg(devices: pd.DataFrame) -> tuple[pd.DataFrame, pd.DataFrame]:
    devices = devices.copy()
    devices["first_seen_date"] = pd.to_datetime(devices["first_seen_date"], errors="coerce")
    devices["last_seen_date"] = pd.to_datetime(devices["last_seen_date"], errors="coerce")
    devices["is_primary_device"] = devices["is_primary_device"].map(normalize_bool)
    devices["is_rooted"] = devices["is_rooted"].map(normalize_bool)

    ordered = devices.sort_values(["customer_id", "device_trust_score", "last_seen_date"], ascending=[True, False, False])
    top_devices = (
        ordered.groupby("customer_id")
        .head(3)[["customer_id", "device_id", "device_type", "os_type", "device_trust_score", "device_status", "last_seen_date", "is_primary_device", "is_rooted"]]
    )

    primary = (
        ordered.sort_values(["customer_id", "is_primary_device", "device_trust_score"], ascending=[True, False, False])
        .drop_duplicates("customer_id")
        .rename(
            columns={
                "device_id": "primary_device_id",
                "device_type": "primary_device_type",
                "os_type": "primary_os_type",
            }
        )
    )

    latest_seen = devices.groupby("customer_id")["last_seen_date"].max().rename("latest_device_seen")
    recent_cutoff = latest_seen - pd.to_timedelta(120, unit="D")
    devices = devices.join(recent_cutoff, on="customer_id")
    devices["recent_device"] = devices["first_seen_date"] >= devices["latest_device_seen"]
    devices["trusted_device"] = devices["device_trust_score"] >= 80

    agg = devices.groupby("customer_id").agg(
        device_count=("device_id", "count"),
        avg_device_trust=("device_trust_score", "mean"),
        rooted_devices=("is_rooted", "sum"),
        active_devices=("device_status", lambda s: int((s == "Active").sum())),
        trusted_devices=("trusted_device", "sum"),
        recent_devices=("recent_device", "sum"),
    )
    agg["trusted_device_ratio"] = agg["trusted_devices"] / agg["device_count"].replace(0, np.nan)
    agg = agg.fillna(0).reset_index()

    primary_cols = primary[["customer_id", "primary_device_id", "primary_device_type", "primary_os_type"]]
    return agg.merge(primary_cols, on="customer_id", how="left"), top_devices


def build_location_agg(locations: pd.DataFrame) -> tuple[pd.DataFrame, pd.DataFrame]:
    locations = locations.copy()
    locations["first_seen"] = pd.to_datetime(locations["first_seen"], errors="coerce")
    locations["last_seen"] = pd.to_datetime(locations["last_seen"], errors="coerce")
    locations["is_home_location"] = locations["is_home_location"].map(normalize_bool)
    locations["trusted_location"] = locations["location_trust_score"] >= 80

    agg = locations.groupby("customer_id").agg(
        location_count=("location_id", "count"),
        avg_location_trust=("location_trust_score", "mean"),
        trusted_locations=("trusted_location", "sum"),
        home_locations=("is_home_location", "sum"),
    )
    agg["trusted_location_ratio"] = agg["trusted_locations"] / agg["location_count"].replace(0, np.nan)
    agg = agg.fillna(0).reset_index()

    ordered = locations.sort_values(["customer_id", "is_home_location", "location_trust_score", "last_seen"], ascending=[True, False, False, False])
    top_locations = ordered.groupby("customer_id").head(3)[["customer_id", "location_id", "city", "state", "location_trust_score", "is_home_location", "last_seen"]]
    return agg, top_locations


def build_beneficiary_agg(beneficiaries: pd.DataFrame) -> tuple[pd.DataFrame, pd.DataFrame]:
    beneficiaries = beneficiaries.copy()
    repeat = beneficiaries.assign(is_repeat=beneficiaries["txn_count"] > 1)
    agg = repeat.groupby(["customer_id", "account_id"]).agg(
        beneficiary_rows=("nameDest", "count"),
        unique_beneficiaries=("nameDest", "nunique"),
        repeat_beneficiary_ratio=("is_repeat", "mean"),
        beneficiary_txn_count=("txn_count", "sum"),
    )
    agg = agg.reset_index()

    top_beneficiaries = (
        beneficiaries.sort_values(["customer_id", "txn_count", "nameDest"], ascending=[True, False, True])
        .groupby("customer_id")
        .head(3)[["customer_id", "nameDest", "txn_count"]]
    )
    return agg, top_beneficiaries


def build_event_agg(events: pd.DataFrame) -> pd.DataFrame:
    events = events.copy()
    events["timestamp"] = pd.to_datetime(events["timestamp"], errors="coerce")
    events = events.dropna(subset=["timestamp"])
    events["hour"] = events["timestamp"].dt.hour
    events["risk_numeric"] = events["event_risk"].map(LOW_RISK_LABELS).fillna(0.0)
    events["is_high_risk"] = events["event_risk"] == "High"
    events["is_medium_risk"] = events["event_risk"] == "Medium"
    events["is_night"] = (events["hour"] <= 5) | (events["hour"] >= 23)

    agg = events.groupby("customer_id").agg(
        event_count=("event_id", "count"),
        median_event_hour=("hour", "median"),
        high_risk_event_rate=("is_high_risk", "mean"),
        medium_risk_event_rate=("is_medium_risk", "mean"),
        night_event_ratio=("is_night", "mean"),
        first_event=("timestamp", "min"),
        last_event=("timestamp", "max"),
    )
    event_types = pd.crosstab(events["customer_id"], events["event_type"]).add_prefix("evt_")
    risks = pd.crosstab(events["customer_id"], events["event_risk"]).add_prefix("risk_")
    full = agg.join(event_types, how="left").join(risks, how="left").fillna(0)
    full["event_window_days"] = (full["last_event"] - full["first_event"]).dt.days.clip(lower=1)
    full["burst_ratio"] = full["event_count"] / full["event_window_days"]

    most_common_event = (
        events.groupby(["customer_id", "event_type"]).size().reset_index(name="count").sort_values(["customer_id", "count"], ascending=[True, False]).drop_duplicates("customer_id")
    )
    return full.reset_index().merge(most_common_event[["customer_id", "event_type"]].rename(columns={"event_type": "preferred_event_type"}), on="customer_id", how="left")


def build_journey_agg(journeys: pd.DataFrame) -> pd.DataFrame:
    journeys = journeys.copy()
    journeys["journey_start"] = pd.to_datetime(journeys["journey_start"], errors="coerce")
    journeys["journey_end"] = pd.to_datetime(journeys["journey_end"], errors="coerce")
    journeys["is_risky"] = journeys["journey_risk_score"] >= 70

    agg = journeys.groupby("customer_id").agg(
        journey_count=("journey_id", "count"),
        avg_journey_risk=("journey_risk_score", "mean"),
        max_journey_risk=("journey_risk_score", "max"),
        risky_journey_count=("is_risky", "sum"),
        avg_journey_events=("event_count", "mean"),
    )
    journey_types = pd.crosstab(journeys["customer_id"], journeys["journey_type"]).add_prefix("jrn_")
    top_journey = (
        journeys.groupby(["customer_id", "journey_type"]).size().reset_index(name="count").sort_values(["customer_id", "count"], ascending=[True, False]).drop_duplicates("customer_id")
    )
    return agg.reset_index().merge(journey_types.reset_index(), on="customer_id", how="left").merge(
        top_journey[["customer_id", "journey_type"]].rename(columns={"journey_type": "top_journey_type"}), on="customer_id", how="left"
    )


def build_trust_lookup(trust_history: pd.DataFrame) -> tuple[pd.DataFrame, dict[str, list[dict[str, Any]]]]:
    trust_history = trust_history.copy()
    trust_history["date"] = pd.to_datetime(trust_history["date"], errors="coerce")
    trust_history = trust_history.dropna(subset=["date"]).sort_values(["customer_id", "date"])

    agg = trust_history.groupby("customer_id").agg(
        trust_points=("trust_score", "count"),
        current_trust=("trust_score", "last"),
        min_trust=("trust_score", "min"),
        max_trust=("trust_score", "max"),
        avg_trust=("trust_score", "mean"),
        trust_delta=("trust_score", lambda s: float(s.iloc[-1] - s.iloc[0])),
    )
    history_map: dict[str, list[dict[str, Any]]] = {}
    for customer_id, frame in trust_history.groupby("customer_id"):
        history_map[customer_id] = [
            {"label": row["date"].strftime("%b %Y"), "score": int(row["trust_score"])}
            for _, row in frame.tail(6).iterrows()
        ]
    return agg.reset_index(), history_map


def score_persona(row: pd.Series) -> tuple[str, dict[str, float], list[str]]:
    scores = {key: 0.0 for key in PERSONA_CONFIG}
    age = row.get("age", 35)
    income = income_rank(row.get("income_band", "low"))
    segment = str(row.get("customer_segment", "")).lower()
    avg_amount = row.get("avg_txn_amount", 0.0)
    balance = row.get("avg_monthly_balance", 0.0)
    event_count = row.get("event_count", 0.0)
    device_count = row.get("device_count", 0.0)
    avg_device_trust = row.get("avg_device_trust", 0.0)
    unique_beneficiaries = row.get("unique_beneficiaries", 0.0)
    network_risk = row.get("network_risk_score", 0.0)
    night_ratio = row.get("night_event_ratio", 0.0)
    high_risk_rate = row.get("high_risk_event_rate", 0.0)
    top_journey = str(row.get("top_journey_type", ""))

    scores["mobile-native-explorer"] += max(0, 24 - abs(age - 28) * 1.2)
    scores["mobile-native-explorer"] += min(18, device_count * 4)
    scores["mobile-native-explorer"] += min(14, event_count / 12)
    scores["mobile-native-explorer"] += night_ratio * 16
    scores["mobile-native-explorer"] += 8 if "NORMAL_LOGIN" in top_journey else 0

    scores["structured-professional"] += min(18, income * 5 + relationship_years(row.get("customer_since")) * 1.3)
    scores["structured-professional"] += min(12, avg_device_trust / 8)
    scores["structured-professional"] += max(0, 12 - high_risk_rate * 60)
    scores["structured-professional"] += 10 if row.get("account_type", "") == "Savings" else 4
    scores["structured-professional"] += 8 if row.get("kyc_level", "") == "Level 3" else 3

    scores["senior-steady-state"] += max(0, age - 55) * 1.8
    scores["senior-steady-state"] += max(0, 12 - unique_beneficiaries)
    scores["senior-steady-state"] += max(0, 12 - device_count * 2)
    scores["senior-steady-state"] += max(0, 8 - night_ratio * 24)
    scores["senior-steady-state"] += 6 if row.get("risk_tier", "") == "Low" else 0

    scores["business-operator"] += 20 if "sme" in segment else 0
    scores["business-operator"] += min(18, avg_amount / 25000)
    scores["business-operator"] += min(14, unique_beneficiaries * 1.3)
    scores["business-operator"] += min(12, network_risk * 8)
    scores["business-operator"] += min(10, balance / 200000)

    evidence: list[str] = []
    if device_count >= 3:
        evidence.append("Multiple registered devices indicate a digitally active identity surface.")
    if unique_beneficiaries >= 3:
        evidence.append("Beneficiary graph breadth materially changes what normal network behavior looks like.")
    if age >= 60:
        evidence.append("Age and lower context variance point to a steadier, lower-tolerance trust baseline.")
    if "sme" in segment or avg_amount >= 150000:
        evidence.append("Account segment and value movement suggest operator-style financial behavior.")
    if row.get("high_risk_event_rate", 0) <= 0.03 and avg_device_trust >= 80:
        evidence.append("Stable device trust and low historical event risk indicate a structured profile.")

    persona_id = max(scores, key=scores.get)
    if not evidence:
        evidence.append("Persona selected from the strongest fit across identity context, journey posture, and network breadth.")
    return persona_id, {key: round(value, 2) for key, value in scores.items()}, evidence[:3]


def derive_trust_score(row: pd.Series) -> float:
    if row.get("current_trust", 0) > 0:
        return clamp(float(row["current_trust"]))

    behavior = row.get("behavior_confidence", 70.0)
    device = row.get("avg_device_trust", 75.0)
    location = row.get("avg_location_trust", 78.0)
    event_penalty = row.get("high_risk_event_rate", 0.0) * 55 + row.get("medium_risk_event_rate", 0.0) * 15
    journey_penalty = row.get("avg_journey_risk", 40.0) * 0.18
    network_penalty = row.get("network_risk_score", 0.0) * 8
    beneficiary_penalty = min(8.0, row.get("unique_beneficiaries", 0.0) * 0.5)

    score = 0.34 * behavior + 0.22 * device + 0.16 * location + 18 - event_penalty - journey_penalty - network_penalty - beneficiary_penalty
    return round(clamp(score), 1)


def synthetic_trust_history(score: float) -> list[dict[str, Any]]:
    points = []
    anchors = [-5, -3, -2, 0, 1, 0]
    months = ["Jan 2026", "Feb 2026", "Mar 2026", "Apr 2026", "May 2026", "Jun 2026"]
    for month, delta in zip(months, anchors):
        points.append({"label": month, "score": int(clamp(score + delta, 40, 99))})
    return points


def synthesize_obligations(row: pd.Series) -> list[dict[str, Any]]:
    obligations: list[dict[str, Any]] = [
        {
            "type": "login_rhythm",
            "confidence": round(min(0.98, 0.55 + row.get("behavior_confidence", 60) / 200), 2),
            "window": f"{int(row.get('median_event_hour', 10))}:00 anchor",
            "avgAmount": safe_number(row.get("avg_txn_amount", 0.0)),
            "detail": "Observed from repeated identity events across the normal activity window.",
        }
    ]

    if row.get("unique_beneficiaries", 0) >= 2:
        obligations.append(
            {
                "type": "beneficiary_maintenance",
                "confidence": round(min(0.92, 0.45 + row.get("repeat_beneficiary_ratio", 0.0)), 2),
                "window": "journey-led",
                "avgAmount": safe_number(row.get("avg_txn_amount", 0.0) * 1.1),
                "detail": "Known beneficiary behavior creates a stable trust expectation before value movement.",
            }
        )
    if str(row.get("top_journey_type", "")) in {"ACCOUNT_RECOVERY", "DEVICE_CHANGE"}:
        obligations.append(
            {
                "type": "recovery_guardrail",
                "confidence": round(min(0.9, 0.4 + row.get("avg_journey_risk", 0.0) / 200), 2),
                "window": "high-friction",
                "avgAmount": safe_number(row.get("max_txn_amount", row.get("avg_txn_amount", 0.0))),
                "detail": "Prior recovery or context-shift journeys justify a stronger step-up posture.",
            }
        )
    return obligations


def build_dimension_scores(row: pd.Series) -> list[dict[str, Any]]:
    return [
        {"subject": "Device", "score": round(clamp(row.get("avg_device_trust", 0.0)), 1)},
        {"subject": "Location", "score": round(clamp(row.get("avg_location_trust", 0.0)), 1)},
        {"subject": "Journey", "score": round(clamp(100 - row.get("avg_journey_risk", 0.0)), 1)},
        {"subject": "Network", "score": round(clamp(100 - row.get("network_risk_score", 0.0) * 20), 1)},
        {"subject": "Behavior", "score": round(clamp(row.get("behavior_confidence", 0.0)), 1)},
        {"subject": "History", "score": round(clamp(row.get("trust_score", 0.0)), 1)},
    ]


def choose_demo_customers(master: pd.DataFrame) -> pd.DataFrame:
    base = master[master["event_count"] >= 6].copy()
    base["interestingness"] = (
        base["event_count"] * 0.15
        + base["avg_journey_risk"] * 0.35
        + base["unique_beneficiaries"] * 2.2
        + base["network_risk_score"] * 5
        + base["device_count"] * 1.5
        + base["trust_points"].fillna(0) * 0.5
    )
    selected_frames = []
    for persona_id in PERSONA_CONFIG:
        persona_frame = base[base["persona_id"] == persona_id].sort_values("interestingness", ascending=False).head(DEMO_CUSTOMER_TARGET // len(PERSONA_CONFIG))
        selected_frames.append(persona_frame)
    selected = pd.concat(selected_frames, ignore_index=True)
    return selected.sort_values(["persona_id", "interestingness"], ascending=[True, False]).reset_index(drop=True)


def build_persona_profiles(master: pd.DataFrame, selected: pd.DataFrame) -> list[dict[str, Any]]:
    profiles = []
    for persona_id, config in PERSONA_CONFIG.items():
        frame = master[master["persona_id"] == persona_id]
        if frame.empty:
            continue
        preferred = (
            frame["preferred_event_type"].fillna("LOGIN").value_counts(normalize=True).head(4).round(3).to_dict()
        )
        profiles.append(
            {
                "id": persona_id,
                "label": config["label"],
                "story": config["story"],
                "palette": config["palette"],
                "sampleSize": int((selected["persona_id"] == persona_id).sum()),
                "avgAge": int(round(frame["age"].mean())),
                "typicalAmountBand": {
                    "p50": safe_number(frame["avg_txn_amount"].median()),
                    "p75": safe_number(frame["avg_txn_amount"].quantile(0.75)),
                    "p90": safe_number(frame["max_txn_amount"].quantile(0.90)),
                },
                "preferredChannels": preferred,
                "expectedPatterns": {
                    "recoveryShare": safe_number(frame.filter(like="evt_PASSWORD_RESET").sum().sum() / max(1, frame["event_count"].sum()), 4),
                    "deviceShiftShare": safe_number(
                        (frame.filter(like="evt_DEVICE_REGISTRATION").sum().sum() + frame.filter(like="evt_MOBILE_CHANGE").sum().sum()) / max(1, frame["event_count"].sum()),
                        4,
                    ),
                    "beneficiaryShare": safe_number((frame["top_journey_type"] == "BENEFICIARY_ADD").mean(), 4),
                },
                "deviceTolerance": config["deviceTolerance"],
                "recoverySensitivity": config["recoverySensitivity"],
                "stepUpThreshold": config["stepUpThreshold"],
            }
        )
    return profiles


def build_customer_profiles(
    selected: pd.DataFrame,
    trust_history_map: dict[str, list[dict[str, Any]]],
    top_devices: pd.DataFrame,
    top_locations: pd.DataFrame,
    top_beneficiaries: pd.DataFrame,
    journeys: pd.DataFrame,
) -> list[dict[str, Any]]:
    profiles = []
    devices_by_customer = {cid: frame for cid, frame in top_devices.groupby("customer_id")}
    locations_by_customer = {cid: frame for cid, frame in top_locations.groupby("customer_id")}
    beneficiaries_by_customer = {cid: frame for cid, frame in top_beneficiaries.groupby("customer_id")}
    journeys_by_customer = {cid: frame for cid, frame in journeys.groupby("customer_id")}

    for _, row in selected.iterrows():
        customer_id = row["customer_id"]
        config = PERSONA_CONFIG[row["persona_id"]]

        device_rows = devices_by_customer.get(customer_id, pd.DataFrame())
        location_rows = locations_by_customer.get(customer_id, pd.DataFrame())
        bene_rows = beneficiaries_by_customer.get(customer_id, pd.DataFrame())
        journey_rows = journeys_by_customer.get(customer_id, pd.DataFrame())

        trust_history = trust_history_map.get(customer_id, synthetic_trust_history(row["trust_score"]))

        profile = {
            "id": f"TWIN-{customer_id}",
            "customerId": customer_id,
            "accountId": row["account_id"],
            "displayName": row["full_name"],
            "personaId": row["persona_id"],
            "personaLabel": config["label"],
            "zone": f"{row['home_city']}, {row['home_state']}",
            "trustScore": int(round(row["trust_score"])),
            "riskLevel": "low" if row["trust_score"] >= 75 else "medium" if row["trust_score"] >= 55 else "high",
            "personaReasoning": {"scores": row["persona_scores"], "evidence": row["persona_evidence"]},
            "staticProfile": {
                "age": int(row["age"]),
                "gender": row["gender"],
                "occupation": row["occupation"],
                "incomeBand": row["income_band"],
                "segment": row["customer_segment"],
                "riskTier": row["risk_tier"],
                "relationshipYears": relationship_years(row["customer_since"]),
                "customerSince": str(row["customer_since"]),
                "kycCompliant": "Y" if str(row["kyc_level"]).endswith(("2", "3")) else "N",
                "kycLevel": row["kyc_level"],
                "accountType": row["account_type"],
                "accountStatus": row["account_status"],
                "mobileBanking": "Y" if row["device_count"] > 0 else "N",
                "internetBanking": "Y" if row["event_count"] >= 4 else "N",
                "creditCardCount": int(min(2, round(row["avg_txn_amount"] / 250000))),
                "loanCount": int(min(3, round(row["avg_monthly_balance"] / 750000))),
                "ruralBranch": "Y" if row["home_city"] not in {"Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Chennai", "Pune", "Ahmedabad", "Kolkata"} else "N",
            },
            "behavioralBaseline": {
                "txnsObserved": int(row["event_count"]),
                "preferredChannel": str(row["preferred_event_type"]).lower(),
                "medianTxnHour": safe_number(row["median_event_hour"]),
                "typicalAmountBand": {
                    "p50": safe_number(row["avg_txn_amount"] * 0.78),
                    "p75": safe_number(row["avg_txn_amount"]),
                    "p90": safe_number(max(row["avg_txn_amount"] * 1.35, row["max_txn_amount"])),
                },
                "counterpartyDiversity": safe_number(min(1.0, row["unique_beneficiaries"] / max(1, row["beneficiary_txn_count"])), 4),
                "burstRatio": safe_number(row["burst_ratio"], 4),
                "baselineConfidence": safe_number(row["behavior_confidence"] / 100, 4),
                "highRiskEventRate": safe_number(row["high_risk_event_rate"], 4),
                "nightEventRatio": safe_number(row["night_event_ratio"], 4),
                "eventWindowDays": int(row["event_window_days"]),
            },
            "financialRhythm": {
                "salaryLikeMonths": 0,
                "pensionLikeMonths": 0,
                "emiMonths": 0,
                "recurringObligations": synthesize_obligations(row),
                "creditDebitShape": {
                    "creditVolume": safe_number(row["avg_txn_amount"] * 1.2),
                    "debitVolume": safe_number(row["avg_txn_amount"]),
                    "transferRatio": safe_number(min(1.0, row["unique_beneficiaries"] / max(1, row["event_count"])), 4),
                    "upiRatio": safe_number(min(1.0, row["device_count"] / max(1, row["event_count"])), 4),
                },
            },
            "deviceBaseline": {
                "familiarity": "high" if row["device_count"] >= 3 else "medium" if row["device_count"] == 2 else "low",
                "preferredDevices": [str(item) for item in device_rows["device_type"].head(2).tolist()] or [str(row.get("primary_device_type", "Unknown"))],
                "newDeviceTolerance": config["deviceTolerance"],
                "deviceCount": int(row["device_count"]),
                "primaryDeviceId": str(row.get("primary_device_id", "")),
                "avgTrustScore": safe_number(row["avg_device_trust"]),
                "trustedDeviceRatio": safe_number(row["trusted_device_ratio"], 4),
                "rootedDevices": int(row["rooted_devices"]),
            },
            "locationBaseline": {
                "homeCity": row["home_city"],
                "homeState": row["home_state"],
                "avgTrustScore": safe_number(row["avg_location_trust"]),
                "trustedLocations": [
                    {
                        "id": item["location_id"],
                        "name": f"{item['city']}, {item['state']}",
                        "trust": int(round(item["location_trust_score"])),
                        "isHome": bool(item["is_home_location"]),
                        "lastSeen": pd.to_datetime(item["last_seen"]).strftime("%d %b %Y") if pd.notna(item["last_seen"]) else "Unknown",
                    }
                    for _, item in location_rows.iterrows()
                ],
                "travelTolerance": "high" if row["location_count"] >= 3 else "medium" if row["location_count"] == 2 else "low",
            },
            "beneficiaryBaseline": {
                "uniqueBeneficiaries": int(row["unique_beneficiaries"]),
                "repeatBeneficiaryRatio": safe_number(row["repeat_beneficiary_ratio"], 4),
                "topBeneficiaries": [
                    {
                        "id": f"{customer_id}-{idx}",
                        "name": item["nameDest"],
                        "txnCount": int(item["txn_count"]),
                        "relationship": "repeat" if int(item["txn_count"]) > 1 else "new",
                    }
                    for idx, (_, item) in enumerate(bene_rows.iterrows(), start=1)
                ],
            },
            "journeyBaseline": {
                "avgJourneyRisk": safe_number(row["avg_journey_risk"]),
                "topJourneyType": row["top_journey_type"],
                "riskyJourneyCount": int(row["risky_journey_count"]),
                "journeyPatterns": [
                    {
                        "type": item["journey_type"],
                        "score": safe_number(item["journey_risk_score"]),
                        "events": int(item["event_count"]),
                        "label": item["journey_type"].replace("_", " ").title(),
                    }
                    for _, item in journey_rows.sort_values("journey_risk_score", ascending=False).head(3).iterrows()
                ],
            },
            "networkBaseline": {
                "uniqueBeneficiaries": int(row["network_unique_beneficiaries"]),
                "txnCount": int(row["network_txn_count"]),
                "networkRiskScore": safe_number(row["network_risk_score"]),
            },
            "riskToleranceProfile": {
                "stepUpThreshold": config["stepUpThreshold"],
                "recoverySensitivity": config["recoverySensitivity"],
                "privacyMode": "consent-aware",
            },
            "explanations": {
                "normal": f"This twin is stable when identity events stay close to {str(row['preferred_event_type']).lower()}, trusted devices, and familiar geography.",
                "abnormal": "Risk rises when device trust, location trust, beneficiary graph, or recovery sequence diverges from the learned baseline.",
            },
            "dimensions": build_dimension_scores(row),
            "trustHistory": trust_history,
            "devices": [
                {
                    "id": item["device_id"],
                    "name": item["device_type"],
                    "type": item["device_type"],
                    "os": item["os_type"],
                    "trust": int(round(item["device_trust_score"])),
                    "status": item["device_status"],
                    "lastSeen": pd.to_datetime(item["last_seen_date"]).strftime("%d %b %Y") if pd.notna(item["last_seen_date"]) else "Unknown",
                    "isPrimary": bool(item["is_primary_device"]),
                    "rooted": bool(item["is_rooted"]),
                }
                for _, item in device_rows.iterrows()
            ],
            "locations": [
                {
                    "id": item["location_id"],
                    "name": f"{item['city']}, {item['state']}",
                    "trust": int(round(item["location_trust_score"])),
                    "isHome": bool(item["is_home_location"]),
                    "lastSeen": pd.to_datetime(item["last_seen"]).strftime("%d %b %Y") if pd.notna(item["last_seen"]) else "Unknown",
                }
                for _, item in location_rows.iterrows()
            ],
            "beneficiaries": [
                {
                    "id": f"{customer_id}-bene-{idx}",
                    "name": item["nameDest"],
                    "txnCount": int(item["txn_count"]),
                    "relationship": "repeat" if int(item["txn_count"]) > 1 else "new",
                }
                for idx, (_, item) in enumerate(bene_rows.iterrows(), start=1)
            ],
            "journeys": [
                {
                    "type": item["journey_type"],
                    "score": safe_number(item["journey_risk_score"]),
                    "events": int(item["event_count"]),
                    "label": item["journey_type"].replace("_", " ").title(),
                }
                for _, item in journey_rows.sort_values("journey_risk_score", ascending=False).head(3).iterrows()
            ],
        }
        profiles.append(profile)
    return profiles


def build_account_profiles(selected: pd.DataFrame) -> list[dict[str, Any]]:
    profiles = []
    for _, row in selected.iterrows():
        profiles.append(
            {
                "accountId": row["account_id"],
                "customerId": row["customer_id"],
                "personaId": row["persona_id"],
                "accountStatus": row["account_status"],
                "productFamily": row["account_type"],
                "avgBalance": safe_number(row["avg_monthly_balance"]),
                "monthlyAvgBalance": safe_number(row["avg_monthly_balance"]),
                "dailyAvgBalance": safe_number(row["avg_monthly_balance"] / 30),
                "channelMix": {
                    "LOGIN": safe_number(row.get("evt_LOGIN", 0) / max(1, row["event_count"]), 4),
                    "RECOVERY": safe_number((row.get("evt_PASSWORD_RESET", 0) + row.get("evt_PIN_RESET", 0)) / max(1, row["event_count"]), 4),
                    "DEVICE": safe_number((row.get("evt_DEVICE_REGISTRATION", 0) + row.get("evt_MOBILE_CHANGE", 0)) / max(1, row["event_count"]), 4),
                    "PROFILE": safe_number((row.get("evt_EMAIL_CHANGE", 0) + row.get("evt_BIOMETRIC_UPDATE", 0)) / max(1, row["event_count"]), 4),
                },
                "counterpartyDiversity": safe_number(min(1.0, row["unique_beneficiaries"] / max(1, row["beneficiary_txn_count"])), 4),
                "burstRatio": safe_number(row["burst_ratio"], 4),
                "medianDebit": safe_number(row["avg_txn_amount"]),
                "maxDebit": safe_number(row["max_txn_amount"]),
                "networkRiskScore": safe_number(row["network_risk_score"]),
                "beneficiaryCount": int(row["unique_beneficiaries"]),
            }
        )
    return profiles


def event_title(event_type: str) -> str:
    mapping = {
        "LOGIN": "Returning session check",
        "LOGOUT": "Routine session closure",
        "DEVICE_REGISTRATION": "New device registration",
        "PASSWORD_RESET": "Password reset attempt",
        "PIN_RESET": "PIN reset attempt",
        "MOBILE_CHANGE": "Mobile number change",
        "EMAIL_CHANGE": "Email update request",
        "BIOMETRIC_UPDATE": "Biometric profile refresh",
        "BENEFICIARY_ADD": "Beneficiary addition journey",
        "PAYMENT": "Payment journey checkpoint",
        "ACCOUNT_RECOVERY": "Account recovery journey",
    }
    return mapping.get(event_type, event_type.replace("_", " ").title())


def journey_from_event_type(event_type: str) -> str:
    if event_type in RECOVERY_EVENTS or event_type == "ACCOUNT_RECOVERY":
        return "recovery"
    if event_type in {"DEVICE_REGISTRATION", "MOBILE_CHANGE", "EMAIL_CHANGE", "BIOMETRIC_UPDATE", "DEVICE_CHANGE"}:
        return "device"
    if event_type == "BENEFICIARY_ADD":
        return "beneficiary"
    if event_type == "PAYMENT":
        return "payment"
    return "session"


def synthesize_event_amount(profile: dict[str, Any], event_type: str, source_risk: str, journey_risk: float) -> float:
    base = profile["behavioralBaseline"]["typicalAmountBand"]["p75"] or 10000
    multipliers = {
        "LOGIN": 0.1,
        "LOGOUT": 0.05,
        "DEVICE_REGISTRATION": 1.2,
        "PASSWORD_RESET": 1.4,
        "PIN_RESET": 1.2,
        "MOBILE_CHANGE": 1.55,
        "EMAIL_CHANGE": 1.1,
        "BIOMETRIC_UPDATE": 0.9,
        "BENEFICIARY_ADD": 1.8,
        "PAYMENT": 1.45,
        "ACCOUNT_RECOVERY": 1.6,
    }
    risk_boost = {"Low": 0.95, "Medium": 1.15, "High": 1.35}.get(source_risk, 1.0)
    journey_boost = 1 + min(0.55, journey_risk / 180)
    return safe_number(base * multipliers.get(event_type, 1.0) * risk_boost * journey_boost)


def build_risk_events(
    selected_profiles: list[dict[str, Any]],
    events: pd.DataFrame,
    devices: pd.DataFrame,
    locations: pd.DataFrame,
    journeys: pd.DataFrame,
) -> list[dict[str, Any]]:
    profile_map = {profile["customerId"]: profile for profile in selected_profiles}
    selected_ids = set(profile_map)

    devices_lookup = devices[["device_id", "customer_id", "first_seen_date", "device_trust_score", "is_primary_device", "is_rooted"]].copy()
    devices_lookup["first_seen_date"] = pd.to_datetime(devices_lookup["first_seen_date"], errors="coerce")
    devices_lookup["is_primary_device"] = devices_lookup["is_primary_device"].map(normalize_bool)
    devices_lookup["is_rooted"] = devices_lookup["is_rooted"].map(normalize_bool)

    locations_lookup = locations[["location_id", "customer_id", "location_trust_score", "is_home_location"]].copy()
    locations_lookup["is_home_location"] = locations_lookup["is_home_location"].map(normalize_bool)

    scoped_events = events[events["customer_id"].isin(selected_ids)].copy()
    scoped_events["timestamp"] = pd.to_datetime(scoped_events["timestamp"], errors="coerce")
    scoped_events = scoped_events.dropna(subset=["timestamp"])
    scoped_events["hour"] = scoped_events["timestamp"].dt.hour
    scoped_events = scoped_events.merge(devices_lookup, on=["device_id", "customer_id"], how="left").merge(
        locations_lookup, on=["location_id", "customer_id"], how="left"
    )

    mobile_change_dates = (
        scoped_events[scoped_events["event_type"] == "MOBILE_CHANGE"].groupby("customer_id")["timestamp"].max().to_dict()
    )
    top_journeys = (
        journeys[journeys["customer_id"].isin(selected_ids)]
        .sort_values(["customer_id", "journey_risk_score"], ascending=[True, False])
        .drop_duplicates("customer_id")
    )

    risk_events: list[dict[str, Any]] = []
    for customer_id, group in scoped_events.groupby("customer_id"):
        profile = profile_map[customer_id]
        candidates = []
        candidate_ids: set[str] = set()
        ordered = group.sort_values("timestamp", ascending=False)

        for desired in ["LOGIN", "PASSWORD_RESET", "DEVICE_REGISTRATION", "MOBILE_CHANGE"]:
            match = ordered[ordered["event_type"] == desired]
            if not match.empty:
                row = match.iloc[0]
                event_id = str(row["event_id"])
                if event_id not in candidate_ids:
                    candidates.append(row)
                    candidate_ids.add(event_id)

        if len(candidates) < 3:
            for _, row in ordered.head(4).iterrows():
                event_id = str(row["event_id"])
                if event_id not in candidate_ids:
                    candidates.append(row)
                    candidate_ids.add(event_id)
                if len(candidates) >= 4:
                    break

        for idx, row in enumerate(candidates[:4], start=1):
            last_mobile_change = mobile_change_dates.get(customer_id)
            post_mobile_days = 99
            if pd.notna(last_mobile_change):
                post_mobile_days = abs((row["timestamp"] - last_mobile_change).days)
            journey_score = float(profile["journeyBaseline"]["avgJourneyRisk"])
            amount = synthesize_event_amount(profile, row["event_type"], row["event_risk"], journey_score)
            risk_events.append(
                {
                    "id": f"{customer_id}-EVT-{idx}",
                    "customerId": customer_id,
                    "journey": journey_from_event_type(row["event_type"]),
                    "title": event_title(row["event_type"]),
                    "eventType": row["event_type"],
                    "channel": row["event_type"].lower(),
                    "amount": amount,
                    "hour": int(row["hour"]),
                    "isNewDevice": pd.notna(row["first_seen_date"]) and abs((row["timestamp"] - row["first_seen_date"]).days) <= 14,
                    "isPrimaryDevice": bool(row.get("is_primary_device", False)),
                    "isRooted": bool(row.get("is_rooted", False)),
                    "counterpartySpike": profile["beneficiaryBaseline"]["uniqueBeneficiaries"] >= 3 and row["event_type"] in HIGH_RISK_EVENTS,
                    "postMobileUpdateDays": int(post_mobile_days if math.isfinite(post_mobile_days) else 99),
                    "notes": f"{row['event_type'].replace('_', ' ').title()} observed on a device/location context with source label {row['event_risk'].lower()}.",
                    "expectedOutcome": "step_up" if row["event_risk"] == "High" else "monitor" if row["event_risk"] == "Medium" else "allow",
                    "sourceRisk": row["event_risk"],
                    "deviceTrust": int(round(row["device_trust_score"])) if pd.notna(row["device_trust_score"]) else profile["deviceBaseline"]["avgTrustScore"],
                    "locationTrust": int(round(row["location_trust_score"])) if pd.notna(row["location_trust_score"]) else profile["locationBaseline"]["avgTrustScore"],
                    "isHomeLocation": bool(row.get("is_home_location", False)),
                    "journeyRiskScore": safe_number(journey_score),
                    "trustShift": int(round(profile["trustHistory"][-1]["score"] - profile["trustHistory"][0]["score"])),
                    "networkRiskScore": safe_number(profile["networkBaseline"]["networkRiskScore"]),
                    "timestamp": row["timestamp"].isoformat(),
                }
            )

        journey_row = top_journeys[top_journeys["customer_id"] == customer_id]
        if not journey_row.empty:
            journey = journey_row.iloc[0]
            journey_type = str(journey["journey_type"])
            risk_events.append(
                {
                    "id": f"{customer_id}-JRN-1",
                    "customerId": customer_id,
                    "journey": journey_from_event_type(journey_type),
                    "title": event_title(journey_type),
                    "eventType": journey_type,
                    "channel": "journey_engine",
                    "amount": synthesize_event_amount(profile, journey_type, "High" if journey["journey_risk_score"] >= 70 else "Medium", journey["journey_risk_score"]),
                    "hour": int(round(profile["behavioralBaseline"]["medianTxnHour"])),
                    "isNewDevice": journey_type in {"DEVICE_CHANGE", "ACCOUNT_RECOVERY"},
                    "isPrimaryDevice": False,
                    "isRooted": profile["deviceBaseline"]["rootedDevices"] > 0,
                    "counterpartySpike": journey_type == "BENEFICIARY_ADD" and profile["beneficiaryBaseline"]["uniqueBeneficiaries"] >= 2,
                    "postMobileUpdateDays": 2 if journey_type in {"ACCOUNT_RECOVERY", "DEVICE_CHANGE"} else 30,
                    "notes": f"Highest-risk mapped journey is {journey_type.replace('_', ' ').title()} with score {safe_number(journey['journey_risk_score'])}.",
                    "expectedOutcome": "restrict" if journey["journey_risk_score"] >= 80 else "step_up" if journey["journey_risk_score"] >= 55 else "monitor",
                    "sourceRisk": "High" if journey["journey_risk_score"] >= 80 else "Medium",
                    "deviceTrust": int(round(profile["deviceBaseline"]["avgTrustScore"])),
                    "locationTrust": int(round(profile["locationBaseline"]["avgTrustScore"])),
                    "isHomeLocation": True,
                    "journeyRiskScore": safe_number(journey["journey_risk_score"]),
                    "trustShift": int(round(profile["trustHistory"][-1]["score"] - profile["trustHistory"][0]["score"])),
                    "networkRiskScore": safe_number(profile["networkBaseline"]["networkRiskScore"]),
                    "timestamp": pd.to_datetime(journey["journey_end"]).isoformat() if pd.notna(journey["journey_end"]) else "",
                }
            )

    return risk_events


def build_dashboard_summary(
    customers: pd.DataFrame,
    accounts: pd.DataFrame,
    devices: pd.DataFrame,
    locations: pd.DataFrame,
    beneficiaries: pd.DataFrame,
    events: pd.DataFrame,
    journeys: pd.DataFrame,
    trust_history: pd.DataFrame,
    personas: list[dict[str, Any]],
    selected_profiles: list[dict[str, Any]],
) -> dict[str, Any]:
    persona_counts = {persona["label"]: int(sum(profile["personaId"] == persona["id"] for profile in selected_profiles)) for persona in personas}
    journey_counts = journeys["journey_type"].value_counts().head(5).to_dict()
    event_dates = pd.to_datetime(events["timestamp"], errors="coerce").dropna()
    return {
        "sample": {
            "transactions": int(len(events)),
            "accountsRepresented": int(accounts["account_id"].nunique()),
            "channelsObserved": int(events["event_type"].nunique()),
            "customers": int(customers["customer_id"].nunique()),
            "accounts": int(accounts["account_id"].nunique()),
            "devices": int(devices["device_id"].nunique()),
            "locations": int(locations["location_id"].nunique()),
            "beneficiaries": int(beneficiaries["nameDest"].nunique()),
            "events": int(len(events)),
            "journeys": int(len(journeys)),
            "trustSeries": int(len(trust_history)),
            "filesUsed": 10,
            "dateRange": {
                "start": event_dates.min().date().isoformat(),
                "end": event_dates.max().date().isoformat(),
            },
        },
        "personaCounts": persona_counts,
        "journeys": journey_counts,
        "headlineMetrics": [
            {"label": "Identity events linked", "value": f"{len(events):,}"},
            {"label": "Customers modeled", "value": f"{customers['customer_id'].nunique():,}"},
            {"label": "Known devices stitched", "value": f"{devices['device_id'].nunique():,}"},
            {"label": "Trust records reused", "value": f"{len(trust_history):,}"},
        ],
    }


def main() -> None:
    OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)

    customers = pd.read_csv(DATA_ROOT / "customer_master.csv")
    accounts = pd.read_csv(DATA_ROOT / "account_master.csv")
    devices = pd.read_csv(DATA_ROOT / "device_registry.csv")
    locations = pd.read_csv(DATA_ROOT / "location_registry.csv")
    beneficiaries = pd.read_csv(DATA_ROOT / "beneficiary_registry.csv")
    events = pd.read_csv(DATA_ROOT / "identity_events.csv")
    journeys = pd.read_csv(DATA_ROOT / "customer_journeys.csv")
    twin_features = pd.read_csv(DATA_ROOT / "digital_twin_features.csv")
    network = pd.read_csv(DATA_ROOT / "network_features.csv").rename(
        columns={"unique_beneficiaries": "network_unique_beneficiaries", "txn_count": "network_txn_count"}
    )
    trust_history = pd.read_csv(DATA_ROOT / "trust_history.csv")

    device_agg, top_devices = build_device_agg(devices)
    location_agg, top_locations = build_location_agg(locations)
    beneficiary_agg, top_beneficiaries = build_beneficiary_agg(beneficiaries)
    event_agg = build_event_agg(events)
    journey_agg = build_journey_agg(journeys)
    trust_agg, trust_history_map = build_trust_lookup(trust_history)

    master = (
        customers.merge(accounts, on=["account_id", "customer_id"], how="left", suffixes=("", "_acct"))
        .merge(twin_features, on="customer_id", how="left")
        .merge(device_agg, on="customer_id", how="left")
        .merge(location_agg, on="customer_id", how="left")
        .merge(beneficiary_agg, on=["customer_id", "account_id"], how="left")
        .merge(event_agg, on="customer_id", how="left")
        .merge(journey_agg, on="customer_id", how="left")
        .merge(network, on="account_id", how="left")
        .merge(trust_agg, on="customer_id", how="left")
    )
    master = master.fillna(
        {
            "avg_txn_amount": 0,
            "max_txn_amount": 0,
            "total_fraud_txns": 0,
            "txn_count": 0,
            "behavior_confidence": 60,
            "device_count": 0,
            "avg_device_trust": 0,
            "trusted_device_ratio": 0,
            "rooted_devices": 0,
            "location_count": 0,
            "avg_location_trust": 0,
            "trusted_location_ratio": 0,
            "beneficiary_rows": 0,
            "unique_beneficiaries": 0,
            "repeat_beneficiary_ratio": 0,
            "beneficiary_txn_count": 0,
            "event_count": 0,
            "median_event_hour": 10,
            "high_risk_event_rate": 0,
            "medium_risk_event_rate": 0,
            "night_event_ratio": 0,
            "event_window_days": 1,
            "burst_ratio": 0,
            "journey_count": 0,
            "avg_journey_risk": 0,
            "max_journey_risk": 0,
            "risky_journey_count": 0,
            "avg_journey_events": 0,
            "network_unique_beneficiaries": 0,
            "network_txn_count": 0,
            "network_risk_score": 0,
            "current_trust": 0,
            "trust_points": 0,
        }
    )

    persona_scores = master.apply(score_persona, axis=1)
    master["persona_id"] = persona_scores.map(lambda item: item[0])
    master["persona_scores"] = persona_scores.map(lambda item: item[1])
    master["persona_evidence"] = persona_scores.map(lambda item: item[2])
    master["trust_score"] = master.apply(derive_trust_score, axis=1)

    selected = choose_demo_customers(master)
    personas = build_persona_profiles(master, selected)
    customer_profiles = build_customer_profiles(selected, trust_history_map, top_devices, top_locations, top_beneficiaries, journeys)
    account_profiles = build_account_profiles(selected)
    risk_events = build_risk_events(customer_profiles, events, devices, locations, journeys)
    dashboard_summary = build_dashboard_summary(customers, accounts, devices, locations, beneficiaries, events, journeys, trust_history, personas, customer_profiles)

    outputs = {
        "personas.json": personas,
        "customer_profiles.json": customer_profiles,
        "account_profiles.json": account_profiles,
        "risk_events.json": risk_events,
        "dashboard_summary.json": dashboard_summary,
        "manifest.json": {
            "generatedAt": pd.Timestamp.utcnow().isoformat(),
            "source": "full identity trust corpus",
            "filesUsed": [
                "customer_master.csv",
                "account_master.csv",
                "device_registry.csv",
                "location_registry.csv",
                "beneficiary_registry.csv",
                "identity_events.csv",
                "customer_journeys.csv",
                "digital_twin_features.csv",
                "network_features.csv",
                "trust_history.csv",
            ],
            "customersAvailable": CUSTOMER_COUNT,
            "demoCustomers": len(customer_profiles),
            "riskEventsGenerated": len(risk_events),
        },
    }

    for name, payload in outputs.items():
        with (OUTPUT_ROOT / name).open("w", encoding="utf-8") as handle:
            json.dump(sanitize_for_json(payload), handle, indent=2, ensure_ascii=True, allow_nan=False)
            handle.write("\n")

    print(json.dumps(outputs["manifest.json"], indent=2))


if __name__ == "__main__":
    main()
