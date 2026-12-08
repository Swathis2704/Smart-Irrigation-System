from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.device import Device, SensorConfiguration, SensorReading
from app.models.farm import Crop, Farm, Field
from app.models.irrigation import (
    Alert,
    IrrigationLog,
    IrrigationSchedule,
    IrrigationSetting,
    PumpStatus,
    WaterUsage,
)
from app.models.user import User

DEFAULT_CROPS = [
    {
        "name": "Rice (ADT-43)",
        "category": "Cereal",
        "growth_stage": "Vegetative / Tillering",
        "min_threshold": 60.0,
        "target_min": 65.0,
        "target_max": 80.0,
        "max_threshold": 88.0,
        "preferred_soil": "Clay / Clay Loam",
        "water_need_mm_per_day": "6.5–8.0 mm/day",
        "notes": "Requires high moisture during tillering and panicle initiation; drain prior to harvest.",
    },
    {
        "name": "Sugarcane (Co-86032)",
        "category": "Cash Crop",
        "growth_stage": "Vegetative / Tillering",
        "min_threshold": 48.0,
        "target_min": 55.0,
        "target_max": 72.0,
        "max_threshold": 80.0,
        "preferred_soil": "Clay Loam / Loamy",
        "water_need_mm_per_day": "5.5–7.5 mm/day",
        "notes": "Sensitive to moisture stress during formative and grand growth phases.",
    },
    {
        "name": "Tomato (Hybrid)",
        "category": "Horticulture",
        "growth_stage": "Flowering / Pegging",
        "min_threshold": 45.0,
        "target_min": 50.0,
        "target_max": 68.0,
        "max_threshold": 75.0,
        "preferred_soil": "Loamy / Sandy Loam",
        "water_need_mm_per_day": "4.0–5.5 mm/day",
        "notes": "Avoid waterlogging to prevent root rot; steady drip moisture reduces blossom-end rot.",
    },
    {
        "name": "Groundnut (TMV-7)",
        "category": "Oilseed",
        "growth_stage": "Flowering / Pegging",
        "min_threshold": 40.0,
        "target_min": 45.0,
        "target_max": 62.0,
        "max_threshold": 70.0,
        "preferred_soil": "Sandy Loam",
        "water_need_mm_per_day": "3.5–5.0 mm/day",
        "notes": "Requires well-aerated soil during pegging and pod development.",
    },
    {
        "name": "Maize (COH(M)-6)",
        "category": "Cereal",
        "growth_stage": "Flowering / Pegging",
        "min_threshold": 42.0,
        "target_min": 48.0,
        "target_max": 65.0,
        "max_threshold": 74.0,
        "preferred_soil": "Loamy",
        "water_need_mm_per_day": "4.5–6.0 mm/day",
        "notes": "Tasseling and silking stages are highly sensitive to soil moisture deficits.",
    },
    {
        "name": "Cotton (MCU-13)",
        "category": "Fibre",
        "growth_stage": "Fruiting / Grain Fill",
        "min_threshold": 38.0,
        "target_min": 44.0,
        "target_max": 60.0,
        "max_threshold": 70.0,
        "preferred_soil": "Clay Loam",
        "water_need_mm_per_day": "4.0–5.5 mm/day",
        "notes": "Avoid excessive moisture during boll opening to protect fibre quality.",
    },
    {
        "name": "Banana (Grand Naine)",
        "category": "Fruit",
        "growth_stage": "Fruiting / Grain Fill",
        "min_threshold": 52.0,
        "target_min": 58.0,
        "target_max": 74.0,
        "max_threshold": 82.0,
        "preferred_soil": "Loamy / Silt",
        "water_need_mm_per_day": "5.5–7.0 mm/day",
        "notes": "Shallow root system benefits from frequent, low-volume drip irrigation cycles.",
    },
]


