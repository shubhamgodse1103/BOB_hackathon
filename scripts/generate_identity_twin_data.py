from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd


ROOT = Path(__file__).resolve().parents[1]
DATA_ROOT = ROOT.parent / "IIT-D-Hackathon-Phase-1" / "data"
OUTPUT_ROOT = ROOT / "src" / "app" / "data" / "generated"
SEED = 42
TARGET_SAMPLE = 100_000

TRANSACTION_COLS = [
    "transaction_id",
    "account_id",
    "transaction_timestamp",
    "channel",
    "amount",
    "txn_type",
    "counterparty_id",
]

PERSONA_CONFIG = {
    "college-student": {
        "label": "College Student",
        "story": "High-frequency, low-ticket UPI behavior with flexible timing and light obligations.",
        "deviceTolerance": "medium",
        "recoverySensitivity": "high",
        "stepUpThreshold": 52,
        "palette": "#00d4ff",
    },
    "salaried-professional": {
        "label": "Salaried Professional",
        "story": "Salary-driven monthly rhythm with EMI, bill-pay, and stable device habits.",
        "deviceTolerance": "medium",
        "recoverySensitivity": "medium",
        "stepUpThreshold": 58,
        "palette": "#00ff88",
    },
    "pensioner-senior": {
        "label": "Pensioner / Senior Citizen",
        "story": "Predictable monthly inflows, conservative transaction amounts, and low channel diversity.",
        "deviceTolerance": "low",
        "recoverySensitivity": "very-high",
        "stepUpThreshold": 46,
        "palette": "#ffb020",
    },
    "small-business-owner": {
        "label": "Small Business Owner",
        "story": "Higher transfer usage, broad counterparty network, and working-capital movement patterns.",
        "deviceTolerance": "medium",
        "recoverySensitivity": "high",
        "stepUpThreshold": 62,
        "palette": "#7c3aed",
    },
}

NAME_BANK = {
    "college-student": [
        ("Aarav Mehta", "Pune campus zone"),
        ("Ananya Rao", "Bengaluru university belt"),
        ("Ishaan Kapoor", "Delhi student corridor"),
    ],
    "salaried-professional": [
        ("Riya Sharma", "Gurugram salary corridor"),
        ("Karan Bhatia", "Mumbai commuter cluster"),
        ("Neha Iyer", "Hyderabad tech district"),
    ],
    "pensioner-senior": [
        ("Suresh Menon", "Kochi pension cluster"),
        ("Madhavi Rao", "Mysuru senior community"),
        ("Harish Vora", "Ahmedabad residential belt"),
    ],
    "small-business-owner": [
        ("Pooja Jain", "Jaipur trader network"),
        ("Manoj Gupta", "Surat merchant route"),
        ("Farhan Ali", "Lucknow enterprise block"),
    ],
}

TRANSFER_CHANNELS = {"IFC", "IFD", "IPM", "FTD", "NTD", "P2A", "TPC", "FTC", "ETD", "IAD", "TPD"}
UPI_CHANNELS = {"UPC", "UPD", "OPI"}
RECURRING_DEBIT_CHANNELS = {"STD", "APD", "MAD", "CHD", "SID", "ASD"}
ATM_CHANNELS = {"ATW", "SCW"}
CARD_CHANNELS = {"END", "PCA", "CCL"}


def reservoir_sample_transactions(file_path: Path, sample_size: int, seed: int) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    reservoir: pd.DataFrame | None = None

    for chunk in pd.read_csv(file_path, usecols=TRANSACTION_COLS, chunksize=50_000):
        chunk = chunk.copy()
        chunk["_priority"] = rng.random(len(chunk))
        reservoir = chunk if reservoir is None else pd.concat([reservoir, chunk], ignore_index=True)
        reservoir = reservoir.nsmallest(sample_size, "_priority")

    if reservoir is None:
        return pd.DataFrame(columns=TRANSACTION_COLS)

    return reservoir.drop(columns="_priority").reset_index(drop=True)


def create_transaction_sample() -> pd.DataFrame:
    files = sorted(DATA_ROOT.glob("transactions_part_*.csv"))
    base_sizes = [TARGET_SAMPLE // len(files)] * len(files)
    for idx in range(TARGET_SAMPLE % len(files)):
        base_sizes[idx] += 1

    sampled_parts = [
        reservoir_sample_transactions(file_path, sample_size=base_sizes[idx], seed=SEED + idx)
        for idx, file_path in enumerate(files)
    ]
    sample = pd.concat(sampled_parts, ignore_index=True)
    sample["transaction_timestamp"] = pd.to_datetime(sample["transaction_timestamp"], errors="coerce")
    sample = sample.dropna(subset=["transaction_timestamp"]).sort_values("transaction_timestamp").reset_index(drop=True)
    return sample


def amount_percentiles(series: pd.Series) -> dict[str, float]:
    clean = series.dropna()
    if clean.empty:
        return {"p50": 0.0, "p75": 0.0, "p90": 0.0}
    return {
        "p50": round(float(clean.quantile(0.50)), 2),
        "p75": round(float(clean.quantile(0.75)), 2),
        "p90": round(float(clean.quantile(0.90)), 2),
    }


def safe_ratio(a: float, b: float) -> float:
    return round(float(a) / float(b), 4) if b else 0.0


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
    if isinstance(payload, (np.floating, float)):
        if not math.isfinite(float(payload)):
            return 0.0
        return float(payload)
    if isinstance(payload, (np.integer, int)):
        return int(payload)
    return payload


def score_personas(row: pd.Series) -> tuple[str, dict[str, float], list[str]]:
    age = row.get("age", 35)
    upi_ratio = row.get("upi_ratio", 0.0)
    transfer_ratio = row.get("transfer_ratio", 0.0)
    recurring_ratio = row.get("recurring_ratio", 0.0)
    salary_like = row.get("salary_like_months", 0)
    pension_like = row.get("pension_like_months", 0)
    median_debit = row.get("median_debit", 0.0)
    avg_amount = row.get("avg_amount", 0.0)
    burst_ratio = row.get("burst_ratio", 1.0)
    counterparty_diversity = row.get("counterparty_diversity", 0.0)
    loan_count = row.get("loan_count", 0)
    cc_count = row.get("cc_count", 0)
    monthly_avg_balance = row.get("monthly_avg_balance", 0.0)

    scores = {
        "college-student": 0.0,
        "salaried-professional": 0.0,
        "pensioner-senior": 0.0,
        "small-business-owner": 0.0,
    }
    evidence: list[str] = []

    scores["college-student"] += max(0, 28 - abs(age - 22) * 2.5)
    scores["college-student"] += upi_ratio * 28
    scores["college-student"] += max(0, 10 - min(median_debit, 10000) / 1000)
    scores["college-student"] += max(0, 8 - loan_count * 5)

    scores["salaried-professional"] += salary_like * 8
    scores["salaried-professional"] += recurring_ratio * 18
    scores["salaried-professional"] += loan_count * 9 + cc_count * 3
    scores["salaried-professional"] += max(0, 12 - abs(age - 35) * 0.4)

    scores["pensioner-senior"] += pension_like * 14
    scores["pensioner-senior"] += max(0, age - 52) * 1.6
    scores["pensioner-senior"] += max(0, 12 - transfer_ratio * 20)
    scores["pensioner-senior"] += max(0, 8 - counterparty_diversity * 10)

    scores["small-business-owner"] += transfer_ratio * 34
    scores["small-business-owner"] += counterparty_diversity * 22
    scores["small-business-owner"] += min(16, avg_amount / 2500)
    scores["small-business-owner"] += min(12, monthly_avg_balance / 20000)
    scores["small-business-owner"] += min(8, burst_ratio * 2)

    if salary_like >= 2:
        evidence.append("Observed month-start recurring credits suggest structured salary rhythm.")
    if pension_like >= 2:
        evidence.append("Observed early-month recurring credits suggest pension-style inflow rhythm.")
    if upi_ratio >= 0.6:
        evidence.append("UPI channel dominates the account's day-to-day behavior.")
    if transfer_ratio >= 0.25:
        evidence.append("Transfer usage is materially above the retail baseline, pointing to business-style movement.")
    if recurring_ratio >= 0.08:
        evidence.append("Recurring debit channels indicate lifestyle obligations rather than one-off transactions.")
    if burst_ratio >= 2.3:
        evidence.append("Daily activity clusters show burstiness that changes expected transaction tolerance.")

    persona_id = max(scores, key=scores.get)
    if not evidence:
        evidence.append("Persona selected from the strongest overall fit across rhythm, amount, channel, and network signals.")
    return persona_id, {key: round(value, 2) for key, value in scores.items()}, evidence[:3]


def infer_recurring_obligations(row: pd.Series) -> list[dict[str, Any]]:
    obligations = []

    if row["salary_like_months"] >= 2:
        obligations.append(
            {
                "type": "salary",
                "confidence": round(min(0.95, 0.72 + row["salary_like_months"] * 0.03), 2),
                "window": "days 1-5",
                "avgAmount": safe_number(float(row["avg_monthly_credit"]) / max(1, row["salary_like_months"])),
            }
        )
    if row["pension_like_months"] >= 2:
        obligations.append(
            {
                "type": "pension",
                "confidence": round(min(0.96, 0.74 + row["pension_like_months"] * 0.02), 2),
                "window": "days 1-7",
                "avgAmount": safe_number(float(row["avg_monthly_credit"]) / max(1, row["pension_like_months"])),
            }
        )
    if row["emi_months"] >= 1:
        obligations.append(
            {
                "type": "emi",
                "confidence": round(min(0.92, 0.68 + row["emi_months"] * 0.04), 2),
                "window": "days 3-12",
                "avgAmount": safe_number(float(row["median_debit"]) * 1.8),
            }
        )

    obligations.append(
        {
            "type": "bill-pay",
            "confidence": 0.69,
            "window": "days 8-18",
            "avgAmount": safe_number(float(row["median_debit"]) * 1.2),
        }
    )
    if row["upi_ratio"] >= 0.55 and row["median_debit"] <= 2500:
        obligations.append(
            {
                "type": "subscription",
                "confidence": 0.56,
                "window": "days 10-25",
                "avgAmount": safe_number(float(max(99, row["median_debit"] * 0.35))),
            }
        )

    return obligations


def build_customer_metrics(sample: pd.DataFrame) -> tuple[pd.DataFrame, pd.DataFrame]:
    accounts = pd.read_csv(DATA_ROOT / "accounts.csv")
    customers = pd.read_csv(DATA_ROOT / "customers.csv")
    linkage = pd.read_csv(DATA_ROOT / "customer_account_linkage.csv")
    products = pd.read_csv(DATA_ROOT / "product_details.csv")

    accounts["account_opening_date"] = pd.to_datetime(accounts["account_opening_date"], errors="coerce")
    accounts["last_mobile_update_date"] = pd.to_datetime(accounts["last_mobile_update_date"], errors="coerce")
    accounts["last_kyc_date"] = pd.to_datetime(accounts["last_kyc_date"], errors="coerce")
    customers["date_of_birth"] = pd.to_datetime(customers["date_of_birth"], errors="coerce")
    customers["relationship_start_date"] = pd.to_datetime(customers["relationship_start_date"], errors="coerce")

    sample["hour"] = sample["transaction_timestamp"].dt.hour
    sample["day"] = sample["transaction_timestamp"].dt.day
    sample["month_period"] = sample["transaction_timestamp"].dt.to_period("M").astype(str)
    sample["channel_group"] = np.select(
        [
            sample["channel"].isin(UPI_CHANNELS),
            sample["channel"].isin(TRANSFER_CHANNELS),
            sample["channel"].isin(RECURRING_DEBIT_CHANNELS),
            sample["channel"].isin(ATM_CHANNELS),
            sample["channel"].isin(CARD_CHANNELS),
        ],
        ["upi", "transfer", "recurring", "atm", "card"],
        default="other",
    )

    txn_metrics = (
        sample.groupby("account_id")
        .agg(
            txn_count=("transaction_id", "count"),
            total_volume=("amount", lambda x: float(x.abs().sum())),
            avg_amount=("amount", lambda x: float(x.abs().mean())),
            median_amount=("amount", lambda x: float(x.abs().median())),
            max_amount=("amount", lambda x: float(x.abs().max())),
            unique_counterparties=("counterparty_id", "nunique"),
            active_months=("month_period", "nunique"),
            median_txn_hour=("hour", "median"),
        )
        .reset_index()
    )

    debit = sample[sample["txn_type"] == "D"].groupby("account_id")["amount"].apply(lambda x: x.abs())
    credit = sample[sample["txn_type"] == "C"].groupby("account_id")["amount"].apply(lambda x: x.abs())

    debit_summary = debit.groupby("account_id").agg(["sum", "median", "max"]).reset_index()
    debit_summary.columns = ["account_id", "total_debit", "median_debit", "max_debit"]
    credit_summary = credit.groupby("account_id").agg(["sum", "median", "max"]).reset_index()
    credit_summary.columns = ["account_id", "total_credit", "median_credit", "max_credit"]

    channel_mix = (
        sample.pivot_table(index="account_id", columns="channel_group", values="transaction_id", aggfunc="count", fill_value=0)
        .reset_index()
    )
    for col in ["upi", "transfer", "recurring", "atm", "card", "other"]:
        if col not in channel_mix.columns:
            channel_mix[col] = 0

    recurring_months = (
        sample[sample["channel"].isin(RECURRING_DEBIT_CHANNELS)]
        .groupby("account_id")["month_period"]
        .nunique()
        .rename("emi_months")
        .reset_index()
    )

    monthly_credit_patterns = (
        sample[sample["txn_type"] == "C"]
        .assign(abs_amount=lambda df: df["amount"].abs())
        .groupby(["account_id", "month_period"])
        .agg(
            first_week_credit=("day", lambda x: int((x <= 7).any())),
            pension_window_credit=("day", lambda x: int(((x >= 1) & (x <= 10)).any())),
            monthly_credit_total=("abs_amount", "sum"),
        )
        .reset_index()
    )
    credit_rhythm = (
        monthly_credit_patterns.groupby("account_id")
        .agg(
            salary_like_months=("first_week_credit", "sum"),
            pension_like_months=("pension_window_credit", "sum"),
            avg_monthly_credit=("monthly_credit_total", "mean"),
        )
        .reset_index()
    )

    daily_counts = (
        sample.groupby(["account_id", sample["transaction_timestamp"].dt.date])
        .size()
        .rename("daily_txn_count")
        .reset_index()
    )
    burst_metrics = (
        daily_counts.groupby("account_id")["daily_txn_count"]
        .agg(["mean", "max"])
        .reset_index()
        .rename(columns={"mean": "mean_daily_txn", "max": "max_daily_txn"})
    )
    burst_metrics["burst_ratio"] = burst_metrics.apply(
        lambda row: safe_ratio(row["max_daily_txn"], row["mean_daily_txn"]), axis=1
    )

    mobile_update_risk = accounts[["account_id", "last_mobile_update_date", "kyc_compliant", "rural_branch", "avg_balance"]]

    account_master = (
        accounts.merge(linkage, on="account_id", how="left")
        .merge(customers, on="customer_id", how="left")
        .merge(products, on="customer_id", how="left")
        .merge(txn_metrics, on="account_id", how="inner")
        .merge(debit_summary, on="account_id", how="left")
        .merge(credit_summary, on="account_id", how="left")
        .merge(channel_mix, on="account_id", how="left")
        .merge(recurring_months, on="account_id", how="left")
        .merge(credit_rhythm, on="account_id", how="left")
        .merge(burst_metrics, on="account_id", how="left")
        .merge(mobile_update_risk, on=["account_id", "last_mobile_update_date", "kyc_compliant", "rural_branch", "avg_balance"], how="left")
    )

    account_master["age"] = ((pd.Timestamp("2025-06-30") - account_master["date_of_birth"]).dt.days / 365.25).fillna(35).astype(int)
    account_master["relationship_years"] = (
        (pd.Timestamp("2025-06-30") - account_master["relationship_start_date"]).dt.days / 365.25
    ).fillna(2.0).round(1)
    account_master["loan_count"] = account_master["loan_count"].fillna(0)
    account_master["cc_count"] = account_master["cc_count"].fillna(0)
    account_master["emi_months"] = account_master["emi_months"].fillna(0)
    account_master["salary_like_months"] = account_master["salary_like_months"].fillna(0)
    account_master["pension_like_months"] = account_master["pension_like_months"].fillna(0)
    account_master["total_debit"] = account_master["total_debit"].fillna(0.0)
    account_master["total_credit"] = account_master["total_credit"].fillna(0.0)
    account_master["median_debit"] = account_master["median_debit"].fillna(0.0)
    account_master["counterparty_diversity"] = account_master.apply(
        lambda row: safe_ratio(row["unique_counterparties"], row["txn_count"]), axis=1
    )
    account_master["upi_ratio"] = account_master.apply(lambda row: safe_ratio(row["upi"], row["txn_count"]), axis=1)
    account_master["transfer_ratio"] = account_master.apply(lambda row: safe_ratio(row["transfer"], row["txn_count"]), axis=1)
    account_master["recurring_ratio"] = account_master.apply(lambda row: safe_ratio(row["recurring"], row["txn_count"]), axis=1)
    account_master["burst_ratio"] = account_master["burst_ratio"].fillna(1.0)
    persona_meta = account_master.apply(score_personas, axis=1)
    account_master["persona_id"] = persona_meta.map(lambda item: item[0])
    account_master["persona_scores"] = persona_meta.map(lambda item: item[1])
    account_master["persona_evidence"] = persona_meta.map(lambda item: item[2])

    customer_master = (
        account_master.sort_values(["customer_id", "txn_count"], ascending=[True, False])
        .groupby("customer_id")
        .first()
        .reset_index()
    )

    return account_master, customer_master


def select_demo_customers(customer_master: pd.DataFrame) -> pd.DataFrame:
    picks = []
    for persona_id in PERSONA_CONFIG:
        subset = customer_master[customer_master["persona_id"] == persona_id].copy()
        subset = subset.sort_values(["txn_count", "total_volume"], ascending=[False, False]).head(3)
        picks.append(subset)
    selected = pd.concat(picks, ignore_index=True).drop_duplicates(subset=["customer_id"])
    return selected.reset_index(drop=True)


def build_persona_summary(selected_customers: pd.DataFrame) -> list[dict[str, Any]]:
    personas = []
    for persona_id, config in PERSONA_CONFIG.items():
        subset = selected_customers[selected_customers["persona_id"] == persona_id]
        if subset.empty:
            continue
        amount_band = amount_percentiles(subset["median_amount"])
        personas.append(
            {
                "id": persona_id,
                "label": config["label"],
                "story": config["story"],
                "palette": config["palette"],
                "sampleSize": int(len(subset)),
                "avgAge": round(float(subset["age"].mean()), 1),
                "typicalAmountBand": amount_band,
                "preferredChannels": (
                    subset[["upi_ratio", "transfer_ratio", "recurring_ratio"]]
                    .mean()
                    .round(2)
                    .rename(index={"upi_ratio": "upi", "transfer_ratio": "transfer", "recurring_ratio": "recurring"})
                    .to_dict()
                ),
                "expectedPatterns": {
                    "salaryMonths": round(float(subset["salary_like_months"].mean()), 1),
                    "emiMonths": round(float(subset["emi_months"].mean()), 1),
                    "pensionMonths": round(float(subset["pension_like_months"].mean()), 1),
                },
                "deviceTolerance": config["deviceTolerance"],
                "recoverySensitivity": config["recoverySensitivity"],
                "stepUpThreshold": config["stepUpThreshold"],
            }
        )
    return personas


def build_devices(persona_id: str, idx: int) -> list[dict[str, Any]]:
    if persona_id == "college-student":
        return [
            {"id": f"DEV-{idx}-MOB", "name": "Primary Android", "type": "Mobile", "os": "Android 14", "trust": 91, "status": "Trusted", "lastSeen": "2m ago"},
            {"id": f"DEV-{idx}-LAP", "name": "Campus Laptop", "type": "Desktop", "os": "Windows 11", "trust": 74, "status": "Known", "lastSeen": "6h ago"},
            {"id": f"DEV-{idx}-NEW", "name": "Fresh Browser Fingerprint", "type": "Browser", "os": "Chrome", "trust": 32, "status": "New", "lastSeen": "Pending"},
        ]
    if persona_id == "pensioner-senior":
        return [
            {"id": f"DEV-{idx}-MOB", "name": "Trusted Smartphone", "type": "Mobile", "os": "Android 13", "trust": 95, "status": "Trusted", "lastSeen": "5m ago"},
            {"id": f"DEV-{idx}-TAB", "name": "Family Tablet", "type": "Tablet", "os": "iPadOS", "trust": 61, "status": "Known", "lastSeen": "3d ago"},
        ]
    if persona_id == "small-business-owner":
        return [
            {"id": f"DEV-{idx}-POS", "name": "Merchant Tablet", "type": "Tablet", "os": "Android 14", "trust": 90, "status": "Trusted", "lastSeen": "1m ago"},
            {"id": f"DEV-{idx}-DESK", "name": "Office Desktop", "type": "Desktop", "os": "Windows 11", "trust": 82, "status": "Trusted", "lastSeen": "30m ago"},
            {"id": f"DEV-{idx}-ALT", "name": "Travel Browser", "type": "Browser", "os": "Chrome", "trust": 49, "status": "Monitored", "lastSeen": "9h ago"},
        ]
    return [
        {"id": f"DEV-{idx}-IPH", "name": "Primary iPhone", "type": "Mobile", "os": "iOS 17", "trust": 93, "status": "Trusted", "lastSeen": "Now"},
        {"id": f"DEV-{idx}-MAC", "name": "Work Laptop", "type": "Desktop", "os": "macOS 14", "trust": 87, "status": "Trusted", "lastSeen": "2h ago"},
        {"id": f"DEV-{idx}-NEW", "name": "Unseen Device", "type": "Mobile", "os": "Android 14", "trust": 35, "status": "New", "lastSeen": "Pending"},
    ]


def build_customer_profiles(selected_customers: pd.DataFrame) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    customer_profiles = []
    account_profiles = []

    for idx, row in selected_customers.reset_index(drop=True).iterrows():
        persona_id = row["persona_id"]
        display_name, zone = NAME_BANK[persona_id][idx % len(NAME_BANK[persona_id])]
        trust_floor = {
            "college-student": 71,
            "salaried-professional": 79,
            "pensioner-senior": 83,
            "small-business-owner": 74,
        }[persona_id]
        trust_score = int(min(96, max(58, trust_floor + (idx % 5) * 3)))
        recurring = infer_recurring_obligations(row)
        trust_score = int(
            min(
                96,
                max(
                    58,
                    trust_floor
                    + (idx % 5) * 3
                    + min(6, row["salary_like_months"])
                    + min(4, row["pension_like_months"])
                    - min(7, max(0.0, row["burst_ratio"] - 1.4) * 3),
                ),
            )
        )
        profile = {
            "id": f"CUST-TWIN-{idx+1:03d}",
            "customerId": row["customer_id"],
            "accountId": row["account_id"],
            "displayName": display_name,
            "personaId": persona_id,
            "personaLabel": PERSONA_CONFIG[persona_id]["label"],
            "zone": zone,
            "trustScore": trust_score,
            "riskLevel": "low" if trust_score >= 80 else "medium",
            "personaReasoning": {
                "scores": row["persona_scores"],
                "evidence": row["persona_evidence"],
            },
            "staticProfile": {
                "age": int(row["age"]),
                "relationshipYears": safe_number(row["relationship_years"], 1),
                "kycCompliant": row["kyc_compliant"],
                "mobileBanking": row["mobile_banking_flag"],
                "internetBanking": row["internet_banking_flag"],
                "creditCardCount": int(row["cc_count"]),
                "loanCount": int(row["loan_count"]),
                "ruralBranch": row["rural_branch"],
            },
            "behavioralBaseline": {
                "txnsObserved": int(row["txn_count"]),
                "preferredChannel": "upi" if row["upi_ratio"] >= max(row["transfer_ratio"], row["recurring_ratio"]) else ("transfer" if row["transfer_ratio"] >= row["recurring_ratio"] else "recurring"),
                "medianTxnHour": safe_number(row["median_txn_hour"], 1),
                "typicalAmountBand": amount_percentiles(pd.Series([row["median_amount"], row["avg_amount"], row["max_amount"] / 3])),
                "counterpartyDiversity": safe_number(row["counterparty_diversity"]),
                "burstRatio": safe_number(row["burst_ratio"]),
                "baselineConfidence": safe_number(min(0.97, 0.54 + row["active_months"] * 0.04 + row["txn_count"] / 300)),
            },
            "financialRhythm": {
                "salaryLikeMonths": int(row["salary_like_months"]),
                "pensionLikeMonths": int(row["pension_like_months"]),
                "emiMonths": int(row["emi_months"]),
                "recurringObligations": recurring,
                "creditDebitShape": {
                    "creditVolume": safe_number(row["total_credit"]),
                    "debitVolume": safe_number(row["total_debit"]),
                    "transferRatio": safe_number(row["transfer_ratio"]),
                    "upiRatio": safe_number(row["upi_ratio"]),
                },
            },
            "deviceBaseline": {
                "familiarity": PERSONA_CONFIG[persona_id]["deviceTolerance"],
                "preferredDevices": [device["name"] for device in build_devices(persona_id, idx)[:2]],
                "newDeviceTolerance": "strict" if persona_id == "pensioner-senior" else ("adaptive" if persona_id == "college-student" else "guarded"),
            },
            "riskToleranceProfile": {
                "stepUpThreshold": PERSONA_CONFIG[persona_id]["stepUpThreshold"],
                "recoverySensitivity": PERSONA_CONFIG[persona_id]["recoverySensitivity"],
                "privacyMode": "consent-first",
            },
            "explanations": {
                "normal": f"{display_name} usually uses {('UPI' if row['upi_ratio'] >= 0.35 else 'mixed banking channels')} with median ticket near INR {round(float(row['median_amount']), 0):,.0f}.",
                "abnormal": f"Device changes, off-hour high-value transfers, rhythm breaks, or onboarding mismatch for {PERSONA_CONFIG[persona_id]['label'].lower()} should elevate risk.",
            },
            "dimensions": [
                {"subject": "Behavioral", "score": int(min(96, 68 + row["upi_ratio"] * 28 + row["active_months"]))},
                {"subject": "Device", "score": 92 if persona_id == "pensioner-senior" else 84},
                {"subject": "Location", "score": 82 if row["rural_branch"] == "N" else 76},
                {"subject": "Network", "score": int(max(58, 88 - row["counterparty_diversity"] * 32))},
                {"subject": "Transaction", "score": int(max(54, 90 - row["burst_ratio"] * 8))},
                {"subject": "Recovery", "score": 79 if row["kyc_compliant"] == "Y" else 61},
            ],
            "trustHistory": [
                {"label": "Baseline", "score": max(60, trust_score - 8)},
                {"label": "Monthly Rhythm", "score": max(55, trust_score - 3)},
                {"label": "Device Match", "score": trust_score},
                {"label": "Current", "score": trust_score},
            ],
            "devices": build_devices(persona_id, idx),
        }
        customer_profiles.append(profile)
        account_profiles.append(
            {
                "accountId": row["account_id"],
                "customerId": row["customer_id"],
                "personaId": persona_id,
                "accountStatus": row["account_status"],
                "productFamily": row["product_family"],
                "avgBalance": safe_number(row["avg_balance"]),
                "monthlyAvgBalance": safe_number(row["monthly_avg_balance"]),
                "dailyAvgBalance": safe_number(row["daily_avg_balance"]),
                "channelMix": {
                    "upi": safe_number(row["upi_ratio"]),
                    "transfer": safe_number(row["transfer_ratio"]),
                    "recurring": safe_number(row["recurring_ratio"]),
                },
                "counterpartyDiversity": safe_number(row["counterparty_diversity"]),
                "burstRatio": safe_number(row["burst_ratio"]),
                "medianDebit": safe_number(row["median_debit"]),
                "maxDebit": safe_number(row["max_debit"]),
            }
        )

    return customer_profiles, account_profiles


def build_risk_events(customer_profiles: list[dict[str, Any]]) -> list[dict[str, Any]]:
    events = []
    for idx, profile in enumerate(customer_profiles):
        persona_id = profile["personaId"]
        baseline_amount = profile["behavioralBaseline"]["typicalAmountBand"]["p50"] or 1500
        recurring_types = [item["type"] for item in profile["financialRhythm"]["recurringObligations"]]

        events.append(
            {
                "id": f"EVT-{idx+1:03d}-NORM",
                "customerId": profile["customerId"],
                "journey": "payment",
                "title": "Expected daily banking activity",
                "eventType": "upi_spend",
                "channel": "UPD",
                "amount": round(max(120, baseline_amount * 0.9), 2),
                "hour": 18 if persona_id == "college-student" else 11,
                "isNewDevice": False,
                "counterpartySpike": False,
                "postMobileUpdateDays": 90,
                "notes": "Transaction matches the customer's baseline timing and amount band.",
                "expectedOutcome": "allow",
            }
        )
        events.append(
            {
                "id": f"EVT-{idx+1:03d}-ANOM",
                "customerId": profile["customerId"],
                "journey": "payment",
                "title": "New device large transfer",
                "eventType": "large_transfer",
                "channel": "FTD",
                "amount": round(max(35000, baseline_amount * 10), 2),
                "hour": 1 if persona_id != "small-business-owner" else 23,
                "isNewDevice": True,
                "counterpartySpike": True,
                "postMobileUpdateDays": 2,
                "notes": "Large off-pattern transfer from an unseen device after a recent profile change.",
                "expectedOutcome": "step_up" if persona_id == "small-business-owner" else "restrict",
            }
        )
        events.append(
            {
                "id": f"EVT-{idx+1:03d}-RCV",
                "customerId": profile["customerId"],
                "journey": "recovery",
                "title": "Account recovery challenge",
                "eventType": "account_recovery",
                "channel": "service",
                "amount": 0,
                "hour": 22,
                "isNewDevice": True,
                "counterpartySpike": False,
                "postMobileUpdateDays": 1,
                "notes": "Recovery request arrives shortly after mobile update with device mismatch.",
                "expectedOutcome": "step_up" if persona_id == "college-student" else "restrict",
            }
        )
        events.append(
            {
                "id": f"EVT-{idx+1:03d}-ONB",
                "customerId": profile["customerId"],
                "journey": "onboarding",
                "title": "Digital onboarding assessment",
                "eventType": "onboarding",
                "channel": "digital_onboarding",
                "amount": round(max(25000, baseline_amount * 7), 2),
                "hour": 3,
                "isNewDevice": True,
                "counterpartySpike": True,
                "postMobileUpdateDays": 0,
                "incomeMismatch": persona_id in {"college-student", "pensioner-senior"},
                "weakKyc": profile["staticProfile"]["kycCompliant"] != "Y",
                "recurringGap": "salary" in recurring_types or "pension" in recurring_types,
                "notes": "Onboarding attempt shows weak proofing and behavior inconsistent with expected persona.",
                "expectedOutcome": "monitor" if persona_id == "small-business-owner" else "restrict",
            }
        )
    return events


def build_dashboard_summary(sample: pd.DataFrame, customer_profiles: list[dict[str, Any]], risk_events: list[dict[str, Any]]) -> dict[str, Any]:
    persona_counts = {}
    for profile in customer_profiles:
        persona_counts[profile["personaLabel"]] = persona_counts.get(profile["personaLabel"], 0) + 1

    return {
        "sample": {
            "transactions": int(len(sample)),
            "accountsRepresented": int(sample["account_id"].nunique()),
            "channelsObserved": int(sample["channel"].nunique()),
            "dateRange": {
                "start": sample["transaction_timestamp"].min().isoformat(),
                "end": sample["transaction_timestamp"].max().isoformat(),
            },
        },
        "personaCounts": persona_counts,
        "journeys": {
            "payment": sum(1 for event in risk_events if event["journey"] == "payment"),
            "recovery": sum(1 for event in risk_events if event["journey"] == "recovery"),
            "onboarding": sum(1 for event in risk_events if event["journey"] == "onboarding"),
        },
        "headlineMetrics": [
            {"label": "Transactions modeled", "value": f"{len(sample):,}"},
            {"label": "Digital twins ready", "value": str(len(customer_profiles))},
            {"label": "Recurring obligations traced", "value": f"{sum(len(profile['financialRhythm']['recurringObligations']) for profile in customer_profiles)}"},
            {"label": "Risk events staged", "value": str(len(risk_events))},
        ],
    }


def dump_json(name: str, payload: Any) -> None:
    OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)
    with (OUTPUT_ROOT / name).open("w", encoding="utf-8") as file:
        json.dump(sanitize_for_json(payload), file, indent=2, allow_nan=False)


def main() -> None:
    sample = create_transaction_sample()
    account_master, customer_master = build_customer_metrics(sample)
    selected_customers = select_demo_customers(customer_master)
    personas = build_persona_summary(selected_customers)
    customer_profiles, account_profiles = build_customer_profiles(selected_customers)
    risk_events = build_risk_events(customer_profiles)
    dashboard_summary = build_dashboard_summary(sample, customer_profiles, risk_events)

    dump_json("personas.json", personas)
    dump_json("customer_profiles.json", customer_profiles)
    dump_json("account_profiles.json", account_profiles)
    dump_json("risk_events.json", risk_events)
    dump_json("dashboard_summary.json", dashboard_summary)

    manifest = {
        "datasetRoot": str(DATA_ROOT),
        "sampleSize": TARGET_SAMPLE,
        "customersSelected": len(customer_profiles),
        "accountsSelected": len(account_profiles),
        "eventsGenerated": len(risk_events),
    }
    dump_json("manifest.json", manifest)

    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