def seed_initial_data(db: Session) -> None:
    """Idempotently populate baseline crops and development demo records if empty."""
    if db.query(Crop).count() == 0:
        for item in DEFAULT_CROPS:
            db.add(Crop(**item))
        db.commit()

    if db.query(User).count() > 0:
        return

    farmer = User(
        name="Karthik Rajan",
        email="karthik.farm@example.com",
        phone="+91 98765 43210",
        region="Thanjavur District, Tamil Nadu",
        role="farmer",
        password_hash=hash_password("FarmerPass123!"),
    )
    admin = User(
        name="Dr. Meena Sundaram",
        email="admin@agriflow.demo",
        phone="+91 98400 11223",
        region="Chennai HQ, Tamil Nadu",
        role="admin",
        password_hash=hash_password("AdminPass123!"),
    )
    db.add_all([farmer, admin])
    db.flush()

    farm1 = Farm(
        owner_id=farmer.id,
        name="Cauvery Delta Green Farm",
        location="Thanjavur, Tamil Nadu",
        area_acres=12.5,
        soil_type="Clay Loam",
        irrigation_method="Drip Irrigation",
        water_source="Borewell + Overhead Tank (15,000 L)",
        gps_lat="10.7870",
        gps_lng="79.1378",
    )
    farm2 = Farm(
        owner_id=farmer.id,
        name="Kaveri Ridge Horticulture",
        location="Erode, Tamil Nadu",
        area_acres=8.0,
        soil_type="Loamy",
        irrigation_method="Micro-Sprinkler",
        water_source="Open Well + Drip Reservoir (10,000 L)",
        gps_lat="11.3410",
        gps_lng="77.7172",
    )
    db.add_all([farm1, farm2])
    db.flush()

    crops_by_name = {c.name: c for c in db.query(Crop).all()}
    rice = crops_by_name["Rice (ADT-43)"]
    tomato = crops_by_name["Tomato (Hybrid)"]
    groundnut = crops_by_name["Groundnut (TMV-7)"]
    banana = crops_by_name["Banana (Grand Naine)"]

    fields_spec = [
        (
            farm1.id,
            rice.id,
            "Zone A",
            "East Paddy Block",
            5.0,
            "Clay",
            "Vegetative / Tillering",
            60.0,
            65.0,
            80.0,
            88.0,
            "AUTO",
            1,
            68.0,
            "OFF",
            "Moisture within target range (65–80%). Maintaining current state.",
            "ESP32-TNJ-01",
            True,
        ),
        (
            farm1.id,
            tomato.id,
            "Zone B",
            "South Drip Plot",
            3.5,
            "Loamy",
            "Flowering / Pegging",
            45.0,
            50.0,
            68.0,
            75.0,
            "AUTO",
            1,
            39.0,
            "ON",
            "Irrigation started because soil moisture (39%) fell below 45% threshold.",
            "ESP32-TNJ-02",
            True,
        ),
        (
            farm1.id,
            groundnut.id,
            "Zone C",
            "West Dryland Strip",
            4.0,
            "Sandy Loam",
            "Flowering / Pegging",
            40.0,
            45.0,
            62.0,
            70.0,
            "AUTO",
            2,
            44.0,
            "POSTPONED",
            "Irrigation postponed because rainfall (12 mm, 75% prob.) is expected.",
            "ESP32-TNJ-03",
            False,
        ),
        (
            farm2.id,
            banana.id,
            "Zone D",
            "North Banana Orchard",
            4.5,
            "Loamy",
            "Fruiting / Grain Fill",
            52.0,
            58.0,
            74.0,
            82.0,
            "AUTO",
            1,
            61.0,
            "OFF",
            "Moisture (61%) sits safely inside target band (58–74%).",
            "ESP32-ERD-01",
            True,
        ),
    ]

    for spec in fields_spec:
        (
            f_id,
            c_id,
            z_lbl,
            f_name,
            acres,
            soil,
            stage,
            mn,
            tmin,
            tmax,
            mx,
            mode,
            prio,
            moist,
            p_state,
            reason,
            dev_uid,
            online,
        ) = spec
        fld = Field(
            farm_id=f_id,
            crop_id=c_id,
            zone_label=z_lbl,
            field_name=f_name,
            area_acres=acres,
            soil_type=soil,
            growth_stage=stage,
            min_threshold=mn,
            target_min=tmin,
            target_max=tmax,
            max_threshold=mx,
            mode=mode,
            priority=prio,
            latest_moisture_pct=moist,
            pump_state=p_state,
        )
        db.add(fld)
        db.flush()

        db.add(IrrigationSetting(field_id=fld.id, auto_mode=True))
        db.add(
            PumpStatus(
                field_id=fld.id,
                status=p_state,
                mode=mode,
                flow_rate_lpm=24.5 if p_state == "ON" else 0.0,
                decision_reason=reason,
            )
        )

        dev = Device(
            device_uid=dev_uid,
            name=f"{f_name} Node",
            farm_id=f_id,
            field_id=fld.id,
            is_online=online,
            offline_safe_active=True,
        )
        db.add(dev)
        db.flush()

        db.add(SensorConfiguration(device_id=dev.id, dry_ref_adc=3150, wet_ref_adc=1320))
        db.add(
            SensorReading(
                field_id=fld.id,
                device_id=dev.id,
                soil_moisture_pct=moist,
                raw_moisture_adc=2100,
                temperature_c=31.2,
                humidity_pct=66.0,
                rain_detected=False,
                tank_level_pct=74.0,
                flow_rate_lpm=24.5 if p_state == "ON" else 0.0,
                is_demo_data=True,
            )
        )
        db.add(
            IrrigationSchedule(
                field_id=fld.id,
                frequency="Daily",
                start_time="06:00",
                duration_mins=30,
                priority=prio,
                is_active=True,
            )
        )
        db.add(
            WaterUsage(
                field_id=fld.id,
                usage_date=date.today() - timedelta(days=1),
                mode="Automated",
                duration_mins=32,
                litres_used=940.0 if p_state == "ON" else 1450.0,
                avg_flow_lpm=29.4,
                baseline_litres=1800.0,
                notes=reason,
            )
        )
        db.add(
            IrrigationLog(
                field_id=fld.id,
                mode=mode,
                action="PUMP_START" if p_state == "ON" else "CHECK",
                reason=reason,
                is_demo_data=True,
            )
        )

    db.add_all(
        [
            Alert(
                user_id=farmer.id,
                severity="warning",
                category="Low Soil Moisture",
                title="Low Soil Moisture — Zone B (Tomato)",
                detail="Moisture fell to 39% (Threshold: 45%). Automatic irrigation engaged.",
                is_read=False,
            ),
            Alert(
                user_id=farmer.id,
                severity="critical",
                category="ESP32 Offline",
                title="Controller Operating Offline — ESP32-TNJ-03",
                detail="Node switched to local offline safety thresholds.",
                is_read=False,
            ),
        ]
    )
    db.commit()
